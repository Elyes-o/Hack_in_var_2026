import { Tick, Underline } from '../Doodle.jsx'
import Quiz from './Quiz.jsx'
import { TONES } from './colors.js'
import { SOURCES } from '../../data/sources.js'
import { safeUrl } from '../../lib/sanitize.js'

function SourceLink({ link, className = '' }) {
  const src = SOURCES[link.source]
  const href = safeUrl(link.url) ?? src?.url
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-block py-2.5 ${className}`}
    >
      <span className="font-bold underline decoration-2 underline-offset-4">{link.label}</span>{' '}
      <span className="text-sm">({new URL(href).hostname.replace('www.', '')})</span>
      <span className="sr-only">(nouvelle fenêtre)</span>
    </a>
  )
}

function Text({ text }) {
  return <p className="text-lg leading-relaxed">{text}</p>
}

function Cards({ items }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((c) => {
        const t = TONES[c.color] ?? TONES.magenta
        return (
          <li key={c.title} className="flex flex-col rounded-xl bg-white p-4">
            <h3 className={`relative self-start font-display text-xl font-bold leading-tight ${t.ink}`}>
              {c.title}
              <Underline className="absolute -bottom-1.5 left-0 h-2 w-full opacity-60" />
            </h3>
            <p className="mt-3 flex-1 text-muted">{c.text}</p>
            {c.link && <SourceLink link={c.link} className={`mt-1 ${t.ink}`} />}
          </li>
        )
      })}
    </ul>
  )
}

function Compare({ items }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((c) => {
        const t = TONES[c.color] ?? TONES.magenta
        return (
          <div key={c.title} className={`rounded-xl border-t-8 ${t.top} bg-white`}>
            <div className="px-4 pt-3">
              <h3 className={`font-display text-xl font-bold ${t.ink}`}>{c.title}</h3>
              <p className="font-hand text-lg text-ink">{c.tag}</p>
            </div>
            <ul className="space-y-2 p-4">
              {c.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <Tick className={`mt-1 h-5 w-5 shrink-0 ${t.ink}`} />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

function Steps({ items }) {
  return (
    <ol className="space-y-3">
      {items.map((s, i) => (
        <li key={s.title} className="flex gap-3 rounded-xl bg-white p-4">
          <span className="w-8 shrink-0 font-hand text-3xl font-bold leading-none text-magenta-600" aria-hidden="true">
            {i + 1}.
          </span>
          <div>
            <h3 className="font-display text-lg font-bold leading-tight">{s.title}</h3>
            <p className="mt-1 text-muted">{s.text}</p>
            {s.link && <SourceLink link={s.link} className="text-magenta-700" />}
          </div>
        </li>
      ))}
    </ol>
  )
}

function Callout({ tone = 'magenta', title, text, link }) {
  const t = TONES[tone] ?? TONES.magenta
  return (
    <div className={`rounded-xl border-l-4 border-current ${t.soft} ${t.ink} p-4`}>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="mt-1 text-ink">{text}</p>
      {link && <SourceLink link={link} />}
    </div>
  )
}

// Rend les numéros d'urgence cliquables (15, 112, 3114, 114).
const URGENCE = /\b(15|112|3114|114)\b/g

function withTelLinks(text) {
  return text.split(URGENCE).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={`tel:${part}`} className="whitespace-nowrap text-rouge underline decoration-2 underline-offset-4">
        {part}
      </a>
    ) : (
      part
    ),
  )
}

function Urgent({ text }) {
  return (
    <div role="note" className="rounded-xl border-2 border-rouge bg-white p-4 text-ink">
      <p className="font-bold">{withTelLinks(text)}</p>
      <p className="mt-2">
        Vous êtes sourd, malentendant ou ne pouvez pas parler ? Envoyez un SMS au{' '}
        <a href="sms:114" className="font-bold text-rouge underline decoration-2 underline-offset-4">
          114
        </a>{' '}
        (urgences, gratuit, 24 h/24).
      </p>
    </div>
  )
}

function Sources({ keys }) {
  const list = keys.map((k) => SOURCES[k]).filter(Boolean)
  if (!list.length) return null
  return (
    <div className="border-t border-black/10 pt-3">
      <p className="text-sm font-bold text-muted">D’où vient cette réponse :</p>
      <ul className="mt-1 flex flex-wrap gap-x-4">
        {list.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center text-sm font-bold text-magenta-700 underline underline-offset-4"
            >
              {s.name}
              <span className="sr-only">(nouvelle fenêtre)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

const RENDERERS = {
  text: Text,
  cards: Cards,
  compare: Compare,
  steps: Steps,
  callout: Callout,
  urgent: Urgent,
  sources: Sources,
}

export default function Blocks({ blocks, onQuizDone }) {
  return (
    <div className="space-y-3">
      {blocks.map((b, i) => {
        if (b.type === 'quiz') return <Quiz key={i} onDone={onQuizDone} />
        const C = RENDERERS[b.type]
        return C ? <C key={i} {...b} /> : null
      })}
    </div>
  )
}
