import type { HTMLAttributes } from 'react'
import { ContentReveal } from './ContentReveal'

type ScrollFadeProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article' | 'aside' | 'li'
  durationMs?: number
}

export function ScrollFade(props: ScrollFadeProps) {
  return <ContentReveal {...props} distance={0} />
}
