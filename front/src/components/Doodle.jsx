// Traits « feutre », dessinés à main levée comme les maquettes de l'équipe.
const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function Underline({ className = '' }) {
  return (
    <svg viewBox="0 0 300 24" preserveAspectRatio="none" className={className} {...common} strokeWidth="7">
      <path d="M4 15 C60 8 120 6 180 9 C220 11 260 12 296 7" />
      <path d="M30 20 C100 14 170 14 250 16" strokeWidth="4" opacity="0.7" />
    </svg>
  )
}

export function Circle({ className = '' }) {
  return (
    <svg viewBox="0 0 200 90" preserveAspectRatio="none" className={className} {...common} strokeWidth="3.5">
      <path d="M118 8 C70 2 14 14 8 44 C3 72 60 86 110 84 C160 82 196 66 192 40 C188 14 140 4 96 10 C80 12 66 16 58 20" />
    </svg>
  )
}

export function Arrow({ className = '' }) {
  return (
    <svg viewBox="0 0 120 80" className={className} {...common} strokeWidth="3.5">
      <path d="M112 62 C84 68 44 62 20 30" />
      <path d="M14 46 L19 28 L36 32" />
    </svg>
  )
}

export function Tick({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...common} strokeWidth="3">
      <path d="M4 13 C6 15 8 17 9.5 19 C12 13 16 8 21 4" />
    </svg>
  )
}
