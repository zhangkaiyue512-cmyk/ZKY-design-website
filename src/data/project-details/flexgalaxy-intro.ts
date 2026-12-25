import type { ProjectDetail } from './types'

// Single source for the HTML first paint, the loading fallback and the full project.
export const flexGalaxyIntro: Omit<ProjectDetail, 'chapters' | 'recommendations'> = {
  slug: 'flexgalaxy-ai',
  title: 'FlexGalaxy.AI',
  subtitle: '仓储机器人运营管理平台体验优化',
  category: 'B 端产品 / 复杂系统',
  introduction:
    '围绕仓储机器人从前期部署到现场运营与运维监控的全生命周期使用路径，重构核心业务链路、装配规则体系与多角色工作台体验，大幅降低跨模块操作与系统维护成本。',
  attributes: [
    { label: 'CLIENT / 所属企业', value: 'Syrius 炬星科技' },
    { label: 'ROLE / 角色', value: 'UX Strategy · UI Design · Interaction Design' },
    { label: 'TYPE / 类型', value: 'B 端产品' },
    { label: 'SCOPE / 范围', value: 'V1.0 → V3.0 · 2026' },
  ],
  cover: {
    type: 'image',
    src: '/project-details/flexgalaxy-ai/8072-421765.jpg',
    width: 1920,
    height: 1080,
    alt: 'FlexGalaxy.AI 项目封面，仓储机器人的实时调度界面',
    sourceNode: '8072:421765',
  },
}
