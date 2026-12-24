import { openGalleryDialog, closeGalleryDialog, hasNativeGalleryDialog } from './galleryDialog'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type CSSProperties } from 'react'
import { GalleryCloseGlyph, type GalleryImage } from './ProjectImageGallery'
import { previewSwipeDirection, type SwipeOrigin } from './previewSwipe'

type Point = { x: number; y: number }

function gesture(points: Map<number, Point>) {
  const [a, b] = [...points.values()]
  return b
    ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) }
    : { ...a, distance: 0 }
}

/** Shared detail viewer: horizontal swipes page only before zooming in. */
export function MobileImageViewer({ image, start, onClose, onPage }: { image: GalleryImage; start: number; onClose: () => void; onPage?: (direction: -1 | 1) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const closer = useRef<HTMLButtonElement>(null)
  const points = useRef(new Map<number, Point>())
  const zoom = useRef(1)
  const swipe = useRef<SwipeOrigin | null>(null)
  const [decodedSrc, setDecodedSrc] = useState<string>()
  const [browseLoaded, setBrowseLoaded] = useState(false)
  const [browseFailed, setBrowseFailed] = useState(false)
  const previewSrc = image.browseSrc ? image.src : image.previewSrc
  const baseSrc = browseFailed ? image.src : image.browseSrc ?? image.src
  const progressive = Boolean((image.srcSet || image.browseSrc) && previewSrc && previewSrc !== baseSrc)
  const canLoadOriginal = !image.browseSrc || browseLoaded

  useEffect(() => {
    if (!progressive || !previewSrc || !canLoadOriginal) return
    let active = true
    const original = new Image()
    original.src = previewSrc
    original.decode().then(() => {
      if (active) setDecodedSrc(previewSrc)
    }).catch(() => { /* Keep showing the browsing image if the original is unavailable. */ })
    return () => { active = false }
  }, [canLoadOriginal, progressive, previewSrc])

  useLayoutEffect(() => {
    const modal = dialog.current!
    const view = viewport.current!
    openGalleryDialog(modal)
    view.scrollTop = start * view.scrollHeight
    closer.current?.focus({ preventScroll: true })
    return () => closeGalleryDialog(modal)
  }, [start])

  function adjust(from: Point, to: Point, factor: number) {
    const view = viewport.current!
    const r = view.getBoundingClientRect()
    const next = Math.min(4, Math.max(1, zoom.current * factor))
    const ratio = next / zoom.current
    const x = (view.scrollLeft + from.x - r.left) * ratio - to.x + r.left
    const y = (view.scrollTop + from.y - r.top) * ratio - to.y + r.top
    view.style.setProperty('--viewer-zoom', String(next))
    zoom.current = next
    view.scrollLeft = x
    view.scrollTop = y
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const active = points.current
    if (!active.has(event.pointerId)) return
    const before = gesture(active)
    active.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const after = gesture(active)
    adjust(before, after, before.distance > 1 ? after.distance / before.distance : 1)
  }

  return (
    <dialog ref={dialog} className="project-gallery__image-viewer" aria-label="大图查看"
      onClick={event => {
        event.stopPropagation()
        if (event.target === event.currentTarget) onClose()
      }}
      onCancel={event => {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }}
      onKeyDown={event => {
        event.stopPropagation()
        if (event.key === 'Escape' && !hasNativeGalleryDialog) {
          event.preventDefault()
          onClose()
          return
        }
        if (event.key !== '+' && event.key !== '=' && event.key !== '-') return
        event.preventDefault()
        const rect = viewport.current!.getBoundingClientRect()
        const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        adjust(center, center, event.key === '-' ? 1 / 1.25 : 1.25)
      }}>
      <button ref={closer} className="project-gallery__viewer-close" type="button" onClick={onClose} aria-label="关闭大图"><GalleryCloseGlyph /></button>
      <div ref={viewport} className="project-gallery__viewer-viewport" tabIndex={0}
        role="region" aria-label="双指缩放，拖动查看；键盘可用加减键缩放"
        onPointerDown={event => {
          if (event.pointerType === 'mouse' && event.button !== 0) return
          const artwork = event.currentTarget.querySelector('img')?.getBoundingClientRect()
          if (artwork && (event.clientX < artwork.left || event.clientX > artwork.right ||
            event.clientY < artwork.top || event.clientY > artwork.bottom)) return
          swipe.current = points.current.size === 0 && event.pointerType === 'touch' &&
            zoom.current <= 1.01 && event.clientX >= 20 && event.clientX <= innerWidth - 20
            ? { x: event.clientX, y: event.clientY, id: event.pointerId } : null
          if (points.current.size >= 2) return
          event.currentTarget.setPointerCapture(event.pointerId)
          points.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
        }}
        onClick={event => {
          const artwork = event.currentTarget.querySelector('img')?.getBoundingClientRect()
          if (event.detail !== 0 && artwork && (event.clientX < artwork.left || event.clientX > artwork.right ||
            event.clientY < artwork.top || event.clientY > artwork.bottom)) onClose()
        }}
        onPointerMove={move}
        onPointerUp={event => {
          const origin = swipe.current
          swipe.current = null
          points.current.delete(event.pointerId)
          if (!origin || origin.id !== event.pointerId || zoom.current > 1.01) return
          const direction = previewSwipeDirection(origin, event.clientX, event.clientY, event.currentTarget.clientWidth)
          if (direction) onPage?.(direction)
        }}
        onPointerCancel={event => { swipe.current = null; points.current.delete(event.pointerId) }}
        onLostPointerCapture={event => { swipe.current = null; points.current.delete(event.pointerId) }}>
        <img src={progressive && decodedSrc !== previewSrc ? baseSrc : previewSrc ?? baseSrc}
          onLoad={() => { if (image.browseSrc) setBrowseLoaded(true) }}
          onError={event => {
            const source = event.currentTarget.getAttribute('src')
            if (image.browseSrc && source === image.browseSrc) setBrowseFailed(true)
            else if (source !== baseSrc) event.currentTarget.src = baseSrc
          }} alt={image.alt} draggable={false} width={image.width} height={image.height}
        style={{ '--viewer-image-ratio': String(image.width / image.height) } as CSSProperties} />
      </div>
    </dialog>
  )
}
