import { ProjectGalleryFigure, ProjectImageGallery, type GalleryImage } from '../ProjectImageGallery'
import { ProjectInteractionGuide, ProjectMotionGuide } from '../ProjectInteractionGuide'
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'
import { NciChapterNavigation } from '../nci/NciChapterNavigation'
import { BrandCrosshair } from '../../ui/BrandCrosshair'
import { ContentReveal } from '../../../motion/ContentReveal'
import { useProjectChapters } from '../../../motion/useProjectChapters'
import { nciDirectory, nciProjectAttributes } from '../../../data/project-details/nci'
import type { ProjectChapter } from '../../../data/project-details/types'
import '../../../styles/project-detail.css'
import { ProjectRecommendations } from '../ProjectRecommendations'
import { PortfolioReturn } from '../PortfolioReturn'
import { anchor, groups, motions, number } from './content'
import './nci-rebuild.css'

const asset = (name: string) => import.meta.env.BASE_URL + 'project-details/nci-rebuild/' + name
const all = groups.flatMap(group => group.items.map(item => ({...item, group:group.index})))
const pct = (part:number, whole:number) => (100 * part / whole) + '%'
const summaries = [
 '了解产品定位与核心界面。',
 '梳理项目目标、用户需求与信息架构。',
 '建立统一的界面规范。',
 '优化首页、投保、保单服务与适老化体验。',
 '展示交付成果与关键体验细节。',
]
const chapterIds = ['nci-overview','nci-strategy','nci-system','nci-experience','nci-outcome']
const nativeChapters: ProjectChapter[] = groups.map(group => ({
 id: chapterIds[group.index],
 title: group.title,
 summary: summaries[group.index],
 subsections: group.items.map(item => ({id:anchor(item.id),title:item.label,entries:[]})),
}))
const legacyAnchors = new Map<string, string>()
for (const item of nciDirectory) {
 const target = anchor(Number(item.assetId.split('-').pop()))
 legacyAnchors.set('long-image-nci-app-' + item.id, target)
 legacyAnchors.set(item.assetId, target)
}
const legacyChapterKeys = ['overview','strategy','guidelines','experience','delivery']
legacyChapterKeys.forEach((key,index)=>{
 legacyAnchors.set('nci-app-' + key, chapterIds[index])
})

const coverSizes = '(max-width: 767px) calc(100vw - 40px), (max-width: 1199px) calc(100vw - 64px), calc(min(100vw, 1699px) - 2 * clamp(32px, 3.767vw, 64px))'
const bodySizes = '(min-width: 1200px) calc(min(100vw, 1699px) - 248px - 2 * clamp(32px, 3.767vw, 64px) - clamp(32px, 2.825vw, 48px)), ' + coverSizes

function replayScreen(video: HTMLVideoElement | null) {
 if (!video) return
 if (video.readyState > 0) video.currentTime = 0
 // Invoke play directly in the click handler so Safari retains the user gesture.
 void video.play().catch(() => {})
}

function MotionScreen({id, videoRef}: {id:number; videoRef:RefObject<HTMLVideoElement | null>}) {
 const motion = motions[id]!
 const slot = useRef<HTMLDivElement>(null)
 const [playing,setPlaying] = useState(false)
 useEffect(() => {
  const m = window.matchMedia('(prefers-reduced-motion: reduce)')
  let inside = false
  const sync = () => {
   const video = videoRef.current
   if (!video) return
   if (inside && !m.matches) {
    if (video.paused && !video.ended) void video.play().catch(() => {})
   } else {
    video.pause()
   }
  }
  const observe = new IntersectionObserver(([entry]) => {
   const next = entry.isIntersecting && entry.intersectionRatio >= .12
   if (inside === next) return
   inside = next
   sync()
  }, {threshold:[0,.12]})
  if (slot.current) observe.observe(slot.current)
  m.addEventListener('change',sync)
  return () => { observe.disconnect(); m.removeEventListener('change',sync) }
 },[videoRef])
 const [x,y,w,h] = motion.clip
 const [vx,vy,vw,vh] = motion.rect
 const mask = 'url("' + asset(motion.mask+'.svg') + '")'
 return <div ref={slot} aria-hidden="true" className="ncir-screen" style={{
  left:pct(x,3840),top:pct(y,2160),width:pct(w,3840),height:pct(h,2160),
  maskImage:mask,WebkitMaskImage:mask,
 }}>
  <video ref={videoRef} muted playsInline loop={motion.loop} preload="none" data-motion={number(id)}
    onPlaying={() => setPlaying(true)} onError={() => setPlaying(false)}
    style={{left:pct(vx-x,w),top:pct(vy-y,h),width:pct(vw,w),height:pct(vh,h),opacity:playing?1:0}}
    src={asset(number(id)+'-motion.mp4')}/>
 </div>
}

