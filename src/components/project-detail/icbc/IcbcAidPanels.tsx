import { useEffect, useId, useRef } from 'react'

type Rect = readonly [x:number,y:number,w:number,h:number]
type Metric = readonly [box:Rect, value:number, delay:number, size:number, color?:string, weight?:number]
const amber='#e5a35c'
const mapText='#dfeeff'
const metrics:readonly Metric[]=[
  [[1475,345,42,19],1336,.26,17], [[1312,373,33,18],266,.48,16],
  [[379,517,73,20],1702.66,.37,19], [[259,583,30,19],537,.52,16],
  [[333,583,40,19],1074,.60,16], [[407,583,40,19],2617,.68,16], [[482,583,40,19],6144,.76,16],
  [[280,736,31,15],1.37,.74,16,amber], [[389,736,45,15],11597,.84,16,amber],
  [[468,696,23,19],28,.84,16], [[468,743,32,19],391,.92,16], [[469,789,36,19],2.12,1,16],
  [[1494,474,10,11],21,.68,9], [[1494,509,20,11],1482,.83,9],
  [[1630,897,18,19],21,.68,14], [[1630,952,34,19],1482,.83,14],
  [[572,488,26,13],12.96,.48,8,mapText], [[887,474,25,14],34.17,.60,8,mapText],
  [[1133,443,25,14],17.82,.68,8,mapText], [[598,690,25,13],18.85,.80,8,mapText],
  [[1071,678,25,14],26.46,.94,8,mapText], [[752,758,30,14],497.62,1.04,8,mapText],
]
const cards:readonly Rect[]=[[261,357,85,45],[356,357,84,45],[450,357,85,45],[261,404,85,47],[356,404,84,47],[450,404,85,47]]
const bars:readonly [Rect,number][]=[
  [[1267,474,148,11],.62],[[1267,508,191,12],.77],
  [[1283,902,227,13],.62],[[1283,955,293,14],.77],
]
// Two rows in the source: four industry nodes and three financial-service nodes.
const innovation:readonly [Rect,number][]=[
  [[1245,586,105,15],.16],[[1255,602,45,61],.34],[[1306,617,13,17],.46],
  [[1329,602,43,61],.53],[[1378,617,14,17],.65],[[1400,602,44,61],.72],
  [[1449,617,14,17],.84],[[1473,602,44,61],.91],
  [[1245,672,158,16],.67],[[1255,689,45,62],.84],[[1306,703,13,16],.98],
  [[1329,689,43,62],1.04],[[1378,703,14,16],1.18],[[1400,689,44,62],1.24],
  [[1246,773,279,35],1.43],
]
const rows:readonly Rect[]=[[1244,345,290,22],[1244,372,134,24]]
const W=1920,H=1080
const ratio=(n:number)=>Math.max(0,Math.min(n,1))
const ease=(n:number)=>1-Math.pow(1-ratio(n),3)

// Safari 15.3 has no OffscreenCanvas. A detached 2D canvas supports the same
// source/patch drawing without adding a DOM layer or changing the artwork.
function scratchCanvas(width:number,height:number) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(width,height)
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  return canvas
}

// Remove printed values from the transition frame, sampling the same panel
// immediately above/below its glyphs. At rest the source pixels are restored.
function cleanPatch(src:Pick<CanvasRenderingContext2D,'getImageData'>,[x,y,w,h]:Rect,bottomOnly=false) {
  const sample=src.getImageData(x,y-2,w,h+4).data
  const out=scratchCanvas(w,h),ctx=out.getContext('2d')
  if(!ctx)return out
  const blank=ctx.createImageData(w,h)
  for(let iy=0;iy<h;iy++) for(let ix=0;ix<w;ix++){
    const a=ix*4,b=((h+3)*w+ix)*4,k=(iy*w+ix)*4,t=(iy+1)/(h+1)
    for(let c=0;c<3;c++)blank.data[k+c]=bottomOnly?sample[b+c]:sample[a+c]*(1-t)+sample[b+c]*t
    blank.data[k+3]=255
  }
  ctx.putImageData(blank,0,0)
  return out
}

function digitFit(src:Pick<CanvasRenderingContext2D,'getImageData'>,ctx:CanvasRenderingContext2D,[rect,value,,size,color='#00c8e8',weight=700]:Metric) {
  const [x,y,w,h]=rect
  const pixels=src.getImageData(x,y,w,h).data
  let left=w,right=-1,top=h,bottom=-1
  for(let py=0;py<h;py++) for(let px=0;px<w;px++){
    const i=(py*w+px)*4, r=pixels[i],g=pixels[i+1],b=pixels[i+2]
    const ink=color===amber?r>145&&g>90&&r>b+35:color===mapText?r>125&&g>137&&b>145:r<100&&g>125&&b>145
    if(ink){left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py)}
  }
  const font=weight+' '+size+'px Arial, sans-serif'
  ctx.font=font;ctx.textAlign='right';ctx.textBaseline='alphabetic'
  const m=ctx.measureText(String(value))
  if(right-left<3||bottom-top<3)return {font,x:x+w-2,y:y+h*.78,sx:1,sy:1}
  const sx=(right-left+1)/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
  const sy=(bottom-top+1)/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
  return {font,x:x+right+.5-m.actualBoundingBoxRight*sx,y:y+top+m.actualBoundingBoxAscent*sy,sx,sy}
}

