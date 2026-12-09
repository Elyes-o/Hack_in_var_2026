"""Génère data/base-connaissances/fiches.json à partir des extractions vérifiées le 2026-12-09."""
import json
import sys

DC = "2026-12-09"

# cle : identifiant court de la source, repris par le back et le front (front/src/data/sources.js).
SRC = {
    "MDA": dict(cle="mda", nom="Département du Var — Maison départementale des aidants",
                url="https://var.fr/la-maison-des-aidants",
                titre_page="La maison départementale des aidants - Département du Var", date_page=None),
    "CLIC": dict(cle="clic", nom="Département du Var — CLIC",
                 url="https://var.fr/fr/web/departement-du-var/social/autonomie-personnes-agees/les-clic-du-var",
                 titre_page="Centres Locaux d'Information et de Coordination (CLIC) - Département du Var", date_page=None),
    "BOUSSOLE": dict(cle="boussole", nom="Ma Boussole Aidants", url="https://maboussoleaidants.fr/",
                     titre_page="Ma Boussole Aidants — Vous aidez un proche ? On vous guide.", date_page=None),
    "JAIDE": dict(cle="evaluation", nom="J'aide, je m'évalue (Fondation France Répit)", url="https://jaidejemevalue.fr/",
                  titre_page="J'AIDE, JE M'ÉVALUE ® — Outil d'évaluation et de prévention du risque d'épuisement", date_page=None),
    "SOUTENIR": dict(cle="soutenir", nom="Soutenir les aidants (Fédération des plateformes d'accompagnement et de répit)",
                     url="https://www.soutenirlesaidants.fr/",
                     titre_page="Bienvenue sur le site dédié aux aidants familiaux", date_page=None),
    "CAPGERIS": dict(cle="ccas", nom="Capgeris — annuaire des CCAS et CIAS du Var",
                     url="https://www.capgeris.com/ccas-cias/provence-alpes-cote-d-azur/var/",
                     titre_page="CCAS & CIAS dans le département du Var", date_page=None),
    "CAF": dict(cle="caf", nom="Caf — Caisse d'allocations familiales", url="https://www.caf.fr/",
                titre_page="Page d'accueil Allocataires | CAF – Caisse d'Allocations Familiales", date_page=None),
    "SP": dict(cle="conge", nom="Service-Public.gouv.fr (DILA, Premier ministre)",
               url="https://www.service-public.gouv.fr/particuliers/vosdroits/F16920",
               titre_page="Congé de proche aidant", date_page="2026-06-15"),
    "AID83": dict(cle="aid83", nom="AID83 (association d'aide à domicile)", url="https://www.aid83.org/",
                  titre_page="AID83 | Accueil", date_page=None),
    "CAFE": dict(cle="cafe", nom="Association Française des aidants — Café des aidants",
                 url="https://www.aidants.fr/action/cafe-aidants-du-coeur-du-var/",
                 titre_page="Café des Aidants du Coeur du Var | Association Française des aidants", date_page=None),
}

NON_INDIQUE = {"valeur": None, "statut": "non_indique"}
PEC_NI = {"description": None, "statut": "non_indique"}
VAR = {"niveau": "departemental", "territoire": ["Var (83)"]}
NAT = {"niveau": "national", "territoire": ["France"]}

MSG_HUMAIN_URGENCE = "Contact humain à faire valider avant la mise en production."


def q(formulation, intention):
    return {"formulation": formulation, "intention": intention}


def fiche(id, type, titre, resume, besoins, public, src, extrait, *, conditions=(), demarches=(), pieces=(),
          cout=None, pec=None, zone=None, organisme="", quand=(), vers=(), message="", mots=(), questions=(),
          limites=(), confiance="eleve", validation="verifie"):
    s = dict(SRC[src])
    s["date_consultation"] = DC
    s["extrait_justificatif"] = extrait
    return {
        "id": id, "type": type, "titre": titre, "resume_simple": resume,
        "besoins_couverts": list(besoins), "public_concerne": list(public),
        "conditions": list(conditions), "demarches": list(demarches), "pieces_a_prevoir": list(pieces),
        "cout": cout or dict(NON_INDIQUE), "prise_en_charge": pec or dict(PEC_NI),
        "zone_geographique": zone or dict(VAR), "organisme_responsable": organisme,
        "orientation": {"quand_orienter": list(quand), "vers_qui": list(vers), "message_suggere": message},
        "mots_cles_utilisateur": list(mots), "questions_utilisateur_associees": list(questions),
        "limites_et_vigilances": list(limites), "source": s,
        "niveau_confiance": confiance, "statut_validation": validation,
    }


F = []

# ---------------------------------------------------------------- MDA du Var
MDA_CONTACT = "Maison départementale des aidants du Var : accueil 04 94 50 04 53 ou 06 48 56 01 57 ; coordination 04 94 50 04 12 ou 06 26 65 03 47 ; Quartier Précoumin, route de Toulon, 83340 Le Luc"
PUBLIC_MDA = ["aidant_personne_agee", "aidant_adulte_handicap"]

F.append(fiche(
    "mda_var_presentation", "organisme", "La Maison départementale des aidants du Var",
    "Un lieu ressource du Département du Var pour les proches aidants. On peut y être écouté, informé et orienté, "
    "d'abord par téléphone. Elle renseigne sur les aides et l'offre médico-sociale de tout le département.",
    ["reconnaissance_du_role_d_aidant", "organismes_et_interlocuteurs", "ressources_locales", "demarches_administratives"],
    PUBLIC_MDA, "MDA",
    "l’établissement est ouvert à tous les proches aidants du Var ayant à leur charge une personne",
    conditions=["Être proche aidant dans le Var d'un adulte en situation de handicap ou d'une personne âgée en perte d'autonomie (critère indiqué par la page)."],
    demarches=["Appeler l'accueil ou la coordination.",
               "Ou se rendre au siège du lundi au vendredi de 9h à 12h et de 14h à 17h."],
    cout={"valeur": None, "statut": "a_confirmer"},
    organisme="Département du Var (direction de l'autonomie)",
    quand=["La personne ne sait pas à qui s'adresser.", "La personne aide un proche âgé ou handicapé dans le Var.",
           "La situation demande un accompagnement humain."],
    vers=[MDA_CONTACT],
    message="Dans le Var, la Maison départementale des aidants peut vous écouter et vous orienter. Vous pouvez l'appeler au 04 94 50 04 53.",
    mots=["maison des aidants", "MDA", "Le Luc", "à qui m'adresser", "quelqu'un pour m'aider", "département du Var"],
    questions=[q("Je ne sais pas à qui m'adresser.", "trouver_un_interlocuteur"),
               q("Je m'occupe de ma mère tous les jours, mais je suis juste son fils.", "se_reconnaitre_comme_aidant"),
               q("Il y a un endroit dans le Var pour les gens comme moi ?", "rechercher_une_ressource_locale")],
    limites=["La page ne mentionne pas les aidants d'un adulte malade sans handicap reconnu ni perte d'autonomie : vérifier auprès de la MDA.",
             "Gratuité non écrite pour l'accueil (seul le lien du programme parle d'« activités gratuites »).",
             "Page non datée. Aucune adresse e-mail n'est indiquée sur la page."],
))

