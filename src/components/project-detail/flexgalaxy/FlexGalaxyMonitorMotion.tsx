import { useLegacyArtworkUnit } from '../useLegacyArtworkUnit'
import { flexGalaxyReplayThumb } from './FlexGalaxyInteractionGuide'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'
import type { ProjectImage } from '../../../data/project-details/types'
import './monitor-motion.css'

export const monitorMotionNode = '8072:399519'
const folder = import.meta.env.BASE_URL + 'project-details/flexgalaxy-ai/monitor-motion/'
const originalArt: Record<string, string> = {
  base: 'background-figma-original-2x',
  heading: 'heading-figma-layer-2x',
  left: 'left-figma-layer-2x',
  map: 'map-figma-layer-2x',
  caption2: 'caption2-figma-layer-2x',
  caption3: 'caption3-figma-layer-2x',
  f1: 'device-list-original-2x',
  card: 'device-details-original-2x',
}
const files = ['base', 'heading', 'left', 'map', 'caption2', 'caption3', 'f1', 'card']
const art = (file: string) => folder + (originalArt[file] ?? file) + '.webp'
const posterWidths = [960, 1440, 2560, 3840]
const posterArt = (width: number) => folder + 'poster-original-' + width + '.webp'
const posterSet = posterWidths.map(width => posterArt(width) + ' ' + width + 'w').join(', ')
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `calc(${x / 19.2} * var(--fg28-unit))`, top: `calc(${y / 19.2} * var(--fg28-unit))`, width: `calc(${w / 19.2} * var(--fg28-unit))`, height: `calc(${h / 19.2} * var(--fg28-unit))`,
})
function layer(file: string, cls: string, x: number, y: number, w: number, h: number) {
  return <img className={'fg28__art ' + cls} src={art(file)} style={box(x, y, w, h)} alt="" draggable={false} />
}
// Exact native Figma groups: 8072:401135, 8072:401138, 8072:401131.
const calloutArt = (index: number) => folder + 'callout-figma-native-' + (index + 1) + '.svg'
const callouts = [
  { x: 403, y: 318.738, width: 257, height: 86, reveal: 'M 649.53 389.98 C 627.5 288 460 310 403 371' },
  // Move the native 02 layer as a whole by 7 design px: its original arrowhead touches the last text line.
  { x: 1057, y: 249.77, width: 129, height: 352, reveal: 'M 1175.53 586.98 C 1188.5 441.5 1148.5 240.5 1057 256.5' },
  { x: 1532, y: 245.359, width: 92, height: 156, reveal: 'M 1613.53 386.48 C 1607 280.5 1575.5 266 1532 246.5' },
]
function Callouts() {
  const uid = useId()
  const key = (n: number) => uid + '-draw-' + n
  return <svg className="fg28__callouts" viewBox="0 0 1920 1080" aria-hidden="true">
    <defs>
      {callouts.map(({ reveal }, i) => <mask key={i} id={key(i)} x="0" y="0" width="1920" height="1080" maskUnits="userSpaceOnUse">
        {/* This stroke only reveals the exported SVG, never replaces visible Figma ink. */}
        <path className={'fg28__draw fg28__draw--' + (i + 1)} d={reveal} pathLength="1" fill="none" stroke="white" strokeWidth="44" strokeLinecap="round" />
        <rect className={'fg28__callout-finish fg28__draw--' + (i + 1)} width="1920" height="1080" fill="white" />
      </mask>)}
    </defs>
    {callouts.map(({ reveal: _, ...bounds }, i) => <image key={i} href={calloutArt(i)} {...bounds} mask={'url(#' + key(i) + ')'} />)}
  </svg>
}

export function FlexGalaxyMonitorMotion({ image, slot }: { image: ProjectImage | GalleryImage; slot?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  useLegacyArtworkUnit(stage, '--fg28-unit')
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (!stage.current || visible) return
    const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) setVisible(true) }, { threshold: .35 })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [visible])
  useEffect(() => {
    if (!visible || ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let active = true
    void Promise.all([...files.map(art), ...callouts.map((_, i) => calloutArt(i))].map(src => {
      const img = new Image()
      img.src = src
      return img.decode()
    })).then(() => { if (active) setReady(true) }).catch(() => { /* keep the original static poster */ })
    return () => { active = false }
  }, [visible, ready])

  const artwork = <div className="fg28" ref={stage} data-guide-stage="" data-playing={ready}>
    {!ready ? <img className="fg28__poster" src={posterArt(1440)} srcSet={posterSet} sizes={image.sizes || '(max-width: 720px) 100vw, 75vw'} alt={image.alt} width={1920} height={1080} loading={slot ? 'lazy' : 'eager'} decoding="async" />
      : <div className="fg28__sequence" key={run} role="img" aria-label={image.alt}>
        {layer('base', 'fg28__base', 0, 0, 1920, 1080)}
        {layer('heading', 'fg28__heading', 0, 29, 1920, 126)}
        {layer('left', 'fg28__left', 80, 180, 519, 845)}
        {layer('caption2', 'fg28__caption', 823, 151, 504, 100)}
        {layer('caption3', 'fg28__caption', 1360, 151, 504, 100)}
        {layer('map', 'fg28__map', 613, 283, 1307, 797)}
        <div className="fg28__glass fg28__glass--f1 fg28__timing--f1" style={box(732, 401, 236, 799)} />
        <div className="fg28__lift fg28__timing--f1" style={box(638, 383, 280, 760.3)}>
          {layer('f1', 'fg28__native-shadow', -24, -8, 328, 705)}
          {layer('f1', 'fg28__face fg28__face--f1', -24, -8, 328, 705)}
        </div>
        <div className="fg28__glass fg28__glass--card fg28__timing--card" style={box(1604, 380.5, 301, 404)} />
        <div className="fg28__lift fg28__timing--card" style={box(1601, 377, 268, 334.48)}>
          {layer('card', 'fg28__native-shadow', -24, -8, 343, 622)}
          {layer('card', 'fg28__face fg28__face--card', -24, -8, 343, 622)}
        </div>
        <Callouts />
      </div>}
  </div>
  return <div className={slot ? 'detail-story__guided-artwork' : 'fg-gallery-demo'}>
    {slot ? <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{artwork}</ProjectGalleryFigure>
      : <div className="fg-gallery-demo__artwork">{artwork}</div>}
    <ProjectInteractionGuide id="fg-monitor-motion" label="运行监控交互提示" actions={[{
      key: 'replay', title: '重新预览', src: flexGalaxyReplayThumb('28'), crop: 'cover', description: '重看监控步骤',
      run: () => {
        if (slot) stage.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
        setVisible(true)
        setRun(value => value + 1)
      },
    }]} />
  </div>
}
