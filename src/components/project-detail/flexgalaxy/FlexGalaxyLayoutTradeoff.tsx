import { flexGalaxyReplayThumb } from './FlexGalaxyInteractionGuide'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'
import type { ProjectImage } from '../../../data/project-details/types'
import './layout-tradeoff.css'

export const layoutTradeoffNode = '8072:389510'
const assets = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/layout-tradeoff/`

type Layer = readonly [name: string, x: number, y: number, width: number, height: number]
// These bounds are the original Figma artboard render bounds, including native shadows.
const backdrop: Layer[] = [
  ['base', 0, 0, 1920, 1080],             // 8072:389511 + original artboard fill
  ['header', 0, 30, 1920, 126],          // 8072:390586
]
const options: Layer[] = [
  ['a', 80, 188, 500, 382],              // 8072:390588
  ['b', 80, 594, 500, 382],              // 8072:391780
]
const finalScheme: Layer[] = [
  ['badge', 641, 188, 184, 32],          // 8072:393082
  ['copy', 641, 236, 1205, 89],          // 8072:393083
  ['console', 608, 337, 1269, 739],      // 8072:393087
]
const relationships: Layer[] = [['relationship', 1419, 188, 426, 98]] // 8072:394296
const heading: Layer[] = [
  ['stroke', 1176, 104, 218, 81],        // 8072:394314
  ['conclusion', 1219, 119, 610, 37],    // 8072:394315
]

function bounds(x: number, y: number, w: number, h: number): CSSProperties {
  return { left: `${x / 19.2}%`, top: `${y / 10.8}%`, width: `${w / 19.2}%`, height: `${h / 10.8}%` }
}

export function FlexGalaxyLayoutTradeoff({ image, slot }: { image: ProjectImage | GalleryImage; slot?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [run, setRun] = useState(0)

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
    if (!visible || loaded || !stage.current) return
    let current = true
    const images = [...stage.current.querySelectorAll('img')]
    void Promise.allSettled(images.map(img => img.decode())).then(() => { if (current) setLoaded(true) })
    return () => { current = false }
  }, [visible, loaded])

  const artLayer = ([name, x, y, width, height]: Layer, cls = '') => (
    <img key={name} className={`fg14-layout__layer ${cls}`} data-layer={name}
      src={assets + name + '.webp'} width={width} height={height} alt="" aria-hidden="true"
      style={bounds(x, y, width, height)} loading={slot && !visible ? 'lazy' : 'eager'} decoding="async" />
  )

  const art = (
    <div className="fg14-layout" ref={stage} role="img" aria-label={image.alt} data-running={visible && loaded}>
      {backdrop.map(layer => artLayer(layer))}
      <div className="fg14-layout__sequence" key={run}>
        <div className="fg14-layout__result">{finalScheme.map(layer => artLayer(layer))}</div>
        <div className="fg14-layout__relationship">{relationships.map(layer => artLayer(layer))}</div>
        <div className="fg14-layout__conclusion">{heading.map(layer => artLayer(layer))}</div>
        {options.map(layer => artLayer(layer, `fg14-layout__card fg14-layout__card--${layer[0]}`))}
      </div>
    </div>
  )
  return (
    <div className={slot ? 'detail-story__guided-artwork' : 'fg-gallery-demo'}>
      {slot ? <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{art}</ProjectGalleryFigure>
        : <div className="fg-gallery-demo__artwork">{art}</div>}
      <ProjectInteractionGuide id="fg-layout-tradeoff" label="布局取舍交互提示" actions={[{
        key: 'replay', title: '重新预览', src: flexGalaxyReplayThumb('14'), crop: 'cover', description: '重看三栏布局',
        run: () => {
          if (slot) stage.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
          setVisible(true)
          setRun(value => value + 1)
        },
      }]} />
    </div>
  )
}
