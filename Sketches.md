# Sketchs du front — 3 propositions

> 9 décembre. Croquis de travail pour Elyes ; les contenus des fiches sont des exemples, à remplacer par les vraies fiches de Soelie.

## A. La conversation d'abord (mobile)

Une seule question à l'accueil : la personne raconte sa situation, le chatbot répond avec des fiches et ses sources.

```text
┌────────────────────────────────┐    ┌────────────────────────────────┐
│ Aidants du Var                 │    │ Aidants du Var                 │
├────────────────────────────────┤    ├────────────────────────────────┤
│                                │    │ Vous : Ma mère a Alzheimer...  │
│ Vous aidez un proche ?         │    │                                │
│ Racontez-nous, avec vos mots.  │    │ ● Vous êtes un proche aidant.  │
│ ┌────────────────────────────┐ │    │   Ce qui peut vous aider :     │
│ │ Ma mère a Alzheimer, je    │ │    │ ┌────────────────────────────┐ │
│ │ m'occupe d'elle seul...    │ │    │ │ Temps libéré               │ │
│ │                            │ │    │ │ Quelques heures de répit   │ │
│ └────────────────────────────┘ │    │ │ Gratuit · source : var.fr  │ │
│              [ Envoyer ► ]     │    │ └────────────────────────────┘ │
│                                │    │ ┌────────────────────────────┐ │
│ Ou commencez par :             │    │ │ Café des aidants           │ │
│ ( Je suis épuisé(e) )          │    │ │ Groupe de parole · MDA     │ │
│ ( Souffler quelques heures )   │    │ └────────────────────────────┘ │
│ ( Quelles aides pour moi ? )   │    │ Sources : var.fr, soutenir...  │
│                                │    │ ► Appeler la MDA               │
│ ► Parler à quelqu'un : la MDA  │    │                                │
└────────────────────────────────┘    │ [ Votre question...       ► ]  │
                                      └────────────────────────────────┘
```

## B. Le parcours guidé (mobile)

4 questions oui/non pour se reconnaître aidant, puis le choix d'un besoin et de sa commune. Le chat vient ensuite.

```text
┌────────────────────────────────┐    ┌────────────────────────────────┐
│ Aidants du Var                 │    │ Aidants du Var                 │
├────────────────────────────────┤    ├────────────────────────────────┤
│ Question 1 sur 4      ■□□□     │    │ Vous êtes un proche aidant.    │
│                                │    │ Vous n'êtes pas seul(e).       │
│ Aidez-vous régulièrement un    │    │                                │
│ proche dans sa vie de tous     │    │ De quoi avez-vous besoin ?     │
│ les jours ?                    │    │ ┌─────────────┐┌─────────────┐ │
│                                │    │ │ Souffler    ││ Mes droits  │ │
│ Parent, conjoint, enfant, ami  │    │ └─────────────┘└─────────────┘ │
│                                │    │ ┌─────────────┐┌─────────────┐ │
│ ┌────────────┐ ┌────────────┐  │    │ │ En parler   ││ Me former   │ │
│ │    Oui     │ │    Non     │  │    │ └─────────────┘└─────────────┘ │
│ └────────────┘ └────────────┘  │    │                                │
│                                │    │ Votre commune :                │
│                                │    │ [ Brignoles               ▼ ]  │
│ Je ne sais pas, je veux en     │    │                                │
│ parler à quelqu'un ►           │    │ [ Poser ma question      ► ]   │
└────────────────────────────────┘    └────────────────────────────────┘
```

## C. Le portail (ordinateur)

Recherche par besoin et commune, liste des solutions à gauche, chat toujours ouvert à droite.

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Aidants du Var          Maison départementale des aidants  ► Appeler │
├──────────────────────────────────────────────────────────────────────┤
│ Que cherchez-vous ?  [ souffler quelques heures    ] [ Commune ▼ ]   │
│                                                                      │
│ ( Souffler )  ( Mes droits )  ( En parler )  ( Me former )  ( Soins )│
├────────────────────────────────────────┬─────────────────────────────┤
│ 12 solutions près de Brignoles         │ Une question ?              │
│ ┌──────────────────────────────────┐   │ ● Bonjour, décrivez-moi     │
│ │ Temps libéré · Gratuit           │   │   votre situation.          │
│ │ CRT Var · source var.fr          │   │                             │
│ └──────────────────────────────────┘   │                             │
│ ┌──────────────────────────────────┐   │                             │
│ │ Relayage · 20 €/jour             │   │                             │
│ │ Le Fil d'Argent                  │   │                             │
│ └──────────────────────────────────┘   │ [ Votre message...     ► ]  │
└────────────────────────────────────────┴─────────────────────────────┘
```

## Recommandation pour la démo de ce soir

B pour l'entrée (écran de gauche), puis l'écran de réponse de A. C'est le parcours de 3 écrans prévu dans [Orga.md](Orga.md).
