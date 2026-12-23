import { chapterNumber, type ProjectDetail, type ProjectImage } from './types'

export const authingSlug = 'authing'

// Raw JPG exports are 3840px wide. Keep the source height as the coordinate authority.
const sourceHeights = [2160, 2160, 4904, 2876, 2160, 2160, 2160, 4186, 16010, 2160, 8712, 5476, 6180, 7548, 2824, 10878, 8116] as const
const descriptions = [
  "企业身份管理平台封面",
  "核心界面展示",
  "项目背景与双钻石设计流程",
  "项目推进计划",
  "竞品功能对照",
  "竞品特征对照",
  "用户反馈与问题洞察",
  "业务需求与设计方向",
  "视觉定位与设计规范",
  "主题切换",
  "导航架构与首页数据概览",
  "应用管理",
  "用户列表与表格",
  "权限管理",
  "品牌化登录配置",
  "身份自动化工作流",
  "更多界面与项目总结"
] as const
const groups = [
  { id: 'overview', title: '项目概览', summary: '从核心界面、项目目标到设计流程与推进计划。', targets: [
    [2, 111, '核心界面展示'], // 产品展示
    [3, 312, '项目背景与目标'], // 产品概述
    [3, 2386, '设计流程'], // 设计流程／双钻石设计模型
    [4, 312, '项目推进计划'], // 项目规划
  ] },
  { id: 'research', title: '设计研究与策略', summary: '结合竞品、用户反馈与业务需求明确改版方向。', targets: [
    [5, 311, '产品功能分析'], // 竞品功能
    [6, 312, '竞品分析'], // 竞品特征
    [7, 312, '用户反馈与问题'], // 问题洞察
    [8, 311, '设计目标'], // 业务需求
    [8, 2203, '设计方向与策略'], // 明确设计方向
  ] },
  { id: 'design-system', title: '视觉与设计规范', summary: '梳理视觉定位、设计规范与深浅色主题。', targets: [
    [9, 2738, '视觉风格定义'], // 视觉定义
    [9, 3502, '色彩规范'], // 色彩规范
    [9, 5272, '字体规范'], // 字体规范
    [9, 6644, '栅格与布局'], // 栅格定义
    [9, 8492, '间距与圆角'], // 圆角定义（前），间距定义 y=9805
    [9, 11217, '品牌与 Logo 设计'], // LOGO 设计
    [9, 12607, '图标规范'], // 图标设计
    [10, 312, '深浅色模式'], // 主题切换
  ] },
  { id: 'core', title: '核心业务体验升级', summary: '重构导航、首页概览及日常高频管理任务。', targets: [
    [11, 708, '导航架构重构'], // 重构导航与页面布局
    [11, 3475, '首页数据概览'], // 重构信息优先级
    [12, 311, '应用管理'], // 应用
    [13, 311, '用户列表与表格'], // 用户管理
    [14, 311, '权限管理'], // 权限管理
    [15, 311, '品牌化登录配置'], // 品牌化
  ] },
  { id: 'automation', title: '身份自动化设计', summary: '从流程管理到引导、模板与可视化工作流。', targets: [
    [16, 312, '身份自动化概述'], // 自动化
    [16, 964, '流程管理优化'], // 优化「流程管理」操作
    [16, 3418, '工作流创建引导'], // 逐步引导
    [16, 6160, '流程模板选择'], // 多流程选择
    [16, 8520, '可视化流程编排'], // 迅速搭建工作流
    [16, 8883, '自动化业务价值'], // 低代码编排与可复用工作流支持身份数据治理
  ] },
  { id: 'results', title: '更多页面', summary: '查看更多界面与项目总结。', targets: [
    [17, 420, '更多界面与项目总结'], // 更多界面
  ] },
] as const

const pad = (board: number) => chapterNumber(board - 1)
const assetId = (board: number) => 'authing-board-' + pad(board)
const chapterId = (id: string) => 'authing-' + id
const image = (board: number): ProjectImage => {
  const width = board === 1 ? 3200 : 2560
  const source = '/project-details/authing/' + pad(board)
  const original = source + '.webp'
  const compact = source + '-1440.webp'
  return {
    type: 'image',
    assetId: assetId(board),
    src: board === 10 ? original : compact,
    ...(board === 10 ? {} : {
      srcSet: `${compact} 1440w, ${original} ${width}w`,
      sizes: '(max-width: 599px) calc(100vw - 32px), (max-width: 1023px) calc(100vw - 64px), 1050px',
      previewSrc: original,
    }),
    alt: 'Authing｜' + descriptions[board - 1],
    width,
    height: Math.round(sourceHeights[board - 1] * width / 3840),
  }
}

export function authingPageLabel(image: ProjectImage) {
  return (image.assetId?.slice(-2) ?? '') + ' / 17'
}

// Positions are measured from the actual original heading regions, in the original JPG pixels.
export const authingDetail: ProjectDetail = {
  slug: authingSlug,
  title: 'Authing IDaaS V3.0',
  subtitle: '企业身份管理平台',
  category: 'B 端企业级产品设计',
  introduction: '面向企业与开发者的身份云平台，提供身份认证、用户目录、应用集成、权限管理及身份自动化能力。通过重构信息架构、优化关键任务流程及统一设计规范，提升企业身份管理体验。',
  attributes: [
    { label: 'CLIENT / 所属企业', value: '蒸汽记忆信息科技有限公司（Authing）' },
    { label: 'ROLE / 角色', value: 'UI/UX 设计师' },
    { label: 'TYPE / 类型', value: '企业级 SaaS 产品设计' },
    { label: 'YEAR / 年份', value: '2024' },
  ],
  cover: image(1),
  chapters: groups.map(({ id, title, summary, targets }) => ({
    id: chapterId(id), title, summary,
    subsections: Array.from(new Set<number>(targets.map(([board]) => board))).map(board => ({
      id: assetId(board),
      title: descriptions[board - 1],
      entries: [{ title: descriptions[board - 1], content: [image(board)] }],
    })),
  })),
  recommendations: ['flexgalaxy-ai', 'syrius-ai'],
  longImageAnchors: {
    version: 1,
    labelStyle: 'label',
    anchors: groups.flatMap(({ id, targets }) => targets.map(([board, y, title]) => ({
      chapterId: chapterId(id), assetId: assetId(board), ratio: y / sourceHeights[board - 1], title,
    }))).map(({ title, ...target }, order) => ({
      ...target, order, id: chapterNumber(order), label: chapterNumber(order) + ' ' + title, visible: true,
    })),
  },
}

