import { useLegacyArtworkUnit } from '../useLegacyArtworkUnit'
import { ProjectMotionGuide } from '../ProjectInteractionGuide'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useReducedMotion } from 'motion/react'
import { EmptySend } from './SyriusEmptySend'
import type { GalleryImage } from '../ProjectImageGallery'
import '../../../styles/project-syrius-home.css'
import './board-prompt.css'

type Board = Pick<GalleryImage, 'src' | 'alt' | 'width' | 'height'>
type Box = readonly [number, number, number, number]
// Align the visible feet (not the padded artwork box) with the input center.
const idleRobotBox: Box = [453.3, 326, 553.3, 426]
const idleShadowBox: Box = [480, 416, 533, 425]
const root = `${import.meta.env.BASE_URL}project-details/syrius-ai/home-motion/`
const layers = [
  ['field', [61, 495, 952, 668]],
  ['label', [76, 690, 240, 714]],
  ['business', [61, 718, 361, 973]],
  ['toolbox', [361, 718, 648, 973]],
  ['knowledge', [648, 718, 952, 973]],
] as const
// Overlapping short strokes keep the color blend on the path, including the corners.
const trail = Array.from({ length: 24 }, (_, index) => {
  const t = index / 23
  return {
    '--syrius-glow-start': -index * .66,
    stroke: `color-mix(in srgb, #AE48FF ${(1 - t) * 100}%, #53D1FF)`,
    opacity: Math.min(1, index / 7, (23 - index) / 4),
  } as CSSProperties
})
const emptySendBox: Box = [873.75, 590.25, 909, 625.5]
const sidebarRoot = `${import.meta.env.BASE_URL}project-details/syrius-ai/sidebar-motion/home/`
// The two Figma board exports align at a 1471 px horizontal offset on the 2560 px source.
const position = ([x, y, right, bottom]: Box, sourceOffset: number): CSSProperties => ({
  left: `${x / 19.2 + sourceOffset / 25.6}%`, top: `${y / 10.8}%`,
  width: `${(right - x) / 19.2}%`, height: `${(bottom - y) / 10.8}%`,
})

