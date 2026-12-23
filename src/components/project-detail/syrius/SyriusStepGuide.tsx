import { createContext, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import type { GuideClickCue } from "../flexgalaxy/FlexGalaxyInteractionGuide"
import { useProjectHotspotFeedback } from '../ProjectHotspotFeedback'

export type Sequence = { index: number; working: boolean; blocked?: string; freeFrom?: number; run: (index: number) => void }
type SequenceStatus = Pick<Sequence, 'index' | 'working' | 'blocked'>
export const SyriusSequenceBridge = createContext<{
  show: (state: SequenceStatus) => void
  command: RefObject<Sequence['run'] | null>
} | null>(null)

export function useSyriusSequenceGuide() {
  const [status, show] = useState<SequenceStatus>({ index: 0, working: false })
  const command = useRef<Sequence['run'] | null>(null)
  const bridge = useRef({ show, command }).current
  return { bridge, sequence: { ...status, run: (index: number) => command.current?.(index) } }
}


type Step = { key: string; title: string; description: string; target: string; image?: string; passive?: boolean }

export function SyriusStepGuide({ id, label, steps, children, onReplay, replayCard, replayPill = false, sequence, mistakeOnly, stepCue }: {
  id: string; label: string; steps: readonly Step[]; children: ReactNode; onReplay?: () => void; replayPill?: boolean; sequence?: Sequence; mistakeOnly?: boolean; stepCue?: GuideClickCue; replayCard: { title: string; description: string; image: string }
}) {
  const stage = useRef<HTMLDivElement>(null)
  const cue = useProjectHotspotFeedback({squareHintTargets: '.p10-send, button[data-syrius-send], [data-main=send], .p12-primary[data-main=confirm], .p12-form-action[data-main=publish]', matchTransformedRadii: true, trackDuringHint: true })
  function pointTo(step: Step) {
    const root = stage.current
    if (!root) return
    const find = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector)).find(node =>
      node.getClientRects().length && !node.closest('[inert], [aria-hidden="true"]')
      && !node.matches(':disabled') && getComputedStyle(node).visibility !== 'hidden')
    const target = find(step.target)
    const fallback = !target && steps.filter(value => !value.passive).map(value => find(value.target)).find(Boolean)
    const control = target || fallback
    if (!control) {
      root.scrollIntoView({ block: 'center', behavior: 'instant' })
      return
    }
    control.scrollIntoView({ block: 'center', behavior: 'instant' })
    if ((target && step.passive) || !control.matches('button, [role="button"]')) return
    control.focus({ preventScroll: true })
    cue.hint(root, root, undefined, node => node === control || node.contains(control))
  }
  return <div className="detail-story__guided-artwork">
    <div ref={stage} className="syrius-step-guide-stage" style={{ position: 'relative' }}>
      {children}{cue.overlay}
    </div>
    <ProjectInteractionGuide id={id} label={label} mistakeOnly={mistakeOnly} stepCue={stepCue} actions={[
      ...steps.map(({ image, ...step }, i) => ({
        ...step,
        src: image,
        crop: 'cover' as const,
        // Guide cards are always usable; the demo controls what actions are actually available.
        run: () => sequence ? sequence.run(i) : pointTo(step),
      })),
      ...(onReplay ? [{ key: replayPill ? 'replay' : 'restart-exhibit', title: replayCard.title, description: replayCard.description, src: replayPill ? undefined : replayCard.image, crop: 'cover' as const, run: () => {
        cue.clear()
        onReplay()
        if (!replayPill) stage.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
      } }] : []),
    ]} />
  </div>
}
