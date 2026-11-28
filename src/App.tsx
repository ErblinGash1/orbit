import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Header from './components/Header'
import Hero from './components/Hero'
import Stack from './components/Stack'
import EarthCanvas, { LEVELS } from './components/EarthCanvas'
import type { Telemetry } from './components/EarthCanvas'
import Readout from './components/Readout'
import Reticle from './components/Reticle'
import LayerStack from './components/LayerStack'
import Projects from './components/Projects'
import About from './components/About'
import Contact from './components/Contact'
import { assets } from './config'
import styles from './App.module.css'

gsap.registerPlugin(ScrollTrigger)

const SCENE = { zoomEnds: 2, trackStarts: 1.9, trackDuration: .7, washStarts: 2.2, layersStart: 2.3, spreadStarts: 3.1, length: 4 }
const MAX_INTRO_WAIT = 2600
const integers = new Intl.NumberFormat('en', { maximumFractionDigits: 0 })
const decimals = new Intl.NumberFormat('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const heroPanel = useRef<HTMLDivElement>(null)
  const stackPanel = useRef<HTMLDivElement>(null)
  const camera = useRef({ zoom: 0 })
  const bitmaps = useRef<(ImageBitmap | undefined)[]>([])
  const [active, setActive] = useState<number | null>(null)
  const width = useRef<HTMLSpanElement>(null)
  const coordinates = useRef<HTMLSpanElement>(null)

  const updateReadout = useCallback(({ viewKm, lat, lon }: Telemetry) => {
    if (width.current) width.current.textContent = (viewKm < 100 ? decimals : integers).format(viewKm) + ' km'
    if (coordinates.current) coordinates.current.textContent = `${lat.toFixed(4)}° N   ${lon.toFixed(4)}° E`
  }, [])

  const goToStack = useCallback((behavior: ScrollBehavior) => {
    if (!scene.current || !pin.current) return
    const start = scene.current.getBoundingClientRect().top + window.scrollY
    const travel = scene.current.offsetHeight - pin.current.offsetHeight
    window.scrollTo({ top: start + travel * .955, behavior })
  }, [])

  function onStack(event: ReactMouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    if (location.hash !== '#stack') history.pushState(null, '', '#stack')
    goToStack(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')
  }

  useLayoutEffect(() => {
    if (!root.current || !scene.current) return
    const page = root.current
    const source = scene.current
    const select = gsap.utils.selector(page)
    const pick = (name: string) => select(`[data-scene="${name}"]`)
    const reveal = (name: string) => select(`[data-reveal="${name}"]`)
    const abort = new AbortController()
    const motion = gsap.matchMedia()
    let disposed = false
    let timeout = 0
    let hashFrame = 0

    const imagePromises = LEVELS.map(async (level, i) => {
      try {
        const response = await fetch(assets + 'img/' + level.file, { signal: abort.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const bitmap = await createImageBitmap(await response.blob())
        if (disposed) bitmap.close()
        else bitmaps.current[i] = bitmap
      } catch (error) {
        if (!disposed) console.warn('Orbit imagery:', level.file, error)
      }
    })
    const fonts = Promise.allSettled([
      document.fonts.load('500 1em "Space Grotesk"'),
      document.fonts.load('400 1em "Space Grotesk"'),
      document.fonts.load('400 1em "JetBrains Mono"'),
    ])
    const ready = Promise.race([
      Promise.all([imagePromises[0], fonts]),
      new Promise<void>((resolve) => { timeout = window.setTimeout(resolve, MAX_INTRO_WAIT) }),
    ]).finally(() => window.clearTimeout(timeout))

    const readHash = () => {
      cancelAnimationFrame(hashFrame)
      if (location.hash === '#stack') hashFrame = requestAnimationFrame(() => goToStack('instant'))
    }

    motion.add({ normal: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' }, (mode) => {
      const reduced = Boolean(mode.conditions?.reduced)
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } })
      const earth = pick('earth')
      const sky = pick('sky')
      const track = pick('track')
      const wash = pick('wash')
      const readout = pick('readout')
      const reticle = pick('reticle')
      const layer = pick('layers')[0] as HTMLElement
      const header = reveal('header')[0] as HTMLElement
      const rise = select('[data-rise]')

      let disposedMode = false
      camera.current.zoom = reduced ? 1 : 0

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: source, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 1 },
      })
      let stackVisible: boolean | undefined
      timeline.fromTo(track, { yPercent: 0 }, {
        yPercent: -50, duration: SCENE.trackDuration, ease: 'power1.inOut',
        onUpdate: () => {
          const visible = Number(gsap.getProperty(track[0], 'yPercent')) <= -25
          if (visible === stackVisible) return
          stackVisible = visible
          if (heroPanel.current) heroPanel.current.inert = visible
          if (stackPanel.current) stackPanel.current.inert = !visible
          if (!visible) setActive(null)
        },
      }, SCENE.trackStarts)
      timeline.fromTo(wash, { opacity: 0 }, { opacity: .93, duration: .5, ease: 'power1.inOut' }, SCENE.washStarts)
      timeline.fromTo(layer, { opacity: 0, scale: reduced ? 1 : 1.5 }, { opacity: 1, scale: 1, duration: .5, ease: 'power2.out' }, SCENE.layersStart)
      timeline.set({}, {}, SCENE.length)
      if (heroPanel.current) heroPanel.current.inert = false
      if (stackPanel.current) stackPanel.current.inert = true

      function solid(self: ScrollTrigger) {
        header.dataset.solid = String(self.progress > 0)
      }
      ScrollTrigger.create({ trigger: source, start: () => `bottom top+=${header.offsetHeight + 2}`, end: 'bottom top', onUpdate: solid, onRefresh: solid })

      if (reduced) {
        gsap.set(layer, { '--spread': .6 })
        intro.fromTo([...select('[data-reveal]'), ...earth], { opacity: 0 }, { opacity: 1, duration: .4, ease: 'power1.out' }, 0)
      } else {
        timeline.to(camera.current, { zoom: 1, duration: SCENE.zoomEnds, ease: 'power1.inOut' }, 0)
        timeline.to(sky, { scale: 1.22, opacity: 0, duration: .9, transformOrigin: '50% 140%' }, 0)
        timeline.fromTo(readout, { opacity: 0 }, { opacity: 1, duration: .3 }, .2)
        timeline.fromTo(reticle, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .4, ease: 'power2.out' }, 1.4)
        timeline.to(select('[data-draw]'), { strokeDashoffset: 0, duration: .4, ease: 'power2.out' }, 1.4)
        timeline.fromTo(pick('reticle-ring'), { rotation: -20, svgOrigin: '0 0' }, { rotation: 25, duration: 1.2 }, 1.4)
        timeline.to(pick('reticle-scan'), { opacity: 1, duration: .3 }, 1.5)
        timeline.fromTo(pick('reticle-mesh'), { scale: .92, opacity: 0, svgOrigin: '0 0' }, { scale: 1, opacity: 1, duration: .25, ease: 'power2.out' }, 1.7)
        timeline.to(readout, { opacity: 0, duration: .4 }, 2.2)
        timeline.to(reticle, { opacity: 0, scale: 1.3, duration: .4, ease: 'power1.in' }, 2.2)
        const blur = { px: 16 }
        timeline.to(blur, {
          px: 0, duration: .5, ease: 'power2.out',
          onUpdate: () => { layer.style.filter = blur.px > .05 && blur.px < 15.95 ? `blur(${blur.px}px)` : '' },
        }, SCENE.layersStart)
        timeline.to(layer, { '--spread': 1, duration: .6, ease: 'power2.inOut' }, SCENE.spreadStarts)

        intro.fromTo(earth, { opacity: 0, filter: 'blur(40px)' }, { opacity: 1, filter: 'blur(0px)', duration: .8, clearProps: 'filter' }, 0)
        // The horizon uses separate elements for its intro fade and its scroll fade.
        intro.fromTo(pick('sky-art'), { opacity: 0 }, { opacity: 1, duration: .8 }, 0)
        const enter = (name: string, at: number, y: number, blurPx: number, duration: number) =>
          intro.fromTo(reveal(name), { opacity: 0, y, filter: `blur(${blurPx}px)` }, { opacity: 1, y: 0, filter: 'blur(0px)', duration, clearProps: 'filter,transform' }, at)
        enter('header', .1, 24, 8, .45)
        enter('label', .1, 20, 8, .45)
        enter('body', .35, 30, 8, .5)
        intro.set(reveal('headline'), { opacity: 1 }, .35)
        select('[data-line]').forEach((line, i) => {
          intro.fromTo(line.querySelectorAll('[data-char]'), { opacity: 0, yPercent: 35, filter: 'blur(12px)' }, {
            opacity: 1, yPercent: 0, filter: 'blur(0px)', stagger: .02, duration: .4, clearProps: 'filter,transform',
          }, i ? .5 : .35)
        })
        enter('buttons', .6, 20, 8, .5)
        enter('scroll', .65, 20, 8, .5)
        enter('callout', .95, 16, 10, .4)

        gsap.set(rise, { opacity: 0, y: 30, filter: 'blur(8px)' })
        const show = mode.add('show', (items: Element[]) => gsap.to(items, {
          opacity: 1, y: 0, filter: 'blur(0px)', duration: .6, stagger: .08, ease: 'power2.out', clearProps: 'filter,transform',
        })) as (items: Element[]) => void
        ScrollTrigger.batch(rise, { start: 'top 88%', once: true, onEnter: (items) => show(items), onEnterBack: (items) => show(items) })
      }

      const tilt = { x: 0, y: 0 }
      const tiltOptions = {
        duration: .8, ease: 'power3.out',
        onUpdate: () => {
          layer.style.setProperty('--tx', tilt.x + 'deg')
          layer.style.setProperty('--ty', tilt.y + 'deg')
        },
      }
      const up = reduced ? null : gsap.quickTo(tilt, 'x', tiltOptions)
      const side = reduced ? null : gsap.quickTo(tilt, 'y', tiltOptions)
      const aim = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || !stackVisible) return
        up?.((.5 - event.clientY / window.innerHeight) * 8)
        side?.((event.clientX / window.innerWidth - .5) * 14)
      }
      const resetTilt = () => { up?.(0); side?.(0) }
      if (!reduced) {
        source.addEventListener('pointermove', aim, { passive: true })
        source.addEventListener('pointerleave', resetTilt)
      }

      void ready.then(() => {
        if (disposedMode) return
        intro.play()
        ScrollTrigger.refresh()
        readHash()
      })

      return () => {
        disposedMode = true
        source.removeEventListener('pointermove', aim)
        source.removeEventListener('pointerleave', resetTilt)
        layer.style.removeProperty('filter')
        layer.style.removeProperty('--tx')
        layer.style.removeProperty('--ty')
        header.removeAttribute('data-solid')
      }
    }, page)

    window.addEventListener('hashchange', readHash)
    return () => {
      disposed = true
      abort.abort()
      window.clearTimeout(timeout)
      cancelAnimationFrame(hashFrame)
      window.removeEventListener('hashchange', readHash)
      motion.revert()
      bitmaps.current.forEach((bitmap) => bitmap?.close())
      bitmaps.current = []
    }
  }, [goToStack])

  return <div ref={root} id="top">
    <a className="button skip-link" href="#projects">Skip to projects</a>
    <Header onStack={onStack} />
    <main>
      <div className={styles.scene} ref={scene} data-scene="scene">
        <div className={styles.pin} ref={pin}>
          <div className={styles.stage} aria-hidden="true">
            <EarthCanvas bitmaps={bitmaps} camera={camera} onFrame={updateReadout} />
            <div className={styles.sky} data-scene="sky"><div className={styles.skyArt} data-scene="sky-art" /></div>
            <div className={styles.wash} data-scene="wash" />
            <Readout refs={{ width, coordinates }} />
            <Reticle />
            <LayerStack active={active} />
          </div>
          <div className={styles.track} data-scene="track">
            <div ref={heroPanel}><Hero onStack={onStack} /></div>
            <div ref={stackPanel} inert><Stack active={active} onActive={setActive} /></div>
          </div>
        </div>
      </div>
      <Projects />
      <About />
      <Contact />
    </main>
  </div>
}
