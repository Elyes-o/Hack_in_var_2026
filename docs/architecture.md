# Architecture

## Vue d'ensemble

```mermaid
flowchart LR
  A["Navigateur<br/>(téléphone, tablette, ordinateur)"] -->|"POST { message, sessionId }"| B["Back Node<br/>POST /api/chat"]
  B --> C["Prompt système<br/>+ mémoire de la session"]
  C --> D["Agent Cap Aidant<br/>(LLM Qwen via ninfer)"]
  D <-->|"chercher_fiches"| E["Outil de recherche<br/>(5 fiches au plus)"]
  D <--> M["Mémoire<br/>(6 derniers échanges)"]
  D --> F["Mettre en forme<br/>(cartes depuis les fiches,<br/>bloc d'urgence fixe)"]
  F -->|"{ blocks, followups }"| A
  G[("fiches.json<br/>30 fiches vérifiées")] -.->|"lu au démarrage"| E
```

Le projet a trois briques :

| Brique | Dossier | Rôle |
|---|---|---|
| **Front** | [`front/`](../front/) | Site React : page d'accueil et assistant. Affiche les réponses sous forme de cartes, étapes, encadrés et sources. Fonctionne seul avec des réponses de démonstration. |
| **Chatbot** | [`back/`](../back/) | Serveur Node en TypeScript. Un agent appelle le modèle de langage, qui ne peut répondre qu'à partir des fiches. |
| **Données** | [`data/base-connaissances/`](../data/base-connaissances/) | 30 fiches tirées des sources officielles, chacune avec sa page source, un extrait justificatif et un niveau de confiance. |
| **Mise en ligne** | [`docker-compose.yml`](../docker-compose.yml) | nginx sert le site et relaie `/api/` vers le back, à la même adresse ; une version de secours en réponses de démonstration est sur `/secours/` ; un tunnel Cloudflare publie le tout en HTTPS. Voir [Déploiement](deploiement.md). |

## Le trajet d'une question

1. **Dans le navigateur.** La personne écrit sa question. Le front masque les e-mails, numéros de téléphone et de Sécurité sociale, coupe à 1000 caractères, puis envoie `{ message, sessionId }` au back. Le `sessionId` est un identifiant aléatoire de 128 bits, recréé à chaque chargement de la page.
2. **Le back** (`back/src/serveur.ts`) vérifie la requête (2000 caractères au plus, origine autorisée, nombre de requêtes), puis ajoute le prompt système et les échanges précédents de la session.
3. **L'agent** appelle une seule fois l'outil `chercher_fiches` avec les besoins de la personne (répit, droits, argent…) et sa commune si elle l'a donnée. L'outil renvoie au plus 5 fiches, en écartant les ressources locales d'autres communes.
4. **Le modèle** répond en JSON : des paragraphes courts, les identifiants des fiches à montrer, les sources utilisées et trois suites possibles.
5. **Mettre en forme** (`back/src/forme.ts`). Les cartes et les liens sont reconstruits **à partir des fiches**, jamais à partir du texte du modèle. Les identifiants inconnus sont ignorés. Si le message contient des mots de détresse, un bloc d'urgence au texte fixe est placé en tête.
6. **Retour au front.** Le front filtre encore la réponse (`front/src/lib/sanitize.js`) avant de l'afficher, puis propose de l'écouter.

Si le back ne répond pas (panne, délai de 45 s dépassé), le front affiche une réponse de démonstration préparée à l'avance. En cas de panne prolongée, la version de secours (`/secours/`) fonctionne entièrement sans back.

## Deux modes de fonctionnement

| | Démonstration | Chatbot branché |
|---|---|---|
| Réglage | `VITE_CHAT_API_URL` vide | `VITE_CHAT_API_URL` = adresse du back |
| Réponses | 6 réponses écrites à l'avance (`front/src/lib/chat.js`), choisies par mots-clés | Rédigées par le modèle à partir des fiches |
| Audio | Enregistrements fixes (`front/public/audio/`) | Voix du navigateur |
| Données envoyées | Aucune, tout reste dans le navigateur | La question (coordonnées masquées) et l'identifiant de session |
| Message affiché | « Version de démonstration » | « Réponses rédigées par une IA, à vérifier auprès de la MDA » |

## Choix techniques

| Choix | Pourquoi |
|---|---|
| React + Vite + Tailwind CSS | Rapide à construire pendant un hackathon, site statique simple à héberger |
| Routage par `#` (HashRouter) | Le site marche sur n'importe quel hébergement statique, sans réglage serveur |
| Back en TypeScript, sans framework d'agent | Le code est la seule version qui fait foi (rien à recopier depuis une interface), il se teste, et la boucle d'agent tient en quelques lignes |
| Un outil de recherche sur les fiches plutôt qu'une base vectorielle | 30 fiches, filtrées par besoin et par commune ; plus simple, plus prévisible, plus facile à vérifier |
| Cartes construites depuis les fiches | Un contact ou un lien ne peut pas être inventé par le modèle |
| Réponse en blocs typés | Le front affiche des cartes, étapes et encadrés lisibles au lieu d'un long texte |
| Voix générée en local (Piper) | Même voix douce sur tous les appareils, sans envoyer de texte à un service extérieur |
