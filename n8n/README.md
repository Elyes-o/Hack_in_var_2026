# Workflow n8n du chat Cap Aidant

Le workflow « Cap Aidant – chat du front » tourne sur le n8n de Nova (`p3Tkbzam9oDaghzg`).
Le chat du front (page Assistant) l'appelle via `VITE_CHAT_API_URL` :

```
POST https://n8n.nova.adicens.com/webhook/cap-aidant   { message, sessionId }
→ { blocks, followups }
```

Chaîne : Webhook → Préparer la question → Assistant Cap Aidant (Qwen4 servi par ninfer,
mémoire par `sessionId`, outil `chercher_fiches`) → Mettre en forme pour le front → Répondre au front.

| Fichier | Contenu |
|---|---|
| `preparer.js` | Code du nœud « Préparer la question » : les fiches, le prompt système, le schéma JSON de la réponse |
| `outil.js` | Code de l'outil `chercher_fiches` |
| `forme.js` | Code du nœud « Mettre en forme pour le front » : cartes construites depuis les fiches, message d'urgence fixe |
| `cap-aidant.workflow.ts` | Le workflow complet (Workflow SDK de n8n) |

La version qui fait foi est celle de n8n. Après une modification dans n8n, recopier le code ici.

Pour ajouter une fiche : l'ajouter dans `FICHES` (nœud « Préparer la question »). Son `id` entre
automatiquement dans le schéma, donc le modèle ne peut citer que des fiches de cette liste.
