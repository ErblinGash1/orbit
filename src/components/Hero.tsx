import type { MouseEvent } from 'react'
import { assets, profile } from '../config'
import Arrow from './Arrow'
import Chars from './Chars'
import styles from './Hero.module.css'

export default function Hero({ onStack }: { onStack: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heading}>
        <p className={'mono ' + styles.eyebrow} data-reveal="label">Erblin — Full-Stack Developer</p>
        <h1 id="hero-title" className="display" aria-label="From orbit, down to production." data-reveal="headline">
          <Chars text="From orbit," /><Chars text="down to production." />
        </h1>
      </div>
      <aside className={styles.callout} data-reveal="callout">
        <figure>
          <img src={assets + 'img/plate.webp'} width="1024" height="1024" alt="Satellite view of Prishtina" />
          <figcaption><span>Prishtina, Kosovo <small className="mono">42.66° N &nbsp; 21.17° E</small></span><a href={profile.github} className="button outline">GitHub <Arrow /></a></figcaption>
        </figure>
        <div className={styles.pager} aria-hidden="true"><i /><i /><i /><i /></div>
      </aside>
      <div className={styles.lower}>
        <p data-reveal="body">Self-taught full-stack developer. I design and ship SaaS products end to end: React and TypeScript in front, FastAPI and PostgreSQL behind.</p>
        <div className={styles.buttons} data-reveal="buttons">
          <a className="button" href="#projects">View Projects <Arrow /></a>
          <a className="button outline" href="#about">Read About Me</a>
        </div>
      </div>
      <a href="#stack" className={styles.scroll} data-reveal="scroll" onClick={onStack}>
        <span className="mono">Scroll to descend</span><span><Arrow down /></span>
      </a>
    </section>
  )
}
