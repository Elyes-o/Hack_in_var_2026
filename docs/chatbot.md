# Chatbot

Le chatbot est un serveur Node 24 en TypeScript, dans [`back/`](../back/). Node exécute directement les fichiers `.ts` : il n'y a pas d'étape de compilation.

```
POST /api/chat   { message, sessionId }  →  { blocks, followups }
GET  /sante      { ok: true }
```

## Le code

| Fichier | Rôle |
|---|---|
| [`contrat.ts`](../back/src/contrat.ts) | Les formats : requête du front, réponse du modèle (schéma zod, aussi imposé au modèle), blocs du front |
| [`agent.ts`](../back/src/agent.ts) | La boucle d'agent : le modèle appelle des outils jusqu'à sa réponse finale, 4 tours au plus ; au dernier, il n'a plus d'outils et doit répondre |
| [`fiches.ts`](../back/src/fiches.ts) | Les fiches de `fiches.json` et l'outil `chercher_fiches` |
| [`prompt.ts`](../back/src/prompt.ts) | Le prompt système |
| [`forme.ts`](../back/src/forme.ts) | Réponse du modèle → blocs du front |
| [`memoire.ts`](../back/src/memoire.ts) | Les 6 derniers échanges de chaque conversation, en mémoire vive, effacés après 30 min |
| [`assistant.ts`](../back/src/assistant.ts) | Assemble mémoire, agent et mise en forme |
| [`serveur.ts`](../back/src/serveur.ts) | HTTP : origines autorisées (CORS et refus des autres), JSON seulement, taille des messages, nombre de requêtes par adresse |
| [`ninfer.ts`](../back/src/ninfer.ts) | Appel au modèle `qwen4-35b-a3b` servi par ninfer (API compatible OpenAI) ; température 0,3 ; 1500 tokens au plus |
| [`config.ts`](../back/src/config.ts), [`main.ts`](../back/src/main.ts) | Réglages par variables d'environnement, démarrage |

Chaque liste n'est écrite qu'à un endroit. Les besoins de `BESOINS` (`fiches.ts`) donnent à la fois les valeurs acceptées par l'outil et sa description. Les types de bloc de `BLOCS_MODELE` (`contrat.ts`) donnent à la fois le schéma de réponse et les consignes du prompt.

**Ajouter un outil** : le déclarer avec `outil({ nom, description, parametres, executer })` (`agent.ts`), où `parametres` est un schéma zod, puis l'ajouter à la liste `outils` de `assistant.ts`. Une erreur dans un outil ne bloque pas la réponse : elle est rendue au modèle, qui peut corriger son appel.

## Le prompt système

Le prompt utilisé est dans [`prompt.ts`](../back/src/prompt.ts). La version de travail, commentée pour l'équipe, est dans [`data/base-connaissances/prompt-systeme.md`](../data/base-connaissances/prompt-systeme.md). Ses règles principales :

1. **Sources** : répondre uniquement à partir des fiches renvoyées par `chercher_fiches`, appelé une seule fois. Aucun droit, montant, adresse ou numéro qui ne soit pas dans une fiche. Sinon : « Je n'ai pas d'information vérifiée sur ce point » et orientation vers la MDA.
2. **Prudence** : un coût « à confirmer » est présenté comme tel ; une fiche de confiance faible ne sert jamais de contact ; ne jamais dire qu'une personne « a droit » à une aide.
3. **Ton** : français simple, phrases courtes, vouvoiement, chaleureux sans être infantilisant ; reconnaître la situation avant d'expliquer ; une ou deux pistes et une action concrète.
4. **Données** : ne demander que la commune ou le statut de salarié, jamais de détails médicaux.
5. **Se reconnaître aidant** : si la personne décrit une aide régulière sans se dire aidante, le lui dire avec douceur et proposer le questionnaire.
6. **Situations sensibles** (détresse, idées noires, violence, maltraitance, danger) : arrêter l'explication des aides, ajouter le bloc d'urgence, inviter à parler à un humain.

## L'outil de recherche

