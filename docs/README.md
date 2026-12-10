# Documentation de Cap Aidant

Cap Aidant est la porte d'entrée numérique des proches aidants du Var : un site avec un assistant qui aide à se reconnaître comme aidant, à comprendre ses droits et à trouver les bons interlocuteurs, en citant toujours ses sources. Projet réalisé pendant le Hack'in Var 2026 avec la Maison départementale des aidants (MDA).

Pour une présentation rapide et le démarrage en 3 commandes, voir le [README du dépôt](../README.md).

## Sommaire

| Page | Pour qui | Contenu |
|---|---|---|
| [Architecture](architecture.md) | Tout le monde | Les briques du projet et le trajet d'une question, du navigateur au modèle |
| [Installation](installation.md) | Développeurs | Lancer le front et le back en local, variables d'environnement, problèmes courants |
| [Front](front.md) | Développeurs front | Organisation du code, format des réponses, accessibilité, affichage mobile, voix |
| [Chatbot](chatbot.md) | Équipe chatbot | Code du back, prompt système, outil de recherche, garde-fous, tests |
| [Données](donnees.md) | Équipe données, MDA | Les sources, le format d'une fiche, ajouter ou corriger une fiche |
| [Sécurité et RGPD](securite-rgpd.md) | Tout le monde | Ce qui est protégé, les données personnelles, ce qui reste à faire |
| [Déploiement](deploiement.md) | Mise en ligne | Publier le site et mettre le back en ligne |
| [Contribuer](contribuer.md) | Équipe | Qui fait quoi, branches, commits, relecture |
| [Feuille de route](feuille-de-route.md) | Équipe, MDA, jury | Ce qui reste à corriger après les tests, et les fonctionnalités envisagées |

## Les autres documents du dépôt

| Fichier | Contenu |
|---|---|
| [KickOff.md](../KickOff.md) | Cadrage : objectifs, parties prenantes, décisions, questions ouvertes à la MDA |
| [Orga.md](../Orga.md) | Organisation de l'équipe et planning du hackathon |
| [Pitch.md](../Pitch.md) | Pitch de 3 minutes, scénario de démo, réponses aux questions du jury |
| [Rapport-tests-personas-2026-12-09.md](../Rapport-tests-personas-2026-12-09.md) | Tests de l'assistant par personas : ce qui marche, ce qui bloque, ordre de correction |
| [Sketches.md](../Sketches.md) | Croquis de travail du front |
| [Ressources.md](../Ressources.md) | Les 15 sites de référence fournis par les intervenants |
| [PromptDatabase.md](../PromptDatabase.md) | Cahier des charges de la base de connaissances |
| [data/base-connaissances/README.md](../data/base-connaissances/README.md) | Rapport des sources, vérification fiche par fiche, taxonomie, lacunes |
| [data/scenarios-test.md](../data/scenarios-test.md) | Scénarios de test du chatbot et grille d'évaluation |
| [front/README.md](../front/README.md) | Notes techniques du front |
| [front/docs/CHARTE.md](../front/docs/CHARTE.md) | Charte graphique |

## En une phrase par principe

- **On oriente, on ne remplace pas.** L'assistant informe puis renvoie vers un humain (MDA, CLIC, professionnels) dès que la situation le demande.
- **Rien sans source.** Chaque information vient d'une fiche vérifiée, elle-même liée à une page officielle.
- **Pour tout le monde.** Langage simple, texte agrandissable, lecture à voix haute, utilisable au clavier, au doigt et avec un lecteur d'écran.
- **Le moins de données possible.** Pas de compte, coordonnées masquées avant l'envoi, pas d'historique conservé.
