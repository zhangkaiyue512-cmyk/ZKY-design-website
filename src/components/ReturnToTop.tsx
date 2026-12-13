import { useCallback, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { connectFooterReturnToTop } from '../motion/footerReturnToTop'
import { scrollToSection } from '../motion/scrollToSection'
import { AnimatedArrow } from './ui/AnimatedArrow'
import '../styles/return-to-top.css'

const footerEnter = 0.999
const footerExit = 0.75

export function useReturnToTop(enabled: boolean, routeKey: string, dockToFooter = false) {
  const main = useRef<HTMLElement>(null)
  const footerButton = useRef<HTMLButtonElement>(null)
  const floating = useRef<HTMLDivElement>(null)
  const [floatingVisible, setFloatingVisible] = useState(false)

  useLayoutEffect(() => {
    const footer = footerButton.current
    if (!enabled || !footer) return
    if (dockToFooter && floating.current && main.current) {
      return connectFooterReturnToTop(floating.current, footer, main.current)
    }

    function footerFitsViewport() {
      const bounds = footerButton.current?.getBoundingClientRect()
      return !!bounds && bounds.top >= 0 && bounds.bottom <= window.innerHeight
        && bounds.left >= 0 && bounds.right <= window.innerWidth
    }

    let footerAvailable = footerFitsViewport()
    let beyondFirstScreen = window.scrollY > window.innerHeight
    let lastVisible: boolean | undefined

    function update() {
      const visible = beyondFirstScreen && !footerAvailable
      if (visible === lastVisible) return
      lastVisible = visible
      setFloatingVisible(visible)
    }

    function onViewportChange() {
      const beyond = window.scrollY > window.innerHeight
      // A jump from the page top to the Footer can reach both boundaries in one frame.
      if (beyond && !beyondFirstScreen) footerAvailable = footerFitsViewport()
      beyondFirstScreen = beyond
      update()
    }

    // Allow a small overlap at the viewport edge before handing control back.
    const observer = new IntersectionObserver(([entry]) => {
      footerAvailable = entry.intersectionRatio >= (footerAvailable ? footerExit : footerEnter)
      update()
    }, { threshold: [footerExit, footerEnter] })
    observer.observe(footer)
    update()
    window.addEventListener('scroll', onViewportChange, { passive: true })
    window.addEventListener('resize', onViewportChange)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onViewportChange)
      window.removeEventListener('resize', onViewportChange)
    }
  }, [enabled, routeKey, dockToFooter])

  const returnToTop = useCallback(() => {
    const previousFocus = document.activeElement
    const isReturnControl = (element: Element | null) => element === footerButton.current || floating.current?.contains(element)
    const content = main.current
    const destination = content?.querySelector<HTMLElement>('h1[tabindex]') ?? content
    scrollToSection(0, 'smooth', {
      onSettle: completed => {
        const focus = document.activeElement
        const handedOver = dockToFooter && isReturnControl(previousFocus) && isReturnControl(focus)
        if (completed && (focus === previousFocus || focus === document.body || handedOver)) {
          destination?.focus({ preventScroll: true })
        }
      },
    })
  }, [dockToFooter])

  return { main, footerButton, floating, floatingVisible, returnToTop }
}

export function FloatingBackToTop({ visible, onActivate, containerRef, dockToFooter }: {
  visible: boolean
  onActivate: () => void
  containerRef: Ref<HTMLDivElement>
  dockToFooter: boolean
}) {
  return (
    <div ref={containerRef} className="site-top" data-footer-dock={dockToFooter || undefined}
      data-visible={dockToFooter ? undefined : visible} inert={dockToFooter ? undefined : !visible}>
      <button
        type="button"
        className="site-top__button ui-button-trigger"
        aria-label="返回顶部"
        onClick={onActivate}
      >
        <AnimatedArrow direction="up" size={24} effect="lift" />
      </button>
    </div>
  )
}
