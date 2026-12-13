import { cx } from './RollingText'
import '../../styles/brand-crosshair.css'

export function BrandCrosshair({ className }: { className?: string }) {
  return (
    <span className={cx('brand-crosshair', className)} aria-hidden="true">
      <span className="brand-crosshair__arm brand-crosshair__arm--top" />
      <span className="brand-crosshair__arm brand-crosshair__arm--right" />
      <span className="brand-crosshair__arm brand-crosshair__arm--bottom" />
      <span className="brand-crosshair__arm brand-crosshair__arm--left" />
    </span>
  )
}
