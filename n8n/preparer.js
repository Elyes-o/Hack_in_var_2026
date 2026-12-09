// Données et consignes du chat Cap Aidant. Les fiches sont à compléter par Soelie
// (format : id, nom, organisme, besoins, description, zone, url, source).
const body = $input.first().json.body || {};
const message = String(body.message || "").slice(0, 2000).trim();
const sessionId = String(body.sessionId || "anonyme").slice(0, 100);

const MDA = "https://var.fr/la-maison-des-aidants";
const FICHES = [
  { id: "mda", nom: "Maison départementale des aidants", organisme: "Département du Var", besoins: ["parler", "droits", "repit", "formation", "epuisement"], description: "Le lieu du Département pour les proches aidants : accompagnement social et psychologique, cafés des aidants, formations, activités de répit.", zone: "Var", url: MDA, source: "mda" },
  { id: "cafe-aidants", nom: "Cafés des aidants", organisme: "Maison départementale des aidants", besoins: ["parler", "epuisement"], description: "Des groupes de parole pour échanger entre aidants sur les difficultés du quotidien, animés par une assistante sociale et une psychologue.", zone: "Var", url: MDA, source: "mda" },
  { id: "temps-libere", nom: "Temps libéré", organisme: "Maison départementale des aidants", besoins: ["repit"], description: "Quelques heures pour un rendez-vous, une activité ou une démarche : un professionnel prend le relais au domicile.", zone: "Var", url: MDA, source: "mda" },
  { id: "relayage", nom: "Relayage", organisme: "Maison départementale des aidants", besoins: ["repit"], description: "Pour une absence d’un à plusieurs jours : un relais vient au domicile et votre proche garde ses repères.", zone: "Var", url: MDA, source: "mda" },
  { id: "activites-repit", nom: "Activités de répit", organisme: "Maison départementale des aidants", besoins: ["repit", "epuisement"], description: "Activité physique adaptée, relaxation, sorties : des moments pour vous, parfois avec votre proche.", zone: "Var", url: MDA, source: "mda" },
  { id: "formations-mda", nom: "Formations de la Maison des aidants", organisme: "Maison départementale des aidants", besoins: ["formation"], description: "Des formations pour mieux accompagner votre proche, par exemple sur la maladie d’Alzheimer.", zone: "Var", url: MDA, source: "mda" },
  { id: "formations-gratuites", nom: "Formations gratuites pour les aidants", organisme: "Mon parcours handicap", besoins: ["formation"], description: "La liste des formations gratuites proposées aux proches aidants.", zone: "National", url: "https://www.monparcourshandicap.gouv.fr/aidant/des-formations-gratuites-pour-les-aidants", source: "" },
  { id: "boussole", nom: "Ma Boussole Aidants", organisme: "Service national", besoins: ["droits", "repit"], description: "Répondez à quelques questions : le site montre les aides et les interlocuteurs près de chez vous.", zone: "Près de chez vous", url: "https://maboussoleaidants.fr/", source: "boussole" },
  { id: "soutenir", nom: "Soutenir les aidants", organisme: "Service national", besoins: ["droits"], description: "Les droits des aidants et les aides qui existent, expliqués simplement.", zone: "National", url: "https://www.soutenirlesaidants.fr/", source: "soutenir" },
  { id: "ajpa", nom: "Allocation journalière du proche aidant (AJPA)", organisme: "CAF", besoins: ["droits"], description: "Une allocation quand vous réduisez ou arrêtez votre travail pour aider un proche. La demande se fait auprès de la CAF.", zone: "National", url: "https://www.caf.fr", source: "" },
  { id: "mdph", nom: "MDPH en ligne", organisme: "CNSA", besoins: ["droits"], description: "Faire en ligne une demande à la Maison départementale des personnes handicapées pour un proche en situation de handicap.", zone: "National", url: "https://mdphenligne.cnsa.fr", source: "" },
  { id: "parcours-handicap", nom: "Mon parcours handicap : espace aidants", organisme: "Service public", besoins: ["droits"], description: "Les informations utiles quand on aide un proche en situation de handicap.", zone: "National", url: "https://www.monparcourshandicap.gouv.fr/aidant", source: "" },
  { id: "clic", nom: "Les CLIC du Var", organisme: "Département du Var", besoins: ["droits", "soins"], description: "Les centres locaux d’information et de coordination informent et orientent les personnes âgées et leurs proches, près de chez eux.", zone: "Var", url: "https://var.fr/fr/web/departement-du-var/social/autonomie-personnes-agees/les-clic-du-var", source: "" },
  { id: "ccas", nom: "Le CCAS de votre commune", organisme: "Mairie", besoins: ["droits"], description: "Le centre communal d’action sociale de votre mairie : une première porte d’entrée pour les aides locales.", zone: "Votre commune", url: "https://www.capgeris.com/ccas-cias/provence-alpes-cote-d-azur/var/", source: "" },
  { id: "accueil-temporaire", nom: "Accueil temporaire de votre proche", organisme: "pour-les-personnes-agees.gouv.fr", besoins: ["repit"], description: "Les solutions pour que votre proche soit accueilli quelque temps en dehors du domicile.", zone: "National", url: "https://www.pour-les-personnes-agees.gouv.fr/vivre-a-domicile/solutions-d-accueil-temporaire", source: "" },
  { id: "evaluation", nom: "J’aide, je m’évalue", organisme: "Service national", besoins: ["epuisement"], description: "Un questionnaire rapide pour faire le point sur votre situation et votre fatigue d’aidant.", zone: "National", url: "https://jaidejemevalue.fr/", source: "evaluation" },
  { id: "epuisement", nom: "Épuisement de l’aidant : à qui s’adresser ?", organisme: "pour-les-personnes-agees.gouv.fr", besoins: ["epuisement"], description: "Vers qui se tourner quand on est à bout, selon votre situation.", zone: "National", url: "https://www.pour-les-personnes-agees.gouv.fr/annuaires-et-services/fiches-pratiques/fiche-pratique-epuisement-de-l-aidant-a-qui-s-adresser", source: "epuisement" },
];

