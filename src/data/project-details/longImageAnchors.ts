import type { ProjectDetail } from './types'

export interface LongImageTarget {
  id: string
  chapterId: string
  label: string
  ratio: number
}

export interface LongImageNavigation {
  labelStyle: 'number' | 'label'
  anchors: readonly LongImageTarget[]
  targetsByAsset: ReadonlyMap<string, readonly LongImageTarget[]>
  legacyTargets: ReadonlyMap<string, string>
}

const isStableId = (id: string) => typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(id)

/** Accept published records only; artwork order and intrinsic dimensions stay in the existing content model. */
export function resolveLongImageNavigation(project: ProjectDetail): LongImageNavigation | undefined {
  const config = project.longImageAnchors
  if (!config || config.version !== 1 || !Array.isArray(config.anchors)) return

  const assetOwners = new Map<string, { chapterId: string; subsectionId: string }>()
  const leadingAssets = new Map<string, string | undefined>()
  const ambiguousAssets = new Set<string>()
  for (const chapter of project.chapters) {
    for (const subsection of chapter.subsections) {
      for (const entry of subsection.entries) {
        for (const image of entry.content) {
          if (image.type !== 'image') continue
          if (!leadingAssets.has(chapter.id)) leadingAssets.set(chapter.id, image.assetId)
          if (!leadingAssets.has(subsection.id)) leadingAssets.set(subsection.id, image.assetId)
          if (image.interactive || !image.assetId || !isStableId(image.assetId)
            || !Number.isFinite(image.width) || image.width <= 0 || !Number.isFinite(image.height) || image.height <= 0) continue
          if (assetOwners.has(image.assetId)) ambiguousAssets.add(image.assetId)
          assetOwners.set(image.assetId, { chapterId: chapter.id, subsectionId: subsection.id })
        }
      }
    }
  }

  const targetsByAsset = new Map<string, LongImageTarget[]>()
  const legacyTargets = new Map<string, string>()
  const resolved: LongImageTarget[] = []
  const usedIds = new Set<string>()
  const anchors = config.anchors.filter(anchor => anchor && typeof anchor.visible === 'boolean' && isStableId(anchor.id)
    && typeof anchor.label === 'string' && anchor.label.trim()
    && Number.isFinite(anchor.ratio) && anchor.ratio >= 0 && anchor.ratio <= 1
    && Number.isSafeInteger(anchor.order))
    .sort((a, b) => a.order - b.order)

  for (const anchor of anchors) {
    const owner = assetOwners.get(anchor.assetId)
    if (!owner || owner.chapterId !== anchor.chapterId || ambiguousAssets.has(anchor.assetId) || usedIds.has(anchor.id)) continue
    usedIds.add(anchor.id)
    if (!anchor.visible) continue

    const id = 'long-image-' + project.slug + '-' + anchor.id
    const target = { id, chapterId: anchor.chapterId, label: anchor.label.trim(), ratio: anchor.ratio }
    const targets = targetsByAsset.get(anchor.assetId)
    if (targets) targets.push(target)
    else targetsByAsset.set(anchor.assetId, [target])
    resolved.push(target)
    // Old section links retain their meaning when the first displayed image has a visible top anchor.
    if (anchor.ratio === 0) {
      for (const legacyId of [owner.chapterId, owner.subsectionId]) {
        if (leadingAssets.get(legacyId) === anchor.assetId && !legacyTargets.has(legacyId)) legacyTargets.set(legacyId, id)
      }
    }
  }

  // Respect deliberate hiding, but an entirely invalid config should not empty a legacy rail.
  if (config.anchors.length > 0 && usedIds.size === 0) return
  return { labelStyle: config.labelStyle === 'number' ? 'number' : 'label', anchors: resolved, targetsByAsset, legacyTargets }
}
