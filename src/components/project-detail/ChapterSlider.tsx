import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'

export interface ChapterSliderItem {
  id: string
  href: string
  title: string
}

interface ChapterSliderProps {
  items: ChapterSliderItem[]
  selected: number
  progress: MotionValue<number>
  getKeyboardChapter: () => number
  onSelect: (index: number, event?: MouseEvent<HTMLElement>) => void
  onPreviewChange?: (index: number | null) => void
  ariaLabel?: string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function ChapterTick({ progress, position }: { progress: MotionValue<number>; position: number }) {
  const backgroundColor = useTransform(progress, value => (
    value >= position ? 'var(--detail-track-tick-read)' : 'var(--detail-track-tick-unread)'
  ))
  return <motion.span className="detail-nav__switcher-tick" aria-hidden="true" style={{ backgroundColor }} />
}

export function ChapterSlider({
  items,
  selected,
  progress,
  getKeyboardChapter,
  onSelect,
  onPreviewChange,
  ariaLabel = '切换大章节',
}: ChapterSliderProps) {
  const reducedMotion = !!useReducedMotion()
  const count = Math.max(1, items.length)
  const pointer = useRef<{
    id: number
    startX: number
    left: number
    width: number
    index: number | null
  } | null>(null)
  const ignoreDragClick = useRef(false)

  const [hovered, setHovered] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const dragging = dragIndex !== null
  const position = useSpring(progress.get(), { stiffness: 460, damping: 37, mass: 0.72 })
  const chapterAt = (ratio: number) => clamp(Math.floor(ratio * count), 0, count - 1)

  const fillWidth = useTransform(position, value => `${clamp(value, 0, 1) * 100}%`)
  // Reserve room for the marker at its expanded width even at the ends of the track.
  const sliderLeft = useTransform(position, value => (
    `clamp(5px, calc(3px + (100% - 6px) * ${clamp(value, 0, 1)}), calc(100% - 5px))`
  ))

  function followReading(value: number) {
    if (reducedMotion) position.jump(value)
    else position.set(value)
  }

  useMotionValueEvent(progress, 'change', value => {
    if (pointer.current?.index == null) followReading(value)
  })

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || pointer.current) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width) return

    ignoreDragClick.current = false
    pointer.current = { id: event.pointerId, startX: event.clientX, left: rect.left, width: rect.width, index: null }
    const target = event.target as Element
    try {
      // Capture on the original target so a press without movement still clicks the link.
      target.setPointerCapture(event.pointerId)
    } catch {
      // Synthetic events may lack an active pointer.
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = pointer.current
    if (!state || state.id !== event.pointerId) return
    if (state.index === null && Math.abs(event.clientX - state.startX) < 3) return

    const ratio = (event.clientX - state.left) / state.width
    const index = chapterAt(ratio)
    // The first and last anchor centers are the drag bounds.
    position.jump(clamp(ratio, 0.5 / count, 1 - 0.5 / count))
    if (state.index !== index) {
      state.index = index
      setDragIndex(index)
      onPreviewChange?.(index)
    }
  }

  const finishDrag = (event: PointerEvent<HTMLDivElement>, commit: boolean) => {
    const state = pointer.current
    if (!state || state.id !== event.pointerId) return
    pointer.current = null
    if (state.index === null) return

    ignoreDragClick.current = true
    setDragIndex(null)
    onPreviewChange?.(null)
    if (commit) onSelect(state.index)
    followReading(progress.get())
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (pointer.current?.index != null) return
    const current = getKeyboardChapter()
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = Math.min(count - 1, current + 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = Math.max(0, current - 1)
    } else if (event.key === 'Home') {
      next = 0
    } else if (event.key === 'End') {
      next = count - 1
    }
    if (next === null) return
    event.preventDefault()
    if (next !== current) onSelect(next)
  }

  const displayIndex = dragIndex ?? selected

  return (
    <div
      className="detail-nav__switcher"
      aria-label={ariaLabel}
      data-dragging={dragging ? 'true' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={event => finishDrag(event, true)}
      onPointerCancel={event => finishDrag(event, false)}
      onLostPointerCapture={event => finishDrag(event, false)}
      onClickCapture={event => {
        if (!ignoreDragClick.current || event.detail === 0) return
        ignoreDragClick.current = false
        event.preventDefault()
        event.stopPropagation()
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="detail-nav__fill-clip" aria-hidden="true">
        <motion.div
          className="detail-nav__fill"
          style={{ width: fillWidth }}
        />
      </div>

      <motion.span
        className="detail-nav__slider"
        aria-hidden="true"
        style={{ left: sliderLeft }}
      >
        <span className="detail-nav__capsule-wrap">
          <motion.span
            className="detail-nav__capsule"
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            animate={{ scale: !reducedMotion && hovered && !dragging ? 1.18 : 1 }}
            transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 28 }}
            onClick={event => {
              const rect = event.currentTarget.closest('.detail-nav__switcher')?.getBoundingClientRect()
              if (rect?.width) onSelect(chapterAt((event.clientX - rect.left) / rect.width), event)
            }}
          />
        </span>
      </motion.span>

      {items.map((item, index) => (
        <a
          key={item.id}
          href={item.href}
          aria-label={item.title}
          aria-current={displayIndex === index ? 'location' : undefined}
          draggable={false}
          onClick={event => onSelect(index, event)}
        >
          <ChapterTick progress={position} position={(index + 0.5) / count} />
        </a>
      ))}
    </div>
  )
}
