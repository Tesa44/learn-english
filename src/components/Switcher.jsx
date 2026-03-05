import styles from "./switcher.module.css"
import Button from "./ui/Button"

function Switcher({ active, onChange }) {
  return (
    <div className={styles.container}>
      <Button
        type="switch"
        onClick={() => onChange("left")}
        isActive={active === "left"}
        
      >
        Left
      </Button>
      <Button
        type="switch"
        onClick={() => onChange("right")}
        isActive={active === "right"}
        
      >
        Right
      </Button>
    </div>
  );
};

export default Switcher;