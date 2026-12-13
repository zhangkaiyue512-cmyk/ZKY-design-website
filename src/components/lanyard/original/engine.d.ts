export type Point3 = [number, number, number]
export interface Frame {
  center: Point3
  x: Point3
  y: Point3
  z: Point3
}
export interface LanyardParams {
  edgeColor: string
  strapColor: string
  strapText: string
  strapTextColor: string
  labelFont: {fontFamily: string; fontWeight: number | string; fontStyle?: string}
  clipFinish: 'Gunmetal' | 'Black' | 'Gold' | 'Silver'
  cardSize: number
  cardPosition: number
  anchorX: number
  gravity: number
  damping: number
  pullRange: number
  idleMotion: boolean
  dropIn: boolean
  lightAngle: number
  lightIntensity: number
  gloss: number
  cardTone: 'Filmic' | 'Natural'
  shadow: boolean
  shadowOpacity: number
}
export interface LanyardDesign extends Partial<LanyardParams> {
  frontUrl: string
  backUrl: string
}
export const defaults: LanyardParams
export interface Simulation {
  n: number
  pos: Float32Array
  prev: Float32Array
  inv: Float32Array
  ropeLambda: Float32Array
  card0: number
  hole: number
  anchor: Point3
  seg: number
  dragging: boolean
  dragKind: 'strap' | 'card'
  dragUV: [number, number]
  dragTarget: Point3
  smoothTarget: Point3
  time: number
  yaw: number
  yawRaw: number
  base: number
  feed: number
  feedVel: number
  maxFeed: number
  viewHW: number
  viewHH: number
  camD: number
  get(index: number): Point3
  set(index: number, point: Point3, updatePrevious?: boolean): void
  step(dt: number, gravity: number, damping: number, idle: number, yawStiffness?: number, targetYaw?: number): void
  release(maxSpeed: number): void
  cardFrame(): Frame
  energy(): number
  length(): number
  grabPoint(): Point3
}
export interface Options {
  live: boolean
  shadowCanvas?: HTMLCanvasElement
  params?: Partial<LanyardParams>
  onGrab?(event: PointerEvent, simulation: Simulation): void
  onMove?(event: PointerEvent, simulation: Simulation): void
  onRelease?(event: PointerEvent, simulation: Simulation): void
  beforeStep?(simulation: Simulation, dt: number): void
  step?(simulation: Simulation, dt: number, gravity: number, damping: number, idle: number): void
  afterStep?(simulation: Simulation, dt: number): void
  keepAlive?(simulation: Simulation, quietTime: number): boolean
  onFrame?(simulation: Simulation, keepRunning: boolean): void
}
export interface LanyardEngine {
  readonly simulation: Simulation
  readonly pointerId: number
  hitCard(x: number, y: number): { p: Point3; u: number; v: number } | null
  hitStrap(x: number, y: number): { p: Point3; node: number; t: number } | null
  project(point: Point3): { x: number; y: number; w: number }
  wake(): void
  draw(): void
  cancelDrag(): void
  setParams(params: Partial<LanyardParams>): void
  setDesign(design: LanyardDesign): Promise<void>
  destroy(): void
}
export function createLanyard(canvas: HTMLCanvasElement, options: Options): LanyardEngine | null
