import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { ProjectImage } from '../../../data/project-details/types'
import { formatDetailText } from '../detailText'
import { InteractiveArtwork } from '../InteractiveArtwork'
import type { GalleryImage } from '../ProjectImageGallery'
import type { BatchEntryStepIndex } from './batchEntryData'
import { VISUAL_REUSE_STEPS, type VisualReuseStepIndex } from './visualReuseData'
import { FlexGalaxyInteractionGuide, flexGalaxyReplayThumb } from './FlexGalaxyInteractionGuide'
import './flexgalaxy-gallery-preview.css'

interface FlowProps {
  block: ProjectImage
  wrapArtwork?: (stage: ReactNode) => ReactNode
  preview?: boolean
}

function renderArtwork(wrap: FlowProps['wrapArtwork'], stage: ReactNode) {
  return wrap ? wrap(stage) : <div className="fg-gallery-demo__artwork">{stage}</div>
}

export function FlexGalaxyBatchEntryFlow({ block, wrapArtwork, preview = false }: FlowProps) {
  const [activeStep, setActiveStep] = useState<BatchEntryStepIndex>(0)
  const [replayToken, setReplayToken] = useState(0)
  const [hotspotFlashId, setHotspotFlashId] = useState(0)
  const hotspotTimerRef = useRef<number | null>(null)

  const handleSelectStep = useCallback((nextIndex: number) => {
    const clamped = (nextIndex >= 0 && nextIndex <= 3 ? nextIndex : 0) as BatchEntryStepIndex
    if (hotspotTimerRef.current !== null) window.clearTimeout(hotspotTimerRef.current)
    hotspotTimerRef.current = null
    setHotspotFlashId(0)
    setActiveStep(clamped)
    setReplayToken(token => token + 1)
  }, [])

  const handleHotspotHint = useCallback(() => {
    setHotspotFlashId(id => id + 1)
    if (hotspotTimerRef.current !== null) window.clearTimeout(hotspotTimerRef.current)
    hotspotTimerRef.current = window.setTimeout(() => {
      setHotspotFlashId(0)
      hotspotTimerRef.current = null
    }, 920)
  }, [])

  useEffect(() => () => {
    if (hotspotTimerRef.current !== null) window.clearTimeout(hotspotTimerRef.current)
  }, [])

  return (
    <div className={preview ? 'fg-gallery-demo' : 'detail-story__guided-artwork'}>
      {renderArtwork(wrapArtwork, (
        <InteractiveArtwork
          image={{ ...block, alt: formatDetailText(block.alt) }}
          batchEntryState={{
            activeStep,
            replayToken,
            onSelectStep: handleSelectStep,
            onHotspotHint: handleHotspotHint,
          }}
        />
      ))}
      <FlexGalaxyInteractionGuide
        variant="batch-entry"
        activeStep={activeStep}
        onSelectStep={handleSelectStep}
        hotspotFlashId={hotspotFlashId}
      />
    </div>
  )
}

export function FlexGalaxyVisualReuseFlow({ block, wrapArtwork, preview = false }: FlowProps) {
  const [activeStep, setActiveStep] = useState<VisualReuseStepIndex>(0)
  const [commandStep, setCommandStep] = useState<VisualReuseStepIndex | null>(null)
  const [commandSeq, setCommandSeq] = useState(0)

  const handleSelectStep = useCallback((nextIndex: number) => {
    const step = VISUAL_REUSE_STEPS[nextIndex]
    if (!step) return
    setActiveStep(step.index)
    setCommandStep(step.index)
    setCommandSeq(seq => seq + 1)
  }, [])

  return (
    <div className={preview ? 'fg-gallery-demo' : 'detail-story__guided-artwork'}>
      {renderArtwork(wrapArtwork, (
        <InteractiveArtwork
          image={{ ...block, alt: formatDetailText(block.alt) }}
          galleryPreview={preview}
          visualReuseState={{
            commandStep,
            commandSeq,
            onStepChange: setActiveStep,
          }}
        />
      ))}
      <FlexGalaxyInteractionGuide
        variant="visual-reuse"
        activeStep={VISUAL_REUSE_STEPS.findIndex(step => step.index === activeStep)}
        onSelectStep={handleSelectStep}
      />
    </div>
  )
}

const spatialReplay = {
  id: 'flexgalaxy-spatial-preview',
  label: '空间关联演示',
  steps: [{ key: 'replay', title: '重播演示', src: flexGalaxyReplayThumb('15'), crop: 'cover', description: '重看空间关联' }],
}

export function FlexGalaxySpatialGalleryPreview({ image }: { image: GalleryImage }) {
  const [play, setPlay] = useState(0)
  return (
    <div className="fg-gallery-demo">
      <div className="fg-gallery-demo__artwork">
        <InteractiveArtwork key={play} image={previewArtwork(image, 'flexgalaxy-spatial-link')} />
      </div>
      <FlexGalaxyInteractionGuide config={spatialReplay} onSelectStep={() => setPlay(n => n + 1)} />
    </div>
  )
}

