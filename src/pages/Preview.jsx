import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { getWordsToReview } from '../services/storage'
import styles from './Preview.module.css'
import Button from '../components/ui/Button'

const FILTERS = [5, 10, 15, 20, 'all']

function Preview() {
  const [words, setWords] = useState([])
  const [limit, setLimit] = useState('all')

  const navigate = useNavigate()


  useEffect(() => {
    getWordsToReview().then(setWords)
  }, [])

  const totalWords = words.length

  const filteredWords = useMemo(() => {
    if (limit === 'all') return words
    return words.slice(0, limit)
  }, [words, limit])

  if (totalWords === 0) {
    return (
      <div className={styles.container}>
        <p className={styles.message}>🎉 No words to repeat</p>
      </div>
    )
  }


  function handleStart() {
    navigate("/review", {
      state: {
        limit,
      }
    })
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Preparation for repetition</h1>

      <ul className={styles.filters}>
        {FILTERS.map(filter => {
          const isNumber = typeof filter === 'number'
          const disabled = isNumber && filter > totalWords
          const active = filter === limit

          return (
            <li key={filter}>
              <button
                className={`${styles.filterButton} ${active ? styles.active : ''}`}
                disabled={disabled}
                onClick={() => setLimit(filter)}
              >
                {filter}
              </button>
            </li>
          )
        })}
      </ul>

      <ul className={styles.list}>
        {filteredWords.map(word => (
          <li key={word.id} className={styles.item}>
            <span className={styles.polish}>{word.polish}</span>
            <span className={styles.english}>{word.english}</span>
          </li>
        ))}
      </ul>

      <Button type="primary" onClick={handleStart}>
        Go to Quiz
      </Button>
    </div>
  )
}

export default Preview
