import type { ProjectDetail, ProjectImage } from './types'

const slug = 'authing-visual'
const board = (id: string, alt: string, sourceNode: string): ProjectImage => ({
  type: 'image',
  src: '/project-details/authing-visual/' + id + '-1440.webp',
  previewSrc: '/project-details/authing-visual/' + id + '.png',
  immediatePreviewTurn: true,
  alt,
  sourceNode,
  assetId: slug + '-' + id,
  width: 1920,
  height: 1080,
})

export const authingVisualDetail: ProjectDetail = {
  slug,
  title: 'Authing 运营视觉设计合集',
  subtitle: '品牌输出与运营海报',
  category: '运营视觉 / 品牌传播',
  introduction: '收录 Authing 年度回顾和合作伙伴体系的海报设计，展示品牌视觉在不同传播主题和移动端画面中的应用。',
  attributes: [
    { label: 'CLIENT / 所属企业', value: '蒸汽记忆信息科技有限公司（Authing）' },
    { label: 'TYPE / 类型', value: '运营视觉 / 品牌传播' },
  ],
  cover: board('01', 'Authing｜年度回顾与合作伙伴海报样机', '30:6735'),
  chapters: [{
    id: 'authing-visual-posters',
    title: '海报设计',
    summary: '展示 2022、2023 年度回顾与合作伙伴体系海报。',
    subsections: [{
      id: 'authing-visual-brand-output',
      title: '品牌输出',
      entries: [{
        title: '品牌输出',
        content: [board('02', 'Authing｜品牌输出与海报系列', '30:6686')],
      }],
    }],
  }],
  recommendations: ['authing-website', 'authing'],
}
