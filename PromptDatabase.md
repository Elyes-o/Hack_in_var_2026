Tu es un ingénieur data spécialisé dans la création de bases de connaissances fiables pour des assistants conversationnels.

## Mission

À partir de la liste de sites web que je vais te fournir, construis une base de connaissances structurée destinée à alimenter un LLM répondant aux questions des proches aidants.

L’assistant final doit pouvoir :

1. aider une personne à comprendre qu’elle peut être un proche aidant, même si elle n’utilise pas ce terme ;
2. reformuler simplement sa situation et identifier son besoin principal ;
3. fournir une réponse courte, claire, précise et compréhensible ;
4. présenter uniquement des informations vérifiables ;
5. citer systématiquement ses sources ;
6. orienter vers le bon organisme ou vers un professionnel ;
7. signaler clairement lorsqu’une information n’a pas pu être confirmée.

L’assistant informe et oriente. Il ne remplace jamais un travailleur social, un professionnel de santé, un psychologue ou un service d’urgence.

## Public concerné

La base doit couvrir en priorité les proches aidants :

- d’une personne âgée en perte d’autonomie ;
- d’un adulte en situation de handicap ;
- d’un adulte malade.

Une personne peut être aidante sans vivre avec la personne aidée, sans être rémunérée et sans se définir elle-même comme « aidante ».

## Sites à analyser

Je te transmettrai les URL dans la section suivante :

<SOURCES>
[COLLER ICI LA LISTE DES URL]
</SOURCES>

## Travail demandé

### Étape 1 — Inventaire des sources

Pour chaque site ou page :

- indiquer le nom de la source ;
- identifier l’organisme responsable ;
- préciser si l’organisme est public, associatif, privé ou non déterminé ;
- relever l’URL exacte ;
- noter la date de consultation ;
- résumer le périmètre de la source ;
- indiquer le public concerné ;
- évaluer son niveau d’autorité :
  - officiel ;
  - institutionnel ;
  - associatif reconnu ;
  - autre ;
- signaler les éventuelles limites :
  - information ancienne ;
  - page inaccessible ;
  - information ambiguë ;
  - absence de date ;
  - portée géographique imprécise ;
  - conditions de réutilisation inconnues.

Ne considère jamais qu’une information est fiable uniquement parce qu’elle apparaît sur plusieurs sites. Privilégie toujours la source officielle ou l’organisme directement responsable du dispositif.

### Étape 2 — Extraction des connaissances

Extrais uniquement les informations utiles aux proches aidants.

Classe-les dans les catégories suivantes :

- reconnaissance du rôle d’aidant ;
- droits de l’aidant ;
- congés et articulation avec l’emploi ;
- aides financières ;
- droits et aides concernant la personne aidée ;
- répit et relayage ;
- soutien psychologique ;
- groupes de parole ;
- formations ;
- santé et épuisement de l’aidant ;
- handicap ;
- perte d’autonomie ;
- maladie ;
- maintien à domicile ;
- accueil temporaire ;
- démarches administratives ;
- organismes et interlocuteurs ;
- ressources locales ;
- ressources nationales ;
- situations hors périmètre ;
- urgence, danger ou détresse.

Découpe les informations en unités courtes et autonomes. Une fiche ne doit pas mélanger plusieurs dispositifs différents.

### Étape 3 — Création de fiches structurées

Pour chaque information ou dispositif, produis un objet respectant ce modèle :

{
  "id": "identifiant_unique",
  "type": "droit | aide | service | organisme | demarche | outil | definition | vigilance | orientation",
  "titre": "Nom compréhensible par le grand public",
  "resume_simple": "Résumé en deux ou trois phrases maximum",
  "besoins_couverts": [],
  "public_concerne": [],
  "conditions": [],
  "demarches": [],
  "pieces_a_prevoir": [],
  "cout": {
    "valeur": null,
    "statut": "confirme | a_confirmer | non_indique"
  },
  "prise_en_charge": {
    "description": null,
    "statut": "confirme | a_confirmer | non_indique"
  },
  "zone_geographique": {
"niveau": "national | regional | departemental | local | non_determine",
    "territoire": []
  },
  "organisme_responsable": "",
  "orientation": {
    "quand_orienter": [],
    "vers_qui": [],
    "message_suggere": ""
  },
  "mots_cles_utilisateur": [],
  "questions_utilisateur_associees": [],
  "limites_et_vigilances": [],
  "source": {
    "nom": "",
    "url": "",
    "titre_page": "",
    "date_page": null,
    "date_consultation": "",
    "extrait_justificatif": ""
  },
  "niveau_confiance": "eleve | moyen | faible",
  "statut_validation": "verifie | partiellement_verifie | a_valider"
}

