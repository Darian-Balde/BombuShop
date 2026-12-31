import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const carousel = await readFile(path.join(root, 'src/components/FeaturedCarousel.tsx'), 'utf8')
const referencedAssets = [...carousel.matchAll(/\b(?:pc|mobile|posterPc|posterMobile):\s*'([^']+)'/g)]
  .map((match) => new URL(match[1], 'https://bombushop.invalid'))
const videos = [...new Set(referencedAssets.filter((url) => url.pathname.endsWith('.mp4')).map((url) => decodeURIComponent(url.pathname.slice(1))))]
const posters = [...new Set(referencedAssets.filter((url) => url.pathname.endsWith('.webp')).map((url) => decodeURIComponent(url.pathname.slice(1))))]

assert.ok(videos.length > 0, 'No se encontraron videos referenciados por FeaturedCarousel')
assert.ok(posters.length > 0, 'No se encontraron posters referenciados por FeaturedCarousel')

const maxVideoBytes = 4.5 * 1024 * 1024
const maxTotalVideoBytes = 30 * 1024 * 1024
const maxPosterBytes = 300 * 1024
let totalVideoBytes = 0
let totalPosterBytes = 0

for (const relativePath of videos) {
  const file = path.join(root, 'public', relativePath)
  const info = await stat(file).catch(() => null)
  assert.ok(info?.isFile(), `No existe el video activo: public/${relativePath}`)
  assert.ok(info.size <= maxVideoBytes, `Video sobrepasa 4.5 MiB: public/${relativePath} (${(info.size / 1024 / 1024).toFixed(2)} MiB)`)
  totalVideoBytes += info.size
}

for (const relativePath of posters) {
  const file = path.join(root, 'public', relativePath)
  const info = await stat(file).catch(() => null)
  assert.ok(info?.isFile(), `No existe el poster: public/${relativePath}`)
  assert.ok(info.size <= maxPosterBytes, `Poster sobrepasa 300 KiB: public/${relativePath} (${(info.size / 1024).toFixed(1)} KiB)`)
  totalPosterBytes += info.size
}

assert.ok(totalVideoBytes <= maxTotalVideoBytes, `Videos activos sobrepasan 30 MiB: ${(totalVideoBytes / 1024 / 1024).toFixed(2)} MiB`)
const publicVideoFiles = (await readdir(path.join(root, 'public/videos')))
  .filter((name) => name.toLowerCase().endsWith('.mp4'))
  .map((name) => `videos/${name}`)
const unusedVideos = publicVideoFiles.filter((file) => !videos.includes(file))
if (unusedVideos.length) console.warn(`MP4 en public/videos sin referencia activa (no se borran automáticamente): ${unusedVideos.join(', ')}`)
console.log(`Media verificada: ${videos.length} videos ${(totalVideoBytes / 1024 / 1024).toFixed(2)} MiB y ${posters.length} posters ${(totalPosterBytes / 1024).toFixed(1)} KiB.`)
