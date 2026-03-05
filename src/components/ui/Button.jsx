import styles from "./Button.module.css";

function Button({ children, onClick, type, id, isActive=false}) {
  return (
    <button onClick={onClick} className={`
    ${styles.btn}
    ${styles[type]}
    ${isActive ? styles.active : ""}
    `
    }
    id={id}>
      {children}
    </button>
  );
}

export default Button;