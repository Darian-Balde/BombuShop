import { perfumeFromRow, promotionFromRows, type PerfumeRow, type PromotionRow, type PromotionPerfumeRow } from './catalogMapping'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
export const remoteMode = Boolean(url)
export const remoteConfigured = Boolean(url && publishableKey)

async function readRows<T>(table: string, query: string, signal: AbortSignal): Promise<T[]> {
  const response = await fetch(`${url}/rest/v1/${table}?${query}`, {
    headers: { apikey: publishableKey ?? '' }, signal,
  })
  if (!response.ok) throw new Error(`No se pudo consultar ${table} (HTTP ${response.status}).`)
  return await response.json() as T[]
}

export async function loadRemoteCatalog(signal: AbortSignal) {
  if (!remoteConfigured) throw new Error('Falta configurar la conexión de Supabase.')
  const [rows, promotions, links] = await Promise.all([
    readRows<PerfumeRow>('perfumes', 'select=*&order=featured_position.asc.nullslast,id.asc', signal),
    readRows<PromotionRow>('promotions', 'select=*&active=eq.true&limit=1', signal),
    readRows<PromotionPerfumeRow>('promotion_perfumes', 'select=promotion_id,perfume_id', signal),
  ])
  return { catalog: rows.map(perfumeFromRow), promotion: promotions[0] ? promotionFromRows(promotions[0], links) : null }
}
