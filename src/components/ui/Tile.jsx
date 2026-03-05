import { useNavigate } from 'react-router'
import styles from "./Tile.module.css"

export default function Tile({title, to, children}) {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(to)}
      className={styles.tile}
    >
      <h2>{title}</h2>
      {children}
    </div>
  )
}
