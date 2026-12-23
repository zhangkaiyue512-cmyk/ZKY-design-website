import type { ReactNode } from 'react'
import './flow-layers.css'

export function SyriusFlowLayers({ active, overview, children }: {
  active: boolean; overview: ReactNode; children: ReactNode
}) {
  return <div className="syrius-flow-layers" data-active={active}>
    <div className="syrius-flow-overview" aria-hidden={active || undefined} inert={active || undefined}>{overview}</div>
    {active && <div className="syrius-flow-live">{children}</div>}
  </div>
}
