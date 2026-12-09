# Sécurité et RGPD

Les personnes qui utilisent Cap Aidant parlent souvent d'un proche âgé, malade ou handicapé, parfois de leur propre épuisement. Ce sont des informations sensibles. Le principe : **en collecter le moins possible, et ne jamais laisser le modèle de langage inventer un contact**.

## Les données personnelles

| Donnée | Collectée ? | Où elle va | Combien de temps |
|---|---|---|---|
| Nom, compte, e-mail | Non, pas de compte | — | — |
| Question tapée | Seulement si le chatbot est branché | n8n, puis le modèle (ninfer) | Mémoire de conversation : 6 derniers échanges ; historique des exécutions : voir plus bas |
| E-mail, téléphone, n° de Sécurité sociale dans la question | Masqués par le front avant l'envoi | Remplacés par « [… masqué] » | — |
| Identifiant de conversation | Oui, aléatoire | n8n | Recréé à chaque chargement de page |
| Taille de texte choisie | Oui | Navigateur seulement (`localStorage`) | Jusqu'à effacement par la personne |
| Cookies, mesure d'audience | Non | — | — |

La FAQ de l'accueil dit honnêtement ce qui se passe, selon que le chatbot est branché ou non.

## Ce qui est protégé

### Front

- **Réponses filtrées** avant affichage (`front/src/lib/sanitize.js`) : types de blocs connus uniquement, textes limités, liens `http(s)` seulement (pas de `javascript:` ni `data:`). Une réponse qui plante est remplacée par un message simple au lieu de casser la page.
- **Coordonnées masquées** avant l'envoi, et la personne en est prévenue.
- **Identifiant de conversation imprévisible** (128 bits) : personne ne peut écrire dans la conversation d'un autre.
- **Requêtes limitées** : 1000 caractères, sans cookies ni referrer, abandon au bout de 45 s.
- **Politique de sécurité du contenu (CSP)** sur la version publiée : aucun script, police ou image venant d'un autre site ; la page ne peut contacter que son serveur et le webhook du chat.
- **Liens externes** ouverts avec `rel="noreferrer"`.
- **Dépendances** : `npm audit` ne signale aucune vulnérabilité connue.

### Chatbot

- Le modèle ne peut répondre qu'à partir des fiches, et **les cartes et liens sont reconstruits depuis les fiches**, pas depuis son texte.
- **Bloc d'urgence au texte fixe**, ajouté aussi quand le message contient des mots de détresse.
- **Limites** : 2000 caractères, 4 étapes, 1500 tokens, 60 s pour le modèle, 120 s pour le workflow.
- La clé du modèle est rangée dans les identifiants de n8n, pas dans le code.

### Dépôt et configuration

- Aucun secret dans le dépôt ni dans son historique ; le dépôt est privé.
- Les fichiers `.env` sont ignorés (`.gitignore`), sauf `front/.env.example`.
- n8n en local ([`docker-compose.yml`](../docker-compose.yml)) : version fixe, accessible seulement depuis la machine, appels limités au front local, **exécutions réussies non conservées** et le reste effacé au bout de 72 h, pas de statistiques envoyées à n8n.

## Ce qui reste à faire

Ces points concernent l'instance n8n de production. Ils ne peuvent pas être réglés depuis le front.

| Priorité | Point | À faire |
|---|---|---|
| Haute | Webhook ouvert à tous, sans limite | Limiter l'option « Allowed Origins » du nœud Webhook à l'adresse du site (aujourd'hui `*`) ; limiter le nombre de requêtes par adresse IP dans le reverse proxy |
| Haute | Questions des aidants gardées dans l'historique de n8n | `EXECUTIONS_DATA_SAVE_ON_SUCCESS=none` et `EXECUTIONS_DATA_MAX_AGE` sur l'instance de production |
| Haute | Mots de détresse incomplets | Ajouter à `forme.js` : « me tuer », « plus envie de vivre », « en finir avec moi », violence, maltraitance ; ajouter le **3977** (maltraitance des personnes âgées et handicapées) au message d'urgence, à valider par la psychologue de la MDA |
| Moyenne | Numéros inventés par le modèle dans un paragraphe | Dans `forme.js`, ne laisser passer que les numéros présents dans les fiches ou les numéros d'urgence |
| Moyenne | Mémoire gardée dans n8n, sans durée | Mémoire Redis ou Postgres qui expire |
| Basse | Workflow accessible par MCP | Désactiver `availableInMCP` |
| Avant publication du dépôt | Anciennes versions de fichiers | L'adresse de production et un lien d'invitation Discord restent dans l'historique git : régénérer l'invitation Discord |

## Le RGPD en pratique

- **Base légale** et **responsable de traitement** : à définir avec le Département du Var (porteur de la MDA) avant une mise en service réelle.
- **Mention d'information** : la FAQ indique où partent les messages ; une page « Confidentialité » complète sera nécessaire en production.
- **Hébergement du modèle** : le texte des questions est envoyé au modèle servi par ninfer. Vérifier où il est hébergé et ce qu'il conserve.
- **Durées de conservation** : aucune donnée conservée au-delà de ce qui sert à répondre ; voir le tableau ci-dessus.