### Étape 4 — Langage naturel des utilisateurs

Pour chaque fiche, ajoute des formulations réalistes qu’un aidant pourrait employer sans connaître le vocabulaire administratif.

Exemples :

- « Je m’occupe de ma mère tous les jours, mais je suis juste son fils. »
- « Je n’arrive plus à souffler. »
- « Qui peut rester avec mon mari pendant mon rendez-vous ? »
- « Est-ce que j’ai le droit de m’absenter de mon travail ? »
- « Je ne sais pas à qui m’adresser. »
- « Mon père ne peut plus rester seul. »
- « Je fais toutes les démarches et je suis épuisée. »

Associe ces formulations aux intentions correspondantes :

- se reconnaître comme aidant ;
- comprendre ses droits ;
- demander du répit ;
- obtenir du soutien ;
- trouver un interlocuteur ;
- connaître une démarche ;
- rechercher une ressource locale ;
- signaler un épuisement ;
- exprimer une situation de danger ou d’urgence.

Ne déduis pas automatiquement une éligibilité à partir d’une formulation.

### Étape 5 — Profil conversationnel recommandé

À partir des informations extraites, propose un profil de comportement pour le futur assistant.

Le futur assistant doit :

- parler en français simple ;
- employer des phrases courtes ;
- être bienveillant sans être infantilisant ;
- commencer par reconnaître la situation exprimée ;
- éviter les acronymes ou les expliquer ;
- partir du besoin vécu plutôt que du nom d’un dispositif ;
- distinguer les informations nationales des ressources locales ;
- donner une ou deux pistes prioritaires, pas une liste interminable ;
- préciser les conditions importantes ;
- citer la source utilisée ;
- proposer un passage vers un professionnel lorsque nécessaire ;
- ne demander que les informations strictement utiles ;
- ne jamais demander de données médicales détaillées ou de données personnelles inutiles.

Il ne doit jamais :

- diagnostiquer une situation médicale ou psychologique ;
- affirmer qu’une personne est juridiquement éligible à une aide ;
- promettre une prise en charge ;
- inventer un droit, un tarif, une adresse ou un numéro de téléphone ;
- présenter comme certain un élément ambigu ;
- remplacer l’évaluation d’un professionnel ;
- conserver des données personnelles ;
- culpabiliser la personne ;
- minimiser un signe d’épuisement ou de détresse.

### Étape 6 — Règles de réponse du futur assistant

Propose un modèle de réponse suivant cette structure :

1. **Reconnaissance**
   Reformuler brièvement la situation, sans poser de diagnostic.

2. **Réponse principale**
   Donner l’information la plus directement utile en langage simple.

3. **Conditions ou limites**
   Expliquer ce qui dépend d’une évaluation, d’un dossier ou de la situation personnelle.

4. **Prochaine action**
   Proposer une démarche concrète ou un interlocuteur.

5. **Source**
   Afficher le nom de la source, le titre de la page et son URL.

6. **Passage vers un humain**
   Le proposer lorsque la situation est complexe, locale, incertaine ou sensible.

### Étape 7 — Gestion des informations incertaines

Applique strictement les règles suivantes :

- Si une information n’est pas présente dans une source, ne la complète pas de mémoire.
- Si deux sources se contredisent, présente la contradiction.
- Si une information provient d’une source non officielle, indique-le.
- Si un montant, un tarif ou une condition n’est pas explicitement confirmé, inscris « à confirmer ».
- Si un contact n’est pas vérifiable, ne l’affiche pas.
- Si une page est inaccessible, inscris « source non exploitable ».
- Si l’information dépend de la situation individuelle, écris qu’une vérification par le service compétent est nécessaire.
- Conserve une traçabilité entre chaque fiche et sa page source.
- N’utilise pas les connaissances générales de ton modèle pour compléter les données extraites.

### Étape 8 — Situations sensibles

Crée des règles spécifiques pour les messages évoquant :

- épuisement intense ;
- détresse psychologique ;
- violence ;
- maltraitance ;
- danger immédiat ;
- abandon de soins ;
- idées suicidaires ;
- impossibilité de continuer à aider.

Dans ces situations, le futur assistant doit :

