import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Wave from '../components/Wave.jsx'
import Landscape from '../components/Landscape.jsx'
import Blocks from '../components/chat/Blocks.jsx'
import { ask, SUGGESTIONS, WELCOME } from '../lib/chat.js'

let nextId = 1

function Avatar() {
  return (
    <span
      className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-magenta-600 sm:flex text-white shadow-md shadow-magenta-600/30"
      aria-hidden="true"
    >
      <Icon name="heart" className="h-5 w-5" />
    </span>
  )
}

function AgentMessage({ blocks, onQuizDone }) {
  return (
    <li className="animate-rise flex gap-3">
      <Avatar />
      <div className="min-w-0 flex-1 rounded-3xl rounded-tl-md bg-sable p-4 sm:p-5">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-magenta-700 sm:sr-only">
          <Icon name="heart" className="h-4 w-4" />
          Cap Aidant
        </p>
        <Blocks blocks={blocks} onQuizDone={onQuizDone} />
      </div>
    </li>
  )
}

function UserMessage({ text }) {
  return (
    <li className="animate-rise flex justify-end">
      <p className="max-w-[85%] rounded-3xl rounded-tr-md bg-magenta-600 px-5 py-3 text-lg text-white">
        <span className="sr-only">Vous : </span>
        {text}
      </p>
    </li>
  )
}

function Typing() {
  return (
    <li className="flex gap-3" aria-label="L’assistant écrit">
      <Avatar />
      <div className="flex items-center gap-1.5 rounded-3xl rounded-tl-md bg-sable px-5 py-4" aria-hidden="true">
        <span className="dot h-2.5 w-2.5 rounded-full bg-magenta-600" />
        <span className="dot h-2.5 w-2.5 rounded-full bg-magenta-600" />
        <span className="dot h-2.5 w-2.5 rounded-full bg-magenta-600" />
      </div>
    </li>
  )
}

export default function Assistant() {
  const [messages, setMessages] = useState([{ id: 0, from: 'agent', blocks: WELCOME }])
  const [suggestions, setSuggestions] = useState(SUGGESTIONS)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (messages.length > 1) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  const send = async (text) => {
    const question = text.trim()
    if (!question || busy) return
    setInput('')
    const history = messages
    setMessages((m) => [...m, { id: nextId++, from: 'user', text: question }])
    setBusy(true)
    const { blocks, followups } = await ask(question, history)
    setMessages((m) => [...m, { id: nextId++, from: 'agent', blocks }])
    if (followups?.length) setSuggestions(followups)
    setBusy(false)
  }

  const onQuizDone = (isAidant) => {
    setSuggestions(
      isAidant
        ? ['Quelles aides existent pour moi ?', 'J’ai besoin de souffler, que faire ?', 'Je me sens épuisé(e)']
        : ['Comment contacter la Maison des aidants ?', 'Quelles aides existent pour moi ?'],
    )
  }

  return (
    <main id="contenu" className="flex flex-1 flex-col">
      {/* Bandeau */}
      <section className="relative isolate overflow-hidden" aria-labelledby="assistant-titre">
        <Landscape className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-magenta-700/90 via-magenta-700/60 to-magenta-700/10" />
        <div className="mx-auto max-w-3xl px-4 pb-12 pt-6 sm:pb-16 sm:pt-10">
          <h1 id="assistant-titre" className="title-caps text-2xl text-white sm:text-4xl">
            L’assistant Cap Aidant
          </h1>
          <p className="mt-1 text-white/90 sm:text-lg">Des réponses simples, avec leurs sources.</p>
        </div>
        <Wave className="absolute inset-x-0 bottom-0 h-8 w-full sm:h-12" />
      </section>

      {/* Fil de discussion */}
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 pt-2">
        <p className="mb-4 flex items-center gap-2 rounded-xl bg-jaune-soft px-3 py-2 text-sm text-jaune-ink">
          <Icon name="info" className="h-4 w-4 shrink-0" />
          Version de démonstration : les réponses sont simulées.
        </p>
        <ol className="space-y-5 pb-6" aria-live="polite" aria-relevant="additions" aria-label="Conversation">
          {messages.map((m) =>
            m.from === 'agent' ? (
              <AgentMessage key={m.id} blocks={m.blocks} onQuizDone={onQuizDone} />
            ) : (
              <UserMessage key={m.id} text={m.text} />
            ),
          )}
          {busy && <Typing />}
        </ol>
        <div ref={endRef} className="h-px scroll-mb-52" />
      </div>

      {/* Suggestions + barre de saisie */}
      <div className="sticky bottom-0 z-20 border-t border-magenta-100 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3">
          <p id="suggestions-label" className="sr-only">
            Questions suggérées
          </p>
          <ul
            aria-labelledby="suggestions-label"
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3"
          >
            {suggestions.map((s) => (
              <li key={s} className="shrink-0">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => send(s)}
                  className="flex min-h-11 items-center gap-1.5 rounded-full border-2 border-magenta-200 bg-magenta-50 px-4 font-bold text-magenta-700 transition hover:border-magenta-600 disabled:opacity-50"
                >
                  <Icon name="sparkle" className="h-4 w-4" />
                  {s}
                </button>
              </li>
            ))}
          </ul>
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
            <textarea
              id="question"
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send(input)
                }
              }}
              placeholder="Écrivez votre question…"
              className="max-h-40 min-h-14 flex-1 resize-none rounded-2xl border-2 border-black/15 bg-white px-4 py-3.5 text-lg placeholder:text-muted focus:border-magenta-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-magenta-600 text-white shadow-md shadow-magenta-600/30 transition hover:bg-magenta-700 disabled:bg-magenta-200 disabled:shadow-none"
            >
              <Icon name="send" className="h-6 w-6" />
              <span className="sr-only">Envoyer</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
