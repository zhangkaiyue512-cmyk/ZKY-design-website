import { cx } from './RollingText'

export type ArrowDirection = 'up-right' | 'up' | 'down' | 'left' | 'right' | 'download'

type AnimatedArrowProps = {
  direction: ArrowDirection
  size?: number
  ringed?: boolean
  variant?: 'nav' | 'footer'
  className?: string
  effect?: 'swap' | 'lift'
}

function UpRightSvg({ size, className }: { size: number; className: string }) {
  if (size >= 28) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M6 26L26 6M26 21V6H11" stroke="currentColor" strokeWidth="2.66667" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (size >= 18) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M4.5 13.5L13.5 4.5M13.5 12V4.5H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 13L13 3M13 10.5V3H5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DownSvg({ size, className }: { size: number; className: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 9L8 14L13 9M8 14L8 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function UpSvg({ size, className, ringed }: { size: number; className: string; ringed: boolean }) {
  // The pure arrow uses Figma node 2037:4221.
  const path = ringed ? 'M9 11.25L12 8.25L15 11.25M12 8.25L12 15.75' : 'M4.5 10.5L12 3M12 3L19.5 10.5M12 3V21'
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function LeftSvg({ size, className }: { size: number; className: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M7 3L2 8L7 13M2 8H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function RightSvg({ size, className }: { size: number; className: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M9 3L14 8L9 13M14 8H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DownloadArrowSvg({ size, variant, className }: { size: number; variant: 'nav' | 'footer'; className: string }) {
  const strokeWidth = variant === 'nav' ? 1.25 : 1.5
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M6.25 10L10 13.75L13.75 10M10 13.75V2.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AnimatedArrow({
  direction,
  size,
  ringed = false,
  variant = 'footer',
  className,
  effect = 'swap',
}: AnimatedArrowProps) {
  const resolvedSize =
    size ?? (direction === 'up' ? 24 : direction === 'download' ? (variant === 'nav' ? 20 : 18) : 16)
  const lift = direction === 'up' && effect === 'lift'

  const renderGlyph = (itemClass: string) => {
    switch (direction) {
      case 'up-right':
        return <UpRightSvg size={resolvedSize} className={itemClass} />
      case 'up':
        return <UpSvg size={resolvedSize} className={itemClass} ringed={ringed} />
      case 'down':
        return <DownSvg size={resolvedSize} className={itemClass} />
      case 'left':
        return <LeftSvg size={resolvedSize} className={itemClass} />
      case 'right':
        return <RightSvg size={resolvedSize} className={itemClass} />
      case 'download':
        return <DownloadArrowSvg size={resolvedSize} variant={variant} className={itemClass} />
    }
  }

  return (
    <span
      className={cx(
        'ui-arrow',
        `ui-arrow--${direction}`,
        ringed && direction === 'up' && 'ui-arrow--ringed',
        lift && 'ui-arrow--lift',
        className
      )}
      style={{ width: resolvedSize, height: resolvedSize }}
      aria-hidden="true"
    >
      {direction === 'up' && ringed && (
        <svg className="ui-arrow__frame" width={resolvedSize} height={resolvedSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )}
      {direction === 'download' && (
        <svg className="ui-arrow__tray" width={resolvedSize} height={resolvedSize} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M2.5 13.75V15.625C2.5 16.6605 3.33947 17.5 4.375 17.5H15.625C16.6605 17.5 17.5 16.6605 17.5 15.625V13.75"
            stroke="currentColor"
            strokeWidth={variant === 'nav' ? 1.25 : 1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span className="ui-arrow__clip">
        {renderGlyph('ui-arrow__item ui-arrow__item--primary')}
        {!lift && renderGlyph('ui-arrow__item ui-arrow__item--incoming')}
      </span>
    </span>
  )
}
