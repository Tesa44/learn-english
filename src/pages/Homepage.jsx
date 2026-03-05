import { useState, useEffect } from "react";
import styles from "./Homepage.module.css"
import AddWordForm from "../components/AddWordForm";
import ImportWords from "../components/ImportWords";
import { getWordsToReview, clearStorage, countAllWords, resetLevels} from "../services/storage";
import Button from "../components/ui/Button";
import Tile from "../components/ui/Tile"
import { exportWords } from "../utils/downloadTxt";
import Switcher from "../components/switcher";

function Homepage() {
  const [count, setCount] = useState(0)
  const [allWordsNum, setAllWordsNum] = useState(0)
  const [active, setActive] = useState("left");

  async function refreshReviewCount() {
    await getWordsToReview().then(words => setCount(words.length))
    await countAllWords().then(num => setAllWordsNum(num))
  }

  function handleSwitch(name) {
    setActive(name)
    console.log(active)
  }
    
  useEffect(() => {
    refreshReviewCount()
  }, [])


    return (
    <div className={styles.homepage}>
      <header>
        <h1>Good to see you!</h1>
        <h3>You learn  <span>{allWordsNum}</span> words!</h3>
        {/* <div className={styles.tilesRow}>
          <Tile title="English B2.2+" disactive={true}/>
          <Tile title="Main" />
        </div> */}
        <Switcher active={active} onChange={handleSwitch} />
        </header>
            <Tile title="🔁 Repetitions" to={count > 0 ? "/review" : ""}>
              <p>{count} phrases to repeat</p>
            </Tile>
            <div className={styles.tilesRow}>
            <Tile title="🔁 Preview words" to="preview"/>
            <Tile  title="⚙️ Manage" to="manage"/>
            </div>
            <AddWordForm onSubmit={refreshReviewCount} />
            <ImportWords onImportWords={refreshReviewCount} />
            <Button type="red" onClick={() => {clearStorage(); refreshReviewCount()}}>Clear Storage</Button>
            <Button type="red" onClick={() => resetLevels()}>Reset Levels</Button>
            <Button type="red" onClick={() => exportWords()}>Export Words</Button>
    </div>
    )
}

export default Homepage;
