import { useEffect, useId, useRef, useState } from 'react'

const customers = [
  ['6.27亿户','个人客户数'],
  ['762.8万户','公司客户数'],
  ['1,370万户','个人贷款客户数'],
  ['超过14万亿元','个人金融资产总额'],
] as const
const rings = [
  [314,637,'135.8','万户','现金管理客户',.83,'#08dfff','#007aff'],
  [420,637,'7,647','户','全球现金管理客户',.91,'#c400fa','#8516e6'],
  [314,741,'2,213','万亿元','实现结算业务量',.78,'#0071ff','#003ee7'],
  [421,741,'898.2','万户','对公结算账户数量',.93,'#20e8ff','#009aff'],
] as const

const ledger = [
  ['上海个人结汇30万欧元','吉林个人结汇20万日元','北京个人结汇20万美元'],
  ['山西个人结汇30万欧元','河北个人结汇2,000.00英镑','新疆个人账户黄金买入600.00克'],
  ['工银标准 美元兑港币即期 卖出100万美元','工银标准 美元兑港币即期 卖出500万美元','工银标准 美元兑港币即期 卖出500万美元'],
  ['工银标准 美元兑港币即期 卖出100万美元','工银标准 美元兑港币即期 卖出500万美元','工银标准 美元兑港币即期 卖出500万美元'],
] as const

function ScrollLedger() {
  const host=useRef<SVGGElement>(null)
  const clip=useId()
  const [page,setPage]=useState(0)
  useEffect(() => {
    const root=host.current?.closest<HTMLElement>('.icbc-motion')
    if(!root) return
    let interval=0
    const sync=()=>{
      if(root.dataset.icbcState==='running' && !interval)
        interval=window.setInterval(()=>{if(!document.hidden) setPage(n=>n+1)},4200)
      if(root.dataset.icbcState!=='running' && interval) {window.clearInterval(interval);interval=0}
    }
    const observer=new MutationObserver(sync)
    observer.observe(root,{attributes:true,attributeFilter:['data-icbc-state']})
    sync()
    return ()=>{observer.disconnect();window.clearInterval(interval)}
  },[])
  function sheet(p:number) {
    return <g className="icbc-ledger__sheet">{ledger.map((rows,i)=>
      <g key={i} transform={'translate('+ (i*173.25) +' 0)'}>{rows.map((_,j)=><g key={j}>
        <circle cx="2.5" cy={11.5+j*14} r="2.5" fill={i<2?'#ffc65b':'#009ae9'}/>
        <text x="10" y={11.5+j*14} dominantBaseline="central">{rows[(j+p)%rows.length]}</text>
      </g>)}</g>)}</g>
  }
  // Keep the scroll window between the tab and bottom stroke; the rows sit 4px above center.
  return <g transform="translate(543 758)">
    <clipPath id={clip}><rect width="693" height="59"/></clipPath>
    <g ref={host} className="icbc-ledger" clipPath={'url(#'+clip+')'} data-ledger-page={page}>
      {page===0 ? sheet(0) : <g key={page}>
        <g className="icbc-ledger__out">{sheet(page-1)}</g><g className="icbc-ledger__in">{sheet(page)}</g>
      </g>}
    </g>
  </g>
}