PERMANENCES = [
    ("Draguignan", "premiers vendredis du mois, 9h-12h", "centre communal d'action sociale, 63, boulevard Marx Dormoy"),
    ("Tourettes", "premiers vendredis du mois, 14h-17h", "CLIC Age 83, 1600 route départementale 562"),
    ("Hyères", "deuxièmes jeudis du mois, 9h-12h", "espace COS, 6 boulevard Châteaubriand"),
    ("La Garde", "deuxièmes jeudis du mois, 13h30-16h30", "Maison des séniors et des familles, 8 rue Jean-Baptiste Lavène"),
    ("Toulon", "quatrièmes mardis du mois, 14h-17h", "centre communal d'action sociale, 100 rue des Remparts"),
    ("Solliès-Pont", "premiers jeudis du mois, 13h30-16h30", "centre intercommunal d'action sociale, 1193 avenue des Sénès"),
    ("Brignoles", "deuxièmes vendredis du mois, 14h-16h30", "communauté d'agglomération Provence Verte, quartier Paris, 174 route départementale 554"),
    ("Sanary", "quatrièmes lundis du mois, 9h-12h", "centre communal d'action sociale, 281 avenue Maréchal Leclerc"),
    ("La Seyne", "quatrièmes lundis du mois, 13h30-16h30", "espace Hermès, 2 avenue Charles Gide"),
    ("Fréjus", "quatrièmes vendredis du mois, 9h-12h", "centre médico-social, 82 rue Martin Bidouré"),
    ("Sainte-Maxime", "quatrièmes vendredis du mois, 14h-17h", "pôle médico-social, 1 rue Benjamin Freze"),
    ("Rians", "deuxièmes vendredis du mois, 9h-12h", "centre de solidarité, 6 rue Jules Ferry"),
    ("Saint-Maximin", "troisièmes mardis du mois, 14h-17h", "communauté d'agglomération Provence Verte, point justice, 68 avenue d'Estienne d'Orves"),
    ("Signes", "premiers jeudis du mois, 9h-12h", "maison communale, place Marcel Pagnol"),
    ("Aups", "deuxièmes mardis du mois, 13h30-16h30", "maison de la Truffe, 1 place Martin Bidouré"),
]

F.append(fiche(
    "mda_var_permanences", "service", "Rencontrer la Maison des aidants près de chez soi (permanences)",
    "La Maison départementale des aidants tient des permanences sur rendez-vous dans 15 villes du Var, "
    "en plus de son siège au Luc.",
    ["ressources_locales", "organismes_et_interlocuteurs"], PUBLIC_MDA, "MDA",
    "des permanences de proximité (sur rendez-vous) sont mises en places dans plusieurs villes du Département.",
    conditions=["Sur rendez-vous."],
    demarches=["Prendre rendez-vous en appelant l'accueil de la MDA (04 94 50 04 53 ou 06 48 56 01 57)."]
              + [f"{v} : {h} — {a}" for v, h, a in PERMANENCES],
    zone={"niveau": "local", "territoire": ["Le Luc (siège)"] + [v for v, _, _ in PERMANENCES]},
    organisme="Département du Var — Maison départementale des aidants",
    quand=["La personne cherche un rendez-vous en face à face près de chez elle."],
    vers=[MDA_CONTACT],
    message="La Maison des aidants reçoit aussi dans plusieurs villes du Var, sur rendez-vous. Appelez l'accueil au 04 94 50 04 53 pour savoir quand venir près de chez vous.",
    mots=["permanence", "rendez-vous près de chez moi", "Toulon", "Draguignan", "Hyères", "Fréjus", "Brignoles"],
    questions=[q("Est-ce que je peux voir quelqu'un à Fréjus ?", "rechercher_une_ressource_locale"),
               q("Le Luc c'est trop loin pour moi.", "rechercher_une_ressource_locale")],
    limites=["Horaires et lieux non datés : à reconfirmer par téléphone avant tout déplacement.",
             "Contradiction : Draguignan est au « 63, boulevard Marx Dormoy » sur cette page et au « 63 rue Marx Dormoy » sur la page des CLIC.",
             "Tourettes : la permanence a lieu au CLIC Age 83, « 1600 route départementale 562 », alors que la page des CLIC donne pour le CLIC Age 83 « 3 bis avenue René Cassin, 83440 Fayence ».",
             "Gratuité non écrite sur la page."],
    validation="partiellement_verifie", confiance="moyen",
))

F.append(fiche(
    "mda_var_entretien_assistante_sociale", "demarche", "Faire le point avec la Maison des aidants (entretien et assistante sociale)",
    "La Maison des aidants accueille les aidants et les personnes aidées. Elle propose un entretien d'évaluation, "
    "puis un rendez-vous possible avec une assistante sociale.",
    ["demarches_administratives", "organismes_et_interlocuteurs", "droits_et_aides_personne_aidee"], PUBLIC_MDA, "MDA",
    "un rendez-vous peut être pris avec l’assistante sociale",
    demarches=["Appeler la MDA ou venir au siège.", "Entretien d'évaluation.", "Si besoin, rendez-vous avec l'assistante sociale."],
    organisme="Département du Var — Maison départementale des aidants",
    quand=["Les démarches sont nombreuses ou compliquées.", "La personne demande si elle a droit à une aide."],
    vers=[MDA_CONTACT],
    message="Pour savoir ce qui est possible dans votre cas, le mieux est d'en parler avec la Maison des aidants. Elle peut vous proposer un rendez-vous avec une assistante sociale.",
    mots=["assistante sociale", "dossier", "papiers", "démarches", "aide"],
    questions=[q("Je fais toutes les démarches et je suis épuisée.", "connaitre_une_demarche"),
               q("Est-ce que j'ai droit à quelque chose ?", "comprendre_ses_droits")],
    limites=["L'éligibilité à une aide n'est jamais décidée par l'assistant : elle relève de l'évaluation du service compétent."],
))

F.append(fiche(
    "mda_var_psychologue", "service", "Parler à une psychologue (Maison des aidants du Var)",
    "Une psychologue reçoit les aidants au siège de la Maison des aidants, sur orientation de l'assistante sociale. "
    "Elle fait aussi des accompagnements par téléphone dans tout le Var.",
    ["soutien_psychologique", "sante_et_epuisement_de_l_aidant"], PUBLIC_MDA, "MDA",
    "Une psychologue intervient sur orientation de l’assistante sociale.",
    conditions=["Sur orientation de l'assistante sociale de la MDA.", "Sur rendez-vous."],
    demarches=["Appeler la MDA pour un premier entretien.",
               "Rendez-vous au siège : le premier mardi du mois (journée) ou le troisième jeudi du mois (après-midi).",
               "Ou accompagnement par téléphone sur l'ensemble du Var."],
    organisme="Département du Var — Maison départementale des aidants",
    quand=["La personne exprime de la fatigue morale, de la tristesse, un sentiment d'être dépassée (hors danger immédiat)."],
    vers=[MDA_CONTACT],
    message="Ce que vous vivez est lourd. La Maison des aidants peut vous proposer de parler avec une psychologue, au Luc ou par téléphone. Commencez par appeler le 04 94 50 04 53.",
    mots=["psychologue", "parler à quelqu'un", "craquer", "moral", "épuisé", "seul"],
    questions=[q("Je n'arrive plus à souffler.", "signaler_un_epuisement"),
               q("J'ai besoin de parler à quelqu'un.", "obtenir_du_soutien")],
    limites=["Pas un service d'urgence : en cas de danger immédiat ou d'idées suicidaires, appliquer les règles des situations sensibles.",
             "Coût non indiqué sur la page."],
))

