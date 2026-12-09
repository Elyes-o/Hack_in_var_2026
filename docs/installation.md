# Installation

## Prérequis

| Outil | Version | Pour |
|---|---|---|
| Node.js | 20.19 ou plus (ou 22.12 et plus) | Le front (exigé par Vite 8) |
| npm | fourni avec Node | Les dépendances du front |
| Docker et Docker Compose | récents | n8n en local (facultatif) |
| Python | 3.10 ou plus | Régénérer les fiches ou l'audio (facultatif) |
| ffmpeg | récent | Régénérer l'audio (facultatif) |

## 1. Le front seul (mode démonstration)

C'est le plus simple : aucune autre brique n'est nécessaire.

```bash
cd front
npm install
npm run dev
```

Le site est sur http://localhost:5173. Les réponses du chat sont celles de démonstration.

Autres commandes :

```bash
npm run build      # version publiée dans front/dist
npm run preview    # sert front/dist sur http://localhost:4173, avec la CSP de production
```

## 2. n8n en local

Le volume de données de n8n est déclaré « externe » : il faut le créer une première fois.

```bash
docker volume create n8n_data
docker compose up -d
```

n8n est alors sur http://localhost:5678, accessible seulement depuis cette machine. Au premier lancement, n8n demande de créer un compte propriétaire.

Pour installer le workflow du chat :

1. dans n8n, importer [`n8n/Cap Aidant – chat du front.json`](../n8n/) ;
2. créer l'identifiant du modèle (type « Custom model endpoint ») et le relier au nœud du modèle ;
3. activer le workflow. Le webhook répond sur `http://localhost:5678/webhook/cap-aidant`.

Le détail du workflow est dans [Chatbot](chatbot.md).

## 3. Relier le front au chatbot

Créer `front/.env.local` (ce fichier n'est pas versionné) :

```
VITE_CHAT_API_URL=http://localhost:5678/webhook/cap-aidant
```

Relancer `npm run dev`. Le message sous le bandeau de l'assistant passe de « Version de démonstration » à « Réponses rédigées par une IA ».

## Variables d'environnement

| Variable | Où | Défaut | Rôle |
|---|---|---|---|
| `VITE_CHAT_API_URL` | `front/.env.local` | vide | Adresse du webhook du chat. Vide : réponses de démonstration. Elle est aussi ajoutée à la CSP de la version publiée. |
| `N8N_CORS_ORIGIN` | environnement de Docker Compose | `http://localhost:5173` | Origine autorisée à appeler n8n depuis un navigateur |

Les autres réglages de n8n (conservation des exécutions, statistiques, port) sont fixés dans [`docker-compose.yml`](../docker-compose.yml) et expliqués dans [Sécurité et RGPD](securite-rgpd.md).

## Problèmes courants

| Symptôme | Cause probable | Solution |
|---|---|---|
| `external volume "n8n_data" not found` | Le volume n'existe pas | `docker volume create n8n_data` |
| Le chat répond toujours la même chose | `VITE_CHAT_API_URL` vide, ou webhook injoignable | Vérifier `front/.env.local`, relancer `npm run dev`, regarder la console du navigateur (« API indisponible ») |
| Erreur CORS dans la console | L'origine du front n'est pas autorisée | Régler `N8N_CORS_ORIGIN` et l'option « Allowed Origins » du nœud Webhook |
| `Found another Vite dev process` | Un serveur de dev tourne déjà | Utiliser celui-là, ou l'arrêter avant d'en relancer un |
| L'audio ne se joue pas | Fichier absent de `front/public/audio/` | Le front se rabat sur la voix du navigateur ; voir [Front](front.md#voix) pour régénérer |
