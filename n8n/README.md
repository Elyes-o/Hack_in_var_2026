# Workflow n8n du chat Cap Aidant

> Remplacé par le back TypeScript de [back/](../back/) (même prompt, même outil, même mise en forme). À retirer une fois le front basculé sur le nouveau back.

Le workflow « Cap Aidant – chat du front » tourne sur le n8n de Nova (`p3Tkbzam9oDaghzg`).
Le chat du front (page Assistant) l'appelle via `VITE_CHAT_API_URL` :

```
POST https://<instance-n8n>/webhook/cap-aidant   { message, sessionId }
→ { blocks, followups }
```

L'adresse réelle de l'instance n'est pas écrite ici : elle se règle dans `front/.env.local`
(non versionné) et se demande à l'équipe.

Chaîne : Webhook → Préparer la question → Assistant Cap Aidant (Qwen4 servi par ninfer,
mémoire par `sessionId`, outil `chercher_fiches`) → Mettre en forme pour le front → Répondre au front.

| Fichier | Contenu |
|---|---|
| `preparer.js` | Code du nœud « Préparer la question » : les fiches (générées), le prompt système, l'empreinte `fichesEmpreinte` |
| `outil.js` | Code de l'outil `chercher_fiches` : besoins → catégories, filtre par commune, 5 fiches au plus |
| `forme.js` | Code du nœud « Mettre en forme pour le front » : cartes et sources construites depuis les fiches, message d'urgence fixe |
| `maj-fiches.py` | Injecte `data/base-connaissances/fiches.json` dans `preparer.js` et recopie les trois codes dans `cap-aidant.workflow.ts` |
| `cap-aidant.workflow.ts` | Le workflow complet (Workflow SDK de n8n) |

La version qui fait foi est celle de n8n. Après une modification dans n8n, recopier le code ici.

## Les fiches

Les fiches viennent de [data/base-connaissances/fiches.json](../data/base-connaissances/fiches.json)
(une fiche = une page source vérifiée). Le modèle ne voit que les fiches renvoyées par `chercher_fiches`,
et le front n'affiche que des cartes et des sources construites depuis ces fiches.

Pour changer les fiches :

1. modifier `data/base-connaissances/generer_fiches.py`, puis lancer `python3 generer_fiches.py fiches.json` dans ce dossier ;
2. lancer `python3 n8n/maj-fiches.py` depuis la racine du dépôt : il met à jour `preparer.js` et
   `cap-aidant.workflow.ts`, et affiche l'empreinte attendue ;
3. coller `preparer.js` dans le nœud « Préparer la question » de n8n ;
4. lancer une exécution de test et vérifier que `fichesEmpreinte` (sortie de « Préparer la question ») est égale à l'empreinte affichée.

Une nouvelle source doit avoir sa `cle` dans `SRC` (`generer_fiches.py`) et dans `front/src/data/sources.js`.
