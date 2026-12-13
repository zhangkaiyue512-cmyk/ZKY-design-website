export const faceSize = [880, 1220] as const
export const strapSize = [128, 256] as const

export type FaceText = {
  text: string
  x: number
  y: number
  size: number
  font?: 'sans' | 'mono'
  weight?: number
  color?: string
  tracking?: number
  maxWidth?: number
}

type Face = {
  png?: string
  background: string
  backgroundColor: string
  tint: string
  backgroundFilter?: string
  shaded?: boolean
  photo?: { src: string; x: number; y: number; width: number; height: number; radius: number; filter?: string }
  logo?: { src: string; x: number; y: number; width: number; height: number }
  status?: FaceText & { width: number; height: number; radius: number; fill: string; inset: number }
  text: FaceText[]
  footerLine: { x: number; y: number; width: number }
  barcode: { x: number; y: number }
}

// Positions are in design pixels, with a top-left origin and alphabetic text baselines.
export const lanyardDesign = {
  fonts: {
    sans: { family: 'Badge Sans', files: { 300: '/fonts/geist-light.woff2', 400: '/fonts/geist-regular.woff2', 500: '/fonts/geist-medium.woff2', 600: '/fonts/geist-semibold.woff2' } },
    mono: { family: 'Badge Mono', files: { 400: '/fonts/geist-mono.woff2' } },
  },
  front: {
    // png: '/lanyard/front.png',
    background: '/media/lanyard-alt.webp',
    backgroundColor: '#071815',
    tint: 'rgba(0,27,22,.09)',
    backgroundFilter: 'saturate(1.25) contrast(1.1)',
    photo: { src: '/media/lanyard-art.webp', x: 65, y: 152, width: 750, height: 550, radius: 25, filter: 'brightness(.85) saturate(1.19) contrast(1.08)' },
    status: { text: 'OPEN FOR PROJECTS', x: 66, y: 758, width: 305, height: 44, radius: 22, fill: '#f72f35', inset: 17, size: 20, font: 'mono', tracking: 2.7 },
    text: [
      { text: 'Lanyard Porfolio', x: 66, y: 104, size: 38, weight: 300, maxWidth: 286 },
      { text: '2026', x: 748, y: 104, size: 22, font: 'mono', tracking: 1.5 },
      { text: 'Miko', x: 66, y: 915, size: 103, weight: 300, maxWidth: 750 },
      { text: 'PRODUCT DESIGNER', x: 66, y: 974, size: 24, font: 'mono', tracking: 3.1, color: '#dfd4c9' },
      { text: 'X/MIKODESIGNED', x: 66, y: 1132, size: 22, font: 'mono', tracking: 1.15, color: '#f4e5db' },
    ],
    footerLine: { x: 66, y: 1080, width: 749 },
    barcode: { x: 615, y: 1111 },
  } satisfies Face as Face,
  back: {
    // png: '/lanyard/back.png',
    background: '/media/lanyard-alt.webp',
    backgroundColor: '#071815',
    tint: 'rgba(0,20,17,.18)',
    shaded: true,
    text: [
      { text: 'Lanyard Porfolio', x: 66, y: 104, size: 38, maxWidth: 286 },
      { text: '2026', x: 748, y: 104, size: 22, font: 'mono', tracking: 1.5 },
      { text: 'MIKO', x: 64, y: 487, size: 181, maxWidth: 750 },
      { text: 'MILLER', x: 64, y: 673, size: 181, maxWidth: 750 },
      { text: 'PRODUCT DESIGNER', x: 66, y: 751, size: 24, font: 'mono', tracking: 3.5 },
      { text: 'hello@mikomiller.com', x: 66, y: 975, size: 30, maxWidth: 745 },
      { text: 'BASED IN SF / WORKING GLOBALLY', x: 66, y: 1132, size: 19, font: 'mono', maxWidth: 490 },
    ],
    footerLine: { x: 66, y: 1080, width: 749 },
    barcode: { x: 615, y: 1111 },
  } satisfies Face as Face,
  strap: {
    // png: '/lanyard/strap.png',
    png: undefined as string | undefined,
    color: '#e7161a',
    text: 'MIKO',
    textColor: '#fff5ec',
    textSize: 43,
    tracking: 2,
  },
}
