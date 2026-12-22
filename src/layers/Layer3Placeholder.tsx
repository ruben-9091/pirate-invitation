import { ParchmentCard } from '../components/ParchmentCard'

interface Layer3PlaceholderProps {
  onBack: () => void
}

/**
 * Hueco temporal de la capa 3 mientras se construye la Fase 2.
 * Mantiene el flujo completo (carta → detalles → volver) desde la Fase 1.
 */
export function Layer3Placeholder({ onBack }: Layer3PlaceholderProps) {
  return (
    <div className="layer-placeholder">
      <ParchmentCard labelledBy="layer3-placeholder-title">
        <p className="parchment__eyebrow">Se solicita tu presencia</p>
        <h2 id="layer3-placeholder-title" className="parchment__title">
          Capitán [NOMBRE]
        </h2>
        <p className="parchment__text">
          La carta aún se está escribiendo en alta mar. Muy pronto revelará la fecha, la
          hora y el lugar de la fiesta.
        </p>
        <button type="button" className="link-btn" onClick={onBack}>
          Volver a la carta
        </button>
      </ParchmentCard>
    </div>
  )
}
