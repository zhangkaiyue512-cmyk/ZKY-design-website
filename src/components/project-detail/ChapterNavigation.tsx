import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion, useTransform, type MotionValue } from 'motion/react'
import type { LongImageNavigation } from '../../data/project-details/longImageAnchors'
import { chapterNumber, type ProjectChapter } from '../../data/project-details/types'
import { cancelSectionScroll } from '../../motion/scrollToSection'
import type { useProjectChapters } from '../../motion/useProjectChapters'
import { ChapterSlider } from './ChapterSlider'
import { formatDetailText } from './detailText'
import '../../styles/project-chapters.css'

function WaveTick({ position, index }: { position: MotionValue<number>; index: number }) {
  const scaleX = useTransform(position, value => 0.15 + 0.85 * Math.exp(-0.62 * (index - value) ** 2))
  return <span className="detail-nav__tick-slot" aria-hidden="true"><motion.span style={{ scaleX }} /></span>
}

const chapterTipLabels = '.detail-nav__description, .detail-nav__title, .detail-nav__chapter-name, .detail-nav__subsection-label'

function clippedChapterLabel(target: Element) {
  const label = target.closest<HTMLElement>(chapterTipLabels) ?? target.querySelector<HTMLElement>(chapterTipLabels)
  if (!label) return null
  const clipped = label.matches('.detail-nav__description')
    ? label.scrollHeight > label.clientHeight + 1
    : label.scrollWidth > label.clientWidth + 1
  const fullTitle = label.dataset.fullTitle
  if (!clipped && !fullTitle) return null
  const rect = label.getBoundingClientRect()
  return { text: fullTitle ?? label.textContent?.trim() ?? '', right: Math.max(12, window.innerWidth - rect.right), top: rect.bottom + 7, bottom: window.innerHeight - rect.top + 7 }
}

interface DirectoryItem {
  id: string
  title: string
  anchorIndex?: number
}