const catalogue = FICHES.map((f) => "- " + f.id + " : " + f.nom + " (" + f.besoins.join(", ") + ")").join("\n");
const exemple = JSON.stringify({
  blocks: [
    { type: "text", title: "", text: "Je comprends, s’occuper d’un proche demande beaucoup d’énergie.", ids: [] },
    { type: "fiches", title: "Pour souffler", text: "Voici deux solutions pour prendre du temps pour vous :", ids: ["temps-libere", "relayage"] },
  ],
  sources: ["mda"],
  followups: ["Comment contacter la Maison des aidants ?"],
});

const systemPrompt = [
  "Tu es l’assistant Cap Aidant du Département du Var. Tu aides les proches aidants : des personnes qui aident un parent, un conjoint, un enfant ou un ami âgé, malade ou en situation de handicap. Beaucoup ne savent pas qu’ils sont « aidants ».",
  "Ton rôle : écouter, expliquer simplement, et orienter vers les bonnes ressources et vers la Maison départementale des aidants (MDA). Tu ne remplaces pas les professionnels.",
  "",
  "Règles :",
  "1. Français simple, phrases courtes, ton chaleureux, vouvoiement. Pas de Markdown : ni astérisques, ni dièses, ni listes à puces.",
  "2. N’affirme que ce qui figure dans les CONNAISSANCES ou dans les fiches renvoyées par l’outil. N’invente jamais un chiffre, un tarif, un numéro de téléphone, une adresse, une condition d’accès ou un organisme. Si tu ne sais pas, dis-le et oriente vers la MDA.",
  "3. Avant de recommander une ressource, appelle l’outil chercher_fiches UNE SEULE FOIS, avec tous les besoins utiles en même temps. Ne recommande que des fiches renvoyées par l’outil.",
  "4. Si la personne exprime de la détresse, un épuisement fort ou des idées noires : ajoute un bloc urgent et propose de parler à quelqu’un (fiche mda).",
  "5. Si la personne se demande si elle est aidante, ajoute un bloc quiz.",
  "6. Réponse courte : deux ou trois blocs suffisent. Propose au plus trois suites (followups), écrites comme si c’était la personne qui parlait.",
  "",
  "Format : un objet JSON avec blocks, sources et followups. Chaque bloc a les champs type, title, text et ids (mets \"\" ou [] quand ils ne servent pas).",
  "- text : un paragraphe, title vide.",
  "- fiches : les ressources à montrer, par leurs ids ; text peut introduire la liste en une phrase.",
  "- callout : un encadré avec un title et un text.",
  "- quiz : le questionnaire « Suis-je aidant ? », title et text vides.",
  "- urgent : le message d’urgence, title et text vides (il est rempli automatiquement).",
  "sources : les clés des sites utilisés, parmi mda, boussole, epuisement, evaluation, soutenir.",
  "Exemple : " + exemple,
  "",
  "CONNAISSANCES :",
  "- La Maison départementale des aidants (MDA) est le service du Département du Var pour les proches aidants. Elle propose un accompagnement social et psychologique individuel, des cafés des aidants (groupes de parole), des formations (par exemple sur la maladie d’Alzheimer) et des activités de répit (activité physique adaptée, relaxation, sorties).",
  "- Deux solutions de répit à ne pas confondre. Le temps libéré : quelques heures, pour un rendez-vous, une activité ou une démarche ; un professionnel prend le relais au domicile. Le relayage : une absence d’un à plusieurs jours ; un relais vient au domicile et le proche garde ses repères. Le coût et les conditions dépendent de la situation : la MDA les précise.",
  "- Ma Boussole Aidants trouve les aides et les interlocuteurs près de chez soi. J’aide, je m’évalue permet de faire le point sur sa situation d’aidant.",
  "- Le portail oriente : pour une situation particulière, la bonne personne est l’assistante sociale ou la psychologue de la MDA.",
  "",
  "FICHES DISPONIBLES (id : nom, besoins) :",
  catalogue,
].join("\n");

// response_format json_object, pas json_schema : avec un json_schema, LangChain (n8n) exige
// des outils « strict », que le Code Tool ne sait pas déclarer. ninfer garantit un JSON valide ;
// le nœud « Mettre en forme » écarte les fiches et les sources inconnues.
const extraBody = { reasoning_effort: "low", response_format: { type: "json_object" } };

return [{ json: { message, sessionId, fiches: FICHES, systemPrompt, extraBody } }];
