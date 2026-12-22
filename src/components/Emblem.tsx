import './Emblem.css'

const SKULL_PATH =
  'M24 12.6 C17.8 12.6 13.6 16.8 13.6 22.4 C13.6 25.6 15 28.2 17.4 29.8 C17.8 30.6 17.9 31.6 17.9 32.6 L17.9 35.2 C17.9 37.4 19.5 39 21.7 39 L26.3 39 C28.5 39 30.1 37.4 30.1 35.2 L30.1 32.6 C30.1 31.6 30.2 30.6 30.6 29.8 C33 28.2 34.4 25.6 34.4 22.4 C34.4 16.8 30.2 12.6 24 12.6 Z'

/** Calavera con huesos cruzados. Pensado para ir dentro de un `<svg>` (48 x 50). */
export function EmblemShape() {
  return (
    <>
      <g className="emblem__bones">
        <path d="M8.5 9.5 L39.5 40.5" fill="none" />
        <path d="M39.5 9.5 L8.5 40.5" fill="none" />
        <circle cx="8.5" cy="9.5" r="2.5" />
        <circle cx="39.5" cy="9.5" r="2.5" />
        <circle cx="8.5" cy="40.5" r="2.5" />
        <circle cx="39.5" cy="40.5" r="2.5" />
      </g>
      <g transform="translate(24 25.5) scale(0.9) translate(-24 -25.5)">
        <path className="emblem__skull" d={SKULL_PATH} />
        <g className="emblem__holes">
          <circle cx="19.4" cy="23.5" r="3" />
          <circle cx="28.6" cy="23.5" r="3" />
          <path d="M24 26.9 L26.4 30.5 H21.6 Z" />
          <rect x="21.6" y="34.4" width="1.05" height="4.6" rx="0.5" />
          <rect x="23.5" y="34.4" width="1.05" height="4.6" rx="0.5" />
          <rect x="25.4" y="34.4" width="1.05" height="4.6" rx="0.5" />
        </g>
      </g>
    </>
  )
}

interface EmblemProps {
  className?: string
}

/** Emblema pirata independiente. */
export function Emblem({ className }: EmblemProps) {
  return (
    <svg
      className={className ? `emblem ${className}` : 'emblem'}
      viewBox="0 0 48 50"
      role="img"
      aria-label="Calavera con huesos cruzados"
    >
      <EmblemShape />
    </svg>
  )
}
