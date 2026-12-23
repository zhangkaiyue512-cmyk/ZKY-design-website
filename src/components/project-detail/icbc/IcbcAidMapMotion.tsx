
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'
import { IcbcAidPanels } from './IcbcAidPanels'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import '../../../styles/project-icbc-aid.css'

type Art = Pick<GalleryImage,'src'|'alt'|'width'|'height'>
type XY = readonly [number,number]
const center: XY = [974,557]
// Reprojected from the depicted points on the artboard, not an added geodata series.
const endpoints: readonly XY[] = [[1054,498],[843,596],[943,581],[913,618],[953,615],[1031,542],[982,644],[865,650],[945,673],[1009,659],[978,676],[1006,696],[910,725],[954,726],[925,762],[1023,717]]
const originalRings: readonly XY[] = [[721,528],[754,661],[928,550],[868,598],[890,662],[856,706],[889,693],[1048,520],[1022,644], ...endpoints]
const routeCurves = [[0,.18],[1,.20],[2,.38],[3,.35],[4,.27],[5,-.19],[6,-.18],[7,.22],[8,.18],[9,-.23],[10,-.14],[11,-.15],[12,.165],[13,-.16],[14,.14],[15,-.11]] as const
const mapBox = { x:716, y:459, width:356, height:278 }

function bend(to:XY, curvature:number): XY {
  const [x,y]=center, dx=to[0]-x, dy=to[1]-y
  return [x+dx*.47-dy*curvature,y+dy*.47+dx*curvature]
}

function isolateRoutes(image:HTMLImageElement,canvas:HTMLCanvasElement) {
  const {x,y,width,height}=mapBox
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  if(!ctx)return false
  ctx.drawImage(image,x,y,width,height,0,0,width,height)
  const out=ctx.getImageData(0,0,width,height),rgb=out.data.slice()
  const strengths=new Float32Array(width*height)
  for(let dy=0;dy<height;dy++) for(let dx=0;dx<width;dx++) {
    const k=dy*width+dx,i=k*4
    const r=rgb[i],g=rgb[i+1],b=rgb[i+2]
    const ax=x+dx,ay=y+dy
    if(originalRings.some(([px,py])=>(px-ax)**2+(py-ay)**2<9.5**2) || (center[0]-ax)**2+(center[1]-ay)**2<6**2)continue
    const gold=Math.min(r-b*.83,g-b*.68)
    if(r<110||g<94||gold<17)continue
    strengths[k]=Math.min(1,Math.max(0,(gold-17)/32))
  }
  for(let dy=0;dy<height;dy++) for(let dx=0;dx<width;dx++) {
    const k=dy*width+dx,m=strengths[k]
    if(!m)continue
    let wr=0,wg=0,wb=0,w=0
    for(const dist of [2,4,7,11]) {
      for(const [vx,vy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]) {
        const sx=dx+dist*vx,sy=dy+dist*vy
        if(sx<0||sy<0||sx>=width||sy>=height)continue
        const j=sy*width+sx,kj=j*4
        if(strengths[j]>.016 || rgb[kj]>rgb[kj+2]*.87)continue
        const f=1/dist
        wr+=rgb[kj]*f;wg+=rgb[kj+1]*f;wb+=rgb[kj+2]*f;w+=f
      }
      if(w>=1.25)break
    }
    if(w) {
      const i=k*4
      out.data[i]=rgb[i]*(1-m)+wr/w*m
      out.data[i+1]=rgb[i+1]*(1-m)+wg/w*m
      out.data[i+2]=rgb[i+2]*(1-m)+wb/w*m
    }
  }
  ctx.putImageData(out,0,0)
  return true
}

