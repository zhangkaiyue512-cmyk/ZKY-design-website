export function connectFooterReturnToTop(floating: HTMLDivElement, footerButton: HTMLButtonElement, content: HTMLElement) {
  const floatingButton = floating.querySelector('button')!
  const footerIcon = footerButton.querySelector<HTMLElement>('.ui-arrow--up')!
  const footer = footerButton.closest('footer')!
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let lastPosition: number | undefined
  let owner: 'none' | 'floating' | 'footer' | undefined
  let geometry = { dockY: 0, distance: 1, dx: 0, dy: 0, scale: 1 }

  function update() {
    frame = 0
    const y = window.scrollY
    const progress = Math.max(0, Math.min(1, 1 - (geometry.dockY - y) / geometry.distance))
    const t = reducedMotion.matches ? 0 : progress * progress * (3 - 2 * progress)
    if (lastPosition !== t) {
      lastPosition = t
      floating.style.setProperty('--top-x', `${geometry.dx * t}px`)
      floating.style.setProperty('--top-y', `${geometry.dy * t}px`)
      floating.style.setProperty('--top-scale', String(1 + (geometry.scale - 1) * t))
      floating.style.setProperty('--top-plate-opacity', String(1 - t))
    }
    floating.toggleAttribute('data-docking', progress > 0)

    const active = progress === 1 ? 'footer' : y > innerHeight ? 'floating' : 'none'
    if (owner === active) return
    owner = active
    const focused = document.activeElement

    if (active === 'footer') {
      footerButton.removeAttribute('data-dock-hidden')
      footerButton.inert = false
      if (floating.contains(focused)) footerButton.focus({ preventScroll: true })
    }
    floating.dataset.visible = String(active === 'floating')
    floating.inert = active !== 'floating'
    if (active === 'floating' && focused === footerButton) floatingButton.focus({ preventScroll: true })
    if (active !== 'footer') {
      footerButton.setAttribute('data-dock-hidden', '')
      footerButton.inert = true
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  function measure() {
    const origin = floating.getBoundingClientRect()
    const target = footerIcon.getBoundingClientRect()
    const targetX = target.left + target.width / 2
    const targetY = target.top + target.height / 2 + window.scrollY
    const lastScrollY = Math.max(0, document.documentElement.scrollHeight - innerHeight)
    // Aim for the icon's actual position when it reaches the floating button's upper edge.
    const dockY = Math.min(lastScrollY, Math.max(0, Math.ceil(targetY - origin.top)))
    geometry = {
      dockY,
      distance: Math.max(1, Math.min(footer.offsetHeight, innerHeight / 2)),
      dx: targetX - (origin.left + origin.width / 2),
      dy: targetY - dockY - (origin.top + origin.height / 2),
      scale: Math.min(1, target.width / origin.width),
    }
    lastPosition = undefined
    cancelAnimationFrame(frame)
    update()
  }

  measure()
  const observer = new ResizeObserver(measure)
  for (const element of [content, footer, footerButton, floating]) observer.observe(element, { box: 'border-box' })
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', measure)
  document.fonts.addEventListener('loadingdone', measure)
  reducedMotion.addEventListener('change', schedule)

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', measure)
    document.fonts.removeEventListener('loadingdone', measure)
    reducedMotion.removeEventListener('change', schedule)
    footerButton.removeAttribute('data-dock-hidden')
    footerButton.inert = false
    floating.removeAttribute('data-docking')
    for (const property of ['--top-x', '--top-y', '--top-scale', '--top-plate-opacity']) {
      floating.style.removeProperty(property)
    }
  }
}
