// Les fiches vérifiées (data/base-connaissances/fiches.json) et l'outil chercher_fiches qui les sert au modèle.
import { z } from 'zod'
import brutes from '../../data/base-connaissances/fiches.json' with { type: 'json' }
import { outil } from './agent.ts'
import { enumDesCles } from './contrat.ts'

// L'ordre des valeurs est aussi l'ordre de préférence : du plus proche au plus lointain, du plus sûr au moins sûr.
const Niveau = z.enum(['local', 'departemental', 'regional', 'national', 'non_determine'])
const Confiance = z.enum(['eleve', 'moyen', 'faible'])
const Statut = z.enum(['confirme', 'a_confirmer', 'non_indique'])

// Seuls les champs dont le back se sert ; generer_fiches.py contrôle le reste.
const Fiche = z.object({
  id: z.string(),
  titre: z.string(),
  resume_simple: z.string(),
  besoins_couverts: z.array(z.string()).min(1),
  conditions: z.array(z.string()),
  demarches: z.array(z.string()),
  cout: z.object({ valeur: z.string().nullable(), statut: Statut }),
  prise_en_charge: z.object({ description: z.string().nullable(), statut: Statut }),
  zone_geographique: z.object({ niveau: Niveau, territoire: z.array(z.string()) }),
  orientation: z.object({ vers_qui: z.array(z.string()), message_suggere: z.string() }),
  limites_et_vigilances: z.array(z.string()),
  source: z.object({ cle: z.string(), nom: z.string(), url: z.url() }),
  niveau_confiance: Confiance,
})
export type Fiche = z.infer<typeof Fiche>

export const FICHES = z.array(Fiche).parse(brutes)
const parId = new Map(FICHES.map((f) => [f.id, f]))

export const trouverFiche = (id: string) => parId.get(id)

/** Pour les fiches que le code cite par leur id : une fiche absente arrête le démarrage. */
export function ficheExistante(id: string): Fiche {
  const f = parId.get(id)
  if (!f) throw new Error(`Fiche introuvable dans fiches.json : ${id}`)
  return f
}

// ---------------------------------------------------------------- outil chercher_fiches

// Vocabulaire simple proposé au modèle → catégories de la base. L'enum et la description de l'outil en sont tirés.
type Besoin = { aide?: string; categories: string[] }
export const BESOINS = {
  repit: { aide: 'souffler, relais', categories: ['repit_et_relayage', 'accueil_temporaire'] },
  parler: { aide: 'soutien, groupe de parole', categories: ['soutien_psychologique', 'groupes_de_parole'] },
  epuisement: { categories: ['sante_et_epuisement_de_l_aidant', 'soutien_psychologique'] },
  droits: {
    aide: "reconnaissance, droits de l'aidant ou du proche",
    categories: ['droits_de_l_aidant', 'reconnaissance_du_role_d_aidant', 'droits_et_aides_personne_aidee'],
  },
  travail: { aide: 'congé, emploi', categories: ['conges_et_emploi'] },
  argent: { aide: 'aides financières', categories: ['aides_financieres'] },
  formation: { categories: ['formations'] },
  domicile: { aide: "rester chez soi, perte d'autonomie", categories: ['maintien_a_domicile', 'perte_d_autonomie'] },
  handicap: { categories: ['handicap'] },
  maladie: { categories: ['maladie'] },
  demarches: { categories: ['demarches_administratives'] },
  interlocuteur: {
    aide: "à qui s'adresser",
    categories: ['organismes_et_interlocuteurs', 'ressources_locales', 'ressources_nationales'],
  },
} satisfies Record<string, Besoin>

const RequeteFiches = z.object({
  besoins: z.array(enumDesCles(BESOINS)).describe('Tous les besoins utiles, en une seule fois'),
  commune: z.string().nullish().describe("Commune de la personne ou du proche, si elle l'a donnée"),
})
type RequeteFiches = z.infer<typeof RequeteFiches>

const MAX_FICHES = 5

// Commune : comparaison sans accents ni tirets, « St » vaut « Saint ».
const normaliser = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[-'’]/g, ' ').replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte').replace(/\s+/g, ' ').trim()

