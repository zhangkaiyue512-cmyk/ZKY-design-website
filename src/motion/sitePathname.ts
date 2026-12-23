// React Router paths omit the deployment directory; browser URLs include it.
export function sitePathname(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
  if (base && pathname === base) return '/'
  return base && pathname.startsWith(base + '/') ? pathname.slice(base.length) : pathname
}
