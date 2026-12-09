// Réponse du modèle → blocs du front. Les cartes et les sources sont construites depuis les fiches,
// jamais depuis le texte du modèle. Le message d'urgence est un texte fixe.
import { ReponseModele, type BlocFront, type Carte, type Couleur, type ReponseFront } from './contrat.ts'
import { ficheExistante, trouverFiche, type Fiche } from './fiches.ts'

// À faire valider par la psychologue : ces numéros ne figurent dans aucune fiche.
export const URGENT = 'En cas d’urgence, appelez le 15 (Samu) ou le 112. Si vous avez des idées noires, appelez le 3114 : c’est gratuit, 24 h/24.'
const DETRESSE = /épuis|epuis|à bout|a bout|craque|n.?en peux plus|idées? noires?|suicid|mourir|en finir|plus la force/i
const ECHEC = 'Je n’ai pas réussi à préparer une réponse. Le mieux est d’en parler à une personne qui connaît bien le sujet.'
const SECOURS = ['mda_var_presentation', 'ma_boussole_aidants'].map(ficheExistante)
const MAX_CARTES = 4
const MAX_SUITES = 3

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

function lire(contenu: string | null): ReponseModele | null {
  try {
    return contenu ? ReponseModele.parse(JSON.parse(contenu)) : null
  } catch {
    return null
  }
}

/** `contenu` : la réponse finale du modèle (texte JSON), ou null s'il n'a pas répondu. */
export function versFront(contenu: string | null, question: string): ReponseFront {
  const reponse = lire(contenu)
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
