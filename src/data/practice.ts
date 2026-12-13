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

export const practiceProjects: PracticeProject[] = [
  {
    slug: 'flexgalaxy-ai', title: 'FlexGalaxy.AI', product: '仓储机器人管理平台', year: 2026,
    description: '围绕智能仓储场景，构建覆盖地图、设备、作业规则与运营管理的产品体验。',
    detailCover: { previewSrc: '/practice/flexgalaxy.png', width: 1448, height: 1086 },
    layers: [['flexgalaxy.webp', -7.6, -5.24, 115.2, 137.65]],
  },
  {
    slug: 'syrius-ai', title: 'Syrius.AI', product: '仓储 AI 智能体平台', year: 2026,
    description: '将 AI 融入仓储业务场景，通过自然语言交互连接业务配置、运营分析与企业知识服务。',
    detailCover: { previewSrc: '/practice/syrius.png', width: 4096, height: 3072 },
    layers: [['syrius.webp', -1.2, -9.58, 102.4, 119.16]],
  },
  {
    slug: 'authing', title: 'Authing', product: '企业身份云平台', year: 2024,
    description: '围绕企业身份与访问管理场景，构建清晰、高效的产品操作体验。',
    detailCover: { previewSrc: '/practice/authing.png', width: 1365, height: 1024 },
    layers: [['authing.webp', -1.0, -2.15, 109.2, 116.17]],
  },
  {
    slug: 'authing-website', title: 'Authing Website', product: '品牌官方网站', year: 2024,
    description: '将品牌理念与产品价值转化为具有辨识度的数字化品牌体验。',
    detailCover: { previewSrc: '/practice/authing-website.png', width: 1365, height: 1024 },
    layers: [['authing-website.webp', -1.69, -4.99, 103.38, 109.98]],
  },
]

export const practiceBySlug = new Map(practiceProjects.map(project => [project.slug, project]))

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
