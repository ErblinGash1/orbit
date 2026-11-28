import styles from './Chars.module.css'

export default function Chars({ text }: { text: string }) {
  return <span className={styles.line} data-line aria-hidden="true">
    {Array.from(text).map((char, i) => <span key={i} data-char>{char}</span>)}
  </span>
}