F.append(fiche(
    "mda_var_activites_repit", "service", "Activités de répit pour l'aidant et son proche (Maison des aidants du Var)",
    "La Maison des aidants propose des activités de répit : gymnastique adaptée, sophrologie, relaxation, sorties nature ou culturelles. "
    "L'aidant peut y venir avec la personne qu'il aide.",
    ["repit_et_relayage", "sante_et_epuisement_de_l_aidant"], PUBLIC_MDA, "MDA",
    "des activités de répits (gymnastique adaptée, sophrologie, relaxation, sorties nature, sorties culturelles...)",
    conditions=["Ouvertes aux binômes aidant/aidé."],
    demarches=["Consulter le programme du second semestre 2026 (lien sur la page de la MDA) ou appeler la MDA."],
    cout={"valeur": "Le lien du programme parle d'« activités gratuites du second semestre 2026 »", "statut": "a_confirmer"},
    organisme="Département du Var — Maison départementale des aidants",
    quand=["La personne cherche un moment pour souffler ou une activité à partager avec son proche."],
    vers=[MDA_CONTACT],
    message="La Maison des aidants organise des activités pour souffler, que vous pouvez faire avec votre proche. Le programme est sur sa page ; l'accueil peut vous en dire plus au 04 94 50 04 53.",
    mots=["souffler", "sortie", "relaxation", "sophrologie", "activité avec mon proche", "répit"],
    questions=[q("Je n'arrive plus à souffler.", "demander_du_repit"),
               q("On ne sort plus jamais avec mon mari.", "demander_du_repit")],
    limites=["Lieux, dates et horaires non indiqués sur la page : voir le programme ou appeler.",
             "Gratuité seulement mentionnée dans le texte d'un lien : à confirmer.",
             "Ces activités ne remplacent pas une solution de garde ou de relayage du proche."],
    validation="partiellement_verifie", confiance="moyen",
))

F.append(fiche(
    "mda_var_formations", "service", "Formations pour les aidants (Maison des aidants du Var)",
    "La Maison des aidants organise des formations pour les proches aidants, avec différents partenaires.",
    ["formations"], PUBLIC_MDA, "MDA",
    "organise des formations en lien avec différents partenaires",
    demarches=["Demander le programme à la MDA."],
    organisme="Département du Var — Maison départementale des aidants",
    quand=["La personne veut apprendre à mieux accompagner son proche."],
    vers=[MDA_CONTACT],
    message="La Maison des aidants organise des formations pour les aidants. Appelez-la pour connaître les prochaines dates.",
    mots=["formation", "apprendre", "comment faire avec mon proche"],
    questions=[q("Je ne sais pas comment m'y prendre avec mon père.", "obtenir_du_soutien")],
    limites=["Thèmes, dates, lieux et coût non indiqués sur la page.",
             "La page nationale sur les formations gratuites (monparcourshandicap.gouv.fr) n'a pas pu être lue."],
    validation="partiellement_verifie", confiance="moyen",
))

# ---------------------------------------------------------------- Café des aidants
F.append(fiche(
    "cafe_aidants_coeur_du_var", "service", "Café des aidants du Cœur du Var (Le Luc)",
    "Un rendez-vous entre aidants, autour d'un thème, un jeudi par mois de 9h30 à 11h, "
    "à la Maison départementale des aidants au Luc. La MDA le présente comme un groupe de parole.",
    ["groupes_de_parole", "soutien_psychologique", "ressources_locales"], ["tout_aidant"], "CAFE",
    "Nous vous donnons rendez-vous, autour d’un thème, un jeudi par mois de 9h30 à 11h à la maison départementale des aidants",
    demarches=["Contacter l'organisateur avant de venir : 06 26 65 03 47 ou mdacdv@var.fr.",
               "Consulter le programme 2026 (PDF lié sur la page)."],
    zone={"niveau": "local", "territoire": ["Le Luc (83340)", "Cœur du Var"]},
    organisme="Organisé par le Département du Var (« CD Var ») ; page publiée par l'Association Française des aidants",
    quand=["La personne se sent seule ou veut échanger avec d'autres aidants."],
    vers=["Café des aidants du Cœur du Var : 06 26 65 03 47 ; mdacdv@var.fr ; Maison départementale des aidants, Quartier Précoumin, 83340 Le Luc"],
    message="Au Luc, un Café des aidants réunit des aidants un jeudi par mois, de 9h30 à 11h. Pour y participer, vous pouvez appeler le 06 26 65 03 47.",
    mots=["café des aidants", "groupe de parole", "rencontrer d'autres aidants", "pas seul", "échanger"],
    questions=[q("J'aimerais parler avec des gens qui vivent la même chose.", "obtenir_du_soutien"),
               q("Il y a des groupes pour les aidants dans le Var ?", "rechercher_une_ressource_locale")],
    limites=["Dates précises non indiquées sur la page (voir le programme PDF, non lu).",
             "Coût et public non précisés sur la page.",
             "Le 06 26 65 03 47 est aussi le numéro de « Coordination » de la MDA (concordance entre deux sources)."],
))

# ---------------------------------------------------------------- CLIC
F.append(fiche(
    "clic_var_definition", "definition", "Les CLIC : un guichet local pour le maintien à domicile des personnes âgées",
    "Les CLIC (centres locaux d'information et de coordination) informent et orientent les personnes âgées, "
    "les aidants familiaux et les professionnels. Selon leur niveau, ils peuvent aussi évaluer les besoins et coordonner les aides.",
    ["perte_d_autonomie", "maintien_a_domicile", "organismes_et_interlocuteurs", "ressources_locales"],
    ["aidant_personne_agee", "personne_agee"], "CLIC",
    "à la disposition des personnes âgées, des aidants familiaux et des professionnels.",
    conditions=["Niveau 1 : accueil, écoute, information, orientation, soutien aux familles.",
                "Niveau 2 : en plus, évaluation des besoins et plan d'aide personnalisé ; groupes de parole, formation-information, prévention.",
                "Niveau 3 : en plus, suivi des situations les plus complexes et coordination (soins, aide à domicile, accueil de jour, portage de repas, transport, aides techniques, travaux)."],
    demarches=["Contacter le CLIC de son secteur (voir les fiches clic_var_*)."],
    organisme="Département du Var",
    quand=["Une personne âgée a besoin d'aide pour rester à domicile.", "Mon père ne peut plus rester seul."],
    vers=["Le CLIC du secteur (fiches clic_var_*)", MDA_CONTACT],
    message="Pour une personne âgée, le CLIC de votre secteur peut vous informer et vous orienter pour l'aide à domicile.",
    mots=["CLIC", "personne âgée", "rester à la maison", "maintien à domicile", "aide à domicile", "coordination"],
    questions=[q("Mon père ne peut plus rester seul.", "trouver_un_interlocuteur"),
               q("Qui peut m'aider à organiser l'aide à la maison pour ma mère ?", "connaitre_une_demarche")],
    limites=["Contradiction dans la page : elle parle de « neuf » CLIC puis de « 8 CLIC » labellisés ; la liste en compte 8.",
             "Conditions d'accès et coût non indiqués.", "Page non datée."],
))

