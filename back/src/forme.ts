// Réponse du modèle → blocs du front. Les cartes et les sources sont construites depuis les fiches,
// jamais depuis le texte du modèle. Le message d'urgence est un texte fixe.
import { BlocModele, type BlocFront, type Carte, type Couleur, type ReponseFront, type ReponseModele } from './contrat.ts'
import { ficheExistante, trouverFiche, type Fiche } from './fiches.ts'

// À faire valider par la psychologue : ces numéros ne figurent dans aucune fiche.
export const URGENT = 'En cas d’urgence, appelez le 15 (Samu) ou le 112. Si vous avez des idées noires, appelez le 3114 : c’est gratuit, 24 h/24.'
const DETRESSE = /épuis|epuis|à bout|a bout|craque|n.?en peux plus|idées? noires?|suicid|mourir|en finir|plus la force/i
const ECHEC = 'Je n’ai pas réussi à préparer une réponse. Le mieux est d’en parler à une personne qui connaît bien le sujet.'
const SECOURS = ['mda_var_presentation', 'ma_boussole_aidants'].map(ficheExistante)
const MAX_CARTES = 4
const MAX_SUITES = 3
// Le front n'affiche que 12 blocs (MAX_BLOCS de front/src/lib/sanitize.js) : on en garde 10 pour la réponse,
// et la place du message d'urgence et des sources, sinon ce sont eux qui seraient coupés.
const MAX_BLOCS_REPONSE = 10

// Couleur de la carte selon la première catégorie de la fiche.
const COULEUR: Record<string, Couleur> = {
  repit_et_relayage: 'orange', accueil_temporaire: 'orange',
  soutien_psychologique: 'magenta', groupes_de_parole: 'magenta',
  sante_et_epuisement_de_l_aidant: 'rouge',
  droits_de_l_aidant: 'bleu', conges_et_emploi: 'bleu', aides_financieres: 'bleu', droits_et_aides_personne_aidee: 'bleu',
  formations: 'violet',
  maintien_a_domicile: 'vert', perte_d_autonomie: 'vert', handicap: 'vert', maladie: 'vert',
}

const nettoyer = (s: string) => s.replace(/\*\*|__|^#+\s*|^\s*[-*•]\s+/gm, '').trim()

const carte = (f: Fiche): Carte => ({
  color: COULEUR[f.besoins_couverts[0]] ?? 'magenta',
  title: f.titre,
  text: f.resume_simple,
  link: { label: 'Voir la source', url: f.source.url },
})

const chaines = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])

/**
 * Lit la réponse finale du modèle (texte JSON). Tolérante comme l'était n8n : retire un éventuel bloc de code
 * Markdown, complète les champs manquants et n'écarte que les blocs invalides, pas toute la réponse.
 * Rend null si rien n'est utilisable. Le contenu n'est jamais journalisé.
 */
export function lireReponse(contenu: string | null): ReponseModele | null {
  if (!contenu) return null
  let brut: unknown
  try {
    brut = JSON.parse(contenu.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ''))
  } catch {
    console.warn('[forme] réponse du modèle illisible (JSON invalide)')
    return null
  }
  const o = brut && typeof brut === 'object' ? (brut as Record<string, unknown>) : {}
  const bruts = Array.isArray(o.blocks) ? o.blocks : []
  const blocks = bruts.flatMap((b) => {
    const r = BlocModele.safeParse(b && typeof b === 'object' ? { title: '', text: '', ids: [], ...b } : b)
    return r.success ? [r.data] : []
  })
  if (blocks.length < bruts.length) console.warn(`[forme] ${bruts.length - blocks.length} bloc(s) invalide(s) écarté(s)`)
  if (!blocks.length) return null
  return { blocks, sources: chaines(o.sources), followups: chaines(o.followups) }
}

/** `reponse` : la réponse lue par lireReponse, ou null si le modèle n'a rien donné d'utilisable. */
export function versFront(reponse: ReponseModele | null, question: string): ReponseFront {
  const blocks: BlocFront[] = []
  const sources = new Set<string>()
  const citer = (f: Fiche) => sources.add(f.source.cle)
  let urgent = DETRESSE.test(question)

  for (const b of reponse?.blocks ?? []) {
    const title = nettoyer(b.title)
    const text = nettoyer(b.text)
    switch (b.type) {
      case 'text':
        if (text) blocks.push({ type: 'text', text })
        break
      case 'fiches': {
        const fiches = [...new Set(b.ids)].flatMap((id) => trouverFiche(id) ?? []).slice(0, MAX_CARTES)
        fiches.forEach(citer)
        if (text) blocks.push({ type: 'text', text })
        if (fiches.length) blocks.push({ type: 'cards', items: fiches.map(carte) })
        break
      }
      case 'callout':
        if (title || text) blocks.push({ type: 'callout', tone: 'magenta', title, text })
        break
      case 'quiz':
        if (!blocks.some((x) => x.type === 'quiz')) blocks.push({ type: 'quiz' })
        break
      case 'urgent':
        urgent = true
        break
    }
  }

  blocks.splice(MAX_BLOCS_REPONSE)
  if (!blocks.length) {
    blocks.push({ type: 'text', text: ECHEC }, { type: 'cards', items: SECOURS.map(carte) })
    SECOURS.forEach(citer)
  }
  if (urgent) blocks.unshift({ type: 'urgent', text: URGENT }) // en tête : c'est la première chose à lire
  for (const id of reponse?.sources ?? []) {
    const f = trouverFiche(id)
    if (f) citer(f)
  }
  if (sources.size) blocks.push({ type: 'sources', keys: [...sources] })

  return { blocks, followups: (reponse?.followups ?? []).map(nettoyer).filter(Boolean).slice(0, MAX_SUITES) }
}
