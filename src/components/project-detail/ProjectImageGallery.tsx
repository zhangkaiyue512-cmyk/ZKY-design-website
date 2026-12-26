import { openGalleryDialog, closeGalleryDialog, hasNativeGalleryDialog } from './galleryDialog'
import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
  type ComponentType, type CSSProperties, type KeyboardEvent, type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'motion/react'
import type { LongImageTarget } from '../../data/project-details/longImageAnchors'
import { chapterNumber, type ProjectImage } from '../../data/project-details/types'
import { ContentReveal } from '../../motion/ContentReveal'
import { cancelSectionScroll } from '../../motion/scrollToSection'
import { AnimatedArrow } from '../ui/AnimatedArrow'
import { MobileImageViewer } from './MobileImageViewer'
import { previewSwipeDirection, type SwipeOrigin } from './previewSwipe'
import { ProjectZoomIcon } from './ProjectZoomIcon'
import { GalleryArtworkLoading } from './GalleryArtworkLoading'
import { missingNativeImageLazy, useNearArtwork } from './useNearArtwork'
import '../../styles/project-gallery.css'

export interface GalleryImage {
  sourceNode?: string
  assetId?: string
  interactive?: ProjectImage['interactive']
  id: string
  src: string
  alt: string
  width: number
  height: number
  srcSet?: string
  sizes?: string
  reserveInlineAspectRatio?: boolean
  browseSrc?: string
  previewSrc?: string
  /** Start a turn immediately when this board has a lightweight display source. */
  immediatePreviewTurn?: boolean
  initialPreviewSrc?: string
  LongPreview?: ComponentType<{ image: GalleryImage; zoom: number }>
  pageLabel?: string
  landscapeReplayGutter?: boolean
  longImageTargets?: readonly LongImageTarget[]
}

interface GallerySession {
  index: number
  trigger: HTMLButtonElement
  scrollX: number
  scrollY: number
  layoutAnchor?: {
    element: HTMLElement
    viewportWidth: number
    viewportHeight: number
    frameFraction: number
    viewportFraction: number
  }
  imageOffset: number
  openLiveSection?: boolean
}

interface GalleryContextValue {
  deferFlexArtwork?: boolean
  previewOpen?: boolean
  entries: Map<string, { image: GalleryImage; index: number }>
  total: number
  openPreview: (index: number, trigger: HTMLButtonElement, openLiveSection?: boolean) => void
}

const GalleryContext = createContext<GalleryContextValue | null>(null)
const GalleryControlsContext = createContext<HTMLElement | null>(null)

/** The gallery preview explicitly provides a dock; page overview does not. */
export function useGalleryPreviewControlsDock() {
  return useContext(GalleryControlsContext)
}

/** Move real demo controls outside the zoomed artwork, only when a gallery provides a dock. */
export function GalleryPreviewControls({ children }: { children: ReactNode }) {
  const dock = useGalleryPreviewControlsDock()
  return dock ? createPortal(children, dock) : children
}
const previewEase = [0.16, 1, 0.3, 1] as const
const zoomDuration = 0.42
const flipOut = { duration: 150, easing: 'cubic-bezier(.48, .03, .84, .44)', fill: 'forwards' } as const
const flipIn = { duration: 240, easing: 'cubic-bezier(.16, 1, .3, 1)' } as const
const shadeDuration = 0.32
const minLongZoom = 25
const maxLongZoom = 100
const longZoomStep = 10
export const mobilePreviewQuery = '(max-width: 767px), (hover: none) and (pointer: coarse) and (orientation: landscape) and (max-height: 500px)'
const isMobilePreview = () => window.matchMedia(mobilePreviewQuery).matches
function subscribeToMobilePreview(update: () => void) {
  const query = window.matchMedia(mobilePreviewQuery)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}


function GalleryControlsDock({ setDock, reserveDispatch, children }: {
  setDock?: (node: HTMLDivElement | null) => void
  reserveDispatch?: boolean
  children?: ReactNode
}) {
  return <div className="project-gallery__preview-dock" data-reserve-dispatch-dock={reserveDispatch || undefined} ref={setDock}>{children}</div>
}

function imageNumber(index: number, total: number, pageLabel?: string) {
  return pageLabel ?? (chapterNumber(index) + ' / ' + chapterNumber(total - 1))
}