function MapBoard({image}:{image:Art}) {
  const root=useRef<HTMLDivElement>(null),poster=useRef<HTMLImageElement>(null),patch=useRef<HTMLCanvasElement>(null)
  const [running,setRunning]=useState(false)
  const reduced=useReducedMotion()
  useEffect(()=>{
    const host=root.current,src=poster.current,canvas=patch.current
    if(!host||!src||!canvas||reduced)return
    let alive=true,prepared=false,onscreen=false,started=false
    const start=()=>{if(alive&&prepared&&onscreen&&!started){started=true;setRunning(true)}}
    const observer=new IntersectionObserver(([entry])=>{onscreen=Boolean(entry?.isIntersecting);start()},{threshold:.25})
    observer.observe(host)
    void src.decode().then(()=>{if(alive){prepared=isolateRoutes(src,canvas);start()}}).catch(()=>{})
    return ()=>{alive=false;observer.disconnect()}
  },[image.src,reduced])
  return <div className="icbc-aid" data-aid-state={running?'running':'poster'} data-gallery-open-live="" ref={root}
    style={{aspectRatio:image.width+' / '+image.height}}>
    <img ref={poster} className="icbc-aid__poster" src={image.src} alt={image.alt} width={image.width} height={image.height} draggable={false}/>
    {!reduced && <div className="icbc-aid__motion" aria-hidden="true">
      <canvas ref={patch} className="icbc-aid__clean-map" style={{left:mapBox.x/19.2+'%',top:mapBox.y/10.8+'%',width:mapBox.width/19.2+'%',height:mapBox.height/10.8+'%'}}/>
      <svg viewBox="0 0 1920 1080" className="icbc-aid__routes">
        <g className="icbc-aid__hub"><circle cx={center[0]} cy={center[1]} r="6.3" fill="#fff5bf"/><circle cx={center[0]} cy={center[1]} r="11" fill="none" stroke="#ffdf79" strokeWidth="1.5"/></g>
        {routeCurves.map(([id,curvature],i)=>{
          const end=endpoints[id], control=bend(end,curvature)
          const d='M'+center.join(' ')+' Q'+control.join(' ')+' '+end.join(' ')
          const delay=.25+Math.floor(i/3)*.23+(i%3)*.12
          const duration=.49+Math.hypot(end[0]-center[0],end[1]-center[1])/950
          const arrival=delay+duration-.04
          return <g key={id} data-aid-route={id}>
            <path d={d} fill="none" stroke="#ffc948" strokeWidth="4.2" className="icbc-aid__trail icbc-aid__trail--halo" pathLength="1" style={{animationDelay:delay+'s',animationDuration:duration+'s'}}/>
            <path d={d} fill="none" stroke="#ffe59d" strokeWidth="1.35" className="icbc-aid__trail" pathLength="1" style={{animationDelay:delay+'s',animationDuration:duration+'s'}}/>
            <g transform={'translate('+end.join(' ')+')'}>
              <circle className="icbc-aid__ripple" r="5.3" fill="none" stroke="#ffe19b" strokeWidth="1.1" style={{animationDelay:arrival+'s'}}/>
              <circle className="icbc-aid__ripple" r="5.3" fill="none" stroke="#f9be64" strokeWidth="1.15" style={{animationDelay:(arrival+.17)+'s'}}/>
              <circle className="icbc-aid__lit" r="3.05" fill="#fff2c3" style={{animationDelay:arrival+'s'}}/>
            </g>
          </g>
        })}
      </svg>
      <IcbcAidPanels poster={poster.current} running={running}/>
    </div>}
  </div>
}

export function IcbcAidMapDemo({image,slot}:{image:Art;slot?:string}) {
  const [replay,setReplay]=useState(0)
  const artwork=<MapBoard key={replay} image={image}/>
  return <div className={slot?'detail-story__guided-artwork':'fg-gallery-demo'} data-aid-map="">
    {slot ? <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{artwork}</ProjectGalleryFigure> :
      <div className="fg-gallery-demo__artwork">{artwork}</div>}
    <ProjectInteractionGuide id={slot?'icbc-aid-map':'icbc-aid-map-preview'} label="工银扶贫大数据" actions={[{
      key:'replay',title:'重播',description:'重播扶贫大屏动效',run:()=>setReplay(n=>n+1),
    }]}/>
  </div>
}

export function IcbcAidMapPreview({image}:{image:GalleryImage}) {
  return <IcbcAidMapDemo image={image}/>
}
