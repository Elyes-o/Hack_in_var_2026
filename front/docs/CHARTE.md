# Cap Aidant : charte graphique et guide du front

Ce document décrit l'identité visuelle de Cap Aidant et la façon d'écrire du code front qui la respecte.
Les valeurs de référence sont dans `src/index.css` (bloc `@theme`).

## 1. L'idée

Cap Aidant reprend la DA du site du Département du Var (var.fr) et lui donne un coup de fraîcheur, avec une touche humaine.

- **Institutionnel et rassurant** : le magenta de la rubrique Social, des titres en majuscules, une vague blanche sur un paysage varois.
- **Humain et chaleureux** : des traits au feutre dessinés à main levée (comme les maquettes de l'équipe), des notes manuscrites, des post-it. On évite les icônes génériques et les effets « IA » (étincelles, dégradés décoratifs, cartes identiques avec ombre).
- **Simple pour tout le monde** : gros textes, gros boutons, langage courant. La cible inclut des personnes âgées et des personnes qui ne se savent pas aidantes.

Le logo du Département du Var figure en haut à gauche de l'en-tête (`src/assets/logo-departement-var.png`), suivi d'un séparateur puis du logo Cap Aidant : Cap Aidant est présenté comme un outil du Département. On ne modifie pas ce logo (ni couleurs, ni proportions) et on le laisse sur fond blanc.

## 2. Couleurs

### Couleur principale : magenta (rubrique Social)

| Jeton | Hex | Usage |
|---|---|---|
| `magenta-600` | `#b0076c` | Titres, boutons principaux, bulles de l'utilisateur |
| `magenta-700` | `#8e0457` | Liens, texte magenta sur fond clair, survol des boutons |
| `magenta-900` | `#4d0230` | Pied de page |
| `magenta-200` | `#f5b6d8` | Bordures légères, bouton désactivé |
| `magenta-100` | `#fadcec` | Texte clair sur fond magenta |
| `magenta-50` | `#fdf0f7` | Fonds légers (post-it, encadrés) |

### Accents : couleurs des autres rubriques

Une seule couleur d'accent par élément. Elles servent à distinguer (deux solutions de répit, trois promesses de l'assistant), pas à décorer.

| Couleur | Vive | Fond doux | Texte sur fond clair |
|---|---|---|---|
| Orange | `#e2620b` | `#fff1e6` | `#9a3d00` |
| Violet | `#6c35a8` | `#f3ecfb` | `#6c35a8` |
| Jaune | `#f4b400` | `#fff7d9` | `#7a5600` |
| Bleu | `#0a6fb8` | `#e8f3fc` | `#0a6fb8` |
| Rouge | `#d22a3a` | `#fdecee` | `#d22a3a` |
| Vert | `#23703a` | `#e9f6ec` | `#23703a` |

- Le **jaune** est la couleur du feutre : soulignements du logo et du titre, bord des encadrés d'info.
- Le **rouge** est réservé à l'urgence et à la détresse (encadré « Vous n'êtes pas seul(e) », numéros d'urgence).
- La barre fine en haut de page reprend toutes les rubriques, dans l'ordre de var.fr.

### Neutres

| Jeton | Hex | Usage |
|---|---|---|
| `ink` | `#1f1a24` | Texte principal |
| `muted` | `#574f5e` | Texte secondaire |
| `sable` | `#faf6f1` | Fond des sections alternées et des bulles de l'assistant |

### Contrastes vérifiés (WCAG AA : 4,5 pour 1 minimum)

| Texte / fond | Ratio |
|---|---|
| `magenta-600` sur blanc, blanc sur `magenta-600` | 6,8 |
| `magenta-700` sur `magenta-50` | 8,2 |
| `muted` sur blanc / sur `sable` | 7,8 / 7,3 |
| `bleu` sur blanc | 5,3 |
| `vert` sur blanc | 6,1 |
| `rouge` sur blanc | 5,1 |
| `jaune-ink` sur `jaune-soft` | 6,2 |

Ne jamais écrire en jaune vif, en orange vif ou en `magenta-200` sur du blanc : le contraste est trop faible.

## 3. Typographie

| Rôle | Police | Classe | Où |
|---|---|---|---|
| Titres | Barlow Semi Condensed, 700 et 800 | `font-display`, `title-caps` | Titres de section en MAJUSCULES, titres de cartes |
| Texte | Atkinson Hyperlegible, 400 et 700 | `font-sans` (par défaut) | Tout le reste |
| Notes manuscrites | Kalam, 400 et 700 | `font-hand` | Annotations, post-it, numéros d'étapes, sous-titres courts |

- Atkinson Hyperlegible est conçue pour les personnes malvoyantes : c'est le choix d'accessibilité du projet.
- Les **majuscules** sont réservées aux titres de section (`title-caps`), comme sur var.fr. Pas de petites étiquettes en majuscules au-dessus des titres.
- Le manuscrit est un accent : une phrase courte, jamais un paragraphe d'information importante.
- Les polices sont embarquées via `@fontsource` : le site marche hors ligne.

## 4. Éléments graphiques

| Élément | Fichier | Usage |
|---|---|---|
| Paysage varois (collines, mer, pins parasols, lavande) | `components/Landscape.jsx` | Fond du hero et du bandeau de l'assistant. Peut être remplacé par une photo libre de droits. |
| Vague blanche | `components/Wave.jsx` | Bas des visuels, haut du bandeau final |
| Traits au feutre | `components/Doodle.jsx` | `Underline` (soulignement), `Circle` (entourer), `Arrow` (flèche), `Tick` (coche) |
| Logo Cap Aidant | `components/Logo.jsx` | « CAP AIDANT » en majuscules magenta, souligné au feutre jaune |
| Logo du Département | `assets/logo-departement-var.png` | En-tête, à gauche du logo Cap Aidant, lien vers var.fr |

