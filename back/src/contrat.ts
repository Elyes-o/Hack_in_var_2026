// Les formats échangés avec le front et avec le modèle, définis une seule fois.
// Les schémas zod servent à la fois à valider et à décrire (JSON Schema envoyé à ninfer).
import { z } from 'zod'

/** Un enum zod dont les valeurs sont les clés d'un objet : la table reste la seule liste. */
export const enumDesCles = <K extends string>(objet: Record<K, unknown>) =>
  z.enum(Object.keys(objet) as [K, ...K[]])

// ---------------------------------------------------------------- front → back

export const RequeteChat = z.object({
  message: z.string().trim().min(1).max(2000),
  sessionId: z.string().regex(/^[\w-]{16,100}$/),
})
export type RequeteChat = z.infer<typeof RequeteChat>

// ---------------------------------------------------------------- modèle → back

/** Les types de bloc que le modèle peut écrire, avec la consigne qu'il reçoit pour chacun. */
export const BLOCS_MODELE = {
  text: 'un paragraphe court, title vide.',
  fiches: 'les fiches à montrer en cartes, par leurs ids (renvoyés par l’outil) ; text peut introduire la liste en une phrase.',
  callout: 'un encadré avec un title et un text, pour une condition ou une limite importante.',
  quiz: 'le questionnaire « Suis-je aidant ? », title et text vides.',
  urgent: 'le message d’urgence, title et text vides (il est rempli automatiquement).',
}

export const BlocModele = z.object({
  type: enumDesCles(BLOCS_MODELE),
  title: z.string(),
  text: z.string(),
  ids: z.array(z.string()),
})

export const ReponseModele = z.object({
  blocks: z.array(BlocModele),
  sources: z.array(z.string()),
  followups: z.array(z.string()),
})
export type ReponseModele = z.infer<typeof ReponseModele>

// ---------------------------------------------------------------- back → front
// Sous-ensemble des blocs que le front sait afficher (front/src/lib/sanitize.js).

export type Couleur = 'magenta' | 'orange' | 'violet' | 'bleu' | 'rouge' | 'vert'
export type Carte = { color: Couleur; title: string; text: string; link: { label: string; url: string } }

export type BlocFront =
  | { type: 'text'; text: string }
  | { type: 'cards'; items: Carte[] }
  | { type: 'callout'; tone: Couleur; title: string; text: string }
  | { type: 'quiz' }
  | { type: 'urgent'; text: string }
  | { type: 'sources'; keys: string[] }

export type ReponseFront = { blocks: BlocFront[]; followups: string[] }
