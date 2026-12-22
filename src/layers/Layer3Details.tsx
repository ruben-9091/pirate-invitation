import { EVENT } from '../config/event'
import { CalendarIcon, ClockIcon, PinIcon } from '../components/Icons'
import { ParchmentCard } from '../components/ParchmentCard'
import { SealFace } from '../components/SealFace'
import './Layer3Details.css'

interface Layer3DetailsProps {
  /** Si el invitado ya respondió, el botón lleva a su confirmación. */
  confirmed: boolean
  onConfirm: () => void
}

const DETAILS = [
  { label: 'Fecha', value: EVENT.dateLabel, Icon: CalendarIcon },
  { label: 'Hora', value: EVENT.timeLabel, Icon: ClockIcon },
  { label: 'Lugar', value: EVENT.placeLabel, Icon: PinIcon },
]

/** Capa 3: la carta desplegada con los detalles de la fiesta y el botón para confirmar. */
export function Layer3Details({ confirmed, onConfirm }: Layer3DetailsProps) {
  return (
    <div className="layer-details">
      <ParchmentCard className="layer-details__card" labelledBy="layer-details-title" surface="map">
        <div className="layer-details__badge" aria-hidden="true">
          <SealFace gradientId="seal-badge-gradient" />
        </div>

        <p className="parchment__eyebrow">Se solicita tu presencia</p>
        <h2
          id="layer-details-title"
          className="parchment__title layer-details__title"
          tabIndex={-1}
        >
          Capitán {EVENT.captainName}
        </h2>
        <p className="parchment__accent">cumple {EVENT.age} años</p>

        <hr className="parchment__divider" />

        <p className="parchment__text layer-details__story">
          Icen las velas y afilen los sables: el capitán zarpa hacia una nueva edad y quiere
          a toda su tripulación a bordo para celebrarlo.
        </p>

        <ul className="layer-details__list">
          {DETAILS.map(({ label, value, Icon }) => (
            <li className="layer-details__item" key={label}>
              <span className="layer-details__icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="layer-details__text">
                <span className="layer-details__label">{label}</span>
                <span className="layer-details__value">{value}</span>
              </span>
            </li>
          ))}
        </ul>

        <p className="layer-details__dress">
          Ven disfrazado: sombrero, parche y mucho garbo.
        </p>

        <button
          type="button"
          className="btn-primary layer-details__cta"
          onClick={onConfirm}
        >
          {confirmed ? 'Ver mi confirmación' : 'Confirmar asistencia'}
        </button>
      </ParchmentCard>
    </div>
  )
}
