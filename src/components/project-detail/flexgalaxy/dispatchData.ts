export const DESIGN_WIDTH = 1440
export const DESIGN_HEIGHT = 900

// Positions refer to the 937 × 706 map viewport in the source Figma frame.
export type Point = readonly [number, number]
export const FAULT = '114'
export const DEFAULT_RECEIVER = '115'
export const BATCH = 'RW2032571'
export const DONE = 13
export const TOTAL = 50
export const ORDERS = 4
// Warehouse aisle centers, measured against the 937 × 706 Figma floor. Rack blocks
// sit between these vertical lanes, with cross aisles before and after the racks.

export const AISLE_X = [122,223,324,432,540,643,745,850] as const
export const AISLE_NORTH = 64
export const AISLE_SOUTH = 456
const RETURN_Y = 30
const PICK_Y = [126,176,226,276,326,376,410] as const

// All active robots share one directed circuit: alternate at each aisle, then
// return above the racks. A northbound aisle never carries southbound traffic.
export const AISLE_ROUTE: readonly Point[] = [
  ...AISLE_X.flatMap((x,i): Point[] => i%2
    ? [[x,AISLE_SOUTH],[x,AISLE_NORTH]] : [[x,AISLE_NORTH],[x,AISLE_SOUTH]]),
  [AISLE_X[7],RETURN_Y],[AISLE_X[0],RETURN_Y],
]
const routeSegments = AISLE_ROUTE.map(([x,y],i) => {
  const [nx,ny]=AISLE_ROUTE[(i+1)%AISLE_ROUTE.length]
  return {x,y,nx,ny,length:Math.hypot(nx-x,ny-y)}
})
const routeOffsets = routeSegments.map((_,i) => routeSegments.slice(0,i).reduce((s,e)=>s+e.length,0))
const loopLength = routeSegments.reduce((s,e)=>s+e.length,0)
const modulo = (x:number) => (x%loopLength+loopLength)%loopLength
const routeDistance = (lane:number,y:number) => routeOffsets[lane*2]+Math.abs(y-routeSegments[lane*2].y)
export const PICK_POINTS = AISLE_X.slice(0,7).flatMap((x,lane)=>PICK_Y.map(y=>({x,y,distance:routeDistance(lane,y)})))
// This demo wave uses alternating pick locations; other marked points are pass-through.
const PICK_DISTANCES = PICK_POINTS.filter((_,i) => i%2===1).map(p=>p.distance)
const HEADWAY = 52
const SPEED = 0.046
const DWELL = 820
const angleFor = (dx:number,dy:number) => Math.atan2(dy,dx)*180/Math.PI-90
const sampleRoute = (distance:number) => {
  const d=modulo(distance)
  let index=routeOffsets.length-1
  while(routeOffsets[index]>d) index--
  const {x,y,nx,ny,length}=routeSegments[index]
  const f=(d-routeOffsets[index])/length
  return {x:x+(nx-x)*f,y:y+(ny-y)*f,angle:angleFor(nx-x,ny-y)}
}

export const DEVICES = [
  { id: '012', name: '大力士 DO–012', batch: 'RW2026176', status: '作业中', battery: 96, kind: 'heavy', start: routeDistance(0,170), park: [122,170] },
  { id: '013', name: '大力士 DO–013', batch: 'RW2026185', status: '作业中', battery: 96, kind: 'heavy', start: routeDistance(5,230), park: [643,230] },
  { id: '014', name: '大力士 DO–014', batch: 'RW2026191', status: '作业中', battery: 96, kind: 'heavy', start: routeDistance(1,119), park: [223,119] },
  { id: '112', name: '小旋风–112', batch: 'RW2026425', status: '作业中', battery: 92, kind: 'swift', start: routeDistance(3,332), park: [432,332] },
  { id: '113', name: '小旋风–113', batch: 'RW2026452', status: '作业中', battery: 90, kind: 'swift', start: routeDistance(6,116), park: [745,116] },
  { id: '114', name: '小旋风–114', batch: BATCH, status: '作业中', battery: 80, kind: 'swift', start: routeDistance(4,175), park: [540,175] },
  { id: '115', name: '小旋风–115', batch: '', status: '空闲', battery: 89, kind: 'swift', start: null, park: [359,526] },
  { id: '019', name: '大力士 DO–019', batch: '', status: '空闲', battery: 60, kind: 'heavy', start: null, park: [277,526] },
  { id: '116', name: '小旋风–116', batch: '', status: '空闲', battery: 100, kind: 'swift', start: null, park: [324,540] },
  { id: '020', name: '大力士 DO–020', batch: '', status: '充电中', battery: 38, kind: 'heavy', start: null, park: [528,521] },
  { id: '118', name: '小旋风–118', batch: '', status: '离线', battery: 0, kind: 'swift', start: null, park: [855,522] },
] satisfies readonly { id: string; name: string; batch: string; status: string; battery: number; kind: string; start: number|null; park: Point }[]


