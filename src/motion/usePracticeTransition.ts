import { useLayoutEffect, type RefObject } from 'react'
import { homeSectionClearance } from '../components/HomeNavigation'

// Figma 2061:30362 (Container 2061:30375). Rotated bounds mapped to unrotated top-left (x0, y0) at 1699px.
export const figmaDeckWidth = 894.117
export const figmaDeckHeight = 514.408
export const figmaCardWidth = 448.549
export const figmaCardHeight = 335.56

interface StackDef {
  ml: number
  mt: number
  rw: number
  rh: number
  angle: number
}

const rawStack: readonly StackDef[] = [
  { ml: 0, mt: 152.93, rw: 467.59, rh: 361.478, angle: -3.386837 },
  { ml: 145.59, mt: 106.76, rw: 457.818, rh: 348.059, angle: 1.613163 },
  { ml: 277.98, mt: 44.43, rw: 484.21, rh: 384.989, angle: 6.613163 },
  { ml: 387.2, mt: 0, rw: 506.917, rh: 418.99, angle: 11.613162 },
]

const stack = rawStack.map(({ ml, mt, rw, rh, angle }) => {
  const rad = angle * Math.PI / 180
  const cx = ml + rw / 2
  const cy = mt + rh / 2
  const x0 = cx - (figmaCardWidth / 2) * Math.cos(rad) + (figmaCardHeight / 2) * Math.sin(rad)
  const y0 = cy - (figmaCardWidth / 2) * Math.sin(rad) - (figmaCardHeight / 2) * Math.cos(rad)
  return [x0, y0, angle] as const
})

const mix = (from: number, to: number, t: number) => from + (to - from) * t

