import type { ReactNode } from 'react'
import './ParchmentCard.css'

interface ParchmentCardProps {
  children: ReactNode
  className?: string
  labelledBy?: string
}

/** Tarjeta de pergamino con doble marco, el soporte de las capas 3, 4 y 5. */
export function ParchmentCard({ children, className, labelledBy }: ParchmentCardProps) {
  return (
    <section
      className={className ? `parchment ${className}` : 'parchment'}
      aria-labelledby={labelledBy}
    >
      <div className="parchment__inner">{children}</div>
    </section>
  )
}
