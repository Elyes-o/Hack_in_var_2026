import Icon from '../Icon.jsx'
import Quiz from './Quiz.jsx'
import { TONES } from './colors.js'
import { SOURCES } from '../../data/sources.js'

function SourceLink({ link, className = '' }) {
  const src = SOURCES[link.source]
  const href = link.url ?? src?.url
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4 ${className}`}
    >
      {link.label}
      <Icon name="external" className="h-4 w-4" />
      <span className="sr-only">(nouvelle fenêtre)</span>
    </a>
  )
}

function Text({ text }) {
  return <p className="text-lg leading-relaxed">{text}</p>
}

function Cards({ items }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((c) => {
        const t = TONES[c.color] ?? TONES.magenta
        return (
          <li key={c.title} className={`flex flex-col rounded-2xl border ${t.border} bg-white p-4`}>
            <div className="flex items-center gap-3">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${t.soft} ${t.ink}`}>
                <Icon name={c.icon} className="h-6 w-6" />
              </span>
              <h3 className="font-display text-lg font-bold leading-tight">{c.title}</h3>
            </div>
            <p className="mt-2 flex-1 text-muted">{c.text}</p>
            {c.link && <SourceLink link={c.link} className={`mt-1 ${t.ink}`} />}
          </li>
        )
      })}
    </ul>
  )
}

function Compare({ items }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((c) => {
        const t = TONES[c.color] ?? TONES.magenta
        return (
          <div key={c.title} className={`overflow-hidden rounded-2xl border ${t.border} bg-white`}>
            <div className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 ${t.solid} px-4 py-3 text-white`}>
              <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                <Icon name={c.icon} className="h-5 w-5" />
                {c.title}
              </h3>
              <span className="rounded-full bg-white/20 px-3 py-0.5 text-sm font-bold whitespace-nowrap">{c.tag}</span>
            </div>
            <ul className="space-y-2 p-4">
              {c.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <Icon name="check" className={`mt-1 h-5 w-5 shrink-0 ${t.ink}`} />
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
        <li key={s.title} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-magenta-600 font-display font-extrabold text-white">
            {i + 1}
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
    <div className={`rounded-2xl border-l-8 border-current ${t.soft} ${t.ink} p-4`}>
      <h3 className="flex items-center gap-2 font-display text-lg font-bold">
        <Icon name={tone === 'rouge' ? 'heart' : 'info'} className="h-5 w-5" />
        {title}
      </h3>
      <p className="mt-1 text-ink">{text}</p>
      {link && <SourceLink link={link} />}
    </div>
  )
}

function Urgent({ text }) {
  return (
    <p role="note" className="flex items-start gap-3 rounded-2xl bg-ink p-4 text-white">
      <Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-jaune" />
      <span className="font-bold">{text}</span>
    </p>
  )
}

function Sources({ keys }) {
  const list = keys.map((k) => SOURCES[k]).filter(Boolean)
  if (!list.length) return null
  return (
    <div className="border-t border-black/10 pt-3">
      <p className="text-sm font-bold uppercase tracking-wide text-muted">Sources</p>
      <ul className="mt-1 flex flex-wrap gap-2">
        {list.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-sable px-3 text-sm font-bold text-ink ring-1 ring-black/10 hover:ring-magenta-200"
            >
              <Icon name="book" className="h-4 w-4 text-magenta-600" />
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
