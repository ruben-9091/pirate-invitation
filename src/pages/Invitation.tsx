import { useCallback, useEffect, useRef, useState } from 'react'
import { Envelope } from '../components/Envelope'
import { OceanBackground } from '../components/OceanBackground'
import { PirateBackground } from '../components/PirateBackground'
import type { EnvelopeState } from '../components/WaxSeal'
import { Layer3Details } from '../layers/Layer3Details'
import { Layer4Form } from '../layers/Layer4Form'
import { Layer5Confirmed } from '../layers/Layer5Confirmed'
import {
  getStoredConfirmation,
  submitRsvp,
  type RsvpInput,
  type RsvpRecord,
} from '../lib/rsvp'
import './Invitation.css'

type Step = 'sealed' | 'opening' | 'letter' | 'details' | 'form' | 'confirmed'

/** Duración de la secuencia: sello roto + solapa + carta subiendo. */
const OPENING_MS = 1650

export function Invitation() {
  // Si este navegador ya respondió, se retoma la invitación en la pantalla de confirmación.
  const [confirmation, setConfirmation] = useState<RsvpRecord | null>(() =>
    getStoredConfirmation(),
  )
  const [step, setStep] = useState<Step>(() => (confirmation ? 'confirmed' : 'sealed'))
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    },
    [],
  )

  // Al cambiar a una capa con tarjeta, el foco pasa a su título y se vuelve arriba.
  useEffect(() => {
    if (step === 'details' || step === 'form' || step === 'confirmed') {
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
    setStep(confirmation ? 'confirmed' : 'form')
  }, [confirmation])

  const handleBackToDetails = useCallback(() => {
    setStep('details')
  }, [])

  const handleEdit = useCallback(() => {
    setStep('form')
  }, [])

  const handleSubmit = useCallback(
    async (input: RsvpInput) => {
      const record = await submitRsvp(input, confirmation)
      setConfirmation(record)
      setStep('confirmed')
    },
    [confirmation],
  )

  const envelopeState: EnvelopeState =
    step === 'sealed' ? 'closed' : step === 'opening' ? 'opening' : 'open'

  const isSealed = step === 'sealed'

  // El sobre conserva el mar azul noche; a partir de los detalles entra el océano azul agua.
  const isOcean = step === 'details' || step === 'form' || step === 'confirmed'

  const statusText =
    step === 'opening'
      ? 'El sello se rompe y la carta se abre.'
      : step === 'letter'
        ? 'La carta está abierta. Toca la carta para leerla.'
        : ''

  return (
    <div className={`app-shell${isOcean ? ' app-shell--ocean' : ''}`}>
      <PirateBackground />
      <OceanBackground active={isOcean} />

      <main className="invitation">
        {step === 'details' ? (
          <Layer3Details confirmed={confirmation !== null} onConfirm={handleConfirm} />
        ) : step === 'form' ? (
          <Layer4Form
            initial={confirmation}
            onBack={handleBackToDetails}
            onSubmit={handleSubmit}
          />
        ) : step === 'confirmed' && confirmation ? (
          <Layer5Confirmed
            record={confirmation}
            onBackToLetter={handleBackToDetails}
            onEdit={handleEdit}
          />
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
