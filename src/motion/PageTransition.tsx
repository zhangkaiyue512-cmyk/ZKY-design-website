import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { useLocation, useNavigationType, type Location, type NavigationType } from 'react-router-dom'
import { PageMotionContext } from './PageMotionContext'
import { prepareProjectDestination, startProjectViewTransition, usesProjectViewTransition } from './projectViewTransition'
import '../styles/page-transition.css'

const panelCount = 6
const panelDuration = 300
const panelStagger = 24
const markIn = 160
const markOut = 140
const initialEnter = 240
const sweepDuration = panelDuration + (panelCount - 1) * panelStagger
const maskStyle = {
  '--mask-columns': panelCount,
  '--mask-duration': panelDuration + 'ms',
  '--mask-stagger': panelStagger + 'ms',
  '--mask-mark-in': markIn + 'ms',
  '--mask-mark-out': markOut + 'ms',
  '--page-initial-enter': initialEnter + 'ms',
} as CSSProperties

const basePath = import.meta.env.BASE_URL.slice(0, -1)

function appPathname(pathname: string) {
  if (pathname === basePath) return '/'
  return pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length) : pathname
}

export interface RouteFrame {
  location: Location
  navigationType: NavigationType
}

type Phase = 'initial-load' | 'initial-enter' | 'idle' | 'cover' | 'covered' | 'open' | 'prepare-shared' | 'shared'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToReducedMotion(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const prefersReducedMotion = () => window.matchMedia(reducedMotionQuery).matches

export function PageTransition({ children }: { children: (route: RouteFrame) => ReactNode }) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const reduced = useSyncExternalStore(subscribeToReducedMotion, prefersReducedMotion, () => false)
  const destination = useRef({ location, navigationType })
  const mask = useRef<HTMLDivElement>(null)
  const projectTransition = useRef<{ transition: ViewTransition; pathname: string } | null>(null)
  const clickedCover = useRef<{ pathname: string; element: HTMLElement } | null>(null)
  const focusPath = useRef<string | null>(null)
  const [current, setCurrent] = useState<RouteFrame>(destination.current)
  const [phase, setPhase] = useState<Phase>(reduced ? 'idle' : 'initial-load')
  const startup = phase === 'initial-load' || phase === 'initial-enter'
  const maskPhase = phase === 'cover' || phase === 'covered' || phase === 'open' ? phase : 'idle'
  const masked = maskPhase !== 'idle' && !reduced
  const pageReady = reduced || (phase === 'idle' && current.location.pathname === location.pathname)

  useLayoutEffect(() => {
    destination.current = { location, navigationType }
    if (reduced) {
      projectTransition.current?.transition.skipTransition()
      if (location !== current.location) setCurrent(destination.current)
      if (phase !== 'idle') setPhase('idle')
      return
    }

    if (phase === 'shared') {
      // The native snapshots must be removed before a new route effect can start.
      const running = projectTransition.current
      if (running && running.pathname !== location.pathname) running.transition.skipTransition()
      return
    }

    if (location === current.location) {
      if (phase === 'prepare-shared') setPhase('idle')
      return
    }
    if (location.pathname === current.location.pathname) {
      setCurrent(destination.current)
      if (phase === 'prepare-shared') setPhase('idle')
      return
    }

    if (phase === 'idle' || startup || phase === 'prepare-shared') {
      const shared = typeof document.startViewTransition === 'function'
        && usesProjectViewTransition(current.location.pathname, location.pathname)
      setPhase(shared ? 'prepare-shared' : 'cover')
    }
  }, [current.location, location, navigationType, phase, reduced, startup])

  useEffect(() => {
    if (reduced || (phase !== 'initial-load' && phase !== 'covered')) return
    const preparation = new AbortController()
    let logoTimer: number | undefined
    const logo = phase === 'covered'
      ? new Promise<void>(resolve => { logoTimer = window.setTimeout(resolve, markIn) })
      : Promise.resolve()

    void Promise.all([logo, prepareProjectDestination(location.pathname, preparation.signal).catch(() => {})]).then(() => {
      if (preparation.signal.aborted || destination.current.location.pathname !== location.pathname) return
      if (phase === 'covered') {
        setCurrent(destination.current)
        setPhase('open')
      } else {
        setPhase('initial-enter')
      }
    })
    return () => {
      preparation.abort()
      window.clearTimeout(logoTimer)
    }
  }, [location.pathname, phase, reduced])

  useEffect(() => {
    if (phase !== 'prepare-shared' || reduced) return
    const preparation = new AbortController()
    const pathname = location.pathname
    if (!usesProjectViewTransition(current.location.pathname, pathname)) return
    const preferred = clickedCover.current?.pathname === pathname ? clickedCover.current.element : null
    const isDestination = () => !preparation.signal.aborted && destination.current.location.pathname === pathname
    let started = false

    const start = async () => {
      const previous = projectTransition.current
      if (previous) {
        previous.transition.skipTransition()
        await previous.transition.finished.catch(() => {})
      }
      if (!isDestination()) return

      clickedCover.current = null
      const transition = startProjectViewTransition(current.location.pathname, pathname, preferred, () => {
        if (isDestination() && !prefersReducedMotion()) setCurrent(destination.current)
      })
      started = true
      projectTransition.current = { transition, pathname }
      setPhase('shared')
      const finish = () => {
        if (projectTransition.current?.transition !== transition) return
        projectTransition.current = null
        setPhase(value => value === 'shared' ? 'idle' : value)
      }
      void transition.finished.then(finish, finish)
    }

    const useMask = () => { if (isDestination()) setPhase('cover') }
    void prepareProjectDestination(pathname, preparation.signal)
      .then(ready => ready ? start() : useMask())
      .catch(useMask)
    return () => { if (!started) preparation.abort() }
  }, [current.location.pathname, location.pathname, phase, reduced])

  useEffect(() => {
    if (!masked) return
    const overlay = mask.current!
    const preventScroll = (event: WheelEvent) => event.preventDefault()
    overlay.addEventListener('wheel', preventScroll, { passive: false })
    return () => overlay.removeEventListener('wheel', preventScroll)
  }, [masked])

  useEffect(() => {
    if (phase !== 'cover' && phase !== 'open' && phase !== 'initial-enter') return
    // Finish even if the browser skips an animation or transition event.
    const duration = phase === 'initial-enter' ? initialEnter : sweepDuration
    const timer = window.setTimeout(() => finishPhase(phase), duration + 64)
    return () => clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (!pageReady || current.location !== location || focusPath.current !== location.pathname) return
    focusPath.current = null
    if (document.activeElement !== document.body) return
    const main = document.getElementById('content')
    if (!main) return
    const target = main.querySelector<HTMLElement>('h1[tabindex]') ?? main
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1
    target.focus({ preventScroll: true })
  }, [current.location, location, pageReady])

  function finishPhase(finished: 'cover' | 'open' | 'initial-enter') {
    setPhase(value => value === finished ? (finished === 'cover' ? 'covered' : 'idle') : value)
  }

  return (
    <>
      <div className="site-route-frame" data-page-motion={pageReady ? 'ready' : 'busy'} data-page-transition={phase}
        inert={masked} onClickCapture={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
        if (current.location.pathname === appPathname(window.location.pathname)) {
          const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
          const linkPathname = link && appPathname(link.pathname)
          const cover = link?.querySelector<HTMLElement>('[data-project-cover]')
            ?? link?.closest('.more-work-card')?.querySelector<HTMLElement>('[data-project-cover]') ?? null
          clickedCover.current = linkPathname && cover ? { pathname: linkPathname, element: cover } : null
          if (link && link.origin === window.location.origin && linkPathname !== current.location.pathname) {
            focusPath.current = event.detail === 0 && document.activeElement === link && !link.target ? linkPathname : null
          }
          return
        }
        // Browser history can change before React has committed the first click.
        event.preventDefault()
        event.stopPropagation()
      }}>
        <PageMotionContext.Provider value={pageReady}>{children(current)}</PageMotionContext.Provider>
      </div>
      <div ref={mask} className="site-route-mask" aria-hidden="true" data-phase={maskPhase}
        data-startup={startup && !reduced ? phase : undefined} style={maskStyle} onAnimationEnd={event => {
          if (event.target === event.currentTarget && event.animationName === 'site-route-initial-enter') finishPhase('initial-enter')
        }}>
        <div className="site-route-mask__panels">
          {Array.from({ length: panelCount }, (_, index) => (
            <span
              key={index}
              style={{ '--mask-index': index } as CSSProperties}
              onTransitionEnd={index === panelCount - 1 ? event => {
                if (event.propertyName === 'transform' && (phase === 'open' || phase === 'cover')) finishPhase(phase)
              } : undefined}
            />
          ))}
        </div>
        <img className="site-route-mask__mark" src="/brand/logo-white.svg" width="996" height="492" alt="" />
      </div>
    </>
  )
}