Règles pour les traits au feutre :
- Un ou deux par écran, pour attirer l'œil sur ce qui compte (le bouton « Go ! », la promesse du titre).
- Ils prennent la couleur du texte (`currentColor`) : on les colore avec une classe `text-…`.
- Ils sont décoratifs (`aria-hidden`) : l'information ne doit jamais dépendre d'eux.

`components/Icon.jsx` existe encore mais n'est plus utilisé dans les pages : préférer un mot ou un trait au feutre à une icône.

## 5. Composants

### Boutons
- **Principal** : fond `magenta-600`, texte blanc, en pilule (`rounded-full`), 56 px de haut minimum (`min-h-14`). Exemples : « Go ! », « Envoyer ».
- **Sur fond magenta** : fond blanc, texte `magenta-700` (« Me lancer »).
- **Suggestion** du chat : contour `magenta-600`, fond blanc, 44 px minimum.
- Pas de flèche ni d'icône ajoutée au libellé. Le libellé dit ce qui se passe.

### Cartes et encadrés
- Peu d'ombres. Une carte = fond blanc sur `sable`, ou fond doux d'une couleur d'accent.
- Encadré d'info : bord gauche de couleur (`border-l-4`), titre en `font-display`.
- Encadré d'urgence : bord rouge, texte en gras, toujours avec les numéros 15, 112 et 3114.

### Liens externes
- Libellé souligné, suivi du nom de domaine entre parenthèses : « Voir la Maison des aidants (var.fr) ».
- Ouverture dans un nouvel onglet, annoncée aux lecteurs d'écran (« nouvelle fenêtre »).

## 6. Le chat : réponses visuelles

Une réponse de l'assistant est une liste de **blocs**, rendus par `components/chat/Blocks.jsx` :

| Bloc | Rendu | Champs |
|---|---|---|
| `text` | Paragraphe | `text` |
| `cards` | Grille de cartes avec titre souligné au feutre | `items: [{ title, text, color, link? }]` |
| `compare` | Deux colonnes à comparer (ex. temps libéré / relayage) | `items: [{ title, tag, color, points[] }]` |
| `steps` | Étapes numérotées à la main | `items: [{ title, text, link? }]` |
| `callout` | Encadré coloré | `tone, title, text, link?` |
| `urgent` | Encadré d'urgence rouge | `text` |
| `sources` | « D'où vient cette réponse : » + liens | `keys: ['mda', 'boussole', …]` |
| `quiz` | Questionnaire « Suis-je proche aidant ? » | aucun |

- `color` / `tone` : `magenta`, `orange`, `violet`, `jaune`, `bleu`, `rouge`, `vert`.
- `link` : `{ label, source }`, où `source` est une clé de `data/sources.js` (les 5 sources de `Ressources.md`).
- **Chaque réponse se termine par un bloc `sources`.** On n'invente ni chiffre, ni contact, ni condition d'accès : on renvoie vers la source.

Pour brancher le back, voir `front/README.md` (`VITE_CHAT_API_URL`). Le back peut renvoyer ces mêmes blocs.

## 7. Ton et écriture

- On vouvoie, avec des phrases courtes et des mots du quotidien. Pas de sigles (on écrit « Maison départementale des aidants », pas « MDA »).
- On écrit comme l'aidant parle : « Qui peut rester avec mon mari un après-midi ? », pas « Solutions de répit à domicile ».
- On rassure sans promettre : « Ils dépendent de votre situation. La Maison départementale des aidants vous dit à quoi vous avez droit. »
- On rappelle que l'assistant ne remplace pas un professionnel.
- Les textes du questionnaire viennent de `Orga.md` et doivent être relus par la psychologue de la MDA.

## 8. Accessibilité (RGAA / WCAG AA)

- Taille du texte réglable (A− / A+, de 100 à 140 %), mémorisée sur l'appareil.
- Cibles tactiles de 44 px minimum, boutons principaux de 56 px.
- Focus clavier visible (contour bleu de 3 px).
- Lien « Aller au contenu » en tête de page.
- Conversation annoncée aux lecteurs d'écran (`aria-live`), éléments décoratifs masqués (`aria-hidden`).
- Animations coupées si l'utilisateur l'a demandé (`prefers-reduced-motion`).
- Mobile d'abord : tout est pensé pour un écran de téléphone, puis élargi.

## 9. Organisation du code

```
front/
├── index.html
├── src/
│   ├── main.jsx            polices, routeur (HashRouter)
│   ├── App.jsx             en-tête + routes "/" et "/assistant"
│   ├── index.css           jetons de la charte (@theme)
│   ├── pages/
│   │   ├── Home.jsx        accueil
│   │   └── Assistant.jsx   chat
│   ├── components/
│   │   ├── Header.jsx, Footer.jsx, Logo.jsx
│   │   ├── Landscape.jsx, Wave.jsx, Doodle.jsx
│   │   └── chat/           Blocks.jsx, Quiz.jsx, colors.js
│   ├── lib/
│   │   ├── chat.js         réponses simulées + appel au back
│   │   └── textScale.js    réglage de la taille du texte
│   └── data/sources.js     les 5 sources de référence
└── docs/
    ├── CHARTE.md           ce document
    └── captures/           captures d'écran
```
