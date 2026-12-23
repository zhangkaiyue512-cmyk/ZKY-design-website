const publishedProjects = new Set(['flexgalaxy-ai', 'syrius-ai', 'alibaba-consulting', 'nci-app', 'authing', 'authing-website', 'icbc-scroll', 'icbc-bigdata', 'authing-visual', 'alibaba-giftbox'])

export function projectDetailUrl(slug: string) {
  return publishedProjects.has(slug) ? `/work/${slug}` : undefined
}

export function projectDetailSlug(pathname: string) {
  const slug = /^\/work\/([^/]+)\/?$/.exec(pathname)?.[1]
  return slug && publishedProjects.has(slug) ? slug : undefined
}
