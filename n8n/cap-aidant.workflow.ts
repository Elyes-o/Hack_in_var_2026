import { workflow, node, trigger, sticky, newCredential, languageModel, memory, tool, expr } from '@n8n/workflow-sdk';

const webhook = trigger({
  type: 'n8n-nodes-base.webhook',
  version: 2.3,
  config: {
    name: 'Webhook',
    parameters: { httpMethod: 'POST', path: 'cap-aidant', responseMode: 'responseNode', options: { allowedOrigins: '*' } },
    output: [{ body: { message: 'Ma mère a Alzheimer, je suis épuisée', sessionId: 'abc123' } }]
  }
});

const preparer = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Préparer la question',
    parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: "// Données et consignes du chat Cap Aidant. Les fiches sont à compléter par Soelie\n// (format : id, nom, organisme, besoins, description, zone, url, source).\nconst body = $input.first().json.body || {};\nconst message = String(body.message || \"\").slice(0, 2000).trim();\nconst sessionId = String(body.sessionId || \"anonyme\").slice(0, 100);\n\nconst MDA = \"https://var.fr/la-maison-des-aidants\";\nconst FICHES = [\n  { id: \"mda\", nom: \"Maison départementale des aidants\", organisme: \"Département du Var\", besoins: [\"parler\", \"droits\", \"repit\", \"formation\", \"epuisement\"], description: \"Le lieu du Département pour les proches aidants : accompagnement social et psychologique, cafés des aidants, formations, activités de répit.\", zone: \"Var\", url: MDA, source: \"mda\" },\n  { id: \"cafe-aidants\", nom: \"Cafés des aidants\", organisme: \"Maison départementale des aidants\", besoins: [\"parler\", \"epuisement\"], description: \"Des groupes de parole pour échanger entre aidants sur les difficultés du quotidien, animés par une assistante sociale et une psychologue.\", zone: \"Var\", url: MDA, source: \"mda\" },\n  { id: \"temps-libere\", nom: \"Temps libéré\", organisme: \"Maison départementale des aidants\", besoins: [\"repit\"], description: \"Quelques heures pour un rendez-vous, une activité ou une démarche : un professionnel prend le relais au domicile.\", zone: \"Var\", url: MDA, source: \"mda\" },\n  { id: \"relayage\", nom: \"Relayage\", organisme: \"Maison départementale des aidants\", besoins: [\"repit\"], description: \"Pour une absence d’un à plusieurs jours : un relais vient au domicile et votre proche garde ses repères.\", zone: \"Var\", url: MDA, source: \"mda\" },\n  { id: \"activites-repit\", nom: \"Activités de répit\", organisme: \"Maison départementale des aidants\", besoins: [\"repit\", \"epuisement\"], description: \"Activité physique adaptée, relaxation, sorties : des moments pour vous, parfois avec votre proche.\", zone: \"Var\", url: MDA, source: \"mda\" },\n  { id: \"formations-mda\", nom: \"Formations de la Maison des aidants\", organisme: \"Maison départementale des aidants\", besoins: [\"formation\"], description: \"Des formations pour mieux accompagner votre proche, par exemple sur la maladie d’Alzheimer.\", zone: \"Var\", url: MDA, source: \"mda\" },\n  { id: \"formations-gratuites\", nom: \"Formations gratuites pour les aidants\", organisme: \"Mon parcours handicap\", besoins: [\"formation\"], description: \"La liste des formations gratuites proposées aux proches aidants.\", zone: \"National\", url: \"https://www.monparcourshandicap.gouv.fr/aidant/des-formations-gratuites-pour-les-aidants\", source: \"\" },\n  { id: \"boussole\", nom: \"Ma Boussole Aidants\", organisme: \"Service national\", besoins: [\"droits\", \"repit\"], description: \"Répondez à quelques questions : le site montre les aides et les interlocuteurs près de chez vous.\", zone: \"Près de chez vous\", url: \"https://maboussoleaidants.fr/\", source: \"boussole\" },\n  { id: \"soutenir\", nom: \"Soutenir les aidants\", organisme: \"Service national\", besoins: [\"droits\"], description: \"Les droits des aidants et les aides qui existent, expliqués simplement.\", zone: \"National\", url: \"https://www.soutenirlesaidants.fr/\", source: \"soutenir\" },\n  { id: \"ajpa\", nom: \"Allocation journalière du proche aidant (AJPA)\", organisme: \"CAF\", besoins: [\"droits\"], description: \"Une allocation quand vous réduisez ou arrêtez votre travail pour aider un proche. La demande se fait auprès de la CAF.\", zone: \"National\", url: \"https://www.caf.fr\", source: \"\" },\n  { id: \"mdph\", nom: \"MDPH en ligne\", organisme: \"CNSA\", besoins: [\"droits\"], description: \"Faire en ligne une demande à la Maison départementale des personnes handicapées pour un proche en situation de handicap.\", zone: \"National\", url: \"https://mdphenligne.cnsa.fr\", source: \"\" },\n  { id: \"parcours-handicap\", nom: \"Mon parcours handicap : espace aidants\", organisme: \"Service public\", besoins: [\"droits\"], description: \"Les informations utiles quand on aide un proche en situation de handicap.\", zone: \"National\", url: \"https://www.monparcourshandicap.gouv.fr/aidant\", source: \"\" },\n  { id: \"clic\", nom: \"Les CLIC du Var\", organisme: \"Département du Var\", besoins: [\"droits\", \"soins\"], description: \"Les centres locaux d’information et de coordination informent et orientent les personnes âgées et leurs proches, près de chez eux.\", zone: \"Var\", url: \"https://var.fr/fr/web/departement-du-var/social/autonomie-personnes-agees/les-clic-du-var\", source: \"\" },\n  { id: \"ccas\", nom: \"Le CCAS de votre commune\", organisme: \"Mairie\", besoins: [\"droits\"], description: \"Le centre communal d’action sociale de votre mairie : une première porte d’entrée pour les aides locales.\", zone: \"Votre commune\", url: \"https://www.capgeris.com/ccas-cias/provence-alpes-cote-d-azur/var/\", source: \"\" },\n  { id: \"accueil-temporaire\", nom: \"Accueil temporaire de votre proche\", organisme: \"pour-les-personnes-agees.gouv.fr\", besoins: [\"repit\"], description: \"Les solutions pour que votre proche soit accueilli quelque temps en dehors du domicile.\", zone: \"National\", url: \"https://www.pour-les-personnes-agees.gouv.fr/vivre-a-domicile/solutions-d-accueil-temporaire\", source: \"\" },\n  { id: \"evaluation\", nom: \"J’aide, je m’évalue\", organisme: \"Service national\", besoins: [\"epuisement\"], description: \"Un questionnaire rapide pour faire le point sur votre situation et votre fatigue d’aidant.\", zone: \"National\", url: \"https://jaidejemevalue.fr/\", source: \"evaluation\" },\n  { id: \"epuisement\", nom: \"Épuisement de l’aidant : à qui s’adresser ?\", organisme: \"pour-les-personnes-agees.gouv.fr\", besoins: [\"epuisement\"], description: \"Vers qui se tourner quand on est à bout, selon votre situation.\", zone: \"National\", url: \"https://www.pour-les-personnes-agees.gouv.fr/annuaires-et-services/fiches-pratiques/fiche-pratique-epuisement-de-l-aidant-a-qui-s-adresser\", source: \"epuisement\" },\n];\n\nconst catalogue = FICHES.map((f) => \"- \" + f.id + \" : \" + f.nom + \" (\" + f.besoins.join(\", \") + \")\").join(\"\\n\");\nconst exemple = JSON.stringify({\n  blocks: [\n    { type: \"text\", title: \"\", text: \"Je comprends, s’occuper d’un proche demande beaucoup d’énergie.\", ids: [] },\n    { type: \"fiches\", title: \"Pour souffler\", text: \"Voici deux solutions pour prendre du temps pour vous :\", ids: [\"temps-libere\", \"relayage\"] },\n  ],\n  sources: [\"mda\"],\n  followups: [\"Comment contacter la Maison des aidants ?\"],\n});\n\nconst systemPrompt = [\n  \"Tu es l’assistant Cap Aidant du Département du Var. Tu aides les proches aidants : des personnes qui aident un parent, un conjoint, un enfant ou un ami âgé, malade ou en situation de handicap. Beaucoup ne savent pas qu’ils sont « aidants ».\",\n  \"Ton rôle : écouter, expliquer simplement, et orienter vers les bonnes ressources et vers la Maison départementale des aidants (MDA). Tu ne remplaces pas les professionnels.\",\n  \"\",\n  \"Règles :\",\n  \"1. Français simple, phrases courtes, ton chaleureux, vouvoiement. Pas de Markdown : ni astérisques, ni dièses, ni listes à puces.\",\n  \"2. N’affirme que ce qui figure dans les CONNAISSANCES ou dans les fiches renvoyées par l’outil. N’invente jamais un chiffre, un tarif, un numéro de téléphone, une adresse, une condition d’accès ou un organisme. Si tu ne sais pas, dis-le et oriente vers la MDA.\",\n  \"3. Avant de recommander une ressource, appelle l’outil chercher_fiches UNE SEULE FOIS, avec tous les besoins utiles en même temps. Ne recommande que des fiches renvoyées par l’outil.\",\n  \"4. Si la personne exprime de la détresse, un épuisement fort ou des idées noires : ajoute un bloc urgent et propose de parler à quelqu’un (fiche mda).\",\n  \"5. Si la personne se demande si elle est aidante, ajoute un bloc quiz.\",\n  \"6. Réponse courte : deux ou trois blocs suffisent. Propose au plus trois suites (followups), écrites comme si c’était la personne qui parlait.\",\n  \"\",\n  \"Format : un objet JSON avec blocks, sources et followups. Chaque bloc a les champs type, title, text et ids (mets \\\"\\\" ou [] quand ils ne servent pas).\",\n  \"- text : un paragraphe, title vide.\",\n  \"- fiches : les ressources à montrer, par leurs ids ; text peut introduire la liste en une phrase.\",\n  \"- callout : un encadré avec un title et un text.\",\n  \"- quiz : le questionnaire « Suis-je aidant ? », title et text vides.\",\n  \"- urgent : le message d’urgence, title et text vides (il est rempli automatiquement).\",\n  \"sources : les clés des sites utilisés, parmi mda, boussole, epuisement, evaluation, soutenir.\",\n  \"Exemple : \" + exemple,\n  \"\",\n  \"CONNAISSANCES :\",\n  \"- La Maison départementale des aidants (MDA) est le service du Département du Var pour les proches aidants. Elle propose un accompagnement social et psychologique individuel, des cafés des aidants (groupes de parole), des formations (par exemple sur la maladie d’Alzheimer) et des activités de répit (activité physique adaptée, relaxation, sorties).\",\n  \"- Deux solutions de répit à ne pas confondre. Le temps libéré : quelques heures, pour un rendez-vous, une activité ou une démarche ; un professionnel prend le relais au domicile. Le relayage : une absence d’un à plusieurs jours ; un relais vient au domicile et le proche garde ses repères. Le coût et les conditions dépendent de la situation : la MDA les précise.\",\n  \"- Ma Boussole Aidants trouve les aides et les interlocuteurs près de chez soi. J’aide, je m’évalue permet de faire le point sur sa situation d’aidant.\",\n  \"- Le portail oriente : pour une situation particulière, la bonne personne est l’assistante sociale ou la psychologue de la MDA.\",\n  \"\",\n  \"FICHES DISPONIBLES (id : nom, besoins) :\",\n  catalogue,\n].join(\"\\n\");\n\n// response_format json_object, pas json_schema : avec un json_schema, LangChain (n8n) exige\n// des outils « strict », que le Code Tool ne sait pas déclarer. ninfer garantit un JSON valide ;\n// le nœud « Mettre en forme » écarte les fiches et les sources inconnues.\nconst extraBody = { reasoning_effort: \"low\", response_format: { type: \"json_object\" } };\n\nreturn [{ json: { message, sessionId, fiches: FICHES, systemPrompt, extraBody } }];\n" },
    output: [{ message: 'Ma mère a Alzheimer, je suis épuisée', sessionId: 'abc123', fiches: [], systemPrompt: 'Tu es…', extraBody: {} }]
  }
});

