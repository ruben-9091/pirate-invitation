import { ParchmentCard } from '../components/ParchmentCard'

interface Layer4PlaceholderProps {
  onBack: () => void
}

/**
 * Hueco temporal de la capa 4 mientras se construye la Fase 3.
 */
export function Layer4Placeholder({ onBack }: Layer4PlaceholderProps) {
  return (
    <div className="layer-placeholder">
      <ParchmentCard labelledBy="layer4-placeholder-title">
        <p className="parchment__eyebrow">Responde, marinero</p>
        <h2 id="layer4-placeholder-title" className="parchment__title" tabIndex={-1}>
          ¿Subes a bordo?
        </h2>
        <p className="parchment__text">
          El cuestionario del capitán se abrirá muy pronto. De momento puedes volver a la
          carta y repasar los detalles.
        </p>
        <button type="button" className="link-btn" onClick={onBack}>
          Volver a la carta
        </button>
      </ParchmentCard>
    </div>
  )
}
