import styles from "./Speech.module.css";

// Where the mouth of the pig is on each card, in hundredths of the width of the
// card, across and down.
const MOUTHS = { inveja: [78, 49], ira: [64, 80], gula: [58, 55], frugalidade: [60, 70] };

// The speech balloon of the pig on a card in large: it comes out of its mouth,
// up and to the right, and fades after a while. Sizes are in cqw, so they follow
// the card.
const Speech = ({ card, line }) => {
  const [x, y] = MOUTHS[card];

  return (
    <div className={styles.speech} style={{ "--x": `${x}cqw`, "--y": `${y}cqw` }}>
      <p className={styles.bubble}>{line}</p>
      <svg className={styles.tail} viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M100 0L0 100L100 44" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
};

export default Speech;
