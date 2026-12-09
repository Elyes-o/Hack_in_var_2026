// Mémoire courte des conversations : les derniers échanges de chaque session, en mémoire vive seulement,
// effacés après un temps d'inactivité. Rien n'est écrit sur disque.
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions'

type Session = { messages: ChatCompletionMessageParam[]; maj: number }

export class Memoire {
  // Ordre d'insertion = ordre de dernière mise à jour : les sessions les plus anciennes sont en tête.
  readonly #sessions = new Map<string, Session>()
  readonly #echanges: number
  readonly #dureeMs: number
  readonly #maxSessions: number
  readonly #maintenant: () => number

  constructor({ echanges = 6, dureeMs = 30 * 60_000, maxSessions = 5_000, maintenant = Date.now } = {}) {
    this.#echanges = echanges
    this.#dureeMs = dureeMs
    this.#maxSessions = maxSessions
    this.#maintenant = maintenant
  }

  lire(sessionId: string): ChatCompletionMessageParam[] {
    const s = this.#sessions.get(sessionId)
    return s && this.#maintenant() - s.maj <= this.#dureeMs ? s.messages : []
  }

  ajouter(sessionId: string, question: string, reponse: string): void {
    const echange: ChatCompletionMessageParam[] = [{ role: 'user', content: question }, { role: 'assistant', content: reponse }]
    const messages = [...this.lire(sessionId), ...echange].slice(-2 * this.#echanges)
    this.#sessions.delete(sessionId)
    this.#sessions.set(sessionId, { messages, maj: this.#maintenant() })
    this.#purger()
  }

  get taille(): number {
    return this.#sessions.size
  }

  #purger(): void {
    const limite = this.#maintenant() - this.#dureeMs
    for (const [id, s] of this.#sessions) {
      if (s.maj >= limite && this.#sessions.size <= this.#maxSessions) break
      this.#sessions.delete(id)
    }
  }
}
