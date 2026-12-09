// Transforme une réponse de l'assistant (ses blocs) en texte à lire à voix haute.
// Sert à la fois à la lecture dans le navigateur et au script qui génère les fichiers audio
// de la démo (scripts/generer-audio.mjs) : l'audio correspond toujours au texte affiché.

const phrase = (t) => {
  const s = String(t ?? '').trim()
  if (!s) return ''
  return /[.!?:…]$/.test(s) ? s : `${s}.`
}

export function blocksToSpeech(blocks = []) {
  const parts = []
  for (const b of blocks) {
    switch (b.type) {
      case 'text':
        parts.push(phrase(b.text))
        break
      case 'callout':
        parts.push(phrase(b.title), phrase(b.text))
        break
      case 'urgent':
        parts.push(
          phrase(b.text),
          'Si vous êtes sourd, malentendant, ou si vous ne pouvez pas parler, envoyez un SMS au 114.',
        )
        break
      case 'cards':
        for (const c of b.items ?? []) parts.push(phrase(c.title), phrase(c.text))
        break
      case 'compare':
        for (const c of b.items ?? []) {
          parts.push(phrase(c.title), phrase(c.tag))
          for (const p of c.points ?? []) parts.push(phrase(p))
        }
        break
      case 'steps':
        ;(b.items ?? []).forEach((s, i) => parts.push(phrase(`Étape ${i + 1} : ${s.title}`), phrase(s.text)))
        break
      // 'sources' et 'quiz' ne se lisent pas : les liens et les boutons restent à l'écran.
      default:
        break
    }
  }
  return oral(parts.filter(Boolean).join(' '))
}

// Adapte l'écrit pour qu'il sonne naturel à l'oral.
function oral(texte) {
  return texte
    .replace(/\((e|s|es|x)\)/g, '') // seul(e) → seul
    .replace(/24\s*h\s*\/\s*24/g, '24 heures sur 24')
    .replace(/\b3114\b/g, '31 14')
    .replace(/\s{2,}/g, ' ')
    .trim()
}