type Bypass = {at:number;dx:number;dy:number}
type RobotMotion = {distance:number|null; dwell:number; bypass?:Bypass; dispatch?:{path:Point[]; distance:number; arrived:boolean}}
export const createTraffic = () => Object.fromEntries(DEVICES.map(d=>[d.id,{distance:d.start,dwell:0} as RobotMotion]))
type Traffic = ReturnType<typeof createTraffic>
const distanceBetween=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y)
const pathLength=(path:readonly Point[])=>path.slice(1).reduce((n,[x,y],i)=>n+Math.hypot(x-path[i][0],y-path[i][1]),0)
const servicePose=(path:readonly Point[],distance:number)=>{
  let remain=distance
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1], [nx,ny]=path[i]
    const length=Math.hypot(nx-x,ny-y)
    if(!length)continue
    if(remain<length || i===path.length-1){
      const f=Math.min(1,remain/length)
      return {x:x+(nx-x)*f,y:y+(ny-y)*f,angle:angleFor(nx-x,ny-y)}
    }
    remain-=length
  }
  const [x,y]=path[0]
  return {x,y,angle:0}
}
const signedDistance=(from:number,to:number)=>modulo(to-from+loopLength/2)-loopLength/2

// Render a temporary parallel track around the stalled robot. Use one side for
// through traffic and leave the other side for the replacement's service stop.
function passingPoint(distance:number, bypass?:Bypass) {
  const point=sampleRoute(distance)
  if(!bypass) return point
  const t=Math.max(0,Math.min(1,(52-Math.abs(signedDistance(bypass.at,distance)))/29))
  const shift=t*t*(3-2*t)
  return {...point,x:point.x+bypass.dx*shift,y:point.y+bypass.dy*shift}
}
function travelPose(distance:number,bypass?:Bypass){
  const point=passingPoint(distance,bypass)
  if(!bypass || Math.abs(signedDistance(bypass.at,distance))>=52)return point
  const before=passingPoint(distance-1,bypass),after=passingPoint(distance+1,bypass)
  return {...point,angle:angleFor(after.x-before.x,after.y-before.y)}
}
function bypassAt(at:number):Bypass {
  const {x,y}=sampleRoute(at)
  let segment=routeOffsets.length-1
  while(routeOffsets[segment]>at) segment--
  const edge=routeSegments[segment]
  // Pass on the other side from the service berth. Don't drift toward the
  // return lane when going through the north cross aisle.
  if(edge.x===edge.nx)return {at,dx:x===AISLE_X[0]?24:-24,dy:0}
  return {at,dx:0,dy:y<=64?24:-24}
}
export function robotPose(device:Device,motion:RobotMotion) {
  if(motion.dispatch) return {...servicePose(motion.dispatch.path,motion.dispatch.distance),picking:false}
  if(motion.distance!==null) return {...travelPose(motion.distance,motion.bypass),picking:motion.dwell>0}
  return {x:device.park[0],y:device.park[1],angle:0,picking:false}
}
export function faultPose(traffic:Traffic){
  return robotPose(deviceById(FAULT),traffic[FAULT])
}
export function reassignmentRoute(id:string,traffic:Traffic): Point[] {
  const [x,y]=deviceById(id).park
  const faultDistance=traffic[FAULT].distance!
  const fault=faultPose(traffic)
  // Use the last upstream northbound entry to the directed aisle network.
  // Keep the disabled device still, and dock in the free half of its waypoint.
  let segment=routeOffsets.length-1
  while(routeOffsets[segment]>faultDistance)segment--
  const edge=routeSegments[segment]
  const vertical=edge.x===edge.nx
  const aisle=(X:number)=>AISLE_X.findIndex(lane=>Math.abs(lane-X)<.01)
  const laneIndex=aisle(fault.x)
  const side=vertical?(laneIndex===0?-24:24):(fault.y<=64?-24:24)
  // Start alongside the last incident segment, away from the stopped queue.
  // Keep a short longitudinal clearance when the fault is right at a turn.
  const available=faultDistance-routeOffsets[segment]
  const turnBuffer=available<24?24-available:0
  const dockDistance=modulo(faultDistance-turnBuffer)
  const entries=[1,3,5,7].map(lane=>({lane,d:routeDistance(lane,AISLE_SOUTH)}))
  const entry=entries.reduce((a,b)=>modulo(dockDistance-b.d)<modulo(dockDistance-a.d)?b:a)
  const entryX=AISLE_X[entry.lane], travel=modulo(dockDistance-entry.d)
  const path:Point[]=[[x,y],[x,475],[entryX,475],[entryX,AISLE_SOUTH]]
  const intermediate=routeOffsets.map((offset,i)=>({gap:modulo(offset-entry.d),p:AISLE_ROUTE[i] as Point,i}))
    .filter(({gap})=>gap>1e-6&&gap<travel).sort((a,b)=>a.gap-b.gap)
  path.push(...intermediate.map(p=>p.p))
  const end=sampleRoute(dockDistance)
  if(!turnBuffer && vertical){
    // The rack aisle has room to approach on a parallel track, including when queued.
    const last=path[path.length - 1]!
    path.push([end.x+side,last[1]],[end.x+side,end.y])
  }else if(!turnBuffer && !vertical){
    const last=path[path.length - 1]!
    path.push([last[0],end.y+side],[end.x,end.y+side])
  }else {
    path.push([end.x,end.y])
  }
  return path.filter(([px,py],i)=>i===0||px!==path[i-1][0]||py!==path[i-1][1])
}
export function stepTraffic(traffic:Traffic, delta:number, fault:boolean, receiver:string) {
  if(receiver&&!traffic[receiver].dispatch) traffic[receiver].dispatch={path:reassignmentRoute(receiver,traffic),distance:0,arrived:false}
  const service=receiver?traffic[receiver].dispatch:undefined
  const serviceStart=service?servicePose(service.path,service.distance):null
  const prev=Object.fromEntries(Object.entries(traffic).map(([id,m])=>[id,{...m}]))
  const bypass=fault?bypassAt(traffic[FAULT].distance!):undefined
  for(const [id,m] of Object.entries(traffic)){
    m.bypass=undefined
    if(fault && id===FAULT) {m.dwell=0;continue}
    if(m.distance===null) continue
    m.bypass=bypass
    if(bypass && Math.abs(signedDistance(bypass.at,m.distance))<52) m.dwell=0
    if(m.dwell>0){m.dwell=Math.max(0,m.dwell-delta);continue}
    const gap=Math.min(loopLength,...Object.entries(prev).filter(([other,p])=>other!==id&&(!fault||other!==FAULT)&&p.distance!==null)
      .map(([,p])=>modulo(p.distance!-m.distance!)))
    const travel=Math.min(delta*SPEED,Math.max(0,gap-HEADWAY))
    if(travel<=0) continue
    const nextPick=Math.min(...PICK_DISTANCES.filter(p=>!bypass||Math.abs(signedDistance(bypass.at,p))>=52).map(p=>modulo(p-m.distance!)).filter(d=>d>1e-6))
    const next=modulo(m.distance+Math.min(travel,nextPick))
    if(serviceStart){
      const oldGap=distanceBetween(passingPoint(m.distance,bypass),serviceStart)
      const newGap=distanceBetween(passingPoint(next,bypass),serviceStart)
      if(newGap<(service?.arrived?26:34)&&newGap<oldGap)continue
    }
    m.distance=next
    if(nextPick<=travel)m.dwell=DWELL
  }
  if(service&&!service.arrived){
    const total=pathLength(service.path)
    const next=Math.min(total, service.distance+delta*.19)
    const probe=servicePose(service.path,next)
    const from=servicePose(service.path,service.distance)
    const safe=DEVICES.every(d=>d.id===receiver||d.id===FAULT||traffic[d.id].distance===null||
      distanceBetween(robotPose(d,traffic[d.id]),probe)>=21 ||
      distanceBetween(robotPose(d,traffic[d.id]),probe)>distanceBetween(robotPose(d,traffic[d.id]),from))
    if(safe)service.distance=next
    service.arrived=service.distance>=total
  }
}
export type Device = (typeof DEVICES)[number]
export const deviceById = (id: string) => DEVICES.find(device => device.id === id)!
export const eligible = (id: string) => deviceById(id)?.status === '空闲'
export const deviceName = (id: string) => deviceById(id).name.replace('–', '-')

