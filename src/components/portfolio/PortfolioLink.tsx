import { Link } from 'react-router-dom'
import { AnimatedArrow } from '../ui/AnimatedArrow'
import { cx, RollingText } from '../ui/RollingText'
import '../../styles/portfolio-link.css'

interface PortfolioLinkProps {
  label: string
  className?: string
  iconClassName?: string
  landed?: boolean
}

export function PortfolioLink({ label, className, iconClassName, landed }: PortfolioLinkProps) {
  return (
    <Link className={cx('portfolio-link', 'ui-button-trigger', className)} to="/portfolio" data-landed={landed}>
      <RollingText text={label} />
      <AnimatedArrow direction="up-right" size={18} className={iconClassName} />
    </Link>
  )
}
