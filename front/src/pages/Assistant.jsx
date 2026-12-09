import { useEffect, useRef, useState } from 'react'
import Wave from '../components/Wave.jsx'
import CafeScene from '../components/CafeScene.jsx'
import Blocks from '../components/chat/Blocks.jsx'
import Icon from '../components/Icon.jsx'
import avatarChat from '../assets/avatar-chat.png'
import { ask, LIVE, MAX_QUESTION, SUGGESTIONS, WELCOME, masquerDonneesPerso } from '../lib/chat.js'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import { canSpeak, useSpeech } from '../lib/voice.js'
import { blocksToSpeech } from '../lib/speechText.js'

let nextId = 1

function Avatar() {
  return (
    <img
      src={avatarChat}
      alt=""
      aria-hidden="true"
      className="hidden h-11 w-11 shrink-0 rounded-full bg-white shadow-sm ring-1 ring-magenta-100 sm:block"
    />
  )
}

function AgentMessage({ id, blocks, audio, onQuizDone, speech }) {
  const speaking = speech?.speakingId === id
  return (
    <li className="animate-rise flex scroll-mt-24 gap-3">
      <Avatar />
      <div className="min-w-0 flex-1 rounded-3xl rounded-tl-md bg-sable p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-magenta-700 sm:sr-only">Cap Aidant</p>
          {canSpeak && (
            <button
              type="button"
              onClick={() => speech.speak(id, { audio, texte: blocksToSpeech(blocks) })}
              aria-label={speaking ? 'Arrêter la lecture' : 'Écouter la réponse'}
              title={speaking ? 'Arrêter la lecture' : 'Écouter la réponse'}
              className={`ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition ${
                speaking
                  ? 'border-magenta-600 bg-magenta-600 text-white'
                  : 'border-magenta-200 bg-white text-magenta-700 hover:bg-magenta-50'
              }`}
            >
              <Icon name={speaking ? 'stop' : 'speaker'} className="h-5 w-5" />
            </button>
          )}
        </div>
        <ErrorBoundary>
          <Blocks blocks={blocks} onQuizDone={onQuizDone} />
        </ErrorBoundary>
      </div>
    </li>
  )
}

function UserMessage({ text, masque }) {
  return (
    <li className="animate-rise flex flex-col items-end gap-1">
      <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl rounded-tr-md bg-magenta-600 px-5 py-3 text-lg text-white">
        <span className="sr-only">Vous : </span>
        {text}
      </p>
      {masque && (
        <p className="max-w-[85%] text-right text-sm text-muted">
          Pour protéger votre vie privée, vos coordonnées ont été masquées : l’assistant n’en a pas besoin.
        </p>
      )}
    </li>
  )
}

function Typing() {
  return (
    <li className="flex gap-3">
      <Avatar />
      <span className="sr-only">L’assistant prépare sa réponse…</span>
      <div className="flex items-center gap-1.5 rounded-3xl rounded-tl-md bg-sable px-5 py-4" aria-hidden="true">
        <span className="dot h-2.5 w-2.5 rounded-full bg-magenta-600" />
        <span className="dot h-2.5 w-2.5 rounded-full bg-magenta-600" />
        <span className="dot h-2.5 w-2.5 rounded-full bg-magenta-600" />
      </div>
    </li>
  )
}

