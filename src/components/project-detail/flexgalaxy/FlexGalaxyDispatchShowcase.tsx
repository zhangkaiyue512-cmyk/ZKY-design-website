import { useLegacyArtworkUnit } from '../useLegacyArtworkUnit'
import { useEffect, useId, useLayoutEffect, useReducer, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { DispatchReceiverSelect } from './DispatchReceiverSelect'
import { FlexGalaxyInteractionGuide } from './FlexGalaxyInteractionGuide'
import { AISLE_ROUTE, PICK_POINTS, BATCH, DESIGN_HEIGHT, DESIGN_WIDTH, DEVICES, DONE, FAULT, ORDERS, TOTAL, delays, deviceById, deviceName, dispatchReducer, eligible, initialState, isFault, isGuideStep, createTraffic, stepTraffic, robotPose, reassignmentRoute, faultPose, canInspect, finishReassignment, trackingTelemetry, trackedPath, trackedStops } from './dispatchData'
import type { Device, DispatchState, Point } from './dispatchData'
import './flexgalaxy-hotspot.css'
import './dispatch.css'

const assets = import.meta.env.BASE_URL + 'project-details/flexgalaxy-ai/dispatch/'
const Icon = ({ name, className }: { name: string; className?: string }) => <img className={'fg-dispatch-icon ' + (className || '')} src={assets + name + '.svg'} alt="" />
const Hotspot = ({flash, kind='control'}:{flash:number;kind?:'control'|'label'|'body'}) => flash>0
  ? <span key={flash} className="fg-hotspot-flash fg-dispatch-hotspot-flash" data-hotspot-kind={kind} aria-hidden="true" />
  : null
const RobotPhoto = ({kind, detail = false}:{kind:Device['kind']; detail?:boolean}) => <span className="fg-dispatch-float-render"><img src={assets+'float-'+kind+(detail ? '-detail-hd.png' : '-render.png')} alt="" /></span>
const batteryIcon = (device:Device) => device.status==='离线' ? 'battery-offline' : device.status==='充电中' ? 'battery-charge' : device.battery < 65 ? 'battery-half' : 'battery-full'
const Ring = ({status, selected}:{status:string;selected:boolean}) => {
  const name=status==='故障'?'fault':'normal'
  return <span className="fg-dispatch-robot-rings" data-ring={name} data-pulse={selected} aria-hidden="true">
    <Icon name={selected?'selection-'+name:'ring-fault'} />
  </span>
}
const taskFor = (device: Device, state: DispatchState) => device.id === state.assigned ? BATCH : device.batch
const statusFor = (device: Device, state: DispatchState) => device.id === FAULT && isFault(state.phase) ? '故障' : device.id === state.assigned ? '作业中' : device.status
const MAP_WIDTH=1023, MAP_HEIGHT=559
const MAP_DISPLAY_SCALE=1.2
// Match the existing aisle simulation to the full Figma floor by its rack and dock landmarks.
const mapX=(x:number)=>149+.832*x
const mapY=(y:number)=>{
  const anchors=[[0,47],[95,128],[424,394],[550,506],[608,552]] as const
  const i=Math.min(anchors.length-2,Math.max(0,anchors.findIndex(anchor=>anchor[0]>=y)-1))
  const [a,ay]=anchors[y>608?anchors.length-2:i], [b,by]=anchors[y>608?anchors.length-1:i+1]
  return ay+(y-a)*(by-ay)/(b-a)
}
const textPoints = (points: readonly Point[]) => points.map(([x,y])=>[mapX(x),mapY(y)].join(',')).join(' ')
// Split using the same source-map distance that drives the robot, not a timer.
function splitRoute(path: readonly Point[], distance: number): [Point[], Point[]] {
  const driven: Point[] = [path[0]]
  for (let i=1;i<path.length;i++){
    const [x,y]=path[i-1], [nx,ny]=path[i]
    const length=Math.hypot(nx-x,ny-y)
    if(distance<length){
      const fraction=Math.max(0,distance)/length
      const tip:Point=[x+(nx-x)*fraction,y+(ny-y)*fraction]
      return [[...driven,tip],[tip,...path.slice(i)]]
    }
    distance-=length
    driven.push(path[i])
  }
  return [driven,[]]
}
const closedPoints = (points: readonly Point[]) => textPoints([...points,points[0]])
const NAV: readonly [string, string][] = [['dashboard','工作台'], ['site','场地管理'], ['maps','地图管理'], ['devices','设备管理'], ['', '设备概览'], ['', '实时调度'], ['', '工作群组'], ['', '设备维护'], ['charging','充电管理'], ['tools','工具管理'], ['apps','小程序管理'], ['pda','PDA 授权']]
const legendStates = [
  ['作业中','working','#0055e9'], ['空闲','idle','#00cb66'], ['充电中','charging','#ff7d00'],
  ['异常','error','#ee4b61'], ['离线','ellipsis','#4e5969'],
] as const
const legendPoints = [
  ['作业点','job'], ['待命点','standby'], ['绑定点','binding'],
  ['充电点','charge'], ['卸载','unload'], ['异常点','fault'],
] as const

const statusVisual = (status: string) => legendStates.find(([label])=>label===(status==='故障'?'异常':status)) ?? legendStates[4]
const statusColor = (status: string) => statusVisual(status)[2]

function StatusGlyph({status}:{status:string}) {
  const [label,icon,background] = statusVisual(status)
  return <span className="fg-dispatch-status-glyph" data-state-icon={label} data-offline={icon==='ellipsis'} style={{background}} aria-hidden="true">
    {icon==='ellipsis'
      ? [0,1,2].map(dot=><img key={dot} src={assets+'legend-ellipsis.svg'} alt="" />)
      : <img src={assets+'legend-'+icon+'.svg'} alt="" />}
  </span>
}

function Legend() {
  return <div className="fg-dispatch-legend">
    <strong>图例</strong>
    <div className="fg-dispatch-legend-grid">
      {legendStates.map(([label,icon],column)=><span key={icon} style={{gridColumn:column+1,gridRow:1}}>
        <StatusGlyph status={label} />{label}
      </span>)}
      {legendPoints.map(([label,icon],column)=><span key={icon} style={{gridColumn:column+1,gridRow:2}}>
        <img className="fg-dispatch-legend-point" src={assets+'legend-'+icon+'.svg'} alt="" />{label}
      </span>)}
    </div>
  </div>
}

function RobotCard({device,status,state,telemetry}:{device:Device;status:string;state:DispatchState;telemetry?:ReturnType<typeof trackingTelemetry>}) {
  const broken = status==='故障'
  const isReferenceDevice=device.id==='012'
  const progress = broken ? 26 : telemetry?.progress ?? (isReferenceDevice ? 47 : 43)
  const stationary=!broken && status!=='作业中'
  const metrics = stationary ? [['当前位置',status==='充电中'?'充电区':status==='离线'?'离线停放位':'停车区'],['剩余电量',device.battery+'%']] : broken
    ? [['关联订单',ORDERS+' 单'],['最后上报','2025-03-25 17:14:52'],['处理状态',state.assigned?'已改派':'待处理']]
    : [['剩余距离',telemetry?.distance ?? '12 m'],['预计剩余',telemetry?.time ?? '67 s'],['最后上报',telemetry?.reported ?? '2025-03-25 17:14:50']]
  return <div className="fg-dispatch-float" data-device-card={device.id} style={{'--status':statusColor(status)} as CSSProperties}>
    <div className="fg-dispatch-float-header">
      <RobotPhoto kind={device.kind} />
      <div className="fg-dispatch-float-heading">
        <div><b>{device.name}</b><img className="fg-dispatch-float-battery" src={assets+'float-battery.svg'} alt="" /></div>
        <div className="fg-dispatch-float-tags">
          <span className="fg-dispatch-float-status"><i aria-hidden="true" />{broken?'设备异常':status}</span>
          <span className="fg-dispatch-float-batch"><img src={assets+'float-document.svg'} alt="" />{taskFor(device,state)||'暂无任务'}</span>
        </div>
      </div>
    </div>
    <dl>{metrics.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    {!stationary && <><div className="fg-dispatch-float-progress"><span>当前进度</span><b>{progress}%</b></div>
    <span className="fg-dispatch-progress" aria-hidden="true"><i style={{width:progress+'%'}} /></span></>}
    {telemetry && <div className="fg-dispatch-float-path" aria-label="拣选路径"><span>{trackedStops[0]}</span><span aria-hidden="true">→</span><span>{trackedStops[1]}</span></div>}
  </div>
}

function DeviceList({ state, flash, onInspect }: {state:DispatchState; flash:number; onInspect:(id:string)=>void}) {
  const fault = isFault(state.phase)
  const list = useRef<HTMLDivElement>(null)
  const previousPositions = useRef(new Map<string, number>())
  useLayoutEffect(() => {
    const positions = new Map<string, number>()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const rows = list.current?.querySelectorAll<HTMLButtonElement>('[data-device]') ?? []
    for (const el of rows) {
      const id = el.dataset.device!
      const previous = previousPositions.current.get(id)
      const y = el.offsetTop
      positions.set(id, y)
      if (!reduce && previous !== undefined && previous !== y) {
        el.animate([{ transform: 'translateY(' + (previous-y) + 'px)' }, { transform: 'translateY(0)' }], { duration: 300, easing: 'ease-out' })
      }
    }
    previousPositions.current = positions
    if(fault && list.current) list.current.scrollTop=0
  }, [fault])
  const awaitingFault=state.phase==='notice'||state.phase==='fault'
  const recommended=awaitingFault?FAULT:state.phase==='ready'?'012':''

  const devices = fault ? [deviceById(FAULT), ...DEVICES.filter(d=>d.id!==FAULT)] : DEVICES
  return <div className="fg-dispatch-list">
    <div className="fg-dispatch-floor"><b/> F1–拣选作业区 <Icon name="floor-filter" /></div>
    <div className="fg-dispatch-tabs"><span>设备</span><span>任务</span><span>调试</span></div>
    <div className="fg-dispatch-rows" ref={list}>
      <div className="fg-dispatch-group"><i />拣选组<Icon name="group-chevron" /></div>
      {devices.map(d=>{
        const status=statusFor(d,state)
        const selected=state.selected===d.id
        const interactive=canInspect(state,d.id)
        return <button type="button" key={d.id} className="fg-dispatch-device" data-device={d.id} data-status={status} data-selected={selected} data-preselected={interactive&&d.id===recommended} aria-pressed={selected} aria-disabled={!interactive} tabIndex={interactive ? 0 : -1} onClick={() => interactive && onInspect(d.id)} title={interactive ? '点击查看'+d.name : undefined} style={{'--status':statusColor(status)} as CSSProperties}>
          <span className="fg-dispatch-device-name"><i />{d.name}<span className="fg-dispatch-battery" aria-label={d.battery+'%'}><Icon name={batteryIcon(d)} /></span></span>
          <span className="fg-dispatch-device-meta"><span><i/>{status}</span><span><Icon name="float-document" />{taskFor(d,state) || '暂无'}</span></span>
          {interactive && <Hotspot flash={flash} />}
        </button>
      })}
    </div>
  </div>
}

function DispatchMap({ state, flash, visible, reduceMotion, onInspect, onClose }: {state:DispatchState; flash:number; visible:boolean; reduceMotion:boolean; onInspect:(id:string)=>void; onClose:()=>void}) {
  const robotRefs = useRef(new Map<string, HTMLElement>())
  const [traffic] = useState(createTraffic)
  const elapsed=useRef(0)
  const [telemetry,setTelemetry]=useState(()=>trackingTelemetry(traffic,0))
  const failed = isFault(state.phase)
  const selected = state.selected

  const awaitingFault=state.phase==='notice'||state.phase==='fault'
  const track = selected==='012'&&(state.phase==='tracking'||awaitingFault)
  const detail = Boolean(selected)
  const viewport=useRef<HTMLDivElement>(null)
  const layer=useRef<HTMLDivElement>(null)
  const camera=useRef<{x:number;y:number;scale:number}|null>(null)
  const chrome=useRef<HTMLDivElement>(null)
  const trackedDone=useRef<SVGPolylineElement>(null), trackedAhead=useRef<SVGPolylineElement>(null)
  const assignedDone=useRef<SVGPolylineElement>(null), assignedAhead=useRef<SVGPolylineElement>(null)
  const assigned = state.assigned
  const destination=assigned ? faultPose(traffic) : null
  const route=assigned ? reassignmentRoute(assigned,traffic) : null
  const dock=route?.[route.length - 1]
  useLayoutEffect(() => {
    let frame = 0, prior: number | undefined, latestReport = -Infinity
    const map=viewport.current
    const world=layer.current
    let width=map?.clientWidth??0, height=map?.clientHeight??0
    const tracking=state.phase==='tracking'
    const moving=()=>state.phase==='initial'||tracking||['impact','assign','loading','success','resumed'].includes(state.phase)
    if(reduceMotion && assigned) finishReassignment(traffic,assigned)
    const paint = (timestamp:number) => {
      if (prior !== undefined && visible && !reduceMotion && moving()){
        const dt=Math.min(timestamp-prior,50)
        stepTraffic(traffic,dt,failed,assigned)
        elapsed.current+=dt
      }
      if (tracking && timestamp-latestReport>=100){
        setTelemetry(trackingTelemetry(traffic,elapsed.current))
        latestReport=timestamp
      }
      const dt=prior === undefined ? 16 : Math.min(timestamp-prior,50)
      prior=timestamp
      // Apply one fixed magnification to the full-workspace fit; focusing only pans.
      const fullWidth=map?.parentElement?map.parentElement.clientWidth-map.offsetLeft:width
      const scale=Math.min(fullWidth/MAP_WIDTH,height/MAP_HEIGHT)*MAP_DISPLAY_SCALE
      const focus=selected&&!assigned?robotPose(deviceById(selected),traffic[selected]):null
      const offset=(view:number,art:number,point:number)=>art*scale<=view?(view-art*scale)/2:Math.min(0,Math.max(view-art*scale,view/2-point*scale))
      const goal={scale,x:offset(width,MAP_WIDTH,focus?mapX(focus.x):MAP_WIDTH/2),y:offset(height,MAP_HEIGHT,focus?mapY(focus.y):MAP_HEIGHT/2)}
      const previous=camera.current
      const ease=!previous||reduceMotion||!visible?1:1-Math.exp(-dt/85)
      const next=previous?{scale:goal.scale,x:previous.x+(goal.x-previous.x)*ease,y:previous.y+(goal.y-previous.y)*ease}:goal
      const settling=Math.abs(next.x-goal.x)+Math.abs(next.y-goal.y)>.3
      const c=settling?next:goal
      camera.current=c
      if(world){
        world.style.transform='translate('+c.x+'px,'+c.y+'px) scale('+c.scale+')'
        world.dataset.view=focus?'focus':'overview'
        // Camera artwork, fixed viewport controls, and device overlays share one stack.
        if(c.scale>0){
          world.style.setProperty('--map-inverse-scale',String(1/c.scale))
          if(chrome.current){
            chrome.current.style.width=width+'px'
            chrome.current.style.height=height+'px'
            chrome.current.style.transform='translate('+(-c.x/c.scale)+'px,'+(-c.y/c.scale)+'px) scale('+(1/c.scale)+')'
          }
        }
      }
      if(trackedDone.current && trackedAhead.current){
        const pose=robotPose(deviceById('012'),traffic['012'])
        const [done,ahead]=splitRoute(trackedPath,pose.y-trackedPath[0][1])
        trackedDone.current.setAttribute('points',textPoints(done))
        trackedAhead.current.setAttribute('points',textPoints(ahead))
      }
      if(assignedDone.current && assignedAhead.current && assigned){
        const running=traffic[assigned].dispatch
        const fault=faultPose(traffic)
        const path=running?.path??reassignmentRoute(assigned,traffic)
        const [done,ahead]=splitRoute(path,running?.distance??0)
        assignedDone.current.setAttribute('points',textPoints(done))
        assignedAhead.current.setAttribute('points',textPoints([...(ahead.length?ahead:done.slice(-1)),[fault.x,fault.y]]))
      }
      DEVICES.forEach(device=>{
        const el=robotRefs.current.get(device.id)
        if(!el) return
        const p=robotPose(device,traffic[device.id])
        const heading=Number.parseFloat(el.style.getPropertyValue('--heading'))
        const angle=Number.isFinite(heading) ? heading+((p.angle-heading+540)%360+360)%360-180 : p.angle
        if (device.id===assigned) el.dataset.arrived=String(Boolean(traffic[device.id].dispatch?.arrived))
        if (el.dataset.picking!==String(p.picking)) el.dataset.picking=String(p.picking)
        el.style.setProperty('--robot-x', mapX(p.x)+'px')
        el.style.setProperty('--robot-y', mapY(p.y)+'px')
        el.style.setProperty('--heading', angle+'deg')
        const card=device.id===selected&&el.querySelector<HTMLElement>('.fg-dispatch-float')
        if(card&&c.scale>0){
          // Keep the card legible at any camera scale and inside the map window.
          const x=c.x+mapX(p.x)*c.scale, y=c.y+mapY(p.y)*c.scale
          const preferredLeft=el.dataset.cardLeft==='true'
          const left=x-26-card.offsetWidth,right=x+26
          const target=preferredLeft&&left>=8?left:right+card.offsetWidth<=width-8?right:left
          const cardX=Math.max(8,Math.min(width-card.offsetWidth-8,target))
          const cardY=Math.max(8,Math.min(height-card.offsetHeight-8,y-86))
          card.style.setProperty('--card-x',(cardX-x)/c.scale+'px')
          card.style.setProperty('--card-y',(cardY-y)/c.scale+'px')
        }
      })
      if (visible && !reduceMotion && (moving() || settling)) frame=requestAnimationFrame(paint)
    }
    const resize=new ResizeObserver(()=>{
      if(!map)return
      width=map.clientWidth;height=map.clientHeight
      if(!selected)camera.current=null
      cancelAnimationFrame(frame);prior=undefined
      paint(performance.now())
    })
    if(map)resize.observe(map)
    paint(performance.now())
    return () => { resize.disconnect();cancelAnimationFrame(frame) }
  },[assigned,failed,reduceMotion,selected,state.phase,traffic,visible])
  return <div ref={viewport} className="fg-dispatch-map" data-focused={detail} data-tracking={track} data-failed={failed}
    onClick={event=>{if(detail && !track && !awaitingFault && state.phase!=='impact' && !(event.target instanceof Element && event.target.closest('button,.fg-dispatch-float,.fg-dispatch-legend,.fg-dispatch-map-tools,.fg-dispatch-map-zoom,.fg-dispatch-map-edge,.fg-dispatch-map-view')))onClose()}}>
    <div className="fg-dispatch-map-layer" ref={layer}>
      <img className="fg-dispatch-map-ground" src={assets+'map-full.webp'} alt="" width={2046} height={1118} draggable={false} />
      <svg className="fg-dispatch-routes" viewBox="0 0 1023 559" width="1023" height="559" aria-hidden="true">
        
        <polyline data-testid="fg-dispatch-aisles" points={closedPoints(AISLE_ROUTE)} fill="none" stroke="#4479ff" strokeWidth="1.25" strokeLinejoin="round" opacity=".56" strokeDasharray="7 6"/>
        {track && <g className="fg-dispatch-route-progress" data-testid="fg-dispatch-tracked-path">
          <polyline ref={trackedAhead} className="fg-dispatch-route-ahead" />
          <polyline ref={trackedDone} className="fg-dispatch-route-done" />
        </g>}
        {PICK_POINTS.map(({x,y})=><circle key={x+'-'+y} data-pick-point="" cx={mapX(x)} cy={mapY(y)} r="3.45" fill="#407dff" stroke="#e4efff" strokeWidth="1.35" />)}
        {route && destination && <g>
          <g className="fg-dispatch-route-progress">
            <polyline ref={assignedAhead} data-testid="fg-dispatch-new-route" className="fg-dispatch-route-ahead" />
            <polyline ref={assignedDone} className="fg-dispatch-route-done" />
          </g>
          <circle data-testid="fg-dispatch-redirect-target" cx={mapX(destination.x)} cy={mapY(destination.y)} r="12" fill="#165dff16" stroke="#165dff" strokeWidth="2" />
        </g>}
      </svg>
      <div className="fg-dispatch-map-chrome" ref={chrome}>
        <div className="fg-dispatch-map-view"><b>3D</b><span>2D</span></div>
        <img className="fg-dispatch-map-tools" src={assets+'mapToolbar.webp'} alt="" />
        <img className="fg-dispatch-map-zoom" src={assets+'mapZoom.webp'} alt="" />
        <span className="fg-dispatch-map-edge" aria-hidden="true"><Icon name="submenu-chevron" /></span>
        <span className="fg-dispatch-map-edge fg-dispatch-map-edge--right" aria-hidden="true"><Icon name="submenu-chevron" /></span>
        <Legend />
      </div>
      {DEVICES.map(d=>{
        const status=statusFor(d,state)
        const isTarget=detail && d.id===selected
        const interactive=canInspect(state,d.id)
        return <div className="fg-dispatch-map-robot" data-id={d.id} data-fault={status==='故障'} data-kind={d.kind} data-target={isTarget} data-card-left={d.id===FAULT && Boolean(dock && destination && dock[0]>=destination.x)} data-preselected={interactive&&((awaitingFault&&d.id===FAULT)||(state.phase==='ready'&&d.id==='012'))} key={d.id}
          style={{'--status':statusColor(status),'--robot-x':mapX(d.park[0])+'px','--robot-y':mapY(d.park[1])+'px'} as CSSProperties} ref={node=>{ if(node) robotRefs.current.set(d.id,node); else robotRefs.current.delete(d.id) }}>
          {(isTarget || status==='故障') && <Ring status={status} selected={isTarget || status==='故障'} />}
          <span className="fg-dispatch-picking-ring" aria-hidden="true" />
          <button type="button" tabIndex={interactive ? 0 : -1} aria-disabled={!interactive} aria-pressed={isTarget} aria-label={'地图：'+d.name+'，'+statusVisual(status)[0]} onClick={()=>interactive && onInspect(d.id)}>
            <span className="fg-dispatch-map-label" title={interactive?'点击查看'+d.name+' · '+statusVisual(status)[0]:statusVisual(status)[0]}><StatusGlyph status={status} />{d.name}{interactive && <Hotspot flash={flash} kind="label" />}</span><img className="fg-dispatch-map-robot-body" src={assets+'map-'+d.kind+((d.id===FAULT||status==='故障'||(status==='作业中'&&d.kind==='heavy')) ? '-loaded.png' : '-empty.png')} alt="" draggable={false} />
            {interactive && <Hotspot flash={flash} kind="body" />}
          </button>
          {isTarget && detail && <RobotCard device={d} status={status} state={state} telemetry={track&&d.id==='012'?telemetry:undefined} />}
        </div>
      })}
    </div>

  </div>
}

function DeviceDetails({ state, flash, onAssign, onClose }: {state: DispatchState; flash:number; onAssign:()=>void; onClose:()=>void}) {
  const device=deviceById(state.selected)
  const broken=device.id===FAULT && isFault(state.phase)
  const status=statusFor(device,state)
  const details = [[state.assigned?'任务状态':'当前进度',state.assigned?'已改派':'26% 中断'],['包含订单',ORDERS+' 单'],['发生时间','17:14'],['处置阶段',state.assigned?'待维修':'待处理'],['处理人','未分派'],['位置','B02 通道']]
  return <aside className="fg-dispatch-details" aria-label="设备详情">
    <div className="fg-dispatch-details-heading"><span style={{color:statusColor(status)}}>● {status}</span><b>{device.name}</b><button type="button" aria-label="关闭设备详情" disabled={state.phase==='impact'} onClick={onClose}><Icon name="close" /></button></div>
    <div className="fg-dispatch-details-inner">
      <h4>设备信息 <Icon name="group-chevron" /></h4>
      <div className="fg-dispatch-device-detail-card" data-fault={broken}>
        <div className="fg-dispatch-device-detail-top"><RobotPhoto kind={device.kind} detail />
          <div className="fg-dispatch-device-summary">
            <div className="fg-dispatch-device-summary-name"><b>{device.name}</b><span className="fg-dispatch-detail-icon" title={broken?'雷达':'电量'}><Icon name={broken?'detail-radar':batteryIcon(device)} /></span></div>
            {broken?<span className="fg-dispatch-detail-tag" data-tone="fault">驱动系统故障</span>:<p>{device.battery}%</p>}
            <small><Icon name="float-document" /><span>{taskFor(device,state)||'暂无任务'}</span></small>
          </div>
        </div>
        {broken ? <dl>{details.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{(k==='任务状态'||k==='当前进度')?<span className="fg-dispatch-detail-tag" data-tone={state.assigned?'success':'fault'}>{v}</span>:v}</dd></div>)}</dl>
          : status!=='作业中' ? <dl><div><dt>位置</dt><dd>{status==='充电中'?'充电桩 02':status==='空闲'?'停车区':'离线停放位'}</dd></div></dl>
          : <div className="fg-dispatch-track"><div><small>1F-JX18</small><small>1F-JX21</small><small>1FJX24</small></div><div><i /><i /><i /></div><div><span>起点</span><span>当前</span><span>终点</span></div></div>}
      </div>
      {broken && state.phase==='impact' && <p className="fg-dispatch-action-guide" role="status">点击「任务改派」，安排空闲设备继续拣选。</p>}
      {broken ? <div className="fg-dispatch-actions fg-dispatch-actions--fault"><span>通知现场</span><span>指派检修</span>{!state.assigned ? <button type="button" onClick={onAssign} aria-disabled={state.phase!=='impact'} data-preselected={state.phase==='impact'}>任务改派{state.phase==='impact' && <Hotspot flash={flash} />}</button> : <button type="button" disabled>已改派</button>}<span>关联任务</span><span>故障诊断</span><span>更多操作</span></div>
        : <div className="fg-dispatch-actions fg-dispatch-actions--tracking">{['智能恢复','设备诊断','暂停接单','回站','紧急停','重启'].map(text=><span key={text}>{text}</span>)}</div>}
      <h4>实时信息 <Icon name="group-chevron" /></h4>
      <dl className="fg-dispatch-realtime">{[['货架 / 库位',broken?'1F–48':status==='作业中'?'1F–180':'—'],['电量',device.battery+'%'],['网络','良好'],['当前位置',broken?'LM1023':status==='充电中'?'充电桩 02':status==='空闲'?'停车区':status==='离线'?'离线停放位':'LM1001'],...(!broken&&status==='作业中'?[['平均速度','1.0 m/s'],['限速','1.5 m/s']]:[])].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {broken && <div className="fg-dispatch-linked" data-testid="fg-dispatch-linked"><b>关联任务</b><p>{BATCH} · {state.assigned?'已改派':'已中断'}</p><small>已拣选 {DONE}/{TOTAL} · 剩余 {TOTAL-DONE}{state.assigned ? ' · '+deviceName(state.assigned) : ''}</small></div>}
    </div>
  </aside>
}

function ReassignDialog({state,flash,onHint,onConfirm,onCancel}:{state:DispatchState;flash:number;onHint:()=>void;onConfirm:()=>void;onCancel:()=>void}) {
  const dialog=useRef<HTMLDivElement>(null)
  const dialogId=useId()
  const busy=state.phase==='loading'
  useEffect(()=>{dialog.current?.focus({preventScroll:true})},[])
  const guideConfirm=!busy
  return <div className="fg-dispatch-dialog-backdrop" onClickCapture={event=>{
    if(!busy && event.target instanceof Element && !event.target.closest('.fg-dispatch-select,button:not([disabled])'))onHint()
  }}>
    <div className="fg-dispatch-dialog" role="dialog" aria-modal="true" aria-labelledby={dialogId+"-title"} aria-describedby={dialogId+"-note"} aria-busy={busy} tabIndex={-1} ref={dialog}
      onKeyDownCapture={e=>{
        if(e.key!=='Escape') return
        e.preventDefault()
        e.stopPropagation()
        if(busy) return
        onCancel()
      }}
      onKeyDown={e=>{
        if(e.key!=='Tab') return
        const items=Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"], input:not([disabled])') ?? []).filter(el=>el.getClientRects().length)
        if(!items.length){e.preventDefault();return}
        if(e.shiftKey && (document.activeElement===items[0] || document.activeElement===dialog.current)){e.preventDefault();items[items.length - 1]?.focus()}
        else if(!e.shiftKey && document.activeElement===items[items.length - 1]){e.preventDefault();items[0].focus()}
      }}>
      <header><h3 id={dialogId+"-title"}>任务改派</h3><button type="button" aria-label="关闭改派弹窗" disabled={busy} onClick={onCancel}><Icon name="close" /></button></header>
      <div className="fg-dispatch-dialog-content">
        <p className="fg-dispatch-dialog-intro">将故障设备未完成的拣选任务改派给可用设备。</p>
        <dl>{[['原执行设备',deviceName(FAULT)],['关联波次',BATCH],['关联订单',ORDERS+' 单'],['当前进度','26% · 已中断']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <label id={dialogId+"-receiver"}>承接设备</label>
        <DispatchReceiverSelect labelId={dialogId+"-receiver"} value={state.receiver} />
        <p id={dialogId+"-note"} className="fg-dispatch-dialog-note">仅改派未完成任务，已完成的拣选记录保留。设备故障仍需单独处理。</p>
      </div>
      <footer><button type="button" onClick={onCancel} disabled={busy}>取消</button><button type="button" onClick={onConfirm} disabled={busy} data-preselected={guideConfirm} className="fg-dispatch-primary">{busy && <i aria-hidden="true" />}{busy?'改派中…':'确认改派'}{guideConfirm && <Hotspot flash={flash} />}</button></footer>
    </div>
  </div>
}

export function FlexGalaxyDispatchShowcase({ posterSrc, alt }: {posterSrc:string; alt:string}) {
  const [state,send]=useReducer(dispatchReducer,initialState)
  const [replay,setReplay]=useState(0)
  const [visible,setVisible]=useState(false)
  const [hotspot,setHotspot]=useState<{id:number;phase:string}|null>(null)
  const hotspotRun=useRef(0)
  const hotspotTimer=useRef<number|undefined>(undefined)
  const [scale,setScale]=useState(0)
  const [reduceMotion,setReduceMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const clip=useRef<HTMLDivElement>(null)
  const board = useRef<HTMLDivElement>(null)
  useLegacyArtworkUnit(board, '--fg-dispatch-unit')
  const phase=state.phase
  const modal=phase==='assign'||phase==='loading'
  const root=useRef<HTMLDivElement>(null)
  const wasModal=useRef(false)
  useLayoutEffect(()=>{
    if(wasModal.current && !modal && phase==='impact'){
      root.current?.querySelector<HTMLButtonElement>('.fg-dispatch-actions--fault > button[data-preselected=true]')?.focus({preventScroll:true})
    }
    wasModal.current=modal
  },[modal,phase])
  const flash=hotspot?.phase===phase?hotspot.id:0
  const inspect=(id:string)=>send({type:'inspect',id})
  const close=()=>send({type:'close-detail'})
  const faultNotice=phase==='notice'
  const hint=()=>{setHotspot({id:++hotspotRun.current,phase});window.clearTimeout(hotspotTimer.current);hotspotTimer.current=window.setTimeout(()=>setHotspot(null),900)}
  useEffect(()=>()=>window.clearTimeout(hotspotTimer.current),[])
  useLayoutEffect(()=>{
    const node=clip.current!
    const measure=()=>{
      const sized=getComputedStyle(node)
      setScale(Math.min(parseFloat(sized.width)/DESIGN_WIDTH,parseFloat(sized.height)/DESIGN_HEIGHT))
    }
    const ro=new ResizeObserver(measure)
    ro.observe(node); measure()
    const io=new IntersectionObserver(entries=>setVisible(entries.some(entry=>entry.isIntersecting)),{threshold:0.16})
    io.observe(node)
    const query=matchMedia('(prefers-reduced-motion: reduce)')
    const listen=()=>setReduceMotion(query.matches)
    query.addEventListener('change',listen)
    return ()=>{ro.disconnect();io.disconnect();query.removeEventListener('change',listen)}
  },[])
  useEffect(()=>{
    const delay=delays[phase]
    if((!visible && !['loading','success'].includes(phase)) || delay===undefined) return
    const timer=window.setTimeout(()=>send({type:'advance'}),delay)
    return ()=>window.clearTimeout(timer)
  },[phase,replay,state.guided,visible])
  return <div className="fg-dispatch-demo" ref={root} data-phase={phase} data-visible={visible} data-assigned={state.assigned} data-hotspots={flash>0} onKeyDown={event=>{if(event.key==='Escape'&&!modal&&state.selected){event.preventDefault();event.stopPropagation();close()}}}>
    <div className="fg-dispatch-board" ref={board}>
      <img className="project-gallery__image" src={posterSrc} alt={alt} width={1920} height={1080} decoding="async" loading="lazy"/>
      <div className="fg-dispatch-clip" ref={clip}>
        {!!scale && <div className="fg-dispatch-app" style={{width:DESIGN_WIDTH,height:DESIGN_HEIGHT,transform:'scale('+scale+')'}} aria-label="三里屯 SOHO 实时调度交互演示">
          <div className="fg-dispatch-shell" inert={modal} onClickCapture={event=>{
            if(!['ready','notice','fault','impact'].includes(phase)||!(event.target instanceof Element))return
            if(phase==='impact'){
              if(!event.target.closest('.fg-dispatch-actions--fault>button[data-preselected=true]'))hint()
            }else if(!event.target.closest('button:not([disabled],[aria-disabled=true])'))hint()
          }}>
            <header className="fg-dispatch-app-header">
              <div className="fg-dispatch-brand"><span><Icon name="logoBlue"/><Icon name="logoMark"/></span><img src={assets+'brand.svg'} alt="FlexGalaxy.AI"/></div><span className="fg-dispatch-warehouse"><Icon name="warehouse-chrome" />三里屯 SOHO <Icon name="warehouse-chevron" /></span>
              <div className="fg-dispatch-header-end"><Icon name="search"/><Icon name="language"/><Icon name="notification"/><Icon name="moon"/><span className="fg-dispatch-ai"><span className="fg-dispatch-ai-slot"><span><img src={assets+'ai-assistant.webp'} alt=""/></span></span>AI 助手</span><img src={assets+'avatar.webp'} alt=""/><span>王大五–Tian<small>管理员</small></span><Icon name="user-chevron" /></div>
            </header>
            <aside className="fg-dispatch-nav" aria-hidden="true">
              {NAV.map(([icon,label])=><div key={label} data-selected={label==='实时调度'} data-parent={label==='设备管理'} data-sub={!icon}><span>{icon && <Icon name={icon} />}</span>{label}{icon && label!=='工作台' && <b data-open={label==='设备管理'}><Icon name="submenu-chevron" /></b>}</div>)}
              <span className="fg-dispatch-fold"><Icon name="menu-fold" /></span>
            </aside>
            <div className="fg-dispatch-main">
              <div className="fg-dispatch-breadcrumb">设备管理<Icon name="breadcrumb-divider" /><b>调度</b></div>
              <div className="fg-dispatch-panel">
                <div className="fg-dispatch-title"><h3>三里屯 SOHO · 实时调度</h3><div><span className="fg-dispatch-primary">批量调度 <Icon name="launch" /></span><span>指派任务 <Icon name="send" /></span><span title="更多操作"><Icon name="more" /></span></div></div>
                <div className="fg-dispatch-workspace">
                  <DispatchMap key={replay} state={state} flash={flash} visible={visible} reduceMotion={reduceMotion} onInspect={inspect} onClose={close}/>
                  <DeviceList key={'list-'+replay} state={state} flash={flash} onInspect={inspect}/>
                  {state.selected && <DeviceDetails state={state} flash={flash} onClose={close} onAssign={()=>send({type:'open'})}/>}
                </div>
              </div>
            </div>
            {faultNotice && <div className="fg-dispatch-alert">
              <button className="fg-dispatch-alert-open" type="button" onClick={()=>inspect(FAULT)} aria-label="查看小旋风-114故障通知">
                <Icon name="notice-warning" />
                <div><b>小旋风-114 驱动轮编码器异常</b><p>驱动轮编码器反馈异常，已退出自动作业。剩余拣选任务需分配空闲设备承接；设备恢复与任务恢复分别确认。</p></div>
                <Hotspot flash={flash} />
              </button>
              <button className="fg-dispatch-alert-close" type="button" onClick={()=>send({type:'advance'})} aria-label="关闭故障通知"><Icon name="close" /></button>
            </div>}
          </div>
          {modal && <ReassignDialog state={state} flash={flash} onHint={hint} onConfirm={()=>send({type:'submit'})} onCancel={()=>send({type:'cancel'})}/>}
          {phase==='success' && <div className="fg-dispatch-toast" role="status"><span><Icon name="check" /></span>任务改派成功，剩余任务已由{deviceName(state.assigned)}承接。</div>}
        </div>}
      </div>
    </div>
    <FlexGalaxyInteractionGuide variant="dispatch" activeStep={isGuideStep(phase)} completed={Boolean(state.assigned)}
      onReplay={()=>{
        window.clearTimeout(hotspotTimer.current)
        setHotspot(null)
        send({type:'reset'})
        setReplay(x=>x+1)
        clip.current?.scrollIntoView({block:'nearest',behavior:'instant'})
      }}
      onSelectStep={index=>{send({type:'guide',index});setReplay(x=>x+1);clip.current?.scrollIntoView({block:'nearest',behavior:'instant'})}} />
  </div>
}

