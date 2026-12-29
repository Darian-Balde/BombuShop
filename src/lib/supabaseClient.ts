import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/$/, '')
const supabasePublishableKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim()

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

export const supabase: SupabaseClient | null =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null

export const missingSupabaseConfigMessage =
  'Falta completar la configuración de Supabase (VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY).'

export function formatAuthError(error: unknown): string {
  if (!supabaseConfigured) return missingSupabaseConfigMessage
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'Sin conexión a internet. Verificá tu red e intentá nuevamente.'
  }

  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : ''
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : ''
  const normalized = `${code} ${message}`.toLowerCase()

  if (normalized.includes('invalid login credentials') || normalized.includes('invalid_credentials')) {
    return 'Email o contraseña incorrectos.'
  }
  if (normalized.includes('email not confirmed') || normalized.includes('email_not_confirmed')) {
    return 'El email de esta cuenta todavía no fue confirmado en Supabase.'
  }
  if (normalized.includes('rate limit') || normalized.includes('too many') || normalized.includes('over_request_rate_limit')) {
    return 'Demasiados intentos seguidos. Esperá un momento y volvé a intentar.'
  }
  if (
    normalized.includes('failed to fetch') ||
    normalized.includes('networkerror') ||
    normalized.includes('load failed') ||
    normalized.includes('fetch')
  ) {
    return 'No se pudo conectar con Supabase. Verificá tu conexión e intentá nuevamente.'
  }
  return 'No se pudo completar la autenticación. Intentá nuevamente.'
}
