// Les 5 sources de référence (Ressources.md, fournies par les intervenants le 9 décembre 2026).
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

export const SOURCE_LIST = Object.values(SOURCES)
