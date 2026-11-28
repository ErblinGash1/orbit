import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import styles from './EarthCanvas.module.css'

export const LEVELS = [
  { file: 'level-0-earth.webp', widthKm: 14000, width: 4096, height: 2048, target: [.56, .52] },
  { file: 'level-1-balkans.webp', widthKm: 1400, width: 4096, height: 2304, target: [.5, .5] },
  { file: 'level-2-kosovo.webp', widthKm: 140, width: 4096, height: 2304, target: [.5, .5] },
  { file: 'level-3-prishtina.webp', widthKm: 24, width: 4096, height: 2304, target: [.5, .5] },
]

const START = { lat: 30, lon: 10 }
const END = { lat: 42.6629, lon: 21.1655 }
const END_KM = 6
const FADE = .25
const SAMPLES = 600

export type Telemetry = { viewKm: number; lat: number; lon: number }
export type Camera = { zoom: number }

type Props = {
  bitmaps: RefObject<(ImageBitmap | undefined)[]>
  camera: RefObject<Camera>
  onFrame: (values: Telemetry) => void
}

const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const clamp = (value: number) => Math.max(0, Math.min(1, value))

export default function EarthCanvas({ bitmaps, camera, onFrame }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return

    let frame = 0
    let width = 0
    let height = 0
    let startScale = 0
    let maxLog = 0
    let originX = 0
    let originY = 0
    let lastZoom = -1
    let lastMask = -1
    let thresholds: number[] = []

    function rectangle(level: typeof LEVELS[number], p: number, pxPerKm: number) {
      const scale = pxPerKm / (level.width / level.widthKm)
      return {
        x: level.target[0] * level.width - lerp(originX, width / 2, p) / scale,
        y: level.target[1] * level.height - lerp(originY, height / 2, p) / scale,
        w: width / scale,
        h: height / scale,
      }
    }

    function resize() {
      if (!el || !ctx) return
      const bounds = el.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(width * dpr)
      el.height = Math.round(height * dpr)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'

      const earth = LEVELS[0]
      const cover = Math.max(width / earth.width, height / earth.height)
      const fullWidth = earth.width * cover
      const fullHeight = earth.height * cover
      originX = (width - fullWidth) / 2 + earth.target[0] * fullWidth
      originY = (height - fullHeight) * .25 + earth.target[1] * fullHeight
      startScale = fullWidth / earth.widthKm
      // In portrait, fit the city vertically as well so the final frame stays filled.
      const finalScale = Math.max(width / END_KM, height / (LEVELS[3].widthKm * LEVELS[3].height / LEVELS[3].width * .94))
      maxLog = Math.log(finalScale / startScale)
      thresholds = LEVELS.map((level, i) => {
        if (!i) return -Infinity
        for (let step = 0; step <= SAMPLES; step++) {
          const p = step / SAMPLES
          const log = p * maxLog
          const { x, y, w, h } = rectangle(level, p, startScale * Math.exp(log))
          if (x >= 0 && y >= 0 && x + w <= level.width && y + h <= level.height) return log
        }
        return Infinity
      })
      lastZoom = -1
    }

    function draw() {
      frame = requestAnimationFrame(draw)
      if (!el || !ctx || !width || !height) return
      const p = clamp(camera.current.zoom)
      const mask = bitmaps.current.reduce((value, img, i) => value | (img ? 1 << i : 0), 0)
      if (p === lastZoom && mask === lastMask) return
      lastZoom = p
      lastMask = mask

      const log = p * maxLog
      const pxPerKm = startScale * Math.exp(log)
      const layers = LEVELS.map((level, i) => ({
        level,
        img: bitmaps.current[i],
        alpha: i ? clamp((log - thresholds[i]) / FADE) : 1,
      })).filter(({ img, alpha }) => img && alpha > 0)
      const opaque = layers.findLastIndex(({ alpha }) => alpha === 1)

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, el.width, el.height)
      for (const { level, img, alpha } of layers.slice(Math.max(0, opaque))) {
        if (!img) continue
        const { x, y, w, h } = rectangle(level, p, pxPerKm)
        ctx.globalAlpha = alpha
        ctx.drawImage(img, x, y, w, h, 0, 0, el.width, el.height)
      }
      ctx.globalAlpha = 1
      onFrame({ viewKm: width / pxPerKm, lat: lerp(START.lat, END.lat, p), lon: lerp(START.lon, END.lon, p) })
    }

    const observer = new ResizeObserver(resize)
    observer.observe(el)
    resize()
    draw()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [bitmaps, camera, onFrame])

  return <canvas ref={canvas} className={styles.canvas} data-scene="earth" aria-hidden="true" />
}
