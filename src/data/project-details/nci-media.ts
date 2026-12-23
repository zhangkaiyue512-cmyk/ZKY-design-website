import type { NciMedia } from './nci'

// Checked against the existing project tile; this is not one of the archived 16 body boards.
const directory = '/project-details/nci-app/'
const boards = Object.fromEntries(Array.from({ length: 16 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0')
  return [number, { src: directory + number + '.webp', width: 1920, height: 1080, previewSrc: directory + number + '-2x.webp' }]
})) as NciMedia['boards']

// The release manifest binds only verified media to the original screen rectangles.
export const nciMedia: NciMedia = {
  cover: { type: 'image', src: '/more-works/card-05.webp', width: 960, height: 1280, alt: '掌上新华 · 保险服务平台体验升级' },
  boards,
  overlays: {
    // Original screen placement: Figma 393:75561.
    '07': [{ id: 'p07', src: directory + '07-motion.mp4', media: 'video', loop: false, rect: [764.2462, 134.2432, 391.5041, 851.5135] }],
    // Original screen placement: Figma 393:75566.
    '08': [{ id: 'p08', src: directory + '08-motion.webp', compactSrc: directory + '08-motion-small.webp', media: 'image', rect: [281.7462, 446.2432, 391.5041, 851.5135] }],
    // Original screen placement: Figma 393:75571.
    '10': [{ id: 'p10', src: directory + '10-motion.webp', compactSrc: directory + '10-motion-small.webp', media: 'image', rect: [928.7462, 105.7432, 391.5041, 851.5135] }],
    // Original screen placement: Figma 393:75569.
    '11': [{ id: 'p11', src: directory + '11-motion.mp4', media: 'video', loop: true, rect: [493.7462, 60.2432, 391.5041, 851.5135] }],
    // Original screen placement: Figma 393:75572.
    '13': [{ id: 'p13', src: directory + '13-motion.webp', compactSrc: directory + '13-motion-small.webp', media: 'image', rect: [94.3140, 467.1091, 246.3699, 535.8494] }],
  },
}