export function IcbcAidPanels({poster,running}:{poster:HTMLImageElement|null;running:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null), gradient=useId()
  useEffect(()=>{
    const target=ref.current
    if(!running||!poster||!target)return
    const ctx=target.getContext('2d')
    if(!ctx)return
    const source=scratchCanvas(W,H),src=source.getContext('2d',{willReadFrequently:true})
    if(!src)return
    src.drawImage(poster,0,0,W,H)
    const digitPatches=metrics.map(([r,,,,color])=>cleanPatch(src,r,color===amber))
    const barPatches=bars.map(([r])=>cleanPatch(src,r))
    const innovationPatches=innovation.map(([r])=>cleanPatch(src,r))
    const fits=metrics.map(metric=>digitFit(src,ctx,metric))
    let tick=0,start=-1
    const sample=(box:Rect)=>ctx.drawImage(source,...box,...box)
    const animate=(now:number)=>{
      if(start<0)start=now
      const t=(now-start)/1000
      ctx.clearRect(0,0,W,H)
      const fade=(box:Rect,delay:number,fill:string,skipMarker=false)=> {
        const p=ease((t-delay)/.53)
        if(p>=1)return
        ctx.save()
        ctx.beginPath()
        ctx.rect(...box)
        if(skipMarker){ctx.moveTo(362,411);ctx.arc(349,411,13,0,2*Math.PI,true)}
        ctx.clip('evenodd')
        ctx.globalAlpha=1-p
        ctx.fillStyle=fill
        ctx.fillRect(...box)
        ctx.restore()
      }
      // Individual cards come in on a single diagonal reading rhythm.
      cards.forEach((r,i)=>fade(r,.08+.105*i,'#092753',i===3||i===4))
      rows.forEach((r,i)=>fade(r,.11+i*.21,'#092147'))
      innovation.forEach(([r,delay],i)=>{
        const p=ease((t-delay)/.48)
        if(p>=1)return
        const [x,y,w,h]=r
        ctx.save()
        ctx.beginPath()
        ctx.rect(x,y,w,h)
        // Keep the board's crossing callout line intact while the cards reveal.
        if(y<624&&y+h>627)ctx.rect(x,624,w,3)
        ctx.clip('evenodd')
        ctx.globalAlpha=1-p
        ctx.drawImage(innovationPatches[i],x,y)
        ctx.restore()
      })
      metrics.forEach(([r,value,delay,,color='#00c8e8'],i)=>{
        const p=ease((t-delay)/1.18)
        const fit=fits[i]
        const [x,y,w,h]=r
        ctx.drawImage(digitPatches[i],x,y)
        ctx.save()
        ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
        ctx.fillStyle=color
        ctx.font=fit.font
        ctx.textAlign='right';ctx.textBaseline='alphabetic'
        ctx.translate(fit.x,fit.y);ctx.scale(fit.sx,fit.sy)
        const decimals=String(value).split('.')[1]?.length??0
        ctx.fillText((value*p).toFixed(decimals),0,0)
        ctx.restore()
      })
      bars.forEach(([r,delay],i)=>{
        const p=ease((t-delay)/1.06)
        if(p>=1)return
        const [x,y,w,h]=r
        ctx.drawImage(barPatches[i],x,y)
        if(p>0){
          ctx.save()
          ctx.beginPath();ctx.rect(x,y,Math.max(1,w*p),h);ctx.clip()
          sample(r)
          ctx.restore()
          ctx.beginPath()
          ctx.fillStyle=i===0?'#0bc8e7':i===1?'#3c9de8':i===2?'#00f1fa':'#2c8de9'
          ctx.arc(x+Math.max(3,w*p-1.7),y+h/2,i<2?2.15:3.1,-Math.PI/2,Math.PI/2)
          ctx.fill()
        }
      })
      if(t<2.27)tick=requestAnimationFrame(animate)
    }
    tick=requestAnimationFrame(animate)
    return ()=>{cancelAnimationFrame(tick);ctx.clearRect(0,0,W,H)}
  },[poster,running])
  return <>
    <canvas ref={ref} width={W} height={H} className="icbc-aid__panels" aria-hidden="true"/>
    <svg viewBox="0 0 1920 1080" className="icbc-aid__consumption" aria-hidden="true">
      <defs>
        <radialGradient id={gradient}>
          <stop offset="61%" stopColor="#ffc454" stopOpacity="0"/>
          <stop offset="79%" stopColor="#ffc454" stopOpacity=".48"/>
          <stop offset="100%" stopColor="#ffc454" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {[[295,721],[410,721]].map(([cx,cy],i)=>
        <circle key={cx} className="icbc-aid__breath" cx={cx} cy={cy} r="29" fill={'url(#'+gradient+')'} style={{animationDelay:(.78+i*.34)+'s'}}/>)}
    </svg>
  </>
}