CLICS = [
    ("toulon", "CLIC de Toulon", "1, 2 et 3", ["Toulon"], "CCAS de Toulon, 100 rue des Remparts, BP 813, 83051 Toulon Cedex",
     "04 94 24 65 25", None, None, "Communes couvertes non listées (le nom indique Toulon)."),
    ("cap_sicie", "CLIC du Cap Sicié (La Seyne)", "1 et 2", ["La Seyne-sur-Mer"],
     "Espace Social Docteur Paul Raybaud, 1 rue Ernest Renan, 83500 La Seyne-sur-Mer", "04 94 06 97 04", None, None,
     "Communes couvertes non listées (le nom indique La Seyne)."),
    ("coudon", "CLIC du Coudon", "1", ["La Valette", "La Garde", "Le Pradet", "Le Revest"],
     "Maison des Seniors et des Familles, 8 rue Jean Baptiste Lavène, 83130 La Garde", "04 22 44 84 73", None, None, None),
    ("provence_verte", "CLIC de Provence Verte", "1 et 2",
     ["Bras", "Brignoles", "Camps-la-Source", "Carcès", "La Celle", "Châteauvert", "Correns", "Cotignac", "Entrecasteaux",
      "Forcalqueiret", "Garéoult", "Mazaugues", "Méounes-lès-Montrieux", "Montfort-sur-Argens", "Nans-les-Pins", "Néoules",
      "Ollières", "Plan-d'Aups-Sainte-Baume", "Pourcieux", "Pourrières", "Rocbaron", "La Roquebrussanne", "Rougiers",
      "Sainte-Anastasie-sur-Issole", "Saint-Maximin-la-Sainte-Baume", "Tourves", "Le Val", "Vins-sur-Caramy"],
     "Maison des Services Publics, 2 rue de l'Hôpital, 83170 Brignoles", "04 94 04 00 38", None,
     "Communauté d'agglomération Provence Verte", None),
    ("hadage", "HADAGE", "1, 2 et 3",
     ["Hyères", "La Londe", "Le Lavandou", "La Crau", "Carqueiranne", "Pierrefeu", "Collobrières", "Le Rayol-Canadel", "Bormes", "Cavalaire"],
     "6 boulevard Chateaubriand, 83400 Hyères", "04 22 59 04 00", "secretariat.hadage@fondationcos.org", None,
     "La Crau figure aussi dans la liste du CLIC de la Vallée du Gapeau : vérifier le CLIC compétent."),
    ("vallee_gapeau", "CLIC de la Vallée du Gapeau", "1",
     ["Belgentier", "La Crau", "La Farlède", "Solliès-Pont", "Solliès-Toucas", "Solliès-Ville"],
     "Centre intercommunal d'action sociale, 1193 avenue des Sénès, 83210 Solliès-Pont", "04 94 33 10 62", "social@ccvg.fr", None,
     "La Crau figure aussi dans la liste d'HADAGE : vérifier le CLIC compétent."),
    ("dracenie", "CLIC de la Dracénie", "1 et 2",
     ["Draguignan", "Figanières", "Flayosc", "Montferrat", "Trans-en-Provence", "Vidauban", "Châteaudouble", "Comps", "Trigance",
      "Le Bourguet", "Bargème", "Brenon", "Châteauvieux", "La Martre", "Ampus", "La Bastide", "Bargemon", "La Roque-Esclapon",
      "Claviers", "Callas", "La Motte", "Le Muy", "Taradeau"],
     "CCAS de Draguignan, 63 rue Marx Dormoy, 83300 Draguignan", "04 94 50 42 20", None, None,
     "Adresse écrite « 63, boulevard Marx Dormoy » sur la page de la Maison des aidants : à vérifier."),
    ("age_83", "CLIC Age 83", "1, 2 et 3",
     ["Callian", "Fayence", "Mons", "Montauroux", "Seillans", "Saint-Paul-en-Forêt", "Tanneron", "Tourettes",
      "Les Adrets-de-l'Estérel", "Bagnols-en-Forêt"],
     "3 bis avenue René Cassin, 83440 Fayence", "04 94 50 00 40", None, None,
     "La page de la Maison des aidants situe le « CLIC Age 83 » au « 1600 route départementale 562 » (Tourettes) : à vérifier."),
]

for slug, nom, niveaux, communes, adresse, tel, mail, gest, vig in CLICS:
    contact = f"{nom} : {tel}" + (f" ; {mail}" if mail else "") + f" ; {adresse}"
    lim = ["Coordonnées non datées : à reconfirmer.", "Conditions d'accès et coût non indiqués sur la page."]
    if vig:
        lim.insert(0, vig)
    F.append(fiche(
        f"clic_var_{slug}", "organisme", f"{nom} (niveau {niveaux})",
        f"Le {nom} informe et oriente les personnes âgées et leurs aidants familiaux de son secteur. "
        f"Il est labellisé niveau {niveaux}.",
        ["perte_d_autonomie", "maintien_a_domicile", "ressources_locales", "organismes_et_interlocuteurs"],
        ["aidant_personne_agee", "personne_agee"], "CLIC",
        f"{nom} - Niveau {niveaux}",
        demarches=[f"Appeler le {tel}."] + ([f"Écrire à {mail}."] if mail else []) + [f"Adresse : {adresse}."],
        zone={"niveau": "local", "territoire": communes},
        organisme=gest or "Département du Var (CLIC labellisé)",
        quand=["La personne aidée est âgée et vit dans une des communes du secteur."],
        vers=[contact],
        message=f"Pour une personne âgée de ce secteur, le {nom} peut vous informer et vous orienter : {tel}.",
        mots=["CLIC"] + communes[:5],
        questions=[q(f"Qui peut m'aider pour ma mère qui vit à {communes[0]} ?", "rechercher_une_ressource_locale")],
        limites=lim,
    ))