export type Phase = 'initial' | 'ready' | 'tracking' | 'notice' | 'fault' | 'impact' | 'assign' | 'loading' | 'success' | 'resumed'
export type DispatchState = { phase: Phase; selected: string; receiver: string; assigned: string; guided?: boolean }
export const initialState: DispatchState = { phase: 'initial', selected: '', receiver: DEFAULT_RECEIVER, assigned: '' }
type Action = { type: 'advance' | 'open' | 'reset' | 'submit' | 'cancel' | 'close-detail' } | { type: 'inspect'; id: string } | {type:'guide'; index:number}
const next: Partial<Record<Phase, Phase>> = { initial: 'ready', tracking: 'notice', notice: 'fault', loading: 'success', success: 'resumed' }
export const delays: Partial<Record<Phase, number>> = { initial: 2000, tracking: 1500, notice: 4200, loading: 800, success: 1500 }

export function dispatchReducer(state: DispatchState, action: Action): DispatchState {
  if (action.type === 'reset') return initialState
  if (action.type === 'guide') {
    const phases = ['tracking','notice','impact','assign'] as const
    const phase = phases[action.index]
    if (!phase) return state
    return { ...initialState, phase, selected:action.index<=1?'012':FAULT, guided:true }
  }
  if (action.type === 'advance') {
    const phase = next[state.phase]
    return phase ? { ...state, phase, assigned: phase === 'success' ? state.receiver : state.assigned } : state
  }
  if (action.type === 'close-detail') {
    return ['impact','assign','loading'].includes(state.phase) ? state : {...state,selected:''}
  }
  if (action.type === 'inspect') {
    if (!canInspect(state,action.id)) return state
    if (action.id === FAULT && ['notice','fault'].includes(state.phase)) return {...state,phase:'impact',selected:FAULT}
    return {...state, phase:state.phase==='ready' && deviceById(action.id).status==='作业中'?'tracking':state.phase, selected:action.id}
  }
  if (action.type === 'open' && state.phase === 'impact') return { ...state, phase: 'assign', receiver: DEFAULT_RECEIVER }
  if (action.type === 'cancel' && state.phase === 'assign') return { ...state, phase: 'impact' }
  if (action.type === 'submit' && state.phase === 'assign' && eligible(state.receiver)) return { ...state, phase: 'loading' }
  return state
}

