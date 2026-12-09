# Installation

## Prérequis

| Outil | Version | Pour |
|---|---|---|
| Node.js | 24 ou plus | Le front et le back (le back exécute directement ses fichiers TypeScript) |
| npm | fourni avec Node | Les dépendances |
| Docker et Docker Compose | récents | Le back en conteneur (facultatif) |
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

## 2. Le back en local

Le back a besoin du modèle servi par ninfer et de sa clé (dans Infisical).

```bash
cd back
npm install
cp .env.example .env   # renseigner NINFER_URL et NINFER_API_KEY
npm run dev            # relance à chaque modification
```

Le back répond sur `http://localhost:8080/api/chat`. Vérifier qu'il tourne : `curl http://localhost:8080/sante`.

Avec Docker, depuis la racine du dépôt : `docker compose up -d back`. Il lit `back/.env` ; `NINFER_URL` doit alors être une adresse de ninfer joignable depuis le conteneur.

Le détail du code est dans [Chatbot](chatbot.md).

## 3. Relier le front au chatbot

Créer `front/.env.local` (ce fichier n'est pas versionné) :

```
VITE_CHAT_API_URL=http://localhost:8080/api/chat
```

Relancer `npm run dev`. Le message sous le bandeau de l'assistant passe de « Version de démonstration » à « Réponses rédigées par une IA ».

## Variables d'environnement

| Variable | Où | Défaut | Rôle |
|---|---|---|---|
| `VITE_CHAT_API_URL` | `front/.env.local` | vide | Adresse du back (`…/api/chat`). Vide : réponses de démonstration. Elle est aussi ajoutée à la CSP de la version publiée. |
| `NINFER_URL` | `back/.env` | — | Adresse de l'API de ninfer, par exemple `http://127.0.0.1:18080/v1` |
| `NINFER_API_KEY` | `back/.env` | — | Clé de ninfer (dans Infisical, jamais dans le dépôt) |
| `NINFER_MODELE` | `back/.env` | `qwen4-35b-a3b` | Modèle à utiliser |
| `ORIGINES` | `back/.env` | `http://localhost:5173` | Adresses du site autorisées à appeler le back, séparées par des virgules |
| `PORT` | `back/.env` | `8080` | Port du back |
| `REQUETES_PAR_MINUTE` | `back/.env` | `20` | Requêtes permises par adresse et par minute |
| `CONFIANCE_PROXY` | `back/.env` | `false` | `true` derrière un reverse proxy : l'adresse du client est lue dans `X-Forwarded-For` |

Le back refuse de démarrer si un réglage manque ou est invalide, et dit lequel.

## Problèmes courants

| Symptôme | Cause probable | Solution |
|---|---|---|
| `Configuration invalide` au démarrage du back | `back/.env` absent ou incomplet | `cp back/.env.example back/.env`, puis renseigner la clé |
| Le chat répond toujours la même chose | `VITE_CHAT_API_URL` vide, ou back injoignable | Vérifier `front/.env.local`, relancer `npm run dev`, regarder la console du navigateur (« API indisponible ») |
| « Je n'ai pas réussi à préparer une réponse » | ninfer injoignable ou trop lent | Regarder le journal du back (« le modèle n'a pas répondu ») et `NINFER_URL` |
| Erreur CORS dans la console | L'origine du front n'est pas autorisée | Ajouter l'adresse du front à `ORIGINES` dans `back/.env` |
| `Found another Vite dev process` | Un serveur de dev tourne déjà | Utiliser celui-là, ou l'arrêter avant d'en relancer un |
| L'audio ne se joue pas | Fichier absent de `front/public/audio/` | Le front se rabat sur la voix du navigateur ; voir [Front](front.md#voix) pour régénérer |
