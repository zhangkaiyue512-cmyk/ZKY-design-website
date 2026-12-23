import { useLegacyArtworkUnit } from '../useLegacyArtworkUnit'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { useProjectHotspotFeedback } from '../ProjectHotspotFeedback'
import { FlexGalaxyInteractionGuide, type GuideClickCue } from '../flexgalaxy/FlexGalaxyInteractionGuide'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'
import type { ProjectImage } from '../../../data/project-details/types'

const media = `${import.meta.env.BASE_URL}project-details/authing/theme`
const light = `${media}/light-clean.webp`
const dark = `${media}/dark-clean.webp`

const ENTRY_DELAY_MS = 1500
const THEME_HOLD_MS = 3000
const THEME_TRANSITION_MS = 1250 // Matches --authing-transition in project-authing.css.

export function AuthingThemeSwitch({ slot, block }: { slot?: string; block: ProjectImage }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [hasSwitched, setHasSwitched] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const [lightSource, setLightSource] = useState(light)
  const [inView, setInView] = useState(false)
  const [autoPlay, setAutoPlay] = useState(true)
  const [posterReady, setPosterReady] = useState(false)
  const reducedMotion = useReducedMotion()
  const stage = useRef<HTMLDivElement>(null)
  useLegacyArtworkUnit(stage, '--authing-theme-unit')
  const isViewing = useRef(false)
  const lastTransition = useRef(0)
  const darkFrame = useRef<HTMLImageElement>(null)
  const requestId = useRef(0)
  const [stepCue, setStepCue] = useState<GuideClickCue>()
  const hotspot = useProjectHotspotFeedback()
  const playbackHotspot = useProjectHotspotFeedback()
  const switchButton = useRef<HTMLButtonElement>(null)

  const choose = useCallback(async (next: 'light' | 'dark', automatic = false) => {
    if (!automatic) setAutoPlay(false)
    const id = ++requestId.current
    setError(false)
    if (next === 'light') {
      setPending(false)
      if (theme !== 'light') {
        lastTransition.current = performance.now()
        setTheme('light')
        setHasSwitched(true)
      }
      return
    }
    if (theme === 'dark') return
    setPending(true)
    try {
      const target = darkFrame.current
      if (!target) throw new Error('Dark artwork unavailable')
      await target.decode()
      if (id !== requestId.current || (automatic && !isViewing.current)) return
      lastTransition.current = performance.now()
      setTheme('dark')
      setHasSwitched(true)
    } catch {
      if (id === requestId.current) setError(true)
    } finally {
      if (id === requestId.current) setPending(false)
    }
  }, [theme])

  useEffect(() => {
    const element = stage.current
    if (!element || !('IntersectionObserver' in window)) return
    let intersects = false
    const syncVisibility = () => {
      const visible = intersects && document.visibilityState === 'visible'
      isViewing.current = visible
      setInView(visible)
    }
    const observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting && entry.intersectionRatio >= 0.35
      syncVisibility()
    }, { threshold: 0.35 })
    observer.observe(element)
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
      isViewing.current = false
    }
  }, [])

  useEffect(() => {
    if (!autoPlay || reducedMotion || !inView || !posterReady || pending || error) return
    const finish = Math.max(0, THEME_TRANSITION_MS - (performance.now() - lastTransition.current))
    const delay = hasSwitched ? THEME_HOLD_MS + finish : ENTRY_DELAY_MS
    const timer = window.setTimeout(() => {
      if (isViewing.current) void choose(theme === 'light' ? 'dark' : 'light', true)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [autoPlay, reducedMotion, inView, posterReady, hasSwitched, pending, error, choose, theme])

  function togglePlayback() {
    if (autoPlay) {
      ++requestId.current
      setPending(false)
    }
    setAutoPlay(!autoPlay)
  }

  const artwork = (
        <div ref={stage} className="authing-theme-demo__stage" onClickCapture={hotspot.capture} data-theme={theme} data-testid="authing-theme-demo" aria-busy={pending}>
          <img className="authing-theme-demo__board" src={lightSource} alt={block.alt}
            width={block.width} height={block.height} loading={inView ? 'eager' : 'lazy'} decoding="async"
            onLoad={() => setPosterReady(true)}
            onError={() => { if (lightSource !== block.src) setLightSource(block.src) }} />
          <img ref={darkFrame} className="authing-theme-demo__board authing-theme-demo__board--dark"
            src={dark} alt="" width={1920} height={1080} loading={inView ? 'eager' : 'lazy'} decoding="async" aria-hidden="true" />
          <div className="authing-theme-demo__screen" aria-hidden="true">
            <img src={lightSource} alt="" width={2560} height={1440} loading="lazy" decoding="async" />
            <div className="authing-theme-demo__wipe">
              <img src={dark} alt="" width={1920} height={1080} loading="lazy" decoding="async" />
            </div>
          </div>
          <button ref={switchButton} type="button" role="switch" aria-checked={theme === 'dark'} aria-label="深色主题"
            title={theme === 'dark' ? '切回浅色主题' : '切换至深色主题'}
            className="authing-theme-demo__switch"
            onClick={event => {
              event.stopPropagation()
              if (event.nativeEvent.isTrusted) setStepCue({ index: theme === 'dark' ? 1 : 0, time: performance.now() })
              void choose(theme === 'dark' ? 'light' : 'dark')
            }}>
            <span className="authing-theme-demo__handle" aria-hidden="true">
              <img src={`${media}/gear.svg`} alt="" width={30} height={30} />
            </span>
          </button>
          {hotspot.overlay}
        </div>
  )
  return (
    <div className="detail-story__guided-artwork authing-theme-demo">
      {slot ? <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{artwork}</ProjectGalleryFigure> : artwork}
      <div className="authing-theme-demo__controls">
        <FlexGalaxyInteractionGuide variant="authing-theme"
          activeStep={hasSwitched ? (theme === 'dark' ? 0 : 1) : undefined}
          stepCue={stepCue}
          onSelectStep={index => {
            const next = index === 0 ? 'dark' : 'light'
            if (next !== theme) switchButton.current?.click()
            else void choose(next)
          }} />
        {slot && !reducedMotion && (
          <button className="authing-theme-demo__playback" type="button" onClickCapture={playbackHotspot.capture} onClick={togglePlayback} style={{position: 'relative'}}>
            {autoPlay ? '暂停自动切换' : '继续自动切换'}
            {playbackHotspot.overlay}
          </button>
        )}
      </div>
      {error && <p className="authing-theme-demo__error" role="status">深色画面暂未加载，请刷新后再试。</p>}
    </div>
  )
}

export function AuthingThemeSwitchPreview({ image }: { image: GalleryImage }) {
  return <AuthingThemeSwitch block={{ ...image, type: 'image' }} />
}