# ---------------------------------------------------------------- Service-Public : congé de proche aidant
SP_PUBLIC = ["aidant_salarie", "aidant_personne_agee", "aidant_adulte_handicap"]
F.append(fiche(
    "conge_proche_aidant", "droit", "Le congé de proche aidant (salariés)",
    "Un salarié peut arrêter temporairement de travailler pour s'occuper d'un proche handicapé, âgé ou en perte d'autonomie. "
    "Sans accord collectif, il dure au plus 3 mois, renouvelable, dans la limite d'1 an sur toute la carrière. L'employeur ne peut pas le refuser.",
    ["droits_de_l_aidant", "conges_et_emploi"], SP_PUBLIC, "SP",
    "Le congé de proche aidant est ouvert à tout salarié.",
    conditions=["Être salarié.",
                "La personne aidée réside en France de façon stable et régulière.",
                "Personne aidée : conjoint ou partenaire, ascendant, descendant, enfant à charge, collatéral jusqu'au 4e degré (ou ceux du conjoint), "
                "ou personne âgée ou handicapée avec qui le salarié réside ou a des liens étroits et stables, aidée de façon régulière et fréquente, à titre non professionnel.",
                "Durée maximale fixée par convention ou accord ; à défaut, 3 mois, renouvelable, au plus 1 an sur toute la carrière.",
                "Le congé n'est pas rémunéré par l'employeur, sauf disposition conventionnelle contraire."],
    demarches=["Voir la fiche conge_proche_aidant_demande."],
    zone=dict(NAT), organisme="Employeur ; règles fixées par le Code du travail (fiche Service-Public, DILA)",
    quand=["La personne salariée se demande si elle peut s'absenter de son travail pour aider."],
    vers=["Son employeur ou son service des ressources humaines", "La Maison des aidants du Var pour être accompagnée (04 94 50 04 53)"],
    message="Si vous êtes salarié, le congé de proche aidant peut vous permettre d'arrêter temporairement de travailler pour aider votre proche. Votre employeur ne peut pas le refuser, mais il faut respecter un délai et fournir des justificatifs.",
    mots=["congé", "m'absenter du travail", "mon employeur", "arrêter de travailler", "temps partiel"],
    questions=[q("Est-ce que j'ai le droit de m'absenter de mon travail ?", "comprendre_ses_droits"),
               q("Mon patron peut-il refuser que je m'arrête pour ma mère ?", "comprendre_ses_droits")],
    limites=["Concerne les salariés : la page ne traite pas des fonctionnaires, des indépendants ni des demandeurs d'emploi.",
             "La durée peut différer selon la convention collective : vérifier auprès de l'employeur.",
             "Ancienneté requise : non indiquée sur la page."],
))

F.append(fiche(
    "conge_proche_aidant_demande", "demarche", "Demander un congé de proche aidant",
    "Le salarié prévient son employeur au moins 1 mois avant le départ, par un moyen qui prouve la date. "
    "En cas d'urgence (aggravation soudaine attestée par un médecin, crise, fin brutale d'un hébergement), il peut partir sans délai.",
    ["conges_et_emploi", "demarches_administratives"], SP_PUBLIC, "SP",
    "Situation de crise nécessitant une action urgente du salarié",
    conditions=["Délai : au moins 1 mois avant le départ, sauf convention.",
                "Départ immédiat possible en cas d'urgence liée à une dégradation soudaine de l'état de santé (certificat médical), de situation de crise, ou de cessation brutale de l'hébergement en établissement (attestée par l'établissement).",
                "Renouvellement : demande au moins 15 jours avant la fin du congé (sans disposition conventionnelle)."],
    demarches=["Informer l'employeur par tout moyen qui permet de justifier la date (par exemple lettre ou courriel recommandé).",
               "Indiquer la volonté de suspendre le contrat, la date de départ, et si on souhaite fractionner ou passer à temps partiel.",
               "Un modèle de lettre est proposé par Service-Public : https://www.service-public.gouv.fr/particuliers/vosdroits/R46971",
               "En cas de refus de l'employeur, le salarié peut saisir le conseil de prud'hommes."],
    pieces=["Déclaration sur l'honneur du lien familial ou de l'aide apportée.",
            "Déclaration sur l'honneur de ne pas avoir déjà pris ce congé, ou de la durée déjà prise.",
            "Selon la situation : décision reconnaissant un taux d'incapacité d'au moins 80 %, ou décision d'attribution de l'APA (allocation personnalisée d'autonomie), ou décision d'une majoration pour tierce personne ou équivalent."],
    zone=dict(NAT), organisme="Employeur ; fiche Service-Public (DILA)",
    quand=["La personne salariée veut faire la demande.", "La situation du proche s'est brusquement aggravée."],
    vers=["Son employeur", "Le conseil de prud'hommes en cas de refus"],
    message="La demande se fait auprès de l'employeur, en général 1 mois avant. Si l'état de votre proche s'est brusquement aggravé, vous pouvez partir sans attendre, avec un certificat médical.",
    mots=["lettre employeur", "délai", "urgence", "certificat médical", "justificatif"],
    questions=[q("Comment je demande ce congé à mon employeur ?", "connaitre_une_demarche"),
               q("Ma mère vient d'être hospitalisée, je dois partir tout de suite.", "connaitre_une_demarche")],
    limites=["Les pièces exactes dépendent de la situation de la personne aidée : vérification par l'employeur nécessaire."],
))

F.append(fiche(
    "conge_proche_aidant_temps_partiel", "droit", "Prendre le congé de proche aidant à temps partiel ou par morceaux",
    "Avec l'accord de l'employeur, le congé peut être pris à temps partiel ou fractionné. "
    "Chaque période dure au moins une demi-journée, avec un préavis de 48 heures.",
    ["conges_et_emploi", "droits_de_l_aidant"], SP_PUBLIC, "SP",
    "En cas de fractionnement du congé, la durée minimale de chaque période de congé est d'une demi-journée.",
    conditions=["Accord de l'employeur nécessaire.", "Préavis de 48 heures avant chaque période.", "Au moins une demi-journée par période."],
    zone=dict(NAT), organisme="Employeur ; fiche Service-Public (DILA)",
    quand=["La personne veut continuer à travailler tout en aidant."],
    vers=["Son employeur"],
    message="Vous pouvez demander à prendre ce congé par demi-journées ou à temps partiel, si votre employeur est d'accord.",
    mots=["temps partiel", "demi-journée", "garder mon travail", "quelques jours"],
    questions=[q("Je ne veux pas arrêter complètement de travailler.", "comprendre_ses_droits")],
    limites=["Dépend de l'accord de l'employeur."],
))

F.append(fiche(
    "ajpa", "aide", "L'allocation journalière du proche aidant (AJPA)",
    "Pendant un congé de proche aidant, l'AJPA compense une partie de la perte de salaire. "
    "Elle est de 66,64 € par jour ou 33,32 € par demi-journée, au plus 22 jours par mois. On la demande à la Caf (ou à la MSA).",
    ["aides_financieres", "conges_et_emploi"], SP_PUBLIC, "SP",
    "66,64 € par journée",
    conditions=["Être en congé de proche aidant (fiche Service-Public F16920).",
                "Au plus 66 jours par personne aidée, et 4 personnes aidées sur toute la carrière, soit 264 jours.",
                "Au plus 22 jours par mois.",
                "Montants à Mayotte : 58,31 € par journée, 29,20 € par demi-journée."],
    demarches=["Remplir le formulaire de demande d'AJPA : https://www.service-public.gouv.fr/particuliers/vosdroits/R57305",
               "L'adresser à la Caf, ou à la MSA pour le régime agricole."],
    cout={"valeur": None, "statut": "non_indique"},
    pec={"description": "66,64 € par journée ; 33,32 € par demi-journée (montants affichés sur la page vérifiée le 15 juin 2026)", "statut": "confirme"},
    zone=dict(NAT), organisme="Caf ou MSA",
    quand=["La personne s'inquiète de perdre son salaire pendant le congé."],
    vers=["La Caf (www.caf.fr) ou la MSA"],
    message="Pendant le congé, vous pouvez demander l'AJPA à la Caf. Elle compense une partie du salaire perdu : 66,64 € par jour, selon la fiche Service-Public. C'est la Caf qui décide.",
    mots=["AJPA", "allocation", "perte de salaire", "être payé", "Caf", "argent"],
    questions=[q("Si je m'arrête pour aider mon père, je serai payé ?", "comprendre_ses_droits"),
               q("Est-ce que j'aurai droit à l'AJPA ?", "comprendre_ses_droits")],
    limites=["Montants susceptibles de revalorisation : vérifier la date de la fiche (« Vérifié le 15 juin 2026 »).",
             "L'attribution relève de la Caf ou de la MSA : l'assistant ne confirme jamais un droit individuel."],
))

