import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ReponseModele } from '../src/contrat.ts'
import { URGENT, versFront } from '../src/forme.ts'

const reponse = (r: Partial<ReponseModele>) => JSON.stringify({ blocks: [], sources: [], followups: [], ...r })
const bloc = (type: ReponseModele['blocks'][number]['type'], b: Partial<ReponseModele['blocks'][number]> = {}) =>
  ({ type, title: '', text: '', ids: [], ...b })

test('les cartes viennent des fiches, les ids inconnus sont écartés', () => {
  const { blocks } = versFront(reponse({ blocks: [bloc('fiches', { ids: ['ajpa', 'inventee', 'ajpa'] })] }), 'question')
  assert.deepEqual(blocks.map((b) => b.type), ['cards', 'sources'])
  const cartes = blocks[0].type === 'cards' ? blocks[0].items : []
  assert.equal(cartes.length, 1)
  assert.match(cartes[0].link.url, /^https:\/\/www\.service-public\.gouv\.fr\//)
  assert.deepEqual(blocks[1], { type: 'sources', keys: ['conge'] })
})

test('le Markdown du modèle est retiré, les suites limitées à trois', () => {
  const r = versFront(reponse({ blocks: [bloc('text', { text: '**Bonjour**' })], followups: ['- a', 'b', '', 'c', 'd'] }), 'q')
  assert.deepEqual(r.blocks, [{ type: 'text', text: 'Bonjour' }])
  assert.deepEqual(r.followups, ['a', 'b', 'c'])
})

test('une réponse illisible donne un message de repli avec la MDA', () => {
  for (const contenu of [null, '', 'pas du JSON', '{"blocks":"non"}']) {
    const { blocks } = versFront(contenu, 'q')
    assert.equal(blocks[0].type, 'text')
    assert.deepEqual(blocks.at(-1), { type: 'sources', keys: ['mda', 'boussole'] })
  }
})

test('le message d’urgence est en tête si le modèle le demande ou si la question exprime une détresse', () => {
  const enTete = (contenu: string, question: string) => versFront(contenu, question).blocks[0]
  const simple = reponse({ blocks: [bloc('text', { text: 'Bonjour' })] })
  assert.deepEqual(enTete(simple, 'Je n’en peux plus'), { type: 'urgent', text: URGENT })
  assert.deepEqual(enTete(reponse({ blocks: [bloc('urgent'), bloc('text', { text: 'x' })] }), 'q'), { type: 'urgent', text: URGENT })
  assert.equal(enTete(simple, 'Quelles aides ?').type, 'text')
})

test('un seul quiz', () => {
  const { blocks } = versFront(reponse({ blocks: [bloc('quiz'), bloc('quiz')] }), 'q')
  assert.equal(blocks.filter((b) => b.type === 'quiz').length, 1)
})