export const isFault = (phase: Phase) => !['initial', 'ready', 'tracking'].includes(phase)
export const isGuideStep = (phase: Phase) => ['initial', 'ready', 'tracking'].includes(phase) ? 0
  : ['notice', 'fault'].includes(phase) ? 1
  : phase === 'impact' ? 2 : 3

export const canInspect = (state:DispatchState,id:string) => state.phase==='ready' ? id==='012'
  : ['notice','fault','success','resumed'].includes(state.phase) && id===FAULT

const TRACK_END=routeDistance(0,326)
const TRACK_START=routeDistance(0,76)
export const trackedPath: readonly Point[] = [[122,76],[122,326]]
export const trackedStops = ['1F-JX18','1F-JX24'] as const
export function trackingTelemetry(traffic:Traffic, elapsedMs:number){
  const motion=traffic['012']
  const d=motion.distance ?? TRACK_START
  const distance=Math.max(0,TRACK_END-d)
  const seconds=(distance/SPEED + motion.dwell + PICK_DISTANCES.filter(p=>p>d&&p<TRACK_END).length*DWELL)/1000
  const timestamp=new Date(Date.UTC(2025,2,25,17,14,50)+elapsedMs).toISOString()
  return {distance:(distance/10).toFixed(1)+' m',time:seconds.toFixed(1)+' s',reported:timestamp.slice(0,19).replace('T',' '),progress:Math.max(0,Math.min(100,Math.round(100*(d-TRACK_START)/(TRACK_END-TRACK_START))))}
}

export function finishReassignment(traffic:Traffic,id:string){
  const path=reassignmentRoute(id,traffic)
  traffic[id].dispatch={path,distance:pathLength(path),arrived:true}
}
