interface MediaSize {
  width: number
  height: number
}

export interface ProjectImage extends MediaSize {
  type: 'image'
  src: string
  alt: string
  srcSet?: string
  sizes?: string
  /** Reserve intrinsic artwork space even if older browsers defer assigning src. */
  reserveInlineAspectRatio?: boolean
  /** Same full artwork, lighter for touch browsing and the first enlarged paint. */
  browseSrc?: string
  /** Optional larger image loaded only in the gallery preview. */
  previewSrc?: string
  /** Start a turn immediately when this board has a lightweight display source. */
  immediatePreviewTurn?: boolean
  sourceNode?: string
  /** Stable asset ID for body images that can be targeted by long-image anchors. */
  assetId?: string
  /** Replaces the static artwork with a native interactive component while keeping gallery numbering. */
  interactive?:
    | 'flexgalaxy-site-context'
    | 'flexgalaxy-navigation-motion'
    | 'flexgalaxy-map-folders'
    | 'flexgalaxy-dispatch'
    | 'flexgalaxy-spatial-link'
    | 'flexgalaxy-batch-entry'
    | 'flexgalaxy-visual-reuse'
}

export type ContentBlock = ProjectImage
  | { type: 'text'; text: string; heading?: string }
  | (MediaSize & { type: 'video'; src: string; label: string; poster?: string })
  | (MediaSize & { type: 'demo'; src: string; label: string })

export interface ProjectEntry {
  title: string
  summary?: string
  content: ContentBlock[]
}

export interface ProjectSubsection {
  id: string
  title: string
  summary?: string
  entries: ProjectEntry[]
}

export interface ProjectChapter {
  id: string
  title: string
  navigationTitle?: string
  summary: string
  subsections: ProjectSubsection[]
}

export interface LongImageAnchor {
  id: string
  chapterId: string
  assetId: string
  label: string
  /** Vertical ratio from the top of the full, uncropped image, between 0 and 1. */
  ratio: number
  order: number
  visible: boolean
}

export interface LongImageAnchorConfig {
  version: 1
  labelStyle?: 'number' | 'label'
  anchors: readonly LongImageAnchor[]
}

export interface ProjectDetail {
  slug: string
  title: string
  subtitle: string
  category: string
  introduction: string
  attributes: { label: string; value: string }[]
  cover: ProjectImage
  chapters: ProjectChapter[]
  recommendations: string[]
  longImageAnchors?: LongImageAnchorConfig
}

export const chapterNumber = (index: number) => String(index + 1).padStart(2, '0')