F.append(fiche(
    "definition_proche_aidant_conge", "definition", "Qui peut être reconnu comme proche aidant (au sens du congé)",
    "Pour le congé de proche aidant, on peut aider un membre de sa famille, mais aussi une personne âgée ou handicapée "
    "avec qui on vit ou on a des liens étroits et stables. L'aide doit être régulière, fréquente et non professionnelle.",
    ["reconnaissance_du_role_d_aidant", "droits_de_l_aidant"], ["tout_aidant"], "SP",
    "personne âgée ou handicapée avec laquelle il réside ou entretient des liens étroits et stables",
    conditions=["Aide apportée de façon régulière et fréquente, à titre non professionnel (au sens de la fiche congé)."],
    zone=dict(NAT), organisme="Fiche Service-Public (DILA)",
    quand=["La personne ne se considère pas comme aidante parce qu'elle « fait juste ce qu'il faut » ou n'est pas de la famille."],
    vers=["La Maison des aidants du Var (04 94 50 04 53)"],
    message="Vous aidez régulièrement quelqu'un, sans être payé pour cela : beaucoup de personnes dans votre cas sont des proches aidants, même si elles n'utilisent pas ce mot.",
    mots=["je suis juste sa fille", "ce n'est pas mon métier", "voisin", "ami", "je ne suis pas aidant"],
    questions=[q("Je m'occupe de ma mère tous les jours, mais je suis juste son fils.", "se_reconnaitre_comme_aidant"),
               q("J'aide ma voisine âgée, ça compte ?", "se_reconnaitre_comme_aidant")],
    limites=["Définition donnée dans le cadre du congé de proche aidant, pas une définition générale.",
             "Ne pas en déduire l'éligibilité à un droit."],
))

# ---------------------------------------------------------------- Soutenir les aidants (Fédération PFR)
F.append(fiche(
    "definition_repit", "definition", "Qu'est-ce que le répit ?",
    "Le répit, c'est quand un professionnel s'occupe temporairement du proche, à la maison ou dans un établissement. "
    "Il soulage l'aidant principal et aide à éviter son épuisement.",
    ["repit_et_relayage", "sante_et_epuisement_de_l_aidant"], ["tout_aidant"], "SOUTENIR",
    "Le répit c’est permettre qu'un professionnel assure une prise en soin temporaire du proche, chez soi ou dans un établissement",
    zone=dict(NAT), organisme="Fédération des plateformes d'accompagnement et de répit",
    quand=["La personne dit qu'elle n'arrive plus à souffler."],
    vers=["La Maison des aidants du Var (04 94 50 04 53)"],
    message="Souffler n'est pas un luxe : le répit existe pour que quelqu'un prenne le relais auprès de votre proche, quelques heures ou quelques jours.",
    mots=["souffler", "pause", "relais", "quelqu'un pour le garder", "vacances"],
    questions=[q("Je n'arrive plus à souffler.", "demander_du_repit"),
               q("Qui peut rester avec mon mari pendant mon rendez-vous ?", "demander_du_repit")],
    limites=["Définition générale : ne dit rien de l'offre disponible dans le Var ni de son coût."],
))

F.append(fiche(
    "plateformes_accompagnement_repit", "service", "Les plateformes d'accompagnement et de répit",
    "Leurs professionnels informent les aidants, les orientent vers des solutions locales et peuvent les aider dans leurs démarches. "
    "Elles proposent aussi des entretiens avec des psychologues, des groupes de parole et du répit de quelques heures à quelques jours.",
    ["repit_et_relayage", "soutien_psychologique", "groupes_de_parole", "formations", "demarches_administratives"],
    ["aidant_personne_agee", "aidant_adulte_handicap", "aidant_adulte_malade"], "SOUTENIR",
    "formations collectives et vous aider à l’ouverture de droits et à la conduite de démarches administratives",
    zone={"niveau": "non_determine", "territoire": []},
    organisme="Fédération des plateformes d'accompagnement et de répit (contact : federation@soutenirlesaidants.fr)",
    quand=["La personne cherche du répit ou un soutien et a besoin d'un interlocuteur local."],
    vers=["La Maison des aidants du Var (04 94 50 04 53) pour connaître les solutions dans le Var"],
    message="Il existe des plateformes qui proposent du répit et du soutien aux aidants. Pour savoir ce qui existe près de chez vous dans le Var, la Maison des aidants peut vous orienter.",
    mots=["plateforme de répit", "PFR", "relais", "psychologue", "groupe de parole"],
    questions=[q("Il existe une plateforme de répit près de chez moi ?", "rechercher_une_ressource_locale")],
    limites=["Les plateformes listées sur la page sont à Lille, Roubaix-Tourcoing, Béthune, Nantes, dans le Douaisis, à Hénin-Carvin… : aucune dans le Var.",
             "Montants, conditions d'accès et prise en charge non indiqués.",
             "Le site cible aussi les aidants d'enfants handicapés (hors périmètre prioritaire)."],
    confiance="moyen", validation="partiellement_verifie",
))

F.append(fiche(
    "aidant_besoin_d_etre_aide", "vigilance", "Être aidant, c'est aussi avoir le droit d'être aidé",
    "S'occuper d'un proche âgé, malade ou handicapé est parfois une activité à temps plein. "
    "Les sources rappellent que l'aidant a souvent lui-même besoin d'aide.",
    ["reconnaissance_du_role_d_aidant", "sante_et_epuisement_de_l_aidant"], ["tout_aidant"], "SOUTENIR",
    "Être aidant rime souvent avec besoin d’être aidé également",
    zone=dict(NAT), organisme="Fédération des plateformes d'accompagnement et de répit",
    quand=["La personne culpabilise de demander de l'aide ou minimise sa fatigue."],
    vers=["La Maison des aidants du Var (04 94 50 04 53)"],
    message="Demander de l'aide n'est pas un échec. Beaucoup d'aidants en ont besoin, et des services existent pour vous.",
    mots=["culpabilité", "je dois tenir", "c'est normal", "je n'ose pas demander"],
    questions=[q("Je ne veux pas me plaindre, c'est ma mère.", "se_reconnaitre_comme_aidant")],
    limites=["Message de reconnaissance : ne remplace pas une orientation concrète."],
))

