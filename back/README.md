# Back Cap Aidant

Serveur Node 24 en TypeScript, exécuté directement par Node (pas d'étape de compilation).
Il remplace le workflow [n8n](../n8n/) : même prompt, même outil, même mise en forme, vérifiés à l'identique.

```
POST /api/chat   { message, sessionId }  →  { blocks, followups }
GET  /sante      { ok: true }
```

## Lancer

```bash
npm install
cp .env.example .env   # NINFER_API_KEY : voir Infisical
npm run dev            # relance à chaque modification
npm test               # tests (faux modèle, sans ninfer)
npm run typecheck
```

Avec Docker, depuis la racine du dépôt : `docker compose up -d back` (lit `back/.env`).

## Code

| Fichier | Rôle |
|---|---|
| `src/contrat.ts` | Les formats : requête du front, réponse du modèle (schéma zod, aussi envoyé à ninfer), blocs du front |
| `src/agent.ts` | La boucle d'agent : le modèle appelle des outils jusqu'à sa réponse finale, 4 tours au plus |
| `src/fiches.ts` | Les fiches de `data/base-connaissances/fiches.json` et l'outil `chercher_fiches` |
| `src/prompt.ts` | Le prompt système |
| `src/forme.ts` | Réponse du modèle → blocs du front ; cartes et sources construites depuis les fiches |
| `src/memoire.ts` | Les 6 derniers échanges de chaque session, en mémoire vive, effacés après 30 min |
| `src/assistant.ts` | Assemble mémoire, agent et mise en forme |
| `src/serveur.ts` | HTTP : CORS, taille des messages, limite de requêtes par adresse |
| `src/ninfer.ts` | Appel au modèle (API compatible OpenAI) |
| `src/config.ts`, `src/main.ts` | Configuration par variables d'environnement, démarrage |

Chaque liste n'existe qu'à un endroit. Par exemple, les besoins de `BESOINS` (`fiches.ts`) donnent à la fois l'enum
et la description de l'outil, et les types de bloc de `BLOCS_MODELE` (`contrat.ts`) donnent à la fois le schéma
de réponse et les consignes du prompt.

**Ajouter un outil** : le déclarer avec `outil({ nom, description, parametres, executer })` (`agent.ts`),
où `parametres` est un schéma zod, puis l'ajouter à la liste `outils` de `assistant.ts`.

**Changer les fiches** : modifier `data/base-connaissances/generer_fiches.py`, relancer
`python3 generer_fiches.py fiches.json` dans ce dossier, puis redémarrer le back. Une nouvelle source a besoin
de sa `cle` dans `SRC` et d'une entrée dans `front/src/data/sources.js`.

## Données personnelles

Le back ne journalise jamais le contenu des messages. La mémoire des conversations est en mémoire vive
seulement : elle disparaît après 30 min d'inactivité ou au redémarrage.
