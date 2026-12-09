# Déploiement

Pendant le hackathon, la démo tourne en local. Cette page décrit ce qu'il faut pour une mise en ligne réelle.

## Le site

Le front est un site statique.

```bash
cd front
echo "VITE_CHAT_API_URL=https://<instance-n8n>/webhook/cap-aidant" > .env.local
npm ci
npm run build
```

Le dossier `front/dist` se dépose sur n'importe quel hébergement statique (serveur web, hébergeur de sites statiques). Grâce au routage par `#`, aucune règle de réécriture n'est nécessaire.

L'adresse du webhook est inscrite dans le code publié **et** dans la CSP au moment du build : il faut reconstruire le site si elle change.

Vérifier la version publiée en local avant de la déposer :

```bash
npm run preview    # http://localhost:4173, avec la CSP de production
```

### En-têtes à ajouter sur le serveur

Certaines protections ne peuvent pas être posées depuis la page elle-même :

| En-tête | Valeur | Rôle |
|---|---|---|
| `Strict-Transport-Security` | `max-age=31536000` | Toujours en HTTPS |
| `X-Frame-Options` | `DENY` | Empêche d'intégrer le site dans une autre page (hameçonnage) |
| `Content-Security-Policy` | `frame-ancestors 'none'` | Même chose, version moderne |
| `X-Content-Type-Options` | `nosniff` | Le navigateur respecte les types de fichiers |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Déjà posé dans la page, à doubler côté serveur |

Exemple pour nginx :

```nginx
add_header Strict-Transport-Security "max-age=31536000" always;
add_header X-Frame-Options "DENY" always;
add_header Content-Security-Policy "frame-ancestors 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
```

## L'instance n8n

Avant d'ouvrir le chat au public :

- [ ] HTTPS devant n8n (reverse proxy), et `WEBHOOK_URL` réglé sur l'adresse publique.
- [ ] Limite de requêtes par adresse IP sur `/webhook/cap-aidant` dans le reverse proxy.
- [ ] Option « Allowed Origins » du nœud Webhook limitée à l'adresse du site.
- [ ] `N8N_CORS_ORIGIN` limité à l'adresse du site.
- [ ] `EXECUTIONS_DATA_SAVE_ON_SUCCESS=none`, `EXECUTIONS_DATA_PRUNE=true`, `EXECUTIONS_DATA_MAX_AGE` court.
- [ ] Version de n8n fixée, et mise à jour suivie.
- [ ] Workflow actif, empreinte des fiches vérifiée (voir [Chatbot](chatbot.md#mettre-à-jour-les-fiches)).
- [ ] Message d'urgence validé par la psychologue de la MDA.

La liste complète des points de sécurité restants est dans [Sécurité et RGPD](securite-rgpd.md#ce-qui-reste-à-faire).

## Après la mise en ligne

- Tester les scénarios prioritaires de [data/scenarios-test.md](../data/scenarios-test.md) sur la version en ligne.
- Tester sur un vrai téléphone et une vraie tablette, avec le texte agrandi.
- Vérifier la lecture à voix haute sur iPhone et Android.
- Prévoir qui relit et met à jour les fiches, et à quel rythme.
