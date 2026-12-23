/**
 * Datos de la fiesta. Este es el único archivo que hay que editar para
 * personalizar la invitación (ahora mismo contiene los placeholders del diseño).
 */
export interface EventConfig {
  /** Nombre del capitán (homenajeado), tal como aparece en la carta. */
  captainName: string
  /** Edad que cumple. */
  age: string
  /** Fecha tal como se muestra en la invitación (ej.: «Sábado 14 de marzo»). */
  dateLabel: string
  /** Hora tal como se muestra en la invitación (ej.: «18:00 h»). */
  timeLabel: string
  /** Lugar tal como se muestra en la invitación. */
  placeLabel: string
  /**
   * Fecha y hora reales del evento en formato ISO 8601 (ej.: «2027-03-14T18:00:00+01:00»).
   * Se usa para el botón «Añadir al calendario». Si es `null`, el botón aparece desactivado.
   */
  startsAt: string | null
  /** Duración estimada de la fiesta en minutos. */
  durationMinutes: number
  /** Dirección o indicaciones extra para el evento de calendario (opcional). */
  address?: string
}

export const EVENT: EventConfig = {
  captainName: 'Diego',
  age: '2 años',
  dateLabel: '31/12/26',
  timeLabel: '12:00 A.M',
  placeLabel: 'Cami de marco Nº31',
  startsAt: null,
  durationMinutes: 180,
  address: '',
}
