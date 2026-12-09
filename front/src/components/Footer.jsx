import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="bg-magenta-900 text-magenta-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Logo light />
        <p className="text-sm">
          Prototype réalisé au Hack’in Var 2026 pour la Maison départementale des aidants.
          <br />
          Site non officiel : les informations renvoient vers leurs sources.
        </p>
      </div>
    </footer>
  )
}
