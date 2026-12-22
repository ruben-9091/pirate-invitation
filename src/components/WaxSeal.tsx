import type { CSSProperties } from 'react'
import { SealFace } from './SealFace'
import './WaxSeal.css'

export type EnvelopeState = 'closed' | 'opening' | 'open'

interface Spark {
  tx: string
  ty: string
  size: string
  delay: string
}

const SPARKS: Spark[] = [
  { tx: '-64px', ty: '-40px', size: '5px', delay: '0s' },
  { tx: '-14px', ty: '-74px', size: '7px', delay: '0.04s' },
  { tx: '48px', ty: '-58px', size: '4px', delay: '0.02s' },
  { tx: '76px', ty: '-8px', size: '6px', delay: '0.06s' },
  { tx: '58px', ty: '50px', size: '5px', delay: '0.03s' },
  { tx: '6px', ty: '72px', size: '4px', delay: '0.07s' },
  { tx: '-54px', ty: '54px', size: '6px', delay: '0.05s' },
  { tx: '-76px', ty: '6px', size: '4px', delay: '0.01s' },
]

interface WaxSealProps {
  state: EnvelopeState
  onBreak: () => void
}

/**
 * Sello de cera con la calavera pirata. Al romperse se parte en dos mitades
 * siguiendo una grieta dentada y saltan unas chispas.
 */
export function WaxSeal({ state, onBreak }: WaxSealProps) {
  const broken = state !== 'closed'

  return (
    <button
      type="button"
      className="wax-seal"
      onClick={onBreak}
      disabled={broken}
      aria-label="Romper el sello y abrir la carta"
      aria-hidden={broken || undefined}
      tabIndex={broken ? -1 : 0}
    >
      {SPARKS.map((spark, index) => (
        <span
          key={index}
          className="wax-seal__spark"
          aria-hidden="true"
          style={
            {
              '--tx': spark.tx,
              '--ty': spark.ty,
              '--size': spark.size,
              '--delay': spark.delay,
            } as CSSProperties
          }
        />
      ))}
      <span className="wax-seal__half wax-seal__half--left" aria-hidden="true">
        <SealFace gradientId="wax-gradient-left" />
      </span>
      <span className="wax-seal__half wax-seal__half--right" aria-hidden="true">
        <SealFace gradientId="wax-gradient-right" />
      </span>
    </button>
  )
}
