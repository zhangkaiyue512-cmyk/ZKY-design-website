import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useTransform, type MotionValue } from 'motion/react'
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

export function ChapterNavigation({ chapters, reading }: {
  chapters: ProjectChapter[]
  reading: ReturnType<typeof useProjectChapters>
}) {
  const reducedMotion = !!useReducedMotion()
  const { chapter: selected, subsection: currentSubsection, wave, progress, navigate, getKeyboardChapter } = reading
  const [scrubIndex, setScrubIndex] = useState<number | null>(null)
  const [collapsedId, setCollapsedId] = useState<string | null>(null)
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
    if (!list || scrubIndex !== null || list.scrollHeight <= list.clientHeight) return
    const row = list.querySelector('.detail-nav__panel[data-expanded="true"] .detail-nav__subsection[aria-current="location"]')
      ?? list.querySelector('.detail-nav__chapter[aria-current="location"]')
    if (!row) return
    const viewport = list.getBoundingClientRect()
    const rect = row.getBoundingClientRect()
    if (rect.top < viewport.top) list.scrollTop += rect.top - viewport.top
    else if (rect.bottom > viewport.bottom) list.scrollTop += rect.bottom - viewport.bottom
  }, [collapsedId, currentSubsection, displayIndex, scrubIndex])

  if (!current) return null

  return (
    <nav className="detail-nav" aria-label="项目章节">
      <div className="detail-nav__summary">
        <div className="detail-nav__heading">
          <div className="detail-nav__title-slot">
            <motion.p
              key={current.id}
              className="detail-nav__title"
              initial={reducedMotion ? false : { y: direction * 10, opacity: 0, filter: 'blur(2px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {formatDetailText(current.title)}
            </motion.p>
          </div>
          <p className="detail-nav__progress"><span>{chapterNumber(displayIndex)}</span> / {chapterNumber(chapters.length - 1)}</p>
        </div>

        <ChapterSlider
          items={chapters.map(chapter => ({ id: chapter.id, href: `#${chapter.id}`, title: formatDetailText(chapter.title) }))}
          selected={displayIndex}
          progress={progress}
          getKeyboardChapter={getKeyboardChapter}
          onPreviewChange={index => {
            if (index !== null) cancelSectionScroll()
            setScrubIndex(index)
          }}
          onSelect={(index, event) => navigate(event, index)}
        />

        <p className="detail-nav__description">{formatDetailText(current.summary)}</p>
      </div>

      <ol className="detail-nav__chapters" ref={chapterList}>
        {chapters.map((chapter, index) => {
          const isActive = displayIndex === index
          const expanded = isActive && collapsedId !== chapter.id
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
                <span className="detail-nav__chapter-name">{formatDetailText(chapter.title)}</span>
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
                      {chapter.subsections.map((item, subIndex) => (
                        <li key={item.id}>
                          <a
                            className="detail-nav__subsection"
                            href={`#${item.id}`}
                            aria-current={index === selected && currentSubsection === subIndex ? 'location' : undefined}
                            onClick={event => navigate(event, index, subIndex)}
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
