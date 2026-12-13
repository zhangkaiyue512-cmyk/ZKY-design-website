import type { ReactNode } from 'react'

type RollingTextProps = {
  text: string
  className?: string
  disabled?: boolean
}

export function RollingText({ text, className, disabled = false }: RollingTextProps) {
  return (
    <span
      className={className ? `ui-roll-text ${className}` : 'ui-roll-text'}
      data-roll-disabled={disabled ? 'true' : undefined}
    >
      <span className="ui-roll-text__track" data-text={text}>
        <span className="ui-roll-text__layer ui-roll-text__layer--primary">{text}</span>
      </span>
    </span>
  )
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export type WithChildren = {
  children?: ReactNode
}
