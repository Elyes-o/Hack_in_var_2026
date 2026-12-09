// Transforme la réponse JSON du modèle en blocs du front. Les cartes et les sources viennent
// des fiches (data/base-connaissances/fiches.json), jamais du modèle ; le message d'urgence
// est un texte fixe (à faire valider par la psychologue : ces numéros ne figurent dans aucune source).
const prep = $("Préparer la question").first().json;
const byId = {};
prep.fiches.forEach((f) => { byId[f.id] = f; });
// Couleur de la carte selon la première catégorie de la fiche.
const COULEUR = {
  repit_et_relayage: "orange", accueil_temporaire: "orange",
  soutien_psychologique: "magenta", groupes_de_parole: "magenta",
  sante_et_epuisement_de_l_aidant: "rouge",
  droits_de_l_aidant: "bleu", conges_et_emploi: "bleu", aides_financieres: "bleu", droits_et_aides_personne_aidee: "bleu",
  formations: "violet",
  maintien_a_domicile: "vert", perte_d_autonomie: "vert", handicap: "vert", maladie: "vert",
};
const URGENT = "En cas d’urgence, appelez le 15 (Samu) ou le 112. Si vous avez des idées noires, appelez le 3114 : c’est gratuit, 24 h/24.";
const DETRESSE = /épuis|epuis|à bout|a bout|craque|n.?en peux plus|idées? noires?|suicid|mourir|en finir|plus la force/i;
const clean = (s) => String(s || "").replace(/\*\*|__|^#+\s*|^\s*[-*•]\s+/gm, "").trim();

let data = null;
const raw = $input.first().json.output;
if (raw && typeof raw === "object") data = raw;
else if (typeof raw === "string") {
  try { data = JSON.parse(raw.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, "")); } catch (e) { data = null; }
}

const blocks = [];
const keys = [];
const addSource = (id) => { const f = byId[id]; if (f && !keys.includes(f.source.cle)) keys.push(f.source.cle); };
const carte = (f) => ({ color: COULEUR[f.categories[0]] || "magenta", title: f.titre, text: f.resume, link: { label: "Voir la source", url: f.source.url } });
let urgent = false;
for (const b of data && Array.isArray(data.blocks) ? data.blocks : []) {
  if (!b || typeof b !== "object") continue;
  if (b.type === "text" && clean(b.text)) {
    blocks.push({ type: "text", text: clean(b.text) });
  } else if (b.type === "fiches") {
    const ids = (Array.isArray(b.ids) ? b.ids : []).filter((id, i, a) => a.indexOf(id) === i && byId[id]).slice(0, 4);
    ids.forEach(addSource);
    if (clean(b.text)) blocks.push({ type: "text", text: clean(b.text) });
    if (ids.length) blocks.push({ type: "cards", items: ids.map((id) => carte(byId[id])) });
  } else if (b.type === "callout" && (clean(b.title) || clean(b.text))) {
    blocks.push({ type: "callout", tone: "magenta", title: clean(b.title), text: clean(b.text) });
  } else if (b.type === "quiz" && !blocks.some((x) => x.type === "quiz")) {
    blocks.push({ type: "quiz" });
  } else if (b.type === "urgent") {
    urgent = true;
  }
}

if (!blocks.length) {
  blocks.push({ type: "text", text: "Je n’ai pas réussi à préparer une réponse. Le mieux est d’en parler à une personne qui connaît bien le sujet." });
  blocks.push({ type: "cards", items: [carte(byId.mda_var_presentation), carte(byId.ma_boussole_aidants)] });
  addSource("mda_var_presentation");
  addSource("ma_boussole_aidants");
}
if (urgent || DETRESSE.test(prep.message)) blocks.unshift({ type: "urgent", text: URGENT }); // en tête : c’est la première chose à lire
// Le modèle liste les ids des fiches dont il a tiré une information.
(data && Array.isArray(data.sources) ? data.sources : []).forEach(addSource);
if (keys.length) blocks.push({ type: "sources", keys });
const followups = (data && Array.isArray(data.followups) ? data.followups : []).map(clean).filter(Boolean).slice(0, 3);

return [{ json: { blocks, followups } }];
