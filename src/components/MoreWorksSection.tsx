import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { ContentReveal } from '../motion/ContentReveal'
import { moreWorkItems, moreWorksHeading, type MoreWorkItem } from '../data/moreWorks'
import { AnimatedArrow } from './ui/AnimatedArrow'
import { CircularArrowButton } from './ui/CircularArrowButton'
import '../styles/more-works.css'

// Measured drift speed from Langxiao reference (~0.042 px/ms = 42 px/s desktop, 32 px/s mobile).
const desktopDriftPxPerSec = 42
const mobileDriftPxPerSec = 32
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const mod = (n: number, m: number) => ((n % m) + m) % m

function MoreWorkCard({
  item,
  copyIndex,
  itemIndex,
  shouldLoad,
  onSelect,
  onHoverChange,
  wasDraggedRef,
}: {
  item: MoreWorkItem
  copyIndex: number
  itemIndex: number
  shouldLoad: boolean
  onSelect: (index: number) => void
  onHoverChange: (hovered: boolean) => void
  wasDraggedRef: React.MutableRefObject<boolean>
}) {
  const frameRef = useRef<HTMLDivElement>(null)

  const setRippleOrigin = (event: ReactPointerEvent<HTMLElement>) => {
    const frame = frameRef.current
    if (!frame) return
    const rect = frame.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = clamp(event.clientX - rect.left, 0, rect.width)
    const y = clamp(event.clientY - rect.top, 0, rect.height)
    const reach = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
    frame.style.setProperty('--mw-ripple-x', `${x}px`)
    frame.style.setProperty('--mw-ripple-y', `${y}px`)
    frame.style.setProperty('--mw-ripple-reach', `${reach + 20}px`)
  }

  return (
    <article
      className="more-work-card"
      data-copy={copyIndex}
      data-item-index={itemIndex}
      data-current="false"
      onPointerEnter={event => {
        if (event.pointerType === 'mouse') {
          setRippleOrigin(event)
          onHoverChange(true)
        }
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse') onHoverChange(false)
      }}
      onClick={() => onSelect(itemIndex)}
    >
      <figure className="more-work-card__figure">
        <div
          ref={frameRef}
          className="more-work-card__frame"
        >
          <div className="more-work-card__media" data-project-cover={item.href ? item.id : undefined}>
            <div className="more-work-card__art">
              <img
                src={shouldLoad ? item.image : undefined}
                srcSet={shouldLoad ? `${item.image.replace('.webp', '-768.webp')} 768w, ${item.image} ${item.imageWidth ?? 960}w` : undefined}
                sizes="(max-width: 599px) min(60vw, 260px), (max-width: 1023px) 43vw, min(28vw, 430px)"
                alt={`${item.title} · ${item.subtitle}`}
                draggable={false}
                loading="eager"
                decoding="async"
                style={
                  item.imageCrop
                    ? {
                        left: item.imageCrop.left,
                        top: item.imageCrop.top,
                        width: item.imageCrop.width,
                        height: item.imageCrop.height,
                      }
                    : undefined
                }
              />
              {item.topGradient && (
                <div className="more-work-card__gradient" style={{ backgroundImage: item.topGradient }} aria-hidden="true" />
              )}
            </div>

            <div className="more-work-card__top">
              <span className={`more-work-card__logo more-work-card__logo--${item.logoVariant ?? 'default'}`}>
                <img src={shouldLoad ? item.logo : undefined} alt="" draggable={false} />
              </span>
              <div className="more-work-card__titles">
                <strong>{item.title}</strong>
                <span className="notranslate" translate="no">{item.subtitle}</span>
              </div>
            </div>

            <ul className="more-work-card__tags" aria-label="项目标签">
              {item.tags.map(tag => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>

            <div className="more-work-card__halftone" aria-hidden="true" />
          </div>

          <CircularArrowButton
            as="link"
            to={item.href}
            size={44}
            arrowSize={18}
            cardDriven
            className="more-work-card__jump"
            ariaLabel={`查看项目：${item.caption}`}
            onClick={event => {
              if (wasDraggedRef.current) {
                wasDraggedRef.current = false
                event.preventDefault()
              }
              event.stopPropagation()
            }}
          />
        </div>

        <figcaption className="more-work-card__caption">
          <span className="more-work-card__num">[{item.indexLabel}]</span>
          <span className="more-work-card__name">{item.caption}</span>
        </figcaption>
      </figure>
    </article>
  )
}

export function MoreWorksSection() {
  const items = moreWorkItems
  const total = items.length
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()

  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const rulerRef = useRef<HTMLElement>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [warmImages, setWarmImages] = useState<ReadonlySet<number>>(() => new Set())
  const warmImagesRef = useRef<ReadonlySet<number>>(warmImages)
  const artworkNear = useRef(false)

  const posRef = useRef(0)
  const activeIndexRef = useRef(0)
  const targetRef = useRef<{
    from: number
    to: number
    startTime: number
    duration: number
    targetIndex: number
  } | null>(null)
  const hoveredCountRef = useRef(0)
  const inViewRef = useRef(false)
  const rafRef = useRef(0)
  const lastTimeRef = useRef<number | undefined>(undefined)
  const wasDraggedRef = useRef(false)
  const trackDragRef = useRef<{
    active: boolean
    pointerId: number
    startX: number
    startPos: number
    moved: boolean
  } | null>(null)
  const rulerScrubRef = useRef<{ active: boolean; pointerId: number; startX: number; moved: boolean } | null>(null)
  const metricsRef = useRef({ cardWidth: 420, gap: 40, pitch: 460, viewportWidth: 1571 })
  const copies = useMemo(() => [0, 1, 2] as const, [])

  const syncMetrics = useCallback(() => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) return
    const firstCard = track.querySelector<HTMLElement>('.more-work-card')
    if (!firstCard) return
    // offsetWidth rounds each card; that error accumulates across the repeated track.
    const cardWidth = parseFloat(getComputedStyle(firstCard).width) || firstCard.offsetWidth
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const pitch = cardWidth + gap
    metricsRef.current = {
      cardWidth,
      gap,
      pitch: pitch > 0 ? pitch : 460,
      viewportWidth: viewport.clientWidth,
    }
  }, [])

  const syncRulerProgress = useCallback((wrappedPos: number, currentModIndex: number) => {
    const ruler = rulerRef.current
    if (!ruler || total === 0) return
    const buttons = ruler.children
    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i] as HTMLElement
      const ticksContainer = btn.firstElementChild as HTMLElement | null
      if (!ticksContainer) continue
      const ticks = ticksContainer.children
      // Minor ticks sit around major index: [i - 0.36, i - 0.18, i (major), i + 0.18, i + 0.36].
      const offsets = [-0.36, -0.18, 0, 0.18, 0.36]
      for (let t = 0; t < ticks.length; t++) {
        if (t === 2) continue
        const tickPos = i + offsets[t]
        let dist = Math.abs(wrappedPos - tickPos)
        if (dist > total / 2) dist = total - dist
        const el = ticks[t] as HTMLElement
        const active = dist <= 0.24 ? 'true' : 'false'
        if (el.dataset.active !== active) el.dataset.active = active
      }
      const isCurrentBtn = i === currentModIndex
      if (btn.dataset.activeTick !== String(isCurrentBtn)) {
        btn.dataset.activeTick = String(isCurrentBtn)
      }
    }
  }, [total])

  const warmArtwork = useCallback((center: number, target?: number) => {
    const { pitch, viewportWidth } = metricsRef.current
    const radius = Math.max(1, Math.ceil(viewportWidth / (2 * pitch)))
    const current = warmImagesRef.current
    let next: Set<number> | undefined
    for (const around of [center, target]) {
      if (around === undefined) continue
      for (let delta = -radius; delta <= radius; delta++) {
        const index = mod(Math.round(around) + delta, total)
        if (!current.has(index)) (next ??= new Set(current)).add(index)
      }
    }
    if (!next) return
    warmImagesRef.current = next
    setWarmImages(next)
  }, [total])

  const applyFrame = useCallback(() => {
    const track = trackRef.current
    if (!track || total === 0) return
    const { cardWidth, pitch, viewportWidth } = metricsRef.current
    const wrappedPos = mod(posRef.current, total)
    posRef.current = wrappedPos
    if (artworkNear.current || targetRef.current) warmArtwork(wrappedPos, targetRef.current?.targetIndex)

    // Center the middle copy (Copy 1) index 0 + wrappedPos inside the viewport.
    const focusVirtual = total + wrappedPos
    const xBase = viewportWidth / 2 - cardWidth / 2 - focusVirtual * pitch
    track.style.transform = `translate3d(${xBase.toFixed(2)}px, 0, 0)`

    const cards = track.children
    let nearestDistance = Infinity
    let nearestModIndex = 0
    let nearestElementIndex = -1

    for (let i = 0; i < cards.length; i++) {
      const el = cards[i] as HTMLElement
      const d = i - focusVirtual
      const absD = Math.abs(d)
      if (absD < nearestDistance) {
        nearestDistance = absD
        nearestElementIndex = i
        nearestModIndex = mod(i, total)
      }
      const isVis = absD <= 3.6
      if (el.dataset.vis !== (isVis ? 'true' : 'false')) el.dataset.vis = isVis ? 'true' : 'false'

      if (absD > 5 && el.dataset.painted === '1') {
        continue
      }

      // Langxiao exact perspective + smoothstep halftone/filter curve.
      const o = 1 - clamp((absD - 0.12) / 0.88, 0, 1)
      const s = o * o * (3 - 2 * o)
      const c = Math.sign(d) * Math.max(0, absD - 0.25)

      const turn = clamp(c * -22, -52, 52)
      const roll = clamp(c * -1.1, -2.5, 2.5)
      const depth = clamp(-Math.abs(c) * 32, -75, 0)
      const scale = clamp(1 - Math.abs(c) * 0.025, 0.92, 1)
      const drop = clamp(Math.abs(c) * 9, 0, 22)
      const gray = 1 - s
      const sat = 0.12 + 0.88 * s
      const brightness = 0.58 + 0.42 * s
      const halftone = 0.42 * (1 - s)
      const blur = Math.max(0, absD - 0.8) * 0.7

      el.dataset.painted = '1'
      el.style.setProperty('--card-turn', `${turn.toFixed(3)}deg`)
      el.style.setProperty('--card-roll', `${roll.toFixed(3)}deg`)
      el.style.setProperty('--card-depth', `${depth.toFixed(2)}px`)
      el.style.setProperty('--card-scale', scale.toFixed(4))
      el.style.setProperty('--card-drop', `${drop.toFixed(2)}px`)
      el.style.setProperty('--card-gray', gray.toFixed(3))
      el.style.setProperty('--card-sat', sat.toFixed(3))
      el.style.setProperty('--card-brightness', brightness.toFixed(3))
      el.style.setProperty('--card-halftone', halftone.toFixed(3))
      el.style.setProperty('--card-blur', `${blur.toFixed(2)}px`)
    }

    for (let i = 0; i < cards.length; i++) {
      const el = cards[i] as HTMLElement
      const nextCurrent = i === nearestElementIndex ? 'true' : 'false'
      if (el.dataset.current !== nextCurrent) el.dataset.current = nextCurrent
    }

    const syncedIndex = targetRef.current ? targetRef.current.targetIndex : nearestModIndex
    syncRulerProgress(wrappedPos, syncedIndex)

    // Keep unified activeIndex synced when drifting freely (no explicit tween in flight).
    if (!targetRef.current && syncedIndex !== activeIndexRef.current) {
      activeIndexRef.current = syncedIndex
      setActiveIndex(syncedIndex)
    }
  }, [syncRulerProgress, total, warmArtwork])

  const ensureLoop = useCallback(() => {
    if (rafRef.current) return
    if (document.hidden || (!inViewRef.current && !targetRef.current)) return

    const tick = (now: number) => {
      rafRef.current = 0
      if (document.hidden || (!inViewRef.current && !targetRef.current)) {
        lastTimeRef.current = undefined
        return
      }

      const dt = lastTimeRef.current === undefined ? 0 : Math.min((now - lastTimeRef.current) / 1000, 0.05)
      lastTimeRef.current = now

      const target = targetRef.current
      if (target) {
        const elapsed = now - target.startTime
        const t = clamp(elapsed / target.duration, 0, 1)
        const eased = 1 - Math.pow(1 - t, 3)
        posRef.current = target.from + (target.to - target.from) * eased
        if (t >= 1) {
          posRef.current = mod(target.targetIndex, total)
          targetRef.current = null
        }
        applyFrame()
      } else if (
        !reducedMotion &&
        hoveredCountRef.current === 0 &&
        !trackDragRef.current?.active &&
        !rulerScrubRef.current?.active &&
        metricsRef.current.pitch > 0
      ) {
        if (dt > 0) {
          const speed = metricsRef.current.viewportWidth <= 540 ? mobileDriftPxPerSec : desktopDriftPxPerSec
          posRef.current += (speed * dt) / metricsRef.current.pitch
          applyFrame()
        }
      }

      if (inViewRef.current || targetRef.current) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        lastTimeRef.current = undefined
      }
    }

    lastTimeRef.current = undefined
    rafRef.current = requestAnimationFrame(tick)
  }, [applyFrame, reducedMotion, total])

  useEffect(() => {
    syncMetrics()
    applyFrame()

    const observer = new ResizeObserver(() => {
      syncMetrics()
      applyFrame()
    })
    if (viewportRef.current) observer.observe(viewportRef.current)
    const firstCard = trackRef.current?.querySelector('.more-work-card')
    if (firstCard) observer.observe(firstCard)

    const intersection = new IntersectionObserver(
      entries => {
        const entry = entries[0]
        if (!entry) return
        inViewRef.current = entry.isIntersecting
        if (entry.isIntersecting) ensureLoop()
      },
      { rootMargin: '280px 0px' },
    )
    if (sectionRef.current) intersection.observe(sectionRef.current)

    const prefetchViewport = new IntersectionObserver(([entry]) => {
      if (!entry) return
      artworkNear.current = entry.isIntersecting
      if (entry.isIntersecting) applyFrame()
    }, { rootMargin: `${Math.max(650, window.innerHeight)}px 0px` })
    if (viewportRef.current) prefetchViewport.observe(viewportRef.current)

    const onVisibilityChange = () => {
      if (!document.hidden && inViewRef.current) ensureLoop()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
      observer.disconnect()
      intersection.disconnect()
      prefetchViewport.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [applyFrame, ensureLoop, syncMetrics])

  const commitIndex = useCallback((nextIndex: number) => {
    const clean = mod(nextIndex, total)
    if (clean !== activeIndexRef.current) {
      activeIndexRef.current = clean
      setActiveIndex(clean)
    }
    return clean
  }, [total])

  // Directional step guarantees monotonic movement & instant counter updates even on rapid clicks (Item 15).
  const stepBy = useCallback(
    (delta: -1 | 1) => {
      if (total === 0) return
      const currentTarget = targetRef.current ? targetRef.current.targetIndex : activeIndexRef.current
      const nextIndex = commitIndex(currentTarget + delta)

      if (reducedMotion) {
        targetRef.current = null
        posRef.current = nextIndex
        applyFrame()
        return
      }

      const currentUnwrapped = posRef.current
      let nextPos: number
      if (targetRef.current) {
        nextPos = targetRef.current.to + delta
      } else {
        const baseSnap = delta > 0 ? Math.floor(currentUnwrapped + 0.2) : Math.ceil(currentUnwrapped - 0.2)
        nextPos = baseSnap + delta
      }

      targetRef.current = {
        from: currentUnwrapped,
        to: nextPos,
        startTime: performance.now(),
        duration: 480,
        targetIndex: nextIndex,
      }
      applyFrame()
      ensureLoop()
    },
    [applyFrame, commitIndex, ensureLoop, reducedMotion, total],
  )

  const jumpTo = useCallback(
    (rawIndex: number) => {
      if (total === 0) return
      const nextIndex = commitIndex(rawIndex)
      const current = mod(posRef.current, total)
      let delta = nextIndex - current
      if (delta > total / 2) delta -= total
      if (delta < -total / 2) delta += total

      if (reducedMotion) {
        targetRef.current = null
        posRef.current = nextIndex
        applyFrame()
        return
      }

      targetRef.current = {
        from: current,
        to: current + delta,
        startTime: performance.now(),
        duration: 500,
        targetIndex: nextIndex,
      }
      applyFrame()
      ensureLoop()
    },
    [applyFrame, commitIndex, ensureLoop, reducedMotion, total],
  )

  const handleTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    wasDraggedRef.current = false
    targetRef.current = null
    trackDragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startPos: posRef.current,
      moved: false,
    }
  }

  const handleTrackPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = trackDragRef.current
    if (!drag || !drag.active || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.startX
    if (Math.abs(dx) > 6 && !drag.moved) {
      drag.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (drag.moved) {
      posRef.current = drag.startPos - dx / metricsRef.current.pitch
      applyFrame()
    }
  }

  const endTrackDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = trackDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    wasDraggedRef.current = drag.moved
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    trackDragRef.current = null
    if (drag.moved) {
      jumpTo(Math.round(posRef.current))
      window.setTimeout(() => {
        wasDraggedRef.current = false
      }, 0)
    }
  }

  const scrubRuler = (clientX: number) => {
    const ruler = rulerRef.current
    if (!ruler || total === 0) return
    const rect = ruler.getBoundingClientRect()
    if (rect.width <= 0) return
    const tickWidth = rect.width / total
    const continuous = clamp((clientX - rect.left) / tickWidth - 0.5, 0, total - 1)
    const index = Math.min(total - 1, Math.round(continuous))
    targetRef.current = null
    posRef.current = continuous
    commitIndex(index)
    applyFrame()
  }

  const handleRulerPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    rulerScrubRef.current = { active: true, pointerId: event.pointerId, startX: event.clientX, moved: false }
  }

  const handleRulerPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const scrub = rulerScrubRef.current
    if (!scrub || !scrub.active || scrub.pointerId !== event.pointerId) return
    if (!scrub.moved && Math.abs(event.clientX - scrub.startX) > 4) {
      scrub.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (scrub.moved) {
      scrubRuler(event.clientX)
    }
  }

  const endRulerScrub = (event: ReactPointerEvent<HTMLElement>) => {
    const scrub = rulerScrubRef.current
    if (!scrub || scrub.pointerId !== event.pointerId) return
    const wasScrubbing = scrub.moved
    rulerScrubRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (wasScrubbing) {
      jumpTo(Math.round(posRef.current))
    }
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      stepBy(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      stepBy(1)
    }
  }

  const activeText = String(activeIndex + 1).padStart(2, '0')
  const totalText = String(total).padStart(2, '0')

  return (
    <section
      ref={sectionRef}
      id="about"
      className="more-works"
      data-section="more-works"
      aria-label="更多设计实践"
      lang="zh-CN"
      onKeyDown={handleKeyDown}
    >
      <ContentReveal as="p" className="eyebrow more-works__eyebrow" distance={0}>{moreWorksHeading.eyebrow}</ContentReveal>

      <div className="more-works__inner">
        <ContentReveal as="h2" className="more-works__intro" delayMs={45}>{moreWorksHeading.intro}</ContentReveal>

        <div className="more-works__stage">
          <div
            ref={viewportRef}
            className="more-works__viewport"
            aria-roledescription="carousel"
            aria-label="更多设计实践项目轮播，支持左右拖动或方向键切换"
            tabIndex={0}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={endTrackDrag}
            onPointerCancel={endTrackDrag}
          >
            <div ref={trackRef} className="more-works__track">
              {copies.map(copyIndex =>
                items.map((item, itemIndex) => (
                  <MoreWorkCard
                    key={`${copyIndex}-${item.id}`}
                    item={item}
                    copyIndex={copyIndex}
                    itemIndex={itemIndex}
                    shouldLoad={warmImages.has(itemIndex)}
                    wasDraggedRef={wasDraggedRef}
                    onSelect={index => {
                      if (wasDraggedRef.current) {
                        wasDraggedRef.current = false
                        return
                      }
                      const targetHref = items[index]?.href
                      if (targetHref) navigate(targetHref)
                    }}
                    onHoverChange={hovered => {
                      hoveredCountRef.current = Math.max(0, hoveredCountRef.current + (hovered ? 1 : -1))
                    }}
                  />
                )),
              )}
            </div>

            <div className="more-works__edge more-works__edge--left" aria-hidden="true" />
            <div className="more-works__edge more-works__edge--right" aria-hidden="true" />
          </div>

          <div className="more-works__controls">
            <p className="more-works__hint">
              <span>自由浏览</span>
              <span className="more-works__hint-en notranslate" translate="no"> / DRAG TO EXPLORE</span>
            </p>

            <nav
              ref={rulerRef}
              className="more-works__ruler"
              aria-label="按刻度选择项目"
              onPointerDown={handleRulerPointerDown}
              onPointerMove={handleRulerPointerMove}
              onPointerUp={endRulerScrub}
              onPointerCancel={endRulerScrub}
            >
              {items.map((item, index) => {
                const isActive = index === activeIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="more-works__tick-btn"
                    aria-label={`切换到项目 ${item.indexLabel}：${item.caption}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => jumpTo(index)}
                  >
                    <span className="more-works__ticks" aria-hidden="true">
                      <span className="more-works__tick-minor" />
                      <span className="more-works__tick-minor" />
                      <span className="more-works__tick-major" />
                      <span className="more-works__tick-minor" />
                      <span className="more-works__tick-minor" />
                    </span>
                    <span className="more-works__tick-label">{item.indexLabel}</span>
                  </button>
                )
              })}
            </nav>

            <div className="more-works__nav">
              <button
                type="button"
                className="more-works__nav-btn ui-button-trigger"
                aria-label="上一个项目"
                onClick={() => stepBy(-1)}
              >
                <AnimatedArrow direction="left" size={16} />
              </button>
              <span className="more-works__counter notranslate" translate="no" aria-live="polite">
                {activeText} / {totalText}
              </span>
              <button
                type="button"
                className="more-works__nav-btn ui-button-trigger"
                aria-label="下一个项目"
                onClick={() => stepBy(1)}
              >
                <AnimatedArrow direction="right" size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
