// Transforme la réponse JSON du modèle en blocs du front. Les cartes viennent des fiches,
// jamais du modèle ; le message d'urgence est un texte fixe (à faire valider par la psychologue).
const prep = $("Préparer la question").first().json;
const byId = {};
prep.fiches.forEach((f) => { byId[f.id] = f; });
const SOURCE_KEYS = ["mda", "boussole", "epuisement", "evaluation", "soutenir"];
const STYLE = { repit: ["clock", "orange"], parler: ["chat", "magenta"], droits: ["shield", "bleu"], formation: ["book", "violet"], soins: ["heart", "vert"], epuisement: ["users", "rouge"] };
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
const addKey = (k) => { if (SOURCE_KEYS.includes(k) && !keys.includes(k)) keys.push(k); };
let urgent = false;
for (const b of data && Array.isArray(data.blocks) ? data.blocks : []) {
  if (!b || typeof b !== "object") continue;
  if (b.type === "text" && clean(b.text)) {
    blocks.push({ type: "text", text: clean(b.text) });
  } else if (b.type === "fiches") {
    const items = (Array.isArray(b.ids) ? b.ids : []).filter((id, i, a) => a.indexOf(id) === i).map((id) => byId[id]).filter(Boolean).slice(0, 4).map((f) => {
      const st = STYLE[f.besoins[0]] || ["info", "magenta"];
      addKey(f.source);
      return { icon: st[0], color: st[1], title: f.nom, text: f.description, link: { label: "En savoir plus", url: f.url } };
    });
    if (clean(b.text)) blocks.push({ type: "text", text: clean(b.text) });
    if (items.length) blocks.push({ type: "cards", items });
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
  blocks.push({ type: "cards", items: [
    { icon: "users", color: "magenta", title: byId.mda.nom, text: byId.mda.description, link: { label: "Voir sur var.fr", url: byId.mda.url } },
    { icon: "pin", color: "bleu", title: byId.boussole.nom, text: byId.boussole.description, link: { label: "Ouvrir le site", url: byId.boussole.url } },
  ] });
  addKey("mda");
  addKey("boussole");
}
if (urgent || DETRESSE.test(prep.message)) blocks.unshift({ type: "urgent", text: URGENT }); // en tête : c’est la première chose à lire
(data && Array.isArray(data.sources) ? data.sources : []).forEach(addKey);
if (keys.length) blocks.push({ type: "sources", keys });
const followups = (data && Array.isArray(data.followups) ? data.followups : []).map(clean).filter(Boolean).slice(0, 3);

return [{ json: { blocks, followups } }];
