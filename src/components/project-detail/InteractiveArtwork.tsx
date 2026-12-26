import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { GalleryArtworkLoading } from './GalleryArtworkLoading'
import { flexVisualReuseFirstFrame, warehouseFirstFrame } from './galleryFirstFrames'
import type { RefObject } from 'react'
import type { ProjectImage } from '../../data/project-details/types'
import { flexGalaxyResponsiveMedia } from '../../data/project-details/flexgalaxy-media'
import type { BatchEntryStepIndex } from './flexgalaxy/batchEntryData'
import type { VisualReuseStepIndex } from './flexgalaxy/visualReuseData'

const FlexGalaxyWarehouseShowcase = lazy(() =>
  import('./flexgalaxy/FlexGalaxyWarehouseShowcase').then(module => ({ default: module.FlexGalaxyWarehouseShowcase })),
)

const FlexGalaxyNavigationMotion = lazy(() =>
  import('./flexgalaxy/FlexGalaxyNavigationMotion').then(module => ({ default: module.FlexGalaxyNavigationMotion })),
)

const FlexGalaxyMapFolderShowcase = lazy(() =>
  import('./flexgalaxy/FlexGalaxyMapFolderShowcase').then(module => ({ default: module.FlexGalaxyMapFolderShowcase })),
)

const FlexGalaxySpatialLinkShowcase = lazy(() =>
  import('./flexgalaxy/FlexGalaxySpatialLinkShowcase').then(module => ({ default: module.FlexGalaxySpatialLinkShowcase })),
)

const FlexGalaxyBatchEntryShowcase = lazy(() =>
  import('./flexgalaxy/FlexGalaxyBatchEntryShowcase').then(module => ({ default: module.FlexGalaxyBatchEntryShowcase })),
)

const FlexGalaxyVisualReuseShowcase = lazy(() =>
  import('./flexgalaxy/FlexGalaxyVisualReuseShowcase').then(module => ({ default: module.FlexGalaxyVisualReuseShowcase })),
)

const FlexGalaxyDispatchShowcase = lazy(() =>
  import('./flexgalaxy/FlexGalaxyDispatchShowcase').then(module => ({ default: module.FlexGalaxyDispatchShowcase })),
)

export interface BatchEntryInteractionState {
  activeStep: BatchEntryStepIndex
  replayToken: number
  onSelectStep: (step: BatchEntryStepIndex) => void
  onHotspotHint?: () => void
}

export interface VisualReuseInteractionState {
  commandStep: VisualReuseStepIndex | null
  commandSeq: number
  onStepChange: (step: VisualReuseStepIndex) => void
}

/** Native interactive artwork that replaces a static gallery image in place. */
export function InteractiveArtwork({
  image,
  navigationPlaybackRef,
  eagerPoster = false,
  galleryPreview = false,
  batchEntryState,
  visualReuseState,
}: {
  image: ProjectImage
  navigationPlaybackRef?: RefObject<HTMLVideoElement | null>
  eagerPoster?: boolean
  galleryPreview?: boolean
  batchEntryState?: BatchEntryInteractionState
  visualReuseState?: VisualReuseInteractionState
}) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const needsNearMount =
    image.interactive === 'flexgalaxy-navigation-motion' ||
    image.interactive === 'flexgalaxy-dispatch' ||
    image.interactive === 'flexgalaxy-map-folders' ||
    image.interactive === 'flexgalaxy-spatial-link' ||
    image.interactive === 'flexgalaxy-batch-entry' ||
    image.interactive === 'flexgalaxy-visual-reuse'
  const [nearMounted, setNearMounted] = useState(!needsNearMount || galleryPreview && image.interactive === 'flexgalaxy-visual-reuse')

  useEffect(() => {
    if (!needsNearMount || nearMounted) return
    const node = hostRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setNearMounted(true)
          observer.disconnect()
        }
      },
      { rootMargin: '420px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [needsNearMount, nearMounted])

  const responsive = flexGalaxyResponsiveMedia(image)
  // The native 2× board keeps dispatch's static annotations readable in both canvases.
  const dispatchPoster = image.interactive === 'flexgalaxy-dispatch' ? responsive.previewSrc : undefined
  const firstFrame = image.interactive === 'flexgalaxy-site-context' ? warehouseFirstFrame
    : galleryPreview && image.interactive === 'flexgalaxy-visual-reuse' ? flexVisualReuseFirstFrame : undefined
  const fallback = firstFrame ? (
    <div style={{ position: 'relative', aspectRatio: `${image.width} / ${image.height}` }}>
      <GalleryArtworkLoading poster={firstFrame} />
    </div>
  ) : (
    <img
      className="project-gallery__image"
      src={dispatchPoster ?? responsive.src ?? image.src}
      srcSet={dispatchPoster ? undefined : responsive.srcSet}
      sizes={dispatchPoster ? undefined : responsive.sizes}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={eagerPoster ? "eager" : "lazy"}
      decoding={eagerPoster ? "sync" : "async"}
    />
  )

  return (
    // Zoom the poster or passive video, but leave the interactive prototype in control.
    <div ref={hostRef} className="detail-interactive" onClick={event => {
      if (!(event.target instanceof Element) || !event.target.matches('.project-gallery__image, .fg-nav-stage__media')) event.stopPropagation()
    }}>
      <Suspense fallback={fallback}>
        {image.interactive === 'flexgalaxy-site-context' && <FlexGalaxyWarehouseShowcase withGuide={galleryPreview} />}
        {image.interactive === 'flexgalaxy-navigation-motion' && (
          nearMounted ? <FlexGalaxyNavigationMotion posterSrc={image.src} playbackRef={navigationPlaybackRef} /> : fallback
        )}
        {image.interactive === 'flexgalaxy-map-folders' && (
          nearMounted ? <FlexGalaxyMapFolderShowcase posterSrc={image.src} /> : fallback
        )}
        {image.interactive === 'flexgalaxy-spatial-link' && (
          nearMounted ? <FlexGalaxySpatialLinkShowcase poster={fallback} /> : fallback
        )}
        {image.interactive === 'flexgalaxy-batch-entry' && (
          nearMounted ? (
            <FlexGalaxyBatchEntryShowcase
              posterSrc={image.src}
              activeStep={batchEntryState?.activeStep ?? 0}
              replayToken={batchEntryState?.replayToken ?? 0}
              onSelectStep={batchEntryState?.onSelectStep ?? (() => {})}
              onHotspotHint={batchEntryState?.onHotspotHint}
            />
          ) : (
            fallback
          )
        )}
        {image.interactive === 'flexgalaxy-dispatch' && (
          nearMounted ? <FlexGalaxyDispatchShowcase posterSrc={dispatchPoster ?? image.src} alt={image.alt} /> : fallback
        )}
        {image.interactive === 'flexgalaxy-visual-reuse' && (
          nearMounted ? (
            <FlexGalaxyVisualReuseShowcase
              posterSrc={image.src}
              commandStep={visualReuseState?.commandStep}
              commandSeq={visualReuseState?.commandSeq}
              onStepChange={visualReuseState?.onStepChange}
            />
          ) : (
            fallback
          )
        )}
      </Suspense>
    </div>
  )
}
