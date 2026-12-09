import { Underline } from './Doodle.jsx'

export default function Logo({ light = false }) {
  return (
    <span className="relative inline-block leading-none">
      <span className={`title-caps whitespace-nowrap text-xl tracking-normal sm:text-2xl ${light ? 'text-white' : 'text-magenta-600'}`}>
        Cap Aidant
      </span>
      <Underline className={`absolute -bottom-2 left-0 h-2.5 w-full ${light ? 'text-jaune' : 'text-jaune'}`} />
    </span>
  )
}
