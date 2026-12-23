import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { useMotionValue } from 'motion/react'
import type { LongImageTarget } from '../data/project-details/longImageAnchors'
import type { ProjectChapter } from '../data/project-details/types'
import { cancelSectionScroll, scrollToSection } from './scrollToSection'

interface ReadingPosition {
  chapter: number
  subsection: number
  anchor: number | null
  inBody: boolean
}

interface ChapterOffset {
  index: number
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
  const drift = (distance: number, span: number) => Math.max(0, 1 - distance / Math.max(1, Math.min(180, span / 2))) / 2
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

interface AnchorOffset {
  index: number
  subIndex: number
  top: number
}

interface AnchorGeometry {
  offsets: AnchorOffset[]
  tops: number[]
}

const noAnchors: readonly LongImageTarget[] = []

export function useProjectChapters(chapters: ProjectChapter[], bodyRef: RefObject<HTMLElement | null>, anchors = noAnchors) {
  const [position, setPosition] = useState<ReadingPosition>({ chapter: 0, subsection: 0, anchor: null, inBody: false })
  const wave = useMotionValue(0)
  const progress = useMotionValue(0)
  const jump = useRef<{ chapter: number; anchor: number | null; target: HTMLElement } | null>(null)
  const readingChapter = useRef(0)
  const readingAnchor = useRef<number | null>(null)
  const readScroll = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const directIndex = anchors.findIndex(anchor => anchor.id === window.location.hash.slice(1))
    if (directIndex !== -1) readingAnchor.current = directIndex

    let offsets: ChapterOffset[] = []
    let anchorsByChapter = new Map<string, AnchorGeometry>()
    let bodyEnd = 0
    let margin = 0
    let frame = 0

    function readAnchor(chapterId: string, readingLine: number) {
      const geometry = anchorsByChapter.get(chapterId)
      if (!geometry?.offsets.length) return null
      const { offsets: choices, tops } = geometry
      // At the document end, an anchor may be visible but cannot reach the sticky reading line.
      const screenBottom = window.scrollY + window.innerHeight
      const atBottom = window.scrollY > 0 && screenBottom >= document.documentElement.scrollHeight - 1
      const line = atBottom ? Math.max(readingLine, Math.min(screenBottom - 1, choices[choices.length - 1].top)) : readingLine
      const physicalIndex = currentIndex(tops.findIndex(top => line < top), tops.length)
      const current = choices[physicalIndex]
      const previous = choices.find(item => item.index === (jump.current?.anchor ?? readingAnchor.current))
      const active = previous?.top === current.top ? previous : current

      // Use the same wave as native Flex subsections, then map physical neighbors to directory slots.
      const shift = active === current && line >= tops[0] ? wavePosition(tops, physicalIndex, line) - physicalIndex : 0
      const neighbor = choices[physicalIndex + Math.sign(shift)] ?? current
      return {
        anchor: active.index,
        subsection: active.subIndex,
        wave: active.subIndex + Math.abs(shift) * (neighbor.subIndex - active.subIndex),
      }
    }

    function update() {
      frame = 0
      const readingLine = window.scrollY + margin + 2
      const index = currentIndex(offsets.findIndex(offset => readingLine < offset.top), offsets.length)
      const offset = offsets[index]
      if (!offset) return
      const chapter = offset.index
      const anchorState = readAnchor(chapters[chapter].id, readingLine)
      const anchor = anchorState?.anchor ?? null
      const subsection = anchorState?.subsection
        ?? currentIndex(offset.subsectionTops.findIndex(top => readingLine < top), offset.subsectionTops.length)
      const inBody = readingLine >= offsets[0].top && readingLine < bodyEnd
      readingChapter.current = chapter
      readingAnchor.current = anchor
      progress.set(trackProgress(offsets, index, bodyEnd, margin + 2, readingLine))
      wave.set(anchorState?.wave ?? (!offset.subsectionTops.length || readingLine < offset.subsectionTops[0]
        ? subsection
        : wavePosition(offset.subsectionTops, subsection, readingLine)))
      setPosition(previous => previous.chapter === chapter && previous.subsection === subsection
        && previous.anchor === anchor && previous.inBody === inBody
        ? previous : { chapter, subsection, anchor, inBody })
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function measure() {
      offsets = chapters.flatMap((chapter, index) => {
        const heading = document.getElementById(chapter.id)
        if (!heading) return []
        const top = pageTop(heading)
        return [{
          index,
          top,
          subsectionTops: chapter.subsections.map((item, subIndex) => {
            const node = document.getElementById(item.id)
            return subIndex === 0 || !node ? top : pageTop(node)
          }),
        }]
      })
      anchorsByChapter = new Map()
      const childIndexes = new Map<string, number>()
      anchors.forEach((anchor, index) => {
        const subIndex = childIndexes.get(anchor.chapterId) ?? 0
        childIndexes.set(anchor.chapterId, subIndex + 1)
        const node = document.getElementById(anchor.id)
        if (!node || !body!.contains(node)) return
        const geometry = anchorsByChapter.get(anchor.chapterId) ?? { offsets: [], tops: [] }
        geometry.offsets.push({ index, subIndex, top: pageTop(node) })
        anchorsByChapter.set(anchor.chapterId, geometry)
      })
      for (const geometry of anchorsByChapter.values()) {
        geometry.offsets.sort((a, b) => a.top - b.top || a.index - b.index)
        geometry.tops = geometry.offsets.map(item => item.top)
      }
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
  }, [anchors, bodyRef, chapters, progress, wave])

  const navigateTo = useCallback((event: MouseEvent<HTMLElement> | undefined, chapter: number, targetId: string | undefined, anchor: number | null) => {
    if (event && (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) return
    const target = targetId ? document.getElementById(targetId) : null
    if (!target) return

    event?.preventDefault()
    if (jump.current?.target === target) return

    const targetTop = () => {
      const maxScrollTop = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      return Math.min(maxScrollTop, Math.max(0, pageTop(target) - anchorOffset(target)))
    }
    const top = targetTop()
    const destination = { chapter, target, anchor }
    jump.current = destination
    const settle = (completed: boolean) => {
      if (jump.current !== destination) return
      jump.current = null
      if (completed && anchor !== null) {
        readingAnchor.current = anchor
        const adjusted = targetTop()
        if (Math.abs(adjusted - top) > 1) window.scrollTo({ top: adjusted, behavior: 'instant' })
      }
      if (completed && event) target.focus({ preventScroll: true })
      readScroll.current?.()
    }

    if (anchor === null && Math.abs(top - window.scrollY) > 2 * window.innerHeight) {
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
  }, [])

  const navigate = useCallback((event: MouseEvent<HTMLElement> | undefined, chapter: number, subsection?: number) => {
    const targetId = subsection === undefined ? chapters[chapter]?.id : chapters[chapter]?.subsections[subsection]?.id
    navigateTo(event, chapter, targetId, null)
  }, [chapters, navigateTo])

  const navigateAnchor = useCallback((event: MouseEvent<HTMLElement>, anchorIndex: number) => {
    const target = anchors[anchorIndex]
    if (!target) return
    const chapter = chapters.findIndex(item => item.id === target.chapterId)
    if (chapter !== -1) navigateTo(event, chapter, target.id, anchorIndex)
  }, [anchors, chapters, navigateTo])

  const getKeyboardChapter = () => jump.current?.chapter ?? readingChapter.current
  return { ...position, wave, progress, navigate, navigateAnchor, getKeyboardChapter }
}
