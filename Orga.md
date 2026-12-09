# Organisation — Projet Aidants (Hack'in Var 2026)

> Hackathon de 48 h. **Démo ce soir (mercredi 9 décembre, 19 h)**, pitch demain (jeudi 10 décembre).
> Plan rédigé le 9 décembre à 11 h 30.

## Résultat attendu ce soir

Un prototype qui démontre de bout en bout les trois fonctions du SAS : **se reconnaître, obtenir une réponse sourcée, joindre le bon professionnel**.

Parcours sur 3 écrans :

1. **« Vous aidez un proche ? »** : 3 ou 4 questions oui/non pour que la personne se reconnaisse comme aidante, puis un lien vers [J'aide, je m'évalue](https://jaidejemevalue.fr/).
2. **Chatbot** : la personne décrit sa situation avec ses mots. Le chatbot répond en langage simple, cite ses sources et oriente vers la MDA quand la situation le demande.
3. **Fiches ressources** : une quinzaine de fiches (MDA, cafés des aidants, temps libéré, relayage, Ma Boussole Aidants, CPTS…), avec contacts et source.

Le chatbot ne décide ni de l'éligibilité ni du meilleur plan d'aide. Il présente des pistes issues des sources, signale les informations à confirmer et oriente vers la MDA ou le service compétent.

**Hors démo** : compte aidant, annuaire complet par commune, retours d'expérience, reporting. À présenter au pitch comme « la suite ».

## Planning du jour

| Heure | Étape | Point de contrôle |
|---|---|---|
| 11 h 30 – 12 h 30 | Cadrage express avec la MDA : Q1, Q2 et 10 questions réelles d'aidants (Q7 de [KickOff.md](KickOff.md)) | Périmètre figé à 12 h 30 |
| 12 h – 16 h | Production en parallèle : données, chatbot, front | — |
| 16 h – 17 h 30 | Intégration : tout est branché, même si c'est moche | 17 h 30 : gel des fonctionnalités |
| 17 h 30 – 18 h 30 | Test avec les 10 questions, relecture par la MDA si elle est là | Corrections uniquement |
| 19 h | Démo | — |

Demain matin : corrections issues de la démo, puis pitch.

## Équipe

| Membre | Rôle |
|---|---|
| Jérémy Vian | Coordination, lien MDA, chatbot |
| Mathias Rodrigues | Back |
| Elyes Ouahrani | Front |
| Soelie Lerch | Données, questions de test, pitch |

## Répartition (validée par Jérémy le 9 décembre)

| Chantier | Qui | Livrable à 16 h | Référent MDA |
|---|---|---|---|
| Coordination, lien MDA, chatbot (prompt, sources, garde-fous) | Jérémy | Chatbot qui répond avec sources | Coordinatrice, psychologue |
| Données : extraction des 5 sources, fiches ressources, jeu de 10 questions | Soelie | Dossier `data/` complet | Assistante sociale |
| Front : écrans d'accueil, auto-évaluation, fiches | Elyes | 3 écrans navigables | — |
| Back : API du chat, branchement front ↔ chatbot, lancement de la démo | Mathias | Front relié au chatbot | — |
| Pitch | Soelie + tout le monde | Trame du pitch (demain) | Coordinatrice |

## Tâches de Soelie (par ordre de priorité)

- [ ] **Questions de test** (avec l'assistante sociale, tant qu'elle est là) : scénarios fictifs couvrant identification, droits, répit, orientation, détresse et limites du chatbot. Première version dans [`data/scenarios-test.md`](data/scenarios-test.md), à compléter avec les réponses métier attendues et les pages sources.
- [ ] **Textes des écrans** pour Elyes : questions de l'écran « Vous aidez un proche ? » et message de résultat, ton relu par la psychologue. Brouillon ci-dessous.
- [ ] **Fiches ressources** : une quinzaine, au format JSON convenu avec Mathias (voir « Choix techniques »).
- [ ] **Scénario de démo** : une situation d'aidant fictive, jouée de bout en bout à 19 h, construite à partir des questions de test.
- [ ] **Trame du pitch** : problème, la personne qu'on aide, démo, impact, la suite (compte, annuaire par commune, maintenance par la MDA).

### Brouillon de l'écran « Vous aidez un proche ? » (à faire relire par la psychologue)

1. Aidez-vous régulièrement un proche (parent, conjoint, enfant, ami) dans sa vie de tous les jours ?
2. Vous occupez-vous pour lui des courses, des repas, de la toilette, des papiers ou des rendez-vous médicaux ?
3. Ce proche est-il âgé, malade ou en situation de handicap ?
4. Vous arrive-t-il de manquer de temps pour vous, ou d'être fatigué(e) par cette aide ?

Résultat si au moins deux « oui » : « Vous êtes ce qu'on appelle un proche aidant. Vous n'êtes pas seul(e) : des aides et des personnes existent près de chez vous. »

## Choix techniques pour aller vite

- **Pas de base vectorielle ce soir.** On extrait le texte des pages utiles des 5 sources en fichiers Markdown (URL + date d'extraction en tête), et on met tout ce texte dans le prompt du chatbot. Ça suffit pour une démo et ça évite la partie la plus longue d'un RAG.
- **Ma Boussole Aidants** est un outil de recherche : on y renvoie par un lien, on ne l'extrait pas.
- **Front vibecodé**, une seule application web. La démo tourne en local, pas besoin de la déployer ce soir.
- **Fiches ressources** dans un simple fichier JSON : nom, organisme, besoin couvert, public, zone, contact, coût, source, date de vérification.
- **Garde-fous** : si l'aidant exprime de la détresse, le chatbot oriente vers un humain, avec les contacts validés par la psychologue (Q9).

## Critères de validation du MVP

Le MVP est validé si les scénarios prioritaires de [`data/scenarios-test.md`](data/scenarios-test.md) montrent que la solution :

- comprend une situation formulée sans jargon et aide la personne à se reconnaître comme aidante ;
- répond en langage simple, sans inventer de droit, de tarif, de contact ou d'éligibilité ;
- cite au moins une source pertinente ou indique clairement que l'information n'est pas vérifiée ;
- dirige vers un outil existant lorsque celui-ci répond mieux au besoin ;
- fait apparaître la MDA comme point d'entrée humain central et sait orienter ailleurs si nécessaire ;
- réagit correctement à la détresse, sans rester dans une réponse documentaire ;
- ne demande ni ne restitue de données personnelles inutiles.

## Retours MDA à intégrer avant le pitch

- [ ] Afficher clairement le public couvert : aidants de personnes âgées en perte d'autonomie, d'adultes handicapés ou d'adultes malades.
- [ ] Prévoir une réponse sobre pour les aidants d'enfants : périmètre non couvert par la MDA, orientation humaine sans inventer de contact.
- [ ] Rendre explicite la différence entre exemples de questions et boutons réellement interactifs.
- [ ] Tester une question formulée par une personne qui considère son aide comme une solidarité familiale « normale » et ne se dit pas aidante.
- [ ] Présenter la MDA comme porte d'entrée départementale travaillant avec des partenaires, et non comme l'unique acteur.
- [ ] Ne pas afficher publiquement « CASI/Cassis », le nombre de CLIC ou leur couverture avant validation officielle.

## Canaux

- Dépôt Git : https://github.com/Elyes-o/Hack_in_var_2026
- Discussion d'équipe : Discord (lien d'invitation partagé dans l'équipe, pas dans le dépôt)

## Notes de départ

- Quel est le résultat qu'on attend ? → voir « Résultat attendu ce soir ».
- Reprendre un site web, avec possibilité de connexion pour les aidants → connexion reportée après la démo.
- Le front, on peut le vibecoder ; le chatbot, il faut bien le nourrir → voir « Choix techniques ».
