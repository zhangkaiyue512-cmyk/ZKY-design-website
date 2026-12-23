import { authingWebsiteDetail } from './project-details/authing-website'
import { flexGalaxy } from './project-details/flexgalaxy'
import { nciProjectPeriod, nciSlug } from './project-details/nci'
import { syrius } from './project-details/syrius'

// Local Figma artwork, back to front. The crop is relative to the rounded image frame.
type CoverLayer = readonly [file: string, left: number, top: number, width: number, height: number]

export interface PracticeProject {
  slug: string
  title: string
  product: string
  year: number
  description: string
  detailCover: { previewSrc: string; width: number; height: number }
  layers: readonly CoverLayer[]
}

export const FLEXGALAXY_CARD_IMAGE = 'flexgalaxy-card.webp'

export const practiceProjects: PracticeProject[] = [
  {
    slug: 'flexgalaxy-ai', title: 'FlexGalaxy.AI', product: '仓储机器人管理平台', year: 2026,
    description: '围绕智能仓储场景，构建覆盖地图、设备、作业规则与运营管理的产品体验。',
    detailCover: { previewSrc: '/practice/flexgalaxy.png', width: 1448, height: 1086 },
    layers: [[FLEXGALAXY_CARD_IMAGE, 0, 0, 100, 100]],
  },
  {
    slug: 'syrius-ai', title: 'Syrius.AI', product: '仓储 AI 智能体平台', year: 2026,
    description: '将 AI 融入仓储业务场景，通过自然语言交互连接业务配置、运营分析与企业知识服务。',
    detailCover: { previewSrc: '/practice/syrius.png', width: 4096, height: 3072 },
    layers: [['syrius-cover-1440.webp', -1.2, -9.58, 102.4, 119.16]],
  },
  {
    slug: 'nci-app', title: '掌上新华', product: '保险服务平台体验升级', year: 2021,
    description: '围绕健康、养老及财富管理服务，打造以客户为中心的线上保险服务体验。',
    detailCover: { previewSrc: '/practice/nci-featured.png', width: 1448, height: 1086 },
    layers: [['nci-featured-1200.webp', 0, -5.3, 113, 113]],
  },
  {
    slug: 'authing-website', title: 'Authing Website', product: '品牌官方网站', year: 2022,
    description: '将品牌理念与产品价值转化为具有辨识度的数字化品牌体验。',
    detailCover: { previewSrc: '/practice/authing-website.png', width: 1365, height: 1024 },
    layers: [['authing-website.webp', -1.69, -4.99, 103.38, 109.98]],
  },
]

export const practiceBySlug = new Map(practiceProjects.map(project => [project.slug, project]))

const featuredPeriods = new Map([
  [authingWebsiteDetail.slug, authingWebsiteDetail.attributes?.find(attribute => attribute.label === 'YEAR / 年份')?.value],
  [flexGalaxy.slug, flexGalaxy.attributes?.find(attribute => attribute.label === 'SCOPE / 范围')?.value],
  [nciSlug, nciProjectPeriod],
  [syrius.slug, syrius.attributes?.find(attribute => attribute.label === 'YEAR / 项目时间')?.value],
])

export function featuredEndYear(project: PracticeProject): number {
  // Use the year of project completion on featured cards.
  const years = featuredPeriods.get(project.slug)?.match(/\b(?:19|20)\d{2}\b/g)
  return years?.length ? Number(years[years.length - 1]) : project.year
}


// Each row is a single six-item cycle. Widths include the padding in the two Figma sizes.
export type Capability = readonly [label: string, icon: string, width: number, compactWidth: number]
export const capabilities: readonly (readonly Capability[])[] = [
  [
    ['AI 智能体', 'sparkles', 133, 84.58],
    ['企业级后台', 'computer-desktop', 154, 97.58],
    ['品牌官网', 'window', 136, 86.58],
    ['APP', 'device-phone-mobile', 110, 69.30],
    ['小程序', 'squares-plus', 118, 74.58],
    ['数据大屏', 'presentation-chart-bar', 136, 86.58],
  ],
  [
    ['设计系统', 'rectangle-stack', 136, 86.58],
    ['品牌视觉', 'computer-desktop', 136, 86.58],
    ['运营海报', 'photo', 136, 86.58],
    ['Banner', 'rectangle-group', 129, 81.58],
    ['交互动效', 'play-circle', 136, 86.58],
    ['图标设计', 'pencil-square', 136, 86.58],
  ],
]