export function ChapterNavigation({ chapters, reading, numbersOnly = false, longImageNavigation, keepActiveInViewOnResize = false }: {
  chapters: ProjectChapter[]
  reading: ReturnType<typeof useProjectChapters>
  numbersOnly?: boolean
  longImageNavigation?: LongImageNavigation
  keepActiveInViewOnResize?: boolean
}) {
  const childrenByChapter = useMemo(() => {
    if (!longImageNavigation) return
    const groups = new Map<string, DirectoryItem[]>()
    longImageNavigation.anchors.forEach((anchor, anchorIndex) => {
      const items = groups.get(anchor.chapterId) ?? []
      const title = longImageNavigation.labelStyle === 'number' ? chapterNumber(anchorIndex) : anchor.label
      items.push({ id: anchor.id, title, anchorIndex })
      groups.set(anchor.chapterId, items)
    })
    return groups
  }, [longImageNavigation])
  const reducedMotion = !!useReducedMotion()
  const { chapter: selected, subsection: currentSubsection, anchor: activeAnchor, wave, progress, navigate, navigateAnchor, getKeyboardChapter } = reading
  const [scrubIndex, setScrubIndex] = useState<number | null>(null)
  const [collapsedId, setCollapsedId] = useState<string | null>(null)
  const [tip, setTip] = useState<ReturnType<typeof clippedChapterLabel>>(null)
  useEffect(() => {
    if (!tip) return
    const clear = () => setTip(null)
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') clear() }
    window.addEventListener('scroll', clear, true)
    window.addEventListener('resize', clear)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', clear, true)
      window.removeEventListener('resize', clear)
      window.removeEventListener('keydown', escape)
    }
  }, [tip])
  const chapterList = useRef<HTMLOListElement>(null)
  const displayIndex = scrubIndex ?? selected
  const current = chapters[displayIndex] ?? chapters[selected]
  const selectedId = chapters[selected]?.id

  const prevIndexRef = useRef(displayIndex)
  const direction = displayIndex >= prevIndexRef.current ? 1 : -1
  useLayoutEffect(() => {
    prevIndexRef.current = displayIndex
  }, [displayIndex])

  useEffect(() => {
    if (collapsedId && collapsedId !== selectedId) setCollapsedId(null)
  }, [collapsedId, selectedId])

  useLayoutEffect(() => {
    const list = chapterList.current
    if (!list || scrubIndex !== null) return

    const keepActiveVisible = () => {
      if (list.scrollHeight <= list.clientHeight) return
      const row = list.querySelector('.detail-nav__panel[data-expanded="true"] .detail-nav__subsection[aria-current="location"]')
        ?? list.querySelector('.detail-nav__chapter[aria-current="location"]')
      if (!row) return
      const viewport = list.getBoundingClientRect()
      const rect = row.getBoundingClientRect()
      if (rect.top < viewport.top) list.scrollTop += rect.top - viewport.top
      else if (rect.bottom > viewport.bottom) list.scrollTop += rect.bottom - viewport.bottom
    }

    keepActiveVisible()
    if (!keepActiveInViewOnResize) return
    const observer = new ResizeObserver(keepActiveVisible)
    observer.observe(list)
    const panel = list.querySelector('.detail-nav__panel[data-expanded="true"]')
    if (panel) observer.observe(panel)
    return () => observer.disconnect()
  }, [activeAnchor, childrenByChapter, collapsedId, currentSubsection, displayIndex, keepActiveInViewOnResize, scrubIndex])

  if (!current) return null

  return (
    <nav className="detail-nav" aria-label="项目章节"
      onPointerOver={event => {
        if (event.pointerType !== 'touch' && event.target instanceof Element) {
          const row = event.target.closest('.detail-nav__chapter, .detail-nav__subsection')
          setTip(clippedChapterLabel(row ?? event.target))
        }
      }}
      onPointerLeave={() => setTip(null)}
      onFocus={event => { if (event.target.matches(':focus-visible')) setTip(clippedChapterLabel(event.target)) }}
      onBlur={() => setTip(null)}
    >
      {tip?.text && createPortal(
        <span className="detail-nav__text-tip" role="tooltip" style={{
          right: tip.right,
          ...(tip.top + 96 <= window.innerHeight ? { top: tip.top } : { bottom: tip.bottom }),
        }}>{tip.text}</span>, document.body,
      )}
      <div className="detail-nav__summary">
        {!numbersOnly && <div className="detail-nav__heading">
          <div className="detail-nav__title-slot">
            <motion.p
              key={current.id}
              className="detail-nav__title"
              data-full-title={current.navigationTitle ? formatDetailText(current.title) : undefined}
              initial={reducedMotion ? false : { y: direction * 10, opacity: 0, filter: 'blur(2px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {formatDetailText(current.navigationTitle ?? current.title)}
            </motion.p>
          </div>
          <p className="detail-nav__progress"><span>{chapterNumber(displayIndex)}</span> / {chapterNumber(chapters.length - 1)}</p>
        </div>}

        <ChapterSlider
          items={chapters.map((chapter, index) => ({ id: chapter.id, href: `#${chapter.id}`, title: numbersOnly ? chapterNumber(index) : formatDetailText(chapter.title) }))}
          selected={displayIndex}
          progress={progress}
          getKeyboardChapter={getKeyboardChapter}
          onPreviewChange={index => {
            if (index !== null) cancelSectionScroll()
            setScrubIndex(index)
          }}
          onSelect={(index, event) => navigate(event, index)}
        />

        <p className="detail-nav__description" tabIndex={numbersOnly ? undefined : 0}>{numbersOnly ? chapterNumber(displayIndex) : formatDetailText(current.summary)}</p>
      </div>

      <ol className="detail-nav__chapters" ref={chapterList}>
        {chapters.map((chapter, index) => {
          const isActive = displayIndex === index
          if (numbersOnly) {
            return (
              <li key={chapter.id} className="detail-nav__chapter-row">
                <a
                  className="detail-nav__chapter"
                  href={`#${chapter.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={event => navigate(event, index)}
                >
                  <span className="detail-nav__chapter-number">{chapterNumber(index)}</span>
                </a>
              </li>
            )
          }
          const expanded = isActive && collapsedId !== chapter.id
          const items: readonly DirectoryItem[] = childrenByChapter ? childrenByChapter.get(chapter.id) ?? [] : chapter.subsections
          const panelId = `detail-nav-${chapter.id}`
          return (
            <li key={chapter.id} className="detail-nav__chapter-row">
              <button
                type="button"
                className="detail-nav__chapter"
                aria-current={isActive ? 'location' : undefined}
                aria-expanded={expanded}
                aria-controls={isActive ? panelId : undefined}
                onClick={() => {
                  if (isActive) {
                    setCollapsedId(expanded ? chapter.id : null)
                  } else {
                    setCollapsedId(null)
                    navigate(undefined, index)
                  }
                }}
              >
                <span className="detail-nav__chapter-number">{chapterNumber(index)}</span>
                <span className="detail-nav__chapter-name" data-full-title={chapter.navigationTitle ? formatDetailText(chapter.title) : undefined}>{formatDetailText(chapter.navigationTitle ?? chapter.title)}</span>
                <span className="detail-nav__chevron" aria-hidden="true" />
              </button>
              {isActive && (
                <div className="detail-nav__panel" id={panelId} data-expanded={expanded} inert={!expanded} aria-hidden={!expanded}>
                  <div className="detail-nav__panel-content">
                    <motion.ol
                      className="detail-nav__pages"
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {items.map((item, subIndex) => (
                        <li key={item.id}>
                          <a
                            className="detail-nav__subsection"
                            href={`#${item.id}`}
                            aria-current={index === selected && currentSubsection === subIndex ? 'location' : undefined}
                            onClick={event => item.anchorIndex === undefined
                              ? navigate(event, index, subIndex)
                              : navigateAnchor(event, item.anchorIndex)}
                          >
                            <WaveTick position={wave} index={subIndex} />
                            <span className="detail-nav__subsection-label">{formatDetailText(item.title)}</span>
                          </a>
                        </li>
                      ))}
                    </motion.ol>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
