export interface CapabilityItem {
  id: string
  number: string
  title: string
  description: string
  tags: readonly string[]
  image: string
  imageCrop?: {
    left: string
    top: string
    width: string
    height: string
  }
  imageBg?: string
}

export const capabilitiesHeading = {
  eyebrow: '（04）PROFESSIONAL CAPABILITIES',
  title: '专业能力',
  lead: '从复杂业务到智能交互，以体系化设计推动产品体验落地。',
} as const

export const capabilityItems: readonly CapabilityItem[] = [
  {
    id: 'complex-business',
    number: '01',
    title: '复杂业务与产品体验设计',
    description:
      '理解多角色、多任务的复杂业务，通过信息架构与交互流程优化，将复杂系统转化为清晰、易用、可执行的产品体验。',
    tags: ['业务理解', '信息架构', '复杂交互', '产品流程'],
    image: '/capabilities/cap-01.webp',
    imageCrop: {
      left: '-28.07%',
      top: '-29.28%',
      width: '152.5%',
      height: '174.29%',
    },
  },
  {
    id: 'ai-interaction',
    number: '02',
    title: 'AI 产品与智能交互设计',
    description:
      '面向 AI Agent 与自然语言交互，设计从意图理解、方案确认到任务执行的完整路径，让智能能力在真实业务场景中落地。',
    tags: ['Agent 设计', '对话交互', '智能配置', '任务闭环'],
    image: '/capabilities/cap-02.webp',
  },
  {
    id: 'design-system',
    number: '03',
    title: '设计系统与体验标准化',
    description:
      '构建可复用的组件体系与交互规范，统一多端体验，提升设计与研发协作效率，保障产品体验的一致性。',
    tags: ['组件体系', '设计规范', '多端适配', '设计协同'],
    image: '/capabilities/cap-03.webp',
    imageBg: '#020f23',
  },
  {
    id: 'brand-digital',
    number: '04',
    title: '品牌视觉与数字体验',
    description:
      '结合品牌理念与视觉语言，覆盖官网、宣传物料与运营视觉设计，塑造具有辨识度与一致性的数字体验。',
    tags: ['品牌视觉', '网站设计', '动效表达', '视觉延展'],
    image: '/capabilities/cap-04.webp',
  },
]
