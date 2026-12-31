import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fragranceDetails } from './fragrance-details.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.join(root, 'catalogo')
const dest = path.join(root, 'public', 'catalogo')
// El CSV entregado usa tres columnas sin campos entrecomillados con saltos de línea.
const lines = (await readFile(path.join(source, 'catalogo_perfumes_bombu.csv'), 'utf8')).replace(/^\uFEFF/, '').trim().split(/\r?\n/)
if (!lines.shift()?.trim().startsWith('Nombre,Contenido,Precio (ARS)')) throw new Error('Cabecera CSV inesperada')
const rows = lines.map((line) => {
  const parts = []
  let field = '', quoted = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"' && quoted && line[i + 1] === '"') { field += '"'; i++ }
    else if (char === '"') quoted = !quoted
    else if (char === ',' && !quoted) { parts.push(field); field = '' }
    else field += char
  }
  parts.push(field)
  if (quoted || parts.length < 3) throw new Error(`Fila CSV inválida: ${line}`)
  return { name: parts[0].trim(), volume: Number(parts[1].trim().replace(/\s*ml$/i, '')), price: Number(parts[2].trim()) }
})
const details = new Map(Object.entries({
  'Le Male Silver My Skin': ['Jean Paul Gaultier', 'Le Male Silver My Skin.avif'],
  'Odyssey Pink Pop': ['Armaf', 'Odyssey Pink Pop.avif'],
  'Aqua Odyssey': ['Armaf', 'Odyssey Aqua.avif'],
  'JPG Paradise Garden': ['Jean Paul Gaultier', 'Paradise Garden.avif'],
  'Asad Bourbon': ['Lattafa', 'Asad Bourbon.avif'],
  'Santal 33': ['Le Labo', 'Santal 33.avif'],
  'Hawas Fire': ['Rasasi', 'Hawas Fire.avif'],
  'Invictus Legend': ['Paco Rabanne', 'Invictus Legend.avif'],
  '9pm Night Out': ['Afnan', '9pm Night Out.avif'],
  'Valentino Uomo Born In Roma Coral Fantasy': ['Valentino', 'Valentino Uomo Born In Roma Coral Fantasy.avif'],
  'Hawas Kobra': ['Rasasi', 'Hawas Kobra.avif'],
  'The Most Wanted Parfum': ['Azzaro', 'The Most Wanted Parfum.avif'],
  'Odyssey BA HA MAS': ['Armaf', null],
  'Valentino Uomo Born In Roma Intense': ['Valentino', 'Valentino Uomo Born In Roma Intense.webp'],
  'Khamrah': ['Lattafa', 'Khamrah.webp'],
  '9pm Rebel': ['Afnan', '9pm Rebel.webp'],
  'Odyssey Mandarin Sky': ['Armaf', 'Odyssey Mandarin Sky.webp'],
}))
const quote = (value) => `'${String(value).replaceAll("'", "''")}'`
const csvCell = (value) => `"${String(value).replaceAll('"', '""')}"`
const colors = ['#d1b36b', '#82a077', '#42b8c7', '#e85d72']
const csvOutput = ['Nombre,Contenido,Precio (ARS),Familia,Notas,Acordes,Descripcion,Fuente']
await mkdir(dest, { recursive: true })
const sql = ['-- Revisar antes de ejecutar. Estado inicial y marcas sujetos a confirmación.', 'begin;']
const pending = []
const preview = []
for (const row of rows) {
  const { name, volume, price } = row
  if (rows.filter((item) => item.name.toLowerCase() === name.toLowerCase()).length > 1 || !details.has(name)) {
    pending.push(`${name} · ${price} ARS`)
    continue
  }
  if (!Number.isInteger(volume) || volume <= 0 || !Number.isFinite(price) || price < 0) throw new Error(`Datos inválidos: ${name}`)
  const [brand, image] = details.get(name)
  const info = fragranceDetails[name]
  if (!info) throw new Error(`Falta investigación para ${name}`)
  csvOutput.push([name, `${volume} ml`, price, info.tone, info.notes, info.accords.join(' · '), info.description, info.source].map(csvCell).join(','))
  const accords = info.accords.map((accord, index) => ({ name: accord, intensity: 0, color: colors[index % colors.length] }))
  let imagePath = 'null'
  let previewImage
  if (name === 'Odyssey BA HA MAS') {
    previewImage = '/products/odyssey-ba-hamas.svg'
    imagePath = quote(previewImage)
  }
  if (image) {
    await copyFile(path.join(source, image), path.join(dest, image))
    previewImage = `/catalogo/${encodeURIComponent(image)}`
    imagePath = quote(previewImage)
  }
  const previousOrder = ['Le Male Silver My Skin', 'Aqua Odyssey', 'JPG Paradise Garden', 'Asad Bourbon', 'Santal 33', 'Hawas Fire', 'Invictus Legend', '9pm Night Out', 'Valentino Uomo Born In Roma Coral Fantasy', 'Hawas Kobra', 'The Most Wanted Parfum', 'Odyssey Pink Pop']
  preview.push({ id: previousOrder.includes(name) ? previousOrder.indexOf(name) + 1 : name === 'Odyssey BA HA MAS' ? 13 : preview.length + 1, name, brand, volume, price, tone: info.tone,
    state: 'Disponible', notes: info.notes, description: info.description, color: '#c8aa73', accent: '#28251f',
    bottle: 'round', accords, sourceUrl: info.source, ...(previewImage ? { imagePath: previewImage } : {}) })
  sql.push(`insert into public.perfumes (name, brand, volume, tone, state, price, image_path, notes, description, accords, source_url) select ${quote(name)}, ${quote(brand)}, ${volume}, ${quote(info.tone)}, 'Disponible', ${price}, ${imagePath}, ${quote(info.notes)}, ${quote(info.description)}, ${quote(JSON.stringify(accords))}::jsonb, ${quote(info.source)} where not exists (select 1 from public.perfumes where name = ${quote(name)} and volume = ${volume});`)
  sql.push(`update public.perfumes set tone = ${quote(info.tone)}, notes = ${quote(info.notes)}, description = ${quote(info.description)}, accords = ${quote(JSON.stringify(accords))}::jsonb, source_url = ${quote(info.source)} where name = ${quote(name)} and volume = ${volume};`)
}
sql.push('commit;')
await writeFile(path.join(root, 'docs', 'catalogo-importacion.sql'), `${sql.join('\n')}\n`, 'utf8')
await writeFile(path.join(source, 'catalogo_perfumes_bombu.csv'), `${csvOutput.join('\n')}\n`, 'utf8')
await writeFile(path.join(root, 'src', 'data', 'catalogPreview.ts'), `// Generado por scripts/prepare-catalog.mjs. Datos pendientes de validación.\nimport type { Perfume } from './perfumes'\nexport const catalogPreview: Perfume[] = ${JSON.stringify(preview, null, 2)}\n`, 'utf8')
console.log(`Filas preparadas: ${preview.length}. Pendientes:`, pending)
