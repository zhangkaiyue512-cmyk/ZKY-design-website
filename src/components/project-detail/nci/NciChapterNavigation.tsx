import { useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import type { LongImageNavigation } from '../../../data/project-details/longImageAnchors'
import type { ProjectChapter } from '../../../data/project-details/types'
import type { useProjectChapters } from '../../../motion/useProjectChapters'
import { ChapterNavigation } from '../ChapterNavigation'

const query = '(width < 1200px)'
const onDesktop = () => false
const isNarrow = () => window.matchMedia(query).matches
const subscribe = (update: () => void) => {
  const media = window.matchMedia(query)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}

export function NciChapterNavigation({ chapters, navigation, reading }: {
  chapters: ProjectChapter[]
  navigation?: LongImageNavigation
  reading: ReturnType<typeof useProjectChapters>
}) {
  const narrow = useSyncExternalStore(subscribe, isNarrow, onDesktop)
  const [open, setOpen] = useState(false)
  const [preview, setPreview] = useState<number | null>(null)
  const chapter = preview ?? reading.chapter

  // On small screens browse a group before jumping; a normal chapter click would move
  // this non-sticky directory out of view before the section link can be chosen.
  const menuReading: typeof reading = narrow && open ? {
    ...reading,
    chapter,
    subsection: preview === null || preview === reading.chapter ? reading.subsection : -1,
    getKeyboardChapter: () => chapter,
    navigate(event, index, subsection) {
      if (event && (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) {
        reading.navigate(event, index, subsection)
        return
      }
      if (subsection !== undefined) {
        flushSync(() => { setOpen(false); setPreview(null) })
        reading.navigate(event, index, subsection)
        return
      }
      event?.preventDefault()
      setPreview(index)
    },
    navigateAnchor(event, index) {
      if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
        // Close before the scrolling hook measures layout; the panel is in document flow.
        flushSync(() => { setOpen(false); setPreview(null) })
      }
      reading.navigateAnchor(event, index)
    },
  } : reading

  return (
    <>
      <button className="nci-directory__toggle" type="button" aria-expanded={open} aria-controls="nci-directory-panel"
        onClick={() => { setOpen(!open); setPreview(open ? null : reading.chapter) }}>
        <span>项目目录</span>
        <span aria-hidden="true">{chapters.length} 章 · {navigation?.anchors.length ?? chapters.reduce((count, item) => count + item.subsections.length, 0)} 项　{open ? '−' : '+'}</span>
      </button>
      <div className="nci-directory__panel" id="nci-directory-panel" data-open={open}>
        <ChapterNavigation chapters={chapters} reading={menuReading} longImageNavigation={navigation} />
      </div>
    </>
  )
}