function previewArtwork(image: GalleryImage, interactive: ProjectImage['interactive']): ProjectImage {
  return { ...image, type: 'image', interactive }
}

export function FlexGalaxyBatchEntryGalleryPreview({ image }: { image: GalleryImage }) {
  return <FlexGalaxyBatchEntryFlow preview block={previewArtwork(image, 'flexgalaxy-batch-entry')} />
}

export function FlexGalaxyVisualReuseGalleryPreview({ image }: { image: GalleryImage }) {
  return <FlexGalaxyVisualReuseFlow preview block={previewArtwork(image, 'flexgalaxy-visual-reuse')} />
}

function FlexGalaxyInteractiveGalleryPreview({ image }: { image: GalleryImage }) {
  const interactive = image.interactive
  const playbackRef = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const pendingFrame = useRef(0)
  const [activeStep, setActiveStep] = useState<number>()
  const stepsVariant = interactive === 'flexgalaxy-site-context' ? 'site-context'
    : interactive === 'flexgalaxy-map-folders' ? 'map-folders' : undefined

  useEffect(() => () => cancelAnimationFrame(pendingFrame.current), [])

  function selectStep(step: number) {
    cancelAnimationFrame(pendingFrame.current)
    const started = performance.now()
    let initiated = false
    const tick = () => {
      const root = stage.current
      if (!root) return
      const find = (selector: string) => root.querySelector<HTMLButtonElement>(selector)
      const complete = () => setActiveStep(step)
      if (stepsVariant === 'site-context') {
        const toggle = find('[data-testid="fg-warehouse-trigger"]')
        if (toggle && !toggle.disabled) {
          if (step === 2 && root.querySelector('[data-active-view="workbench"]')) {
            if (toggle.getAttribute('aria-expanded') === 'true') toggle.click()
            complete()
            return
          }
          if (toggle.getAttribute('aria-expanded') !== 'true') toggle.click()
          if (step === 0) { complete(); return }
          const target = find('[data-testid="fg-warehouse-dropdown"] [role="option"][aria-selected="false"]:not([disabled])')
          if (target && !initiated) {
            initiated = true
            target.click()
            if (step === 1) { complete(); return }
          }
        }
      } else if (stepsVariant === 'map-folders') {
        const folder = find('[data-testid="fg-mf-folder-btn-f2"]')
        if (folder?.getAttribute('aria-pressed') === 'false' && !initiated) {
          initiated = true
          folder.click()
        }
        if (root.querySelector('[data-rendered-folder="f2"][data-phase="idle"]')) {
          if (step === 0) { complete(); return }
          const menu = find('[data-testid="fg-mf-f2-more"]')
          if (menu && !menu.disabled) {
            if (menu.getAttribute('aria-expanded') !== 'true') menu.click()
            if (step === 1) { complete(); return }
            const move = find('[data-testid="fg-mf-menu-up"]')
            if (move) {
              if (move.disabled) menu.click()
              else move.click()
              complete(); return
            }
          }
        }
      }
      if (performance.now() - started < 4500) pendingFrame.current = requestAnimationFrame(tick)
    }
    tick()
  }

  const playNavigationFrom = (time: number, selected?: number) => {
    const video = playbackRef.current
    if (!video) return
    setActiveStep(selected)
    video.currentTime = time
    void video.play().catch(() => {})
  }

  return (
    <div className="fg-gallery-demo">
      <div ref={stage} className={[
        'fg-gallery-demo__artwork',
        interactive === 'flexgalaxy-dispatch' && 'fg-gallery-demo__artwork--dispatch',
        interactive === 'flexgalaxy-navigation-motion' && 'fg-gallery-demo__artwork--navigation',
      ].filter(Boolean).join(' ')}>
        <InteractiveArtwork image={previewArtwork(image, interactive)} navigationPlaybackRef={playbackRef}
          eagerPoster={interactive === "flexgalaxy-navigation-motion"} />
      </div>
      {stepsVariant && <FlexGalaxyInteractionGuide variant={stepsVariant} activeStep={activeStep} onSelectStep={selectStep} />}
      {interactive === 'flexgalaxy-navigation-motion' && (
        <FlexGalaxyInteractionGuide
          variant="navigation-motion"
          activeStep={activeStep}
          onSelectStep={index => playNavigationFrom(index === 0 ? 0 : 1.9, index)}
          onReplay={() => playNavigationFrom(0)}
        />
      )}
    </div>
  )
}

export function flexGalaxyGalleryPreview(interactive: ProjectImage['interactive']): GalleryImage['LongPreview'] {
  switch (interactive) {
    case 'flexgalaxy-spatial-link': return FlexGalaxySpatialGalleryPreview
    case 'flexgalaxy-batch-entry': return FlexGalaxyBatchEntryGalleryPreview
    case 'flexgalaxy-visual-reuse': return FlexGalaxyVisualReuseGalleryPreview
    case 'flexgalaxy-site-context':
    case 'flexgalaxy-navigation-motion':
    case 'flexgalaxy-map-folders':
    case 'flexgalaxy-dispatch': return FlexGalaxyInteractiveGalleryPreview
    default: return undefined
  }
}
