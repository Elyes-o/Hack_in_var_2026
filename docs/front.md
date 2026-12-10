# Front

Site React 19, construit avec Vite 8 et Tailwind CSS 4. Deux pages : l'accueil (`#/`) et l'assistant (`#/assistant`).

## Organisation du code

```
front/
├── index.html               Page de base (icônes, manifeste ; CSP ajoutée au build)
├── vite.config.js           Build, et ajout de la CSP à la version publiée
├── Dockerfile               Construit le site deux fois (branché et secours) et le sert avec nginx
├── nginx.conf               En-têtes de sécurité, cache, relais de /api/ vers le back
├── public/                  Icônes d'application, favicon, manifeste, enregistrements audio
├── scripts/                 Génération des enregistrements audio (Piper)
└── src/
    ├── main.jsx             Point d'entrée, polices, routeur
    ├── App.jsx              Lien d'évitement, en-tête, routes
    ├── index.css            Couleurs, polices, focus, barre fixe, animations
    ├── pages/
    │   ├── Home.jsx         Accueil : scène du café, exemples, FAQ, sources, bandeau Cap'Autonomie V.A.R
    │   └── Assistant.jsx    Conversation, suggestions, saisie, lecture à voix haute
    ├── components/
    │   ├── Header.jsx       Barre : logos, lien assistant, A− / A+
    │   ├── Logo.jsx         « Cap Aidant » souligné, avec le pin parasol
    │   ├── CafeScene.jsx    Illustration du café des aidants (SVG)
    │   ├── ErrorBoundary.jsx  Remplace une réponse qui plante par un message simple
    │   └── chat/
    │       ├── Blocks.jsx   Affichage des blocs de réponse
    │       ├── Quiz.jsx     Questionnaire « Suis-je proche aidant ? »
    │       └── colors.js    Couleurs des cartes
    ├── lib/
    │   ├── chat.js          Appel au back, réponses de démo, masquage des coordonnées
    │   ├── sanitize.js      Filtre des réponses du chatbot avant affichage
    │   ├── speechText.js    Transforme une réponse en texte à lire
    │   ├── voice.js         Lecture : enregistrement ou voix du navigateur
    │   └── textScale.js     Réglage A− / A+ (100 à 160 %)
    └── data/sources.js      Les sources de référence (nom, adresse, description)
```

## Deux versions du site

Le [`Dockerfile`](../front/Dockerfile) construit le site deux fois :

| Adresse | Réglage | Réponses |
|---|---|---|
| `/` | `VITE_CHAT_API_URL=/api/chat` | Rédigées par le back ; nginx relaie `/api/` vers lui, à la même adresse que le site |
| `/secours/` | `VITE_CHAT_API_URL` vide | Réponses de démonstration : marche même si le back ou le modèle est en panne |

En développement (`npm run dev`), c'est `front/.env.local` qui décide : vide, réponses de démonstration ; rempli, le back indiqué.

## Réponses de démonstration

Elles sont dans [`src/lib/chat.js`](../front/src/lib/chat.js) : un message d'accueil, cinq thèmes et une réponse par défaut. Le thème est choisi par mots-clés, dans cet ordre :

| Thème | Exemples de mots déclencheurs | Contenu |
|---|---|---|
| `aidant` | « suis-je aidant », « proche aidant » | Questionnaire « Suis-je proche aidant ? » |
| `epuisement` | « épuisé », « fatigué », « à bout », « je me sens seule » | Encadré « Vous n'êtes pas seul(e) », soutien, bloc d'urgence |
| `repit` | « souffler », « relais », « répit », « garde » | Temps libéré et relayage, conditions, contact de la MDA |
| `mda` | « maison », « contact », « café », « formation » | Ce que propose la Maison des aidants |
| `aides` | « aide », « droit », « argent », « APA » | Trois étapes pour trouver ses aides |
| `autre` | tout le reste | Orientation vers la MDA et Ma Boussole Aidants |

Le mot « seule » seul ne suffit pas à déclencher l'épuisement : il faut « je me sens seule », « je suis seule »… Ainsi, la question de démonstration du pitch (« je ne peux pas laisser ma mère seule… prendre le relais quelques heures ») donne bien la réponse sur le répit, et non le bloc d'urgence.

