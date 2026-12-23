import { chapterNumber, type ProjectChapter, type ProjectDetail, type ProjectImage } from './types'

export const flourishSlug = 'alibaba-consulting'

const chapterKeys = ['overview', 'layout', 'visual', 'home', 'inner'] as const
type ArtworkKey = typeof chapterKeys[number]

const chapterContent: Record<ArtworkKey, { title: string; summary: string }> = {
  overview: { title: '项目概览', summary: '界面策划、用户群体画像与风格定义。' },
  layout: { title: '页面框架', summary: '最大有效区、响应式适配与网站框架。' },
  visual: { title: '视觉规范', summary: '统一品牌、字体与图标规范。' },
  home: { title: '首页设计', summary: '设计解析、首页展示与 F 型阅读模式。' },
  inner: { title: '内页设计', summary: '查看项目的部分内页设计。' },
}

// Offsets measured at the first visible stroke of each title on the 4096px source WebPs.
const sourceHeight = 4096
const anchorPositions: readonly (readonly [ArtworkKey, string, string, number])[] = [
  ['overview', 'overview', '界面规划', 489],
  ['overview', 'personas', '用户画像', 2126],
  ['overview', 'interface-style', '界面风格定义', 3235],
  ['layout', 'layout', '网页最大有效区', 127],
  ['layout', 'adaptation', '适配原则', 1705],
  ['layout', 'site-structure', '网站框架', 2782],
  ['visual', 'visual', '品牌统一', 105],
  ['visual', 'typography', '字体规范', 1687],
  ['visual', 'iconography', '图标规范', 3209],
  ['home', 'home', '设计解析', 74],
  ['home', 'homepage-display', '首页展示', 1334],
  ['home', 'f-pattern', 'F 型阅读模式', 3550],
  ['inner', 'inner', '内页展示', 69],
]

const chapterIdOf = (key: ArtworkKey) => 'flourish-' + key
const assetIdOf = (key: ArtworkKey) => 'flourish-artwork-' + key
type VerifiedArtwork = Omit<ProjectImage, 'interactive'> & { interactive?: never }

export interface FlourishArtwork {
  cover: VerifiedArtwork
  groups: Record<ArtworkKey, readonly [VerifiedArtwork]>
}

function createChapter(key: ArtworkKey, index: number, image: VerifiedArtwork): ProjectChapter {
  const id = chapterIdOf(key)
  const number = chapterNumber(index)
  return {
    id,
    ...chapterContent[key],
    subsections: [{
      id: id + '-content',
      title: number,
      entries: [{ title: number, content: [{ ...image, assetId: assetIdOf(key) }] }],
    }],
  }
}

export function createFlourishDetail(artwork: FlourishArtwork): ProjectDetail {
  return {
    slug: flourishSlug,
    title: 'Flourish',
    subtitle: '阿里云设计咨询平台',
    category: '网站设计 / 产品体验',
    introduction:
      'Flourish 是阿里云设计面向大客户交付场景推出的设计咨询平台，提供设计咨询服务、客户体验管理方案与交付工具。',
    attributes: [
      { label: 'CLIENT / 所属企业', value: '阿里云计算有限公司' },
      { label: 'ROLE / 角色', value: '体验设计师' },
      { label: 'TYPE / 类型', value: '企业级设计咨询平台' },
      { label: 'YEAR / 年份', value: '2022' },
    ],
    cover: artwork.cover,
    chapters: chapterKeys.map((key, index) => createChapter(key, index, artwork.groups[key][0])),
    recommendations: ['flexgalaxy-ai', 'syrius-ai'],
    longImageAnchors: {
      version: 1,
      labelStyle: 'label',
      anchors: anchorPositions.map(([key, id, label, sourceY], order) => ({
        id,
        chapterId: chapterIdOf(key),
        assetId: assetIdOf(key),
        label,
        ratio: sourceY / sourceHeight,
        order,
        visible: true,
      })),
    },
  }
}
