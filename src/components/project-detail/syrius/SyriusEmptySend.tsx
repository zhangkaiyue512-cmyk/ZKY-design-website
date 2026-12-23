import type { CSSProperties } from 'react'
import './empty-send.css'

const upwardSend = import.meta.env.BASE_URL + 'project-details/syrius-ai/general-qa/send.svg'

/** Visual-only disabled preview for a composer baked into an artwork or clip. */
export function EmptySend({ style }: { style?: CSSProperties }) {
  return <span className="syrius-empty-send" style={style} aria-hidden="true">
    <span><img src={upwardSend} alt="" draggable={false} /></span>
  </span>
}
