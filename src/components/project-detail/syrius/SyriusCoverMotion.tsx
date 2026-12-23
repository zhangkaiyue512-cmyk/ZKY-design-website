import { ProjectMotionGuide } from '../ProjectInteractionGuide'
import { SyriusBrowserAddress } from './SyriusBrowserAddress'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { EmptySend } from './SyriusEmptySend'
import type { GalleryImage } from '../ProjectImageGallery'
import '../../../styles/project-syrius-cover.css'

type CoverImage = Pick<GalleryImage, 'src' | 'width' | 'height' | 'alt'>

export function SyriusCoverMotion({ image, preview = false }: { image: CoverImage; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const artwork = useRef<HTMLImageElement>(null)
  const reduced = useReducedMotion()
  const [started, setStarted] = useState(false)
  useEffect(() => {
    const node = host.current
    const bitmap = artwork.current
    if (!node || !bitmap || reduced || started) return
    let live = true
    let ready = false
    let visible = false
    const start = () => { if (live && ready && visible) setStarted(true) }
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= .34)
      start()
    }, { threshold: [.34] })
    observer.observe(node)
    void bitmap.decode().then(() => { ready = true; start() }).catch(() => {})
    return () => { live = false; observer.disconnect() }
  }, [reduced, started])

  return (
    <div className="syrius-cover-motion" ref={host} data-syrius-cover-started={started}
      data-gallery-open-live="" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
      <img className="syrius-cover-motion__art" src={image.src} ref={artwork} alt={image.alt}
        width={image.width} height={image.height} loading="eager"
        fetchPriority={preview ? 'auto' : 'high'} decoding="async" draggable={false} />
      <SyriusBrowserAddress board="cover"/>
      <EmptySend style={{ left: '81.40625%', top: '46.05556%', width: '1.28125%', height: '2.27778%' }} />
      {!reduced && <div className="syrius-cover-motion__screen" aria-hidden="true">
        <span className="syrius-cover-motion__reflection" />
      </div>}
    </div>
  )
}

export function SyriusCoverMotionPreview({ image }: { image: GalleryImage }) {
  return <ProjectMotionGuide id="syrius-preview-covermotion" label="Syrius 封面" kind="replay" preview thumbnails={{ replay: image.src }}><SyriusCoverMotion image={image} preview /></ProjectMotionGuide>
}
