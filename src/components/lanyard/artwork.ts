import { CanvasTexture, RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three'
import { faceSize, lanyardDesign, strapSize, type FaceText } from '../../data/lanyard'

function canvasAt([width, height]: readonly [number, number]) {
  const canvas = document.createElement('canvas')
  canvas.width = width * 2
  canvas.height = height * 2
  const context = canvas.getContext('2d')!
  context.scale(2, 2)
  context.imageSmoothingQuality = 'high'
  return { canvas, context, width, height }
}

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

function cover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.max(width / image.width, height / image.height)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, width, height)
  ctx.clip()
  ctx.drawImage(image, x + (width - image.width * scale) / 2, y + (height - image.height * scale) / 2, image.width * scale, image.height * scale)
  ctx.restore()
}

function write(ctx: CanvasRenderingContext2D, item: FaceText) {
  const font = lanyardDesign.fonts[item.font ?? 'sans']
  ctx.font = `${item.weight ?? 400} ${item.size}px "${font.family}"`
  ctx.letterSpacing = `${item.tracking ?? 0}px`
  ctx.fillStyle = item.color ?? '#fff'
  if (item.maxWidth) ctx.fillText(item.text, item.x, item.y, item.maxWidth)
  else ctx.fillText(item.text, item.x, item.y)
}

async function paintFace(face: typeof lanyardDesign.front) {
  const { context: ctx, canvas, width, height } = canvasAt(faceSize)
  ctx.fillStyle = face.backgroundColor
  ctx.fillRect(0, 0, width, height)
  const [background, photo, logo] = await Promise.all([
    face.background ? loadImage(face.background) : undefined,
    face.photo && loadImage(face.photo.src),
    face.logo && loadImage(face.logo.src),
  ])
  if (background) {
    ctx.save()
    ctx.filter = face.backgroundFilter ?? 'none'
    cover(ctx, background, 0, 0, width, height)
    ctx.restore()
  }
  ctx.fillStyle = face.tint
  ctx.fillRect(0, 0, width, height)
  if (face.shaded) {
    const shade = ctx.createLinearGradient(0, 0, width, height)
    shade.addColorStop(0, '#071815')
    shade.addColorStop(.55, 'rgba(10,16,15,.45)')
    shade.addColorStop(1, 'rgba(0,13,12,.2)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, width, height)
  }
  if (face.photo && photo) {
    const { x, y, width, height, radius } = face.photo
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, radius)
    ctx.clip()
    ctx.filter = face.photo.filter ?? 'none'
    cover(ctx, photo, x, y, width, height)
    ctx.restore()
  }
  if (face.logo && logo) {
    const { x, y, width, height } = face.logo
    ctx.drawImage(logo, x, y, width, height)
  }
  if (face.status) {
    const status = face.status
    ctx.beginPath()
    ctx.roundRect(status.x, status.y, status.width, status.height, status.radius)
    ctx.fillStyle = status.fill
    ctx.fill()
    write(ctx, { ...status, x: status.x + status.inset, y: status.y + (status.height + status.size * .76) / 2, maxWidth: status.width - status.inset * 2 })
  }
  for (const item of face.text) write(ctx, item)
  const { x, y, width: lineWidth } = face.footerLine
  ctx.strokeStyle = 'rgba(241,207,175,.35)'
  ctx.lineWidth = 1.7
  ctx.setLineDash([3, 7])
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + lineWidth, y)
  ctx.stroke()
  for (let i = 0; i < 67; i++) {
    const bar = (i * 6187 + i * i * 139) % 101
    if (bar < 33) continue
    ctx.fillStyle = `rgba(255,255,255,${.45 + (bar % 5) * .1})`
    ctx.fillRect(face.barcode.x + i * 3, face.barcode.y, 1 + bar % 3, 35)
  }
  return canvas
}

function paintStrap() {
  const { context: ctx, canvas, width, height } = canvasAt(strapSize)
  const design = lanyardDesign.strap
  ctx.fillStyle = design.color
  ctx.fillRect(0, 0, width, height)
  for (let x = 0; x < width; x += 2) {
    ctx.fillStyle = x % 6 === 0 ? '#0004' : '#fff2'
    ctx.fillRect(x, 0, 1, height)
  }
  for (let y = 0; y < height; y += 4) {
    ctx.fillStyle = '#27030045'
    ctx.fillRect(0, y, width, .65)
    for (let x = (y / 4) % 2 * 2; x < width; x += 4) {
      ctx.fillStyle = '#ffd7bd26'
      ctx.fillRect(x, y + 1, 2, 1.1)
    }
  }
  ctx.fillStyle = '#39000045'
  ctx.fillRect(0, 0, 4, height)
  ctx.fillRect(width - 4, 0, 4, height)
  ctx.translate(width / 2, height / 2)
  ctx.rotate(Math.PI / 2)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  write(ctx, { text: design.text, x: 0, y: 0, size: design.textSize, font: 'mono', color: design.textColor, tracking: design.tracking, maxWidth: height - 24 })
  return canvas
}

export async function loadArtwork(anisotropy: number) {
  const { fonts, front, back, strap } = lanyardDesign
  const loader = new TextureLoader()
  const owned: (Awaited<ReturnType<TextureLoader['loadAsync']>> | CanvasTexture)[] = []
  async function make(png: string | undefined, paint: () => HTMLCanvasElement | Promise<HTMLCanvasElement>) {
    const texture = png ? await loader.loadAsync(png) : new CanvasTexture(await paint())
    owned.push(texture)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = Math.min(8, anisotropy)
    return texture
  }
  async function loadFonts() {
    await Promise.all(Object.values(fonts).flatMap(font =>
      Object.entries(font.files).map(async ([weight, path]) => {
        const face = new FontFace(font.family, `url("${path}")`, { weight })
        document.fonts.add(await face.load())
      }),
    ))
  }
  const fontsReady = front.png && back.png && strap.png ? Promise.resolve() : loadFonts()
  const results = await Promise.allSettled([
    make(front.png, async () => { await fontsReady; return paintFace(front) }),
    make(back.png, async () => { await fontsReady; return paintFace(back) }),
    make(strap.png, async () => { await fontsReady; return paintStrap() }),
  ])
  const [face, reverse, belt] = results
  if (face.status === 'fulfilled' && reverse.status === 'fulfilled' && belt.status === 'fulfilled') {
    belt.value.wrapT = RepeatWrapping
    belt.value.needsUpdate = true
    return { front: face.value, back: reverse.value, strap: belt.value, dispose: () => owned.forEach(texture => texture.dispose()) }
  }
  owned.forEach(texture => texture.dispose())
  throw new Error('The lanyard artwork could not be loaded.')
}
