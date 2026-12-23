import type { ProjectChapter, ProjectDetail, ProjectImage } from './types'

type Board = readonly [file: string, node: string, title: string]

const image = (slug: string, [file, sourceNode, alt]: Board): ProjectImage => ({
  type: 'image',
  src: '/project-details/' + slug + '/' + file + '.png',
  width: 1920,
  height: 1080,
  assetId: slug + '-' + file,
  sourceNode,
  alt,
})

function chapter(slug: string, id: string, title: string, summary: string, boards: readonly Board[]): ProjectChapter {
  return {
    id: slug + '-' + id,
    title,
    summary,
    subsections: boards.map(board => ({
      id: slug + '-' + board[0],
      title: board[2],
      entries: [{ title: board[2], content: [image(slug, board)] }],
    })),
  }
}

const scroll = 'icbc-scroll'
const bigdata = 'icbc-bigdata'
const attributes = [
  { label: 'CLIENT / 所属企业', value: '小象工作' },
  { label: 'ROLE / 角色', value: 'UI 设计师' },
  { label: 'TYPE / 类型', value: '大屏设计 / 数据可视化' },
]

export const icbcScroll: ProjectDetail = {
  slug: scroll,
  title: '工银产品卷轴',
  subtitle: '沉浸式数字体验',
  category: '大屏设计 / 数据可视化',
  introduction: '以卷轴式画面组织工银产品内容，通过城市场景和图文信息呈现沉浸式大屏体验。',
  attributes: [
    ...attributes,
    { label: 'YEAR / 年份', value: '2018' },
  ],
  cover: image(scroll, ['01', '30:64507', '工银产品卷轴｜项目背景']),
  chapters: [
    chapter(scroll, 'interface', '界面设计', '从全景展开到内容浏览，展示卷轴中的场景与信息层级。', [
      ['02', '30:64508', '界面总览'],
      ['03', '30:64503', '城市场景'],
      ['04', '30:64504', '场景详情'],
    ]),
    chapter(scroll, 'showcase', '效果展示', '', [
      ['05', '30:64505', '多场景效果展示'],
    ]),
  ],
  recommendations: [bigdata, 'alibaba-consulting'],
}

export const icbcBigdata: ProjectDetail = {
  slug: bigdata,
  title: '工银全球大数据',
  subtitle: '金融数据大屏',
  category: '大屏设计 / 数据可视化',
  introduction: '以地图为中心组织金融数据，从全球总览到中国地图呈现不同尺度的信息，并用两侧图表补充关键数据。',
  attributes: [
    ...attributes,
    { label: 'YEAR / 年份', value: '2019' },
  ],
  cover: image(bigdata, ['01', '30:64498', '工银全球大数据｜全球总览']),
  chapters: [
    chapter(bigdata, 'interface', '大屏界面', '以中国地图为中心，展示区域分布与两侧指标图表。', [
      ['02', '30:64494', '中国地图与数据面板'],
    ]),
  ],
  recommendations: [scroll, 'alibaba-consulting'],
}
