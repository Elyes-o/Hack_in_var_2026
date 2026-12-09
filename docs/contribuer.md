# Contribuer

## Qui fait quoi

| Membre | Rôle | Dossiers |
|---|---|---|
| Jérémy Vian | Coordination, lien avec la MDA, chatbot | `back/`, prompt système |
| Mathias Rodrigues | Back | `back/`, `docker-compose.yml`, branchement front ↔ chatbot |
| Elyes Ouahrani | Front | `front/` |
| Soelie Lerch | Données, questions de test, pitch | `data/`, `Pitch.md` |

Le détail de l'organisation et du planning est dans [Orga.md](../Orga.md).

## Branches et pull requests

- `main` contient la version qui marche. On n'y pousse directement que de petites corrections.
- Pour un changement plus important : une branche, puis une pull request vers `main`.
- Une branche fusionnée est supprimée sur GitHub. Pour continuer à travailler, repartir de `main` à jour (`git pull`) plutôt que de la branche fusionnée.
- Avant d'ouvrir une pull request, vérifier qu'elle vise bien `main`.

## Commits

- Messages en français, au présent, qui disent ce que fait le changement : « Ajoute… », « Corrige… », « Rend… ».
- Une première ligne courte, puis le détail en liste si besoin.
- Ne jamais commiter de fichier `.env`, de clé, de mot de passe ou d'adresse d'instance de production.

## Avant de pousser

Pour le front :

```bash
cd front
npm run build
```

Le build doit passer. Pour un changement visible, vérifier l'accueil et l'assistant sur téléphone (375 px), tablette (768 px) et ordinateur, avec le texte à 100 % et à 160 %.

Pour le chatbot : `cd back && npm test && npm run typecheck`, puis repasser les scénarios prioritaires de [data/scenarios-test.md](../data/scenarios-test.md).

Pour les données : relancer `generer_fiches.py`, dont les contrôles doivent passer, puis les tests du back.

## Règles de contenu

- **Langage simple** : phrases courtes, vouvoiement, pas de sigle sans explication.
- **Rien sans source** : une information affichée à un aidant doit venir d'une fiche ou d'une source de [Ressources.md](../Ressources.md).
- **Accessibilité** : un bouton fait au moins 44 px, a un nom lisible par les lecteurs d'écran, et marche au clavier.
- **Typographie française** : espace insécable avant `?`, `!`, `:` et à l'intérieur des guillemets « ».
