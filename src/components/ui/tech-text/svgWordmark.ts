export const svgWordmarkOutset = 36

const svgNamespace = 'http://www.w3.org/2000/svg'

interface SvgGlyph {
  char: string
  index: number
  path: Path2D
  bounds: Pick<DOMRectReadOnly, 'x' | 'y' | 'width' | 'height'>
  fillColor: string | null
  fillRule: CanvasFillRule
}

export interface SvgWordmark {
  viewBox: { x: number; y: number; width: number; height: number }
  glyphs: SvgGlyph[]
}

export function readSvgWordmark(source: string, text: string): SvgWordmark | null {
  const svg = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement
  const coordinates = svg.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number) ?? []
  const [x, y, width, height] = coordinates
  const characters = Array.from(text, (char, index) => ({ char, index })).filter(({ char }) => char.trim())
  const paths = Array.from(svg.querySelectorAll('path[d]'))
  if (svg.localName !== 'svg' || coordinates.length !== 4 || !coordinates.every(Number.isFinite)
      || width <= 0 || height <= 0 || paths.length !== characters.length || paths.length === 0) return null

  // Each letter is one path. Measure the paths in SVG units to keep the original spacing.
  const ruler = document.createElementNS(svgNamespace, 'svg')
  ruler.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;visibility:hidden;pointer-events:none'
  const measuringPaths = paths.map(sourcePath => {
    const path = document.createElementNS(svgNamespace, 'path')
    const data = sourcePath.getAttribute('d') ?? ''
    path.setAttribute('d', data)
    ruler.append(path)
    return { path, data, sourcePath }
  })

  document.body.append(ruler)
  try {
    const measured = measuringPaths.map(({ path, data, sourcePath }) => ({
      path: new Path2D(data),
      bounds: path.getBBox(),
      fillColor: sourcePath.getAttribute('fill'),
      fillRule: sourcePath.getAttribute('fill-rule') === 'evenodd' ? 'evenodd' as const : 'nonzero' as const,
    })).sort((a, b) => a.bounds.x - b.bounds.x)
    if (measured.some(({ bounds }) => bounds.width <= 0 || bounds.height <= 0)) return null

    return {
      viewBox: { x, y, width, height },
      glyphs: measured.map((glyph, index) => ({ ...glyph, ...characters[index] })),
    }
  } finally {
    ruler.remove()
  }
}

export function positionSvgWordmark(art: SvgWordmark, canvasWidth: number, canvasHeight: number) {
  const left = svgWordmarkOutset
  const top = svgWordmarkOutset
  const right = canvasWidth - svgWordmarkOutset
  const bottom = canvasHeight - svgWordmarkOutset
  const scaleX = (right - left) / art.viewBox.width
  const scaleY = (bottom - top) / art.viewBox.height
  const offsetX = left - art.viewBox.x * scaleX
  const offsetY = top - art.viewBox.y * scaleY
  const transform = new DOMMatrix([scaleX, 0, 0, scaleY, offsetX, offsetY])

  return {
    view: {
      size: bottom - top,
      left, right, top, bottom,
      lines: [{ y: top, label: 'cap height' }, { y: bottom, label: 'baseline' }],
      bands: [{ y0: top, y1: bottom, up: true, order: 0 }],
    },
    letters: art.glyphs.map(glyph => {
      const path = new Path2D()
      path.addPath(glyph.path, transform)
      const { x, y, width, height } = glyph.bounds
      return {
        ...glyph,
        path,
        box: {
          x1: x * scaleX + offsetX,
          y1: y * scaleY + offsetY,
          x2: (x + width) * scaleX + offsetX,
          y2: (y + height) * scaleY + offsetY,
        },
      }
    }),
  }
}
