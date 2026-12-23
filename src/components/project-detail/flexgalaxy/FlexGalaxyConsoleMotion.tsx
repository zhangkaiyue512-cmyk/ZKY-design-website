import { useLegacyArtworkUnit } from '../useLegacyArtworkUnit'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { ProjectImage } from '../../../data/project-details/types'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import { flexGalaxyReplayThumb } from './FlexGalaxyInteractionGuide'
import layerBounds from './console-motion-bounds.json'
import './console-motion.css'

const pages = {
  '8072:403645': { page: '31', id: 'fg-dual-role', description: '重看双工作台' },
  '8072:403853': { page: '32', id: 'fg-ops-console', description: '重看指标与任务' },
  '8072:404270': { page: '33', id: 'fg-maint-console', description: '重看设备状态' },
} as const
export function isFlexGalaxyConsoleMotion(node?: string) {
  return node !== undefined && Object.prototype.hasOwnProperty.call(pages, node)
}

type Box = readonly number[]
type Art = ProjectImage | GalleryImage
const base = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/console-motion/`
const origins: Record<string, Record<string, Box>> = {
  '32': { tasks: [93.90, 664.40, 750.57, 62.08], beam: [919, 338, 681, 171], kpi1: [914, 341, 211, 98], kpi2: [1138, 341, 212, 98], kpi3: [1362, 341, 212, 98] },
  '33': { card: [78, 430, 578, 142] },
}

function placement(box: Box, logical: Box, origin?: Box): CSSProperties {
  const [x, y, w, h] = box
  const [lx, ly, lw, lh] = logical
  return {
    left: `${100 * x / 1920}%`, top: `${100 * y / 1080}%`,
    width: `${100 * w / 1920}%`, height: `${100 * h / 1080}%`,
    ...(origin ? {
      '--console-from-x': `${100 * (origin[0] - lx) / w}%`,
      '--console-from-y': `${100 * (origin[1] - ly) / h}%`,
      '--console-from-scale-x': origin[2] / lw,
      '--console-from-scale-y': origin[3] / lh,
      transformOrigin: `${100 * (lx - x) / w}% ${100 * (ly - y) / h}%`,
    } : {}),
  } as CSSProperties
}

export function FlexGalaxyConsoleMotion({ image, slot }: { image: Art; slot?: string }) {
  const config = pages[image.sourceNode as keyof typeof pages]
  const stage = useRef<HTMLDivElement>(null)
  useLegacyArtworkUnit(stage, '--fg-console-unit')
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [run, setRun] = useState(0)
  const page = config.page
  const asset = (name: string) => {
    const variant = page === '31' ? (name === 'ops' || name === 'maint' ? '-keynote-hd-alpha' : '-keynote-hd') : (name === 'base' || (page === '33' && name === 'card')) ? '-figma-hd' : ''
    return base + page + '-' + name + variant + '.webp'
  }
  useEffect(() => {
    const element = stage.current
    if (!element || visible) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setVisible(true)
    }, { threshold: 0.4 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [visible])

  useEffect(() => {
    if (!visible || ready || failed || !stage.current) return
    let active = true
    const imgs = [...stage.current.querySelectorAll<HTMLImageElement>('img[data-console-asset]')]
    void Promise.all(imgs.map(img => img.decode())).then(
      () => { if (active) setReady(true) },
      () => { if (active) setFailed(true) },
    )
    return () => { active = false }
  }, [visible, ready, failed, run])

  const artwork = (
    <div className="fg-console-motion" data-console-page={page} data-running={visible && ready}
      data-failed={failed} ref={stage} role="img" aria-label={image.alt}>
      <img className="fg-console-motion__base" data-console-asset src={asset('base')} alt=""
        loading={visible ? 'eager' : 'lazy'} decoding="async" width="1920" height="1080" />
      {failed && <img className="fg-console-motion__fallback" src={image.src} alt="" />}
      <div className="fg-console-motion__sequence" key={run} aria-hidden="true">
        {page === '32' && <span className="fg-console-motion__glass"
          style={placement(layerBounds['32'].mist.bounds, layerBounds['32'].mist.logical)} />}
        {Object.entries(layerBounds[page]).map(([name, { bounds, logical }]) => (
          <img className="fg-console-motion__layer" data-console-asset data-layer={name} key={name}
            src={asset(name)} alt="" draggable={false}
            style={placement(bounds, logical, origins[page]?.[name])}
            loading={visible ? 'eager' : 'lazy'} decoding="async" />
        ))}
      </div>
    </div>
  )

  return (
    <div className={slot ? 'detail-story__guided-artwork' : 'fg-gallery-demo'}>
      {slot ? <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{artwork}</ProjectGalleryFigure>
        : <div className="fg-gallery-demo__artwork">{artwork}</div>}
      <ProjectInteractionGuide id={config.id} label="工作台交互提示" actions={[{
        key: 'replay', title: '重新预览', src: flexGalaxyReplayThumb(page), crop: 'cover', description: config.description,
        run: () => {
          if (slot) stage.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
          setVisible(true)
          setRun(value => value + 1)
        },
      }]} />
    </div>
  )
}
