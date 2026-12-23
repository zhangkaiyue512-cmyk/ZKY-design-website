import type { ProjectDetail, ProjectImage, ProjectSubsection } from './types'

const slug = 'alibaba-giftbox'
const mediaBase = `/project-details/${slug}/`

const board = (number: string, alt: string, sourceNode: string, filename = number): ProjectImage => ({
  type: 'image',
  src: `${mediaBase}${filename}.webp`,
  srcSet: `${mediaBase}${filename}-960.webp 960w, ${mediaBase}${filename}.webp 1920w`,
  sizes: '(max-width: 767px) 100vw, (max-width: 1279px) 76vw, 1120px',
  previewSrc: `${mediaBase}${filename}.webp`,
  assetId: `${slug}-${number}`,
  alt,
  sourceNode,
  width: 1920,
  height: 1080,
})

function subsection(id: string, title: string, image: ProjectImage): ProjectSubsection {
  return { id: `${slug}-${id}`, title, entries: [{ title, content: [image] }] }
}

export const alibabaGiftboxDetail: ProjectDetail = {
  slug,
  title: '阿里云新金融品牌礼盒',
  subtitle: '新金融品牌礼赠设计',
  category: '品牌设计 / 包装设计',
  introduction: '以阿里橙和云智能蓝贯穿礼盒、手提袋和周边。上层内托展示品牌礼赠，下层抽屉单独收纳书刊；镭射腰封在开盒后露出，呈现材质细节。',
  attributes: [
    { label: 'CLIENT / 所属企业', value: '阿里云' },
    { label: 'TYPE / 类型', value: '品牌视觉 / 包装设计' },
  ],
  cover: {
    ...board('01', '新金融品牌礼盒｜全套礼赠组合', '1222:43127'),
    srcSet: '/project-details/alibaba-giftbox/01.webp 1920w, /project-details/alibaba-giftbox/01-3840.webp 3840w',
    sizes: '(max-width: 767px) 100vw, (max-width: 1600px) 92vw, 1472px',
    previewSrc: '/project-details/alibaba-giftbox/01-3840.webp',
  },
  chapters: [
    {
      id: `${slug}-presentation`,
      title: '品牌礼盒',
      summary: '从礼盒全貌看到双层抽屉和镭射腰封。',
      subsections: [
        subsection('overview', '品牌礼盒', board('02', '品牌礼盒｜阿里橙与云智能蓝', '1221:43126')),
        subsection('drawer', '双层抽屉', board('03', '双层抽屉｜上层内托和下层书刊收纳', '1222:43201')),
        subsection('sleeve', '镭射腰封', board('04', '镭射腰封｜银蓝紫折光与阿里云字标', '1222:43275')),
      ],
    },
    {
      id: `${slug}-production`,
      title: '包装工程图',
      summary: '展示包装视觉、手提袋展开和配套周边。',
      subsections: [
        subsection('artwork', '包装视觉', board('05', '包装视觉｜品牌图形、配色与腰封设计稿', '1223:43127', '05-r2')),
        subsection('bag', '手提袋展开', board('06', '手提袋展开｜橙色主面与蓝色侧褶', '1223:43201', '06-r2')),
        subsection('accessories', '周边与贴纸', board('07', '周边与贴纸｜系列贴纸和模块化数据线', '1231:43126', '07-r2')),
      ],
    },
  ],
  recommendations: ['alibaba-consulting', 'authing-visual'],
}
