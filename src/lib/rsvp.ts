/**
 * Capa de acceso a las confirmaciones (RSVP).
 *
 * En esta fase guarda todo en el navegador del invitado (localStorage).
 * En la Fase 4 las mismas funciones hablarán con Supabase cuando esté configurado.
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

/** Indica si hay un backend remoto configurado (Supabase). Todavía no: Fase 4. */
export function isRemoteEnabled(): boolean {
  return false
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

/**
 * Registra una confirmación. Si se pasa `existing`, actualiza esa misma respuesta
 * (mismo id y mismo secreto) en lugar de crear una nueva.
 */
export async function submitRsvp(
  input: RsvpInput,
  existing: RsvpRecord | null = null,
): Promise<RsvpRecord> {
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

  return record
}

/** Lista todas las confirmaciones, de la más reciente a la más antigua. */
export async function listRsvps(): Promise<RsvpRecord[]> {
  return readAllRsvps().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Borra una confirmación por su id. */
export async function deleteRsvp(id: string): Promise<void> {
  writeJson(
    RSVPS_KEY,
    readAllRsvps().filter((item) => item.id !== id),
  )
}
