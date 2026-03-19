import { useState } from "react";
import { addWordsBatch } from "../services/storage";
import styles from "./ImportWords.module.css";

function ImportWords({ onImportWords, activeDeck }) {
  const [status, setStatus] = useState(null);

  function parseFile(text) {
    return text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(";");
        if (parts.length < 2) return null;

        const polish = parts[0].trim();
        const english = parts[1].trim();

        if (!polish || !english) return null;

        return { polish, english };
      })
      .filter(Boolean);
  }

  async function handleFile(file) {
    if (!file.name.endsWith(".txt")) {
      setStatus("Only .txt files are supported");
      return;
    }

    const text = await file.text();
    const parsed = parseFile(text);

    if (parsed.length === 0) {
      setStatus("No valid pairs");
      return;
    }

    const result = await addWordsBatch(parsed, activeDeck);
    setStatus(`Added: ${result.added}, skipped: ${result.skipped}`);
    onImportWords();
  }

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div className={styles.container}>
      <div
        className={styles.dropzone}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <p className={styles.title}>Drag a .txt file</p>
        <p className={styles.subtitle}>
          Format: <code>polish;english</code>
        </p>

        {status && <p className={styles.status}>{status}</p>}
      </div>
    </div>
  );
}

export default ImportWords;