export default function Assistant() {
  const [messages, setMessages] = useState([{ id: 0, from: 'agent', blocks: WELCOME, audio: 'bienvenue' }])
  const [suggestions, setSuggestions] = useState(SUGGESTIONS)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const speech = useSpeech()

  useEffect(() => {
    if (messages.length < 2) return
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    const dernier = messages[messages.length - 1]
    if (dernier.from === 'agent' && !busy) {
      // Nouvelle réponse : on montre son début, pour ne pas avoir à remonter pour la lire.
      listRef.current?.lastElementChild?.scrollIntoView({ behavior, block: 'start' })
    } else {
      endRef.current?.scrollIntoView({ behavior, block: 'end' })
    }
  }, [messages, busy])

  const send = async (text) => {
    const saisie = text.trim().slice(0, MAX_QUESTION)
    if (!saisie || busy) return
    const { texte: question, masque } = masquerDonneesPerso(saisie)
    setInput('')
    setMessages((m) => [...m, { id: nextId++, from: 'user', text: question, masque }])
    setBusy(true)
    const { blocks, followups, audio } = await ask(question)
    setMessages((m) => [...m, { id: nextId++, from: 'agent', blocks, audio }])
    if (followups?.length) setSuggestions(followups)
    setBusy(false)
  }

  const onQuizDone = (isAidant) => {
    setSuggestions(
      isAidant
        ? ['Quelles aides existent pour moi ?', 'J’ai besoin de souffler, que faire ?', 'Je me sens épuisé(e)']
        : ['Comment contacter la Maison des aidants ?', 'Quelles aides existent pour moi ?'],
    )
  }

  return (
    <main id="contenu" className="flex flex-1 flex-col">
      {/* Bandeau */}
      <section className="relative isolate overflow-hidden" aria-labelledby="assistant-titre">
        <CafeScene className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-magenta-700/90 via-magenta-700/80 to-magenta-700/60 sm:via-magenta-700/60 sm:to-magenta-700/10" />
        <div className="mx-auto max-w-3xl px-4 pb-12 pt-6 sm:pb-16 sm:pt-10">
          <h1 id="assistant-titre" className="title-caps text-2xl text-white sm:text-4xl">
            L’assistant Cap Aidant
          </h1>
          <p className="mt-1 font-hand text-xl text-white">Des réponses simples, et d’où elles viennent.</p>
        </div>
        <Wave className="absolute inset-x-0 bottom-0 h-8 w-full sm:h-12" />
      </section>

      {/* Fil de discussion */}
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 pt-2">
        <p className="mb-4 text-sm text-muted">
          {LIVE
            ? 'Les réponses sont rédigées par une IA à partir de sources officielles. Vérifiez-les auprès de la Maison des aidants avant toute démarche.'
            : 'Version de démonstration : les réponses sont préparées à l’avance.'}
        </p>
        <ol ref={listRef} className="space-y-5 pb-6" aria-live="polite" aria-relevant="additions" aria-label="Conversation">
          {messages.map((m) =>
            m.from === 'agent' ? (
              <AgentMessage key={m.id} id={m.id} blocks={m.blocks} audio={m.audio} onQuizDone={onQuizDone} speech={speech} />
            ) : (
              <UserMessage key={m.id} text={m.text} masque={m.masque} />
            ),
          )}
          {busy && <Typing />}
        </ol>

        {/* Questions suggérées : sous la dernière réponse, elles défilent avec la conversation
            au lieu d'occuper le bas de l'écran (important sur téléphone). */}
        {!busy && suggestions.length > 0 && (
          <div className="pb-6 sm:pl-14">
            <p id="suggestions-label" className="mb-2 text-sm font-bold text-muted">
              Vous pouvez aussi demander :
            </p>
            <ul aria-labelledby="suggestions-label" className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <li key={s} className="max-w-full">
                  <button
                    type="button"
                    onClick={() => {
                      send(s)
                      // Pas de focus sur le champ avec un écran tactile : ça ouvrirait le clavier.
                      if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus()
                    }}
                    className="min-h-11 max-w-full rounded-full border-2 border-magenta-600 bg-white px-4 py-2 text-left font-bold leading-snug text-magenta-700 transition hover:bg-magenta-50"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div ref={endRef} className="h-px scroll-mb-28" />
      </div>

      {/* Barre de saisie */}
      <div className="sticky bottom-0 z-20 border-t border-magenta-100 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
              inputRef.current?.focus()
            }}
            className="flex items-end gap-2"
          >
            <label htmlFor="question" className="sr-only">
              Votre question
            </label>
            <p id="question-aide" className="sr-only">
              Touche Entrée pour envoyer, Majuscule + Entrée pour aller à la ligne.
            </p>
            <textarea
              id="question"
              ref={inputRef}
              rows={1}
              aria-describedby="question-aide"
              maxLength={MAX_QUESTION}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send(input)
                }
              }}
              placeholder="Écrivez votre question…"
              className="max-h-40 min-h-14 min-w-0 flex-1 resize-none rounded-2xl border-2 border-black/15 bg-white px-4 py-3.5 text-lg placeholder:text-muted focus:border-magenta-600"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="flex h-14 min-w-14 shrink-0 items-center justify-center rounded-2xl bg-magenta-600 px-3 text-lg font-bold text-white transition hover:bg-magenta-700 disabled:bg-magenta-200 sm:px-5"
            >
              <span aria-hidden="true" className="text-2xl sm:hidden">➤</span>
              <span className="sr-only sm:not-sr-only">Envoyer</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
