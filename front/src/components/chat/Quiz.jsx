import { useEffect, useRef, useState } from 'react'
import { SOURCES } from '../../data/sources.js'

// Questions reprises du brouillon de Orga.md (à faire relire par la psychologue de la MDA).
const QUESTIONS = [
  'Aidez-vous régulièrement un proche (parent, conjoint, enfant, ami) dans sa vie de tous les jours ?',
  'Vous occupez-vous pour lui des courses, des repas, de la toilette, des papiers ou des rendez-vous médicaux ?',
  'Ce proche est-il âgé, malade ou en situation de handicap ?',
  'Vous arrive-t-il de manquer de temps pour vous, ou d’être fatigué(e) par cette aide ?',
]

export default function Quiz({ onDone }) {
  const [answers, setAnswers] = useState([])
  const step = answers.length
  const done = step === QUESTIONS.length
  const yes = answers.filter(Boolean).length
  const resultRef = useRef(null)
  const questionRef = useRef(null)
  const started = useRef(false)

  // Les boutons Oui/Non disparaissent à la fin : on place le focus sur le résultat,
  // puis sur la première question si la personne recommence.
  useEffect(() => {
    if (!started.current) return
    if (done) resultRef.current?.focus()
    else if (step === 0) questionRef.current?.focus()
  }, [done, step])

  const answer = (value) => {
    started.current = true
    const next = [...answers, value]
    setAnswers(next)
    if (next.length === QUESTIONS.length) onDone?.(next.filter(Boolean).length >= 2)
  }

  if (done) {
    const aidant = yes >= 2
    // Le lien suit le texte du résultat : l'auto-évaluation pour un aidant,
    // la Maison départementale des aidants quand le texte renvoie vers elle.
    const link = aidant
      ? { label: 'Faire le point en détail avec « J’aide, je m’évalue »', url: SOURCES.evaluation.url }
      : { label: 'Voir la Maison des aidants', url: SOURCES.mda.url }
    return (
      <div className="animate-rise overflow-hidden rounded-xl bg-white">
        <div className={`px-5 py-4 text-white ${aidant ? 'bg-magenta-600' : 'bg-bleu'}`}>
          <p ref={resultRef} tabIndex={-1} className="font-display text-2xl font-bold focus:outline-none">{aidant ? 'Vous êtes un proche aidant.' : 'Votre résultat'}</p>
        </div>
        <div className="space-y-3 p-5">
          {aidant ? (
            <p className="text-lg">
              Vous êtes ce qu’on appelle un <strong>proche aidant</strong>. Vous n’êtes pas seul(e) : des aides et
              des personnes existent près de chez vous.
            </p>
          ) : (
            <p className="text-lg">
              D’après vos réponses, vous n’êtes peut-être pas concerné(e) aujourd’hui. Si votre situation change,
              ou en cas de doute, la Maison départementale des aidants peut vous renseigner.
            </p>
          )}
          <a
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-12 items-center justify-between gap-3 rounded-xl bg-violet-soft px-4 py-3 font-bold text-violet"
          >
            {link.label}
            <span className="text-sm font-normal">({new URL(link.url).hostname.replace(/^www\./, '')})</span>
            <span className="sr-only">(nouvelle fenêtre)</span>
          </a>
          <button
            type="button"
            onClick={() => setAnswers([])}
            className="min-h-11 font-bold text-magenta-700 underline underline-offset-4"
          >
            Recommencer
          </button>
        </div>
      </div>
    )
  }

  return (
    <fieldset className="rounded-xl bg-white p-5">
      <legend className="sr-only">Suis-je un proche aidant ? Question {step + 1} sur {QUESTIONS.length}</legend>
      <div className="flex items-center gap-2" aria-hidden="true">
        {QUESTIONS.map((_, i) => (
          <span
            key={i}
            className={`h-2 flex-1 rounded-full ${i < step ? 'bg-magenta-600' : i === step ? 'bg-magenta-200' : 'bg-black/10'}`}
          />
        ))}
      </div>
      <p className="mt-3 text-sm font-bold text-muted" aria-hidden="true">
        Question {step + 1} sur {QUESTIONS.length}
      </p>
      <p aria-live="polite" ref={questionRef} tabIndex={-1} className="mt-1 text-lg font-bold focus:outline-none">
        <span key={step} className="animate-rise block">
          <span className="sr-only">Question {step + 1} sur {QUESTIONS.length} : </span>
          {QUESTIONS[step]}
        </span>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => answer(true)}
          className="min-h-14 rounded-xl bg-magenta-600 text-lg font-bold text-white transition hover:bg-magenta-700"
        >
          Oui
        </button>
        <button
          type="button"
          onClick={() => answer(false)}
          className="min-h-14 rounded-xl border-2 border-magenta-600 text-lg font-bold text-magenta-700 transition hover:bg-magenta-50"
        >
          Non
        </button>
      </div>
    </fieldset>
  )
}