function Panel({x,y,w,h,title,id,tab=[57,21,16]}: {x:number;y:number;w:number;h:number;title?:string;id:string;tab?:readonly [number,number,number]}) {
  const [half,drop,angle]=tab, large=drop>28, cx=x+w/2
  const shape=(offset:number)=>'M'+(cx-half-offset)+' '+y+'H'+(cx+half+offset)+'l-'+angle+' '+(drop+offset)+'H'+(cx-half-offset+angle)+'Z'
  return <g data-icbc-panel={title}>
    <rect x={x} y={y} width={w} height={h} fill="#020e25" fillOpacity=".96" stroke="#097cc1" strokeWidth="2"/>
    <rect x={x+8} y={y+8} width={w-16} height={h-16} fill={'url(#'+id+'-panel)'}/>
    {title && <>
      <path d={shape(6)} fill="#020a1d" />
      <path d={shape(0)} fill={'url(#'+id+'-header)'} stroke="#0a4fa4" strokeWidth=".75"/>
      <path d={'M'+(cx-half+2)+' '+(y+1)+'H'+(cx+half-2)} stroke="#388ef9" strokeOpacity=".59" />
      <text x={cx} y={y+(large?23:13)} fill="#ebf6ff" fontSize={large?18:10.7} letterSpacing={large?3.3:1.8} textAnchor="middle">{title}</text>
    </>}
  </g>
}
const metricGlyphs=[
 {silhouette:'M-4-4a4 4 0 1 1 8 0c0 2-1 4-2 5v1l4 2 1 2H-7l1-2 4-2V1C-3 0-4-2-4-4Z',detail:'M-1-6q-2 1-2 3m2 5-3 2m5-7v2'},
 {silhouette:'M-7 6V-4l4-3 3 1 3-3 3 2V6Zm1 0H8v1H-8Z',detail:'M-4-3v6m3-5V5m4-10v8m2-10v8M-6 4h5m2 0h5'},
 {silhouette:'M-4-3v-3l3-2 3 2v4a3 3 0 0 1-6-1Zm-4 7 3-2 4 1 3 1 5-3 2 1-7 6-7-1-3-1Z',detail:'M-3-4h4m-1-2v4m-5 1 2 2m-3 3 4 1 3-1'},
 {silhouette:'M-7-6H7v5H3l-2 2h-8Zm0 7h6l-1 2 3 4h-8Zm9 1 3-3 4 3-4 5Z',detail:'M-5-3h4m-4 6h2M3 3h4M5 1v4'},
] as const
function MetricIcon({index,id}: {index:number;id:string}) {
  const glyph=metricGlyphs[index]
  return <g data-metric-glyph={index}>
    <path d="M-8 1H8l8 20h-32Z" fill={'url(#'+id+'-pillar)'} opacity=".58"/>
    <ellipse cy="21" rx="20" ry="7.7" fill="#004aef" opacity=".2"/>
    <ellipse cy="20" rx="18.2" ry="6.4" fill="#051e9a" stroke="#0b51f7" strokeWidth="1.4"/>
    <ellipse cy="19.3" rx="15.3" ry="4.45" fill="#1244de" stroke="#3d70ff" strokeWidth=".6"/>
    <g className="icbc-metric__float" style={{animationDelay:(.24+index*.27)+'s'}}>
    <path d={glyph.silhouette} transform="translate(0 -2)" fill={'url(#'+id+'-marker)'} stroke="#00a1ff" strokeWidth=".55" style={{filter:'drop-shadow(0 0 2px #126cff)'}}/>
    <path d={glyph.detail} transform="translate(0 -2)" fill="none" stroke="#035acd" strokeWidth=".8" strokeLinecap="round"/>
    </g>
  </g>
}
function Wave({x,y,scale,id}: {x:number;y:number;scale:number;id:string}) {
  const points=[[25,0],[67,22],[109,0],[159,19],[198,0]]
  return <g transform={'translate('+x+' '+y+') scale('+scale+')'}>
    <path className="icbc-native__trace" d="M0 9Q12 0 25 0C43 0 49 22 67 22S91 0 109 0 142 19 159 19 182 0 198 0Q215 0 224 10" pathLength="1" fill="none" stroke={'url(#'+id+'-wave)'} strokeWidth="3"/>
    {points.map(([px,py],i)=><circle key={px} className="icbc-native__in" style={{animationDelay:(.58+i*.13)+'s'}} cx={px} cy={py} r="5.3" fill="#00e3ff" stroke="#005fff" strokeWidth="2.9"/>)}
    <g className="icbc-native__in" style={{animationDelay:'.47s'}} textAnchor="middle" fill="#d8eaff" fontSize={scale>1?8.65:8.45} letterSpacing={scale>1?0:.13}>
      <text x="24" y="-42">“一带一路”沿线<tspan x="24" dy="10.8">分布国家和地区</tspan></text>
      <text x="109" y="-42">“一带一路”沿线<tspan x="109" dy="10.8">拥有分支机构</tspan></text>
      <text x="190" y="-42">为“一带一路”<tspan x="190" dy="10.8">提供服务项目数量</tspan></text>
      <text x="67" y="40">发行“一带一路”<tspan x="67" dy="10.6">绿色债券</tspan></text>
      <text x="159" y="40">金融服务<tspan x="159" dy="10.6">承贷总金额</tspan></text>
      <g className="icbc-native__value" fontSize={scale>1?14.1:13.25}><text x="24" y="-13">21个</text><text x="109" y="-13">16家</text><text x="190" y="-13">400多个</text><text x="67" y="66">60多亿美元</text><text x="159" y="66">1,000多亿美元</text></g>
    </g>
  </g>
}

