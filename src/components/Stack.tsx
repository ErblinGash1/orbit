import { stack } from '../config'
import Arrow from './Arrow'
import styles from './Stack.module.css'

type Props = { active: number | null; onActive: (value: number | null) => void }

export default function Stack({ active, onActive }: Props) {
  return (
    <section id="stack" className={styles.stack} aria-labelledby="stack-title">
      <div className={styles.heading}>
        <p className="mono">Stack</p>
        <h2 id="stack-title" className="display"><span>Four Layers.</span><span>One Shipped Product.</span></h2>
      </div>
      <p className={styles.lead}>From the interface to the infrastructure, I build every layer myself, and I'm upfront about the ones I'm still learning.</p>
      <div className={styles.cards}>
        {stack.map((item, i) => (
          <article key={item.name} tabIndex={0} className={styles.card} data-active={active === i}
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') onActive(i) }}
            onPointerLeave={(event) => { if (event.pointerType === 'mouse' && !event.currentTarget.matches(':focus')) onActive(null) }}
            onFocus={() => onActive(i)} onBlur={() => onActive(null)}
            onClick={(event) => event.currentTarget.focus({ preventScroll: true })}>
            <div className={styles.cardHead}><h3>{item.name}</h3><span aria-hidden="true" className="mono">{String(i + 1).padStart(2, '0')}</span></div>
            <p>{item.copy}</p>
            <div className={'mono ' + styles.tags}>{item.tags}</div>
            <div className={styles.arrow}><span><Arrow /></span></div>
          </article>
        ))}
      </div>
    </section>
  )
}
