import { useEffect, useRef } from 'react'
import { WaxSeal, type EnvelopeState } from './WaxSeal'
import './Envelope.css'

interface EnvelopeProps {
  state: EnvelopeState
  onBreakSeal: () => void
  onReadLetter: () => void
}

/**
 * Sobre de pergamino con solapa, carta interior y sello de cera.
 * `state`: closed → opening (se rompe el sello, se abre la solapa y sube la carta) → open.
 */
export function Envelope({ state, onBreakSeal, onReadLetter }: EnvelopeProps) {
  const letterRef = useRef<HTMLButtonElement>(null)
  const interactive = state === 'open'

  useEffect(() => {
    if (interactive) {
      letterRef.current?.focus({ preventScroll: true })
    }
  }, [interactive])

  return (
    <div className={`envelope envelope--${state}`}>
      <div className="envelope__back" aria-hidden="true" />

      <div className="envelope__flap" aria-hidden="true">
        <div className="envelope__flap-face envelope__flap-face--front" />
        <div className="envelope__flap-face envelope__flap-face--back" />
      </div>

      <button
        ref={letterRef}
        type="button"
        className="envelope__letter"
        onClick={onReadLetter}
        tabIndex={interactive ? 0 : -1}
        aria-hidden={interactive ? undefined : true}
        aria-label="Leer la carta"
      >
        <span className="letter__content">
          <span className="letter__title">Estás invitado</span>
          <span className="letter__subtitle">a bordo de una gran fiesta</span>
          <span className="letter__rules" aria-hidden="true">
            <span className="letter__rule letter__rule--long" />
            <span className="letter__rule letter__rule--short" />
          </span>
        </span>
      </button>

      <div className="envelope__pocket" aria-hidden="true">
        <div className="envelope__pocket-shadow">
          <div className="envelope__pocket-fill">
            <svg className="envelope__folds" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M0 0 L50 54 L100 0 M0 100 L50 54 L100 100" />
            </svg>
          </div>
        </div>
      </div>

      <WaxSeal state={state} onBreak={onBreakSeal} />
    </div>
  )
}
