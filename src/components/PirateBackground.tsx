import './PirateBackground.css'

const WAVE_CREST_FIRST =
  'M0 100 C120 40 240 40 360 100 S600 160 720 100 S960 40 1080 100 S1320 160 1440 100 V200 H0 Z'
const WAVE_TROUGH_FIRST =
  'M0 100 C120 150 240 150 360 100 S600 50 720 100 S960 150 1080 100 S1320 50 1440 100 V200 H0 Z'

/** Fondo marino: degradado nocturno, resplandor cálido y tres capas de olas en movimiento. */
export function PirateBackground() {
  return (
    <div className="sea" aria-hidden="true">
      <div className="sea__glow" />
      <div className="sea__wave sea__wave--back">
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
          <path d={WAVE_CREST_FIRST} fill="currentColor" />
        </svg>
      </div>
      <div className="sea__wave sea__wave--mid">
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
          <path d={WAVE_TROUGH_FIRST} fill="currentColor" />
        </svg>
      </div>
      <div className="sea__wave sea__wave--front">
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
          <path d={WAVE_CREST_FIRST} fill="currentColor" />
        </svg>
      </div>
    </div>
  )
}
