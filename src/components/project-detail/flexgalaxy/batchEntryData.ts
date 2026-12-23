import type { CSSProperties } from 'react'

export type BatchEntryStepId = 'product' | 'scan' | 'workgroup' | 'success'
export type BatchEntryStepIndex = 0 | 1 | 2 | 3

export interface BatchEntryGuideStep {
  index: BatchEntryStepIndex
  id: BatchEntryStepId
  key: string
  title: string
  description: string
  src: string
  crop: 'cover'
}

export const STAGE_WIDTH = 1920
export const STAGE_HEIGHT = 1080
export const MOBILE_WIDTH = 393
export const MOBILE_HEIGHT = 852

/** Exact coordinates of foreground iPhone 18 Pro Max in Figma 10957:495210 */
export const PHONE_SCREEN = {
  x: 893,
  y: 255,
  w: 313,
  h: 680,
  radius: 32.11,
} as const

export const PHONE_BEZEL = {
  x: 864.35,
  y: 232.24,
  w: 371.3,
  h: 734.06,
} as const

/** Exact scanner viewfinder box in 393×852 mobile viewport (Figma 10902:447057) */
export const VIEWFINDER_BOX = {
  x: 58.46,
  y: 247.96,
  w: 274,
  h: 274,
} as const

/** Prototype-derived sequence timing constants (ms) */
export const BATCH_ENTRY_TIMINGS = {
  productPulseMs: 420,
  emptyHoldMs: 480,
  scanSweepRoundTripMs: 1100, // 550ms down + 550ms up
  scanCheckMs: 520, // 220ms circle pop + 300ms checkmark reveal
  scanSheetHoldMs: 1000,
  scanSheet2HoldMs: 1030,
  workgroupFormHoldMs: 850,
  submittingHoldMs: 900,
  submitCheckMs: 520,
  finalCheckMs: 520,
} as const

const assetBase = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/batch-entry`

export function batchEntryAsset(fileName: string): string {
  return `${assetBase}/${fileName}`
}

export const BATCH_ENTRY_PRELOAD_ASSETS = [
  'iphone-bezel-top-seam.webp',
  'screen-01-product.webp',
  'screen-02-empty-confirm-pingfang.webp',
  'screen-03-scan-camera.webp',
  'screen-06-scan-green-camera.webp',
  'sheet-scan-1-confirm-pingfang.webp',
  'sheet-scan-2-confirm-pingfang.webp',
  'screen-15-backfill-next-only.webp',
  'screen-16-workgroup-pingfang.webp',
  'screen-17-loading.webp',
  'screen-22-success.webp',
  'icon-check-circle.svg',
] as const

export const BATCH_ENTRY_STEPS: readonly BatchEntryGuideStep[] = [
  {
    index: 0,
    id: 'product',
    key: 'be-product',
    title: '选择产品',
    description: '选择产品类型',
    src: batchEntryAsset('thumb-1-product.webp'),
    crop: 'cover',
  },
  {
    index: 1,
    id: 'scan',
    key: 'be-scan',
    title: '扫码录入',
    description: '扫码后点下一步',
    src: batchEntryAsset('thumb-2-scan.webp'),
    crop: 'cover',
  },
  {
    index: 2,
    id: 'workgroup',
    key: 'be-workgroup',
    title: '添加工作组',
    description: '选工作组并提交',
    src: batchEntryAsset('thumb-3-group.webp'),
    crop: 'cover',
  },
  {
    index: 3,
    id: 'success',
    key: 'be-success',
    title: '添加成功',
    description: '核对设备结果',
    src: batchEntryAsset('thumb-4-success.webp'),
    crop: 'cover',
  },
] as const

export const MOBILE_SCALE_STYLE: CSSProperties = {
  width: MOBILE_WIDTH,
  height: MOBILE_HEIGHT,
  transform: `scale(${PHONE_SCREEN.w / MOBILE_WIDTH}, ${PHONE_SCREEN.h / MOBILE_HEIGHT})`,
  transformOrigin: 'top left',
  top: 1,
  '--fg-be-screen-image-scale': (PHONE_SCREEN.w + 1) / PHONE_SCREEN.w,
} as CSSProperties
