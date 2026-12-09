const fiches = $("Préparer la question").first().json.fiches;
let q = query;
if (typeof q === "string") {
  try { q = JSON.parse(q); } catch (e) { q = { besoins: [q] }; }
}
q = q || {};
const besoins = Array.isArray(q.besoins) ? q.besoins : [];
const trouvees = fiches
  .filter((f) => besoins.length === 0 || f.besoins.some((b) => besoins.includes(b)))
  .map((f) => ({ id: f.id, nom: f.nom, organisme: f.organisme, description: f.description, zone: f.zone }));
return JSON.stringify({
  commune: q.commune || null,
  remarque: "Les fiches « Var » couvrent tout le département. Coordonnées et horaires : sur le site de chaque fiche.",
  fiches: trouvees,
});
