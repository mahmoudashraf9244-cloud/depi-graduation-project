import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const assetDir = path.join(root, 'App/public/products')
const fontDir = path.join(root, 'App/public/fonts')
await fs.mkdir(assetDir, { recursive: true })
await fs.mkdir(fontDir, { recursive: true })
await fs.mkdir(path.join(root, 'App/src/data'), { recursive: true })
const api = `http://127.0.0.1:${Number(process.env.PORT ?? 5000)}/api`
let token = ''
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const response = await fetch(`${api}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
  })
  if (!response.ok) throw new Error(`Asset preparation login failed: ${response.status}`)
  token = (await response.json()).data.token
}
const response = await fetch(`${api}/${token ? 'admin/products' : 'products'}`, {
  headers: token ? { Authorization: `Bearer ${token}` } : {},
})
if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`)
const products = (await response.json()).data
const heroCategories = new Set()
const heroImages = products
  .filter((product) => {
    if (!product.isActive || product.stock <= 0 || heroCategories.has(product.category))
      return false
    heroCategories.add(product.category)
    return true
  })
  .slice(0, 3)
  .map(({ id, imageUrl }) => ({ id, imageUrl }))
await fs.writeFile(
  path.join(root, 'App/src/data/hero-images.json'),
  JSON.stringify(heroImages, null, 2) + '\n',
)
const urls = [...new Set(products.map((product) => product.imageUrl))].filter(
  (url) => typeof url === 'string' && url.startsWith('https://'),
)
const manifest = {}
const errors = []
let originalBytes = 0
let cardBytes = 0
async function parallel(items, work, count = 5) {
  let next = 0
  await Promise.all(
    Array.from({ length: count }, async () => {
      while (next < items.length) {
        const item = items[next++]
        await work(item)
      }
    }),
  )
}
await parallel(urls, async (url) => {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/'))
      throw new Error(`Image HTTP ${response.status}`)
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length > 10_000_000) throw new Error('Image exceeds 10 MB')
    const hash = createHash('sha256').update(url).digest('hex').slice(0, 16)
    const card = `${hash}-400.webp`
    const detail = `${hash}-1000.webp`
    const cardInfo = await sharp(bytes)
      .rotate()
      .resize({ width: 400, height: 400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(assetDir, card))
    const detailInfo = await sharp(bytes)
      .rotate()
      .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 83 })
      .toFile(path.join(assetDir, detail))
    manifest[url] = {
      card: `/products/${card}`,
      detail: `/products/${detail}`,
      cardWidth: cardInfo.width,
      detailWidth: detailInfo.width,
    }
    originalBytes += bytes.length
    cardBytes += (await fs.stat(path.join(assetDir, card))).size
    console.log('Cached image', Object.keys(manifest).length, '/', urls.length)
  } catch (error) {
    errors.push({ url, message: error.message })
  }
})
await fs.writeFile(
  path.join(root, 'App/src/data/product-images.json'),
  `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2)}\n`,
)
const fontsUrl =
  'https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap'
const fontResponse = await fetch(fontsUrl, {
  headers: { 'User-Agent': 'Mozilla/5.0 Chrome/130.0.0.0 Safari/537.36' },
  signal: AbortSignal.timeout(30000),
})
if (!fontResponse.ok) throw new Error('Unable to prepare local font styles')
let css = await fontResponse.text()
const fontUrls = [...new Set([...css.matchAll(/url\((https[^)]+)\)/g)].map((match) => match[1]))]
await parallel(fontUrls, async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`Font HTTP ${response.status}`)
  const name = createHash('sha256').update(url).digest('hex').slice(0, 16) + '.woff2'
  await fs.writeFile(path.join(fontDir, name), Buffer.from(await response.arrayBuffer()))
  css = css.replaceAll(url, `/fonts/${name}`)
})
await fs.writeFile(
  path.join(root, 'App/src/styles/fonts.css'),
  `/* Self-hosted Google Fonts; see public/fonts for license files. */\n${css}`,
)
for (const family of ['dmserifdisplay', 'ibmplexsansarabic', 'inter', 'notonaskharabic']) {
  const license = await fetch(
    `https://raw.githubusercontent.com/google/fonts/main/ofl/${family}/OFL.txt`,
    { signal: AbortSignal.timeout(30000) },
  )
  if (!license.ok) throw new Error(`Missing font license for ${family}`)
  await fs.writeFile(path.join(fontDir, `${family}-OFL.txt`), await license.text())
}
console.log(
  JSON.stringify(
    {
      images: Object.keys(manifest).length,
      originalBytes,
      cardBytes,
      cardReductionPercent: Math.round((1 - cardBytes / originalBytes) * 100),
      fontFiles: fontUrls.length,
      errors,
    },
    null,
    2,
  ),
)
if (errors.length) process.exitCode = 1
