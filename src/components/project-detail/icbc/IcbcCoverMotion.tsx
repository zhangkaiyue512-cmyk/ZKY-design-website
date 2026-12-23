import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'
import { IcbcSourceChartMotion } from './IcbcSourceChartMotion'
import '../flexgalaxy/flexgalaxy-gallery-preview.css'
import '../../../styles/project-icbc-cover.css'

const media = import.meta.env.BASE_URL + 'project-details/icbc-bigdata/motion/'
const places = [
  { id: 'paris', title: '法国 · 巴黎', en: 'PARIS, FRANCE', branch: '中国工商银行巴黎分行', lat: 48.87, lon: 2.33 },
  { id: 'beijing', title: '中国 · 北京', en: 'BEIJING, CHINA', branch: '中国工商银行总行', lat: 39.91, lon: 116.35 },
  { id: 'tokyo', title: '日本 · 东京', en: 'TOKYO, JAPAN', branch: '中国工商银行东京分行', lat: 35.67, lon: 139.76 },
  { id: 'martinez', title: '阿根廷 · 马丁内斯', en: 'MARTÍNEZ, ARGENTINA', branch: '中国工商银行阿根廷网点', lat: -34.49, lon: 301.5 },
  { id: 'luxembourg', title: '卢森堡 · 卢森堡市', en: 'LUXEMBOURG', branch: '中国工商银行欧洲总部', lat: 49.61, lon: 6.13 },
  { id: 'hongkong', title: '中国香港 · 天后', en: 'HONG KONG', branch: '中国工商银行（亚洲）网点', lat: 22.28, lon: 114.19 },
  { id: 'shanghai', title: '中国 · 上海外滩', en: 'SHANGHAI, CHINA', branch: '中国工商银行外滩大楼', lat: 31.24, lon: 121.49 },
] as const
// Three stable frames. The geographic pins rotate; the photo frames never move.
const photoSlots = [[667,447],[1135,526],[667,611]] as const

type Point2 = readonly [number,number]
type Segment = readonly [Point2,Point2]
type Route = {points: Point2[]; key: string; score: number}
const boxFor = (slot:number, pad=0) => {
  const [x,y]=photoSlots[slot]
  return [x-78-pad,y-49-pad,x+78+pad,y+49+pad] as const
}
const inside = ([x,y]:Point2,[l,t,r,b]:readonly number[]) => x>=l && x<=r && y>=t && y<=b
const length = ([a,b]:Segment) => Math.hypot(a[0]-b[0],a[1]-b[1])
const segments = (points:Point2[]):Segment[] => points.slice(1).map((pt,i)=>[points[i],pt])
function crosses([a,b]:Segment,[c,d]:Segment) {
  const turn=(p:Point2,q:Point2,r:Point2)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
  if (Math.max(a[0],b[0])<Math.min(c[0],d[0]) || Math.max(c[0],d[0])<Math.min(a[0],b[0]) || Math.max(a[1],b[1])<Math.min(c[1],d[1]) || Math.max(c[1],d[1])<Math.min(a[1],b[1])) return false
  return turn(a,b,c)*turn(a,b,d)<=0 && turn(c,d,a)*turn(c,d,b)<=0
}
function hitsBox(seg:Segment,box:readonly [number,number,number,number]) {
  const [l,t,r,b]=box
  const vertices:Point2[]=[[l,t],[r,t],[r,b],[l,b]]
  return seg.some(p=>inside(p,box)) || vertices.some((v,i)=>crosses(seg,[v,vertices[(i+1)%4]]))
}
function leaderChoices(start:Point2,slot:number,used:number[],prior?:string) {
  const own=boxFor(slot), [l,,r]=own, [,y]=photoSlots[slot]
  if(inside(start,own)) return []
  const facing=slot===1?l:r, out=slot===1?-1:1
  const routes:Route[]=[]
  function add(points:Point2[], key:string, penalty:number) {
    const sections=segments(points)
    if(sections.some(s=>hitsBox(s,boxFor(slot,-1))))return
    if(sections.some(s=>used.some(other=>other!==slot&&hitsBox(s,boxFor(other,5)))))return
    routes.push({points,key,score:sections.reduce((n,s)=>n+length(s),0)+penalty+(prior&&prior!==key?17:0)})
  }
  // The docking point never moves: right center for left slots, left center for right.
  // A short fixed horizontal finish keeps the connection clear as the map pin moves.
  const end:Point2=[facing,y]
  for(const tail of [20,12,30,42,8,53]) {
    const elbow:Point2=[facing+out*tail,y]
    if((start[0]-elbow[0])*out<0)continue
    add([start,elbow,end],'center-'+tail,Math.abs(20-tail)*.48)
  }
  // Near the very edge of the sphere a direct connection is preferable to a detour.
  if((start[0]-facing)*out>0)add([start,end],'center-direct',38)
  // Keep that same end point if another photo blocks the direct path. Only the
  // short section between the pin and the fixed horizontal port may detour.
  const port:Point2=[facing+out*13,y]
  for(const [i,lane] of [385,470,502,533,561,594,666,690].entries()){
    const corner:Point2=[port[0],lane]
    if(Math.abs(start[1]-lane)<.01||Math.abs(port[1]-lane)<.01)continue
    add([start,corner,port,end],'side-corner-'+i,122)
    add([start,[start[0],lane],corner,port,end],'side-lane-'+i,211)
  }
  for(const [i,n] of [9,24,46].entries()){
    const wide:Point2=[facing+out*n,y]
    for(const v of [-1,1]){
      const corner:Point2=[wide[0],y+v*24]
      add([start,corner,wide,end],'side-short-'+i+':'+v,75)
    }
  }
  return routes.sort((a,b)=>a.score-b.score)
}
function pickLeaders(items:{slot:number;options:Route[]}[]) {
  const chosen=new Map<number,Route>(), occupied:Segment[]=[]
  let best=new Map<number,Route>(),optimum=Infinity
  function visit(i:number,cost:number) {
    if(cost>=optimum)return
    if(i===items.length) { optimum=cost;best=new Map(chosen);return }
    const {slot,options}=items[i]
    for(const option of options) {
      const edges=segments(option.points)
      if(edges.some(s=>occupied.some(o=>crosses(s,o))))continue
      occupied.push(...edges);chosen.set(slot,option)
      visit(i+1,cost+option.score)
      chosen.delete(slot);occupied.splice(-edges.length,edges.length)
    }
    visit(i+1,cost+1800)
  }
  visit(0,0)
  return best
}

