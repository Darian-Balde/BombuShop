import {
  perfumeFromRow,
  perfumeToRow,
  promotionFromRows,
  type PerfumeRow,
  type PromotionPerfumeRow,
  type PromotionRow,
} from './catalogMapping'
import type { Perfume, PerfumeState, Promotion } from './perfumes'
import { formatSupabaseWriteError, missingSupabaseConfigMessage, supabase } from '../lib/supabaseClient'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
export const remoteMode = Boolean(url)
export const remoteConfigured = Boolean(url && publishableKey)

const PERFUME_IMAGES_BUCKET = 'Perfumes'
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

async function readRows<T>(table: string, query: string, signal: AbortSignal, accessToken?: string): Promise<T[]> {
  const headers: Record<string, string> = { apikey: publishableKey ?? '' }
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  const response = await fetch(`${url}/rest/v1/${table}?${query}`, { headers, signal })
  if (!response.ok) throw new Error(`No se pudo consultar ${table} (HTTP ${response.status}).`)
  return (await response.json()) as T[]
}

function requireClient() {
  if (!supabase) throw new Error(missingSupabaseConfigMessage)
  return supabase
}

export async function loadRemoteCatalog(signal: AbortSignal, includeDraftPromotion = false) {
  if (!remoteConfigured) throw new Error('Falta configurar la conexión de Supabase.')
  let accessToken: string | undefined
  if (includeDraftPromotion && supabase) {
    const { data } = await supabase.auth.getSession()
    accessToken = data.session?.access_token
  }
  const promotionQuery = includeDraftPromotion
    ? 'select=*&order=active.desc,id.desc&limit=1'
    : 'select=*&active=eq.true&limit=1'
  const [rows, promotions, links] = await Promise.all([
    readRows<PerfumeRow>('perfumes', 'select=*&order=featured_position.asc.nullslast,id.asc', signal, accessToken),
    readRows<PromotionRow>('promotions', promotionQuery, signal, accessToken),
    readRows<PromotionPerfumeRow>('promotion_perfumes', 'select=promotion_id,perfume_id', signal, accessToken),
  ])
  return {
    catalog: rows.map(perfumeFromRow),
    promotion: promotions[0] ? promotionFromRows(promotions[0], links) : null,
  }
}

export async function createRemotePerfume(perfume: Perfume): Promise<Perfume> {
  const client = requireClient()
  const payload = perfumeToRow(perfume)
  const { data, error } = await client
    .from('perfumes')
    .insert(payload)
    .select('*')
    .single()
  if (error || !data) {
    throw new Error(formatSupabaseWriteError(error, 'No se pudo crear el perfume.'))
  }
  return perfumeFromRow(data as PerfumeRow)
}

export async function updateRemotePerfume(perfume: Perfume): Promise<Perfume> {
  const client = requireClient()
  const payload = perfumeToRow(perfume)
  const { data, error } = await client
    .from('perfumes')
    .update(payload)
    .eq('id', perfume.id)
    .select('*')
    .single()
  if (error || !data) {
    throw new Error(formatSupabaseWriteError(error, 'No se pudo actualizar el perfume.'))
  }
  return perfumeFromRow(data as PerfumeRow)
}

export async function updateRemotePerfumeState(id: number, state: PerfumeState): Promise<Perfume> {
  const client = requireClient()
  const { data, error } = await client
    .from('perfumes')
    .update({ state })
    .eq('id', id)
    .select('*')
    .single()
  if (error || !data) {
    throw new Error(formatSupabaseWriteError(error, 'No se pudo actualizar el estado del perfume.'))
  }
  return perfumeFromRow(data as PerfumeRow)
}

export async function deleteRemotePerfume(id: number): Promise<void> {
  const client = requireClient()
  const { error } = await client.from('perfumes').delete().eq('id', id)
  if (error) {
    throw new Error(formatSupabaseWriteError(error, 'No se pudo eliminar el perfume.'))
  }
}

export async function uploadPerfumeImage(file: File): Promise<string> {
  const client = requireClient()
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Formato de imagen no compatible. Usá JPG, PNG, WEBP o AVIF.')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('La imagen supera los 5 MB permitidos.')
  }

  const rawExt = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '')
  const ext = rawExt || (file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg')
  const baseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'perfume'
  const objectPath = `${Date.now()}-${baseName}.${ext}`

  const { data, error } = await client.storage
    .from(PERFUME_IMAGES_BUCKET)
    .upload(objectPath, file, { cacheControl: '3600', upsert: false, contentType: file.type })

  if (error || !data) {
    throw new Error(formatSupabaseWriteError(error, 'No se pudo subir la imagen al bucket Perfumes.'))
  }

  const { data: urlData } = client.storage.from(PERFUME_IMAGES_BUCKET).getPublicUrl(data.path)
  if (!urlData?.publicUrl) {
    throw new Error('La imagen se subió pero no se pudo obtener su URL pública.')
  }
  return urlData.publicUrl
}

export async function saveRemotePromotion(promotion: Promotion): Promise<Promotion> {
  const client = requireClient()
  const discount = Math.max(1, Math.min(90, Math.round(promotion.discount)))
  const minimum = Math.max(2, Math.round(promotion.minimum))
  const message = promotion.message.trim() || `${discount}% llevando ${minimum} perfumes`

  if (promotion.active) {
    const deactivateQuery = promotion.id
      ? client.from('promotions').update({ active: false }).eq('active', true).neq('id', promotion.id)
      : client.from('promotions').update({ active: false }).eq('active', true)
    const { error: deactivateError } = await deactivateQuery
    if (deactivateError) {
      throw new Error(formatSupabaseWriteError(deactivateError, 'No se pudo actualizar la promoción anterior.'))
    }
  }

  let savedRow: PromotionRow
  if (promotion.id) {
    const { data, error } = await client
      .from('promotions')
      .update({ active: promotion.active, discount, minimum, message })
      .eq('id', promotion.id)
      .select('*')
      .single()
    if (error || !data) {
      throw new Error(formatSupabaseWriteError(error, 'No se pudo guardar la promoción.'))
    }
    savedRow = data as PromotionRow
  } else {
    const { data, error } = await client
      .from('promotions')
      .insert({ active: promotion.active, discount, minimum, message })
      .select('*')
      .single()
    if (error || !data) {
      throw new Error(formatSupabaseWriteError(error, 'No se pudo crear la promoción.'))
    }
    savedRow = data as PromotionRow
  }

  const { error: clearError } = await client
    .from('promotion_perfumes')
    .delete()
    .eq('promotion_id', savedRow.id)
  if (clearError) {
    throw new Error(formatSupabaseWriteError(clearError, 'No se pudieron actualizar los perfumes de la promoción.'))
  }

  const uniqueProductIds = [...new Set(promotion.productIds)]
  if (uniqueProductIds.length > 0) {
    const links = uniqueProductIds.map((perfume_id) => ({
      promotion_id: savedRow.id,
      perfume_id,
    }))
    const { error: insertLinksError } = await client.from('promotion_perfumes').insert(links)
    if (insertLinksError) {
      throw new Error(formatSupabaseWriteError(insertLinksError, 'No se pudieron asociar los perfumes seleccionados.'))
    }
  }

  return {
    id: savedRow.id,
    active: savedRow.active,
    discount: savedRow.discount,
    minimum: savedRow.minimum,
    message: savedRow.message,
    productIds: uniqueProductIds,
  }
}
