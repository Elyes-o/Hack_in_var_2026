// Moteur du chat.
// - Si VITE_CHAT_API_URL est défini (le back, voir back/), on lui envoie
//   { message, sessionId }. Réponse attendue : { blocks: [...], followups: [...] }
//   (même format que ci-dessous) ou { text: "..." }.
// - Sinon, on utilise des réponses simulées pour la démo. Elles ne donnent aucun chiffre
//   ni contact inventé : elles renvoient vers les 5 sources de Ressources.md.
// - Les réponses de l'API passent par sanitize.js avant d'être affichées.

import { sanitizeBlocks, sanitizeFollowups } from './sanitize.js'

const API_URL = import.meta.env?.VITE_CHAT_API_URL
export const LIVE = Boolean(API_URL)
const TIMEOUT_MS = 45000
export const MAX_QUESTION = 1000

// Identifiant de la conversation : le back s'en sert pour retrouver les échanges précédents.
// Nouveau à chaque chargement de la page. Il doit être imprévisible (sinon quelqu'un pourrait
// écrire dans la conversation d'un autre) : 128 bits tirés par crypto.getRandomValues, qui
// marche aussi en HTTP (contrairement à crypto.randomUUID).
const SESSION_ID = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

// Masque les données personnelles évidentes avant l'envoi : e-mail, téléphone,
// numéro de Sécurité sociale. L'assistant n'en a pas besoin pour répondre.
const MOTIFS_PERSO = [
  [/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[e-mail masqué]'],
  [/\b[12]\s?\d{2}\s?\d{2}\s?(?:\d{2}|2A|2B)\s?\d{3}\s?\d{3}(?:\s?\d{2})?\b/gi, '[numéro masqué]'],
  [/(?:\+33\s?|\b0)[1-9](?:[\s.-]?\d{2}){4}\b/g, '[téléphone masqué]'],
]

export function masquerDonneesPerso(texte) {
  let masque = false
  let t = texte
  for (const [motif, remplacement] of MOTIFS_PERSO) {
    t = t.replace(motif, () => {
      masque = true
      return remplacement
    })
  }
  return { texte: t, masque }
}

export const SUGGESTIONS = [
  'Suis-je considéré comme proche aidant ?',
  'J’ai besoin de souffler, que faire ?',
  'Quelles aides existent pour moi ?',
  'Je me sens épuisé(e)',
  'Comment contacter la Maison des aidants ?',
]

export const WELCOME = [
  {
    type: 'text',
    text: 'Bonjour, je suis l’assistant Cap Aidant. Vous aidez un parent, un conjoint, un enfant ou un ami ? Je vous explique vos droits et je vous dis vers qui vous tourner, près de chez vous, dans le Var.',
  },
  {
    type: 'text',
    text: 'Posez votre question avec vos mots, ou touchez une des questions ci-dessous.',
  },
]

const INTENTS = [
  {
    id: 'aidant',
    match: /(suis[- ]je|considér|reconna|c.?est quoi un|qu.?est[- ]ce qu.?un|définition).*aidant|aidant\s*\?|proche aidant/i,
    reply: () => [
      {
        type: 'text',
        text: 'Bonne question. Beaucoup de personnes aident un proche sans savoir qu’elles sont « aidantes ». Répondez à 4 questions, je vous dis ce qu’il en est.',
      },
      { type: 'quiz' },
    ],
    followups: ['J’ai besoin de souffler, que faire ?', 'Quelles aides existent pour moi ?'],
  },
  {
    id: 'epuisement',
    match: /épuis|epuis|fatigu|à bout|a bout|craque|plus la force|n.?en peux plus|déprim|(?:me sens|suis|sentir|tellement|très|si) seule?\b/i,
    reply: () => [
      {
        type: 'callout',
        tone: 'rouge',
        title: 'Vous n’êtes pas seul(e)',
        text: 'Ce que vous ressentez est fréquent chez les aidants. En parler, c’est déjà prendre soin de vous. Des personnes sont là pour vous écouter.',
      },
      {
        type: 'cards',
        items: [
          {
            icon: 'users',
            color: 'magenta',
            title: 'Parler à quelqu’un',
            text: 'La Maison départementale des aidants propose un soutien psychologique et des cafés des aidants.',
            link: { label: 'Voir la Maison des aidants', source: 'mda' },
          },
          {
            icon: 'check',
            color: 'violet',
            title: 'Faire le point',
            text: 'Un questionnaire rapide pour mesurer votre fatigue et savoir quoi faire.',
            link: { label: 'J’aide, je m’évalue', source: 'evaluation' },
          },
          {
            icon: 'pin',
            color: 'bleu',
            title: 'Savoir à qui s’adresser',
            text: 'La liste des interlocuteurs quand on est à bout, selon votre situation.',
            link: { label: 'Lire la fiche', source: 'epuisement' },
          },
        ],
      },
      {
        type: 'urgent',
        text: 'En cas d’urgence, appelez le 15 (Samu) ou le 112. Si vous avez des idées noires, appelez le 3114 : c’est gratuit, 24 h/24.',
      },
      { type: 'sources', keys: ['mda', 'evaluation', 'epuisement'] },
    ],
    followups: ['J’ai besoin de souffler, que faire ?', 'Comment contacter la Maison des aidants ?'],
  },
  {
    id: 'repit',
    match: /souffl|répit|repit|relais|relayage|pause|vacances|temps (pour moi|libéré|libre)|me reposer|garde/i,
    reply: () => [
      {
        type: 'text',
        text: 'Souffler, c’est important, pour vous comme pour votre proche. La Maison départementale des aidants présente deux solutions à ne pas confondre :',
      },
      {
        type: 'compare',
        items: [
          {
            color: 'orange',
            icon: 'clock',
            title: 'Le temps libéré',
            tag: 'Quelques heures',
            points: [
              'Pour un rendez-vous, une activité, une démarche.',
              'Un professionnel prend le relais au domicile.',
            ],
          },
          {
            color: 'violet',
            icon: 'home',
            title: 'Le relayage',
            tag: 'Un ou plusieurs jours',
            points: [
              'Pour une absence plus longue.',
              'Un relais vient au domicile : votre proche garde ses repères.',
            ],
          },
        ],
      },
      {
        type: 'callout',
        tone: 'magenta',
        title: 'Conditions et coût',
        text: 'Ils dépendent de votre situation. La Maison départementale des aidants vous dit à quoi vous avez droit.',
        link: { label: 'Contacter la Maison des aidants', source: 'mda' },
      },
      { type: 'sources', keys: ['mda'] },
    ],
    followups: ['Quelles aides existent pour moi ?', 'Je me sens épuisé(e)'],
  },
  {
    id: 'mda',
    match: /maison|mda|contact|appeler|téléphone|telephone|adresse|rendez|café|cafe|formation|où aller|ou aller/i,
    reply: () => [
      {
        type: 'text',
        text: 'La Maison départementale des aidants est le lieu du Département du Var pour les proches aidants. Voici ce qu’elle propose :',
      },
      {
        type: 'cards',
        items: [
          { icon: 'users', color: 'magenta', title: 'Accompagnement', text: 'Social et psychologique, en rendez-vous individuel.' },
          { icon: 'chat', color: 'orange', title: 'Cafés des aidants', text: 'Des groupes de parole pour échanger entre aidants.' },
          { icon: 'book', color: 'bleu', title: 'Formations', text: 'Par exemple sur la maladie d’Alzheimer.' },
          { icon: 'heart', color: 'vert', title: 'Répit', text: 'Activité physique adaptée, relaxation, sorties.' },
        ],
      },
      {
        type: 'callout',
        tone: 'magenta',
        title: 'Coordonnées et horaires',
        text: 'Retrouvez-les à jour sur le site du Département.',
        link: { label: 'La Maison des aidants sur var.fr', source: 'mda' },
      },
      { type: 'sources', keys: ['mda'] },
    ],
    followups: ['J’ai besoin de souffler, que faire ?', 'Quelles aides existent pour moi ?'],
  },
  {
    id: 'aides',
    match: /\baides?\b|droit|financ|argent|allocation|apa|congé|conge|indemn|payer|coût|cout/i,
    reply: () => [
      {
        type: 'text',
        text: 'Les aides dépendent de votre situation et de celle de votre proche. Voici par où commencer, du plus simple au plus complet :',
      },
      {
        type: 'steps',
        items: [
          {
            title: 'Trouver les aides près de chez vous',
            text: 'Répondez à quelques questions : le site vous montre les aides et les interlocuteurs de votre commune.',
            link: { label: 'Ma Boussole Aidants', source: 'boussole' },
          },
          {
            title: 'Comprendre vos droits',
            text: 'Congés, aides financières, répit : les droits des aidants expliqués simplement.',
            link: { label: 'Soutenir les aidants', source: 'soutenir' },
          },
          {
            title: 'Être accompagné(e) dans le Var',
            text: 'Une assistante sociale de la Maison départementale des aidants peut vous aider dans vos démarches.',
            link: { label: 'Maison des aidants', source: 'mda' },
          },
        ],
      },
      { type: 'sources', keys: ['boussole', 'soutenir', 'mda'] },
    ],
    followups: ['J’ai besoin de souffler, que faire ?', 'Comment contacter la Maison des aidants ?'],
  },
]

const FALLBACK = {
  id: 'autre',
  reply: () => [
    {
      type: 'text',
      text: 'Je n’ai pas encore de réponse précise à cette question. Le mieux est d’en parler à une personne qui connaît bien le sujet.',
    },
    {
      type: 'cards',
      items: [
        {
          icon: 'users',
          color: 'magenta',
          title: 'Maison des aidants',
          text: 'Pour être écouté(e) et orienté(e), dans le Var.',
          link: { label: 'Voir sur var.fr', source: 'mda' },
        },
        {
          icon: 'pin',
          color: 'bleu',
          title: 'Ma Boussole Aidants',
          text: 'Pour trouver les interlocuteurs près de chez vous.',
          link: { label: 'Ouvrir le site', source: 'boussole' },
        },
      ],
    },
    { type: 'sources', keys: ['mda', 'boussole'] },
  ],
  followups: SUGGESTIONS.slice(0, 3),
}

function mockAnswer(question) {
  const intent = INTENTS.find((i) => i.match.test(question)) ?? FALLBACK
  return { blocks: intent.reply(), followups: intent.followups, audio: intent.id }
}

// Réponses de démo qui ont un enregistrement audio (public/audio/<id>.mp3).
// Générés par scripts/generer-audio.mjs.
export const DEMO_ANSWERS = [
  { id: 'bienvenue', blocks: WELCOME },
  ...INTENTS.map((i) => ({ id: i.id, blocks: i.reply() })),
  { id: FALLBACK.id, blocks: FALLBACK.reply() },
]

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export async function ask(question) {
  if (API_URL) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question.slice(0, MAX_QUESTION), sessionId: SESSION_ID }),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      const followups = sanitizeFollowups(data?.followups)
      const suite = followups.length ? followups : SUGGESTIONS
      const blocks = sanitizeBlocks(data?.blocks)
      if (blocks.length) return { blocks, followups: suite }
      const text = data?.text ?? data?.answer ?? data?.output
      const propre = sanitizeBlocks([{ type: 'text', text }])
      if (propre.length) return { blocks: propre, followups: suite }
      throw new Error('Réponse vide ou illisible')
    } catch (e) {
      console.warn('[Cap Aidant] API indisponible, réponse simulée utilisée.', e)
    }
  }
  await wait(700 + Math.random() * 500)
  return mockAnswer(question)
}