const times = [0, 4.8, 8.3, 15.1, 20.1]
const rad = Math.PI / 180
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const smooth = (v: number) => (v = clamp(v), v * v * (3 - 2 * v))
const lerp = (a: number, b: number, f: number) => a + (b - a) * f

type Art = Pick<GalleryImage, 'src' | 'alt' | 'width' | 'height'>

export function IcbcCoverMotion({ image, preview = false }: { image: Art; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const markers = useRef<(SVGGElement | null)[]>([])
  const photosByIndex = useRef<(HTMLDivElement | null)[]>([])
  const [selected, setSelected] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [locations, setLocations] = useState<number[]>([-1,-1,-1])
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = host.current
    if (!el || CSS.supports('width', '1cqw')) return
    const sync = () => el.style.setProperty('--icbc-cqw', `${el.clientWidth / 100}px`)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const el = host.current, surface = canvas.current
    if (!el || !surface || reduced) return
    const ctx = surface.getContext('2d', { alpha: true })
    if (!ctx) return
    const size = surface.width, radius = size / 2 - 1
    const frame = ctx.createImageData(size, size)
    // Precompute screen-space normals. The satellite map rotates in longitude, not as a flat image.
    const points: { i: number; x: number; y: number; z: number }[] = []
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const nx = (x - size / 2 + .5) / radius, ny = (size / 2 - y - .5) / radius
      const r2 = nx * nx + ny * ny
      if (r2 < 1) points.push({ i: (y * size + x) * 4, x: nx, y: ny, z: Math.sqrt(1 - r2) })
    }
    const bitmap = new Image()
    bitmap.src = media + 'earth.png'
    const photos = places.map(place => { const i = new Image(); i.src = media + place.id + '.jpg'; return i })
    let live = true, visible = false, start = 0, raf = 0, elapsed = 0, previous = 0, lastPaint = -Infinity, active = 0, complete = false
    let texture: ImageData | undefined
    let assignments: number[] = [-1,-1,-1]
    const leaderKeys = new Map<number,string>()
    const draw = (latitude: number, longitude: number) => {
      if (!texture) return
      const pitch = latitude * rad, sin = Math.sin(pitch), cos = Math.cos(pitch)
      const { data, width, height } = texture
      const out = frame.data
      for (const { i, x, y, z } of points) {
        const fy = y * cos + z * sin
        const fxz = z * cos - y * sin
        const u = ((Math.atan2(x, fxz) / (2 * Math.PI) + longitude / 360 + 1.5) % 1)
        const v = .5 - Math.asin(Math.max(-1, Math.min(1, fy))) / Math.PI
        const j = (Math.min(height - 1, (v * height) | 0) * width + (u * width | 0)) * 4
        const glow = Math.pow(1 - z, 2.8) * 106
        const shade = .68 + .31 * Math.max(0, -.45 * x + .46 * y + .77 * z)
        out[i] = Math.min(255, data[j] * shade * .91 + glow * .19)
        out[i + 1] = Math.min(255, data[j + 1] * shade * 1.02 + glow * .82 + 15)
        out[i + 2] = Math.min(255, data[j + 2] * shade * 1.15 + glow + 42)
        out[i + 3] = clamp(z * 12) * 255
      }
      ctx.putImageData(frame, 0, 0)
    }
    const tick = (now: number) => {
      raf = 0
      if (!live || !visible || !texture || !start || complete) return
      if (previous) elapsed += Math.min(120, now - previous) / 1000
      previous = now
      const t = Math.min(elapsed, times[times.length - 1])
      const stops = times.length - 1
      let index = 0
      while (index + 1 < stops && t >= times[index + 1]) index++
      const from = places[index], to = places[(index + 1) % stops]
      const dt = t - times[index], len = times[index + 1] - times[index]
      const phase = smooth((dt - 1.15) / (len - 1.15))
      const phi = lerp(from.lat * .54, to.lat * .54, phase)
      const lambda = lerp(from.lon, to.lon + (index === stops - 1 ? 360 : 0), phase)
      const final = t >= times[times.length - 1]
      const arriving = phase > .71 || final
      const cardIndex = arriving ? (index + 1) % stops : index
      if (active !== cardIndex) { active = cardIndex; setSelected(cardIndex) }
      const pitch = phi * rad
      const visibleLocations = places.map((place, index) => {
        const d = (place.lon - lambda) * rad, lat = place.lat * rad
        return {
          index,
          x: 900 + 171 * Math.cos(lat) * Math.sin(d),
          y: 528 - 171 * (Math.sin(lat) * Math.cos(pitch) - Math.cos(lat) * Math.cos(d) * Math.sin(pitch)),
          depth: Math.sin(lat) * Math.sin(pitch) + Math.cos(lat) * Math.cos(d) * Math.cos(pitch),
        }
      }).filter(site => site.depth > (assignments.includes(site.index) ? .18 : .30))
      const chartLocations = visibleLocations.sort((a,b) => {
        const weight = (site: typeof a) => site.depth + (site.index === cardIndex ? .11 : 0) + (assignments.includes(site.index) ? .085 : 0)
        return weight(b) - weight(a)
      }).slice(0,photoSlots.length)
      const ids=chartLocations.map(site=>site.index)
      const next=assignments.map(site=>ids.includes(site) ? site : -1)
      for (const site of chartLocations) {
        if (next.includes(site.index)) continue
        const available=photoSlots.map(([x,y],i)=>({i,cost:next[i]>=0 ? Infinity : Math.abs(x-site.x)+Math.abs(y-site.y)*.45}))
        available.sort((a,b)=>a.cost-b.cost)
        if (Number.isFinite(available[0].cost)) next[available[0].i]=site.index
      }
      if (next.some((site,i)=>site!==assignments[i])) { assignments=next; setLocations(next) }
      const used=next.flatMap((id,slot)=>id<0?[]:[slot])
      const routes=pickLeaders(chartLocations.map(pin=>{
        const slot=next.indexOf(pin.index)
        return {slot, options:leaderChoices([pin.x,pin.y],slot,used,leaderKeys.get(pin.index))}
      }))
      places.forEach((_,i) => {
        const marker=markers.current[i], pin=chartLocations.find(site=>site.index===i), card=photosByIndex.current[i]
        if(!marker) return
        const alpha=pin ? .48+.52*smooth((pin.depth-.18)/.37) : 0
        marker.style.opacity=String(alpha)
        if(card) card.style.opacity=String(alpha)
        const path=marker.querySelector('path')
        const route=pin&&routes.get(next.indexOf(i))
        if(route) {
          leaderKeys.set(i,route.key)
          path?.setAttribute('d','M'+route.points.map(pt=>pt.join(' ')).join(' L'))
        } else {path?.removeAttribute('d'); if(!pin)leaderKeys.delete(i)}
        if(!pin) return
        marker.querySelector('circle')?.setAttribute('cx',String(pin.x))
        marker.querySelector('circle')?.setAttribute('cy',String(pin.y))
      })
      if (now - lastPaint >= 40 || final) { draw(phi, lambda); lastPaint = now }
      if (final) { complete = true; el.dataset.icbcState = 'complete' }
      else raf = requestAnimationFrame(tick)
    }
    const maybePlay = () => {
      if (!visible || !texture || !live || raf || complete) return
      if (!start) { start = performance.now(); el.dataset.icbcState = 'running'; setPlaying(true) }
      raf = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting && !document.hidden)
      if (!visible) { cancelAnimationFrame(raf); raf = 0; previous = 0 }
      else maybePlay()
    }, { threshold: .24 })
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; previous = 0 }
      else if (visible) maybePlay()
    }
    observer.observe(el)
    document.addEventListener('visibilitychange', visibility)
    void bitmap.decode().then(() => {
      if (!live) return
      const source = document.createElement('canvas')
      source.width = bitmap.naturalWidth; source.height = bitmap.naturalHeight
      const copy = source.getContext('2d', { willReadFrequently: true })
      if (!copy) return
      copy.drawImage(bitmap, 0, 0)
      texture = copy.getImageData(0, 0, source.width, source.height)
      draw(places[0].lat * .54, places[0].lon)
      maybePlay()
    }).catch(() => { if (live) el.dataset.icbcState = 'static' })
    return () => {
      live = false
      photos.forEach(i => { i.onload = null })
      cancelAnimationFrame(raf)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [reduced])
  const place = places[selected]
  return <div className="icbc-motion" ref={host} data-icbc-location={place.id} data-icbc-state="static" data-gallery-open-live="" style={{ aspectRatio: image.width + ' / ' + image.height }}>
    <img className="icbc-motion__poster" src={image.src} alt={image.alt} width={image.width} height={image.height} loading="eager" fetchPriority={preview ? 'auto' : 'high'} draggable={false} />
    {!reduced && <div className={playing ? "icbc-motion__layers icbc-playing" : "icbc-motion__layers"} aria-hidden="true">
      <IcbcSourceChartMotion src={image.src}/>
      <div className="icbc-motion__sphere"><canvas ref={canvas} width={314} height={314}/></div>
      <svg className="icbc-motion__overlay" viewBox="0 0 1920 1080" aria-hidden="true">
        {places.map((site, index) => <g key={site.id} data-pin={site.id} className="icbc-motion__marker" ref={node => { markers.current[index] = node }}>
          <path fill="none" stroke="#63ccff" strokeOpacity=".74" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round"/>
          <circle r="4.5" fill="#c4f8ff" stroke="#25acff" strokeWidth="2"/>
        </g>)}
      </svg>
      {locations.map((location,slot) => {
        const site = places[location]
        if (!site) return null
        const [x,y] = photoSlots[slot]
        return <div key={site.id} className="icbc-motion__location" ref={node => { photosByIndex.current[location] = node }} style={{left:x/19.2+'%',top:y/10.8+'%'}} data-photo-slot={slot} data-location={site.id} data-active={site.id === place.id}>
          <img src={media + site.id + '.jpg'} alt="" draggable={false}/>
          <div className="icbc-motion__location-label"><span>{site.en}</span><b>{site.title}</b><small>{site.branch}</small></div>
        </div>
      })}
      <div className="icbc-motion__mobile-location">{place.title} · {place.branch}</div>
    </div>}
  </div>
}

export function IcbcCoverDemo({ image, preview = false }: { image: Art; preview?: boolean }) {
  const [replay, setReplay] = useState(0)
  const artwork = <IcbcCoverMotion key={replay} image={image} preview={preview}/>
  return <div className={preview ? 'fg-gallery-demo' : 'detail-story__guided-artwork'}>
    {preview ? <div className="fg-gallery-demo__artwork">{artwork}</div>
      : <ProjectGalleryFigure imageId="cover" frameClassName="detail-cover" coverSlug="icbc-bigdata" eager>{artwork}</ProjectGalleryFigure>}
    <ProjectInteractionGuide id={preview ? 'icbc-preview-cover' : 'icbc-cover'} label="工银全球大数据首屏" actions={[{
      key: 'replay', title: '重播', description: '原位从头播放',
      run: () => setReplay(value => value + 1),
    }]}/>
  </div>
}

export function IcbcCoverMotionPreview({ image }: { image: GalleryImage }) {
  return <IcbcCoverDemo image={image} preview/>
}
