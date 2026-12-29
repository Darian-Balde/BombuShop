import type { Perfume } from './perfumes'

// Formato de las filas definido en la migración del catálogo.
export type PerfumeRow = {
  id: number
  name: string
  brand: string
  volume: number
  tone: string
  state: Perfume['state']
  price: number | string
  notes: string
  description: string
  color: string
  accent: string
  bottle: Perfume['bottle']
  image_path: string | null
  audience: string | null
  accords: NonNullable<Perfume['accords']>
  featured_position: number | null
  source_url?: string | null
}

export type PromotionRow = {
  id: number
  active: boolean
  discount: number
  minimum: number
  message: string
}

export type PromotionPerfumeRow = { promotion_id: number; perfume_id: number }

export function perfumeFromRow(row: PerfumeRow): Perfume {
  const price = Number(row.price)
  if (!Number.isFinite(price) || price < 0) throw new Error('Precio de perfume inválido')
  return {
    id: row.id, name: row.name, brand: row.brand, volume: row.volume,
    tone: row.tone, state: row.state, price, notes: row.notes,
    description: row.description, color: row.color, accent: row.accent,
    bottle: row.bottle, imagePath: row.image_path ?? undefined,
    audience: row.audience ?? undefined, accords: row.accords ?? [],
    featuredPosition: row.featured_position ?? null,
    sourceUrl: row.source_url ?? undefined,
  }
}

export function perfumeToRow(
  perfume: Perfume,
  featuredPosition: number | null = perfume.featuredPosition ?? null,
): Omit<PerfumeRow, 'id'> {
  return {
    name: perfume.name.trim(),
    brand: perfume.brand.trim(),
    volume: perfume.volume,
    tone: perfume.tone.trim() || 'Floral',
    state: perfume.state,
    price: perfume.price,
    notes: perfume.notes.trim(),
    description: perfume.description.trim(),
    color: perfume.color,
    accent: perfume.accent,
    bottle: perfume.bottle,
    image_path: perfume.imagePath?.trim() || null,
    audience: perfume.audience?.trim() || null,
    accords: perfume.accords ?? [],
    featured_position: featuredPosition && featuredPosition > 0 ? featuredPosition : null,
    source_url: perfume.sourceUrl?.trim() || null,
  }
}

export function promotionFromRows(row: PromotionRow, products: PromotionPerfumeRow[]) {
  return {
    id: row.id, active: row.active, discount: row.discount, minimum: row.minimum, message: row.message,
    productIds: products.filter((item) => item.promotion_id === row.id).map((item) => item.perfume_id),
  }
}
