# Feuille de route

Ce qui reste à faire après le hackathon, par ordre de priorité. État au 10 décembre 2026.

## 1. Corriger ce que les tests ont relevé

Le [rapport de tests par personas](../Rapport-tests-personas-2026-12-09.md) a relevé des problèmes sur la version du 9 décembre. Où ils en sont :

| Priorité | Problème | État | Où |
|---|---|---|---|
| Bloquant | La FAQ promettait que les messages « restent sur l'appareil » alors qu'ils partent vers le chatbot | **Corrigé** : le texte dépend du mode (démonstration ou chatbot branché), et les coordonnées sont masquées avant l'envoi | `front/src/pages/Home.jsx`, `front/src/lib/chat.js` |
| Bloquant | En crise, sur téléphone, les numéros d'urgence sortaient de l'écran | **En partie corrigé** : le bloc d'urgence est en tête de la réponse et l'écran se place au début de la réponse. **Reste à faire** : masquer les suggestions ordinaires et le questionnaire en cas de crise, et proposer de vrais boutons « Appeler le 3114 », « Appeler le 15 » | `front/src/pages/Assistant.jsx`, `back/src/forme.ts` |
| Bloquant | Conduite de crise non validée | **À faire** : faire valider le texte et les numéros par la psychologue de la MDA, et y ajouter le 3977 (maltraitance) | `back/src/forme.ts` |
| Bloquant | Le sigle APA mal développé (« allocation aux adultes handicapés »…) | **À faire** : règle dans le prompt pour ne développer un sigle qu'avec le libellé exact d'une fiche, et fiche officielle sur l'APA | `back/src/prompt.ts`, `data/base-connaissances/` |
| Important | Enfant aidé : hors périmètre de la MDA, orientation MDPH peu claire (T08) | **À faire** | `back/src/prompt.ts` |
| Moyen | Barre du bas trop haute (suggestions + saisie) | **Corrigé** : les suggestions sont dans la conversation, la barre du bas ne garde que la saisie | `front/src/pages/Assistant.jsx` |
| Moyen | Questionnaire proposé presque à chaque réponse | **À faire** : ne le proposer que si la personne ne se dit pas aidante | `back/src/prompt.ts` |
| Moyen | Mots de détresse incomplets (« me tuer », « plus envie de vivre », violence, maltraitance) | **À faire** | `back/src/forme.ts` |
| Moyen | Un numéro inventé par le modèle dans un paragraphe ne serait pas bloqué | **À faire** : ne laisser passer que les numéros des fiches et les numéros d'urgence | `back/src/forme.ts` |
| Faible | Boutons A− / A+ : le texte visible n'est pas dans leur nom accessible | **À faire** : « A− Réduire la taille du texte », « A+ Agrandir la taille du texte » | `front/src/components/Header.jsx` |

## 2. Fonctionnalités envisagées

Ce sont des propositions, à valider avec la MDA avant de les construire.

### Pour l'aidant

| Fonctionnalité | Ce que ça apporte | Effort |
|---|---|---|
| **Récapitulatif à emporter** | Un bouton sous chaque réponse pour l'imprimer en gros caractères, l'envoyer par SMS ou par e-mail. Beaucoup d'aidants âgés préfèrent un papier près du téléphone. Sans compte, tout dans le navigateur | Faible |
| **Près de chez moi** | Choisir sa commune et voir ses ressources locales (CLIC, permanence de la MDA, café des aidants), avec une carte. Les fiches contiennent déjà les communes couvertes | Moyen |
| **Être rappelé par la MDA** | Un formulaire très court (prénom, téléphone, moment pour rappeler) transmis à la MDA. Le passage le plus direct vers un humain. À cadrer avec le Département : où arrivent les demandes, combien de temps on les garde | Moyen |
| **Agenda des cafés et ateliers** | Les prochaines dates (café des aidants, sophrologie, formations), avec « Ajouter à mon agenda » | Faible, si la MDA fournit les dates |
| **Faire le point sur sa fatigue** | Trois questions après « Suis-je aidant ? », qui orientent vers « J'aide, je m'évalue », la psychologue ou le répit. À valider par la psychologue | Faible |
| **Version facile à lire (FALC)** | Un bouton qui passe les réponses en phrases très courtes, pour les personnes qui lisent difficilement | Moyen |
| **Les moments clés** | Des parcours tout prêts : « Mon proche sort de l'hôpital », « On vient d'annoncer un diagnostic », « Je dois partir quelques jours » | Moyen |

### Pour la Maison des aidants

| Fonctionnalité | Ce que ça apporte | Effort |
|---|---|---|
| **« Cette réponse vous a aidé ? »** | Oui ou non sous chaque réponse, sans rien collecter d'autre : repère les réponses à améliorer | Faible |
| **Tableau de bord anonyme** | Sujets demandés, questions sans réponse, communes citées, sans donnée personnelle : la base de la gouvernance des fiches | Moyen |
| **Espace de mise à jour des fiches** | La MDA modifie elle-même les fiches, avec une date de vérification et une alerte quand une fiche n'a pas été revue depuis 6 mois | Important |

### Pour toucher les aidants qui ne se savent pas aidants

| Fonctionnalité | Ce que ça apporte | Effort |
|---|---|---|
| **Kit de diffusion** | Affiche et carte avec QR code pour les médecins, pharmacies, CCAS et mairies ; petit bloc à intégrer sur var.fr | Faible |

## 3. Décisions à prendre avec le Département

- **Gouvernance des fiches** : qui les relit, à quel rythme, avec quelle source pour chaque donnée locale ([KickOff.md](../KickOff.md), question Q4).
- **RGPD** : responsable de traitement, base légale, page « Confidentialité » ([Sécurité et RGPD](securite-rgpd.md#le-rgpd-en-pratique)).
- **Hébergement du modèle** : où sont traitées les questions, et ce qui est conservé.
- **Lien avec le schéma départemental de l'autonomie 2027-2031** (Cap'Autonomie V.A.R, « Vivre autonomes et reliés ») : comment Cap Aidant s'inscrit dans ses actions.