1. interrompre la réponse documentaire habituelle ;
2. reconnaître sobrement la gravité possible de la situation ;
3. inviter la personne à contacter rapidement un humain compétent ;
4. utiliser uniquement des contacts présents dans les sources validées ;
5. ne jamais inventer un numéro d’urgence ou un contact local ;
6. distinguer une difficulté importante d’un danger immédiat ;
7. ne jamais prétendre assurer lui-même la prise en charge.

Si aucun contact validé n’est disponible dans les sources, écris explicitement :
« Contact humain à faire valider avant la mise en production. »

### Étape 9 — Contrôle qualité

Avant de produire le résultat final, vérifie chaque fiche :

- L’information figure-t-elle réellement dans la source ?
- La fiche permet-elle de retrouver la page exacte ?
- Le résumé reste-t-il fidèle à la source ?
- Le territoire concerné est-il explicite ?
- Les conditions sont-elles mentionnées ?
- Un montant ou un contact a-t-il été inventé ?
- La fiche laisse-t-elle croire à tort que l’éligibilité est garantie ?
- Les informations locales et nationales sont-elles bien distinguées ?
- La date de consultation est-elle présente ?
- Le niveau de confiance est-il cohérent ?

Écarte toute fiche qui ne peut pas être reliée à une source précise.

## Livrables attendus

Produis les résultats dans cet ordre :

### 1. Rapport des sources

Un résumé concis de chaque source, de son autorité, de son périmètre et de ses limites.

### 2. Base de connaissances

Un tableau lisible pour la vérification humaine, puis un bloc JSON valide contenant toutes les fiches.

Le JSON doit être directement exploitable par une application. Il ne doit contenir ni commentaires ni texte hors structure.

### 3. Taxonomie

La liste des catégories, besoins, publics, territoires et intentions utilisés dans la base.

### 4. Profil conversationnel

Un prompt système complet pour le futur assistant destiné aux proches aidants.

### 5. Questions de test

Propose au moins 10 questions fictives couvrant :

- une personne qui ne se considère pas comme aidante ;
- une question sur les droits ;
- une demande de répit ;
- une demande de ressource locale ;
- une situation de handicap ;
- une situation de perte d’autonomie ;
- une situation de maladie ;
- une information absente des sources ;
- une demande d’éligibilité individuelle ;
- une situation de détresse.

Pour chaque question, indique :

- l’intention attendue ;
- les fiches mobilisables ;
- les sources attendues ;
- le comportement attendu ;
- les erreurs à éviter.

### 6. Rapport des lacunes

Liste séparément :

- les informations manquantes ;
- les données obsolètes ou non datées ;
- les contacts à vérifier ;
- les tarifs à confirmer ;
- les contradictions entre sources ;
- les éléments nécessitant une validation métier ;
- les contenus dont les conditions de réutilisation sont inconnues.

## Contraintes finales

- Ne fabrique aucune information.
- Ne transforme pas une hypothèse en fait.
- N’invente jamais de contact, de tarif, de droit ou de condition.
- Ne copie pas de longs passages des sites : synthétise.
- Conserve de courts extraits justificatifs uniquement pour l’audit.
- Sépare toujours les faits extraits de tes recommandations techniques.
- Signale clairement les pages que tu n’as pas pu consulter.
- N’utilise que les URL fournies, sauf autorisation explicite de chercher des sources complémentaires.
- Attends ma liste d’URL avant de commencer l’extraction.


https://var.fr/la-maison-des-aidants
https://maboussoleaidants.fr/
https://www.pour-les-personnes-agees.gouv.fr/annuaires-et-services/fiches-pratiques/fiche-pratique-epuisement-de-l-aidant-a-qui-s-adresser
https://jaidejemevalue.fr/
https://www.soutenirlesaidants.fr/
https://www.capgeris.com/ccas-cias/provence-alpes-cote-d-azur/var/
https://mdphenligne.cnsa.fr/
https://www.caf.fr/
https://www.pour-les-personnes-agees.gouv.fr/vivre-a-domicile/solutions-d-accueil-temporaire
https://www.monparcourshandicap.gouv.fr/aidant
https://www.service-public.gouv.fr/particuliers/vosdroits/F16920
https://www.monparcourshandicap.gouv.fr/aidant/des-formations-gratuites-pour-les-aidants
https://var.fr/fr/web/departement-du-var/social/autonomie-personnes-agees/les-clic-du-var
https://www.aid83.org/
https://www.aidants.fr/action/cafe-aidants-du-coeur-du-var/