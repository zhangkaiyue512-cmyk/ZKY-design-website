interface MediaSize {
  width: number
  height: number
}

export interface ProjectImage extends MediaSize {
  type: 'image'
  src: string
  alt: string
  sourceNode?: string
  srcSet?: string
  sizes?: string
  previewSrc?: string
  assetId?: string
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
  summary: string
  subsections: ProjectSubsection[]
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
}

export const chapterNumber = (index: number) => String(index + 1).padStart(2, '0')
