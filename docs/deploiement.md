# Déploiement

Tout le site se lance avec Docker Compose, depuis la racine du dépôt :

```bash
cp .env.example .env    # puis le remplir (voir plus bas)
docker compose build
docker compose up -d
```

| Service | Rôle |
|---|---|
| `web` | nginx, construit depuis [`front/`](../front/) : le site sur `/`, branché sur le back ; une version en réponses simulées sur `/secours/`, qui marche même si le back ou le modèle est en panne. Il relaie `/api/` vers le back : site et API ont la même adresse, sans réglage CORS. Local : http://localhost:8090. |
| `back` | Le chatbot ([`back/`](../back/)). Aucun port publié : seul `web` l'appelle. Il joint ninfer par `host.docker.internal:18080`. |
| `tunnel` | Profil `tunnel` seulement. Le tunnel Cloudflare qui publie `web` sur l'adresse publique, en HTTPS. |

Le projet compose s'appelle `cap-aidant` : sur la machine qui publie le site, `docker compose up -d` remplace les conteneurs de la version précédente au lieu d'en lancer une seconde.

## Le fichier `.env`

Modèle : [`.env.example`](../.env.example). Il n'est jamais commité.

| Variable | Rôle |
|---|---|
| `NINFER_API_KEY` | Clé de ninfer (Infisical). Sans elle, le back refuse de démarrer. |
| `NINFER_URL` | Adresse de ninfer vue depuis le conteneur (par défaut `http://host.docker.internal:18080/v1`) |
| `SITE_URL` | Adresse publique du site |
| `PORT_WEB` | Port local du site (par défaut 8090) |
| `COMPOSE_PROFILES=tunnel` | Lance aussi le tunnel, sur la machine qui publie le site |
| `CLOUDFLARE_TUNNEL_ID`, `CLOUDFLARE_CREDENTIALS` | Identifiant du tunnel et chemin de son fichier d'identifiants (hors du dépôt) |

## Ce qui est déjà en place

- **HTTPS** : assuré par Cloudflare.
- **En-têtes de sécurité** posés par nginx ([`front/nginx.conf`](../front/nginx.conf)) : `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`. La CSP est dans la page, ajoutée au build.
- **Limite de requêtes par personne** : nginx transmet au back l'adresse donnée par Cloudflare (`CF-Connecting-IP`), et le back n'accepte que celle-là.
- **Fichiers en cache** : les fichiers à nom haché (`assets/`) sont gardés 7 jours ; le reste est revérifié à chaque visite.

## Avant d'ouvrir le chat au public

- [ ] `SITE_URL` réglé sur l'adresse publique.
- [ ] Clé de ninfer lue dans Infisical, jamais écrite dans le dépôt.
- [ ] Tests passés (`cd back && npm test`) et scénarios prioritaires rejoués avec les fiches en place.
- [ ] Message d'urgence validé par la psychologue de la MDA.
- [ ] `Strict-Transport-Security` activé dans Cloudflare.

La liste complète des points de sécurité restants est dans [Sécurité et RGPD](securite-rgpd.md#ce-qui-reste-à-faire).

## Revenir en arrière

`docker compose down`, puis relancer la version précédente depuis son propre dossier (`docker compose up -d`). Pendant une panne du chatbot, la version de secours reste sur `/secours/`.

## Après la mise en ligne

- Tester les scénarios prioritaires de [data/scenarios-test.md](../data/scenarios-test.md) sur la version en ligne.
- Tester sur un vrai téléphone et une vraie tablette, avec le texte agrandi.
- Vérifier la lecture à voix haute sur iPhone et Android.
- Prévoir qui relit et met à jour les fiches, et à quel rythme.
