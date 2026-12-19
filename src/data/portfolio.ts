import { projectDetailUrl } from './project-details/routes'
import { practiceBySlug } from './practice'

export const portfolioFilters = [
  { id: 'all', label: '全部' },
  { id: 'product', label: '产品与体验设计' },
  { id: 'visual', label: '视觉与设计实践' },
] as const

export type PortfolioFilter = typeof portfolioFilters[number]['id']
export type PortfolioColumns = 1 | 2 | 4
type ProjectCategory = Exclude<PortfolioFilter, 'all'>
export type CoverShape = 'wide' | 'square'

export interface PortfolioProject {
  id: string
  slug: string
  category: ProjectCategory
  brand: string
  title: string
  type: string
  tags: string
  cover: string
  compactCover?: string
  shape: CoverShape
  // Normalized source-image placement from the artwork frame in Figma.
  crop?: { width?: string; left?: string; top: string }
}

const projects: readonly PortfolioProject[] = [
  {
    id: '01', slug: 'flexgalaxy-ai', category: 'product',
    brand: 'FlexGalaxy.AI', title: '仓储机器人管理平台', type: 'B 端产品', tags: '复杂系统 / 交互设计',
    cover: '/practice/flexgalaxy.png', shape: 'wide',
    crop: { width: '120.26%', left: '-10.13%', top: '0%' },
  },
  {
    id: '02', slug: 'syrius-ai', category: 'product',
    brand: 'Syrius.ai', title: '仓储 AI 智能体平台', type: 'AI 产品', tags: '智能交互 / 人机协作',
    cover: '/practice/syrius.png', compactCover: '/practice/syrius.webp', shape: 'wide',
  },
  {
    id: '03', slug: 'authing', category: 'product',
    brand: 'Authing', title: '企业身份云平台', type: 'B 端产品', tags: '企业级 SaaS / 信息架构',
    cover: '/practice/authing.png', compactCover: '/practice/authing.webp', shape: 'wide',
    crop: { top: '0%' },
  },
  {
    id: '04', slug: 'authing-website', category: 'product',
    brand: 'Authing Website', title: '品牌官方网站', type: '网站设计', tags: '品牌视觉 / 响应式设计',
    cover: '/practice/authing-website.png', shape: 'wide',
  },
  {
    id: '05', slug: 'nci-app', category: 'product',
    brand: '掌上新华', title: '移动端产品设计', type: '移动端', tags: '金融服务 / 产品体验',
    cover: '/more-works/card-05.png', shape: 'square',
  },
  {
    id: '06', slug: 'jiaorongtong', category: 'product',
    brand: '交融通', title: '钉钉移动端应用', type: '移动端', tags: '企业应用 / 界面交互',
    cover: '/more-works/card-06.png', shape: 'square',
    crop: { top: '-4.37%' },
  },
  {
    id: '08', slug: 'alibaba-consulting', category: 'product',
    brand: '阿里云', title: '设计咨询平台', type: '网站设计', tags: '服务设计 / 产品体验',
    cover: '/more-works/card-08.png', shape: 'wide',
    crop: { top: '-58.77%' },
  },
  {
    id: '07', slug: 'authing-visual', category: 'visual',
    brand: 'Authing', title: '运营视觉设计合集', type: '运营视觉', tags: '运营设计 / 品牌传播',
    cover: '/more-works/card-07.png', shape: 'square',
  },
  {
    id: '09', slug: 'alibaba-giftbox', category: 'visual',
    brand: '阿里云', title: '新金融品牌礼盒', type: '品牌设计', tags: '品牌设计 / 包装设计',
    cover: '/more-works/alibaba-giftbox-drawer-square.webp', shape: 'square',
  },
  {
    id: '10', slug: 'icbc-scroll', category: 'visual',
    brand: '工银产品卷轴', title: '沉浸式数字体验', type: '数据可视化', tags: '数据可视化 / 金融科技',
    cover: '/more-works/card-10.png', shape: 'wide',
  },
  {
    id: '11', slug: 'icbc-bigdata', category: 'visual',
    brand: '工银全球大数据', title: '金融数据大屏', type: '数据可视化', tags: '数据可视化 / 金融科技',
    cover: '/more-works/card-11.png', shape: 'wide',
  },
]

// Rows from the three desktop frames, with each project's starting column.
type Placement = readonly [id: string, column: number]
const desktopRows: Record<PortfolioFilter, readonly (readonly Placement[])[]> = {
  all: [
    [['05', 1], ['01', 3]],
    [['02', 2]],
    [['03', 1], ['06', 4]],
    [['04', 2]],
    [['07', 1], ['08', 3]],
    [['10', 1], ['09', 4]],
    [['11', 2]],
  ],
  product: [
    [['05', 1], ['01', 3]],
    [['02', 2]],
    [['03', 1], ['06', 4]],
    [['04', 1], ['08', 3]],
  ],
  visual: [
    [['07', 1], ['10', 3]],
    [['11', 1], ['09', 4]],
  ],
}

type LayoutItem = { project: PortfolioProject; column: number; span: number }
const columnSpan = (project: PortfolioProject, columns: PortfolioColumns) => project.shape === 'wide' ? Math.min(2, columns) : 1

function placeDesktop(visible: PortfolioProject[], filter: PortfolioFilter) {
  const remaining = new Map(visible.map(project => [project.id, project]))
  const rows = desktopRows[filter].flatMap(row => {
    const items = row.flatMap(([id, column]) => {
      const project = remaining.get(id)
      if (!project) return []
      remaining.delete(id)
      return [{ project, column, span: columnSpan(project, 4) }]
    }).sort((a, b) => a.column - b.column)
    return items.length ? [items] : []
  })
  for (const project of remaining.values()) {
    rows.push([{ project, column: 1, span: columnSpan(project, 4) }])
  }
  return rows
}

function placeCompact(visible: PortfolioProject[], columns: 1 | 2) {
  const rows: LayoutItem[][] = []
  let column = 1
  let row: LayoutItem[] = []
  for (const project of visible) {
    const span = columnSpan(project, columns)
    if (column + span > columns + 1) {
      column = 1
      row = []
    }
    if (!row.length) rows.push(row)
    row.push({ project, column, span })
    column += span
  }
  return rows
}

export function portfolioLayout(filter: PortfolioFilter, columns: PortfolioColumns) {
  const visible = projects.filter(project => filter === 'all' || project.category === filter)
  const rows = columns === 4 ? placeDesktop(visible, filter) : placeCompact(visible, columns)
  return rows.flatMap((items, row) => items.map((item, index) => {
    const next = items[index + 1]
    const sharedEdge = next && next.column === item.column + item.span
    return {
      ...item,
      row: row + 1,
      rightEdge: item.column + item.span === columns + 1,
      topRight: !sharedEdge,
      bottomRight: !sharedEdge || item.project.shape !== next.project.shape,
    }
  }))
}

export type PlacedProject = ReturnType<typeof portfolioLayout>[number]

export const portfolioBySlug = new Map(projects.map(project => [project.slug, project]))

export function projectDetailPath(project: PortfolioProject) {
  return projectDetailUrl(project.slug) ?? (practiceBySlug.has(project.slug) ? '/work/' + project.slug : undefined)
}
