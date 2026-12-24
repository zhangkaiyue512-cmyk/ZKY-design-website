import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatedArrow } from '../ui/AnimatedArrow'
import { RollingText } from '../ui/RollingText'

export function PortfolioReturn({ className }: { className: string }) {
  const { state } = useLocation()
  const navigate = useNavigate()
  const previous = typeof state?.portfolioReturn === 'string' && /^\/portfolio\/?(?:\?|$)/.test(state.portfolioReturn)
    ? state.portfolioReturn : undefined

  return (
    <Link data-portfolio-return className={className} to={previous ?? '/portfolio'} onClick={event => {
      if (!previous || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      navigate(-1)
    }}>
      <AnimatedArrow direction="left" />
      <RollingText text="返回作品集" />
    </Link>
  )
}