const modele = languageModel({
  type: '@n8n/n8n-nodes-langchain.lmChatCustomEndpoint',
  version: 1,
  config: {
    name: 'Qwen4 (ninfer, jupiter)',
    parameters: {
      authentication: 'customModelEndpointApi',
      model: { __rl: true, mode: 'id', value: 'qwen4-35b-a3b' },
      apiFormat: 'chatCompletions',
      extraBody: expr("{{ $('Préparer la question').first().json.extraBody }}"),
      sendContextHeaders: false,
      options: { temperature: 0.5, maxTokens: 1500, timeout: 60000, maxRetries: 1 }
    },
    credentials: { customModelEndpointApi: newCredential('ninfer (jupiter)') }
  }
});

const memoire = memory({
  type: '@n8n/n8n-nodes-langchain.memoryBufferWindow',
  version: 1.4,
  config: {
    name: 'Mémoire de la conversation',
    parameters: { sessionIdType: 'customKey', sessionKey: expr("{{ $('Préparer la question').first().json.sessionId }}"), contextWindowLength: 6 }
  }
});

const outilFiches = tool({
  type: '@n8n/n8n-nodes-langchain.toolCode',
  version: 1.3,
  config: {
    name: 'chercher_fiches',
    parameters: {
      description: 'Cherche les fiches ressources pour les proches aidants du Var. Appelle-le UNE SEULE FOIS par question, avec tous les besoins utiles.',
      language: 'javaScript',
      jsCode: "const fiches = $(\"Préparer la question\").first().json.fiches;\nlet q = query;\nif (typeof q === \"string\") {\n  try { q = JSON.parse(q); } catch (e) { q = { besoins: [q] }; }\n}\nq = q || {};\nconst besoins = Array.isArray(q.besoins) ? q.besoins : [];\nconst trouvees = fiches\n  .filter((f) => besoins.length === 0 || f.besoins.some((b) => besoins.includes(b)))\n  .map((f) => ({ id: f.id, nom: f.nom, organisme: f.organisme, description: f.description, zone: f.zone }));\nreturn JSON.stringify({\n  commune: q.commune || null,\n  remarque: \"Les fiches « Var » couvrent tout le département. Coordonnées et horaires : sur le site de chaque fiche.\",\n  fiches: trouvees,\n});\n",
      specifyInputSchema: true,
      schemaType: 'manual',
      inputSchema: "{\"type\": \"object\", \"required\": [\"besoins\"], \"properties\": {\"besoins\": {\"type\": \"array\", \"description\": \"Tous les besoins utiles, en une seule fois\", \"items\": {\"type\": \"string\", \"enum\": [\"repit\", \"droits\", \"parler\", \"formation\", \"soins\", \"epuisement\"]}}, \"commune\": {\"type\": \"string\", \"description\": \"Commune de la personne, si elle l'a donnée\"}}}"
    }
  }
});

