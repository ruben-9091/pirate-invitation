import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function IconBase({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function CalendarIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.4" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </IconBase>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.4V12l3.1 1.9" />
    </IconBase>
  )
}

export function PinIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 21.2s6.6-5.8 6.6-11.2a6.6 6.6 0 1 0-13.2 0c0 5.4 6.6 11.2 6.6 11.2Z" />
      <circle cx="12" cy="9.9" r="2.3" />
    </IconBase>
  )
}

export function AnchorIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="5.2" r="2.1" />
      <path d="M12 7.3V21M8.2 11.2h7.6M4.6 14.4c0 3.8 3.1 6.2 7.4 6.4 4.3-.2 7.4-2.6 7.4-6.4" />
    </IconBase>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <IconBase strokeWidth={2.6} {...props}>
      <path d="M5 12.6l4.6 4.6L19 7.4" />
    </IconBase>
  )
}

export function RefreshIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.6v4.6h-4.6" />
    </IconBase>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4v11M7.6 10.8 12 15.2l4.4-4.4M4.8 19.5h14.4" />
    </IconBase>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4.5 7h15M9.6 7V4.8h4.8V7M6.6 7l.9 12.2h9l.9-12.2M10.2 10.6v5.6M13.8 10.6v5.6" />
    </IconBase>
  )
}

export function SearchIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="M15.4 15.4 20 20" />
    </IconBase>
  )
}

export function MinusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5.5 12h13" />
    </IconBase>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5.5v13M5.5 12h13" />
    </IconBase>
  )
}