function NciMotionPreview({image}: {image: GalleryImage}) {
 const id = Number(image.id)
 const video = useRef<HTMLVideoElement>(null)
 return <ProjectMotionGuide id={'nci-preview-'+image.id} label={image.alt} kind="replay" preview onReplay={() => replayScreen(video.current)} thumbnails={{ replay: asset(number(id)+'-1920.webp') }}>
  <div className="ncir-art ncir-art--preview">
   <img src={image.previewSrc ?? image.src} alt={image.alt} width={image.width} height={image.height} decoding="async"/>
   <MotionScreen id={id} videoRef={video}/>
  </div>
 </ProjectMotionGuide>
}

const galleryImages: GalleryImage[] = all.map(({id, label}) => ({
 id: number(id), alt: label, pageLabel: number(id)+' / 16', width: 1920, height: 1080, landscapeReplayGutter: true,
 src: asset(number(id)+'-1920.webp'), previewSrc: asset(number(id)+'-3840.webp'),
 LongPreview: motions[id] ? NciMotionPreview : undefined,
}))

function Board({id,label}: {id:number;label:string}) {
 const cover = id===1
 const code = number(id)
 const video = useRef<HTMLVideoElement>(null)
 return <div id={anchor(id)} data-chapter-anchor tabIndex={-1} data-ncir-anchor={id} className={'ncir-board'+(cover?' ncir-cover detail-cover':' detail-story__subsection')}>
  <ProjectGalleryFigure imageId={code} frameClassName="ncir-art" eager={cover} showPageNumber={!cover} useStandardCaption renderArtwork={({ zoom }) => <>
   <img width={1920} height={1080} src={asset(code+'-1920.webp')}
    srcSet={asset(code+'-1920.webp')+' 1920w, '+asset(code+'-3840.webp')+' 3840w'}
    sizes={cover?coverSizes:bodySizes}
    loading={cover?'eager':'lazy'} fetchPriority={cover?'high':'auto'} decoding="async" alt={label}/>
   {motions[id] && <MotionScreen id={id} videoRef={video}/>}
   {zoom}
  </>}/>
  {motions[id] && <ProjectInteractionGuide id={'nci-' + code} label={label + '交互提示'} actions={[
   {key:'replay',title:'重播演示',description:'重看手机动效',run:()=>replayScreen(video.current)},
  ]}/>}
 </div>
}

export function NciRebuiltPage() {
 const body=useRef<HTMLDivElement>(null)
 const { hash }=useLocation()
 const reading=useProjectChapters(nativeChapters,body)
 useLayoutEffect(()=>{
  const id=hash.slice(1)
  if(!id)return
  const frame=requestAnimationFrame(()=>{
   document.getElementById(legacyAnchors.get(id) ?? id)?.scrollIntoView({behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[hash])
 return <ProjectImageGallery images={galleryImages}><article className="project-detail ncir" data-project="nci-app" aria-labelledby="project-detail-title">
  <div className="detail-inset">
   <header className="detail-intro">
    <PortfolioReturn className="detail-intro__back ui-button-trigger"/>
    <ContentReveal as="p" className="detail-intro__category" distance={0}>移动端产品设计</ContentReveal>
    <div className="detail-intro__layout">
     <ContentReveal as="h1" id="project-detail-title" tabIndex={-1}>掌上新华</ContentReveal>
     <BrandCrosshair className="detail-intro__marker"/>
     <div className="detail-intro__copy">
      <ContentReveal as="p" className="detail-intro__subtitle" delayMs={45}>保险服务平台体验升级</ContentReveal>
      <ContentReveal as="p" className="detail-intro__description" distance={0} delayMs={90}>以寿险业务为主体，围绕健康、养老及财富管理等服务，打造以客户为中心的线上保险服务平台。</ContentReveal>
     </div>
    </div>
    <ContentReveal as="dl" className="detail-intro__attributes" distance={0}>
     {nciProjectAttributes.map(({ label, value }) => (
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
     ))}
    </ContentReveal>
   </header>
   <div id={chapterIds[0]} data-chapter-anchor tabIndex={-1} className="ncir-hero">
    <Board id={1} label="项目概览"/>
   </div>
   <div className="detail-body" ref={body}>
    <aside className="detail-rail"><NciChapterNavigation chapters={nativeChapters} reading={reading}/></aside>
    <div className="detail-story">
     {groups.map(g=>{
      const sectionId=g.index===0?'nci-overview-body':chapterIds[g.index]
      return <section key={g.title} id={sectionId} data-chapter-anchor tabIndex={-1}
        aria-labelledby={sectionId+'-heading'} className="detail-story__chapter">
       <div className="detail-story__chapter-heading">
        <ContentReveal as="span" distance={0}>PART {number(g.index+1)}</ContentReveal>
        <ContentReveal as="h2" id={sectionId+'-heading'} delayMs={45}>{g.title}</ContentReveal>
       </div>
       {g.items.filter(item=>item.id!==1).map(item=><Board key={item.id} {...item}/>)}
      </section>
     })}
    </div>
   </div>
  </div>
  <ProjectRecommendations slug="nci-app" />
 </article></ProjectImageGallery>
}
