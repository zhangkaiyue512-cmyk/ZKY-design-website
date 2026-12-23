import { useLegacyArtworkUnit } from '../useLegacyArtworkUnit'
import { flexGalaxyReplayThumb } from './FlexGalaxyInteractionGuide'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'
import type { ProjectImage } from '../../../data/project-details/types'
import bounds from './map-setup-bounds.json'
import './map-setup-motion.css'

export const mapSetupNode = '8072:395066'
const base = import.meta.env.BASE_URL + 'project-details/flexgalaxy-ai/map-setup/'
const steps = [['mapLabel','mapScreen'],['uploadScreen','uploadArrow'],['site'],['link']]
const flowCuts = [[0,73],[73,301],[301,610],[610,937]]
const names = Object.keys(bounds)
function layerPosition(name: string): CSSProperties {
  const [x,y,w,h]=(bounds as Record<string, number[]>)[name]
  return {left:(x/19.2)+'%',top:(y/10.8)+'%',width:(w/19.2)+'%',height:(h/10.8)+'%'}
}
function art(name: string, cls = '', style?: CSSProperties) {
  return <img className={'fg12__layer '+cls} src={base+name+'.webp'} style={{...layerPosition(name),...style}} alt="" aria-hidden="true" loading="eager" decoding="async" />
}
export function FlexGalaxyMapSetupMotion({ image, slot }: { image: ProjectImage | GalleryImage; slot?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  useLegacyArtworkUnit(stage, '--fg12-unit')
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (!stage.current || visible) return
    const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) setVisible(true) }, { threshold:.35, rootMargin:'0px' })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [visible])
  useEffect(() => {
    if (!visible || ready || failed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let active = true
    void Promise.all(names.map(name => {
      const asset = new Image()
      asset.src = base+name+'.webp'
      return asset.decode()
    })).then(() => { if (active) setReady(true) }).catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [visible, ready, failed])

  const artwork = <div className="fg12" ref={stage} data-guide-stage="" data-playing={visible && ready} data-failed={failed}>
    {visible && !ready && !failed && <div className="fg12__pending" aria-hidden="true">{art('background')}{art('header')}</div>}
    {(!ready || failed) && <img className={'fg12__fallback'+(failed || !visible?'':' fg12__fallback--pending')} src={image.src} srcSet={image.srcSet}
      sizes={image.sizes} alt={image.alt} width={1920} height={1080} loading={slot?'lazy':'eager'} decoding="async" />}
    {ready && <div className="fg12__sequence" key={run} role="img" aria-label={image.alt}>
      {art('background')}
      {art('panel','fg12__compare-panel')}{art('header')}
      <div className="fg12__before">
        {art('headTitle')}{art('headCopy')}{art('flowOutline')}
        {steps.map((layers,i) => <div className="fg12__reveal" key={i} style={{'--phase':Math.max(0,i - 1)} as CSSProperties}>
          {layers.map(name => <span key={name}>{art(name,'fg12__step')}</span>)}
          {art('flow','fg12__flow',{clipPath:'inset(0 '+(100-flowCuts[i][1]/9.37)+'% 0 '+(flowCuts[i][0]/9.37)+'%)'})}
        </div>)}
      </div>
      <div className="fg12__after">{art('afterTitle')}{art('afterCopy')}{art('afterBody')}</div>
      {art('rightBefore','fg12__right-before')}
      {art('rightAfter','fg12__right-after')}
    </div>}
  </div>
  return <div className={slot?'detail-story__guided-artwork':'fg-gallery-demo'}>
    {slot ? <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{artwork}</ProjectGalleryFigure>
      : <div className="fg-gallery-demo__artwork">{artwork}</div>}
    <ProjectInteractionGuide id="fg-map-setup" label="地图配置交互提示" actions={[{
      key:'replay', title:'重新预览', src: flexGalaxyReplayThumb('12'), crop: 'cover', description:'重看新旧流程',
      run:() => {
        if (slot) stage.current?.scrollIntoView({block:'nearest',behavior:'instant'})
        setVisible(true); setRun(value=>value+1)
      },
    }]} />
  </div>
}
