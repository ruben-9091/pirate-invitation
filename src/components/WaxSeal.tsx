import type { CSSProperties } from 'react'
import { EmblemShape } from './Emblem'
import './WaxSeal.css'

export type EnvelopeState = 'closed' | 'opening' | 'open'

const WAX_BLOB =
  'M92.5 50.0 L92.9 51.9 L93.0 53.8 L92.7 55.6 L92.0 57.4 L91.0 59.1 L89.8 60.7 L88.6 62.2 L87.5 63.6 L86.5 65.1 L85.8 66.7 L85.3 68.4 L84.9 70.1 L84.5 72.0 L84.1 73.8 L83.4 75.6 L82.5 77.2 L81.2 78.6 L79.7 79.7 L78.0 80.6 L76.2 81.2 L74.3 81.7 L72.6 82.2 L70.9 82.8 L69.4 83.6 L68.0 84.6 L66.7 85.8 L65.4 87.2 L64.0 88.5 L62.5 89.8 L60.9 90.7 L59.2 91.4 L57.3 91.7 L55.5 91.6 L53.6 91.2 L51.8 90.6 L50.0 90.0 L48.3 89.6 L46.6 89.3 L44.8 89.2 L43.0 89.4 L41.2 89.7 L39.3 90.1 L37.3 90.3 L35.4 90.2 L33.5 89.8 L31.8 89.1 L30.2 88.0 L28.9 86.6 L27.7 85.0 L26.6 83.4 L25.5 81.9 L24.4 80.5 L23.2 79.3 L21.8 78.2 L20.2 77.3 L18.5 76.4 L16.9 75.4 L15.3 74.3 L14.0 72.9 L13.0 71.3 L12.4 69.6 L12.1 67.7 L12.0 65.7 L12.1 63.8 L12.2 61.9 L12.2 60.1 L12.0 58.4 L11.6 56.8 L10.9 55.1 L10.1 53.5 L9.3 51.8 L8.5 50.0 L8.1 48.2 L8.0 46.3 L8.2 44.5 L8.9 42.7 L9.8 41.1 L10.9 39.5 L12.0 38.0 L13.0 36.5 L13.8 35.0 L14.5 33.4 L14.9 31.7 L15.1 29.9 L15.4 27.9 L15.7 26.0 L16.3 24.1 L17.1 22.4 L18.3 21.0 L19.8 19.8 L21.4 18.8 L23.3 18.1 L25.1 17.6 L26.9 17.0 L28.6 16.3 L30.1 15.5 L31.5 14.5 L32.9 13.3 L34.3 12.0 L35.7 10.7 L37.2 9.5 L38.9 8.6 L40.7 8.0 L42.6 7.9 L44.5 8.1 L46.4 8.6 L48.2 9.3 L50.0 10.0 L51.7 10.6 L53.4 11.0 L55.1 11.1 L56.9 11.1 L58.7 10.9 L60.6 10.6 L62.5 10.5 L64.3 10.6 L66.2 11.0 L67.8 11.8 L69.3 12.9 L70.6 14.3 L71.8 15.8 L72.8 17.4 L73.9 18.9 L75.0 20.2 L76.3 21.3 L77.7 22.3 L79.4 23.1 L81.1 23.9 L82.8 24.8 L84.5 25.9 L85.9 27.2 L87.0 28.7 L87.7 30.4 L88.2 32.2 L88.3 34.1 L88.4 36.0 L88.4 37.9 L88.5 39.7 L88.8 41.4 L89.3 43.1 L90.0 44.7 L90.9 46.4 L91.7 48.2 Z'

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

function SealFace({ gradientId }: { gradientId: string }) {
  return (
    <svg className="seal-face" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={gradientId} cx="36%" cy="28%" r="82%">
          <stop offset="0" stopColor="#c13d36" />
          <stop offset="0.5" stopColor="#982320" />
          <stop offset="1" stopColor="#611211" />
        </radialGradient>
      </defs>
      <path d={WAX_BLOB} fill={`url(#${gradientId})`} />
      <circle cx="50" cy="50" r="37.4" fill="none" stroke="#4d0d0d" strokeOpacity="0.4" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="34.2" fill="none" stroke="#f3e2bd" strokeOpacity="0.34" strokeWidth="1.3" />
      <g className="emblem" transform="translate(50 51) scale(1.3) translate(-24 -25)">
        <EmblemShape />
      </g>
    </svg>
  )
}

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
