import GradientWaves from './GradientWaves'
import './OceanBackground.css'

/**
 * Fondo de océano azul agua para toda la invitación (sobre, carta, detalles,
 * formulario y confirmación). Si el navegador no soporta WebGL2, GradientWaves
 * no pinta nada y queda el degradado teal de respaldo.
 */

function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
}

const IS_MOBILE = isMobileViewport()

export function OceanBackground() {
  return (
    <div className="ocean" aria-hidden="true">
      <div className="ocean__waves">
        <GradientWaves
          horizonColor="#2B8FA3"
          waveColor="#58C9C8"
          crestColor="#DDF7F4"
          backgroundColor="transparent"
          speed={0.35}
          amplitude={2.2}
          relief={1}
          lightAngle={120}
          sheen={0.35}
          grain={0.15}
          quality={IS_MOBILE ? 'low' : 'medium'}
          dpr={IS_MOBILE ? 1.5 : 2}
          parallaxStrength={0.4}
          mouseStrength={0.5}
          mouseInteraction={!IS_MOBILE}
          swellOnClick={false}
        />
      </div>
      <div className="ocean__veil" />
    </div>
  )
}