# ---------------------------------------------------------------- J'aide je m'évalue
F.append(fiche(
    "jaide_jemevalue", "outil", "« J'aide, je m'évalue » : faire le point sur son risque d'épuisement",
    "Un questionnaire en ligne pour faire le point sur sa situation d'aidant et son risque d'épuisement. "
    "Il est gratuit et anonyme, prend 10 à 15 minutes et donne un bilan personnalisé.",
    ["sante_et_epuisement_de_l_aidant", "reconnaissance_du_role_d_aidant"], ["tout_aidant"], "JAIDE",
    "L’outil est gratuit et anonyme",
    conditions=["Répondre à toutes les questions pour obtenir le bilan."],
    demarches=["Aller sur https://jaidejemevalue.fr/ et cliquer sur « Répondre au questionnaire »."],
    cout={"valeur": "gratuit", "statut": "confirme"},
    zone=dict(NAT), organisme="Fondation France Répit (outil présenté sur la page)",
    quand=["La personne se demande si elle est épuisée, sans être en danger immédiat."],
    vers=["https://jaidejemevalue.fr/", "La Maison des aidants du Var pour en parler ensuite (04 94 50 04 53)"],
    message="Si vous voulez faire le point sur votre fatigue, ce questionnaire gratuit et anonyme prend 10 à 15 minutes. Vous pourrez ensuite en parler à la Maison des aidants.",
    mots=["épuisé", "fatigué", "test", "questionnaire", "est-ce que je tiens le coup"],
    questions=[q("Je fais toutes les démarches et je suis épuisée.", "signaler_un_epuisement"),
               q("Je ne sais pas si je suis à bout.", "signaler_un_epuisement")],
    limites=["Outil d'auto-évaluation : ne remplace ni un professionnel de santé ni un psychologue.",
             "Le contenu du bilan n'est pas décrit sur la page.",
             "Ne pas le proposer seul en cas de détresse ou de danger : appliquer les règles des situations sensibles."],
))

# ---------------------------------------------------------------- Ma Boussole Aidants
F.append(fiche(
    "ma_boussole_aidants", "outil", "Ma Boussole Aidants : un service national pour s'orienter",
    "Un site national et gratuit qui aide les aidants à trouver une information fiable et à s'orienter. "
    "Il propose des parcours guidés, un annuaire de services par lieu et un simulateur d'aides.",
    ["organismes_et_interlocuteurs", "ressources_nationales", "aides_financieres", "demarches_administratives"],
    ["tout_aidant"], "BOUSSOLE",
    "Ce service national et gratuit vous aide à trouver une information fiable et à vous orienter.",
    demarches=["Parcours guidé : https://maboussoleaidants.fr/mon-parcours",
               "Annuaire géolocalisé : https://maboussoleaidants.fr/mes-solutions",
               "Simulateur d'aides : https://simulateur.maboussoleaidants.fr"],
    cout={"valeur": "gratuit", "statut": "confirme"},
    zone=dict(NAT), organisme="Initiative de l'Agirc-Arrco ; site édité par la SCIC Ma Boussole Aidants",
    quand=["La personne veut chercher elle-même des services ou des aides."],
    vers=["https://maboussoleaidants.fr/"],
    message="Pour chercher vous-même des services près de chez vous, le site Ma Boussole Aidants propose un annuaire et un simulateur d'aides gratuits.",
    mots=["annuaire", "simulateur", "aides", "chercher un service", "site internet"],
    questions=[q("Il y a un site pour trouver de l'aide près de chez moi ?", "rechercher_une_ressource_locale"),
               q("À quelles aides financières j'ai droit ?", "comprendre_ses_droits")],
    limites=["Le résultat d'un simulateur n'est pas une décision : seul l'organisme compétent décide.",
             "Contenu sous « Tous droits réservés » : ne pas reprendre ses textes, seulement y renvoyer.",
             "Aucun contact téléphonique sur la page d'accueil."],
    confiance="moyen",
))

# ---------------------------------------------------------------- Caf
F.append(fiche(
    "caf_rubrique_aidant", "orientation", "La Caf : rubrique pour ceux qui s'occupent d'une personne handicapée ou gravement malade",
    "Le site de la Caf a une rubrique « Handicap » avec une entrée « Aidant » et une page sur l'allocation aux adultes handicapés (AAH). "
    "On peut contacter la Caf par téléphone, sur place ou par courriel.",
    ["handicap", "maladie", "aides_financieres", "organismes_et_interlocuteurs"],
    ["aidant_adulte_handicap", "aidant_adulte_malade"], "CAF",
    "Par téléphone, sur place ou par courriel, choisissez !",
    demarches=["Rubrique « Aidant » : https://www.caf.fr/allocataires/aides-et-demarches/ma-situation/handicap/je-m-occupe-d-une-personne-handicapee-ou-gravement-malade",
               "Contacter sa Caf via « Nous contacter » sur www.caf.fr ou l'espace « Mon Compte »."],
    zone=dict(NAT), organisme="Caisse d'allocations familiales",
    quand=["Questions sur l'AAH, l'AJPA ou une prestation de la Caf."],
    vers=["Sa Caf (www.caf.fr, « Nous contacter »)"],
    message="Pour une prestation de la Caf, comme l'AAH ou l'AJPA, le plus sûr est de contacter votre Caf. Elle seule peut étudier votre dossier.",
    mots=["Caf", "AAH", "allocation", "handicap", "gravement malade"],
    questions=[q("Mon frère handicapé touche l'AAH, est-ce que ça change quelque chose pour moi ?", "trouver_un_interlocuteur")],
    limites=["Seule la page d'accueil a été lue : le contenu des rubriques « Aidant » et « AAH » n'est pas dans la base.",
             "Aucun numéro de téléphone n'est affiché sur la page d'accueil : n'en donner aucun.",
             "Page d'accueil rendue en JavaScript : vérification par lecture outillée seulement."],
    confiance="moyen", validation="partiellement_verifie",
))

# ---------------------------------------------------------------- CCAS (capgeris)
CCAS = ["Lorgues", "Draguignan", "Pierrefeu-du-Var", "Solliès-Pont", "Hyères", "La Croix-Valmer", "La Valette-du-Var",
        "Cavalaire-sur-Mer", "Fréjus", "Ramatuelle", "Carqueiranne"]
F.append(fiche(
    "ccas_var_annuaire", "orientation", "Les CCAS et CIAS (action sociale de la commune)",
    "Un annuaire privé recense des CCAS et CIAS du Var (centres communaux ou intercommunaux d'action sociale). "
    "La page ne donne ni définition, ni adresse, ni téléphone.",
    ["organismes_et_interlocuteurs", "ressources_locales"], ["tout_aidant"], "CAPGERIS",
    "24 CCAS & CIAS dans le département du Var",
    demarches=["Pour les coordonnées, passer par la mairie de la commune (non indiqué par la source) ou par la Maison des aidants."],
    zone={"niveau": "local", "territoire": CCAS},
    organisme="Annuaire Capgeris (© Australis), site commercial",
    quand=["La personne demande le CCAS de sa commune."],
    vers=["La Maison des aidants du Var (04 94 50 04 53)"],
    message="Votre commune a peut-être un CCAS (centre communal d'action sociale). Je n'ai pas ses coordonnées vérifiées ; la Maison des aidants peut vous orienter.",
    mots=["CCAS", "mairie", "action sociale", "commune"],
    questions=[q("Où est le CCAS de Fréjus ?", "rechercher_une_ressource_locale")],
    limites=["Source commerciale (devis d'aide à domicile, publicité), non institutionnelle et non datée.",
             "Seule la page 1 (16 entrées sur 24 annoncées) a été lue ; doublons apparents (ex. « C.C.A.S DE LORGUES » et « CCAS LORGUES »).",
             "Aucune adresse ni aucun téléphone sur la page : ne jamais en donner à partir de cette source.",
             "Les CCAS de Toulon et de Draguignan sont confirmés par une source officielle (page CLIC du Département)."],
    confiance="faible", validation="a_valider",
))

