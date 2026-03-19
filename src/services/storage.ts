import { openDB } from 'idb'

export const DEFAULT_COLLECTION = 'private'

export type Word = {
  id: string
  polish: string
  english: string
  key: string
  collection: string
  level: number
  nextReview: number
  createdAt: number
}

export type WordPair = {
  polish: string
  english: string
}


const DB_NAME = 'vocab-db'
const STORE_NAME = 'words'

export const dbPromise = openDB(DB_NAME, 3, {
  async upgrade(db, _oldVersion, _newVersion, transaction) {
    let store

    if (!db.objectStoreNames.contains(STORE_NAME)) {
      store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
    } else {
      store = transaction.objectStore(STORE_NAME)
    }

    if (!store.indexNames.contains('key')) {
      store.createIndex('key', 'key', { unique: true })
    }
    if (!store.indexNames.contains('nextReview')) {
      store.createIndex('nextReview', 'nextReview')
    }
    if (!store.indexNames.contains('level')) {
      store.createIndex('level', 'level')
    }
    if (!store.indexNames.contains('collection')) {
      store.createIndex('collection', 'collection')
    }

    // Backward compatibility for existing rows before `collection` existed.
    let cursor = await store.openCursor()
    while (cursor) {
      const value = cursor.value
      const collection = normalizeCollection(value.collection)
      const key = makeKey(value.polish, value.english, collection)

      if (value.collection !== collection || value.key !== key) {
        await cursor.update({
          ...value,
          collection,
          key,
        })
      }
      cursor = await cursor.continue()
    }
  },
})

function normalizeCollection(collection?: string) {
  return collection?.trim() || DEFAULT_COLLECTION
}

function makeKey(polish: string, english: string, collection = DEFAULT_COLLECTION) {
  return `${normalizeCollection(collection)}|${polish.trim().toLowerCase()}|${english.trim().toLowerCase()}`
}

function withDefaultCollection(word: Omit<Word, 'collection'> & { collection?: string }) {
  return {
    ...word,
    collection: normalizeCollection(word.collection),
  }
}


export async function addWord(polish: string, english: string, collection = DEFAULT_COLLECTION) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  const keyIndex = store.index('key')
  const normalizedCollection = normalizeCollection(collection)
  const key = makeKey(polish, english, normalizedCollection)

  const existing = await keyIndex.get(key)

  if (existing) {
    throw new Error("Word already exists")
  }

  const word: Word = {
    id: crypto.randomUUID(),
    polish: polish.trim(),
    english: english.trim(),
    key,
    collection: normalizedCollection,
    level: 0,
    nextReview: Date.now(),
    createdAt: Date.now(),
  }

  await db.add(STORE_NAME, word)

  return word
}

export async function getAllWords() {
  return getWordsByDeck(DEFAULT_COLLECTION)
}

export async function getWordsByDeck(collection = DEFAULT_COLLECTION) {
  const db = await dbPromise
  const normalizedCollection = normalizeCollection(collection)
  const words = await db.getAllFromIndex(STORE_NAME, 'collection', normalizedCollection)
  return words.map(withDefaultCollection)
}

export async function addWordsBatch(pairs: WordPair[], collection = DEFAULT_COLLECTION) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  const keyIndex = store.index('key')
  const normalizedCollection = normalizeCollection(collection)

  const now = Date.now()
  let added = 0
  let skipped = 0

  for (const pair of pairs) {
    const key = makeKey(pair.polish, pair.english, normalizedCollection)

    const existing = await keyIndex.get(key)

    if (existing) {
      skipped++
      continue
    }

    await store.add({
      id: crypto.randomUUID(),
      polish: pair.polish,
      english: pair.english,
      key,
      collection: normalizedCollection,
      level: 0,
      nextReview: now,
      createdAt: now,
    })

    added++
  }

  await tx.done

  return { added, skipped }
}

export async function getWordsToReview(num = 0) {
  return getWordsToReviewByDeck(DEFAULT_COLLECTION, num)
}

export async function getWordsToReviewByDeck(collection = DEFAULT_COLLECTION, num = 0) {
  const db = await dbPromise
  const now = Date.now()
  const normalizedCollection = normalizeCollection(collection)

  const all = await db.getAllFromIndex(STORE_NAME, 'collection', normalizedCollection)
  const filtered = all
    .map(withDefaultCollection)
    .filter(w => w.nextReview <= now)

  if (num > 0 && num <= all.length) {
    return filtered.slice(0, num)
  }
  return filtered
}

export async function countAllWords() {
  return countAllWordsByDeck(DEFAULT_COLLECTION)
}

export async function countAllWordsByDeck(collection = DEFAULT_COLLECTION) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readonly')
  const store = tx.objectStore(STORE_NAME)
  const count = await store.index('collection').count(normalizeCollection(collection))
  return count
}

export async function updateWordsAfterQuiz(words: Word[]) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)

  const now = Date.now()

  for (const word of words) {
    await store.put({
      ...word,
      collection: normalizeCollection(word.collection),
      level: word.level + 1,
      nextReview: now + getNextInterval(word.level + 1),
    })
  }

  await tx.done
}


function getNextInterval(level: number) {
  const days =
    { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 }[level] ?? 60

  return days * 24 * 60 * 60 * 1000
}


export async function clearStorage() {
  return clearStorageByDeck(DEFAULT_COLLECTION)
}

export async function clearStorageByDeck(collection = DEFAULT_COLLECTION) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  const normalizedCollection = normalizeCollection(collection)
  const words = await store.index('collection').getAll(normalizedCollection)
  for (const word of words) {
    await store.delete(word.id)
  }
  await tx.done
}


export async function resetLevels() {
  return resetLevelsByDeck(DEFAULT_COLLECTION)
}

export async function resetLevelsByDeck(collection = DEFAULT_COLLECTION) {
  const db = await dbPromise
  const normalizedCollection = normalizeCollection(collection)
  const all = await db.getAllFromIndex(STORE_NAME, 'collection', normalizedCollection)
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  const now = Date.now()

  for (const word of all) {
    await store.put({
      ...word,
      collection: normalizeCollection(word.collection),
      level: 0,
      nextReview: now,
    })
  }

  await tx.done
}

export async function deleteWord(id: string) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  store.delete(id)
  await tx.done

}
