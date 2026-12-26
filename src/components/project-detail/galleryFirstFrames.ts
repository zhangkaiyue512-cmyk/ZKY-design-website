export const warehouseFirstFrame = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/retina/8072-388927-960.webp`

// These three bounded first frames travel with the lazy project-detail chunk.
// Older WebKit can otherwise queue all inline artwork before starting a new
// gallery image request. The complete raster only holds the display until live art is ready.
export { default as flexVisualReuseFirstFrame } from '../../assets/gallery-first-frames/flexgalaxy-ai.webp?inline'
export { default as syriusGeneralQAFirstFrame } from '../../assets/gallery-first-frames/syrius-ai.webp?inline'
export { default as authingFrameworkFirstFrame } from '../../assets/gallery-first-frames/authing-website.webp?inline'