export function IcbcSourceChartMotion({src}: {src:string}) {
  const id=useId().replace(/:/g,'')
  const radarVertices = [[-18,-28],[35,-5],[-24,27]] as const
  const radarPoints=(scale:number)=>radarVertices.map(([x,y])=>(x*scale)+','+(y*scale)).join(' ')
  return <svg className="icbc-motion__source-charts" data-native-dashboard="" viewBox="0 0 1920 1080">
    <defs>
      <pattern id={id+'-sky'} x="510" y="324" width="376" height="405" patternUnits="userSpaceOnUse">
        <svg width="188" height="405" viewBox="522 324 188 405" overflow="hidden"><image href={src} width="1920" height="1080"/></svg>
        <g transform="translate(376 0) scale(-1 1)"><svg width="188" height="405" viewBox="522 324 188 405" overflow="hidden"><image href={src} width="1920" height="1080"/></svg></g>
      </pattern>
      <linearGradient id={id+'-header'}><stop stopColor="#0961e3"/><stop offset="1" stopColor="#031326"/></linearGradient>
      <linearGradient id={id+'-marker'} x2="0" y2="1"><stop stopColor="#64f7ff"/><stop offset="1" stopColor="#008cff"/></linearGradient>
      <linearGradient id={id+'-blue'}><stop stopColor="#084cf7"/><stop offset="1" stopColor="#00edff"/></linearGradient>
      <linearGradient id={id+'-wave'}><stop stopColor="#073f94" stopOpacity="0"/><stop offset=".16" stopColor="#04c9ff"/><stop offset=".82" stopColor="#008dff"/><stop offset="1" stopColor="#073f94" stopOpacity="0"/></linearGradient>
      <radialGradient id={id+'-panel'} cx=".52" cy=".42" r=".75"><stop stopColor="#102b53"/><stop offset="1" stopColor="#06182e"/></radialGradient>
      <linearGradient id={id+'-pillar'} x2="0" y2="1"><stop stopColor="#00dfff" stopOpacity="0"/><stop offset="1" stopColor="#0345ff" stopOpacity=".8"/></linearGradient>
      {rings.map((v,i)=><linearGradient key={i} id={id+'-ring'+i} x2=".72" y2="1"><stop stopColor={v[6]}/><stop offset="1" stopColor={v[7]}/></linearGradient>)}
    </defs>
    <rect x="223" y="304" width="1336" height="541" fill="#070d22"/>
    {/* Only the static, empty star field and frame ornament are sampled from the original. */}
    <rect x="510" y="324" width="752" height="405" fill={'url(#'+id+'-sky)'}/>
    <rect x="510" y="324" width="752" height="405" fill="#0a1538" opacity=".16"/>
    <svg x="223" y="280" width="1336" height="47" viewBox="223 280 1336 47" overflow="hidden">
      <image href={src} width="1920" height="1080"/>
    </svg>
    <Panel x={238} y={323} w={271} h={495} title="全量客户数" tab={[55,20,16]} id={id}/>
    <path d="M247 577H500" stroke="#050d24" strokeWidth="8"/>
    {customers.map(([value,label],i)=>{
      const x=i%2?403:276,y=i<2?374:432
      return <g key={label} transform={'translate('+x+' '+y+')'}>
        <g className="icbc-native__in" style={{animationDelay:(.06+i*.08)+'s'}}><MetricIcon index={i} id={id}/></g>
        <g className="icbc-native__in" style={{animationDelay:(.14+i*.08)+'s'}}>
          <text className="icbc-native__value" x="21" y="4" fontSize="11.3">{value}</text>
          <text x="21" y="17" fontSize="8.7" fill="#daeaff">{label}</text>
        </g>
      </g>
    })}
    {([['个人存款','102,728.27亿元',153],['个人贷款','60,383.57亿元',86]] as const).map(([label,value,w],i)=><g key={label} transform={'translate(0 '+(i*35)+')'}>
      <text x="257" y="508" fill="#d9eafa" fontSize="9">{label}</text>
      <rect x="297" y="504" width="154" height="6" rx="3" fill="#163863"/>
      <g className="icbc-native__in" style={{animationDelay:(.42+i*.11)+'s'}}><text x="297" y="498" className="icbc-native__value" fontSize="12">{value}</text></g>
      <rect className="icbc-native__bar" style={{animationDelay:(.40+i*.11)+'s'}} x="297" y="504" width={w} height="6" rx="3" fill={'url(#'+id+'-blue)'}/>
    </g>)}
    <g fill="none" stroke="#267bc7" strokeOpacity=".24">
      {Array.from({length:10},(_,i)=><path key={i} d={'M247 '+(696+i*3)+'q37 -36 78 -10t85 2 90 -16'}/>)}
    </g>
    {rings.map(([x,y,n,unit,label,f,c],i)=><g key={label} transform={'translate('+x+' '+y+')'} textAnchor="middle">
      <circle r="37" fill="none" stroke={c} strokeOpacity=".58" strokeDasharray="52 14 40 7" strokeWidth=".7"/>
      <circle r="31" stroke="#163859" fill="#082b4e" strokeWidth="7"/>
      <circle r="31" className="icbc-native__ring" style={{animationDelay:(.36+i*.09)+'s',strokeDasharray:f+' 1'}} transform="rotate(-90)" pathLength="1" strokeDashoffset={f} stroke={'url(#'+id+'-ring'+i+')'} fill="none" strokeWidth="7"/>
      <g className="icbc-native__in" style={{animationDelay:(.52+i*.09)+'s'}} fill="#15e2ff" fontSize="12" fontWeight="700">
        <text y="2">{n}<tspan x="0" dy="12">{unit}</tspan></text>
      </g>
      <text y="50" fill="#d7e4f4" fontSize="8.6">{label}</text>
    </g>)}
    <Panel x={1264} y={323} w={280} h={155} title="境外机构分布" tab={[69,20,19]} id={id}/>
    <g transform="translate(1390 402)">
      {[.33,.66,1].map(s=><polygon key={s} points={radarPoints(s)} fill="none" stroke="#10407e" strokeOpacity={s===1?.64:.29}/>)}
      {radarVertices.map(([x,y])=><path key={x} d={'M0 0L'+x+' '+y} stroke="#1460af" opacity=".37"/>)}
      <g className="icbc-native__radar">
        <polygon points={radarPoints(1)} fill="#0055ff" fillOpacity=".28" stroke="#056afd" strokeWidth="1.35"/>
        {radarVertices.map(([x,y])=><circle key={x} cx={x} cy={y} r="2.6" fill="#029fff" stroke="#0d50e9"/>)}
      </g>
    </g>
    <g className="icbc-native__in" style={{animationDelay:'.43s'}} fill="#dfedff" fontSize="8.5">
      <text x="1341" y="363" textAnchor="end">在全球分布<tspan x="1341" dy="9">国家和地区</tspan></text>
      <text x="1457" y="375" textAnchor="end">间接覆盖<tspan x="1457" dy="10">国家和地区</tspan></text>
      <text x="1378" y="450" textAnchor="end">拥有分支机构</text>
      <g className="icbc-native__value" fontSize="14"><text x="1347" y="370">48个</text><text x="1463" y="385">20个</text><text x="1383" y="451">428家</text></g>
    </g>
    <Panel x={1264} y={495} w={280} h={170} title="一带一路" tab={[56,19,17]} id={id}/>
    <Wave x={1291} y={576} scale={.99} id={id}/>
    <Panel x={525} y={732} w={722} h={86} title="全球各机构交易数据" tab={[96,20,18]} id={id}/>
    <ScrollLedger/>
    <Panel x={1264} y={681} w={482} h={291} title="一带一路" tab={[96,32,29]} id={id}/>
    <Wave x={1309} y={821} scale={1.72} id={id}/>
    <g stroke="#9da9b8" strokeOpacity=".52" strokeWidth="1.25">
      <path d="M223 411H349M223 691H349M882 586H1559M1477 430H1559"/>
      {[[349,411],[349,691],[882,586],[1477,430]].map(([x,y])=><circle key={y} cx={x} cy={y} r="7" fill="#9aaabb" stroke="#607389" strokeWidth="7"/>)}
    </g>
  </svg>
}
