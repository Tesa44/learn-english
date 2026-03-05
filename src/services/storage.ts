import { openDB } from 'idb'

export type Word = {
  id: string
  polish: string
  english: string
  key: string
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

export const dbPromise = openDB(DB_NAME, 2, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      const store = db.createObjectStore(STORE_NAME, {
        keyPath: 'id',
      })

      store.createIndex('key', 'key', { unique: true })
      store.createIndex('nextReview', 'nextReview')
      store.createIndex('level', 'level')
    }
  },
})

function makeKey(polish: string, english: string) {
  return `${polish.trim().toLowerCase()}|${english.trim().toLowerCase()}`
}


export async function addWord(polish: string, english: string) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  const keyIndex = store.index('key')
  const key = makeKey(polish, english)

  const existing = await keyIndex.get(key)

  if (existing) {
    throw new Error("Word already exists")
  }

  const word: Word = {
    id: crypto.randomUUID(),
    polish: polish.trim(),
    english: english.trim(),
    key,
    level: 0,
    nextReview: Date.now(),
    createdAt: Date.now(),
  }

  await db.add(STORE_NAME, word)

  return word
}

export async function getAllWords() {
  const db = await dbPromise
  return db.getAll(STORE_NAME)
}

export async function addWordsBatch(pairs: WordPair[]) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  const keyIndex = store.index('key')

  const now = Date.now()
  let added = 0
  let skipped = 0

  for (const pair of pairs) {
    const key = makeKey(pair.polish, pair.english)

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
  const db = await dbPromise
  const now = Date.now()

  const all = await db.getAll(STORE_NAME)
  const filtered = all.filter(w => w.nextReview <= now)

  if (num > 0 && num <= all.length) {
    return filtered.slice(0, num)
  }
  return filtered
}

export async function countAllWords() {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  const count = store.count()
  return count;
}

export async function updateWordsAfterQuiz(words: Word[]) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)

  const now = Date.now()

  for (const word of words) {
    await store.put({
      ...word, 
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
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)

  store.clear()
}


export async function resetLevels() {
  const db = await dbPromise
  const all = await db.getAll(STORE_NAME)
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  const now = Date.now()

  for (const word of all) {
    await store.put({
      ...word, 
      level: 0,
      nextReview: now,
    })  
  }

  await tx.done
}

export async function deleteWord(key: string) {
  const db = await dbPromise
  const tx = db.transaction(STORE_NAME, 'readwrite')
  const store = tx.objectStore(STORE_NAME)
  store.delete(key)
  await tx.done
  
}