import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const previewFile = await readFile(path.join(root, 'src/data/catalogPreview.ts'), 'utf8')
const match = previewFile.match(/export const catalogPreview: Perfume\[\] = ([\s\S]*)/)
assert.ok(match, 'No se encontró el catálogo generado')
const catalog = JSON.parse(match[1])
assert.equal(catalog.length, 14)
assert.equal(new Set(catalog.map((item) => item.id)).size, catalog.length, 'IDs duplicados')
assert.equal(new Set(catalog.map((item) => item.name)).size, catalog.length, 'Nombres duplicados')
assert.equal(catalog.find((item) => item.name === 'Odyssey BA HA MAS')?.price, 42000)
assert.equal(catalog.find((item) => item.name === 'Odyssey Pink Pop')?.price, 34000)
for (const item of catalog) {
  assert.ok(item.price > 0 && item.volume > 0, `Precio o volumen inválido: ${item.name}`)
  assert.ok(item.tone && item.notes && item.description && item.accords?.length, `Ficha incompleta: ${item.name}`)
  assert.ok(item.sourceUrl?.startsWith('https://'), `Falta fuente: ${item.name}`)
  assert.ok(item.imagePath?.startsWith('/'), `Falta imagen local: ${item.name}`)
  await access(path.join(root, 'public', decodeURIComponent(item.imagePath.slice(1))))
}
const sql = await readFile(path.join(root, 'docs/catalogo-importacion.sql'), 'utf8')
assert.equal((sql.match(/insert into public\.perfumes/g) || []).length, catalog.length)
console.log(`Catálogo verificado: ${catalog.length} fichas, imágenes y registros SQL.`)
