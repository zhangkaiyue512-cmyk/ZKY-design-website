import { useRef, type FocusEvent, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAnimationFrame, useReducedMotion } from 'motion/react'
import { media, projects } from '../data/site'
import '../styles/work.css'

const layout = [
  [-1766, -680, 500, 323], [-1154, -694, 342, 342], [-349, -614, 341, 420],
  [395, -625, 593, 340], [1165, -630, 276, 209], [1870, -670, 248, 248],
  [-1763, 30, 337, 418], [-1060, 43, 397, 403], [-331, 16, 640, 377],
  [437, 72, 385, 385], [1170, 32, 235, 329], [1830, 43, 266, 337],
  [-1840, 700, 546, 369], [-1077, 700, 384, 384], [-371, 631, 336, 336],
  [431, 660, 548, 340], [1095, 706, 259, 329], [1821, 693, 254, 254],
] as const

const worldWidth = 4560
const worldHeight = 1980
const wrap = (value: number, period: number) => ((value + period / 2) % period + period) % period - period / 2

type Drag = { id: number; startX: number; startY: number; x: number; y: number; last: number; moved: boolean }
type Point = { x: number; y: number }

function projectScale(width: number) {
  return width < 810 ? Math.max(.53, width / 630) : Math.max(.74, width / 1440)
}