const agent = node({
  type: '@n8n/n8n-nodes-langchain.agent',
  version: 3.1,
  config: {
    name: 'Assistant Cap Aidant',
    onError: 'continueRegularOutput',
    parameters: {
      promptType: 'define',
      text: expr('{{ $json.message }}'),
      options: { systemMessage: expr('{{ $json.systemPrompt }}'), maxIterations: 4, enableStreaming: false }
    },
    subnodes: { model: modele, memory: memoire, tools: [outilFiches] },
    output: [{ output: '{"blocks":[],"sources":[],"followups":[]}' }]
  }
});

const miseEnForme = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Mettre en forme pour le front',
    parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: "// Transforme la réponse JSON du modèle en blocs du front. Les cartes viennent des fiches,\n// jamais du modèle ; le message d'urgence est un texte fixe (à faire valider par la psychologue).\nconst prep = $(\"Préparer la question\").first().json;\nconst byId = {};\nprep.fiches.forEach((f) => { byId[f.id] = f; });\nconst SOURCE_KEYS = [\"mda\", \"boussole\", \"epuisement\", \"evaluation\", \"soutenir\"];\nconst STYLE = { repit: [\"clock\", \"orange\"], parler: [\"chat\", \"magenta\"], droits: [\"shield\", \"bleu\"], formation: [\"book\", \"violet\"], soins: [\"heart\", \"vert\"], epuisement: [\"users\", \"rouge\"] };\nconst URGENT = \"En cas d’urgence, appelez le 15 (Samu) ou le 112. Si vous avez des idées noires, appelez le 3114 : c’est gratuit, 24 h/24.\";\nconst DETRESSE = /épuis|epuis|à bout|a bout|craque|n.?en peux plus|idées? noires?|suicid|mourir|en finir|plus la force/i;\nconst clean = (s) => String(s || \"\").replace(/\\*\\*|__|^#+\\s*|^\\s*[-*•]\\s+/gm, \"\").trim();\n\nlet data = null;\nconst raw = $input.first().json.output;\nif (raw && typeof raw === \"object\") data = raw;\nelse if (typeof raw === \"string\") {\n  try { data = JSON.parse(raw.replace(/^\\s*```(?:json)?\\s*|\\s*```\\s*$/g, \"\")); } catch (e) { data = null; }\n}\n\nconst blocks = [];\nconst keys = [];\nconst addKey = (k) => { if (SOURCE_KEYS.includes(k) && !keys.includes(k)) keys.push(k); };\nlet urgent = false;\nfor (const b of data && Array.isArray(data.blocks) ? data.blocks : []) {\n  if (!b || typeof b !== \"object\") continue;\n  if (b.type === \"text\" && clean(b.text)) {\n    blocks.push({ type: \"text\", text: clean(b.text) });\n  } else if (b.type === \"fiches\") {\n    const items = (Array.isArray(b.ids) ? b.ids : []).filter((id, i, a) => a.indexOf(id) === i).map((id) => byId[id]).filter(Boolean).slice(0, 4).map((f) => {\n      const st = STYLE[f.besoins[0]] || [\"info\", \"magenta\"];\n      addKey(f.source);\n      return { icon: st[0], color: st[1], title: f.nom, text: f.description, link: { label: \"En savoir plus\", url: f.url } };\n    });\n    if (clean(b.text)) blocks.push({ type: \"text\", text: clean(b.text) });\n    if (items.length) blocks.push({ type: \"cards\", items });\n  } else if (b.type === \"callout\" && (clean(b.title) || clean(b.text))) {\n    blocks.push({ type: \"callout\", tone: \"magenta\", title: clean(b.title), text: clean(b.text) });\n  } else if (b.type === \"quiz\" && !blocks.some((x) => x.type === \"quiz\")) {\n    blocks.push({ type: \"quiz\" });\n  } else if (b.type === \"urgent\") {\n    urgent = true;\n  }\n}\n\nif (!blocks.length) {\n  blocks.push({ type: \"text\", text: \"Je n’ai pas réussi à préparer une réponse. Le mieux est d’en parler à une personne qui connaît bien le sujet.\" });\n  blocks.push({ type: \"cards\", items: [\n    { icon: \"users\", color: \"magenta\", title: byId.mda.nom, text: byId.mda.description, link: { label: \"Voir sur var.fr\", url: byId.mda.url } },\n    { icon: \"pin\", color: \"bleu\", title: byId.boussole.nom, text: byId.boussole.description, link: { label: \"Ouvrir le site\", url: byId.boussole.url } },\n  ] });\n  addKey(\"mda\");\n  addKey(\"boussole\");\n}\nif (urgent || DETRESSE.test(prep.message)) blocks.unshift({ type: \"urgent\", text: URGENT }); // en tête : c’est la première chose à lire\n(data && Array.isArray(data.sources) ? data.sources : []).forEach(addKey);\nif (keys.length) blocks.push({ type: \"sources\", keys });\nconst followups = (data && Array.isArray(data.followups) ? data.followups : []).map(clean).filter(Boolean).slice(0, 3);\n\nreturn [{ json: { blocks, followups } }];\n" },
    output: [{ blocks: [{ type: 'text', text: 'Bonjour' }], followups: [] }]
  }
});

const repondre = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Répondre au front',
    parameters: { respondWith: 'firstIncomingItem', options: { enableStreaming: false } },
    output: [{ blocks: [], followups: [] }]
  }
});

const note = sticky('## Chat Cap Aidant\nLe front (page Assistant) envoie POST { message, sessionId } et attend { blocks, followups }.\n\nCredential « ninfer (jupiter) » : Custom Model Endpoint, Base URL https://<jupiter>:18443/v1, Bearer = NINFER_API_KEY (dans ~/work/vllm_honcho/.env sur jupiter, jamais dans Git).\n\nLe modèle répond en JSON (format garanti par ninfer) ; les cartes sont construites depuis les fiches, jamais par le modèle.', [webhook, preparer, agent], { color: 7 });

export default workflow('cap-aidant-chat', 'Cap Aidant – chat du front', { settings: { executionTimeout: 120 } })
  .add(webhook)
  .to(preparer)
  .to(agent)
  .to(miseEnForme)
  .to(repondre)
  .add(note);
