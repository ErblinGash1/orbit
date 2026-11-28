import styles from './Reticle.module.css'

const steps = (count: number) => Array.from({ length: count }, (_, index) => index)
const point = (deg: number, r: number) => {
  const angle = deg * Math.PI / 180
  return [(r * Math.cos(angle)).toFixed(2), (r * Math.sin(angle)).toFixed(2)] as const
}
const polar = (deg: number, r: number) => point(deg, r).join(' ')
const arc = (from: number, to: number) => `M ${polar(from, 265)} A 265 265 0 0 1 ${polar(to, 265)}`
const circle = (r: number, from: number) => `M ${polar(from, r)} A ${r} ${r} 0 1 1 ${polar(from + 180, r)} A ${r} ${r} 0 1 1 ${polar(from, r)}`

export default function Reticle() {
  return <div className={styles.wrapper} aria-hidden="true">
    <svg viewBox="-320 -320 640 640" data-scene="reticle">
      <defs>
        <clipPath id="reticle-clip"><circle r="205" /></clipPath>
        <filter id="reticle-bloom" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="tight" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="wide" />
          <feFlood className={styles.flood} result="glow" />
          <feComposite in="glow" in2="tight" operator="in" result="near" />
          <feComposite in="glow" in2="wide" operator="in" result="far" />
          <feMerge><feMergeNode in="far" /><feMergeNode in="near" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g data-scene="reticle-scan" clipPath="url(#reticle-clip)" className={styles.scan}>
        {steps(51).map((i) => <path key={i} d={`M-205 ${i * 8 - 201}H205`} />)}
      </g>
      <g data-scene="reticle-mesh" className={styles.mesh}>
        <circle r="150" /><circle r="190" />
        <circle r="190" className={styles.ping} /><circle r="190" className={styles.ping} />
        {steps(24).map((i) => <g key={i}>
          <path d={`M${polar(i * 15, 105)}L${polar(i * 15, 190)}`} />
          {[150, 190].map((r) => {
            const [x, y] = point(i * 15, r)
            return <circle key={r} cx={x} cy={y} r="1.6" fill="currentColor" />
          })}
        </g>)}
        {steps(72).map((i) => <path key={i} d={`M${polar(i * 5, 275)}L${polar(i * 5, i % 6 ? 281 : 289)}`} />)}
      </g>
      <g className={styles.stroke} filter="url(#reticle-bloom)">
        <g data-scene="reticle-ring">
          {[[121, 257], [270, 338], [27, 60]].map(([a, b]) => <path key={a} d={arc(a, b)} data-draw pathLength="1" />)}
        </g>
        {['M0 0H-300', 'M0 0H305', 'M0 0V-300', 'M0 0V305', 'M0 -22L19 11H-19Z', circle(70, -90), circle(115, 90)].map((d, i) =>
          <path key={d} d={d} data-draw pathLength="1" strokeWidth={i > 3 ? 1.5 : undefined} />)}
      </g>
    </svg>
  </div>
}
