import {
  createContext, createElement, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type AnimationEvent, type ComponentPropsWithoutRef, type CSSProperties, type FocusEvent, type HTMLAttributes, type PointerEvent, type Ref,
} from 'react'
import { usePageMotionReady } from './PageMotionContext'
import '../styles/content-reveal.css'

type RevealTag = 'div' | 'header' | 'section' | 'article' | 'aside' | 'li' | 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'img' | 'figure' | 'dl'
type RevealState = 'pending' | 'playing' | 'shown'

interface ContentRevealOptions {
  durationMs?: number
  delayMs?: number
  distance?: number
  amount?: number
  trigger?: 'viewport' | 'page-ready'
  disabled?: boolean
  settleOnHover?: boolean
}

type RevealEvents = Pick<HTMLAttributes<HTMLElement>, 'onFocusCapture' | 'onPointerDownCapture' | 'onPointerEnter' | 'onAnimationEnd'>

export type ContentRevealProps<Tag extends RevealTag = 'div'> = Omit<ComponentPropsWithoutRef<Tag>, keyof RevealEvents> & RevealEvents & ContentRevealOptions & {
  as?: Tag
  ref?: Ref<HTMLElementTagNameMap[Tag]>
}

const RevealParent = createContext(false)
const reducedQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : undefined

function subscribeToReduction(change: () => void) {
  reducedQuery?.addEventListener('change', change)
  return () => reducedQuery?.removeEventListener('change', change)
}

const reducedSnapshot = () => reducedQuery?.matches ?? false

export function ContentReveal<Tag extends RevealTag = 'div'>({
  as, durationMs = 600, delayMs = 0, distance = 14, amount = 0, trigger = 'viewport',
  disabled = false, settleOnHover = false, ref, style,
  onFocusCapture, onPointerDownCapture, onPointerEnter, onAnimationEnd, ...attributes
}: ContentRevealProps<Tag>) {
  const tag = as ?? 'div'
  const pageReady = usePageMotionReady()
  const ready = useRef(pageReady)
  const nested = useContext(RevealParent)
  const reduced = useSyncExternalStore(subscribeToReduction, reducedSnapshot, () => true)
  const enabled = !nested && !disabled && !reduced
    && (trigger === 'page-ready' || typeof IntersectionObserver === 'function')
  const target = useRef<HTMLElement>(null)
  const [state, setState] = useState<RevealState>('pending')
  const finish = () => setState('shown')
  const bindRef = useCallback((element: HTMLElement | null) => {
    target.current = element
    const typed = element as HTMLElementTagNameMap[Tag] | null
    if (typeof ref === 'function') return ref(typed)
    if (ref) ref.current = typed
  }, [ref])

  useLayoutEffect(() => {
    ready.current = pageReady
    setState(current => {
      if (!enabled || (!pageReady && current === 'playing')) return 'shown'
      if (current === 'pending' && pageReady && trigger === 'page-ready') return 'playing'
      return current
    })
  }, [enabled, pageReady, trigger])

  useEffect(() => {
    const element = target.current
    if (!enabled || !element || state !== 'pending' || trigger !== 'viewport') return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < amount) return
      observer.disconnect()
      const restingHover = settleOnHover && matchMedia('(hover: hover) and (pointer: fine)').matches && element.matches(':hover')
      setState(current => current === 'pending' ? (ready.current && !restingHover ? 'playing' : 'shown') : current)
    }, { threshold: amount })
    observer.observe(element)
    return () => observer.disconnect()
  }, [tag, amount, enabled, settleOnHover, state, trigger])

  const revealStyle = {
    ...style,
    '--content-reveal-duration': `${durationMs}ms`,
    '--content-reveal-delay': `${delayMs}ms`,
    '--content-reveal-distance': `${distance}px`,
  } as CSSProperties

  return (
    <RevealParent.Provider value={nested || enabled}>
      {createElement(tag, {
        ...attributes,
        ref: bindRef,
        style: enabled && state !== 'shown' ? revealStyle : style,
        'data-content-reveal': enabled ? state : undefined,
        'data-content-reveal-variant': enabled && distance !== 0 ? 'rise' : undefined,
        'data-content-reveal-trigger': enabled && trigger === 'page-ready' ? trigger : undefined,
        onFocusCapture: (event: FocusEvent<HTMLElement>) => {
          if (enabled) finish()
          onFocusCapture?.(event)
        },
        onPointerDownCapture: (event: PointerEvent<HTMLElement>) => {
          if (enabled) finish()
          onPointerDownCapture?.(event)
        },
        onPointerEnter: (event: PointerEvent<HTMLElement>) => {
          if (enabled && settleOnHover && event.pointerType === 'mouse') finish()
          onPointerEnter?.(event)
        },
        onAnimationEnd: (event: AnimationEvent<HTMLElement>) => {
          if (enabled && event.currentTarget === event.target && event.animationName.startsWith('content-reveal-')) finish()
          onAnimationEnd?.(event)
        },
      })}
    </RevealParent.Provider>
  )
}
