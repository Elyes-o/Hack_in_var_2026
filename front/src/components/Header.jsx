import { Link, NavLink } from 'react-router-dom'
import Logo from './Logo.jsx'
import logoVar from '../assets/logo-departement-var.png'
import { useTextScale } from '../lib/textScale.js'

export default function Header() {
  const t = useTextScale()

  return (
    <header className="ui-fixe sticky top-0 z-30 border-b border-magenta-100 bg-white/95 backdrop-blur">
      <div className="h-1.5 w-full bg-[linear-gradient(90deg,var(--color-magenta-600)_0_40%,var(--color-orange)_40%_52%,var(--color-violet)_52%_64%,var(--color-jaune)_64%_76%,var(--color-bleu)_76%_88%,var(--color-vert)_88%)]" />
      {/* Pleine largeur : logos collés à gauche, boutons à droite, quelle que soit la taille d’écran */}
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5 sm:gap-5">
          <a href="https://var.fr" target="_blank" rel="noreferrer" className="shrink-0 rounded">
            <img src={logoVar} alt="Le Département du Var (nouvelle fenêtre)" className="h-8 w-auto sm:h-11" />
          </a>
          <span className="h-9 w-px bg-black/15" aria-hidden="true" />
          <Link to="/" aria-label="Cap Aidant, retour à l'accueil" className="rounded-lg">
            <Logo />
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <nav aria-label="Navigation principale" className="hidden sm:block">
            <NavLink
              to="/assistant"
              className={({ isActive }) =>
                `rounded-full px-4 py-2 font-bold transition ${
                  isActive ? 'bg-magenta-50 text-magenta-700' : 'text-muted hover:text-magenta-700'
                }`
              }
            >
              L’assistant
            </NavLink>
          </nav>

          <div
            role="group"
            aria-label={`Taille du texte : ${t.percent} %`}
            className="flex items-center rounded-full border border-magenta-200 bg-white"
          >
            <button
              type="button"
              onClick={t.decrease}
              disabled={!t.canDecrease}
              aria-label="Réduire la taille du texte"
              className="flex h-11 w-11 items-center justify-center rounded-full font-display text-sm font-bold text-magenta-700 hover:bg-magenta-50 disabled:opacity-35"
            >
              A−
            </button>
            <span aria-hidden="true" className="h-5 w-px bg-magenta-200" />
            <button
              type="button"
              onClick={t.increase}
              disabled={!t.canIncrease}
              aria-label="Agrandir la taille du texte"
              className="flex h-11 w-11 items-center justify-center rounded-full font-display text-lg font-bold text-magenta-700 hover:bg-magenta-50 disabled:opacity-35"
            >
              A+
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
