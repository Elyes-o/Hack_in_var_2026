// Lecture à voix haute des réponses de l'assistant.
// 1. Si la réponse a un enregistrement (réponses de démo : public/audio/<id>.mp3), on le joue.
// 2. Sinon (ou si le fichier ne se charge pas), on utilise la voix du navigateur,
//    en choisissant la plus douce disponible sur l'appareil.
import { useEffect, useRef, useState } from 'react'

const canSynth = typeof window !== 'undefined' && 'speechSynthesis' in window
export const canSpeak = canSynth || typeof Audio !== 'undefined'

// Voix françaises préférées, des plus naturelles et chaleureuses aux plus courantes.
const VOIX_PREFEREES = [
  /denise.*natural/i, // Edge / Windows
  /eloise.*natural/i,
  /vivienne.*natural/i,
  /natural/i,
  /amélie|amelie/i, // Apple
  /audrey/i,
  /aurélie|aurelie/i,
  /google.*fran/i, // Chrome
  /julie/i,
  /hortense/i,
]

// Ton posé et rassurant : un peu plus lent, sans aigus.
const VITESSE = 0.88
const HAUTEUR = 0.95

function choisirVoix() {
  const voix = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('fr'))
  if (!voix.length) return null
  for (const motif of VOIX_PREFEREES) {
    const trouvee = voix.find((v) => motif.test(v.name))
    if (trouvee) return trouvee
  }
  return voix.find((v) => v.lang === 'fr-FR') ?? voix[0]
}

export function useSpeech() {
  const [speakingId, setSpeakingId] = useState(null)
  const voixRef = useRef(null)
  const audioRef = useRef(null)

  const arreter = () => {
    audioRef.current?.pause()
    audioRef.current = null
    if (canSynth) window.speechSynthesis.cancel()
  }

  useEffect(() => {
    if (!canSynth) return arreter
    const maj = () => (voixRef.current = choisirVoix())
    maj()
    window.speechSynthesis.addEventListener('voiceschanged', maj)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', maj)
      arreter()
    }
  }, [])

  const fin = (id) => () => setSpeakingId((cur) => (cur === id ? null : cur))

  const synthese = (id, texte) => {
    if (!canSynth || !texte) return setSpeakingId(null)
    const u = new SpeechSynthesisUtterance(texte)
    u.lang = 'fr-FR'
    if (voixRef.current) u.voice = voixRef.current
    u.rate = VITESSE
    u.pitch = HAUTEUR
    u.onend = fin(id)
    u.onerror = fin(id)
    window.speechSynthesis.speak(u)
  }

  // id : identifiant du message ; audio : nom de l'enregistrement (facultatif) ; texte : secours.
  const speak = (id, { audio, texte }) => {
    const dejaEnCours = speakingId === id
    arreter()
    if (dejaEnCours) return setSpeakingId(null)
    setSpeakingId(id)

    if (!audio) return synthese(id, texte)
    const a = new Audio(`${import.meta.env.BASE_URL}audio/${audio}.mp3`)
    audioRef.current = a
    a.onended = fin(id)
    a.onerror = () => audioRef.current === a && synthese(id, texte)
    a.play().catch(() => audioRef.current === a && synthese(id, texte))
  }

  return { speakingId, speak }
}