export function usePracticeTransition(region: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = region.current!
    const deck = root.querySelector<HTMLElement>('.practice-deck')!
    const heading = root.querySelector<HTMLElement>('.work-title')!
    const cardsContainer = root.querySelector<HTMLElement>('.practice-cards')!
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.practice-card'))
    const frames = cards.map(card => card.querySelector<HTMLElement>('.practice-card__frame'))
    const arrows = cards.map(card => Array.from(card.querySelectorAll<HTMLElement>('.practice-arrow, .selected-arrow-btn')))
    const coverStages = cards.map(card => card.querySelector<HTMLElement>('.practice-cover'))
    const coverFits = cards.map(card => card.querySelector<HTMLElement>('.practice-cover__fit'))
    const overlays = cards.map(card => card.querySelector<HTMLElement>('.selected-overlay'))
    const metas = Array.from(root.querySelectorAll<HTMLElement>('.selected-meta'))
    const more = root.querySelector<HTMLElement>('.selected-more')
    const slots = Array.from(root.querySelectorAll<HTMLElement>('.practice-slots > div'))

    let start = 0
    let end = 1
    let previous = -1
    let landedState = false
    let previousFrameOpacity = ''
    let paintRaf = 0
    let paths: ((progress: number, arrowProgress: string) => void)[] = []

    // Real scroll position drives the single timeline; no layout reads inside paint.
    function paint() {
      paintRaf = 0
      const progress = Math.max(0, Math.min(1, (window.scrollY - start) / (end - start)))
      if (previous === progress) return
      previous = progress

      if (progress > 0.02 && cardsContainer.dataset.hoverIndex) {
        delete cardsContainer.dataset.hoverIndex
      }

      // Smooth symmetric ease-in-out curve as cards leave deck and land into slots; strictly monotonic & reversible.
      const motion = progress <= 0 ? 0 : progress >= 1 ? 1 : progress * progress * (3 - 2 * progress)
      const arrowProgress = motion.toFixed(5)
      const chrome = Math.max(0, Math.min(1, (progress - 0.42) / 0.48))
      const frameOpacity = (1 - chrome).toFixed(4)

      for (let i = 0; i < paths.length; i++) {
        paths[i](motion, arrowProgress)
        const frame = frames[i]
        if (frame && frameOpacity !== previousFrameOpacity) frame.style.opacity = frameOpacity
      }
      previousFrameOpacity = frameOpacity

      // Hysteresis thresholds prevent jittery micro-scroll retriggers after landing (Item 11).
      const nextLanded = landedState ? progress > 0.82 : progress >= 0.94
      if (nextLanded !== landedState) {
        landedState = nextLanded
        const value = nextLanded ? 'true' : 'false'
        for (const card of cards) card.dataset.landed = value
        for (const meta of metas) meta.dataset.landed = value
        if (more) more.dataset.landed = value
      }
    }

    function schedulePaint() {
      if (!paintRaf) paintRaf = requestAnimationFrame(paint)
    }

    function measure() {
      const origin = root.getBoundingClientRect()
      const source = deck.getBoundingClientRect()
      const scale = source.width / figmaDeckWidth
      root.style.setProperty('--u', scale.toFixed(6))

      // Read exact floating-point layout card dimensions once after --u updates (never during scroll).
      const cs = cards[0] ? getComputedStyle(cards[0]) : null
      const cardWidth = (cs ? parseFloat(cs.width) : 0) || figmaCardWidth * scale
      const cardHeight = (cs ? parseFloat(cs.height) : 0) || figmaCardHeight * scale
      const top = window.scrollY + origin.top
      const clearance = homeSectionClearance()
      end = window.scrollY + heading.getBoundingClientRect().top - clearance - 2
      start = Math.min(end - 1, top + Math.max(0, source.bottom - origin.top - innerHeight + 36))

      const outerR = Math.min(20, 20 * scale)
      const coverRadius = parseFloat(getComputedStyle(root).getPropertyValue('--radius-project-cover'))
      const pad = 13.945 * scale
      const innerW = cardWidth - 2 * pad
      const innerH = innerW * 310 / 481
      const fitWFrac = innerW / cardWidth
      const fitHFrac = innerH / cardHeight
      const topPct = (pad / cardHeight) * 100
      const sidePct = (pad / cardWidth) * 100
      const bottomPct = Math.max(0, ((cardHeight - pad - innerH) / cardHeight) * 100)

      paths = cards.map((card, index) => {
        const [x, y, angle] = stack[index]
        const dest = slots[index].getBoundingClientRect()
        const targetSx = dest.width / cardWidth
        const targetSy = dest.height / cardHeight
        const fromX = source.left - origin.left + x * scale
        const fromY = source.top - origin.top + y * scale
        const toX = dest.left - origin.left
        const toY = dest.top - origin.top
        const cover = coverStages[index]
        const coverFit = coverFits[index]
        const overlay = overlays[index]
        card.style.setProperty('--deck-angle', `${angle}deg`)
        card.style.setProperty('--land-sx', targetSx.toFixed(5))
        card.style.setProperty('--land-sy', targetSy.toFixed(5))
        card.style.setProperty('--land-radius-x', (coverRadius / targetSx).toFixed(2) + 'px')
        card.style.setProperty('--land-radius-y', (coverRadius / targetSy).toFixed(2) + 'px')

        let fitProgress = -1
        let previousOverlayOpacity = ''
        return (m, arrowProgress) => {
          const tx = mix(fromX, toX, m)
          const ty = mix(fromY, toY, m)
          const rot = angle * (1 - m)
          const sx = mix(1, targetSx, m)
          const sy = mix(1, targetSy, m)
          // Keep animated layout variables on the controls, not the whole section or card artwork.
          const invX = (1 / sx).toFixed(7)
          const invY = (1 / sy).toFixed(7)
          for (const arrow of arrows[index]) {
            arrow.style.setProperty('--practice-arrow-progress', arrowProgress)
            arrow.style.setProperty('--practice-arrow-inv-x', invX)
            arrow.style.setProperty('--practice-arrow-inv-y', invY)
          }
          card.style.transform = `translate3d(${tx.toFixed(3)}px,${ty.toFixed(3)}px,0) rotate(${rot.toFixed(5)}deg) scale3d(${sx.toFixed(5)},${sy.toFixed(5)},1)`
          if (overlay) {
            const opacity = Math.max(0, Math.min(1, (m - 0.6) / 0.4)).toFixed(3)
            if (opacity !== previousOverlayOpacity) overlay.style.opacity = opacity
            previousOverlayOpacity = opacity
          }

          const c = Math.max(0, Math.min(1, (m - 0.35) / 0.65))
          const k = 1 - c
          if (cover) {
            const rx = (coverRadius / sx).toFixed(2)
            const ry = (coverRadius / sy).toFixed(2)
            cover.style.clipPath = `inset(${(topPct * k).toFixed(3)}% ${(sidePct * k).toFixed(3)}% ${(bottomPct * k).toFixed(3)}% ${(sidePct * k).toFixed(3)}% round ${rx}px / ${ry}px)`
          }
          if (coverFit && c !== fitProgress) {
            fitProgress = c
            const fx = pad * k
            const fy = pad * k
            const fsx = mix(fitWFrac, 1, c)
            const fsy = mix(fitHFrac, 1, c)
            coverFit.style.transform = `translate3d(${fx.toFixed(2)}px,${fy.toFixed(2)}px,0) scale3d(${fsx.toFixed(5)},${fsy.toFixed(5)},1)`
          }
        }
      })

      root.style.setProperty('--deck-radius', `${outerR.toFixed(2)}px`)
      previous = -1
      paint()
    }

    const observer = new ResizeObserver(measure)
    for (const element of [root, deck, heading, ...slots]) observer.observe(element)
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('pageshow', measure)
    window.addEventListener('scroll', schedulePaint, { passive: true })
    return () => {
      cancelAnimationFrame(paintRaf)
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('pageshow', measure)
      window.removeEventListener('scroll', schedulePaint)
    }
  }, [region])
}
