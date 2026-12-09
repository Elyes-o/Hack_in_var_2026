"""Injecte data/base-connaissances/fiches.json dans le code du workflow n8n.

- réécrit le bloc `const FICHES = [...];` de preparer.js (forme allégée des fiches) ;
- recopie preparer.js, outil.js, forme.js et le schéma de l'outil dans cap-aidant.workflow.ts ;
- affiche l'empreinte attendue, à comparer avec `fichesEmpreinte` en sortie du nœud
  « Préparer la question » après la mise à jour dans n8n.

Usage : python3 n8n/maj-fiches.py
"""
import json
import pathlib
import re

ICI = pathlib.Path(__file__).resolve().parent
FICHES_JSON = ICI.parent / "data" / "base-connaissances" / "fiches.json"

# Clé de source affichée par le front (front/src/data/sources.js), par URL de page.
CLES = {
    "https://var.fr/la-maison-des-aidants": "mda",
    "https://var.fr/fr/web/departement-du-var/social/autonomie-personnes-agees/les-clic-du-var": "clic",
    "https://maboussoleaidants.fr/": "boussole",
    "https://jaidejemevalue.fr/": "evaluation",
    "https://www.soutenirlesaidants.fr/": "soutenir",
    "https://www.capgeris.com/ccas-cias/provence-alpes-cote-d-azur/var/": "ccas",
    "https://www.caf.fr/": "caf",
    "https://www.service-public.gouv.fr/particuliers/vosdroits/F16920": "conge",
    "https://www.aid83.org/": "aid83",
    "https://www.aidants.fr/action/cafe-aidants-du-coeur-du-var/": "cafe",
}

BESOINS = ["repit", "parler", "epuisement", "droits", "travail", "argent", "formation",
           "domicile", "handicap", "maladie", "demarches", "interlocuteur"]
OUTIL_DESCRIPTION = (
    "Cherche les fiches vérifiées pour les proches aidants (base Cap Aidant). Appelle-le UNE SEULE FOIS par question, "
    "avec tous les besoins utiles : repit (souffler, relais), parler (soutien, groupe de parole), epuisement, "
    "droits (reconnaissance, droits de l'aidant ou du proche), travail (congé, emploi), argent (aides financières), "
    "formation, domicile (rester chez soi, perte d'autonomie), handicap, maladie, demarches, interlocuteur (à qui s'adresser). "
    "Donne la commune si la personne l'a dite : elle sert à trouver les ressources locales."
)
OUTIL_SCHEMA = json.dumps({
    "type": "object", "required": ["besoins"],
    "properties": {
        "besoins": {"type": "array", "description": "Tous les besoins utiles, en une seule fois",
                    "items": {"type": "string", "enum": BESOINS}},
        "commune": {"type": "string", "description": "Commune de la personne ou du proche, si elle l'a donnée"},
    },
}, ensure_ascii=False)


def compacte(f):
    c = {
        "id": f["id"], "type": f["type"], "titre": f["titre"], "resume": f["resume_simple"],
        "categories": f["besoins_couverts"], "conditions": f["conditions"], "demarches": f["demarches"],
        "pieces": f["pieces_a_prevoir"], "zone": f["zone_geographique"], "organisme": f["organisme_responsable"],
        "contacts": f["orientation"]["vers_qui"], "message": f["orientation"]["message_suggere"],
        "limites": f["limites_et_vigilances"],
        "source": {"cle": CLES[f["source"]["url"]], "nom": f["source"]["nom"], "titre": f["source"]["titre_page"],
                   "url": f["source"]["url"], "date": f["source"]["date_page"]},
        "confiance": f["niveau_confiance"], "validation": f["statut_validation"],
    }
    if f["cout"]["statut"] != "non_indique":
        c["cout"] = f["cout"]
    if f["prise_en_charge"]["statut"] != "non_indique":
        c["prise_en_charge"] = f["prise_en_charge"]
    return c


def fnv1a_utf16(texte):
    """Même calcul que preparer.js : FNV-1a 32 bits sur les unités UTF-16 (charCodeAt)."""
    h = 0x811C9DC5
    donnees = texte.encode("utf-16-le")
    for i in range(0, len(donnees), 2):
        h ^= donnees[i] | (donnees[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def remplace_chaine(ts, nom_noeud, cle, valeur):
    """Remplace `cle: "..."` dans la config du nœud `nom_noeud` de cap-aidant.workflow.ts."""
    debut = ts.index(f"name: '{nom_noeud}'")
    m = re.compile(rf'{cle}: ("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')').search(ts, debut)
    return ts[:m.start(1)] + json.dumps(valeur, ensure_ascii=False) + ts[m.end(1):]


def main():
    fiches = [compacte(f) for f in json.loads(FICHES_JSON.read_text(encoding="utf-8"))]
    texte = json.dumps(fiches, ensure_ascii=False, separators=(",", ":"))

    prep_path = ICI / "preparer.js"
    prep = prep_path.read_text(encoding="utf-8")
    # Une fiche par ligne, pour relire et recopier le code sans ligne géante ; l'empreinte ne dépend pas de la mise en page.
    lignes = ",\n".join("  " + json.dumps(f, ensure_ascii=False, separators=(",", ":")) for f in fiches)
    prep, n = re.subn(r"^const FICHES = (?:\[\];|\[\n.*?^\];)$", lambda _: f"const FICHES = [\n{lignes}\n];", prep, flags=re.M | re.S)
    assert n == 1, "bloc « const FICHES = [...]; » introuvable dans preparer.js"
    prep_path.write_text(prep, encoding="utf-8")

    ts_path = ICI / "cap-aidant.workflow.ts"
    ts = ts_path.read_text(encoding="utf-8")
    ts = remplace_chaine(ts, "Préparer la question", "jsCode", prep)
    ts = remplace_chaine(ts, "chercher_fiches", "jsCode", (ICI / "outil.js").read_text(encoding="utf-8"))
    ts = remplace_chaine(ts, "chercher_fiches", "description", OUTIL_DESCRIPTION)
    ts = remplace_chaine(ts, "chercher_fiches", "inputSchema", OUTIL_SCHEMA)
    ts = remplace_chaine(ts, "Mettre en forme pour le front", "jsCode", (ICI / "forme.js").read_text(encoding="utf-8"))
    ts_path.write_text(ts, encoding="utf-8")

    print(f"{len(fiches)} fiches, {len(texte)} caractères, empreinte attendue : {fnv1a_utf16(texte)}")


if __name__ == "__main__":
    main()
