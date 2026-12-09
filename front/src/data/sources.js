// Les sources citées par le site et par le chatbot (Ressources.md, fournies par les intervenants le 9 décembre 2026).
// Les clés sont celles de data/base-connaissances/generer_fiches.py (champ cle de SRC) : le back les renvoie
// dans le bloc « sources », et une clé absente d'ici n'est pas affichée.
export const SOURCES = {
  mda: {
    name: 'Maison des aidants',
    org: 'Département du Var',
    url: 'https://var.fr/la-maison-des-aidants',
    scope: 'Var',
    what: "L'offre de la Maison départementale des aidants et ses contacts.",
  },
  boussole: {
    name: 'Ma Boussole Aidants',
    org: 'Service national',
    url: 'https://maboussoleaidants.fr/',
    scope: 'Près de chez vous',
    what: 'Les aides et les interlocuteurs selon votre situation.',
  },
  epuisement: {
    name: "Épuisement de l'aidant : à qui s'adresser ?",
    org: 'pour-les-personnes-agees.gouv.fr',
    url: 'https://www.pour-les-personnes-agees.gouv.fr/annuaires-et-services/fiches-pratiques/fiche-pratique-epuisement-de-l-aidant-a-qui-s-adresser',
    scope: 'National',
    what: 'Vers qui se tourner quand on est à bout.',
  },
  evaluation: {
    name: "J'aide, je m'évalue",
    org: 'Service national',
    url: 'https://jaidejemevalue.fr/',
    scope: 'National',
    what: 'Faire le point sur sa situation d’aidant, en quelques minutes.',
  },
  soutenir: {
    name: 'Soutenir les aidants',
    org: 'Service national',
    url: 'https://www.soutenirlesaidants.fr/',
    scope: 'National',
    what: 'Vos droits et les aides qui existent.',
  },
}

// Sources citées seulement par le chatbot : elles ne sont pas listées sur la page d'accueil.
Object.assign(SOURCES, {
  clic: {
    name: 'Les CLIC du Var',
    org: 'Département du Var',
    url: 'https://var.fr/fr/web/departement-du-var/social/autonomie-personnes-agees/les-clic-du-var',
    scope: 'Var',
    what: 'Les centres locaux d’information et de coordination, et les communes de chacun.',
  },
  ccas: {
    name: 'Annuaire des CCAS du Var',
    org: 'Capgeris (annuaire commercial)',
    url: 'https://www.capgeris.com/ccas-cias/provence-alpes-cote-d-azur/var/',
    scope: 'Var',
    what: 'Une liste partielle des centres communaux d’action sociale, sans coordonnées.',
  },
  caf: {
    name: 'Caf',
    org: 'Caisse d’allocations familiales',
    url: 'https://www.caf.fr/',
    scope: 'National',
    what: 'Les aides de la Caf, dont la rubrique « Aidant ».',
  },
  conge: {
    name: 'Congé de proche aidant',
    org: 'Service-Public.gouv.fr',
    url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F16920',
    scope: 'National',
    what: 'Le congé de proche aidant et l’allocation journalière (AJPA).',
  },
  aid83: {
    name: 'AID83',
    org: 'Association d’aide à domicile',
    url: 'https://www.aid83.org/',
    scope: 'Toulon et environs',
    what: 'L’aide à domicile et la téléassistance autour de Toulon.',
  },
  cafe: {
    name: 'Café des aidants du Cœur du Var',
    org: 'Association Française des aidants',
    url: 'https://www.aidants.fr/action/cafe-aidants-du-coeur-du-var/',
    scope: 'Le Luc',
    what: 'Un groupe de parole entre aidants, un jeudi par mois au Luc.',
  },
})

// Les 5 sources de référence, présentées sur la page d'accueil.
export const SOURCE_LIST = ['mda', 'boussole', 'epuisement', 'evaluation', 'soutenir'].map((k) => SOURCES[k])
