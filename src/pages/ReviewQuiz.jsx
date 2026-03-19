import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { getWordsToReviewByDeck, updateWordsAfterQuiz } from "../services/storage";
import styles from "./ReviewQuiz.module.css";
import { normalizeAnswer } from "../utils/normalize";
import { INITIAL_REPEATS } from "../utils/config";
import Button from "../components/ui/Button";
import { useDeck } from "../context/useDeck";
import { pickRandomItem } from "../utils/random";

export default function ReviewQuiz() {
  const { activeDeck } = useDeck();
  const [queue, setQueue] = useState([]);
  const [current, setCurrent] = useState(null);
  const [input, setInput] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false);
  const [stats, setStats] = useState({ good: 0, bad: 0 });

  const location = useLocation();
  const { limit } = location.state || {};

  const navigate = useNavigate();

  useEffect(() => {
    getWordsToReviewByDeck(activeDeck, limit).then((words) => {
      const quizItems = words.map((w) => ({
        wordId: w.id,
        polish: w.polish,
        english: w.english,
        remainingRepeats: INITIAL_REPEATS,
        correctCount: 0,
        wrongCount: 0,
        isCompleted: false,
        original: w,
      }));

      setQueue(quizItems);
      setCurrent(quizItems[0]);
    });
  }, [activeDeck, limit]);

  if (!current) return <p>Loading...</p>;

  function checkAnswer() {
    if (!showAnswer) {
      const ok = normalizeAnswer(input) === normalizeAnswer(current.english);
      const updated = { ...current };

      if (ok) {
        updated.remainingRepeats--;
        updated.correctCount++;
        setStats((s) => ({ ...s, good: s.good + 1 }));
        setIsAnswerCorrect(true);
      } else {
        updated.remainingRepeats++;
        updated.wrongCount++;
        setStats((s) => ({ ...s, bad: s.bad + 1 }));
        setIsAnswerCorrect(false);
      }

      if (updated.remainingRepeats <= 0) {
        updated.isCompleted = true;
      }

      updateQueue(updated);
      setShowAnswer(true);
    } else {
      nextQuestion();
    }
  }

  function updateQueue(updatedItem) {
    setQueue((q) => q.map((item) => (item.wordId === updatedItem.wordId ? updatedItem : item)));
    setCurrent(updatedItem);
  }

  function nextQuestion() {
    const remaining = queue.filter((q) => !q.isCompleted);

    if (remaining.length === 0) {
      finishQuiz();
      return;
    }

    const next = pickRandomItem(remaining);

    setCurrent(next);
    setInput("");
    setShowAnswer(false);
  }

  async function finishQuiz() {
    const originals = queue.filter((item) => item.isCompleted).map((item) => item.original);
    await updateWordsAfterQuiz(originals);
    navigate("/");
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div>
          <div className={styles.polish}>{current.polish}</div>
          <p>Remaining repeats: {current.remainingRepeats}</p>
        </div>

        <input
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
          autoFocus
        />

        {showAnswer && (
          <div className={isAnswerCorrect ? styles.goodAnswer : styles.badAnswer}>
            {current.english}
          </div>
        )}

        <div className={styles.stats}>
          <span>good: {stats.good}</span>
          <span>bad: {stats.bad}</span>
        </div>

        <div className={styles.progress}>
          Left: {queue.filter((q) => !q.isCompleted).length} / {queue.length}
        </div>
        <Button type="primary" onClick={finishQuiz}>
          Quit quiz
        </Button>
      </div>
    </div>
  );
}