export function SyriusHomeMotion({ image, preview = false, embedded = false }: {
  image: Board
  preview?: boolean
  embedded?: boolean
}) {
  const boardLayers = embedded ? sidebarRoot : root
  const pos = (box: Box) => position(box, embedded ? 1471 : 0)
  const host = useRef<HTMLDivElement>(null)
  useLegacyArtworkUnit(host, '--syrius-home-unit')
  const graphics = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [near, setNear] = useState(preview)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [started, setStarted] = useState(false)
  useEffect(() => {
    const node = host.current
    if (!node || reduce) return
    const nearObserver = new IntersectionObserver(([entry], observer) => {
      if (entry?.isIntersecting) { setNear(true); observer.disconnect() }
    }, { rootMargin: '500px' })
    const visObserver = new IntersectionObserver(([entry]) => {
      setVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= .3))
    }, { threshold: [.3] })
    nearObserver.observe(node)
    visObserver.observe(node)
    return () => { nearObserver.disconnect(); visObserver.disconnect() }
  }, [reduce])
  useEffect(() => {
    if (!near || reduce || !graphics.current) return
    let current = true
    const images = Array.from(graphics.current.querySelectorAll('img'))
    void Promise.all(images.map(img => img.decode())).then(() => {
      if (current) setReady(true)
    }).catch(() => { /* Keep the unmodified board if any source layer fails. */ })
    return () => { current = false }
  }, [near, reduce])
  useEffect(() => {
    if (ready && visible && !reduce) setStarted(true)
  }, [ready, visible, reduce])

  return (
    <div className={`syrius-home-motion${embedded ? ' syrius-home-motion--embedded' : ''}`}
      ref={host} data-gallery-open-live={embedded ? undefined : ''} data-syrius-ready={ready}
      aria-hidden={embedded || undefined}
      data-syrius-started={started} data-syrius-visible={visible}
      style={embedded ? undefined : { aspectRatio: `${image.width} / ${image.height}` }}>
      {!embedded && <img className="syrius-home-motion__original" src={image.src} alt={image.alt} width={image.width} height={image.height}
        draggable={false} loading={preview ? 'eager' : 'lazy'} decoding="async" />}
      {!embedded && <span className="syrius-board-prompt"><span>观看首页入场动效</span></span>}
      {!embedded && !ready && <EmptySend style={pos(emptySendBox)} />}
      {near && !reduce && <div className="syrius-home-motion__layers" ref={graphics} aria-hidden="true">
        <img className="syrius-home-motion__clean" src={boardLayers + 'clean.webp'} alt="" draggable={false} />
        <div className="syrius-home-motion__shadow" style={pos(idleShadowBox)} />
        <div className="syrius-home-motion__robot syrius-home-motion__part" style={pos(idleRobotBox)}>
          <div className="syrius-home-motion__robot-rest">
            <img src={root + 'idle-body.webp'} alt="" draggable={false} />
            <div className="syrius-home-motion__robot-head">
              <img src={root + 'idle-head.webp'} alt="" draggable={false} />
              <div className="syrius-home-motion__robot-gaze">
                <img className="syrius-home-motion__robot-eye" src={root + 'idle-eye-1.webp'} alt="" draggable={false} />
                <img className="syrius-home-motion__robot-eye" src={root + 'idle-eye-2.webp'} alt="" draggable={false} />
              </div>
            </div>
          </div>
          {!embedded && <div className="syrius-home-motion__robot-wave">
            <img className="syrius-home-motion__arm" src={root + 'wave-arm.webp'} alt="" draggable={false} />
            <img src={root + 'wave-body.webp'} alt="" draggable={false} />
          </div>}
        </div>
        {!embedded && <span className="syrius-home-motion__hello syrius-home-motion__part" lang="en"
          style={pos([557, 342, 643, 382])}>Hello!</span>}
        <img className="syrius-home-motion__preload" src={root + 'slogan-mask.webp'} alt="" draggable={false} />
        <span className="syrius-home-motion__slogan syrius-home-motion__part"
          style={{ ...pos([445, 442, 677, 483]), '--syrius-glint-mask': `url("${root}slogan-mask.webp")` } as CSSProperties} />
        {layers.map(([id, box]) => id === 'field' && !embedded ?
          <div key={id} className="syrius-home-motion__entrance syrius-home-motion__part syrius-home-motion__field" data-syrius-layer={id} style={pos(box)}>
            <img src={boardLayers + id + '.webp'} alt="" draggable={false} />
            <EmptySend style={{ left: '91.1336%', top: '54.9784%', width: '3.95623%', height: '20.3463%' }} />
          </div> : <img key={id} className="syrius-home-motion__entrance syrius-home-motion__part"
            src={boardLayers + id + '.webp'} data-syrius-layer={id} style={pos(box)} alt="" draggable={false} />)}
        <svg className="syrius-home-motion__field-glow syrius-home-motion__part" style={pos([82.5, 502.75, 927.5, 643.25])}
          viewBox="0 0 845 140.5" aria-hidden="true">
          <g className="syrius-home-motion__glow-halo">
            {trail.map((style, index) => <rect key={index} x=".65" y=".65" width="843.7" height="139.2" rx="24" pathLength="100" style={style} />)}
          </g>
          <g className="syrius-home-motion__glow-ribbon">
            {trail.map((style, index) => <rect key={index} x=".65" y=".65" width="843.7" height="139.2" rx="24" pathLength="100" style={style} />)}
          </g>
        </svg>
      </div>}
    </div>
  )
}

export function SyriusHomeMotionPreview({ image }: { image: Board }) {
  return <ProjectMotionGuide id="syrius-preview-homemotion" label="Syrius 首页" kind="replay" preview thumbnails={{ replay: image.src }}><SyriusHomeMotion image={image} preview /></ProjectMotionGuide>
}