export function ProjectImageGallery({ images, children, deferFlexArtwork }: { images: readonly GalleryImage[]; children: ReactNode; deferFlexArtwork?: boolean }) {
  const [session, setSession] = useState<GallerySession | null>(null)
  const openPreview = useCallback((index: number, trigger: HTMLButtonElement, openLiveSection?: boolean) => {
    cancelSectionScroll()
    const host = trigger.closest<HTMLElement>('.project-gallery__frame')
    const frame = host?.getBoundingClientRect()
    const at = Number(host?.dataset.inlineInsertAt ?? 0)
    const end = Number(host?.dataset.inlineInsertEnd ?? at)
    const added = Number(host?.dataset.inlineInsertHeight ?? 0)
    const originalSpan = 1 - end + at
    const originalScale = originalSpan > 0 ? (1 - added) / originalSpan : 0
    const renderedOffset = frame && frame.height > 0 ? Math.max(0, -frame.top / frame.height) : 0
    const delta = renderedOffset - at * originalScale
    const imageOffset = originalSpan <= 0 ? at : Math.min(1, delta <= 0
      ? renderedOffset / originalScale
      : delta < added ? at : end + (delta - added) / originalScale)
    // If the viewport rotates while the gallery is open, pixel scroll offsets
    // no longer identify the same artwork. Keep the reading point on the board.
    const clampFraction = (value: number) => Math.max(0, Math.min(1, value))
    const frameFraction = frame && frame.height > 0
      ? clampFraction((window.innerHeight / 2 - frame.top) / frame.height) : 0
    const layoutAnchor = host && frame && frame.height > 0 && frame.bottom > 0 && frame.top < window.innerHeight
      ? {
          element: host,
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          frameFraction,
          viewportFraction: clampFraction((frame.top + frameFraction * frame.height) / window.innerHeight),
        }
      : undefined
    setSession({ index, trigger, scrollX: window.scrollX, scrollY: window.scrollY, layoutAnchor, imageOffset, openLiveSection })
  }, [])
  const closePreview = useCallback(() => setSession(null), [])
  const context = useMemo(() => ({
    deferFlexArtwork,
    previewOpen: Boolean(session),
    entries: new Map(images.map((image, index) => [image.id, { image, index }])),
    total: images.length,
    openPreview,
  }), [deferFlexArtwork, images, openPreview, session])

  return (
    <GalleryContext.Provider value={context}>
      {children}
      {session && (hasNativeGalleryDialog
        ? <GalleryPreview session={session} images={images} onClosed={closePreview} />
        : createPortal(<GalleryPreview session={session} images={images} onClosed={closePreview} />, document.body))}
    </GalleryContext.Provider>
  )
}

/** Allow a custom artwork button to use the same preview and focus restoration. */
export function useProjectGalleryTrigger(imageId: string) {
  const gallery = useContext(GalleryContext)
  return (trigger: HTMLButtonElement) => {
    const entry = gallery?.entries.get(imageId)
    if (entry) gallery?.openPreview(entry.index, trigger)
  }
}

interface ProjectGalleryFigureProps {
  imageId: string
  className?: string
  frameClassName?: string
  coverSlug?: string
  eager?: boolean
  preloadNearViewport?: boolean
  showPageNumber?: boolean
  useStandardCaption?: boolean
  inlineInsert?: { at: number; end: number; height: number }
  children?: ReactNode
  renderArtwork?: (chrome: { pageNumber: string; zoom: ReactNode }) => ReactNode
}

export function GalleryCloseGlyph() {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
}

