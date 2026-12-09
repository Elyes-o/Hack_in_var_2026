// Contrôle des réponses du chatbot avant affichage.
// Une réponse d'IA n'est pas une donnée de confiance : elle peut contenir une erreur de format,
// ou un contenu piégé si quelqu'un a manipulé l'agent (injection de prompt, fiche modifiée…).
// On ne garde que ce que le front sait afficher, avec des liens http(s) uniquement.

import { SOURCES } from '../data/sources.js'

const MAX_BLOCS = 12
const MAX_ELEMENTS = 8
const MAX_TEXTE = 1500
const MAX_TITRE = 160
const COULEURS = ['magenta', 'orange', 'violet', 'jaune', 'bleu', 'rouge', 'vert']

const texte = (v, max = MAX_TEXTE) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

// Seuls les liens web (http/https) sont acceptés : pas de javascript:, data:, file:…
export function safeUrl(v) {
  if (typeof v !== 'string') return null
  try {
    const u = new URL(v.trim())
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
  } catch {
    return null
  }
}

const couleur = (v) => (COULEURS.includes(v) ? v : 'magenta')

function lien(l) {
  if (!l || typeof l !== 'object') return undefined
  const source = typeof l.source === 'string' && SOURCES[l.source] ? l.source : undefined
  const url = safeUrl(l.url) ?? undefined
  if (!source && !url) return undefined
  return { label: texte(l.label, 80) || 'En savoir plus', source, url }
}

const liste = (v) => (Array.isArray(v) ? v.slice(0, MAX_ELEMENTS) : [])

function bloc(b) {
  if (!b || typeof b !== 'object') return null
  switch (b.type) {
    case 'text': {
      const t = texte(b.text)
      return t ? { type: 'text', text: t } : null
    }
    case 'callout':
      return { type: 'callout', tone: couleur(b.tone), title: texte(b.title, MAX_TITRE), text: texte(b.text), link: lien(b.link) }
    case 'urgent': {
      const t = texte(b.text)
      return t ? { type: 'urgent', text: t } : null
    }
    case 'cards': {
      const items = liste(b.items)
        .filter((c) => c && typeof c === 'object')
        .map((c) => ({ color: couleur(c.color), title: texte(c.title, MAX_TITRE), text: texte(c.text), link: lien(c.link) }))
        .filter((c) => c.title || c.text)
      return items.length ? { type: 'cards', items } : null
    }
    case 'compare': {
      const items = liste(b.items)
        .filter((c) => c && typeof c === 'object')
        .map((c) => ({
          color: couleur(c.color),
          title: texte(c.title, MAX_TITRE),
          tag: texte(c.tag, MAX_TITRE),
          points: liste(c.points).map((p) => texte(p, 300)).filter(Boolean),
        }))
        .filter((c) => c.title)
      return items.length ? { type: 'compare', items } : null
    }
    case 'steps': {
      const items = liste(b.items)
        .filter((s) => s && typeof s === 'object')
        .map((s) => ({ title: texte(s.title, MAX_TITRE), text: texte(s.text), link: lien(s.link) }))
        .filter((s) => s.title)
      return items.length ? { type: 'steps', items } : null
    }
    case 'sources': {
      const keys = liste(b.keys).filter((k) => typeof k === 'string' && SOURCES[k])
      return keys.length ? { type: 'sources', keys } : null
    }
    case 'quiz':
      return { type: 'quiz' }
    default:
      return null
  }
}

// Clés des titres/cartes uniques, pour éviter les doublons de clé React.
function dedoublonner(items) {
  const vus = new Set()
  return items.filter((i) => {
    const k = i.title || i.text
    if (vus.has(k)) return false
    vus.add(k)
    return true
  })
}

export function sanitizeBlocks(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .slice(0, MAX_BLOCS)
    .map(bloc)
    .filter(Boolean)
    .map((b) => (b.items ? { ...b, items: dedoublonner(b.items) } : b))
}

export function sanitizeFollowups(raw) {
  return liste(raw)
    .map((f) => texte(f, 120))
    .filter(Boolean)
    .slice(0, 5)
}
