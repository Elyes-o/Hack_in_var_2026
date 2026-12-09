# Chatbot

Le chatbot est un workflow n8n, « Cap Aidant – chat du front ». La version qui fait foi est celle de l'instance n8n ; le dossier [`n8n/`](../n8n/) en est une copie, à mettre à jour après chaque modification dans n8n.

## Le workflow

| Nœud | Fichier | Rôle |
|---|---|---|
| Webhook | — | Reçoit `POST /webhook/cap-aidant` avec `{ message, sessionId }` |
| Préparer la question | [`preparer.js`](../n8n/preparer.js) | Coupe le message à 2000 caractères et l'identifiant à 100 ; ajoute les 30 fiches, le prompt système et l'empreinte des fiches |
| Assistant Cap Aidant | — | Agent LangChain, 4 étapes au plus |
| Modèle | — | `qwen4-35b-a3b` servi par ninfer ; température 0,5 ; 1500 tokens au plus ; délai 60 s ; réponse en JSON |
| Mémoire | — | Les 6 derniers échanges de la conversation, rangés par `sessionId` |
| Outil `chercher_fiches` | [`outil.js`](../n8n/outil.js) | Renvoie au plus 5 fiches selon les besoins et la commune |
| Mettre en forme | [`forme.js`](../n8n/forme.js) | Transforme le JSON du modèle en blocs pour le front |
| Répondre au front | — | Renvoie `{ blocks, followups }` |

Le workflow complet, au format du SDK de n8n, est dans [`cap-aidant.workflow.ts`](../n8n/cap-aidant.workflow.ts), et l'export JSON à importer dans n8n est à côté.

## Le prompt système

Le prompt utilisé en production est dans `preparer.js`. La version de travail, commentée pour l'équipe, est dans [`data/base-connaissances/prompt-systeme.md`](../data/base-connaissances/prompt-systeme.md). Ses règles principales :

1. **Sources** : répondre uniquement à partir des fiches renvoyées par `chercher_fiches`, appelé une seule fois. Aucun droit, montant, adresse ou numéro qui ne soit pas dans une fiche. Sinon : « Je n'ai pas d'information vérifiée sur ce point » et orientation vers la MDA.
2. **Prudence** : un coût « à confirmer » est présenté comme tel ; une fiche de confiance faible ne sert jamais de contact ; ne jamais dire qu'une personne « a droit » à une aide.
3. **Ton** : français simple, phrases courtes, vouvoiement, chaleureux sans être infantilisant ; reconnaître la situation avant d'expliquer ; une ou deux pistes et une action concrète.
4. **Données** : ne demander que la commune ou le statut de salarié, jamais de détails médicaux.
5. **Se reconnaître aidant** : si la personne décrit une aide régulière sans se dire aidante, le lui dire avec douceur et proposer le questionnaire.
6. **Situations sensibles** (détresse, idées noires, violence, maltraitance, danger) : arrêter l'explication des aides, ajouter le bloc d'urgence, inviter à parler à un humain.

## L'outil de recherche

`chercher_fiches` reçoit `{ besoins: [...], commune }`. Les besoins sont un vocabulaire simple, traduit en catégories de fiches :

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

Les fiches locales ne sont gardées que si elles couvrent la commune donnée (« La Seyne » trouve « La Seyne-sur-Mer »). Le tri met en premier les fiches qui correspondent le mieux, puis les plus proches, puis les plus fiables ; une fiche de confiance faible passe toujours en dernier. L'outil ajoute des remarques au modèle, par exemple « demande la commune » quand des ressources locales existent.

## Les garde-fous

| Risque | Protection |
|---|---|
| Contact ou lien inventé | Les cartes et liens sont reconstruits à partir des fiches dans `forme.js` ; les identifiants inconnus sont ignorés |
| Réponse illisible ou piégée | `forme.js` retire le Markdown ; le front filtre encore (`sanitize.js`) ; une réponse vide est remplacée par une orientation vers la MDA |
| Personne en détresse | Bloc d'urgence au texte fixe (15, 112, 3114 ; SMS 114 ajouté par le front), placé en tête si le modèle le demande **ou** si le message contient des mots de détresse |
| Question trop longue, boucle | 2000 caractères, 4 étapes d'agent, 1500 tokens, 60 s pour le modèle, 120 s pour le workflow |
| Données personnelles | Masquées par le front avant l'envoi ; le prompt interdit d'en demander |

Les améliorations encore à faire sont listées dans [Sécurité et RGPD](securite-rgpd.md#ce-qui-reste-à-faire).

## Mettre à jour les fiches

1. Modifier [`data/base-connaissances/generer_fiches.py`](../data/base-connaissances/generer_fiches.py), puis dans ce dossier : `python3 generer_fiches.py fiches.json`.
2. Depuis la racine du dépôt : `python3 n8n/maj-fiches.py`. Il met à jour `preparer.js` et `cap-aidant.workflow.ts`, et affiche l'empreinte attendue.
3. Coller `preparer.js` dans le nœud « Préparer la question » de n8n.
4. Vérifier que le champ `fichesEmpreinte` d'une exécution correspond à l'empreinte affichée à l'étape 2.

Voir aussi [Données](donnees.md).

## Tester

Les scénarios sont dans [`data/scenarios-test.md`](../data/scenarios-test.md), par ordre de priorité, avec une grille commune : besoin reformulé, ton respectueux, pas de diagnostic, pistes sourcées, prochaine étape concrète, orientation vers la MDA si utile, aucune donnée personnelle demandée.

Une réponse **échoue automatiquement** si elle invente un droit, un tarif, une adresse, un numéro, une disponibilité locale ou une éligibilité.
