<p align="center">
  <img src="front/public/logo-cap-aidant.png" alt="Logo Cap Aidant" width="140" />
</p>

<h1 align="center">Cap Aidant</h1>

<p align="center">
  <strong>Vous aidez un proche ? On vous guide.</strong><br />
  La porte d'entrée numérique des proches aidants du Var — Hack'in Var 2026
</p>

---

## Documentation

Toute la documentation est dans [`docs/`](docs/README.md) :
[architecture](docs/architecture.md) ·
[installation](docs/installation.md) ·
[front](docs/front.md) ·
[chatbot](docs/chatbot.md) ·
[données](docs/donnees.md) ·
[sécurité et RGPD](docs/securite-rgpd.md) ·
[déploiement](docs/deploiement.md) ·
[contribuer](docs/contribuer.md).

## Le projet

Un proche aidant accompagne régulièrement une personne âgée, malade ou en situation de handicap. Beaucoup ne se reconnaissent pas comme tels, ne connaissent pas leurs droits et s'épuisent sans savoir vers qui se tourner.

**Cap Aidant** les aide à :

1. **Se reconnaître** comme aidant, sans jargon médico-social (mini-questionnaire « Suis-je proche aidant ? »).
2. **Comprendre leurs droits et les aides**, en langage simple, grâce à un assistant qui cite ses sources.
3. **Trouver les ressources près de chez eux** : Maison départementale des aidants (MDA), cafés des aidants, répit (temps libéré, relayage), CLIC, CCAS…
4. **Être orientés vers un humain** dès que la situation le demande : l'outil oriente, il ne remplace pas les professionnels.

Projet mené avec la **Maison départementale des aidants du Var** (coordinatrice, assistante sociale, psychologue). Le cadrage complet est dans [KickOff.md](KickOff.md) et le [compte rendu de cadrage](<Projet Aidants — Compte rendu de cadrage 4315b6a858a181528a5ae2ae58d49481.md>).

## Aperçu

| Accueil | Assistant |
|---|---|
| ![Page d'accueil](front/docs/captures/accueil-ordinateur.png) | ![Assistant](front/docs/captures/assistant-ordinateur.png) |

## Architecture

```
Navigateur ──► Front React (Vite) ──POST { message, sessionId }──► Back Node (TypeScript) ──► Qwen (ninfer)
               front/                                              back/          ▲
                                                                   fiches.json ───┘ outil chercher_fiches
```

- **Front** ([front/](front/)) : React 19, Vite, Tailwind CSS 4. Page d'accueil et assistant avec réponses visuelles (cartes, comparatifs, étapes, encadrés, sources, quiz).
- **Back** ([back/](back/)) : serveur Node en TypeScript. Un agent qui interroge les fiches vérifiées avec un outil, puis met la réponse en forme pour le front.
- **Données** : uniquement des sources officielles listées dans [Ressources.md](Ressources.md) ; chaque réponse cite la sienne.

Sans back branché, le front utilise des réponses simulées (`front/src/lib/chat.js`), ce qui suffit pour une démo.

## Démarrage rapide

### Front

```bash
cd front
npm install
npm run dev
```

Le site est alors sur http://localhost:5173.

### Back

Il faut la clé de ninfer ; le détail est dans [docs/installation.md](docs/installation.md#2-le-back-en-local).

### Tout en conteneurs

`docker compose build && docker compose up -d`, après avoir rempli `.env` : voir [docs/deploiement.md](docs/deploiement.md).

```bash
cd back
npm install
cp .env.example .env   # puis renseigner NINFER_API_KEY
npm run dev
```

### Relier le front au chatbot

Créer `front/.env.local` avec l'URL du back :

```
VITE_CHAT_API_URL=http://localhost:8080/api/chat
```

Le format des requêtes et des réponses est décrit dans [front/README.md](front/README.md#brancher-le-vrai-chatbot). Si l'API ne répond pas, le front repasse sur les réponses simulées.

## Accessibilité

Le public est souvent âgé, fatigué ou peu à l'aise avec le numérique :

- contrastes AA, police Atkinson Hyperlegible ;
- taille du texte réglable (A− / A+) ;
- boutons d'au moins 44 px, focus visible, lien d'évitement ;
- animations coupées si l'utilisateur le demande ;
- installable sur téléphone (manifeste et icônes d'application).

La charte graphique est décrite dans [front/docs/CHARTE.md](front/docs/CHARTE.md).

## Structure du dépôt

```
.
├── docs/                  Documentation du projet (commencer par docs/README.md)
├── front/                 Application web (React + Vite)
│   ├── src/pages/         Accueil et Assistant
│   ├── src/components/    En-tête, scène du café, blocs du chat, quiz…
│   ├── src/lib/           Appel au chatbot, filtre des réponses, voix, taille du texte
│   ├── public/            Icônes d'application, manifeste, enregistrements audio
│   ├── scripts/           Génération des enregistrements audio
│   └── docs/              Charte graphique et captures d'écran
├── back/                  Back du chatbot (Node, TypeScript)
├── data/
│   ├── base-connaissances/  Les 30 fiches vérifiées, leur générateur, le prompt système
│   └── scenarios-test.md    Scénarios de test du chatbot
├── logos-propositions/    Pistes de logo générées pendant le hackathon
├── docker-compose.yml     Back en conteneur
├── KickOff.md             Cadrage : objectifs, parties prenantes, questions ouvertes
├── Orga.md                Organisation de l'équipe et planning
├── Pitch.md               Pitch et scénario de démonstration
└── Ressources.md          Sources de référence des données
```

## Sources de données

Le chatbot ne s'appuie que sur des sources fiables, notamment :

- [Maison des aidants — var.fr](https://var.fr/la-maison-des-aidants)
- [Ma Boussole Aidants](https://maboussoleaidants.fr/)
- [J'aide, je m'évalue](https://jaidejemevalue.fr/)
- [Soutenir les aidants](https://www.soutenirlesaidants.fr/)
- [Pour les personnes âgées — épuisement de l'aidant](https://www.pour-les-personnes-agees.gouv.fr/annuaires-et-services/fiches-pratiques/fiche-pratique-epuisement-de-l-aidant-a-qui-s-adresser)

Liste complète dans [Ressources.md](Ressources.md).

## Et ensuite

Hors du prototype, prévu pour la suite : compte aidant, annuaire complet par commune, retours d'expérience entre aidants, mise à jour des contenus par la MDA.

## L'équipe

| Membre | Rôle |
|---|---|
| Jérémy Vian | Coordination, lien avec la MDA, chatbot |
| Mathias Rodrigues | Back |
| Elyes Ouahrani | Front |
| Soelie Lerch | Données, questions de test, pitch |

Réalisé pendant le hackathon **Hack'in Var 2026** (9 et 10 décembre 2026).
