import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore, type Ref } from 'react'
import { connectFooterReturnToTop } from '../motion/footerReturnToTop'
import { scrollToSection } from '../motion/scrollToSection'
import { AnimatedArrow } from './ui/AnimatedArrow'
import '../styles/return-to-top.css'

const footerEnter = 0.999
const footerExit = 0.75
const phoneQuery = '(max-width: 767px) and (hover: none) and (pointer: coarse), (max-width: 960px) and (max-height: 500px) and (orientation: landscape) and (hover: none) and (pointer: coarse)'
const isPhone = () => window.matchMedia(phoneQuery).matches
function subscribeToPhone(update: () => void) {
  const query = window.matchMedia(phoneQuery)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}

export function useReturnToTop(enabled: boolean, routeKey: string, dockToFooter = false) {
  const main = useRef<HTMLElement>(null)
  const footerButton = useRef<HTMLButtonElement>(null)
  const floating = useRef<HTMLDivElement>(null)
  const [floatingVisible, setFloatingVisible] = useState(false)
  const phoneFixed = useSyncExternalStore(subscribeToPhone, isPhone, () => false)
  const footerDock = dockToFooter && !phoneFixed

  useLayoutEffect(() => {
    const footer = footerButton.current
    if (!enabled || !footer) return
    if (phoneFixed) {
      footer.setAttribute('data-phone-fixed', '')
      const update = () => {
        const beyond = window.scrollY > window.innerHeight
        const board = beyond && window.innerWidth > window.innerHeight
          ? document.querySelector('[data-avoid-floating-controls] .project-gallery__frame')?.getBoundingClientRect()
          : undefined
        const button = board && floating.current?.getBoundingClientRect()
        const overlaps = board && button && board.top < button.bottom && board.bottom > button.top
          && board.left < button.right && board.right > button.left
        setFloatingVisible(beyond && !overlaps)
      }
      update()
      window.addEventListener('scroll', update, { passive: true })
      window.addEventListener('resize', update)
      return () => {
        footer.removeAttribute('data-phone-fixed')
        window.removeEventListener('scroll', update)
        window.removeEventListener('resize', update)
      }
    }
    if (footerDock && floating.current && main.current) {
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
  }, [enabled, routeKey, footerDock, phoneFixed])

  const returnToTop = useCallback(() => {
    const previousFocus = document.activeElement
    const isReturnControl = (element: Element | null) => element === footerButton.current || floating.current?.contains(element)
    const content = main.current
    const destination = content?.querySelector<HTMLElement>('h1[tabindex]') ?? content
    scrollToSection(0, phoneFixed ? 'instant' : 'smooth', {
      onSettle: completed => {
        const focus = document.activeElement
        const handedOver = footerDock && isReturnControl(previousFocus) && isReturnControl(focus)
        if (completed && (focus === previousFocus || focus === document.body || handedOver)) {
          destination?.focus({ preventScroll: true })
        }
      },
    })
  }, [footerDock, phoneFixed])

  return { main, footerButton, floating, floatingVisible, returnToTop, footerDock, phoneFixed }
}

export function FloatingBackToTop({ visible, onActivate, containerRef, dockToFooter, phoneFixed }: {
  visible: boolean
  onActivate: () => void
  containerRef: Ref<HTMLDivElement>
  dockToFooter: boolean
  phoneFixed: boolean
}) {
  return (
    <div ref={containerRef} className="site-top" data-footer-dock={dockToFooter || undefined} data-phone-fixed={phoneFixed || undefined}
      data-visible={dockToFooter ? undefined : visible} inert={dockToFooter ? undefined : !visible}>
      <button
        type="button"
        className="site-top__button ui-button-trigger"
        aria-label="返回顶部"
        onClick={onActivate}
      >
        <AnimatedArrow direction="up" size={24} />
      </button>
    </div>
  )
}
