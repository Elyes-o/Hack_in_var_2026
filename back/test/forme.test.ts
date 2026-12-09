import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ReponseModele } from '../src/contrat.ts'
import { lireReponse, URGENT, versFront as versFrontLue } from '../src/forme.ts'

// Le chemin réel : texte du modèle → lecture → blocs du front.
const versFront = (contenu: string | null, question: string) => versFrontLue(lireReponse(contenu), question)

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
  for (const contenu of [null, '', 'pas du JSON', '{"blocks":"non"}', '{"blocks":[{"type":"cards"}]}']) {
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

test('un bloc invalide est écarté sans perdre le reste de la réponse', () => {
  const contenu = JSON.stringify({ blocks: [{ type: 'cards', items: [] }, { type: 'text', text: 'Bonjour' }, 'x'], followups: ['Et après ?'] })
  assert.deepEqual(versFront(contenu, 'q'), { blocks: [{ type: 'text', text: 'Bonjour' }], followups: ['Et après ?'] })
})

test('une réponse entourée d’un bloc de code Markdown est lue', () => {
  const r = versFront('```json\n' + reponse({ blocks: [bloc('text', { text: 'Bonjour' })] }) + '\n```', 'q')
  assert.deepEqual(r.blocks, [{ type: 'text', text: 'Bonjour' }])
})

test('le message d’urgence et les sources restent dans les 12 blocs affichés par le front', () => {
  const blocs = Array.from({ length: 8 }, () => bloc('fiches', { text: 'Voici :', ids: ['ajpa'] }))
  const { blocks } = versFront(reponse({ blocks: blocs }), 'Je n’en peux plus')
  assert.ok(blocks.length <= 12)
  assert.equal(blocks[0].type, 'urgent')
  assert.equal(blocks.at(-1)?.type, 'sources')
})
