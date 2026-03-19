import { useCallback, useEffect, useState } from "react";
import styles from "./Homepage.module.css";
import AddWordForm from "../components/AddWordForm";
import ImportWords from "../components/ImportWords";
import {
  clearStorageByDeck,
  countAllWordsByDeck,
  getWordsToReviewByDeck,
  resetLevelsByDeck,
} from "../services/storage";
import Button from "../components/ui/Button";
import Tile from "../components/ui/Tile";
import { exportWords } from "../utils/downloadTxt";
import Switcher from "../components/switcher";
import { useDeck } from "../context/useDeck";

function Homepage() {
  const { activeDeck, setActiveDeck } = useDeck();
  const [count, setCount] = useState(0);
  const [allWordsNum, setAllWordsNum] = useState(0);

  const refreshReviewCount = useCallback(async () => {
    const words = await getWordsToReviewByDeck(activeDeck);
    const total = await countAllWordsByDeck(activeDeck);
    setCount(words.length);
    setAllWordsNum(total);
  }, [activeDeck]);

  function handleSwitch(deck) {
    setActiveDeck(deck);
  }

  useEffect(() => {
    let isMounted = true;

    async function load() {
      const words = await getWordsToReviewByDeck(activeDeck);
      const total = await countAllWordsByDeck(activeDeck);

      if (!isMounted) return;
      setCount(words.length);
      setAllWordsNum(total);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [activeDeck]);

  return (
    <div className={styles.homepage}>
      <header>
        <h1>Good to see you!</h1>
        <h3>
          You learn <span>{allWordsNum}</span> words!
        </h3>
        <Switcher
          active={activeDeck}
          onChange={handleSwitch}
          leftLabel="private"
          rightLabel="english-class"
          leftValue="private"
          rightValue="english-class"
        />
      </header>

      <Tile title="Repetitions" to={count > 0 ? "/review" : ""}>
        <p>{count} phrases to repeat</p>
      </Tile>

      <div className={styles.tilesRow}>
        <Tile title="Preview words" to="preview" />
        <Tile title="Manage" to="manage" />
      </div>

      <AddWordForm onSubmit={refreshReviewCount} activeDeck={activeDeck} />
      <ImportWords onImportWords={refreshReviewCount} activeDeck={activeDeck} />

      <Button
        type="red"
        onClick={async () => {
          await clearStorageByDeck(activeDeck);
          await refreshReviewCount();
        }}
      >
        Clear Storage
      </Button>

      <Button
        type="red"
        onClick={async () => {
          await resetLevelsByDeck(activeDeck);
          await refreshReviewCount();
        }}
      >
        Reset Levels
      </Button>

      <Button type="red" onClick={() => exportWords(activeDeck)}>
        Export Words
      </Button>
    </div>
  );
}

export default Homepage;
