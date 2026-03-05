import { useState } from "react";
import styles from "./AddWordForm.module.css"
import Button from "./ui/Button"
import { addWord } from '../services/storage'

function AddWordForm({onSubmit}) {

    const [polishText, setPolishText] = useState("");
    const [englishText, setEnglishText] = useState("");
    const [status, setStatus] = useState("")

    async function handleSubmit(e) {
        e.preventDefault()

        if (!polishText.trim() || !englishText.trim()) {
      setStatus('Fill both fields')
      return

    }

    try {
      await addWord(polishText, englishText)
      setStatus('Added word ✅')
      setPolishText('')
      setEnglishText('')
      onSubmit();
    } catch (err) {
      console.error(err)
      setStatus(` ${err.message} ❌`)
    }
  }
    

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
        <h3>Did you catch some new cool words? Add them now!</h3>

          <div className={styles.row}>
          <label htmlFor="polishText">Polish word or sentence</label>
          <input
            type="text"
            id="polishText"
            onChange={(e) => setPolishText(e.target.value)}
            value={polishText}
          />
        </div>
        <div className={styles.row}>
          <label htmlFor="englishText">English translation</label>
          <input
            type="text"
            id="englishText"
            onChange={(e) => setEnglishText(e.target.value)}
            value={englishText}
          />
        </div>
        <Button type="primary">Add</Button>
        {status && <p className={styles.status}>{status}</p>}
        </form>
    )
}

export default AddWordForm;