import {
  PERFUME_GENDERS,
  PERFUME_MOMENTS,
  PERFUME_OCCASIONS,
  PERFUME_SEASONS,
  type Perfume,
  type PerfumeGender,
  type PerfumeMoment,
  type PerfumeOccasion,
  type PerfumeSeason,
} from './perfumes'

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
  gender: string | null
  seasons: string[] | null
  moments: string[] | null
  occasions: string[] | null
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

function allowedValues<T extends string>(values: unknown, options: readonly T[]): T[] {
  if (!Array.isArray(values)) return []
  const allowed = new Set<string>(options)
  return [...new Set(values.filter((value): value is T => typeof value === 'string' && allowed.has(value)))]
}

function allowedGender(value: unknown): PerfumeGender | null {
  return typeof value === 'string' && PERFUME_GENDERS.includes(value as PerfumeGender)
    ? value as PerfumeGender
    : null
}

export function perfumeFromRow(row: PerfumeRow): Perfume {
  const price = Number(row.price)
  if (!Number.isFinite(price) || price < 0) throw new Error('Precio de perfume inválido')
  return {
    id: row.id, name: row.name, brand: row.brand, volume: row.volume,
    tone: row.tone, state: row.state, price, notes: row.notes,
    description: row.description, color: row.color, accent: row.accent,
    bottle: row.bottle, imagePath: row.image_path ?? undefined,
    audience: row.audience ?? undefined,
    gender: allowedGender(row.gender),
    seasons: allowedValues<PerfumeSeason>(row.seasons, PERFUME_SEASONS),
    moments: allowedValues<PerfumeMoment>(row.moments, PERFUME_MOMENTS),
    occasions: allowedValues<PerfumeOccasion>(row.occasions, PERFUME_OCCASIONS),
    accords: row.accords ?? [],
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
    gender: allowedGender(perfume.gender),
    seasons: allowedValues<PerfumeSeason>(perfume.seasons, PERFUME_SEASONS),
    moments: allowedValues<PerfumeMoment>(perfume.moments, PERFUME_MOMENTS),
    occasions: allowedValues<PerfumeOccasion>(perfume.occasions, PERFUME_OCCASIONS),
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
