import type { EventConfig } from '../config/event'

/** Convierte una fecha al formato compacto que espera Google Calendar (YYYYMMDDTHHMMSSZ). */
function toCalendarStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

/**
 * Construye el enlace «Añadir a Google Calendar» a partir de los datos del evento.
 * Devuelve `null` si todavía no hay una fecha real configurada (`startsAt`).
 */
export function buildGoogleCalendarUrl(event: EventConfig): string | null {
  if (!event.startsAt) return null

  const start = new Date(event.startsAt)
  if (Number.isNaN(start.getTime())) return null

  const end = new Date(start.getTime() + event.durationMinutes * 60_000)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Cumpleaños del Capitán ${event.captainName}`,
    dates: `${toCalendarStamp(start)}/${toCalendarStamp(end)}`,
    details: '¡Ven disfrazado de pirata: sombrero, parche y mucho garbo!',
    location: event.address || event.placeLabel,
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
