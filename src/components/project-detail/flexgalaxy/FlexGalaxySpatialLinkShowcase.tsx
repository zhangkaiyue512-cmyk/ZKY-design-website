import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  SPATIAL_CALLOUTS,
  SPATIAL_CURSOR,
  SPATIAL_STAGE_HEIGHT,
  SPATIAL_STAGE_WIDTH,
  spatialLinkAsset,
} from './spatialLinkData'
import './spatial-link.css'

export interface FlexGalaxySpatialLinkShowcaseProps {
  className?: string
  poster: React.ReactNode
}

export const FlexGalaxySpatialLinkShowcase: React.FC<FlexGalaxySpatialLinkShowcaseProps> = ({
  className,
  poster,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const artboardRef = useRef<HTMLDivElement | null>(null)
  const settledTimerRef = useRef<number | null>(null)

  const [stageScale, setStageScale] = useState<number>(0.6)
  const [assetStatus, setAssetStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [hasTriggered, setHasTriggered] = useState<boolean>(false)
  const [settled, setSettled] = useState<boolean>(false)

  useLayoutEffect(() => {
    const node = stageRef.current
    if (!node) return

    const updateScale = () => {
      const width = node.clientWidth
      if (width > 0) setStageScale(width / SPATIAL_STAGE_WIDTH)
    }

    updateScale()
    const resizeObserver = new ResizeObserver(updateScale)
    resizeObserver.observe(node)
    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    const artboard = artboardRef.current
    if (!artboard) return

    let active = true
    // Wait for the browser to select and load each responsive source before
    // decoding it. A source change can cancel an in-flight decode.
    const images = Array.from(artboard.querySelectorAll('img'))
    const decoded = new Set<HTMLImageElement>()
    const cleanup = images.map(image => {
      const markFailed = () => { if (active) setAssetStatus('failed') }
      const handleLoad = () => {
        const source = image.currentSrc
        if (!image.complete || !source) return
        if (!image.naturalWidth) {
          markFailed()
          return
        }
        image.decode().then(
          () => {
            if (!active || image.currentSrc !== source || !image.complete) return
            decoded.add(image)
            if (decoded.size === images.length) setAssetStatus('ready')
          },
          () => {
            if (image.currentSrc === source && image.complete && !image.naturalWidth) markFailed()
          },
        )
      }
      image.addEventListener('load', handleLoad)
      image.addEventListener('error', markFailed)
      handleLoad()
      return () => {
        image.removeEventListener('load', handleLoad)
        image.removeEventListener('error', markFailed)
      }
    })
    return () => {
      active = false
      cleanup.forEach(removeListeners => removeListeners())
    }
  }, [])

  useEffect(() => {
    const node = stageRef.current
    if (!node || hasTriggered || assetStatus !== 'ready') return

    const intersectionObserver = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.2)) return
        setHasTriggered(true)
        intersectionObserver.disconnect()
      },
      { threshold: 0.2 },
    )

    intersectionObserver.observe(node)
    return () => intersectionObserver.disconnect()
  }, [assetStatus, hasTriggered])

  useEffect(() => {
    if (!hasTriggered || settled) return

    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      setSettled(true)
      return
    }

    settledTimerRef.current = window.setTimeout(() => {
      setSettled(true)
      settledTimerRef.current = null
    }, 3000)

    return () => {
      if (settledTimerRef.current !== null) {
        window.clearTimeout(settledTimerRef.current)
        settledTimerRef.current = null
      }
    }
  }, [hasTriggered, settled])

  return (
    <div
      ref={stageRef}
      className={`fg-sp-stage ${hasTriggered ? 'is-triggered' : ''} ${settled ? 'is-settled' : ''} ${className ?? ''}`}
      data-testid="fg-spatial-link-stage"
      data-assets={assetStatus}
      data-triggered={hasTriggered ? 'true' : 'false'}
      data-settled={settled ? 'true' : 'false'}
    >
      {!hasTriggered && assetStatus === 'failed' && poster}
      <div
        ref={artboardRef}
        className="fg-sp-artboard"
        style={{ transform: `scale(${stageScale})`, visibility: assetStatus === 'failed' ? 'hidden' : 'visible' }}
        aria-hidden={!hasTriggered}
      >
        {/* Frame 0: Clean backplate directly visible immediately */}
        <img
          className="fg-sp-backplate"
          src={spatialLinkAsset('backplate-continuous-hd.webp')}
          alt="强化空间关联 · 对象查找与地图定位双向联动"
          width={SPATIAL_STAGE_WIDTH}
          height={SPATIAL_STAGE_HEIGHT}
          draggable={false}
        />

        {/* Use alpha-preserving artwork for every overlay. Flattened exports obscure the layers beneath. */}
        {/* Floating callout pill label for elastic 3D space (1035, 143, 532×200.5) */}
        <img
          className="fg-sp-elastic-label"
          data-testid="fg-sp-elastic-label"
          src={spatialLinkAsset('label-elastic-hd-alpha.webp')}
          alt=""
          aria-hidden="true"
          width={532}
          height={201}
          draggable={false}
        />

        {/* 2D Positioning Layers (fade in + translateY 20px -> 0 from 0.65s to 1.06s) */}
        <div className="fg-sp-2d-layer" data-testid="fg-sp-2d-layer">
          <img
            className="fg-sp-layer-img fg-sp-layer-img--map3d"
            src={spatialLinkAsset('layer-2d-map3d-hd-alpha.webp')}
            alt=""
            aria-hidden="true"
            width={1494}
            height={711}
            draggable={false}
          />
          <img
            className="fg-sp-layer-img fg-sp-layer-img--tree"
            src={spatialLinkAsset('layer-2d-tree-hd-alpha.webp')}
            alt=""
            aria-hidden="true"
            width={479}
            height={517}
            draggable={false}
          />
          <img
            className="fg-sp-layer-img fg-sp-layer-img--attr"
            src={spatialLinkAsset('layer-2d-attr-hd-alpha.webp')}
            alt=""
            aria-hidden="true"
            width={765}
            height={431}
            draggable={false}
          />
          <img
            className="fg-sp-layer-img fg-sp-layer-img--pill"
            src={spatialLinkAsset('layer-2d-pill-hd-alpha.webp')}
            alt=""
            aria-hidden="true"
            width={467}
            height={186}
            draggable={false}
          />
        </div>

        {/* Sequential callout leader lines + synchronized glowing dots */}
        {SPATIAL_CALLOUTS.map(item => (
          <React.Fragment key={item.id}>
            <div
              className={`fg-sp-callout-line fg-sp-callout-line--${item.direction}`}
              data-testid={`fg-sp-line-${item.id}`}
              style={{
                left: item.lineBox.x,
                top: item.lineBox.y,
                width: item.lineBox.w,
                height: item.lineBox.h,
                animationDelay: `${item.lineDelayMs}ms`,
                animationDuration: `${item.lineDurationMs}ms`,
              }}
            >
              <svg
                className="fg-sp-callout-svg"
                viewBox={item.lineViewBox}
                fill="none"
                aria-hidden="true"
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: item.lineSvg }}
              />
            </div>

            <div
              className="fg-sp-callout-dot"
              data-testid={`fg-sp-dot-${item.id}`}
              style={{
                left: item.dotBox.x,
                top: item.dotBox.y,
                width: item.dotBox.w,
                height: item.dotBox.h,
                animationDelay: `${item.dotDelayMs}ms`,
                animationDuration: `${item.dotDurationMs}ms`,
              }}
            >
              <svg
                className="fg-sp-callout-svg"
                viewBox={item.dotViewBox}
                fill="none"
                aria-hidden="true"
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: item.dotSvg }}
              />
            </div>
          </React.Fragment>
        ))}

        {/* Highlight pointer cursor at rack C */}
        <div
          className="fg-sp-cursor"
          data-testid="fg-sp-cursor"
          style={{
            left: SPATIAL_CURSOR.box.x,
            top: SPATIAL_CURSOR.box.y,
            width: SPATIAL_CURSOR.box.w,
            height: SPATIAL_CURSOR.box.h,
            animationDelay: `${SPATIAL_CURSOR.delayMs}ms`,
            animationDuration: `${SPATIAL_CURSOR.durationMs}ms`,
          }}
        >
          <svg
            className="fg-sp-callout-svg"
            viewBox={SPATIAL_CURSOR.viewBox}
            fill="none"
            aria-hidden="true"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: SPATIAL_CURSOR.svg }}
          />
        </div>
      </div>
    </div>
  )
}
