import { chapterNumber, type ProjectDetail, type ProjectImage } from './types'

export const authingWebsiteSlug = 'authing-website'

// Original 2× JPG exports; ratios refer to their intrinsic height.
const sourceHeights = [2160,15972,13234,14070,10140,6444,5434,18590,6358] as const
const descriptions = ['官网设计封面','项目背景与设计研究','设计策略与信息架构','视觉与设计规范','官网首页','移动端设计','导航与咨询设计','其他一级页面','项目成果'] as const
// 图 07 的「菜单」和「咨询」并排（原图约 y=719/720），共用一个图内定位。
const groups = [
  { id: 'research', title: '项目背景与设计研究', navigationTitle: '背景与设计研究', summary: '从项目背景、业务发展和市场现状切入，梳理用户角色与企业选型旅程。', targets: [
    [2, 0, '项目背景与设计思考'],
    [2, 5088, '业务体系'],
    [2, 7759, '市场现状'],
    [2, 10345, '用户画像'],
    [2, 12939, '用户旅程地图'],
  ] },
  { id: 'strategy', title: '设计策略与信息架构', navigationTitle: '策略与信息架构', summary: '围绕企业选型任务明确设计策略、官网信息架构和设计原则。', targets: [
    [3, 1584, '明确设计策略'],
    [3, 4243, '信息架构'],
    [3, 8000, '设计理念'],
    [3, 10681, '设计关键词'],
  ] },
  { id: 'design-system', title: '视觉与设计规范', summary: '统一视觉规范、图标、响应式布局与网页结构。', targets: [
    [4, 978, '基础视觉规范'],
    [4, 5524, '图标设计'],
    [4, 8184, '响应式布局'],
    [4, 11363, '网页结构与设计构思'],
  ] },
  { id: 'core', title: '核心页面体验设计', summary: '展示官网首页、移动端、导航与咨询及其他一级页面。', targets: [
    [5, 1562, '官网首页'],
    [6, 524, '移动端适配'],
    [7, 306, '导航与咨询'],
    [8, 415, '其他一级页面'],
  ] },
  { id: 'results', title: '项目成果', summary: '回顾官网体验升级成果。', targets: [
    [9, 1362, '项目成果与总结'],
  ] },
] as const

const pad = (board: number) => chapterNumber(board - 1)
const assetId = (board: number) => authingWebsiteSlug + '-board-' + pad(board)
const chapterId = (id: string) => authingWebsiteSlug + '-' + id
const image = (board: number): ProjectImage => {
  const width = board === 1 ? 3200 : 2560
  const prefix = '/project-details/authing-website/' + pad(board)
  const src = prefix + '.webp'
  return {
    type: 'image', assetId: assetId(board), src: board === 1 ? src : prefix + '-compact.webp',
    ...(board === 1 ? {} : { previewSrc: src }),
    alt: 'Authing 官网｜' + descriptions[board - 1],
    width, height: Math.round(sourceHeights[board - 1] * width / 3840),
    srcSet: board === 1 ? prefix + '-compact.webp 1280w, ' + src + ' ' + width + 'w' : undefined,
    sizes: board === 1
      ? '(min-width: 768px) calc(min(100vw, 1699px) - clamp(64px, 7.534vw, 128px)), calc(100vw - 40px)'
      : '(min-width: 1200px) calc(min(100vw, 1699px) - clamp(64px, 7.534vw, 128px) - 248px - clamp(32px, 2.825vw, 48px)), (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)',
  }
}

const strategyBoards = [
  { key: 'strategy', title: '明确设计策略', width: 2560, height: 2507 },
  { key: 'framework', title: '信息架构', width: 1920, height: 1080 },
  { key: 'concept', title: '设计理念与设计关键词', width: 2560, height: 3863 },
] as const
const strategyId = (key: string) => authingWebsiteSlug + '-board-03-' + key
function strategyImage(board: typeof strategyBoards[number]): ProjectImage {
  const prefix = '/project-details/authing-website/03-' + board.key
  const src = prefix + '.webp'
  return {
    type: 'image', assetId: strategyId(board.key), src: board.key === 'framework' ? src : prefix + '-compact.webp',
    previewSrc: src, alt: 'Authing 官网｜' + board.title, width: board.width, height: board.height,
  }
}
export function authingWebsitePageLabel(image: ProjectImage) {
  const special = strategyBoards.findIndex(board => image.assetId === strategyId(board.key))
  const original = Number(image.assetId?.slice(-2))
  const page = special >= 0 ? special + 3 : original > 3 ? original + 2 : original
  return String(page).padStart(2, '0') + ' / 11'
}

export const authingWebsiteDetail: ProjectDetail = {
  slug: authingWebsiteSlug,
  title: 'Authing 官网',
  subtitle: '企业级身份云平台官网体验升级',
  category: '企业官网设计 / Web Design',
  introduction: '围绕企业客户的身份管理产品选型路径，重构官网信息架构与品牌视觉体系，串联产品认知、方案对比、技术验证及采购决策，优化企业客户的自主选型与咨询转化体验。',
  attributes: [
    { label: 'CLIENT / 所属企业', value: '蒸汽记忆信息科技有限公司（Authing）' },
    { label: 'ROLE / 角色', value: 'UI/UX 设计师' },
    { label: 'TYPE / 类型', value: '企业官网设计 / Web Design' },
    { label: 'YEAR / 年份', value: '2024' },
  ],
  cover: image(1),
  chapters: groups.map(group => ({
    id: chapterId(group.id), title: group.title, navigationTitle: 'navigationTitle' in group ? group.navigationTitle : undefined, summary: group.summary,
    subsections: group.id === 'strategy' ? strategyBoards.map(board => ({
      id: strategyId(board.key), title: board.title,
      entries: [{ title: board.title, content: [strategyImage(board)] }],
    })) : Array.from(new Set<number>(group.targets.map(([board]) => board))).map(board => ({
      id: assetId(board),
      title: descriptions[board - 1],
      entries: [{ title: descriptions[board - 1], content: [image(board)] }],
    })),
  })),
  recommendations: ['authing', 'flexgalaxy-ai'],
  longImageAnchors: {
    version: 1,
    labelStyle: 'label',
    anchors: groups.flatMap(({ id, targets }) => targets.map(([board, y, title]) => ({
      chapterId: chapterId(id), title,
      assetId: board !== 3 ? assetId(board) : strategyId(y < 3760 ? 'strategy' : y < 7440 ? 'framework' : 'concept'),
      ratio: board !== 3 ? y / sourceHeights[board - 1]
        : y < 3760 ? y / 3760 : y < 7440 ? 0 : (y - 7440) / (13234 - 7440),
    }))).map(({ title, ...target }, order) => ({
      ...target, order, id: chapterNumber(order), label: chapterNumber(order) + ' ' + title, visible: true,
    })),
  },
}

