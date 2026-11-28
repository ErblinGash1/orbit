import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import { profile } from '../config'
import Arrow from './Arrow'
import styles from './Header.module.css'

const links = ['Stack', 'Projects', 'About', 'Contact']

export default function Header({ onStack }: { onStack: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 1024px)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [open])

  return (
    <header className={styles.header} data-reveal="header" data-open={open}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          event.currentTarget.querySelector('button')?.focus()
        }
      }}>
      <a href="#top" className={styles.brand} aria-label="Erblin — home" onClick={() => setOpen(false)}><i />erblin<span>.dev</span></a>
      <nav id="main-navigation" className={styles.nav} aria-label="Main navigation">
        {links.map((link) => <a key={link} href={'#' + link.toLowerCase()} onClick={(event) => {
          if (link === 'Stack') onStack(event)
          setOpen(false)
        }}>{link}</a>)}
      </nav>
      <div className={styles.actions}>
        <a href={profile.email === 'hello@example.com' ? '#contact' : 'mailto:' + profile.email} className="button outline" onClick={() => setOpen(false)}>Say hello <Arrow /></a>
        <button className={styles.toggle} type="button" aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d={open ? 'M4 4l10 10M14 4 4 14' : 'M3 6h12M3 12h12'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  )
}
