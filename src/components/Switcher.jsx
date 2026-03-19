import styles from "./Switcher.module.css"
import Button from "./ui/Button"

function Switcher({ active, onChange, leftLabel = "Left", rightLabel = "Right", leftValue = "left", rightValue = "right" }) {
  return (
    <div className={styles.container}>
      <Button
        type="switch"
        onClick={() => onChange(leftValue)}
        isActive={active === leftValue}
        
      >
        {leftLabel}
      </Button>
      <Button
        type="switch"
        onClick={() => onChange(rightValue)}
        isActive={active === rightValue}
        
      >
        {rightLabel}
      </Button>
    </div>
  );
};

export default Switcher;
