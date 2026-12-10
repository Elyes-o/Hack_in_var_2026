# Sécurité et RGPD

Les personnes qui utilisent Cap Aidant parlent souvent d'un proche âgé, malade ou handicapé, parfois de leur propre épuisement. Ce sont des informations sensibles. Le principe : **en collecter le moins possible, et ne jamais laisser le modèle de langage inventer un contact**.

## Les données personnelles

| Donnée | Collectée ? | Où elle va | Combien de temps |
|---|---|---|---|
| Nom, compte, e-mail | Non, pas de compte | — | — |
| Question tapée | Seulement si le chatbot est branché | Le back, puis le modèle (ninfer) | Mémoire de conversation : 6 derniers échanges, en mémoire vive, effacés après 30 min d'inactivité ou au redémarrage ; jamais journalisée |
| E-mail, téléphone, n° de Sécurité sociale dans la question | Masqués par le front avant l'envoi | Remplacés par « [… masqué] » | — |
| Identifiant de conversation | Oui, aléatoire | Le back | Recréé à chaque chargement de page |
| Taille de texte choisie | Oui | Navigateur seulement (`localStorage`) | Jusqu'à effacement par la personne |
| Cookies, mesure d'audience | Non | — | — |

La FAQ de l'accueil dit honnêtement ce qui se passe, selon que le chatbot est branché ou non.

## Ce qui est protégé

### Front

- **Réponses filtrées** avant affichage (`front/src/lib/sanitize.js`) : types de blocs connus uniquement, textes limités, liens `http(s)` seulement (pas de `javascript:` ni `data:`). Une réponse qui plante est remplacée par un message simple au lieu de casser la page.
- **Coordonnées masquées** avant l'envoi, et la personne en est prévenue.
- **Identifiant de conversation imprévisible** (128 bits) : personne ne peut écrire dans la conversation d'un autre.
- **Requêtes limitées** : 1000 caractères, sans cookies ni referrer, abandon au bout de 45 s.
- **Politique de sécurité du contenu (CSP)** sur la version publiée : aucun script, police ou image venant d'un autre site ; la page ne peut contacter que son serveur et le back du chat.
- **Liens externes** ouverts avec `rel="noreferrer"`.
- **Dépendances** : `npm audit` ne signale aucune vulnérabilité connue.

### Chatbot

- Le modèle ne peut répondre qu'à partir des fiches, et **les cartes et liens sont reconstruits depuis les fiches**, pas depuis son texte.
- **Bloc d'urgence au texte fixe**, ajouté aussi quand le message contient des mots de détresse.
- **Limites** : 2000 caractères, 4 tours d'agent, 1500 tokens par appel, 40 s par question.
- **Accès** : seules les adresses du site (`ORIGINES`) peuvent appeler le back depuis un navigateur (les autres reçoivent un refus, et tout envoi qui n'est pas du JSON aussi) ; 20 requêtes par minute et par adresse ; 16 Ko par requête.
- **Aucun message journalisé** ; la mémoire des conversations reste en mémoire vive.
- La clé du modèle est lue dans l'environnement (`back/.env`, venant d'Infisical), pas dans le code.

### Dépôt et configuration

- Aucun secret dans le dépôt ni dans son historique ; le dépôt est privé.
- Les fichiers `.env` sont ignorés (`.gitignore`), sauf `front/.env.example`.
- Conteneurs ([`docker-compose.yml`](../docker-compose.yml)) : le back n'a aucun port publié, seul nginx l'appelle ; son image ne contient que le code et `fiches.json` (`.dockerignore`) et tourne sans droits d'administrateur ; nginx pose les en-têtes de sécurité ([`front/nginx.conf`](../front/nginx.conf)).

## Ce qui reste à faire

Ces points concernent le back et sa mise en ligne. Ils ne peuvent pas être réglés depuis le front. La liste complète, avec les problèmes relevés par les tests, est dans la [feuille de route](feuille-de-route.md).

| Priorité | Point | À faire |
|---|---|---|
| Haute | Mots de détresse incomplets | Ajouter à `back/src/forme.ts` : « me tuer », « plus envie de vivre », « en finir avec moi », violence, maltraitance ; ajouter le **3977** (maltraitance des personnes âgées et handicapées) au message d'urgence, à valider par la psychologue de la MDA |
| Moyenne | Numéros inventés par le modèle dans un paragraphe | Dans `back/src/forme.ts`, ne laisser passer que les numéros présents dans les fiches ou les numéros d'urgence |
| Avant publication du dépôt | Anciennes versions de fichiers | L'adresse de production et un lien d'invitation Discord restent dans l'historique git : régénérer l'invitation Discord |

## Le RGPD en pratique

- **Base légale** et **responsable de traitement** : à définir avec le Département du Var (porteur de la MDA) avant une mise en service réelle.
- **Mention d'information** : la FAQ indique où partent les messages ; une page « Confidentialité » complète sera nécessaire en production.
- **Hébergement du modèle** : le texte des questions est envoyé au modèle servi par ninfer. Vérifier où il est hébergé et ce qu'il conserve.
- **Durées de conservation** : aucune donnée conservée au-delà de ce qui sert à répondre ; voir le tableau ci-dessus.
