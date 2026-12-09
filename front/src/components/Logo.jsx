export default function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect width="40" height="40" rx="12" fill={light ? '#ffffff' : '#b0076c'} />
        <path
          d="M20 30s-9-5.6-9-11.8A5 5 0 0 1 20 15.4a5 5 0 0 1 9 2.8C29 24.4 20 30 20 30z"
          fill={light ? '#b0076c' : '#ffffff'}
        />
        <circle cx="30.5" cy="9.5" r="4" fill="#f4b400" />
      </svg>
      <span className={`font-display text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
        Cap<span className={light ? 'text-white' : 'text-magenta-600'}>Aidant</span>
      </span>
    </span>
  )
}
