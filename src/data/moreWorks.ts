export interface MoreWorkItem {
  id: string
  indexLabel: string
  title: string
  subtitle: string
  caption: string
  href: string
  logo: string
  logoVariant?: 'wide-nci' | 'flip-icbc'
  image: string
  tags: readonly string[]
  imageCrop?: {
    left: string
    top: string
    width: string
    height: string
  }
  topGradient?: string
}

export const moreWorksHeading = {
  eyebrow: '（05）更多设计实践',
  intro: '在核心产品设计之外，我也探索移动端体验、品牌视觉与数字化表达，让设计能力在不同场景中持续延伸。',
} as const

export const moreWorkItems: readonly MoreWorkItem[] = [
  {
    id: 'flexgalaxy-ai',
    indexLabel: '01',
    title: '仓储机器人管理平台',
    subtitle: 'FlexGalaxy.AI',
    caption: 'FlexGalaxy.AI — 仓储运营管理平台',
    href: '/work/flexgalaxy-ai',
    logo: '/more-works/logo-flags.svg',
    image: '/more-works/card-01.webp',
    tags: ['企业级产品', '复杂系统', '交互设计'],
    imageCrop: { left: '-24.07%', top: '-21.54%', width: '143.99%', height: '157.46%' },
  },
  {
    id: 'syrius-ai',
    indexLabel: '02',
    title: '仓储 AI 智能体平台',
    subtitle: 'Syrius.ai',
    caption: 'Syrius.ai — 仓储AI智能体平台',
    href: '/work/syrius-ai',
    logo: '/more-works/logo-syrius.svg',
    image: '/more-works/card-02.webp',
    tags: ['AI 产品', '智能交互', '人机协作'],
  },
  {
    id: 'authing-idaas',
    indexLabel: '03',
    title: '企业身份云平台',
    subtitle: 'Authing IDaaS',
    caption: 'Authing — 企业身份云平台',
    href: '/work/authing',
    logo: '/more-works/logo-authing.svg',
    image: '/more-works/card-03.webp',
    tags: ['企业级SaaS', '信息架构', '双主题设计'],
  },
  {
    id: 'authing-website',
    indexLabel: '04',
    title: 'Authing官方网站',
    subtitle: 'Brand Website',
    caption: 'Authing — 品牌官方网站',
    href: '/work/authing-website',
    logo: '/more-works/logo-authing.svg',
    image: '/more-works/card-04.webp',
    tags: ['网站设计', '品牌视觉', '响应式设计'],
  },
  {
    id: 'nci-app',
    indexLabel: '05',
    title: '掌上新华 APP',
    subtitle: 'Mobile App',
    caption: '掌上新华 — 移动端产品设计',
    href: '/portfolio',
    logo: '/more-works/logo-nci.svg',
    logoVariant: 'wide-nci',
    image: '/more-works/card-05.webp',
    tags: ['移动端设计', '金融服务', '产品体验'],
  },
  {
    id: 'jiaorongtong',
    indexLabel: '06',
    title: '交融通-钉钉',
    subtitle: 'DingTalk',
    caption: '交融通 — 钉钉移动端应用',
    href: '/portfolio',
    logo: '/more-works/logo-dingtalk.svg',
    image: '/more-works/card-06.webp',
    tags: ['企业应用', '移动端设计', '界面交互'],
    imageCrop: { left: '0.07%', top: '9.62%', width: '100%', height: '100%' },
    topGradient: 'linear-gradient(180deg, #0a235d 13.054%, rgba(10, 35, 93, 0) 20%)',
  },
  {
    id: 'authing-visual',
    indexLabel: '07',
    title: 'Authing运营视觉',
    subtitle: 'Visual Design',
    caption: 'Authing — 运营视觉设计合集',
    href: '/portfolio',
    logo: '/more-works/logo-authing.svg',
    image: '/more-works/card-07.webp',
    tags: ['运营设计', '长图设计', '品牌传播'],
  },
  {
    id: 'alibaba-consulting',
    indexLabel: '08',
    title: '阿里云设计咨询平台',
    subtitle: 'Design Consulting',
    caption: '阿里云 — 设计咨询平台',
    href: '/portfolio',
    logo: '/more-works/logo-alibaba-cloud.svg',
    image: '/more-works/card-08.webp',
    tags: ['企业级平台', '服务设计', '产品体验'],
    imageCrop: { left: '-14.5%', top: '-26.99%', width: '135.01%', height: '135.01%' },
  },
  {
    id: 'alibaba-giftbox',
    indexLabel: '09',
    title: '阿里云新金融礼盒',
    subtitle: 'Brand Packaging',
    caption: '阿里云 — 新金融品牌礼盒',
    href: '/work/alibaba-giftbox',
    logo: '/more-works/logo-alibaba-cloud.svg',
    image: '/more-works/alibaba-giftbox-drawer-portrait.webp',
    tags: ['品牌设计', '包装设计', '视觉创意'],
  },
  {
    id: 'icbc-scroll',
    indexLabel: '10',
    title: '工银产品卷轴',
    subtitle: 'Digital Experience',
    caption: '工银产品卷轴 — 沉浸式数字体验',
    href: '/portfolio',
    logo: '/more-works/logo-icbc.svg',
    logoVariant: 'flip-icbc',
    image: '/more-works/card-10.webp',
    tags: ['数据可视化', '动效设计', '沉浸体验'],
  },
  {
    id: 'icbc-bigdata',
    indexLabel: '11',
    title: '工银全球大数据',
    subtitle: 'Data Visualization',
    caption: '工银全球大数据 — 金融数据大屏',
    href: '/portfolio',
    logo: '/more-works/logo-icbc.svg',
    logoVariant: 'flip-icbc',
    image: '/more-works/card-11.webp',
    tags: ['数据大屏', '数据可视化', '金融科技'],
  },
]
