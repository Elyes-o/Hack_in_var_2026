# Cap Aidant · front

Prototype du portail des proches aidants du Var (Hack’in Var 2026) : une page d’accueil et un assistant.

## Lancer

```bash
cd front
npm install
npm run dev        # http://localhost:5173
npm run build      # site statique dans front/dist
```

## Pages

- **Accueil** (`#/`) : hero avec le bouton « Go ! », l’assistant en 3 points, « Comment ça marche ? », FAQ, les 5 sources, et le bouton « Me lancer ».
- **Assistant** (`#/assistant`) : message de bienvenue, questions suggérées au-dessus de la barre de saisie, réponses visuelles (cartes, comparatif, étapes, encadrés, sources), mini-questionnaire « Suis-je proche aidant ? ».

## Brancher le vrai chatbot

Par défaut, les réponses sont simulées (`src/lib/chat.js`) et ne renvoient qu’aux 5 sources de `Ressources.md`.
Pour utiliser le back (par ex. un webhook n8n), créer `front/.env.local` :

```
VITE_CHAT_API_URL=https://…/webhook/cap-aidant
```

Le front envoie `POST { message, sessionId }` (`sessionId` change à chaque chargement de la page ; n8n s’en sert pour la mémoire de la conversation). Il abandonne au bout de 45 s. Il accepte en retour :

- `{ "text": "…" }` (ou `answer` / `output`) : une réponse en texte simple ;
- `{ "blocks": [...], "followups": ["…"] }` : une réponse visuelle, avec les mêmes blocs que le mock
  (`text`, `cards`, `compare`, `steps`, `callout`, `urgent`, `sources`, `quiz`).

Si l’API ne répond pas, le front repasse sur les réponses simulées.

## Choix de design

- DA inspirée de var.fr : magenta de la rubrique Social en couleur principale, couleurs des autres rubriques en accents, titres en majuscules, vague blanche sur une scène de café des aidants (illustration SVG aux tons chauds, avec un brin d’olivier pour la Provence). Pas de logo officiel.
- Accessibilité : contrastes AA, taille du texte réglable (A− / A+), boutons de 44 px minimum, focus visible, lien d’évitement, police Atkinson Hyperlegible, animations coupées si l’utilisateur le demande.

Les textes du questionnaire viennent du brouillon de `Orga.md` et restent à faire relire par la psychologue de la MDA.

## Voix des réponses de démo

Le bouton haut-parleur sur chaque réponse lit un enregistrement quand il existe (`public/audio/<id>.mp3`, pour les réponses de démo et l'accueil), sinon la voix du navigateur.

Les enregistrements sont générés en local avec [Piper](https://github.com/rhasspy/piper), une synthèse vocale libre (aucun texte envoyé en ligne), voix `fr_FR-upmc-medium`, locutrice Jessica (`LOCUTEUR=0`), débit ralenti pour un ton posé. Après avoir modifié une réponse dans `src/lib/chat.js`, regénérer :

```bash
pip install piper-tts
# voix : https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR
VOIX=chemin/fr_FR-upmc-medium.onnx LOCUTEUR=0 PIPER="python -m piper" ./scripts/generer-audio.sh
```

Des extraits d'autres voix sont dans `docs/voix-essais/` pour comparer.

## Sécurité

Côté front :

- **Réponses du chatbot filtrées** (`src/lib/sanitize.js`) : seuls les types de blocs connus sont affichés, les textes sont limités en longueur, et seuls les liens `http(s)` passent (pas de `javascript:` ni `data:`). Une réponse qui plante malgré tout est remplacée par un message simple (`ErrorBoundary`) au lieu de casser la page.
- **Données personnelles masquées avant l'envoi** : e-mails, numéros de téléphone et de Sécurité sociale sont remplacés par `[… masqué]`, et la personne en est prévenue.
- **Identifiant de conversation imprévisible** (128 bits, `crypto.getRandomValues`), questions limitées à 1000 caractères, requêtes sans cookies ni referrer.
- **CSP** ajoutée à la version publiée (`vite.config.js`) : aucun script ou ressource venant d'un autre site, et la page ne peut contacter que son serveur et l'API du chat.
- La FAQ dit honnêtement où partent les messages, selon que le vrai chatbot est branché ou non.

À faire côté serveur (le front ne peut pas le garantir) :

- L'adresse du webhook (`VITE_CHAT_API_URL`) est visible dans le code publié : limiter le nombre de requêtes par adresse IP et la taille des messages dans n8n.
- Restreindre les origines autorisées à l'adresse du site : `N8N_CORS_ORIGIN` (déjà limité au front local dans `docker-compose.yml`) et l'option « Allowed Origins » du nœud Webhook (encore `*` dans le workflow).
- Ne pas garder les questions des aidants dans l'historique de n8n (`EXECUTIONS_DATA_SAVE_ON_SUCCESS=none`, déjà réglé dans `docker-compose.yml` pour l'instance locale, à faire aussi sur l'instance de production).
- Servir le site en HTTPS, avec les en-têtes `X-Frame-Options: DENY` (ou `frame-ancestors 'none'`) et `X-Content-Type-Options: nosniff`, qui ne peuvent pas être posés depuis la page.
