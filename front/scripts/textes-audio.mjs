// Affiche en JSON le texte à lire pour chaque réponse de démo : [{ id, texte }].
// Utilisé par scripts/generer-audio.sh.
import { DEMO_ANSWERS } from '../src/lib/chat.js'
import { blocksToSpeech } from '../src/lib/speechText.js'

console.log(JSON.stringify(DEMO_ANSWERS.map((a) => ({ id: a.id, texte: blocksToSpeech(a.blocks) })), null, 2))
