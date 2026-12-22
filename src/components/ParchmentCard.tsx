import type { ReactNode } from 'react'
import './ParchmentCard.css'

interface ParchmentCardProps {
  children: ReactNode
  className?: string
  labelledBy?: string
  /** `map` pinta el mapa del tesoro como fondo de la tarjeta; `parchment` es el pergamino liso. */
  surface?: 'parchment' | 'map'
}

/** Tarjeta de pergamino con doble marco, el soporte de las capas 3, 4 y 5. */
export function ParchmentCard({ children, className, labelledBy, surface = 'parchment' }: ParchmentCardProps) {
  return (
    <section
      className={['parchment', surface === 'map' ? 'parchment--map' : '', className]
        .filter(Boolean)
        .join(' ')}
      aria-labelledby={labelledBy}
    >
      <div className="parchment__inner">{children}</div>
    </section>
  )
}
