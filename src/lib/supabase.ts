import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Cliente de Supabase a partir de las variables de entorno.
 *
 * Si no hay credenciales (no existe `.env.local` o las variables están vacías)
 * `supabase` es `null` y toda la app funciona en modo local con localStorage.
 */
function normalizeSupabaseUrl(raw: string | undefined): string {
  return (raw ?? '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/i, '')
}

const url = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL)
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null

/** Indica si hay un proyecto de Supabase configurado. */
export const isSupabaseConfigured = supabase !== null
