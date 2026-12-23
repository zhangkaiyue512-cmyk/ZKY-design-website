const assetBase = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/visual-reuse`

export function visualReuseAsset(fileName: string): string {
  return `${assetBase}/${fileName}`
}

export const VR_STAGE_WIDTH = 1920
export const VR_STAGE_HEIGHT = 1080
export const VR_NATIVE_WIDTH = 1440
export const VR_NATIVE_SCALE = 1100 / 1440 // 0.76388889
export const VR_NATIVE_HEIGHT = 826 / VR_NATIVE_SCALE // 1081.31px

export type VisualReuseStepId = 'hover' | 'trigger' | 'loading' | 'result'
export type VisualReuseStepIndex = 0 | 1 | 2 | 3

export interface VisualReuseGuideStep {
  index: VisualReuseStepIndex
  id: VisualReuseStepId
  key: string
  title: string
  description: string
  src: string
  crop: 'cover'
}

export interface DeviceTypeItem {
  id: string
  name: string
  count: number
  img: string
  active?: boolean
}

export type ComboStatus = 'published' | 'draft' | 'disabled'

export interface CombinationCardItem {
  id: string
  name: string
  slots: string
  status: ComboStatus
  statusLabel: string
  editedAt: string
  primaryLabel: string
  primaryTone: 'outline-blue' | 'muted'
  secondaryLabel: string
  img: string
  canDuplicate?: boolean
  isNewCopy?: boolean
}

export const INITIAL_DEVICE_TYPES: readonly DeviceTypeItem[] = [
  { id: 'swift', name: 'FlexSwift 小旋风', count: 8, img: 'device-1.webp', active: true },
  { id: 'comet', name: 'FlexComet 小白龙', count: 6, img: 'device-2.webp' },
  { id: 'porter-go', name: 'FlexPorter 大力士 GO', count: 8, img: 'device-3.webp' },
  { id: 'porter-do', name: 'FlexPorter 大力士 DO', count: 2, img: 'device-4.webp' },
  { id: 'broit', name: 'BROIT 海豚', count: 1, img: 'device-5.webp' },
] as const

export const INITIAL_COMBO_CARDS: readonly CombinationCardItem[] = [
  {
    id: 'folding-50l',
    name: '2*50L 折叠箱',
    slots: '2 格口',
    status: 'published',
    statusLabel: '已发布',
    editedAt: '5 分钟前',
    primaryLabel: '创建副本',
    primaryTone: 'outline-blue',
    secondaryLabel: '编辑组合',
    img: 'card-1.webp',
    canDuplicate: true,
  },
  {
    id: 'plastic-75l',
    name: '2*75L 塑料箱',
    slots: '2 格口',
    status: 'draft',
    statusLabel: '草稿',
    editedAt: '2 小时前',
    primaryLabel: '创建副本',
    primaryTone: 'outline-blue',
    secondaryLabel: '编辑组合',
    img: 'card-2.webp',
  },
  {
    id: 'carton-2x3',
    name: '2*3 纸箱',
    slots: '6 格口',
    status: 'draft',
    statusLabel: '草稿',
    editedAt: '3 天前',
    primaryLabel: '创建副本',
    primaryTone: 'outline-blue',
    secondaryLabel: '编辑组合',
    img: 'card-3.webp',
  },
  {
    id: 'sorter-3x4',
    name: '3*4 多层分拣箱',
    slots: '12 格口',
    status: 'disabled',
    statusLabel: '已停用',
    editedAt: '2026-10-12 12:15',
    primaryLabel: '创建副本',
    primaryTone: 'outline-blue',
    secondaryLabel: '编辑组合',
    img: 'card-4.webp',
  },
  {
    id: 'cart-4x4',
    name: '4*4 拣货播种车',
    slots: '16 格口',
    status: 'draft',
    statusLabel: '草稿',
    editedAt: '2026-09-14 16:43',
    primaryLabel: '创建副本',
    primaryTone: 'outline-blue',
    secondaryLabel: '编辑组合',
    img: 'card-5.webp',
  },
  {
    id: 'cart-4x6',
    name: '4*6 框拣货播种车',
    slots: '24 格口',
    status: 'published',
    statusLabel: '已发布',
    editedAt: '2026-02-23 17:35',
    primaryLabel: '编辑组合',
    primaryTone: 'muted',
    secondaryLabel: '编辑组合',
    img: 'card-6.webp',
  },
] as const

export const DUPLICATE_COMBO_CARD: CombinationCardItem = {
  id: 'folding-50l-copy',
  name: '2*50L 折叠箱（副本）',
  slots: '2 格口',
  status: 'draft',
  statusLabel: '草稿',
  editedAt: '刚刚',
  primaryLabel: '创建副本',
  primaryTone: 'outline-blue',
  secondaryLabel: '编辑组合',
  img: 'card-1.webp',
  isNewCopy: true,
}

export const VR_TIMINGS = {
  triggerPreviewMs: 180,
  buttonLoadingMs: 800,
  toastHoldMs: 1850,
  toastExitMs: 220,
  flipDurationMs: 320,
} as const

export const VISUAL_REUSE_STEPS: readonly VisualReuseGuideStep[] = [
  {
    index: 1,
    id: 'trigger',
    key: 'vr-trigger',
    title: '创建副本',
    description: '复制首张卡片',
    src: visualReuseAsset('thumb-2-trigger.webp'),
    crop: 'cover',
  },
  {
    index: 2,
    id: 'loading',
    key: 'vr-loading',
    title: '按钮加载',
    description: '等待创建完成',
    src: visualReuseAsset('thumb-3-loading.webp'),
    crop: 'cover',
  },
  {
    index: 3,
    id: 'result',
    key: 'vr-result',
    title: '副本生成',
    description: '查看新增副本',
    src: visualReuseAsset('thumb-4-result.webp'),
    crop: 'cover',
  },
] as const
