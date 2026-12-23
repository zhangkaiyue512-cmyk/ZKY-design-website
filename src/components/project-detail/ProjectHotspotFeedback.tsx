import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import './flexgalaxy/flexgalaxy-hotspot.css'

type PulseBox = CSSProperties & { exact?: boolean }

const controls = 'button:not(:disabled), [role="button"]:not([aria-disabled="true"])'

export function useProjectHotspotFeedback({ matchTransformedRadii = false, trackDuringHint = false, squareHintTargets = '', feedbackBoundaryTargets = '', exactTargets = '', opacityHintTargets = '' } = {}) {
  const sequence = useRef(0)
  const frame = useRef(0)
  const buttonAnimations = useRef<Animation[]>([])
  const stopTracking = () => {
    cancelAnimationFrame(frame.current)
    buttonAnimations.current.forEach(animation => animation.cancel())
    buttonAnimations.current = []
  }
  useEffect(() => stopTracking, [])
  const [pulse, setPulse] = useState<{ id: number; kind: 'feedback' | 'hint'; boxes: PulseBox[] }>()

  function measure(host: HTMLElement, targets: HTMLElement[], kind: 'feedback' | 'hint') {
    const bounds = host.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return []
    const percent = (value: number, total: number) => `${100 * value / total}%`
    return targets.flatMap(target => {
      const box = target.getBoundingClientRect()
      const style = getComputedStyle(target)
      if (!target.isConnected || !box.width || !box.height || style.visibility === 'hidden') return []
      // The overlay lives in the host coordinate space; its target can have a
      // separate transformed ancestor (e.g. the laptop product canvas).
      const radius = style.borderTopLeftRadius
      const scale = matchTransformedRadii && target.offsetWidth && host.offsetWidth
        ? (box.width / target.offsetWidth) / (bounds.width / host.offsetWidth)
        : 1
      const square = kind === 'hint' && squareHintTargets && target.matches(squareHintTargets)
      const borderRadius = square ? '4px' : /^\d+(?:\.\d+)?px$/.test(radius) ? `${parseFloat(radius) * scale}px` : radius
      return [{
        left: percent(box.left - bounds.left, bounds.width), top: percent(box.top - bounds.top, bounds.height),
        width: percent(box.width, bounds.width), height: percent(box.height, bounds.height),
        borderRadius, exact: Boolean(square || (exactTargets && target.matches(exactTargets))),
      }]
    })
  }

  function show(host: HTMLElement, targets: HTMLElement[], kind: 'feedback' | 'hint', visible?: (target: HTMLElement) => boolean) {
    stopTracking()
    const eligible = () => targets.filter(target => !visible || visible(target))
    const boxes = measure(host, eligible(), kind)
    if (!boxes.length) return false
    const id = ++sequence.current
    setPulse({ id, kind, boxes })
    if (kind === 'hint' && opacityHintTargets) {
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
      buttonAnimations.current = eligible().filter(target => target.matches(opacityHintTargets)).map(target => {
        const opacity = Number(getComputedStyle(target).opacity)
        const dimmed = opacity * .6
        // Keep the trough visible briefly at each blue outline peak.
        return reducedMotion
          ? target.animate([{ opacity: dimmed }, { opacity: dimmed }], 360)
          : target.animate([
              { offset: 0, opacity },
              { offset: .16, opacity: dimmed },
              { offset: .27, opacity: dimmed },
              { offset: .42, opacity },
              { offset: .62, opacity: dimmed },
              { offset: .73, opacity: dimmed },
              { offset: 1, opacity },
            ], 900)
      })
    }
    if (kind !== 'hint' || !trackDuringHint) return true
    let previous = boxes
    const stopAt = performance.now() + 920
    const follow = (now: number) => {
      if (now > stopAt) return
      const next = measure(host, eligible(), kind)
      if (!next.length) {
        setPulse(current => current?.id === id ? undefined : current)
        return
      }
      // Preserve the animation key while its visual bounds follow the control.
      if (next.length !== previous.length || next.some((box, i) => Object.entries(box).some(([key, value]) => previous[i]?.[key as keyof typeof box] !== value))) {
        previous = next
        setPulse(current => current?.id === id ? { id, kind, boxes: next } : current)
      }
      frame.current = requestAnimationFrame(follow)
    }
    frame.current = requestAnimationFrame(follow)
    return true
  }

  function capture(event: MouseEvent<HTMLElement>) {
    const target = event.target
    if (!(target instanceof Element)) return
    const button = target.closest<HTMLElement>(controls)
    if (button && event.currentTarget.contains(button)) {
      const boundary = feedbackBoundaryTargets && button.matches(feedbackBoundaryTargets)
        ? button.closest<HTMLElement>('[data-project-hotspot-boundary]')
        : null
      show(event.currentTarget, [boundary ?? button], 'feedback')
    }
  }

  function hint(host: HTMLElement, root: HTMLElement = host, include?: string, visible?: (target: HTMLElement) => boolean) {
    const targets = [...root.querySelectorAll<HTMLElement>(controls)].filter(control => !include || control.matches(include)).map(control =>
      squareHintTargets && control.matches(squareHintTargets) ? control : control.closest<HTMLElement>('[data-project-hotspot-boundary]') ?? control)
    return show(host, [...new Set(targets)].filter(target => host.contains(target)), 'hint', visible)
  }

  // Coordinates are relative to the exhibit; feedback can outlive a button removed by its action.
  const overlay = pulse?.boxes.map(({ exact, ...style }, index) => <span key={`${pulse.id}-${index}`}
    className={`fg-hotspot-flash project-hotspot-feedback project-hotspot-feedback--${pulse.kind}${exact ? ' project-hotspot-feedback--exact' : ''}`}
    data-testid={`project-hotspot-${pulse.kind}`} aria-hidden="true" style={style}
    onAnimationEnd={index === 0 ? () => setPulse(current => current?.id === pulse.id ? undefined : current) : undefined} />)
  return { capture, hint, clear: () => { stopTracking(); setPulse(undefined) }, overlay, isHinting: pulse?.kind === 'hint' }
}
