import { type LongImageAnchor, type ProjectDetail, type ProjectImage } from './types'

export const nciSlug = 'nci-app'
export const nciProjectPeriod = '2021.06 — 2022.02'
export const nciProjectAttributes = [
  { label: 'CLIENT / 所属企业', value: '新华保险' },
  { label: 'ROLE / 角色', value: '体验设计师' },
  { label: 'TYPE / 类型', value: '移动端产品设计' },
  { label: 'YEAR / 年份', value: nciProjectPeriod.slice(-7, -3) },
]
export type NciBoardNumber =
  | '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08'
  | '09' | '10' | '11' | '12' | '13' | '14' | '15' | '16'

const names: Readonly<Record<NciBoardNumber, string>> = {
  '01': '项目概览',
  '02': '核心界面总览',
  '03': '项目背景与目标',
  '04': '用户需求与设计策略',
  '05': '信息架构',
  '06': '设计规范',
  '07': '首页与核心入口',
  '08': '产品浏览与投保',
  '09': '完整投保流程',
  '10': '适老化体验',
  '11': '产品详情与单手操作',
  '12': '保单服务与投保反馈',
  '13': '首次使用体验',
  '14': '辅助界面与个人管理',
  '15': '缺省状态设计',
  '16': '项目成果与总结',
}

const chapters = [
  { key: 'overview', title: '项目概览', summary: '项目简介与核心界面总览。', boards: ['01', '02'] },
  { key: 'strategy', title: '背景与设计策略', summary: '项目目标、用户需求、设计策略与信息架构。', boards: ['03', '04', '05'] },
  { key: 'guidelines', title: '设计规范', summary: '移动端设计规范。', boards: ['06'] },
  { key: 'experience', title: '核心体验设计', summary: '首页、产品投保、适老化和保单服务。', boards: ['07', '08', '09', '10', '11', '12'] },
  { key: 'delivery', title: '设计交付与成果', summary: '首次使用、个人管理、缺省状态与项目总结。', boards: ['13', '14', '15', '16'] },
] as const
type NciChapterKey = typeof chapters[number]['key']

/** Directory definitions are independent of the gallery order; a board can have several points. */
type NciAnchorSeed = readonly [id: string, chapter: NciChapterKey, board: NciBoardNumber, ratio: number, label?: string]
const directory: readonly NciAnchorSeed[] = [
  ['overview', 'overview', '01', 0],
  ['key-screens', 'overview', '02', 0],
  ['objectives', 'strategy', '03', 0],
  ['needs-strategy', 'strategy', '04', 0],
  ['information-architecture', 'strategy', '05', 0],
  ['design-guidelines', 'guidelines', '06', 0],
  ['home-entry', 'experience', '07', 0],
  ['product-browse', 'experience', '08', 0],
  ['application-flow', 'experience', '09', 0],
  ['senior-experience', 'experience', '10', 0],
  ['one-hand', 'experience', '11', 0],
  ['policy-feedback', 'experience', '12', 0],
  ['onboarding', 'delivery', '13', 0],
  ['account-management', 'delivery', '14', 0],
  ['empty-states', 'delivery', '15', 0],
  ['outcomes', 'delivery', '16', 0],
]

const chapterId = (key: NciChapterKey) => nciSlug + '-' + key
export const nciAssetId = (board: NciBoardNumber) => nciSlug + '-board-' + board

export interface NciArtwork {
  src: string
  width: number
  height: number
  previewSrc?: string
}

export interface NciOverlay {
  id: string
  src: string
  compactSrc?: string
  media: 'video' | 'image'
  loop?: boolean
  /** Rectangle in native 1920 x 1080 board pixels, before the board is scaled. */
  rect: readonly [x: number, y: number, width: number, height: number]
}

export interface NciMedia {
  cover: ProjectImage
  boards: Readonly<Record<NciBoardNumber, NciArtwork>>
  overlays: Readonly<Partial<Record<NciBoardNumber, readonly NciOverlay[]>>>
  period?: string
}

export const nciDirectory = directory.map(([id, key, board, ratio, label], order): LongImageAnchor => ({
  id,
  chapterId: chapterId(key),
  assetId: nciAssetId(board),
  label: label ?? names[board],
  ratio,
  order,
  visible: true,
}))

export function createNciDetail(media: NciMedia): ProjectDetail {
  return {
    slug: nciSlug,
    title: '掌上新华',
    subtitle: '保险服务平台体验升级',
    category: '移动端产品设计',
    introduction: '以寿险业务为主体，围绕健康、养老及财富管理等服务，打造以客户为中心的线上保险服务平台。',
    attributes: nciProjectAttributes,
    cover: media.cover,
    chapters: chapters.map(({ key, title, summary, boards }) => ({
      id: chapterId(key),
      title,
      summary,
      subsections: boards.map(board => {
        const title = names[board]
        return {
          id: nciSlug + '-page-' + board,
          title,
          entries: [{
            title,
            content: [{ type: 'image', ...media.boards[board], assetId: nciAssetId(board), alt: '掌上新华 · ' + title }],
          }],
        }
      }),
    })),
    recommendations: ['flexgalaxy-ai', 'alibaba-consulting'],
    longImageAnchors: { version: 1, labelStyle: 'label', anchors: nciDirectory },
  }
}

export function nciBoardViewsByAsset(media: NciMedia) {
  const boards = Object.keys(media.boards) as NciBoardNumber[]
  return new Map(boards.map(board => [nciAssetId(board), {
    pageLabel: board + ' / ' + boards.length,
    previewSrc: media.boards[board].previewSrc,
    overlays: media.overlays[board],
  }]))
}
