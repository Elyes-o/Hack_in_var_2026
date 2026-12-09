import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="bg-magenta-900 text-magenta-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Logo light />
        <p className="text-sm">
          Prototype réalisé au Hack’in Var 2026 pour la Maison départementale des aidants.
          <br />
          Chaque information renvoie vers sa source.
        </p>
      </div>
    </footer>
  )
}
