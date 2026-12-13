import type { MouseEventHandler, Ref } from 'react'
import { AnimatedArrow } from './AnimatedArrow'
import { RollingText, cx } from './RollingText'

type ScrollButtonProps = {
  as?: 'button' | 'anchor'
  href?: string
  direction: 'up' | 'down'
  label: string
  ringed?: boolean
  iconSize?: number
  className?: string
  translate?: 'yes' | 'no'
  onClick?: MouseEventHandler<HTMLElement>
  buttonRef?: Ref<HTMLButtonElement>
  arrowEffect?: 'swap' | 'lift'
}

export function ScrollButton({
  as = 'button',
  href = '#',
  direction,
  label,
  ringed = false,
  iconSize,
  className,
  translate,
  onClick,
  buttonRef,
  arrowEffect,
}: ScrollButtonProps) {
  const classes = cx('ui-scroll-btn ui-button-trigger', className)
  const content = (
    <>
      <RollingText text={label} />
      <AnimatedArrow direction={direction} ringed={ringed} size={iconSize} effect={arrowEffect} />
    </>
  )

  if (as === 'anchor') {
    return (
      <a className={classes} href={href} onClick={onClick} translate={translate}>
        {content}
      </a>
    )
  }

  return (
    <button ref={buttonRef} type="button" className={classes} onClick={onClick} translate={translate}>
      {content}
    </button>
  )
}
