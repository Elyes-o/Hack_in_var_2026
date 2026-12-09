// Outil chercher_fiches : renvoie au modèle les fiches utiles (au plus 5), tirées de
// data/base-connaissances/fiches.json via « Préparer la question ».
const prep = $("Préparer la question").first().json;
const fiches = prep.fiches;
let q = query;
if (typeof q === "string") {
  try { q = JSON.parse(q); } catch (e) { q = { besoins: [q] }; }
}
q = q || {};

// Vocabulaire simple du modèle -> catégories de la base.
const CATEGORIES = {
  repit: ["repit_et_relayage", "accueil_temporaire"],
  parler: ["soutien_psychologique", "groupes_de_parole"],
  epuisement: ["sante_et_epuisement_de_l_aidant", "soutien_psychologique"],
  droits: ["droits_de_l_aidant", "reconnaissance_du_role_d_aidant", "droits_et_aides_personne_aidee"],
  travail: ["conges_et_emploi"],
  argent: ["aides_financieres"],
  formation: ["formations"],
  domicile: ["maintien_a_domicile", "perte_d_autonomie"],
  handicap: ["handicap"],
  maladie: ["maladie"],
  demarches: ["demarches_administratives"],
  interlocuteur: ["organismes_et_interlocuteurs", "ressources_locales", "ressources_nationales"],
};
const besoins = (Array.isArray(q.besoins) ? q.besoins : []).filter((b) => CATEGORIES[b]);
const voulues = new Set(besoins.flatMap((b) => CATEGORIES[b]));

// Commune : comparaison sans accents ni tirets ; « La Seyne » trouve « La Seyne-sur-Mer ».
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[-'’]/g, " ").replace(/\bst\b/g, "saint").replace(/\bste\b/g, "sainte").replace(/\s+/g, " ").trim();
const commune = norm(q.commune);
const SUITE = /^(?:(?:sur|la|le|les|lès|de|du|des|en|et)\b|\()/;
const couvre = (lieu) => {
  const t = norm(lieu);
  if (!commune || !t) return false;
  if (t === commune) return true;
  if (t.startsWith(commune + " ")) return SUITE.test(t.slice(commune.length + 1));
  return commune.startsWith(t + " ") && SUITE.test(commune.slice(t.length + 1));
};

const RANG_ZONE = { local: 0, departemental: 1, regional: 2, national: 3, non_determine: 4 };
const RANG_CONF = { eleve: 0, moyen: 1, faible: 2 };
let localesHorsCommune = 0;
const candidates = [];
for (const f of fiches) {
  const score = voulues.size ? f.categories.filter((c) => voulues.has(c)).length : 1;
  if (!score) continue;
  if (f.zone.niveau === "local") {
    if (!f.zone.territoire.some(couvre)) { localesHorsCommune++; continue; }
  }
  candidates.push({ f, score });
}
// Une fiche de confiance faible (annuaire commercial) passe toujours après les autres.
candidates.sort((a, b) => (a.f.confiance === "faible") - (b.f.confiance === "faible")
  || b.score - a.score
  || RANG_ZONE[a.f.zone.niveau] - RANG_ZONE[b.f.zone.niveau]
  || RANG_CONF[a.f.confiance] - RANG_CONF[b.f.confiance]);

// Une permanence par ligne « Ville : jours — adresse » : ne garder que celle de la commune.
const PERMANENCE = /^[^:]{2,40} : .*du mois/;
const resultat = candidates.slice(0, 5).map(({ f }) => {
  const demarches = commune
    ? f.demarches.filter((d) => !PERMANENCE.test(d) || couvre(d.split(" : ")[0]))
    : f.demarches.filter((d) => !PERMANENCE.test(d));
  const r = {
    id: f.id, titre: f.titre, resume: f.resume, conditions: f.conditions, demarches: demarches.slice(0, 6),
    contacts: f.contacts, message_suggere: f.message, limites: f.limites.slice(0, 3),
    zone: f.zone.niveau + (f.zone.territoire.length ? " : " + f.zone.territoire.slice(0, 6).join(", ") + (f.zone.territoire.length > 6 ? "…" : "") : ""),
    source: f.source.nom + " — " + f.source.url, confiance: f.confiance,
  };
  if (f.cout) r.cout = f.cout;
  if (f.prise_en_charge) r.prise_en_charge = f.prise_en_charge;
  return r;
});

const remarques = ["N’utilise que les informations de ces fiches. Un élément « a_confirmer » se présente comme à confirmer."];
if (!commune && localesHorsCommune) remarques.push("Des ressources locales existent (CLIC, permanences, café des aidants, aide à domicile) : demande la commune si la personne cherche une aide près de chez elle.");
if (commune && !candidates.some(({ f }) => f.zone.niveau === "local")) remarques.push("Aucune ressource locale vérifiée pour cette commune : oriente vers la Maison départementale des aidants.");
if (!resultat.length) remarques.push("Aucune fiche ne correspond : dis que tu n’as pas d’information vérifiée et oriente vers la Maison départementale des aidants.");

return JSON.stringify({ commune: q.commune || null, remarques, fiches: resultat });
