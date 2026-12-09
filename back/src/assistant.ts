// Une question du front → une réponse affichable : mémoire de la session, agent, mise en forme.
import { lancerAgent, type Modele } from './agent.ts'
import type { ReponseFront, RequeteChat } from './contrat.ts'
import { outilChercherFiches } from './fiches.ts'
import { lireReponse, versFront } from './forme.ts'
import { Memoire } from './memoire.ts'
import { PROMPT_SYSTEME } from './prompt.ts'

export type Assistant = (requete: RequeteChat, signal: AbortSignal) => Promise<ReponseFront>

export function creerAssistant({ modele, memoire = new Memoire() }: { modele: Modele; memoire?: Memoire }): Assistant {
  return async ({ message, sessionId }, signal) => {
    const contenu = await lancerAgent({
      modele,
      outils: [outilChercherFiches],
      messages: [{ role: 'system', content: PROMPT_SYSTEME }, ...memoire.lire(sessionId), { role: 'user', content: message }],
      signal,
    }).catch((e: Error) => {
      // Le message de la personne n'est jamais journalisé.
      console.error(`[assistant] le modèle n'a pas répondu : ${e.message}`)
      return null
    })
    const reponse = lireReponse(contenu)
    // Seule une réponse lisible, donc affichée, entre dans la mémoire : sous sa forme relue, pas brute.
    if (reponse) memoire.ajouter(sessionId, message, JSON.stringify(reponse))
    return versFront(reponse, message)
  }
}
