import './intent-avatar.css'

export const syriusIntentRobotSource=import.meta.env.BASE_URL+'project-details/syrius-ai/professional-qa/intent-robot-hd.webp'

export function SyriusIntentAvatar({ src=syriusIntentRobotSource, size=21, once=false }: {src?:string;size?:18|21|24;once?:boolean} = {}) {
  return <span className="p10-intent-avatar" aria-hidden="true" data-size={size} data-once={once||undefined}><img src={src} className="p10-intent-robot" width={size} height={size} alt="" draggable={false}/></span>
}
