import type { SupabaseClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from './supabase'

/**
 * Capa de acceso a las confirmaciones (RSVP).
 *
 * Si hay Supabase configurado (variables VITE_SUPABASE_*), habla con la base de
 * datos a través de las funciones create_rsvp / update_rsvp. Si no, guarda
 * todo en el navegador del invitado (localStorage) como modo de prueba.
 */

export interface RsvpInput {
  /** Nombre y apellidos del invitado. */
  name: string
  /** true = «¡Allí estaré!», false = «No podré zarpar». */
  attending: boolean
  /** Número de acompañantes (0 si no asiste). */
  companionsCount: number
  /** Nombres de los acompañantes (solo los que se hayan rellenado). */
  companionNames: string[]
  /** Alergias o recado para el capitán (texto libre, puede ir vacío). */
  notes: string
}

export interface RsvpRecord extends RsvpInput {
  id: string
  /** Momento del envío en formato ISO 8601. */
  createdAt: string
  /** Secreto del invitado para poder modificar más tarde su propia respuesta. */
  editToken?: string
}

const RSVPS_KEY = 'pirate-invitation:rsvps:v1'
const CONFIRMATION_KEY = 'pirate-invitation:confirmation:v1'

/** Columnas que puede leer el panel de administración (nunca incluye edit_token). */
const REMOTE_LIST_COLUMNS =
  'id, name, attending, companions_count, companion_names, notes, created_at'

/** Forma de una fila tal como la devuelve Supabase (snake_case). */
interface RemoteRsvpRow {
  id: string
  edit_token?: string | null
  name: string
  attending: boolean
  companions_count: number | null
  companion_names: string[] | null
  notes: string | null
  created_at: string
}

// --- Avisos de cambios en modo local -----------------------------------------

type RsvpListener = () => void
const listeners = new Set<RsvpListener>()

function notifyRsvpsChanged(): void {
  for (const listener of listeners) listener()
}

/**
 * Escucha cambios en las respuestas guardadas en este navegador (incluidas
 * las que llegan desde otra pestaña). Devuelve la función para dejar de escuchar.
 */
export function subscribeToRsvps(listener: RsvpListener): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === RSVPS_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

// --- Utilidades locales -------------------------------------------------------

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Almacenamiento no disponible (modo privado, cuota llena...): se ignora.
  }
}

function readAllRsvps(): RsvpRecord[] {
  const data = readJson<unknown>(RSVPS_KEY, [])
  return Array.isArray(data) ? (data as RsvpRecord[]) : []
}

// --- Confirmación guardada en este navegador ----------------------------------

/**
 * Indica si hay un backend remoto configurado (Supabase). Si devuelve `false`,
 * la app funciona en modo local con localStorage.
 */
export function isRemoteEnabled(): boolean {
  return isSupabaseConfigured
}

/** Devuelve la confirmación guardada en este navegador, si la hay. */
export function getStoredConfirmation(): RsvpRecord | null {
  const data = readJson<RsvpRecord | null>(CONFIRMATION_KEY, null)
  return data && typeof data.id === 'string' ? data : null
}

export function storeConfirmation(record: RsvpRecord): void {
  writeJson(CONFIRMATION_KEY, record)
}

export function clearStoredConfirmation(): void {
  try {
    window.localStorage.removeItem(CONFIRMATION_KEY)
  } catch {
    // sin almacenamiento disponible
  }
}

// --- Supabase -----------------------------------------------------------------

function fromRemoteRow(row: RemoteRsvpRow, fallbackEditToken?: string): RsvpRecord {
  return {
    id: row.id,
    editToken: row.edit_token ?? fallbackEditToken,
    name: row.name,
    attending: row.attending,
    companionsCount: row.companions_count ?? 0,
    companionNames: row.companion_names ?? [],
    notes: row.notes ?? '',
    createdAt: row.created_at,
  }
}

async function submitRemote(
  client: SupabaseClient,
  input: RsvpInput,
  existing: RsvpRecord | null,
): Promise<RsvpRecord> {
  const params = {
    p_name: input.name,
    p_attending: input.attending,
    p_companions_count: input.companionsCount,
    p_companion_names: input.companionNames,
    p_notes: input.notes,
  }

  if (existing?.editToken) {
    const { data, error } = await client.rpc('update_rsvp', {
      p_id: existing.id,
      p_edit_token: existing.editToken,
      ...params,
    })

    if (!error && data) {
      return fromRemoteRow(data as RemoteRsvpRow, existing.editToken)
    }

    // Si la respuesta ya no existe (por ejemplo, la borró el capitán),
    // se registra de nuevo en lugar de fallar.
    if (!error || !/not_found/i.test(error.message)) {
      throw error ?? new Error('No se ha podido actualizar la respuesta.')
    }
  }

  const { data, error } = await client.rpc('create_rsvp', params)
  if (error || !data) {
    throw error ?? new Error('No se ha podido guardar la respuesta.')
  }

  return fromRemoteRow(data as RemoteRsvpRow)
}

// --- API pública --------------------------------------------------------------

/**
 * Registra una confirmación. Si se pasa `existing`, actualiza esa misma respuesta
 * (mismo id y mismo secreto) en lugar de crear una nueva.
 */
export async function submitRsvp(
  input: RsvpInput,
  existing: RsvpRecord | null = null,
): Promise<RsvpRecord> {
  if (supabase) {
    const record = await submitRemote(supabase, input, existing)
    storeConfirmation(record)
    return record
  }

  const record: RsvpRecord = {
    ...input,
    id: existing?.id ?? createId(),
    editToken: existing?.editToken ?? createId(),
    createdAt: new Date().toISOString(),
  }

  const all = readAllRsvps().filter((item) => item.id !== record.id)
  all.push(record)
  writeJson(RSVPS_KEY, all)
  storeConfirmation(record)
  notifyRsvpsChanged()

  return record
}

/** Lista todas las confirmaciones, de la más reciente a la más antigua. */
export async function listRsvps(): Promise<RsvpRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('rsvps')
      .select(REMOTE_LIST_COLUMNS)
      .order('created_at', { ascending: false })

    if (error) throw error

    return ((data ?? []) as RemoteRsvpRow[]).map((row) => fromRemoteRow(row))
  }

  return readAllRsvps().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Borra una confirmación por su id. En modo remoto requiere sesión de administrador. */
export async function deleteRsvp(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('rsvps').delete().eq('id', id)
    if (error) throw error
    return
  }

  writeJson(
    RSVPS_KEY,
    readAllRsvps().filter((item) => item.id !== id),
  )
  notifyRsvpsChanged()
}
