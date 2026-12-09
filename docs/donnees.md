# Données

## D'où viennent les informations

Les intervenants ont fourni 15 sites de référence, listés dans [Ressources.md](../Ressources.md). Aucune autre source n'est utilisée. Le rapport complet, source par source, est dans [data/base-connaissances/README.md](../data/base-connaissances/README.md).

En résumé :

| Résultat | Sources |
|---|---|
| Exploitées | Maison départementale des aidants (var.fr), CLIC du Var, congé de proche aidant (service-public.gouv.fr), Ma Boussole Aidants, J'aide je m'évalue, Soutenir les aidants, AID83, Café des aidants du Cœur du Var |
| Partielles ou peu fiables | Caf (page d'accueil seulement), annuaire des CCAS de Capgeris (commercial : jamais utilisé comme contact) |
| Inexploitables | Les 4 pages de la CNSA (« site indisponible ») et MDPH en ligne (protégé contre les robots) |

Seule la page de service-public.gouv.fr affiche une licence de réutilisation (Etalab 2.0). Pour les autres, les fiches reformulent le contenu et ne citent que de courts extraits.

## Les fiches

Le fichier [fiches.json](../data/base-connaissances/fiches.json) contient 30 fiches : 9 organismes, 8 services, 3 définitions, 2 démarches, 2 droits, 2 outils, 2 orientations, 1 aide et 1 point de vigilance. Une fiche correspond à une page source vérifiée.

| Champ | Contenu |
|---|---|
| `id` | Identifiant stable, utilisé par le modèle et le front (ex. `mda_var_presentation`) |
| `type` | `organisme`, `service`, `droit`, `aide`, `demarche`, `definition`, `outil`, `orientation`, `vigilance` |
| `titre`, `resume_simple` | Titre et résumé en langage simple |
| `besoins_couverts` | Catégories (voir la taxonomie dans le rapport) |
| `public_concerne` | Ex. `aidant_personne_agee`, `aidant_salarie` |
| `conditions`, `demarches`, `pieces_a_prevoir` | Ce qu'il faut savoir et faire |
| `cout`, `prise_en_charge` | Valeur et statut (`confirme`, `a_confirmer`, `non_indique`) |
| `zone_geographique` | Niveau (`national`, `departemental`, `local`, `non_determine`) et territoires |
| `organisme_responsable` | Qui porte le dispositif |
| `orientation` | Quand orienter, vers qui, et un message suggéré |
| `mots_cles_utilisateur`, `questions_utilisateur_associees` | Comment les aidants en parlent, avec leur intention |
| `limites_et_vigilances` | Ce que la source ne dit pas, ce qu'il faut vérifier |
| `source` | Nom, adresse, titre et date de la page, date de consultation, **extrait justificatif** |
| `niveau_confiance` | `eleve` (21 fiches), `moyen` (8) ou `faible` (1, l'annuaire commercial) |
| `statut_validation` | `verifie` (22 fiches), `partiellement_verifie` (7) ou `a_valider` (1) |

## Ajouter ou corriger une fiche

1. Vérifier l'information sur la page source, et noter un court extrait qui la justifie.
2. Modifier [generer_fiches.py](../data/base-connaissances/generer_fiches.py) : les fiches y sont écrites en Python, et le script contrôle les champs, les types, la traçabilité et la longueur des extraits.
3. Régénérer : `cd data/base-connaissances && python3 generer_fiches.py fiches.json`.
4. Redémarrer le back (voir [Chatbot](chatbot.md#mettre-à-jour-les-fiches)).
5. Mettre à jour le tableau de vérification du [rapport](../data/base-connaissances/README.md).

Règles à respecter :

- **Pas d'information sans source** : chaque contact, montant ou condition doit se retrouver dans la page citée.
- **Un numéro de téléphone ne s'invente pas** et ne se « complète » pas.
- Une source commerciale reste en confiance `faible` et ne sert jamais de contact.
- Une information non datée ou ambiguë va dans `limites_et_vigilances`.

## Lacunes connues

Le détail est dans la section « Rapport des lacunes » du [rapport](../data/base-connaissances/README.md). Les principales :

- **Aucune fiche** pour l'accueil temporaire (source indisponible) ni pour l'urgence : l'urgence est traitée par des règles et un message fixe.
- **Démarche MDPH, APA, PCH, AAH** : seulement citées, sans conditions ni montants (sources indisponibles ou hors liste).
- **Aidants d'un adulte malade** sans handicap reconnu ni perte d'autonomie : aucune source ne les couvre.
- **Fonctionnaires, indépendants et demandeurs d'emploi** : le congé de proche aidant n'est décrit que pour les salariés.
- **Communes du Var sans CLIC** (Saint-Raphaël, golfe de Saint-Tropez, Haut-Var…) : les permanences de la MDA couvrent en partie ce manque.
- **Plateformes de répit** : aucune n'est listée dans le Var.
- **Coordonnées des CCAS** : l'annuaire disponible n'en donne aucune.

Qui maintient les fiches après le hackathon reste une question ouverte pour la MDA (question Q4 de [KickOff.md](../KickOff.md)).
