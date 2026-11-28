import type { RefObject } from 'react'
import styles from './Readout.module.css'

export type ReadoutRefs = { width: RefObject<HTMLSpanElement | null>; coordinates: RefObject<HTMLSpanElement | null> }

export default function Readout({ refs }: { refs: ReadoutRefs }) {
  return <div className={'mono ' + styles.readout} data-scene="readout" aria-hidden="true">
    <div><i /> VIEW <span ref={refs.width}>14,000 km</span></div>
    <span ref={refs.coordinates}>30.0000° N &nbsp; 10.0000° E</span>
  </div>
}