# ---------------------------------------------------------------- AID83
F.append(fiche(
    "aid83_aide_a_domicile", "service", "AID83 : aide à domicile autour de Toulon",
    "Une association d'aide à domicile autorisée par le Département. Elle intervient surtout dans un rayon de 15 km autour de Toulon : "
    "ménage, repas, toilette, lever et coucher, accompagnement, aide administrative et garde de jour.",
    ["maintien_a_domicile", "perte_d_autonomie", "handicap", "repit_et_relayage"],
    ["personne_agee", "personne_handicap", "aidant_personne_agee", "aidant_adulte_handicap"], "AID83",
    "Nous intervenons principalement dans un rayon de 15 kms autour de Toulon.",
    conditions=["Évaluation des besoins lors d'un rendez-vous à domicile avec la coordinatrice, non facturé.",
                "Première demande prise en charge dans les 48h (selon la page)."],
    demarches=["Appeler le 04 89 29 11 80 (bureau du lundi au vendredi, 8h-12h et 14h-17h) ou écrire à contact@aid83.org.",
               "Demander un devis en ligne sur le site."],
    cout={"valeur": "31,35 € de l'heure du lundi au samedi ; 37,95 € les dimanches, jours fériés et après 20h ; frais de déplacement en plus (tarifs affichés, non datés)", "statut": "a_confirmer"},
    pec={"description": "La page mentionne des bénéficiaires de l'APA ou de la PCH, un conventionnement OSCAR (caisses de retraite) et un crédit d'impôt de 50 %, selon conditions.", "statut": "a_confirmer"},
    zone={"niveau": "local", "territoire": ["Toulon et environs (rayon de 15 km)"]},
    organisme="AID83, association à but non lucratif (autorisation du Conseil départemental du Var)",
    quand=["La personne cherche une aide à domicile ou une garde de jour dans la région toulonnaise."],
    vers=["AID83 : 04 89 29 11 80 ; contact@aid83.org ; Le Firmament A, 334 Bd. Général Brosset, 83200 Toulon"],
    message="Autour de Toulon, l'association AID83 propose de l'aide à domicile, dont une garde de jour. Les tarifs et la prise en charge sont à vérifier directement avec elle.",
    mots=["aide à domicile", "aide-ménagère", "toilette", "garde", "Toulon", "auxiliaire de vie"],
    questions=[q("Qui peut aider ma mère pour la toilette à Toulon ?", "rechercher_une_ressource_locale"),
               q("Qui peut rester avec mon mari pendant mon rendez-vous ?", "demander_du_repit")],
    limites=["Prestataire parmi d'autres : le citer n'est pas une recommandation ; d'autres services existent (non couverts par les sources).",
             "Tarifs non datés : toujours « à confirmer ».",
             "La page ne parle pas des aidants ni du répit : la « garde de jour » n'est pas détaillée.",
             "Le numéro de garde 24h/24 sert aux bénéficiaires du service, pas aux urgences médicales."],
    confiance="moyen", validation="partiellement_verifie",
))

F.append(fiche(
    "aid83_teleassistance", "service", "AID83 : téléassistance à domicile ou mobile",
    "AID83 installe une téléassistance en partenariat avec Europ Assistance : à domicile (téléalarme) ou mobile et géolocalisée. "
    "La personne peut être mise en relation 24h/24 et 7j/7.",
    ["maintien_a_domicile", "perte_d_autonomie"], ["personne_agee", "personne_handicap"], "AID83",
    "50 % de crédit d'impôt sur votre abonnement",
    demarches=["Contacter AID83 : 04 89 29 11 80 ou contact@aid83.org."],
    cout={"valeur": "Abonnement non chiffré sur la page ; crédit d'impôt de 50 % mentionné", "statut": "a_confirmer"},
    zone={"niveau": "local", "territoire": ["Toulon et environs (rayon de 15 km)"]},
    organisme="AID83 (partenariat Europ Assistance)",
    quand=["Le proche vit seul et l'aidant s'inquiète d'une chute ou d'un malaise."],
    vers=["AID83 : 04 89 29 11 80"],
    message="Si votre proche vit seul, une téléassistance lui permet d'appeler à l'aide à tout moment. AID83 en propose autour de Toulon ; demandez-leur les conditions.",
    mots=["téléalarme", "bracelet", "chute", "vit seul", "bouton d'appel"],
    questions=[q("Mon père ne peut plus rester seul.", "rechercher_une_ressource_locale"),
               q("J'ai peur que ma mère tombe la nuit.", "rechercher_une_ressource_locale")],
    limites=["Prix de l'abonnement non indiqué.", "Prestataire parmi d'autres."],
    confiance="moyen", validation="partiellement_verifie",
))


# ---------------------------------------------------------------- contrôle qualité automatique
REQUIRED = ["id", "type", "titre", "resume_simple", "besoins_couverts", "public_concerne", "conditions", "demarches",
            "pieces_a_prevoir", "cout", "prise_en_charge", "zone_geographique", "organisme_responsable", "orientation",
            "mots_cles_utilisateur", "questions_utilisateur_associees", "limites_et_vigilances", "source",
            "niveau_confiance", "statut_validation"]
TYPES = {"droit", "aide", "service", "organisme", "demarche", "outil", "definition", "vigilance", "orientation"}
errors = []
ids = set()
for f in F:
    if f["id"] in ids:
        errors.append(f"id en double : {f['id']}")
    ids.add(f["id"])
    for k in REQUIRED:
        if k not in f:
            errors.append(f"{f['id']} : champ manquant {k}")
    if f["type"] not in TYPES:
        errors.append(f"{f['id']} : type invalide")
    if f["cout"]["statut"] not in {"confirme", "a_confirmer", "non_indique"}:
        errors.append(f"{f['id']} : statut coût invalide")
    if f["zone_geographique"]["niveau"] not in {"national", "regional", "departemental", "local", "non_determine"}:
        errors.append(f"{f['id']} : niveau géographique invalide")
    s = f["source"]
    if not (s["url"] and s["date_consultation"] and s["extrait_justificatif"]):
        errors.append(f"{f['id']} : traçabilité incomplète")
    if len(s["extrait_justificatif"].split()) > 30:
        errors.append(f"{f['id']} : extrait trop long")
    if f["niveau_confiance"] not in {"eleve", "moyen", "faible"} or f["statut_validation"] not in {"verifie", "partiellement_verifie", "a_valider"}:
        errors.append(f"{f['id']} : confiance/validation invalide")
if errors:
    print("\n".join(errors))
    sys.exit(1)

out = sys.argv[1]
with open(out, "w", encoding="utf-8") as fh:
    json.dump(F, fh, ensure_ascii=False, indent=2)
    fh.write("\n")
print(f"{len(F)} fiches écrites dans {out}")
for f in F:
    print(f"| `{f['id']}` | {f['type']} | {f['titre']} | {f['zone_geographique']['niveau']} | {f['source']['nom'].split(' —')[0].split(' (')[0]} | {f['niveau_confiance']} | {f['statut_validation']} |")
