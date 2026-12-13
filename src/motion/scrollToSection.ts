// Drive the document's scroll position so Motion, active links and the fixed
// header receive the same scroll events as they do with wheel/touch input.
let stop: (() => void) | undefined

export function cancelSectionScroll() {
  stop?.()
}

interface SectionScrollOptions {
  onSettle?: (completed: boolean) => void
  keepScrolling?: (event: Event) => boolean
}

export function scrollToSection(top: number, behavior: ScrollBehavior, { onSettle, keepScrolling }: SectionScrollOptions = {}) {
  cancelSectionScroll()
  const start = window.scrollY
  const end = Math.min(top, Math.max(0, document.documentElement.scrollHeight - innerHeight))
  const distance = end - start
  if (behavior !== 'smooth' || Math.abs(distance) < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, end)
    onSettle?.(true)
    return
  }

  const duration = Math.min(1450, Math.max(240, Math.sqrt(Math.abs(distance)) * 17))
  const input = new AbortController()
  let frame = 0
  let last: number | undefined
  let elapsed = 0
  const settle = (completed: boolean) => {
    cancelAnimationFrame(frame)
    input.abort()
    stop = undefined
    onSettle?.(completed)
  }
  const cancel = () => settle(false)
  stop = cancel
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'pagehide']) {
    window.addEventListener(type, event => {
      if (!keepScrolling?.(event)) cancel()
    }, { passive: true, signal: input.signal })
  }

  function advance(now: number) {
    // A busy first WebGL frame can stall the main thread. Bound the scroll
    // increment so intermediate reveals still receive real viewport positions.
    if (last !== undefined) elapsed += Math.min(now - last, 110)
    last = now
    const progress = Math.min(elapsed / duration, 1)
    const eased = progress * progress * (3 - 2 * progress)
    window.scrollTo(0, start + distance * eased)
    if (progress < 1) frame = requestAnimationFrame(advance)
    else settle(true)
  }
  frame = requestAnimationFrame(advance)
}
