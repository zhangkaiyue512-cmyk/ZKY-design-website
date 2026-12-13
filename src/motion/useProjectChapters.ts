import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { useMotionValue } from 'motion/react'
import type { ProjectChapter } from '../data/project-details/types'
import { cancelSectionScroll, scrollToSection } from './scrollToSection'

interface ReadingPosition {
  chapter: number
  subsection: number
  inBody: boolean
}

interface ChapterOffset {
  top: number
  subsectionTops: number[]
}

const pageTop = (element: HTMLElement) => element.getBoundingClientRect().top + window.scrollY
const anchorOffset = (element: HTMLElement) => parseFloat(getComputedStyle(element).scrollMarginTop) || 0
const clampProgress = (value: number) => Math.max(0, Math.min(1, value))

function currentIndex(next: number, count: number) {
  return Math.max(0, (next === -1 ? count : next) - 1)
}

function wavePosition(tops: number[], subsection: number, readingLine: number) {
  const top = tops[subsection]
  const previous = tops[subsection - 1]
  const next = tops[subsection + 1]
  const drift = (distance: number, span: number) => Math.max(0, 1 - distance / Math.min(180, span / 2)) / 2
  const entering = previous === undefined ? 0 : drift(readingLine - top, top - previous)
  const leaving = next === undefined ? 0 : drift(next - readingLine, next - top)
  return subsection - entering + leaving
}

function trackProgress(offsets: ChapterOffset[], chapter: number, bodyEnd: number, start: number, readingLine: number) {
  const top = offsets[chapter].top
  const count = offsets.length
  if (readingLine < offsets[0].top) {
    return clampProgress((readingLine - start) / Math.max(1, top - start)) * 0.5 / count
  }

  const next = offsets[chapter + 1]
  const progress = clampProgress((readingLine - top) / Math.max(1, (next?.top ?? bodyEnd) - top))
  return (chapter + 0.5 + progress * (next ? 1 : 0.5)) / count
}

export function useProjectChapters(chapters: ProjectChapter[], bodyRef: RefObject<HTMLElement | null>) {
  const [position, setPosition] = useState<ReadingPosition>({ chapter: 0, subsection: 0, inBody: false })
  const wave = useMotionValue(0)
  const progress = useMotionValue(0)
  const jump = useRef<{ chapter: number; target: HTMLElement } | null>(null)
  const readingChapter = useRef(0)
  const readScroll = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return

    let offsets: ChapterOffset[] = []
    let bodyEnd = 0
    let margin = 0
    let frame = 0

    function update() {
      frame = 0
      const readingLine = window.scrollY + margin + 2
      const chapter = currentIndex(offsets.findIndex(offset => readingLine < offset.top), offsets.length)
      const offset = offsets[chapter]
      if (!offset) return
      const subsection = currentIndex(offset.subsectionTops.findIndex(top => readingLine < top), offset.subsectionTops.length)
      const inBody = readingLine >= offsets[0].top && readingLine < bodyEnd
      readingChapter.current = chapter
      progress.set(trackProgress(offsets, chapter, bodyEnd, margin + 2, readingLine))
      wave.set(!offset.subsectionTops.length || readingLine < offset.subsectionTops[0]
        ? subsection
        : wavePosition(offset.subsectionTops, subsection, readingLine))
      setPosition(previous => previous.chapter === chapter
        && previous.subsection === subsection && previous.inBody === inBody
        ? previous : { chapter, subsection, inBody })
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function measure() {
      offsets = chapters.map(chapter => {
        const heading = document.getElementById(chapter.id)!
        const top = pageTop(heading)
        return {
          top,
          subsectionTops: chapter.subsections.map((item, subIndex) => (
            subIndex === 0 ? top : pageTop(document.getElementById(item.id)!)
          )),
        }
      })
      bodyEnd = pageTop(body!) + body!.offsetHeight
      margin = anchorOffset(body!.querySelector<HTMLElement>('[data-chapter-anchor]') ?? body!)
      schedule()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(body.closest('article') ?? body)
    readScroll.current = () => {
      cancelAnimationFrame(frame)
      update()
    }
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    window.addEventListener('pageshow', measure)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      readScroll.current = null
      jump.current = null
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      window.removeEventListener('pageshow', measure)
    }
  }, [bodyRef, chapters, progress, wave])

  const navigate = useCallback((event: MouseEvent<HTMLElement> | undefined, chapter: number, subsection?: number) => {
    if (event && (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) return
    const targetId = subsection === undefined ? chapters[chapter].id : chapters[chapter].subsections[subsection].id
    const target = document.getElementById(targetId)
    if (!target) return

    event?.preventDefault()
    if (jump.current?.target === target) return

    const viewportHeight = window.innerHeight
    const maxScrollTop = Math.max(0, document.documentElement.scrollHeight - viewportHeight)
    const top = Math.min(maxScrollTop, Math.max(0, pageTop(target) - anchorOffset(target)))
    const destination = { chapter, target }
    jump.current = destination
    const settle = (completed: boolean) => {
      if (jump.current !== destination) return
      jump.current = null
      if (completed && event) target.focus({ preventScroll: true })
      readScroll.current?.()
    }

    if (Math.abs(top - window.scrollY) > 2 * viewportHeight) {
      cancelSectionScroll()
      window.scrollTo({ top, behavior: 'instant' })
      settle(true)
      return
    }

    scrollToSection(top, 'smooth', {
      keepScrolling: input => {
        if (!(input.target instanceof Element)) return false
        const entry = input.target.closest('.detail-nav a[href^="#"], .detail-nav__chapter')
        const switcher = input.target.closest('.detail-nav__switcher')
        if (input.type === 'pointerdown') return !!(entry || switcher)
        if (input instanceof KeyboardEvent) {
          if (entry && (input.key === 'Enter' || input.key === ' ' && entry instanceof HTMLButtonElement)) return true
          return !!switcher && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(input.key)
        }
        return false
      },
      onSettle: settle,
    })
  }, [chapters])

  const getKeyboardChapter = () => jump.current?.chapter ?? readingChapter.current

  return { ...position, wave, progress, navigate, getKeyboardChapter }
}
