import { useEffect, useRef } from 'react'
import styles from './Cursor.module.css'

export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const precise = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2
    let x = targetX
    let y = targetY
    let frame = 0
    let last = 0

    function follow(time: number) {
      if (!el) return
      const k = reduce.matches ? 1 : 1 - .7 ** ((time - (last || time - 16.67)) / 16.67)
      x += (targetX - x) * k
      y += (targetY - y) * k
      el.style.transform = `translate3d(${x}px,${y}px,0)`
      last = time
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > .15) frame = requestAnimationFrame(follow)
      else { frame = 0; last = 0 }
    }

    function hide() {
      if (!el) return
      el.dataset.visible = 'false'
      document.documentElement.removeAttribute('data-custom-cursor')
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
    }

    function move(event: PointerEvent) {
      if (!el || event.pointerType !== 'mouse' || !precise.matches) return
      targetX = event.clientX
      targetY = event.clientY
      if (el.dataset.visible !== 'true') { x = targetX; y = targetY }
      el.dataset.visible = 'true'
      const target = event.target
      el.dataset.over = String(target instanceof Element && !!target.closest('a,button,[tabindex]'))
      document.documentElement.dataset.customCursor = 'true'
      if (!frame) frame = requestAnimationFrame(follow)
    }

    function leave(event: MouseEvent) {
      if (!event.relatedTarget) hide()
    }

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('mouseout', leave)
    window.addEventListener('blur', hide)
    precise.addEventListener('change', hide)
    return () => {
      hide()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('mouseout', leave)
      window.removeEventListener('blur', hide)
      precise.removeEventListener('change', hide)
    }
  }, [])

  return <div ref={ref} className={styles.cursor} aria-hidden="true"><div /></div>
}
