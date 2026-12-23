import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useReducedMotion } from 'motion/react'
import { type NciOverlay, nciAssetId } from '../../../data/project-details/nci'
import type { ProjectImage } from '../../../data/project-details/types'
import { ContentReveal } from '../../../motion/ContentReveal'

function MotionCrop({ clip, width, height }: { clip: NciOverlay; width: number; height: number }) {
  const host = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [inView, setInView] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const reduce = useReducedMotion()
  const enabled = inView && !reduce && !failed
  const [x, y, w, h] = clip.rect
  const style: CSSProperties = {
    left: x * 100 / width + '%',
    top: y * 100 / height + '%',
    width: w * 100 / width + '%',
    height: h * 100 / height + '%',
  }

  useEffect(() => {
    const node = host.current
    if (!node || reduce || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setReady(false)
      setInView(entry.isIntersecting)
    }, { threshold: 0 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduce])

  useEffect(() => {
    const element = video.current
    if (!enabled || !element) return
    let ignore = false
    element.defaultMuted = true
    element.muted = true
    element.play()?.catch(() => { if (!ignore) setFailed(true) })
    return () => { ignore = true; element.pause() }
  }, [enabled])

  return (
    <div ref={host} className="nci-board__crop" style={style} data-motion-clip={clip.id}
      data-motion-state={failed ? 'fallback' : enabled && ready ? 'playing' : 'static'} aria-hidden="true">
      {enabled && (clip.media === 'video' ? (
        <video ref={video} src={clip.src} preload="none" loop={clip.loop} muted autoPlay playsInline tabIndex={-1}
          onPlaying={() => setReady(true)} onError={() => setFailed(true)} disablePictureInPicture />
      ) : (
        <picture>
          {clip.compactSrc && <source media="(width < 1200px), (max-resolution: 1.25dppx)" srcSet={clip.compactSrc} />}
          <img src={clip.src} alt="" draggable={false} decoding="async" onLoad={() => setReady(true)} onError={() => setFailed(true)} />
        </picture>
      ))}
    </div>
  )
}

const boardSizes = '(min-width: 1200px) calc(min(100vw, 1699px) - clamp(64px, 7.534vw, 128px) - 248px - clamp(32px, 2.825vw, 48px)), (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)'

export function NciBoard({ image, hiRes, overlays }: { image: ProjectImage; hiRes?: string; overlays?: readonly NciOverlay[] }) {
  const lead = image.assetId === nciAssetId('01')
  const [artworkReady, setArtworkReady] = useState(false)
  return (
    <ContentReveal className="nci-board" distance={0} data-nci-asset={image.assetId}>
      <img className="project-gallery__image" src={image.src} alt={image.alt}
        width={image.width} height={image.height}
        srcSet={hiRes ? image.src + ' ' + image.width + 'w, ' + hiRes + ' ' + image.width * 2 + 'w' : undefined}
        sizes={hiRes ? boardSizes : undefined}
        loading={lead ? 'eager' : 'lazy'} fetchPriority={lead ? 'high' : undefined} decoding="async" onLoad={() => setArtworkReady(true)} />
      {artworkReady && overlays?.map(clip => <MotionCrop key={clip.id} clip={clip} width={image.width} height={image.height} />)}
    </ContentReveal>
  )
}
