import { useLayoutEffect, type RefObject } from 'react'

// Older Safari discards container-width lengths. Measure the layout box (not
// its transformed bounds) so the same artboard proportions work in preview.
export function useLegacyArtworkUnit(
  ref: RefObject<HTMLElement | null>,
  unit: `--${string}`,
  revision = 0,
) {
  useLayoutEffect(() => {
    const node = ref.current
    if (!node || CSS.supports('width', '1cqw')) return

    const update = (width: number) => {
      if (width > 0) node.style.setProperty(unit, `${width / 100}px`)
    }
    update(node.clientWidth)
    const observer = new ResizeObserver(([entry]) => update(entry.contentRect.width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, unit, revision])
}
