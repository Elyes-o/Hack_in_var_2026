import { Underline } from './Doodle.jsx'

// Petit pin parasol posé au bout du soulignement, comme sur l'avatar du chat : un clin d'œil au Var.
function Pin({ className = '' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M17 31 C17 25 18 20 15.5 14" fill="none" stroke="#5b3a24" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M15.5 14 C6 14 3 11 7 8.5 C10 5.5 20 5 25 7.5 C30 10 26 14 15.5 14Z" fill="currentColor" />
      <path d="M8 9 C12 7 19 6.6 24 8.3" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export default function Logo({ light = false }) {
  return (
    <span className="relative inline-flex items-end gap-0.5 leading-none">
      <span className={`title-caps whitespace-nowrap text-lg tracking-normal min-[380px]:text-xl sm:text-2xl ${light ? 'text-white' : 'text-magenta-600'}`}>
        Cap Aidant
      </span>
      <Pin className={`-mb-1 hidden h-6 w-6 shrink-0 min-[380px]:block sm:h-7 sm:w-7 ${light ? 'text-[#9fd39a]' : 'text-[#2f6b2c]'}`} />
      <Underline className="absolute -bottom-2 left-0 h-2.5 w-full text-jaune" />
    </span>
  )
}