export function ProjectGalleryFigure({
  imageId, className, frameClassName, coverSlug, eager = false, preloadNearViewport = false, showPageNumber = true, useStandardCaption = false, inlineInsert, children, renderArtwork,
}: ProjectGalleryFigureProps) {
  const gallery = useContext(GalleryContext)
  const trigger = useRef<HTMLButtonElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  // Safari before native lazy images otherwise requests every static board on entry.
  // Flex’s authored child scenes contain many eager image layers that bypass the
  // static image fallback. Preserve their frame but don't mount distant media on old Safari.
  const deferFlexScene = !eager && Boolean(gallery?.deferFlexArtwork) && missingNativeImageLazy() && Boolean(children) && !renderArtwork
  const entry = gallery?.entries.get(imageId)
  const browseSrc = entry?.image.browseSrc
  const originalSrc = entry?.image.src
  const [loadedStatic, setLoadedStatic] = useState<string>()
  const [failedStatic, setFailedStatic] = useState<string>()
  const [inlineBrowseReady, setInlineBrowseReady] = useState<string>()
  const [inlineOriginalReady, setInlineOriginalReady] = useState<string>()
  const useInlineBrowse = Boolean(browseSrc && inlineOriginalReady !== browseSrc)

  // Only a genuinely visible Flourish board may upgrade to the original.
  // Leaving it, or opening the gallery, cancels the background upgrade.
  useEffect(() => {
    const host = frame.current
    if (!host || !browseSrc || !originalSrc || inlineBrowseReady !== browseSrc
      || !useInlineBrowse || gallery?.previewOpen || typeof IntersectionObserver === 'undefined') return
    let timer = 0
    let stop: (() => void) | undefined
    const cancel = () => {
      window.clearTimeout(timer)
      stop?.()
      stop = undefined
    }
    const view = new IntersectionObserver(([visible]) => {
      cancel()
      if (!visible?.isIntersecting || !visible.intersectionRatio) return
      // Give the visible compact image time to paint before requesting the heavy one.
      timer = window.setTimeout(() => {
        stop = decodeImage(originalSrc, loaded => {
          if (loaded) setInlineOriginalReady(browseSrc)
        })
      }, 500)
    })
    view.observe(host)
    return () => { view.disconnect(); cancel() }
  }, [browseSrc, gallery?.previewOpen, inlineBrowseReady, originalSrc, useInlineBrowse])

  const shouldDefer = !eager && (preloadNearViewport || deferFlexScene || Boolean(browseSrc) || missingNativeImageLazy() && !renderArtwork && !children)
  const loadArtwork = useNearArtwork(frame, shouldDefer, Boolean(gallery?.previewOpen && (deferFlexScene || browseSrc)))
  if (!gallery || !entry) return null
  const { image, index } = entry
  // The lightbox uses original image coordinates; inline anchors account for a video slot.
  const anchorTop = (ratio: number) => {
    if (!inlineInsert) return ratio
    const { at, end, height } = inlineInsert
    const originalSpan = 1 - end + at
    if (originalSpan <= 0) return 0
    const originalScale = (1 - height) / originalSpan
    if (ratio < at) return ratio * originalScale
    if (ratio < end) return at * originalScale
    return (ratio - end + at) * originalScale + height
  }

  const pageNumber = imageNumber(index, gallery.total, image.pageLabel)
  const zoom = (
    <button
      ref={trigger}
      className="project-gallery__zoom"
      type="button"
      aria-label={`放大查看 ${image.alt}`}
      aria-haspopup="dialog"
      data-gallery-open-live={renderArtwork && image.LongPreview ? '' : undefined}
    >
      <ProjectZoomIcon mode="expand" />
    </button>
  )

  // Older iPad Safari selects the 2560 candidate even for an 816px inline board.
  // Keep full-resolution gallery sources intact and limit only the inline raster.
  const compactStatic = gallery.deferFlexArtwork && !coverSlug && !eager && !children && !renderArtwork
    && !!image.srcSet && missingNativeImageLazy() && window.matchMedia('(max-width: 1199px)').matches
  const artwork = loadArtwork && !renderArtwork && !children ? (
    <ContentReveal as="img"
      className="project-gallery__image"
      disabled={!!coverSlug}
      distance={0}
      sizes={compactStatic ? undefined : image.sizes}
      srcSet={compactStatic ? undefined : image.srcSet}
      src={!compactStatic && image.srcSet && gallery.deferFlexArtwork ? undefined : image.src}
      style={image.srcSet || image.reserveInlineAspectRatio ? { aspectRatio: image.width + ' / ' + image.height } : undefined}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={eager || preloadNearViewport || browseSrc ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      onLoad={compactStatic ? () => setLoadedStatic(image.src) : browseSrc ? event => {
        if (event.currentTarget.currentSrc === new URL(browseSrc, document.baseURI).href) setInlineBrowseReady(browseSrc)
      } : undefined}
      onError={compactStatic ? () => setFailedStatic(image.src) : useInlineBrowse && browseSrc ? event => {
        if (event.currentTarget.currentSrc === new URL(browseSrc, document.baseURI).href) setInlineOriginalReady(browseSrc)
      } : undefined}
    />
  ) : !renderArtwork && !children ? (
    <span aria-hidden="true" style={{ display: "block", width: "100%", aspectRatio: image.width + " / " + image.height }} />
  ) : null

  return (
    <figure className={['project-gallery__figure', className].filter(Boolean).join(' ')}>
      <figcaption className={(renderArtwork && !useStandardCaption) || !showPageNumber ? 'project-gallery__caption-hidden' : 'project-gallery__number'}>{pageNumber}</figcaption>
      <div
        ref={frame}
        className={['project-gallery__frame', frameClassName].filter(Boolean).join(' ')}
        data-project-cover={coverSlug}
        data-inline-insert-at={inlineInsert?.at}
        data-inline-insert-end={inlineInsert?.end}
        data-inline-insert-height={inlineInsert?.height}
        onClick={event => {
          if (event.defaultPrevented || !(event.target instanceof Element) || !trigger.current) return
          const target = event.target
          const live = target.closest('[data-gallery-open-live]')
          const action = target.closest('a, button, input, select, textarea, summary, [contenteditable="true"], [role="button"], [role="switch"], [role="slider"], [role="tab"], video[controls], audio[controls], [data-gallery-no-zoom]')
          if (action && action !== trigger.current && action !== live) return
          gallery.openPreview(index, live instanceof HTMLButtonElement ? live : trigger.current, !!live)
        }}
      >
        {deferFlexScene && !loadArtwork ? (
          <div className="project-gallery__image" aria-hidden="true" style={{ aspectRatio: image.width + " / " + image.height }} />
        ) : renderArtwork ? renderArtwork({ pageNumber, zoom }) : children ?? (browseSrc ? (
          <picture style={{ display: 'block', aspectRatio: image.width + ' / ' + image.height }}>
            <source media="(max-width: 767px), (hover: none) and (pointer: coarse)" srcSet={loadArtwork && useInlineBrowse ? browseSrc : undefined} />
            {artwork}
          </picture>
        ) : artwork)}
        {compactStatic && loadArtwork && image.src !== loadedStatic && (
          <GalleryArtworkLoading failed={image.src === failedStatic} />
        )}
        {image.longImageTargets?.map(target => (
          <span
            key={target.id}
            id={target.id}
            className="project-gallery__image-anchor"
            style={{ top: `${100 * anchorTop(target.ratio)}%` }}
            data-chapter-anchor
            role="group"
            aria-label={target.label}
            tabIndex={-1}
          />
        ))}
        {!renderArtwork && zoom}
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

function PreviewBitmap({ image, animate, zoom }: { image: GalleryImage; animate: boolean; zoom?: number }) {
  const [source, setSource] = useState(image.initialPreviewSrc ?? image.browseSrc ?? image.src)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const upgradeComplete = useRef(false)
  const original = image.browseSrc ? image.src : image.previewSrc
  const paintBeforeOriginal = Boolean(image.browseSrc || image.assetId?.startsWith('authing-website-board-'))
  const canLoadOriginal = !paintBeforeOriginal || loaded || failed

  useEffect(() => {
    if (!original || original === (image.browseSrc ?? image.src) || original === source || !canLoadOriginal || upgradeComplete.current) return
    let cancelDecode: (() => void) | undefined
    const upgrade = () => {
      cancelDecode = decodeImage(original, decoded => {
        upgradeComplete.current = true
        if (decoded) {
          setSource(original)
          setFailed(false)
        }
      })
    }
    // Paint the browsing version before fetching the original, then upgrade
    // without moving the long-image viewport or anchors.
    let frame = 0
    if (paintBeforeOriginal && !failed) {
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(upgrade) })
    } else upgrade()
    return () => { cancelAnimationFrame(frame); cancelDecode?.() }
  }, [canLoadOriginal, failed, image.browseSrc, image.src, original, paintBeforeOriginal, source])

  if (failed) {
    return (
      <p className="project-gallery__image-error" role="img" aria-label={`图片加载失败 · ${image.alt}`}>
        图片加载失败
      </p>
    )
  }

  return (
    <>
    {!loaded && <GalleryArtworkLoading />}
    <motion.img
      className="project-gallery__preview-image"
      style={zoom === undefined && !image.browseSrc ? undefined : {
        ...(zoom === undefined ? {} : { width: `${zoom}%` }),
        ...(image.browseSrc ? { aspectRatio: `${image.width} / ${image.height}` } : {}),
      }}
      src={source}
      alt={image.alt}
      width={image.width}
      height={image.height}
      initial={animate ? { opacity: 0.6, scale: 0.985 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: animate ? zoomDuration : 0, ease: previewEase }}
      onLoad={() => setLoaded(true)}
      onError={() => source === image.src ? setFailed(true) : setSource(image.src)}
    />
    </>
  )
}

function GalleryPreview({
  session, images, onClosed,
}: { session: GallerySession; images: readonly GalleryImage[]; onClosed: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const [controlsDock, setControlsDock] = useState<HTMLDivElement | null>(null)
  const bitmap = useRef<HTMLDivElement>(null)
  const pageTurn = useRef<Animation | null>(null)
  const swipeNeighbor = useRef<HTMLImageElement>(null)
  const neighborDirection = useRef<-1 | 1 | null>(null)
  const neighborTurn = useRef<Animation | null>(null)
  const enteringFrom = useRef<-1 | 1 | null>(null)
  const landingNeighbor = useRef(false)
  const imageViewerOpen = useRef(false)
  const zoomAnchor = useRef<number | null>(null)
  const unlock = useRef<ReturnType<typeof lockPageScroll> | null>(null)
  const completed = useRef(false)
  const reduceMotion = useReducedMotion()
  const [requested, setRequested] = useState(session.index)
  const [presented, setPresented] = useState({ index: session.index, hasFlipped: false })
  const [longZoom, setLongZoom] = useState(maxLongZoom)
  const image = images[presented.index]
  const count = images.length
  const LivePreview = image?.LongPreview
  // Vertical body artwork needs a reading viewport even when it is not very
  // tall. Keep ordinary portrait covers and horizontal slides fit-to-screen.
  const isLongImage = !!image && image.height > image.width
    && (image.id !== 'cover' || image.height >= image.width * 1.7)
  const mobile = useSyncExternalStore(subscribeToMobilePreview, isMobilePreview, () => false)
  const [detailStart, setDetailStart] = useState<number | null>(null)
  useLayoutEffect(() => { imageViewerOpen.current = detailStart !== null }, [detailStart])
  const swipe = useRef<SwipeOrigin | null>(null)
  const ignoreTouchClick = useRef(false)
  const dragOffset = useRef(0)
  const dragReturn = useRef<Animation | null>(null)
  const dockTurn = useRef<Animation | null>(null)
  useLayoutEffect(() => {
    const host = dialog.current
    if (!mobile || !host) return
    const view = window.visualViewport
    let frame = 0
    const sync = () => {
      const height = view && Math.abs(view.scale - 1) < .01 ? view.height : window.innerHeight
      host.style.setProperty('--gallery-visual-height', `${Math.floor(height)}px`)
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('resize', schedule)
    view?.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', schedule)
      view?.removeEventListener('resize', schedule)
      host.style.removeProperty('--gallery-visual-height')
    }
  }, [mobile])
  const detailTrigger = useRef<HTMLButtonElement>(null)
  const canOpenImageViewer = mobile && isLongImage && !LivePreview
  function settleDrag() {
    const node = bitmap.current
    const distance = dragOffset.current
    dragOffset.current = 0
    if (!node || !distance) return
    dragReturn.current?.cancel()
    if (!reduceMotion) dragReturn.current = node.animate([
      { translate: `${distance}px` }, { translate: '0' },
    ], flipIn)
    node.style.removeProperty('translate')
    if (controlsDock) {
      dockTurn.current?.cancel()
      if (!reduceMotion && !isLongImage) dockTurn.current = controlsDock.animate([
        { translate: `${distance}px` }, { translate: '0' },
      ], flipIn)
      controlsDock.style.removeProperty('translate')
    }
    const neighbor = swipeNeighbor.current
    if (neighbor && neighborDirection.current !== null) {
      const start = neighbor.style.translate
      const end = neighborDirection.current * (node.clientWidth + 10)
      neighborTurn.current?.cancel()
      neighborTurn.current = neighbor.animate([{ translate: start }, { translate: `${end}px` }], flipIn)
      neighbor.style.translate = `${end}px`
    }
    neighborDirection.current = null
  }
  const showImageScale = !mobile && isLongImage && !LivePreview
  useEffect(() => {
    if (!canOpenImageViewer) setDetailStart(null)
  }, [canOpenImageViewer])

  function closeDetail() {
    setDetailStart(null)
    requestAnimationFrame(() => detailTrigger.current?.focus({ preventScroll: true }))
  }

  useLayoutEffect(() => {
    const node = dialog.current
    if (!node) return
    const restoreScrollStyles = lockPageScroll()
    unlock.current = restoreScrollStyles
    openGalleryDialog(node)
    const syncHeight = () => node.style.setProperty('--zky-gallery-height', `${window.visualViewport?.height ?? window.innerHeight}px`)
    const legacyHeight = !CSS.supports('height', '100dvh')
    if (legacyHeight) {
      syncHeight()
      window.addEventListener('resize', syncHeight)
      window.visualViewport?.addEventListener('resize', syncHeight)
    }
    closeButton.current?.focus({ preventScroll: true })
    return () => {
      if (node.hasAttribute('open')) closeGalleryDialog(node)
      if (legacyHeight) {
        window.removeEventListener('resize', syncHeight)
        window.visualViewport?.removeEventListener('resize', syncHeight)
      }
      // A route change owns the destination scroll position.
      unlock.current?.()
      unlock.current = null
    }
  }, [])

  useLayoutEffect(() => {
    const node = bitmap.current
    if (!node || !isLongImage) return
    const offset = presented.hasFlipped ? 0 : session.imageOffset
    const artwork = node.querySelector<HTMLElement>('[data-gallery-artwork]')
    const replacement = artwork?.querySelector<HTMLElement>('[data-gallery-replacement]')
    if (artwork && replacement) {
      if (!presented.hasFlipped && session.openLiveSection) {
        const before = replacement.dataset.authingMotion === 'framework' ? node.clientHeight * .62 : 0
        node.scrollTop = artwork.offsetTop + replacement.offsetTop - before
        return
      }
      const start = Number(artwork.dataset.insertStart)
      const end = Number(artwork.dataset.insertEnd)
      const originalHeight = (artwork.offsetHeight - replacement.offsetHeight) / Math.max(.0001, 1 - end + start)
      node.scrollTop = artwork.offsetTop + (offset < start ? originalHeight * offset
        : replacement.offsetTop + (offset < end ? 0 : replacement.offsetHeight + originalHeight * (offset - end)))
    } else {
      node.scrollTop = offset * node.scrollHeight
    }
  }, [isLongImage, presented, session.imageOffset, session.openLiveSection])

  const artworkRatio = image ? image.height / image.width : 1
  // Preserve the part of the long artwork at the viewport's vertical center.
  useLayoutEffect(() => {
    const anchor = zoomAnchor.current
    const node = bitmap.current
    const img = node?.querySelector<HTMLElement>('[data-gallery-artwork], .project-gallery__preview-image')
    if (anchor === null || !node || !img) return
    zoomAnchor.current = null
    const syncPosition = () => {
      const targetHeight = LivePreview ? img.offsetHeight : node.clientWidth * longZoom / maxLongZoom * artworkRatio
      node.scrollTop = img.offsetTop + anchor * targetHeight - node.clientHeight / 2
    }
    syncPosition()
    // WebKit can apply the new image geometry on its next paint.
    const frame = requestAnimationFrame(syncPosition)
    return () => cancelAnimationFrame(frame)
  }, [artworkRatio, longZoom, LivePreview])

  function changeLongZoom(value: number) {
    const next = Math.min(maxLongZoom, Math.max(minLongZoom, value))
    if (!showImageScale || completed.current || next === longZoom) return
    const node = bitmap.current
    const img = node?.querySelector<HTMLElement>('[data-gallery-artwork], .project-gallery__preview-image')
    if (!node || !img?.offsetHeight) return
    zoomAnchor.current = Math.max(0, Math.min(1,
      (node.scrollTop + node.clientHeight / 2 - img.offsetTop) / img.offsetHeight,
    ))
    setLongZoom(next)
  }

  const finishClosing = useCallback(() => {
    if (completed.current) return
    completed.current = true
    // Remove the artwork, controls and shade together before revealing the inline copy.
    if (dialog.current) dialog.current.style.visibility = 'hidden'
    closeGalleryDialog(dialog.current)
    unlock.current?.()
    unlock.current = null
    const anchor = session.layoutAnchor
    let top = session.scrollY
    if (anchor?.element.isConnected &&
        (anchor.viewportWidth !== window.innerWidth || anchor.viewportHeight !== window.innerHeight)) {
      const frame = anchor.element.getBoundingClientRect()
      if (frame.height > 0) {
        top = window.scrollY + frame.top + anchor.frameFraction * frame.height - anchor.viewportFraction * window.innerHeight
      }
    }
    window.scrollTo({ left: session.scrollX, top, behavior: 'instant' })
    session.trigger.focus({ preventScroll: true })
    onClosed()
  }, [onClosed, session])

  const close = finishClosing

  useEffect(() => {
    const shown = images[presented.index]
    const next = images[presented.index + 1]
    if (isLongImage) return
    if (!mobile) {
      // Inline Flex navigation is followed by a responsive static board. Warm only its small display source.
      if (shown?.interactive === 'flexgalaxy-navigation-motion' && next?.initialPreviewSrc) {
        return decodeImage(next.initialPreviewSrc, () => {})
      }
      return
    }
    const neighbors = [images[presented.index - 1], next]
    return (() => {
      const release = neighbors.flatMap(item => item && !item.LongPreview ? [decodeImage(item.src, () => {})] : [])
      return () => release.forEach(cancel => cancel())
    })()
  }, [images, isLongImage, mobile, presented.index])

  useEffect(() => {
    const next = images[requested]
    if (completed.current || !next || requested === presented.index) return
    const direction = requested > presented.index ? 1 : -1
    let outgoing: Animation | undefined
    const fastSource = direction === 1
      && images[presented.index]?.interactive === 'flexgalaxy-navigation-motion'
      ? next.initialPreviewSrc : undefined
    let turnStarted = false
    const startTurn = () => {
      if (turnStarted) return
      turnStarted = true
      const swap = () => {
        bitmap.current?.style.removeProperty('translate')
        if (!landingNeighbor.current && swipeNeighbor.current) swipeNeighbor.current.style.visibility = 'hidden'
        neighborDirection.current = null
        dragOffset.current = 0
        zoomAnchor.current = null
        setLongZoom(maxLongZoom)
        setDetailStart(start => start === null ? null : 0)
        enteringFrom.current = mobile && !reduceMotion && !landingNeighbor.current ? direction : null
        controlsDock?.style.removeProperty('translate')
        setPresented({ index: requested, hasFlipped: true })
      }
      const active = imageViewerOpen.current
        ? dialog.current?.querySelector<HTMLElement>('.project-gallery__viewer-viewport')
        : bitmap.current
      if (!mobile || reduceMotion || !active || !active.animate) {
        swap()
        return
      }
      const start = active === bitmap.current ? dragOffset.current : 0
      const neighbor = swipeNeighbor.current
      const paired = neighbor && !isLongImage && neighborDirection.current === direction && !!start
      if (paired) {
        const landing = { ...flipIn, duration: 230, fill: 'forwards' } as const
        const span = active.clientWidth + 10
        neighborTurn.current?.cancel()
        neighborTurn.current = neighbor.animate([
          { translate: `${direction * span + start}px`, opacity: .89 },
          { translate: '0', opacity: 1 },
        ], landing)
        const departure = [
          { translate: `${start}px`, opacity: 1 },
          { translate: `${direction * -span}px`, opacity: .86 },
        ]
        outgoing = active.animate(departure, landing)
        dockTurn.current?.cancel()
        dockTurn.current = controlsDock?.animate(departure, landing) ?? null
      } else {
        outgoing = active.animate([
          { translate: `${start}px`, opacity: 1 },
          { translate: `${direction * -18}%`, opacity: .24 },
        ], flipOut)
      }
      pageTurn.current = outgoing
      void outgoing.finished.then(() => {
        landingNeighbor.current = Boolean(paired)
        swap()
      }, () => {})
    }
    // This board can show its light source or an explicit loader immediately; do not put
    // either a cold or a cached visit behind an extra bitmap decode before changing pages.
    // Live previews render their own artwork. Waiting for their static poster
    // before swapping can keep the user on the previous page for seconds.
    const renderImmediately = Boolean(fastSource || next.LongPreview || next.immediatePreviewTurn || next.browseSrc)
    const cancelDecode = renderImmediately ? undefined : decodeImage(next.src, startTurn)
    if (renderImmediately) startTurn()
    return () => {
      cancelDecode?.()
      if (outgoing && enteringFrom.current === null) outgoing.cancel()
    }
  }, [controlsDock, images, isLongImage, mobile, presented.index, reduceMotion, requested])

  useLayoutEffect(() => {
    if (landingNeighbor.current) {
      landingNeighbor.current = false
      pageTurn.current?.cancel()
      neighborTurn.current?.cancel()
      dockTurn.current?.cancel()
      if (swipeNeighbor.current) swipeNeighbor.current.style.visibility = 'hidden'
      return
    }
    const direction = enteringFrom.current
    if (direction === null) return
    enteringFrom.current = null
    pageTurn.current?.cancel()
    const active = dialog.current?.querySelector<HTMLElement>('.project-gallery__viewer-viewport') ?? bitmap.current
    const incoming = active?.animate?.([
      { translate: `${direction * 18}%`, opacity: .24 },
      { translate: '0', opacity: 1 },
    ], flipIn)
    return () => incoming?.cancel()
  }, [presented.index])

  function pageBy(direction: -1 | 1) {
    if (!completed.current) setRequested(index => Math.min(count - 1, Math.max(0, index + direction)))
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.defaultPrevented) return
    if (event.key === 'Escape' && !hasNativeGalleryDialog) {
      event.preventDefault()
      close()
      return
    }
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
      event.target instanceof Element && event.target.closest('.fg-dispatch-dialog')) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      pageBy(event.key === 'ArrowLeft' ? -1 : 1)
    }
    if (event.key !== 'Tab') return
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled):not([aria-disabled="true"]), [data-gallery-scroll]')).filter(control => control.getClientRects().length > 0)
    const target = controls[event.shiftKey ? 0 : controls.length - 1]
    if (document.activeElement === target || !controls.includes(document.activeElement as HTMLButtonElement)) {
      event.preventDefault()
      controls[event.shiftKey ? controls.length - 1 : 0]?.focus()
    }
  }

  useLayoutEffect(() => {
    const host = dialog.current
    if (!host || !controlsDock) return
    const update = () => host.style.setProperty('--gallery-dock-content-height', `${controlsDock.offsetHeight}px`)
    const observer = new ResizeObserver(update)
    observer.observe(controlsDock)
    update()
    return () => {
      observer.disconnect()
      host.style.removeProperty('--gallery-dock-content-height')
    }
  }, [controlsDock])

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
      data-phone-preview={mobile || undefined}
      data-landscape-replay-gutter={image.landscapeReplayGutter || undefined}
      data-preview-layout={isLongImage ? 'reading' : 'board'}
      style={size}
      data-long-image={isLongImage || undefined}
      data-live-preview={!!LivePreview || undefined}
      data-mobile-image-reader={canOpenImageViewer || undefined}
      onKeyDownCapture={event => {
        if (event.key === 'Tab') event.currentTarget.dataset.galleryKeyboard = ''
      }}
      onPointerDownCapture={event => {
        delete event.currentTarget.dataset.galleryKeyboard
      }}
      onKeyDown={onKeyDown}
      onCancel={event => {
        event.preventDefault()
        close()
      }}
      onClick={event => {
        if (event.target === event.currentTarget || (mobile && event.target instanceof Element &&
          event.target.matches('.project-gallery__preview-stack, .project-gallery__preview'))) close()
      }}
    >
      <motion.div
        className="project-gallery__shade"
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : shadeDuration, ease: previewEase }}
      />
      <div className="project-gallery__preview-stack">
        <div className="project-gallery__preview" style={size}>
          <p className="project-gallery__preview-number project-gallery__number" aria-live="polite">
            <span className="project-gallery__preview-page-index">{imageNumber(presented.index, count, image.pageLabel)}</span>
            {LivePreview && isLongImage && !reduceMotion && <span className="project-gallery__preview-hint">滚动查看</span>}
          </p>
          <motion.div
            ref={bitmap}
            className="project-gallery__bitmap"
            onTouchStart={event => {
              swipe.current = null
              ignoreTouchClick.current = false
              if (completed.current || count < 2 || detailStart !== null || event.touches.length !== 1) return
              const interactive = event.target instanceof Element &&
                event.target.closest('button, a, input, select, textarea, [role="button"], [contenteditable="true"], [data-no-gallery-swipe]')
              if (interactive && !interactive.matches('.project-gallery__open-image')) return
              const touch = event.touches[0]
              // Keep gestures at the system back/forward edges in Safari.
              if (touch.clientX < 20 || touch.clientX > innerWidth - 20 || (window.visualViewport?.scale ?? 1) > 1.01) return
              swipe.current = { x: touch.clientX, y: touch.clientY, id: touch.identifier }
            }}
            onTouchMove={event => {
              const origin = swipe.current
              if (!mobile || reduceMotion || !origin) return
              if (event.touches.length !== 1 || (window.visualViewport?.scale ?? 1) > 1.01) {
                swipe.current = null
                settleDrag()
                return
              }
              const touch = event.touches[0]
              const dx = touch.clientX - origin.x, dy = touch.clientY - origin.y
              if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
                swipe.current = null
                settleDrag()
                return
              }
              if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy) * 1.4) return
              dragReturn.current?.cancel()
              const edge = dx < 0 ? requested >= count - 1 : requested === 0
              const dim = event.currentTarget.clientWidth
              const limit = dim * (isLongImage ? .18 : .99)
              const distance = Math.max(-limit, Math.min(limit, dx * (edge ? .13 : isLongImage ? .48 : 1)))
              dragOffset.current = distance
              event.currentTarget.style.translate = `${distance}px`
              if (!isLongImage && controlsDock) {
                dockTurn.current?.cancel()
                controlsDock.style.translate = `${distance}px`
              }
              const neighbor = swipeNeighbor.current
              if (!neighbor) return
              const direction = dx < 0 ? 1 : -1
              const next = images[presented.index + direction]
              neighborTurn.current?.cancel()
              if (edge || !next) {
                neighborDirection.current = null
                neighbor.style.visibility = 'hidden'
                return
              }
              if (neighborDirection.current !== direction) {
                neighbor.src = next.initialPreviewSrc ?? next.src
                neighborDirection.current = direction
              }
              neighbor.style.translate = `${direction * (dim + 10) + distance}px`
              neighbor.style.visibility = 'visible'
            }}
            onTouchCancel={() => { swipe.current = null; settleDrag() }}
            onTouchEnd={event => {
              const origin = swipe.current
              swipe.current = null
              if (!origin || event.touches.length || (window.visualViewport?.scale ?? 1) > 1.01) { settleDrag(); return }
              const touch = Array.from(event.changedTouches).find(t => t.identifier === origin.id)
              if (!touch) { settleDrag(); return }
              const direction = previewSwipeDirection(origin, touch.clientX, touch.clientY, event.currentTarget.clientWidth)
              if (!direction || requested + direction < 0 || requested + direction >= count) {
                if (dragOffset.current) ignoreTouchClick.current = true
                settleDrag()
                return
              }
              ignoreTouchClick.current = true
              pageBy(direction)
            }}
            onClickCapture={event => {
              if (!ignoreTouchClick.current || event.detail === 0) return
              ignoreTouchClick.current = false
              event.preventDefault()
              event.stopPropagation()
            }}
            data-gallery-scroll={isLongImage || undefined}
            tabIndex={isLongImage ? 0 : undefined}
            role={isLongImage ? 'region' : undefined}
            aria-label={isLongImage ? '长图预览，可滚动查看' : undefined}
            initial={reduceMotion ? false : { opacity: 0.25, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : zoomDuration, ease: previewEase }}
          >
            {LivePreview ? (
              <GalleryControlsContext.Provider value={controlsDock}>
                <LivePreview key={image.id} image={image} zoom={longZoom} />
              </GalleryControlsContext.Provider>
            ) : canOpenImageViewer ? (
              <button className="project-gallery__open-image" type="button" ref={detailTrigger} aria-label="轻点查看大图"
                onClick={() => {
                  const node = bitmap.current
                  if (node?.scrollHeight) setDetailStart(node.scrollTop / node.scrollHeight)
                }}>
                <PreviewBitmap key={image.id} image={image} animate={false} zoom={maxLongZoom} />
              </button>
            ) : <PreviewBitmap key={image.id} image={image} animate={!mobile && !reduceMotion && presented.hasFlipped} zoom={isLongImage ? longZoom : undefined} />}
          </motion.div>
          {mobile && !isLongImage && !reduceMotion && <img
            ref={swipeNeighbor} className="project-gallery__swipe-neighbor" alt="" aria-hidden="true" draggable={false}
          />}
          {!mobile && <button ref={closeButton} className="project-gallery__zoom" type="button" aria-label={isLongImage ? "关闭预览" : "缩小预览"} onClick={close}>
            <ProjectZoomIcon mode="shrink" />
          </button>}
        </div>
        <GalleryControlsDock setDock={setControlsDock} reserveDispatch={mobile && image.interactive === "flexgalaxy-dispatch"}>
          {showImageScale && (
            <div className="project-gallery__scale-controls" role="group" aria-label="长图缩放">
              <button type="button" aria-label="缩小长图" disabled={longZoom <= minLongZoom} onClick={() => changeLongZoom(longZoom - longZoomStep)}>−</button>
              <output aria-live="polite">{longZoom}%</output>
              <button type="button" aria-label="放大长图" disabled={longZoom >= maxLongZoom} onClick={() => changeLongZoom(longZoom + longZoomStep)}>+</button>
              <button type="button" className="project-gallery__scale-reset" aria-label="恢复适宽" onClick={() => changeLongZoom(maxLongZoom)}>适宽</button>
            </div>
          )}
        </GalleryControlsDock>
      </div>
      {mobile && image.width / image.height >= 1.45 &&
        <p className="project-gallery__rotate-hint">横屏看得更大</p>}
      {mobile && <button ref={closeButton} className="project-gallery__viewer-close" type="button" aria-label="关闭预览" onClick={close}>
        <GalleryCloseGlyph />
      </button>}
      {canOpenImageViewer && detailStart !== null && <MobileImageViewer key={image.id} image={image} start={detailStart} onClose={closeDetail} onPage={count > 1 ? pageBy : undefined} />}
      {count > 1 && (
        <nav className="project-gallery__pager" aria-label="展板翻页">
          <PageButton previous unavailable={requested === 0} onClick={() => pageBy(-1)} />
          <span className="project-gallery__pager-count" aria-live="polite" aria-atomic="true">
            {imageNumber(presented.index, count, image.pageLabel)}
          </span>
          <PageButton unavailable={requested === count - 1} onClick={() => pageBy(1)} />
        </nav>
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
