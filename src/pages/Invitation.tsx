import { useCallback, useEffect, useRef, useState } from 'react'
import { Envelope } from '../components/Envelope'
import { PirateBackground } from '../components/PirateBackground'
import type { EnvelopeState } from '../components/WaxSeal'
import { Layer3Details } from '../layers/Layer3Details'
import { Layer4Placeholder } from '../layers/Layer4Placeholder'
import './Invitation.css'

type Step = 'sealed' | 'opening' | 'letter' | 'details' | 'form'

/** Duración de la secuencia: sello roto + solapa + carta subiendo. */
const OPENING_MS = 1650

export function Invitation() {
  const [step, setStep] = useState<Step>('sealed')
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    },
    [],
  )

  // Al cambiar de capa, el foco pasa al título de la nueva tarjeta.
  useEffect(() => {
    if (step === 'details' || step === 'form') {
      const heading = document.querySelector<HTMLElement>('.invitation h2')
      heading?.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    }
  }, [step])

  const handleBreakSeal = useCallback(() => {
    if (timerRef.current !== null) return

    setStep('opening')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timerRef.current = window.setTimeout(
      () => {
        timerRef.current = null
        setStep((current) => (current === 'opening' ? 'letter' : current))
      },
      reducedMotion ? 250 : OPENING_MS,
    )
  }, [])

  const handleReadLetter = useCallback(() => {
    setStep('details')
  }, [])

  const handleConfirm = useCallback(() => {
    setStep('form')
  }, [])

  const handleBackToDetails = useCallback(() => {
    setStep('details')
  }, [])

  const envelopeState: EnvelopeState =
    step === 'sealed' ? 'closed' : step === 'opening' ? 'opening' : 'open'

  const isSealed = step === 'sealed'

  const statusText =
    step === 'opening'
      ? 'El sello se rompe y la carta se abre.'
      : step === 'letter'
        ? 'La carta está abierta. Toca la carta para leerla.'
        : ''

  return (
    <div className="app-shell">
      <PirateBackground />

      <main className="invitation">
        {step === 'details' ? (
          <Layer3Details onConfirm={handleConfirm} />
        ) : step === 'form' ? (
          <Layer4Placeholder onBack={handleBackToDetails} />
        ) : (
          <section className="scene" aria-label="Invitación pirata">
            <header className="scene__header">
              <div
                className={`scene__header-pane${isSealed ? ' scene__header-pane--active' : ''}`}
                aria-hidden={isSealed ? undefined : true}
              >
                <p className="scene__eyebrow">Escrito en alta mar</p>
                <h1 className="scene__title">Ha llegado una carta para ti</h1>
              </div>
              <div
                className={`scene__header-pane${isSealed ? '' : ' scene__header-pane--active'}`}
                aria-hidden={isSealed ? true : undefined}
              >
                <p className="scene__eyebrow">¡Crac! El sello se rompe</p>
                <h1 className="scene__title">Abriendo la carta</h1>
              </div>
            </header>

            <div className="scene__envelope">
              <Envelope
                state={envelopeState}
                onBreakSeal={handleBreakSeal}
                onReadLetter={handleReadLetter}
              />
            </div>

            <p
              className={`scene__hint${step === 'letter' ? ' scene__hint--visible' : ''}`}
              key={step === 'letter' ? 'read' : 'seal'}
            >
              {isSealed ? 'Toca el sello para abrir' : null}
              {step === 'letter' ? 'Toca la carta para leerla' : null}
            </p>
          </section>
        )}
      </main>

      <p className="sr-only" role="status">
        {statusText}
      </p>
    </div>
  )
}