export function Work() {
  const stage = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const cards = useRef<Array<HTMLAnchorElement | null>>([])
  const drag = useRef<Drag | null>(null)
  const velocity = useRef<Point>({ x: 0, y: 0 })
  const offset = useRef<Point>({ x: 0, y: 0 })
  const destination = useRef<Point>({ x: 0, y: 0 })
  const mouse = useRef<Point>({ x: -1, y: -1 })
  const pointerPresence = useRef(0)
  const suppressClick = useRef(0)
  const reduced = !!useReducedMotion()

  useAnimationFrame((_, delta) => {
    const el = stage.current
    if (!el) return
    const width = el.clientWidth
    const height = el.clientHeight
    const scale = projectScale(width)
    const frame = Math.min(delta, 28)
    const to = destination.current
    const from = offset.current
    const speed = velocity.current
    if (!drag.current?.moved) {
      if (!reduced) {
        to.x += speed.x * frame
        to.y += speed.y * frame
      }
      const friction = Math.exp(-.012 * frame)
      speed.x *= friction
      speed.y *= friction
    }
    const easing = reduced ? 1 : 1 - Math.exp(-(drag.current?.moved ? .042 : .022) * frame)
    from.x += (to.x - from.x) * easing
    from.y += (to.y - from.y) * easing
    pointerPresence.current += ((mouse.current.x < 0 ? 0 : 1) - pointerPresence.current) * easing

    cards.current.forEach((card, index) => {
      if (!card) return
      const [x, y, w, h] = layout[index]
      const cx = width / 2 + wrap(x * scale + from.x, worldWidth * scale)
      const adjacent = index === 9 && width > 809
      const rest = adjacent ? 1 - pointerPresence.current : 0
      const cy = height / 2 + wrap((y - (adjacent ? pointerPresence.current * 30 : 0)) * scale + from.y, worldHeight * scale)
      const dx = (mouse.current.x - width / 2) / width
      const dy = (mouse.current.y - height / 2) / height
      const tilt = mouse.current.x < 0 || reduced ? 0 : 1
      const distance = Math.min(1, Math.hypot((cx - width / 2) / (width * .84), (cy - height / 2) / (height * .84)))
      const warp = tilt * distance
      const tileScale = scale * (1 - rest * .24)
      const near = cx + w * scale / 2 > 0 && cx - w * scale / 2 < width && cy + h * scale / 2 > 0 && cy - h * scale / 2 < height
      card.dataset.visible = String(near)
      card.style.width = `${w * tileScale}px`
      card.style.height = `${h * tileScale}px`
      card.style.transform = `translate3d(${cx - w * tileScale / 2}px,${cy - h * tileScale / 2}px,0) rotateY(${(dx * -8 + (cx - width / 2) / width * 6) * warp}deg) rotateX(${dy * 9 * warp}deg)`
      card.style.setProperty('--depth', String(Math.min(1.3, distance + rest * .55)))
      card.style.setProperty('--chroma', `${Math.min(9, Math.hypot(speed.x, speed.y) * 4 + distance * 3)}px`)
    })
  })

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current) return
    velocity.current = { x: 0, y: 0 }
    drag.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, moved: false, last: performance.now() }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    mouse.current = { x: event.clientX, y: event.clientY }
    if (cursor.current) {
      cursor.current.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`
      const item = (event.target as HTMLElement).closest('.work-tile')
      cursor.current.dataset.overTile = String(!!item)
    }
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    if (!current.moved && Math.hypot(event.clientX - current.startX, event.clientY - current.startY) < 6) return
    if (!current.moved) {
      current.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.dataset.dragging = 'true'
    }
    const time = performance.now()
    const dx = event.clientX - current.x
    const dy = event.clientY - current.y
    const elapsed = Math.max(12, time - current.last)
    destination.current.x += dx
    destination.current.y += dy
    velocity.current = { x: Math.max(-2.4, Math.min(2.4, dx / elapsed)) * .65, y: Math.max(-2.4, Math.min(2.4, dy / elapsed)) * .65 }
    current.x = event.clientX
    current.y = event.clientY
    current.last = time
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    if (drag.current.moved) {
      suppressClick.current = performance.now() + 180
      if (performance.now() - drag.current.last > 120 || event.type === 'pointercancel') velocity.current = { x: 0, y: 0 }
    }
    drag.current = null
    event.currentTarget.dataset.dragging = 'false'
  }

  function focusCard(event: FocusEvent<HTMLAnchorElement>, index: number) {
    if (!event.currentTarget.matches(':focus-visible') || !stage.current) return
    const scale = projectScale(stage.current.clientWidth)
    destination.current = {
      x: offset.current.x - wrap(layout[index][0] * scale + offset.current.x, worldWidth * scale),
      y: offset.current.y - wrap(layout[index][1] * scale + offset.current.y, worldHeight * scale),
    }
    velocity.current = { x: 0, y: 0 }
  }

  return (
    <div className="work-page">
      <img className="work-backdrop" src={media.portrait} alt="" fetchPriority="high" />
      <div className="work-stage" ref={stage} aria-label="Selected projects"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={event => {
          // A touch link has implicit capture before the stage takes over.
          if (event.target === event.currentTarget) finish(event)
        }}
        onPointerEnter={() => { if (cursor.current) cursor.current.dataset.active = 'true' }}
        onPointerLeave={() => { mouse.current = { x: -1, y: -1 }; if (cursor.current) cursor.current.dataset.active = 'false' }}
        onWheel={event => {
          const scale = event.deltaMode === 1 ? 16 : 1
          destination.current.x -= event.deltaX * scale
          destination.current.y -= event.deltaY * scale
        }}
        onClickCapture={event => {
          if (event.detail !== 0 && performance.now() < suppressClick.current) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        {projects.map((project, index) => (
          <Link to={`/work/${project.slug}`} className="work-tile" key={project.slug} aria-label={project.title}
            ref={el => { cards.current[index] = el }} onFocus={event => focusCard(event, index)}
            onDragStart={event => event.preventDefault()}>
            <div className="work-tile-art">
              {project.video && !reduced ? (
                <video autoPlay loop muted playsInline preload="metadata" poster={project.preview} src={project.video} />
              ) : (
                <img src={project.preview} alt="" draggable={false} decoding="async" />
              )}
            </div>
          </Link>
        ))}
        <div className="work-cursor" ref={cursor} aria-hidden="true"><span>View</span></div>
      </div>
      <div className="work-hint mono">Drag to explore</div>
    </div>
  )
}