Chaque réponse de démonstration a son enregistrement audio (voir [Voix](#voix)) : après en avoir modifié une, régénérer son audio.

## Format des réponses

Le back reçoit `POST { message, sessionId }` et renvoie :

```json
{
  "blocks": [
    { "type": "text", "text": "Souffler, c'est important." },
    { "type": "cards", "items": [{ "color": "orange", "title": "…", "text": "…", "link": { "label": "Voir la source", "url": "https://…" } }] },
    { "type": "sources", "keys": ["mda"] }
  ],
  "followups": ["Qu'est-ce que le répit exactement ?"]
}
```

Une réponse `{ "text": "…" }` (ou `answer`, `output`) est aussi acceptée et affichée comme un paragraphe.

| Bloc | Champs | Affichage |
|---|---|---|
| `text` | `text` | Paragraphe |
| `cards` | `items[]` : `title`, `text`, `color`, `link` | Cartes (2 colonnes à partir de 640 px) |
| `compare` | `items[]` : `title`, `tag`, `points[]`, `color` | Deux colonnes à comparer |
| `steps` | `items[]` : `title`, `text`, `link` | Étapes numérotées |
| `callout` | `tone`, `title`, `text`, `link` | Encadré coloré |
| `urgent` | `text` | Encadré rouge ; 15, 112, 3114 et 114 deviennent cliquables ; ajoute la ligne SMS 114 |
| `sources` | `keys[]` (clés de `data/sources.js`) | « D'où vient cette réponse » |
| `quiz` | aucun | Questionnaire en 4 questions |

Couleurs possibles : `magenta`, `orange`, `violet`, `jaune`, `bleu`, `rouge`, `vert`. Un lien est soit `{ source: "clé" }`, soit `{ url: "https://…" }`.

Tout passe par [`sanitize.js`](../front/src/lib/sanitize.js) : types inconnus retirés, textes limités en longueur, au plus 12 blocs et 8 éléments par bloc, liens `http(s)` seulement.

## Accessibilité

| Besoin | Ce qui est fait |
|---|---|
| Malvoyance | Texte agrandissable de 100 à 160 % (A− / A+), contrastes AA, police Atkinson Hyperlegible, césure des mots longs |
| Lecteur d'écran | Lien « Aller au contenu », titres hiérarchisés, conversation annoncée (`aria-live`), questionnaire annoncé « Question 2 sur 4 », focus déplacé sur le résultat |
| Lecture difficile | Bouton haut-parleur sur chaque réponse, voix douce et lente |
| Motricité | Boutons de 44 px au moins, tout est utilisable au clavier, focus bien visible, numéros d'urgence cliquables |
| Surdité | Bloc d'urgence avec le SMS au 114 |
| Sensibilité au mouvement | Animations coupées si l'appareil le demande |

La barre du haut garde une taille fixe quand on agrandit le texte (classe `.ui-fixe` dans `index.css`) : les boutons A− / A+ ne bougent pas sous le doigt. La place de la barre de défilement est réservée (`scrollbar-gutter: stable`) pour la même raison.

## Affichage selon l'écran

| Largeur | Accueil | Barre du haut |
|---|---|---|
| moins de 380 px | Carte centrée, groupe du café dessous | Logos réduits, sans trait ni pin |
| 380 à 1023 px | Carte centrée, groupe du café dessous | Complète, lien « L'assistant » à partir de 640 px |
| 1024 à 1399 px | Carte et groupe côte à côte | Complète |
| 1400 px et plus | Scène complète en fond, carte à gauche | Complète |

Sur un écran de moins de 500 px de haut (téléphone à l'horizontale), la barre du haut défile avec la page au lieu de rester fixée. Dans l'assistant, les questions suggérées sont sous la dernière réponse, et la page se place au début de chaque nouvelle réponse.

## Voix

Le bouton haut-parleur joue l'enregistrement de la réponse s'il existe (`public/audio/<id>.mp3`, réponses de démonstration et accueil). Sinon, il utilise la voix du navigateur, en choisissant la plus douce disponible (Denise sur Edge, Amélie ou Audrey sur Apple, Google sur Chrome), ralentie à 88 %.

Les enregistrements sont générés en local avec [Piper](https://github.com/rhasspy/piper), voix `fr_FR-upmc-medium`, locutrice Jessica (`LOCUTEUR=0`). Après une modification d'une réponse de démonstration dans `src/lib/chat.js` :

```bash
pip install piper-tts
# voix : https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR
cd front
VOIX=chemin/fr_FR-upmc-medium.onnx LOCUTEUR=0 PIPER="python -m piper" ./scripts/generer-audio.sh
```

Piper ne produit pas deux fois exactement le même fichier : ne versionner que les enregistrements dont le texte a changé.

## Charte graphique

Couleurs, typographies et composants sont décrits dans [front/docs/CHARTE.md](../front/docs/CHARTE.md). Les couleurs sont déclarées dans `src/index.css` (`--color-magenta-600` pour la couleur principale, une couleur par rubrique de var.fr pour les accents).
