import { useId, useRef, useState, type FormEvent } from 'react'
import { MinusIcon, PlusIcon } from '../components/Icons'
import { ParchmentCard } from '../components/ParchmentCard'
import type { RsvpInput, RsvpRecord } from '../lib/rsvp'
import './Layer4Form.css'

const MAX_COMPANIONS = 10

interface Layer4FormProps {
  /** Respuesta anterior para precargar el formulario al modificarla. */
  initial: RsvpRecord | null
  onBack: () => void
  onSubmit: (input: RsvpInput) => Promise<void>
}

function resizeNames(names: string[], count: number): string[] {
  return Array.from({ length: count }, (_, index) => names[index] ?? '')
}

function companionsLabel(count: number): string {
  if (count === 0) return 'Solo yo'
  return count === 1 ? '1 acompañante' : `${count} acompañantes`
}

/** Capa 4: cuestionario de asistencia. */
export function Layer4Form({ initial, onBack, onSubmit }: Layer4FormProps) {
  const initialCompanions = initial?.attending
    ? Math.min(Math.max(initial.companionsCount, 0), MAX_COMPANIONS)
    : 0

  const [name, setName] = useState(initial?.name ?? '')
  const [attending, setAttending] = useState(initial?.attending ?? true)
  const [companions, setCompanions] = useState(initialCompanions)
  const [companionNames, setCompanionNames] = useState<string[]>(() =>
    resizeNames(initial?.companionNames ?? [], initialCompanions),
  )
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [nameError, setNameError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const nameRef = useRef<HTMLInputElement>(null)
  const nameId = useId()
  const nameErrorId = `${nameId}-error`
  const choiceLabelId = useId()
  const companionsLabelId = useId()
  const notesId = useId()

  const adjustCompanions = (delta: number) => {
    const next = Math.min(Math.max(companions + delta, 0), MAX_COMPANIONS)
    if (next === companions) return
    setCompanions(next)
    setCompanionNames((names) => resizeNames(names, next))
  }

  const updateCompanionName = (index: number, value: string) => {
    setCompanionNames((names) =>
      names.map((item, itemIndex) => (itemIndex === index ? value : item)),
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    setSubmitError(null)

    const cleanName = name.trim().replace(/\s+/g, ' ')
    if (cleanName.length < 2) {
      setNameError('Escribe tu nombre para que el capitán sepa quién eres.')
      nameRef.current?.focus()
      return
    }

    const input: RsvpInput = {
      name: cleanName,
      attending,
      companionsCount: attending ? companions : 0,
      companionNames: attending
        ? companionNames
            .slice(0, companions)
            .map((item) => item.trim().replace(/\s+/g, ' '))
            .filter(Boolean)
        : [],
      notes: notes.trim(),
    }

    setSubmitting(true)
    try {
      await onSubmit(input)
    } catch {
      setSubmitError(
        'El mar se ha revuelto y no hemos podido enviar tu respuesta. Comprueba tu conexión e inténtalo de nuevo.',
      )
      setSubmitting(false)
    }
  }

  return (
    <div className="layer-rsvp">
      <ParchmentCard className="layer-rsvp__card" labelledBy="layer-rsvp-title" surface="map">
        <p className="parchment__eyebrow">Responde, marinero</p>
        <h2 id="layer-rsvp-title" className="parchment__title layer-rsvp__title" tabIndex={-1}>
          ¿Subes a bordo?
        </h2>

        <form className="rsvp-form" onSubmit={handleSubmit} noValidate>
          <div className="rsvp-field">
            <label className="rsvp-field__label" htmlFor={nameId}>
              Tu nombre
            </label>
            <input
              ref={nameRef}
              id={nameId}
              className="rsvp-input"
              type="text"
              name="name"
              placeholder="Nombre y apellidos"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (nameError) setNameError(null)
              }}
              maxLength={80}
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="next"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? nameErrorId : undefined}
              required
            />
            {nameError ? (
              <p id={nameErrorId} className="rsvp-field__error">
                {nameError}
              </p>
            ) : null}
          </div>

          <div className="rsvp-choice">
            <p id={choiceLabelId} className="rsvp-field__label">
              ¿Vienes a la fiesta?
            </p>
            <div
              className="rsvp-choice__options"
              role="group"
              aria-labelledby={choiceLabelId}
            >
              <button
                type="button"
                className={`rsvp-choice__btn${attending ? ' is-selected' : ''}`}
                aria-pressed={attending}
                onClick={() => setAttending(true)}
              >
                ¡Allí estaré!
              </button>
              <button
                type="button"
                className={`rsvp-choice__btn${attending ? '' : ' is-selected'}`}
                aria-pressed={!attending}
                onClick={() => setAttending(false)}
              >
                No podré zarpar
              </button>
            </div>
          </div>

          {attending ? (
            <div className="rsvp-field">
              <p id={companionsLabelId} className="rsvp-field__label">
                Tripulantes que vienen contigo
              </p>
              <div
                className="rsvp-counter"
                role="group"
                aria-labelledby={companionsLabelId}
              >
                <button
                  type="button"
                  className="rsvp-step"
                  onClick={() => adjustCompanions(-1)}
                  disabled={companions <= 0}
                  aria-label="Quitar un acompañante"
                >
                  <MinusIcon />
                </button>
                <output className="rsvp-count" aria-live="polite">
                  {companionsLabel(companions)}
                </output>
                <button
                  type="button"
                  className="rsvp-step"
                  onClick={() => adjustCompanions(1)}
                  disabled={companions >= MAX_COMPANIONS}
                  aria-label="Añadir un acompañante"
                >
                  <PlusIcon />
                </button>
              </div>

              {companions > 0 ? (
                <div className="rsvp-names">
                  {Array.from({ length: companions }, (_, index) => (
                    <label className="rsvp-names__field" key={index}>
                      <span className="sr-only">Nombre del acompañante {index + 1}</span>
                      <input
                        className="rsvp-input"
                        type="text"
                        placeholder={`Nombre del acompañante ${index + 1}`}
                        value={companionNames[index] ?? ''}
                        onChange={(event) => updateCompanionName(index, event.target.value)}
                        maxLength={60}
                        autoComplete="off"
                      />
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="rsvp-field">
            <label className="rsvp-field__label" htmlFor={notesId}>
              Alergias o recado (opcional)
            </label>
            <textarea
              id={notesId}
              className="rsvp-input rsvp-textarea"
              name="notes"
              rows={2}
              placeholder="Cuéntaselo al capitán"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={300}
            />
          </div>

          {submitError ? (
            <p className="rsvp-error" role="alert">
              {submitError}
            </p>
          ) : null}

          <button type="submit" className="btn-primary rsvp-submit" disabled={submitting}>
            {submitting ? 'Enviando…' : 'Enviar al capitán'}
          </button>
        </form>

        <button type="button" className="link-btn" onClick={onBack}>
          Volver a la carta
        </button>
      </ParchmentCard>
    </div>
  )
}
