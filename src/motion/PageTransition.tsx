import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useLocation, useNavigationType, type Location, type NavigationType } from 'react-router-dom'
import { sitePathname } from './sitePathname'
import { PageMotionContext } from './PageMotionContext'
import { prepareProjectDestination, startProjectViewTransition, usesProjectViewTransition } from './projectViewTransition'
import { ZkyLoadingMark, ZKY_LOADING_EXIT_MS } from './ZkyLoadingMark'
import '../styles/page-transition.css'

const initialEnter = 240
const loadingDelay = 180
const navigationDeadline = 1650

export interface RouteFrame {
  location: Location
  navigationType: NavigationType
}

type Phase = 'initial-load' | 'initial-enter' | 'idle' | 'prepare' | 'loading' | 'open' | 'shared'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToReducedMotion(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const prefersReducedMotion = () => window.matchMedia(reducedMotionQuery).matches

function RouteLoadingOverlay({ exiting }: { exiting: boolean }) {
  const [visible, setVisible] = useState(false)
  useLayoutEffect(() => {
    if (exiting) return
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setVisible(true))
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [exiting])
  return (
    <div className="site-route-loading" data-phase={exiting ? 'open' : 'loading'}
      data-visible={visible || undefined} aria-hidden="true">
      <ZkyLoadingMark className="site-route-loading__mark" exiting={exiting} />
    </div>
  )
}

export function PageTransition({ children, initialAlreadyPainted = false }: {
  children: (route: RouteFrame) => ReactNode
  initialAlreadyPainted?: boolean
}) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const reduced = useSyncExternalStore(subscribeToReducedMotion, prefersReducedMotion, () => false)
  const destination = useRef({ location, navigationType })
  const projectTransition = useRef<{ transition: ViewTransition; pathname: string } | null>(null)
  const clickedCover = useRef<{ pathname: string; element: HTMLElement } | null>(null)
  const focusPath = useRef<string | null>(null)
  const [current, setCurrent] = useState<RouteFrame>(destination.current)
  const [phase, setPhase] = useState<Phase>(reduced || initialAlreadyPainted ? 'idle' : 'initial-load')
  const startup = phase === 'initial-load' || phase === 'initial-enter'
  const waiting = phase === 'prepare' || phase === 'loading'
  const masked = phase === 'loading' && !reduced
  const pageReady = reduced || ((phase === 'idle' || phase === 'open') && current.location.pathname === location.pathname)

  useLayoutEffect(() => {
    destination.current = { location, navigationType }
    if (reduced) {
      projectTransition.current?.transition.skipTransition()
      if (location !== current.location) setCurrent(destination.current)
      if (phase !== 'idle') setPhase('idle')
      return
    }
    if (phase === 'shared') {
      const running = projectTransition.current
      if (running && running.pathname !== location.pathname) running.transition.skipTransition()
      return
    }
    if (location.pathname === current.location.pathname) {
      if (location !== current.location) setCurrent(destination.current)
      if (waiting) setPhase('idle')
      return
    }
    if (!waiting) setPhase('prepare')
  }, [current.location, location, navigationType, phase, reduced, waiting])

  useEffect(() => {
    if (phase !== 'initial-load' || reduced) return
    const preparation = new AbortController()
    void prepareProjectDestination(location.pathname, preparation.signal).catch(() => {}).then(() => {
      if (!preparation.signal.aborted) setPhase(value => value === 'initial-load' ? 'initial-enter' : value)
    })
    return () => preparation.abort()
  }, [location.pathname, phase, reduced])

  useEffect(() => {
    if (!waiting || reduced) return
    const preparation = new AbortController()
    const pathname = location.pathname
    const from = current.location.pathname
    const preferred = clickedCover.current?.pathname === pathname ? clickedCover.current.element : null
    const stillCurrent = () => !preparation.signal.aborted && destination.current.location.pathname === pathname
    let visible = false
    let started = false
    const show = window.setTimeout(() => {
      if (!stillCurrent()) return
      visible = true
      setPhase('loading')
    }, loadingDelay)
    const swap = () => {
      if (!stillCurrent()) return
      setCurrent(destination.current)
    }
    void prepareProjectDestination(pathname, preparation.signal, navigationDeadline).catch(() => false).then(ready => {
      if (!stillCurrent()) return
      window.clearTimeout(show)
      clickedCover.current = null
      if (!visible && ready && typeof document.startViewTransition === 'function' && usesProjectViewTransition(from, pathname)) {
        try {
          const transition = startProjectViewTransition(from, pathname, preferred, () => {
            // The native update can run after the preparation effect has cleaned up.
            if (destination.current.location.pathname === pathname && !prefersReducedMotion()) setCurrent(destination.current)
          })
          started = true
          projectTransition.current = { transition, pathname }
          setPhase('shared')
          const finish = () => {
            if (projectTransition.current?.transition !== transition) return
            projectTransition.current = null
            if (destination.current.location.pathname === pathname) setCurrent(destination.current)
            setPhase(value => value === 'shared' ? 'idle' : value)
          }
          void transition.finished.then(finish, finish)
          return
        } catch {
          // A native snapshot failure must never prevent navigation.
        }
      }
      swap()
      setPhase(visible ? 'open' : 'idle')
    })
    return () => {
      window.clearTimeout(show)
      if (!started) preparation.abort()
    }
  }, [current.location.pathname, location.pathname, reduced, waiting])

  useEffect(() => {
    if (phase !== 'open' && phase !== 'initial-enter') return
    const duration = phase === 'open' ? ZKY_LOADING_EXIT_MS : initialEnter
    const timer = window.setTimeout(() => setPhase(value => value === phase ? 'idle' : value), duration + 32)
    return () => window.clearTimeout(timer)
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

  return (
    <>
      <div className="site-route-frame" data-page-motion={pageReady ? 'ready' : 'busy'} data-page-transition={phase}
        inert={masked} aria-busy={masked || undefined} onClickCapture={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
        if (current.location.pathname === sitePathname(window.location.pathname)) {
          const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
          const linkPath = link?.origin === window.location.origin ? sitePathname(link.pathname) : null
          const cover = link?.querySelector<HTMLElement>('[data-project-cover]')
            ?? link?.closest('.more-work-card')?.querySelector<HTMLElement>('[data-project-cover]') ?? null
          clickedCover.current = linkPath && cover ? { pathname: linkPath, element: cover } : null
          if (link && linkPath && linkPath !== current.location.pathname) {
            focusPath.current = event.detail === 0 && document.activeElement === link && !link.target ? linkPath : null
          }
          return
        }
        // Browser history can change before React has committed the first click.
        event.preventDefault()
        event.stopPropagation()
      }}>
        <PageMotionContext.Provider value={pageReady}>{children(current)}</PageMotionContext.Provider>
      </div>
      {startup && !reduced && (
        <div className="site-route-startup" data-phase={phase} aria-hidden="true" />
      )}
      {!reduced && (phase === 'loading' || phase === 'open') && (
        <RouteLoadingOverlay exiting={phase === 'open'} />
      )}
    </>
  )
}
