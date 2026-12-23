export type SwipeOrigin = { x: number; y: number; id: number }

export function previewSwipeDirection(start: SwipeOrigin, x: number, y: number, width: number): -1 | 1 | null {
  const dx = x - start.x
  const dy = y - start.y
  const minDistance = Math.min(84, Math.max(44, width * .15))
  if (Math.abs(dx) < minDistance || Math.abs(dx) < Math.abs(dy) * 1.4) return null
  return dx < 0 ? 1 : -1
}
