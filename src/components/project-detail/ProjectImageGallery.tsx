import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type ReactNode,
} from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { chapterNumber } from '../../data/project-details/types'
import { ContentReveal } from '../../motion/ContentReveal'
import { cancelSectionScroll } from '../../motion/scrollToSection'
import { AnimatedArrow } from '../ui/AnimatedArrow'
import { ProjectZoomIcon } from './ProjectZoomIcon'
import '../../styles/project-gallery.css'

export interface GalleryImage {
  id: string
  src: string
  alt: string
  width: number
  height: number
  previewSrc?: string
  srcSet?: string
  sizes?: string
}

interface GallerySession {
  index: number
  trigger: HTMLButtonElement
  scrollX: number
  scrollY: number
}

interface GalleryContextValue {
  entries: Map<string, { image: GalleryImage; index: number }>
  total: number
  openPreview: (index: number, trigger: HTMLButtonElement) => void
}

const GalleryContext = createContext<GalleryContextValue | null>(null)
const previewEase = [0.16, 1, 0.3, 1] as const
const zoomDuration = 0.42
const shadeDuration = 0.32

function imageNumber(index: number, total: number) {
  return chapterNumber(index) + ' / ' + chapterNumber(total - 1)
}

export function ProjectImageGallery({ images, children }: { images: readonly GalleryImage[]; children: ReactNode }) {
  const [session, setSession] = useState<GallerySession | null>(null)
  const openPreview = useCallback((index: number, trigger: HTMLButtonElement) => {
    cancelSectionScroll()
    setSession({ index, trigger, scrollX: window.scrollX, scrollY: window.scrollY })
  }, [])
  const closePreview = useCallback(() => setSession(null), [])
  const context = useMemo(() => ({
    entries: new Map(images.map((image, index) => [image.id, { image, index }])),
    total: images.length,
    openPreview,
  }), [images, openPreview])

  return (
    <GalleryContext.Provider value={context}>
      {children}
      {session && <GalleryPreview session={session} images={images} onClosed={closePreview} />}
    </GalleryContext.Provider>
  )
}

interface ProjectGalleryFigureProps {
  imageId: string
  className?: string
  frameClassName?: string
  coverSlug?: string
  eager?: boolean
  children?: ReactNode
}

export function ProjectGalleryFigure({
  imageId, className, frameClassName, coverSlug, eager = false, children,
}: ProjectGalleryFigureProps) {
  const gallery = useContext(GalleryContext)
  const trigger = useRef<HTMLButtonElement>(null)
  const entry = gallery?.entries.get(imageId)
  if (!gallery || !entry) return null
  const { image, index } = entry

  return (
    <figure className={['project-gallery__figure', className].filter(Boolean).join(' ')}>
      <figcaption className="project-gallery__number">{imageNumber(index, gallery.total)}</figcaption>
      <div
        className={['project-gallery__frame', frameClassName].filter(Boolean).join(' ')}
        data-project-cover={coverSlug}
        onClick={() => {
          if (trigger.current) gallery.openPreview(index, trigger.current)
        }}
      >
        {children ?? (
          <ContentReveal as="img"
            className="project-gallery__image"
            disabled={!!coverSlug}
            distance={0}
            src={image.src}
            srcSet={image.srcSet}
            sizes={image.sizes}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            decoding="async"
          />
        )}
        <button
          ref={trigger}
          className="project-gallery__zoom"
          type="button"
          aria-label={`放大查看 ${image.alt}`}
          aria-haspopup="dialog"
        >
          <ProjectZoomIcon mode="expand" />
        </button>
      </div>
    </figure>
  )
}

function lockPageScroll() {
  const root = document.documentElement
  const { style } = root
  const previous = {
    overflowX: style.overflowX,
    overflowY: style.overflowY,
    overscrollBehaviorX: style.overscrollBehaviorX,
    overscrollBehaviorY: style.overscrollBehaviorY,
    scrollbarGutter: style.scrollbarGutter,
  }
  if (window.innerWidth > root.clientWidth
    && !getComputedStyle(root).getPropertyValue('scrollbar-gutter').includes('stable')) {
    style.scrollbarGutter = 'stable'
  }
  style.overflow = 'hidden'
  style.overscrollBehavior = 'none'
  return () => Object.assign(style, previous)
}

function decodeImage(src: string, onReady: (decoded: boolean) => void) {
  const image = new Image()
  image.src = src
  let cancelled = false
  void image.decode().then(
    () => { if (!cancelled) onReady(true) },
    () => { if (!cancelled) onReady(false) },
  )
  return () => {
    cancelled = true
    image.removeAttribute('src')
  }
}

function PreviewBitmap({ image, animate }: { image: GalleryImage; animate: boolean }) {
  const [source, setSource] = useState(image.src)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!image.previewSrc || image.previewSrc === image.src) return
    const original = image.previewSrc
    return decodeImage(original, decoded => {
      if (decoded) {
        setSource(original)
        setFailed(false)
      }
    })
  }, [image.previewSrc, image.src])

  if (failed) {
    return (
      <p className="project-gallery__image-error" role="img" aria-label={`图片加载失败 · ${image.alt}`}>
        图片加载失败
      </p>
    )
  }

  return (
    <motion.img
      className="project-gallery__preview-image"
      src={source}
      alt={image.alt}
      width={image.width}
      height={image.height}
      initial={animate ? { opacity: 0.6, scale: 0.985 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: animate ? zoomDuration : 0, ease: previewEase }}
      onError={() => source === image.src ? setFailed(true) : setSource(image.src)}
    />
  )
}

