import { useState } from 'react'
import { assets, profile, projects } from '../config'
import Arrow from './Arrow'
import styles from './Projects.module.css'

export default function Projects() {
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const active = hovered ?? focused

  return <section id="projects" className={styles.projects} aria-labelledby="projects-title">
    <header className={styles.heading} data-rise>
      <div><p className="mono">Points of interest</p><h2 id="projects-title" className="section-title">Projects</h2></div>
      <p>Four products I designed and built. Each one is a pin on the map.</p>
    </header>
    <div className={styles.layout}>
      <figure className={styles.map} data-rise>
        <img src={assets + 'img/level-2-kosovo.webp'} width="4096" height="2304" alt="Satellite map of Kosovo" loading="lazy" />
        <div className={styles.grid} aria-hidden="true" />
        <figcaption className="mono"><span>Kosovo</span><span>42.66° N &nbsp; 21.17° E</span></figcaption>
        {projects.map((item, i) => (
          <button key={item.name} type="button" className={styles.pin} data-active={active === i} style={{ left: item.point[0] + '%', top: item.point[1] + '%' }}
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(i) }}
            onPointerLeave={() => setHovered(null)} onFocus={() => setFocused(i)} onBlur={() => setFocused(null)}
            onClick={() => document.getElementById('project-' + i)?.focus()}>
            <i /><span className="mono">{item.name}</span>
          </button>
        ))}
      </figure>
      <div className={styles.cards}>
        {projects.map((item, i) => (
          <div data-rise key={item.name}>
            <article className={styles.card} id={'project-' + i} tabIndex={0} data-active={active === i}
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(i) }}
              onPointerLeave={() => setHovered(null)} onFocus={() => setFocused(i)}
              onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null) }}>
              <div className={styles.cardHead}><h3>{item.name}</h3><span className="mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span></div>
              <p>{item.copy}</p>
              <ul className={styles.tags} aria-label="Technologies">{item.tags.map((tag) => <li className="mono" key={tag}>{tag}</li>)}</ul>
              <a href={item.url || profile.github} className={styles.link}>{item.url ? 'View on GitHub' : 'GitHub profile'} <Arrow /></a>
            </article>
          </div>
        ))}
      </div>
    </div>
  </section>
}