`chercher_fiches` reçoit `{ besoins: [...], commune }`. Les besoins sont un vocabulaire simple, traduit en catégories de fiches (table `BESOINS` de `fiches.ts`) :

| Besoin | Catégories |
|---|---|
| `repit` | répit et relayage, accueil temporaire |
| `parler` | soutien psychologique, groupes de parole |
| `epuisement` | santé et épuisement de l'aidant, soutien psychologique |
| `droits` | droits de l'aidant, reconnaissance du rôle, droits de la personne aidée |
| `travail` | congés et emploi |
| `argent` | aides financières |
| `formation` | formations |
| `domicile` | maintien à domicile, perte d'autonomie |
| `handicap`, `maladie`, `demarches` | catégories du même nom |
| `interlocuteur` | organismes, ressources locales et nationales |

Les fiches locales ne sont gardées que si elles couvrent la commune donnée (« La Seyne » trouve « La Seyne-sur-Mer »). Le tri met en premier les fiches qui correspondent le mieux, puis les plus proches, puis les plus fiables ; une fiche de confiance faible passe toujours en dernier. L'outil renvoie au plus 5 fiches et ajoute des remarques au modèle, par exemple « demande la commune » quand des ressources locales existent.

## Les garde-fous

| Risque | Protection |
|---|---|
| Contact ou lien inventé | Les cartes et liens sont reconstruits à partir des fiches dans `forme.ts` ; les identifiants inconnus sont ignorés |
| Réponse illisible ou piégée | Le modèle doit suivre le schéma de `contrat.ts`, revérifié bloc par bloc à la réception : un bloc invalide est écarté, pas toute la réponse ; `forme.ts` retire le Markdown et garde au plus 10 blocs, pour que l'urgence et les sources tiennent dans les 12 du front ; le front filtre encore (`sanitize.js`) ; une réponse vide, illisible ou coupée est remplacée par une orientation vers la MDA, et signalée dans le journal (sans son contenu). Seules les réponses lisibles entrent dans la mémoire de la conversation |
| Personne en détresse | Bloc d'urgence au texte fixe (15, 112, 3114 ; SMS 114 ajouté par le front), placé en tête si le modèle le demande **ou** si le message contient des mots de détresse |
| Question trop longue, boucle | 2000 caractères, 4 tours d'agent, 1500 tokens par appel, 40 s par question (le front abandonne à 45 s) |
| Abus | Origines autorisées (`ORIGINES`) : les autres sont refusées (403), pas seulement privées de réponse ; JSON seulement (415), ce qui interdit les envois discrets depuis un autre site ; 20 requêtes par minute et par adresse, 16 Ko par requête |
| Données personnelles | Masquées par le front avant l'envoi ; le prompt interdit d'en demander ; le back ne journalise jamais les messages |

Les améliorations encore à faire sont listées dans [Sécurité et RGPD](securite-rgpd.md#ce-qui-reste-à-faire).

## Mettre à jour les fiches

1. Modifier [`data/base-connaissances/generer_fiches.py`](../data/base-connaissances/generer_fiches.py), puis dans ce dossier : `python3 generer_fiches.py fiches.json`. Une nouvelle source a besoin de sa `cle` dans `SRC` et d'une entrée dans `front/src/data/sources.js`.
2. Relancer les tests (`cd back && npm test`) et redémarrer le back : il lit `fiches.json` au démarrage et refuse de démarrer si une fiche est mal formée.

Voir aussi [Données](donnees.md).

## Tester

```bash
cd back
npm test            # tests automatiques, avec un faux modèle (sans ninfer)
npm run typecheck   # vérification des types
```

Les scénarios métier sont dans [`data/scenarios-test.md`](../data/scenarios-test.md), par ordre de priorité, avec une grille commune : besoin reformulé, ton respectueux, pas de diagnostic, pistes sourcées, prochaine étape concrète, orientation vers la MDA si utile, aucune donnée personnelle demandée.

Une réponse **échoue automatiquement** si elle invente un droit, un tarif, une adresse, un numéro, une disponibilité locale ou une éligibilité.