function GalleryPreview({
  session, images, onClosed,
}: { session: GallerySession; images: readonly GalleryImage[]; onClosed: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const unlock = useRef<ReturnType<typeof lockPageScroll> | null>(null)
  const completed = useRef(false)
  const reduceMotion = useReducedMotion()
  const [requested, setRequested] = useState(session.index)
  const [presented, setPresented] = useState({ index: session.index, hasFlipped: false })
  const [closing, setClosing] = useState(false)
  const image = images[presented.index]
  const count = images.length

  useLayoutEffect(() => {
    const node = dialog.current
    if (!node) return
    const restoreScrollStyles = lockPageScroll()
    unlock.current = restoreScrollStyles
    node.showModal()
    closeButton.current?.focus({ preventScroll: true })
    return () => {
      if (node.open) node.close()
      // A route change owns the destination scroll position.
      unlock.current?.()
      unlock.current = null
    }
  }, [])

  const finishClosing = useCallback(() => {
    if (completed.current) return
    completed.current = true
    dialog.current?.close()
    unlock.current?.()
    unlock.current = null
    window.scrollTo({ left: session.scrollX, top: session.scrollY, behavior: 'instant' })
    session.trigger.focus({ preventScroll: true })
    onClosed()
  }, [onClosed, session])

  function close() {
    if (reduceMotion) finishClosing()
    else setClosing(true)
  }

  useEffect(() => {
    if (!closing) return
    // Animation completion can be delayed if the tab becomes hidden.
    const fallback = window.setTimeout(finishClosing, zoomDuration * 1000 + 100)
    return () => window.clearTimeout(fallback)
  }, [closing, finishClosing])

  useEffect(() => {
    const next = images[requested]
    if (closing || !next || requested === presented.index) return
    return decodeImage(next.src, () => setPresented({ index: requested, hasFlipped: true }))
  }, [closing, images, presented.index, requested])

  function pageBy(direction: -1 | 1) {
    if (!closing) setRequested(index => Math.min(count - 1, Math.max(0, index + direction)))
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      pageBy(event.key === 'ArrowLeft' ? -1 : 1)
    }
    if (event.key !== 'Tab') return
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([aria-disabled="true"])'))
    const target = controls[event.shiftKey ? 0 : controls.length - 1]
    if (document.activeElement === target || !controls.includes(document.activeElement as HTMLButtonElement)) {
      event.preventDefault()
      controls[event.shiftKey ? controls.length - 1 : 0]?.focus()
    }
  }

  if (!image) return null
  const size = {
    '--project-gallery-image-width': `${image.width}px`,
    '--project-gallery-image-ratio': image.width / image.height,
  } as CSSProperties

  return (
    <dialog
      ref={dialog}
      className="project-gallery__dialog"
      aria-label="展板高清放大预览"
      data-paged={count > 1}
      onKeyDown={onKeyDown}
      onCancel={event => {
        event.preventDefault()
        close()
      }}
      onClick={event => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <motion.div
        className="project-gallery__shade"
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={{ duration: reduceMotion ? 0 : shadeDuration, ease: previewEase }}
      />
      <div className="project-gallery__preview" style={size}>
        <p className="project-gallery__preview-number project-gallery__number" aria-live="polite">
          {imageNumber(presented.index, count)}
        </p>
        <motion.div
          className="project-gallery__bitmap"
          initial={reduceMotion ? false : 'closed'}
          animate={closing ? 'closed' : 'open'}
          variants={{ closed: { opacity: 0.25, scale: 0.92 }, open: { opacity: 1, scale: 1 } }}
          transition={{ duration: reduceMotion ? 0 : zoomDuration, ease: previewEase }}
          onAnimationComplete={target => {
            if (closing && target === 'closed') finishClosing()
          }}
        >
          <PreviewBitmap key={image.id} image={image} animate={!reduceMotion && presented.hasFlipped} />
        </motion.div>
        <button ref={closeButton} className="project-gallery__zoom" type="button" aria-label="缩小预览" onClick={close}>
          <ProjectZoomIcon mode="shrink" />
        </button>
      </div>
      {count > 1 && (
        <>
          <PageButton previous unavailable={requested === 0} onClick={() => pageBy(-1)} />
          <PageButton unavailable={requested === count - 1} onClick={() => pageBy(1)} />
        </>
      )}
    </dialog>
  )
}

function PageButton({ previous = false, unavailable, onClick }: {
  previous?: boolean
  unavailable: boolean
  onClick: () => void
}) {
  const side = previous ? 'prev' : 'next'
  return (
    <button
      type="button"
      className={`project-gallery__page-button project-gallery__${side}${unavailable ? '' : ' ui-button-trigger'}`}
      aria-label={previous ? '查看上一张' : '查看下一张'}
      aria-disabled={unavailable || undefined}
      tabIndex={unavailable ? -1 : undefined}
      onClick={unavailable ? undefined : onClick}
    >
      <AnimatedArrow direction={previous ? 'left' : 'right'} size={20} />
    </button>
  )
}
