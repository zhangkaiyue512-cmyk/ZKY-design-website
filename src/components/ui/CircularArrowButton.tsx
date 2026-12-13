import type { CSSProperties, MouseEventHandler } from 'react'
import { Link } from 'react-router-dom'
import { AnimatedArrow } from './AnimatedArrow'
import { cx } from './RollingText'

type CircularArrowButtonProps = {
  as?: 'button' | 'link' | 'span'
  to?: string
  onClick?: MouseEventHandler<HTMLElement>
  size?: number
  arrowSize?: number
  cardDriven?: boolean
  ariaLabel?: string
  tabIndex?: number
  className?: string
  translate?: 'yes' | 'no'
}

export function CircularArrowButton({
  as = 'button',
  to = '/',
  onClick,
  size = 44,
  arrowSize = 18,
  cardDriven = false,
  ariaLabel,
  tabIndex,
  className,
  translate,
}: CircularArrowButtonProps) {
  const classes = cx('ui-circular-arrow', className)
  const style = { '--ui-circle-size': `${size}px` } as CSSProperties
  const content = <AnimatedArrow direction="up-right" size={arrowSize} />

  if (as === 'link') {
    return (
      <Link
        className={classes}
        to={to}
        onClick={onClick}
        aria-label={ariaLabel}
        tabIndex={tabIndex}
        data-card-driven={cardDriven ? 'true' : undefined}
        style={style}
        translate={translate}
      >
        {content}
      </Link>
    )
  }

  if (as === 'span') {
    return (
      <span
        className={classes}
        data-card-driven={cardDriven ? 'true' : undefined}
        style={style}
        aria-hidden="true"
        translate={translate}
      >
        {content}
      </span>
    )
  }

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
      data-card-driven={cardDriven ? 'true' : undefined}
      style={style}
      translate={translate}
    >
      {content}
    </button>
  )
}
