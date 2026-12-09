// Serveur HTTP : POST /api/chat pour le front, GET /sante pour la supervision.
// Il ne journalise jamais le contenu des messages.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { Assistant } from './assistant.ts'
import { RequeteChat } from './contrat.ts'

const TAILLE_MAX = 16 * 1024
const DELAI_MS = 40_000 // le front abandonne au bout de 45 s
const FENETRE_MS = 60_000

export type OptionsServeur = {
  assistant: Assistant
  /** Origines autorisées à appeler l'API depuis un navigateur ; '*' pour toutes. */
  origines: string[]
  requetesParMinute: number
  /** Derrière un proxy (Caddy, Traefik…), l'adresse du client est dans X-Forwarded-For. */
  confianceProxy: boolean
}

class ErreurHttp extends Error {
  readonly statut: number
  constructor(statut: number, message: string) {
    super(message)
    this.statut = statut
  }
}

export function creerServeur(o: OptionsServeur): Server {
  const autoriser = limiteur(o.requetesParMinute)

  return createServer(async (req, res) => {
    try {
      entetes(req, res, o.origines)
      const chemin = new URL(req.url ?? '/', 'http://x').pathname
      if (req.method === 'OPTIONS') return envoyer(res, 204)
      if (req.method === 'GET' && chemin === '/sante') return envoyer(res, 200, { ok: true })
      if (chemin !== '/api/chat') throw new ErreurHttp(404, 'introuvable')
      if (req.method !== 'POST') throw new ErreurHttp(405, 'méthode non autorisée')
      // Un autre site peut faire envoyer un POST par le navigateur de ses visiteurs : CORS cache la réponse
      // mais n'empêche pas le traitement. On refuse donc les origines inconnues, et tout ce qui n'est pas
      // du JSON (un POST JSON venant d'un autre site exige l'accord préalable du navigateur, refusé par CORS).
      const origine = req.headers.origin
      if (origine && !o.origines.includes('*') && !o.origines.includes(origine)) throw new ErreurHttp(403, 'origine non autorisée')
      if (!/^application\/json\b/i.test(req.headers['content-type'] ?? '')) throw new ErreurHttp(415, 'JSON attendu')
      if (!autoriser(adresse(req, o.confianceProxy))) throw new ErreurHttp(429, 'trop de requêtes, réessayez dans une minute')

      const requete = RequeteChat.safeParse(await lireJson(req))
      if (!requete.success) throw new ErreurHttp(400, 'requête invalide')

      const abandon = new AbortController() // la personne a fermé la page : inutile de continuer
      res.on('close', () => abandon.abort())
      envoyer(res, 200, await o.assistant(requete.data, AbortSignal.any([abandon.signal, AbortSignal.timeout(DELAI_MS)])))
    } catch (e) {
      if (e instanceof ErreurHttp) return envoyer(res, e.statut, { erreur: e.message })
      console.error(`[serveur] ${(e as Error).message}`)
      envoyer(res, 500, { erreur: 'erreur interne' })
    }
  })
}

function entetes(req: IncomingMessage, res: ServerResponse, origines: string[]): void {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store')
  const origine = req.headers.origin
  if (origines.includes('*')) res.setHeader('Access-Control-Allow-Origin', '*')
  else if (origine && origines.includes(origine)) {
    res.setHeader('Access-Control-Allow-Origin', origine)
    res.setHeader('Vary', 'Origin')
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    res.setHeader('Access-Control-Max-Age', '600')
  }
}

function envoyer(res: ServerResponse, statut: number, corps?: unknown): void {
  if (res.headersSent) return
  if (corps === undefined) return void res.writeHead(statut).end()
  res.writeHead(statut, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(corps))
}

async function lireJson(req: IncomingMessage): Promise<unknown> {
  const morceaux: Buffer[] = []
  let taille = 0
  for await (const morceau of req as AsyncIterable<Buffer>) {
    taille += morceau.length
    if (taille > TAILLE_MAX) throw new ErreurHttp(413, 'message trop long')
    morceaux.push(morceau)
  }
  try {
    return JSON.parse(Buffer.concat(morceaux).toString('utf8'))
  } catch {
    throw new ErreurHttp(400, 'JSON invalide')
  }
}

function adresse(req: IncomingMessage, confianceProxy: boolean): string {
  const transmise = confianceProxy ? String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() : ''
  return transmise || req.socket.remoteAddress || 'inconnue'
}

/** Au plus `parMinute` requêtes par adresse et par fenêtre d'une minute. */
function limiteur(parMinute: number, maintenant = Date.now): (adresse: string) => boolean {
  const fenetres = new Map<string, { debut: number; n: number }>() // les plus anciennes en tête
  return (cle) => {
    const t = maintenant()
    for (const [k, f] of fenetres) {
      if (t - f.debut < FENETRE_MS) break
      fenetres.delete(k)
    }
    const f = fenetres.get(cle)
    if (f) return ++f.n <= parMinute
    fenetres.set(cle, { debut: t, n: 1 })
    return true
  }
}
