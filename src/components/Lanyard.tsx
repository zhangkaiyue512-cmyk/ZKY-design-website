import { useEffect, useRef, useState } from 'react'
import { badgeArtwork } from '../data/hero'
import { createLanyard, type LanyardEngine, type Simulation } from './lanyard/original/engine.js'
import { createPresentation } from './lanyard/presentation'

function fit(canvas: HTMLCanvasElement, slot: HTMLElement) {
  const rect = canvas.getBoundingClientRect()
  const card = slot.getBoundingClientRect()
  // The loaded 14-link suspension stretches by ~1.04% of a card height.
  return {
    cardSize: card.height / rect.height * 100,
    cardPosition: (card.top - rect.top + card.height * .4896) / rect.height * 100,
  }
}

function syncGrip(
  engine: LanyardEngine,
  button: HTMLButtonElement,
  canvas: HTMLCanvasElement,
  sim: Simulation,
  initialSide: 'front' | 'back'
) {
  const corners = Array.from({ length: 4 }, (_, index) => engine.project(sim.get(sim.card0 + index)))
  const x = corners.map(corner => corner.x)
  const y = corners.map(corner => corner.y)
  const rect = canvas.getBoundingClientRect()
  const width = Math.max(24, Math.max(...x) - Math.min(...x))
  const height = Math.max(24, Math.max(...y) - Math.min(...y))
  button.style.width = width + 'px'
  button.style.height = height + 'px'
  button.style.transform = `translate3d(${Math.min(...x) - rect.left}px, ${Math.min(...y) - rect.top}px, 0)`
  const flipped = sim.cardFrame().z[2] < 0
  const side = initialSide === 'back' ? (flipped ? 'front' : 'back') : (flipped ? 'back' : 'front')
  button.dataset.side = side
  button.setAttribute('aria-pressed', String(side === 'back'))
}

export default function Lanyard({
  initialSide = 'front',
  onInteract,
}: {
  initialSide?: 'front' | 'back'
  onInteract?: () => void
} = {}) {
  const shadow = useRef<HTMLCanvasElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const grip = useRef<HTMLButtonElement>(null)
  const layout = useRef<HTMLDivElement>(null)
  const keyboardFlip = useRef<() => void>(null)
  const interactRef = useRef(onInteract)
  interactRef.current = onInteract
  const [error, setError] = useState(false)

  useEffect(() => {
    const surface = canvas.current!
    const button = grip.current!
    const slot = layout.current!
    let cancelled = false
    let loaded = false
    const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)')
    const pose = createPresentation({ idleMotion: !reducedQuery.matches })
    const start = { x: 0, y: 0, moved: false }
    const moved = (e: PointerEvent) => Math.hypot(e.clientX - start.x, e.clientY - start.y) >= 7

    const engine = createLanyard(surface, {
      live: true,
      shadowCanvas: shadow.current!,
      params: {
        ...fit(surface, slot),
        dropIn: !reducedQuery.matches,
        idleMotion: !reducedQuery.matches,
      },
      step: pose.step,
      keepAlive: pose.keepAlive,
      onGrab(event, sim) {
        interactRef.current?.()
        start.x = event.clientX
        start.y = event.clientY
        start.moved = sim.dragKind === 'strap'
        if (event.isTrusted) surface.setPointerCapture(event.pointerId)
      },
      onMove(event) {
        start.moved ||= moved(event)
        button.dataset.dragging = String(start.moved)
        if (event.pointerType === 'mouse' && (!event.buttons || event.clientX < 0 || event.clientY < 0 ||
            event.clientX >= innerWidth || event.clientY >= innerHeight)) engine?.cancelDrag()
      },
      onRelease(event) {
        interactRef.current?.()
        if (surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId)
        button.dataset.dragging = 'false'
        if (event.type === 'pointerup' && !start.moved && !moved(event)) pose.flip()
        else pose.release()
      },
      onFrame(sim, active) {
        if (!engine || !loaded) return
        syncGrip(engine, button, surface, sim, initialSide)
        button.dataset.alignment = pose.alignment(sim).toFixed(3)
        button.dataset.motion = !active
          ? 'resting'
          : sim.dragging
            ? 'dragging'
            : pose.flipping
              ? 'flipping'
              : pose.settled
                ? 'resting'
                : 'settling'
        if (button.dataset.ready !== 'true' && (sim.time >= .6 || pose.settled || !active)) {
          button.dataset.ready = 'true'
          button.tabIndex = 0
        }
      },
    })

    if (!engine) { setError(true); return }
    const artwork =
      initialSide === 'back'
        ? { ...badgeArtwork, frontUrl: badgeArtwork.backUrl, backUrl: badgeArtwork.frontUrl }
        : badgeArtwork
    engine.setDesign(artwork).then(() => {
      if (cancelled) return
      loaded = true
      surface.parentElement!.dataset.loaded = 'true'
    }).catch(() => { if (!cancelled) setError(true) })

    keyboardFlip.current = () => {
      if (!engine.simulation.dragging) { pose.flip(); engine.wake() }
    }
    const onMotionChange = () => {
      const enabled = !reducedQuery.matches
      pose.setIdleMotion(enabled)
      engine.setParams({ dropIn: enabled, idleMotion: enabled })
    }
    reducedQuery.addEventListener('change', onMotionChange)
    const resize = new ResizeObserver(() => engine.setParams(fit(surface, slot)))
    resize.observe(surface)
    resize.observe(slot)
    const cancel = () => engine.cancelDrag()
    const leave = (event: PointerEvent) => {
      if (event.pointerId === engine.pointerId && event.pointerType === 'mouse' && !event.relatedTarget &&
          (event.clientX <= 0 || event.clientY <= 0 || event.clientX >= innerWidth || event.clientY >= innerHeight)) cancel()
    }
    const hidden = () => { if (document.hidden) cancel() }
    window.addEventListener('blur', cancel)
    window.addEventListener('pointerout', leave)
    surface.addEventListener('lostpointercapture', cancel)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      cancelled = true
      keyboardFlip.current = null
      reducedQuery.removeEventListener('change', onMotionChange)
      resize.disconnect()
      window.removeEventListener('blur', cancel)
      window.removeEventListener('pointerout', leave)
      surface.removeEventListener('lostpointercapture', cancel)
      document.removeEventListener('visibilitychange', hidden)
      engine.destroy()
    }
  }, [initialSide])

  return (
    <>
      <canvas ref={shadow} className="hero-card-shadow" aria-hidden="true" />
      <div className="lanyard-scene">
        <div ref={layout} className="lanyard-layout" aria-hidden="true" />
        <canvas ref={canvas} aria-hidden="true" />
        <button type="button" ref={grip} className="lanyard-grip" tabIndex={-1} data-ready="false"
          aria-label="翻转工牌，拖动可摆动" onClick={event => { if (event.detail === 0) keyboardFlip.current?.() }} />
        {error && <p role="alert" className="lanyard-error">工牌未能加载，请检查网络与 WebGL 2 支持。</p>}
      </div>
    </>
  )
}