// Ce qui peut prolonger un nom de commune : « La Seyne » couvre « La Seyne-sur-Mer », pas « La Seynette ».
const SUITE = /^(?:(?:sur|la|le|les|de|du|des|en|et)\b|\()/

function couvre(commune: string, lieu: string): boolean {
  const l = normaliser(lieu)
  if (!commune || !l) return false
  if (l === commune) return true
  if (l.startsWith(commune + ' ')) return SUITE.test(l.slice(commune.length + 1))
  return commune.startsWith(l + ' ') && SUITE.test(commune.slice(l.length + 1))
}

// Une permanence par ligne, « Ville : jours — adresse » : on ne garde que celle de la commune.
const PERMANENCE = /^[^:]{2,40} : .*du mois/

export function chercherFiches({ besoins, commune: communeDonnee }: RequeteFiches) {
  const voulues = new Set(besoins.flatMap((b) => BESOINS[b].categories))
  const commune = normaliser(communeDonnee ?? '')
  const ici = (lieu: string) => couvre(commune, lieu)

  let localesAilleurs = 0
  const retenues: { f: Fiche; score: number }[] = []
  for (const f of FICHES) {
    const score = voulues.size ? f.besoins_couverts.filter((c) => voulues.has(c)).length : 1
    if (!score) continue
    const { niveau, territoire } = f.zone_geographique
    if (niveau === 'local' && !territoire.some(ici)) {
      localesAilleurs++
      continue
    }
    retenues.push({ f, score })
  }
  // Une fiche de confiance faible (annuaire commercial) passe toujours après les autres.
  const faible = (f: Fiche) => Number(f.niveau_confiance === 'faible')
  retenues.sort((a, b) => faible(a.f) - faible(b.f)
    || b.score - a.score
    || Niveau.options.indexOf(a.f.zone_geographique.niveau) - Niveau.options.indexOf(b.f.zone_geographique.niveau)
    || Confiance.options.indexOf(a.f.niveau_confiance) - Confiance.options.indexOf(b.f.niveau_confiance))

  const remarques = ['N’utilise que les informations de ces fiches. Un élément « a_confirmer » se présente comme à confirmer.']
  if (!commune && localesAilleurs) remarques.push('Des ressources locales existent (CLIC, permanences, café des aidants, aide à domicile) : demande la commune si la personne cherche une aide près de chez elle.')
  if (commune && !retenues.some(({ f }) => f.zone_geographique.niveau === 'local')) remarques.push('Aucune ressource locale vérifiée pour cette commune : oriente vers la Maison départementale des aidants.')
  if (!retenues.length) remarques.push('Aucune fiche ne correspond : dis que tu n’as pas d’information vérifiée et oriente vers la Maison départementale des aidants.')

  return {
    commune: communeDonnee || null,
    remarques,
    fiches: retenues.slice(0, MAX_FICHES).map(({ f }) => pourLeModele(f, ici)),
  }
}

// Ce que le modèle voit d'une fiche : l'essentiel, sans les champs de traçabilité.
function pourLeModele(f: Fiche, ici: (lieu: string) => boolean) {
  const { niveau, territoire } = f.zone_geographique
  return {
    id: f.id,
    titre: f.titre,
    resume: f.resume_simple,
    conditions: f.conditions,
    demarches: f.demarches.filter((d) => !PERMANENCE.test(d) || ici(d.split(' : ')[0])).slice(0, 6),
    contacts: f.orientation.vers_qui,
    message_suggere: f.orientation.message_suggere,
    limites: f.limites_et_vigilances.slice(0, 3),
    zone: niveau + (territoire.length ? ' : ' + territoire.slice(0, 6).join(', ') + (territoire.length > 6 ? '…' : '') : ''),
    source: `${f.source.nom} — ${f.source.url}`,
    confiance: f.niveau_confiance,
    ...(f.cout.statut !== 'non_indique' && { cout: f.cout }),
    ...(f.prise_en_charge.statut !== 'non_indique' && { prise_en_charge: f.prise_en_charge }),
  }
}

const listeBesoins = Object.entries<Besoin>(BESOINS).map(([b, { aide }]) => (aide ? `${b} (${aide})` : b)).join(', ')

export const outilChercherFiches = outil({
  nom: 'chercher_fiches',
  description: 'Cherche les fiches vérifiées pour les proches aidants (base Cap Aidant). Appelle-le UNE SEULE FOIS par question, '
    + `avec tous les besoins utiles : ${listeBesoins}. `
    + "Donne la commune si la personne l'a dite : elle sert à trouver les ressources locales.",
  parametres: RequeteFiches,
  executer: chercherFiches,
})
