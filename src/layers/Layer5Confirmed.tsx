import { AnchorIcon, CalendarIcon, CheckIcon, PinIcon } from '../components/Icons'
import { ParchmentCard } from '../components/ParchmentCard'
import { EVENT } from '../config/event'
import { buildGoogleCalendarUrl } from '../lib/calendar'
import type { RsvpRecord } from '../lib/rsvp'
import './Layer5Confirmed.css'

interface Layer5ConfirmedProps {
  record: RsvpRecord
  onBackToLetter: () => void
  onEdit: () => void
}

/** Capa 5: confirmación de la respuesta, con resumen y botón de calendario. */
export function Layer5Confirmed({ record, onBackToLetter, onEdit }: Layer5ConfirmedProps) {
  const { attending, name, companionsCount } = record
  const calendarUrl = attending ? buildGoogleCalendarUrl(EVENT) : null

  return (
    <div className="layer-confirmed">
      <ParchmentCard className="layer-confirmed__card" labelledBy="layer-confirmed-title" surface="map">
        <div
          className={`layer-confirmed__badge${attending ? '' : ' layer-confirmed__badge--farewell'}`}
          aria-hidden="true"
        >
          {attending ? <CheckIcon /> : <AnchorIcon />}
        </div>

        <h2
          id="layer-confirmed-title"
          className="parchment__title layer-confirmed__title"
          tabIndex={-1}
        >
          {attending ? '¡Tripulación confirmada!' : '¡Buen viento, marinero!'}
        </h2>

        <p className="parchment__text layer-confirmed__thanks">
          {attending
            ? `Gracias, ${name}. El capitán ya sabe que cuenta contigo.`
            : `Gracias, ${name}. Esta vez no podrás zarpar, pero el capitán te echará de menos.`}
        </p>

        <div className="layer-confirmed__summary">
          <p className="layer-confirmed__summary-title">
            {attending ? 'Te esperamos a bordo' : 'La fiesta será aquí'}
          </p>
          <ul className="layer-confirmed__list">
            <li>
              <CalendarIcon />
              <span>
                {EVENT.dateLabel} · {EVENT.timeLabel}
              </span>
            </li>
            <li>
              <PinIcon />
              <span>{EVENT.placeLabel}</span>
            </li>
          </ul>
          {attending && companionsCount > 0 ? (
            <p className="layer-confirmed__crew">
              {companionsCount === 1
                ? 'Zarpáis 2 tripulantes en total.'
                : `Zarpáis ${companionsCount + 1} tripulantes en total.`}
            </p>
          ) : null}
        </div>

        {attending ? (
          calendarUrl ? (
            <a
              className="btn-primary layer-confirmed__cta"
              href={calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Añadir al calendario
            </a>
          ) : (
            <>
              <button
                type="button"
                className="btn-primary layer-confirmed__cta"
                disabled
                aria-describedby="calendar-pending-note"
              >
                Añadir al calendario
              </button>
              <p id="calendar-pending-note" className="layer-confirmed__pending">
                El capitán aún no ha fijado la fecha en el calendario.
              </p>
            </>
          )
        ) : null}

        <div className="layer-confirmed__links">
          <button type="button" className="link-btn" onClick={onBackToLetter}>
            Volver a la carta
          </button>
          <button type="button" className="link-btn" onClick={onEdit}>
            Modificar respuesta
          </button>
        </div>
      </ParchmentCard>
    </div>
  )
}
