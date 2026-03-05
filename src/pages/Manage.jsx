import { getAllWords, deleteWord } from "../services/storage";
import styles from "./Manage.module.css"
import { useState, useEffect } from "react";

function Manage() {
    const [words, setWords] = useState([])
 
    useEffect(function() {
        async function fetchWords() {
            const allWords = await getAllWords()
            setWords(allWords)
        }
        fetchWords()
    }, [])

    function handleDelete(id) {
        deleteWord(id)
        setWords(prev => prev.filter(w => w.id !== id))        
    }



    return (
        <div className={styles.container}>
            <ul className={styles.list}>
                {words.map((word, i) => (
                  <li key={word.id} className={styles.item}>
                    <span className={styles.num}>{i + 1}</span>
                    <span className={styles.polish}>{word.polish}</span>
                    <span className={styles.english}>{word.english}</span>
                    <div className={styles.info}>
                        <span className={styles.level}>Level: {word.level}</span>
                        <span className={styles.nextReview}>Next Review: {new Date(word.nextReview).toDateString()}</span>
                    </div>
                    <span className={styles.delete} onClick={() => handleDelete(word.id)}>❌</span>
                  </li>
                ))}
            </ul>
        </div>
    )
}

export default Manage