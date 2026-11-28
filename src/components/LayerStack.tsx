import type { CSSProperties } from 'react'
import { assets, stack } from '../config'
import styles from './LayerStack.module.css'

const nodes = [[33, 91], [103, 130], [150, 78], [217, 147], [291, 100], [337, 195], [269, 245], [168, 208], [95, 278], [190, 302], [307, 311]]

function Contours() {
  return <svg viewBox="0 0 360 360" preserveAspectRatio="none">
    <defs>
      <filter id="contour-noise" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="17" />
        <feColorMatrix type="matrix" values="0 0 0 0 .36  0 0 0 0 .8  0 0 0 0 .94  1 0 0 0 0" />
        <feComponentTransfer>
          <feFuncA type="table" tableValues="0 .8 0 0 .65 0 0 .75 0 0 .8 0 0 .65 0 .8 0" />
        </feComponentTransfer>
      </filter>
    </defs>
    <rect width="360" height="360" filter="url(#contour-noise)" opacity=".52" />
  </svg>
}

function Network() {
  return <svg viewBox="0 0 360 360" preserveAspectRatio="none">
    <defs><pattern id="network-grid" width="52" height="52" patternUnits="userSpaceOnUse"><path d="M52 0H0V52" stroke="var(--outline)" fill="none" /></pattern></defs>
    <rect width="360" height="360" fill="url(#network-grid)" />
    <polyline points={nodes.map((node) => node.join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeOpacity=".72" />
    <path d="M103 130 168 208 217 147 269 245 190 302M291 100 269 245 307 311" fill="none" stroke="var(--accent)" strokeOpacity=".48" />
    {nodes.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="var(--signal)" />)}
  </svg>
}

export default function LayerStack({ active }: { active: number | null }) {
  return <div className={styles.anchor} data-scene="layers" aria-hidden="true">
    <div className={styles.perspective}>
      <div className={styles.iso}>
        {stack.map(({ name }, i) => (
          <div className={styles.plate} key={name} data-plate={i} data-active={active === i} data-muted={active !== null && active !== i} style={{ '--i': 1.5 - i } as CSSProperties}>
            {i < 2 && <img src={assets + 'img/plate.webp'} width="1024" height="1024" alt="" />}
            {i === 2 && <Contours />}
            {i === 3 && <Network />}
            <div className={styles.mark} />
          </div>
        ))}
      </div>
    </div>
  </div>
}
