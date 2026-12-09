import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ChatCompletionMessage, ChatCompletionMessageParam } from 'openai/resources/chat/completions'
import { z } from 'zod'
import { lancerAgent, outil, type Modele } from '../src/agent.ts'

const signal = new AbortController().signal
const final = (content: string): ChatCompletionMessage => ({ role: 'assistant', content, refusal: null })
const appel = (name: string, args: string, id = 'c1'): ChatCompletionMessage => ({
  role: 'assistant', content: null, refusal: null,
  tool_calls: [{ id, type: 'function', function: { name, arguments: args } }],
})

/** Un faux modèle qui joue une suite de réponses et garde les messages reçus. */
function scenario(...reponses: ChatCompletionMessage[]) {
  const recus: ChatCompletionMessageParam[][] = []
  const outilsRecus: number[] = []
  const modele: Modele = async (messages, outils) => {
    recus.push([...messages])
    outilsRecus.push(outils.length)
    const r = reponses.shift()
    if (!r) throw new Error('scénario épuisé')
    return r
  }
  return { modele, recus, outilsRecus }
}

const double = outil({
  nom: 'double',
  description: 'Double un nombre',
  parametres: z.object({ n: z.number() }),
  executer: ({ n }) => ({ resultat: 2 * n }),
})
const messages: ChatCompletionMessageParam[] = [{ role: 'user', content: 'go' }]

test('sans appel d’outil, la réponse du modèle est rendue telle quelle', async () => {
  const { modele } = scenario(final('ok'))
  assert.equal(await lancerAgent({ modele, outils: [double], messages, signal }), 'ok')
})

test('le résultat de l’outil est rendu au modèle, qui répond ensuite', async () => {
  const { modele, recus } = scenario(appel('double', '{"n":21}'), final('42'))
  assert.equal(await lancerAgent({ modele, outils: [double], messages, signal }), '42')
  assert.deepEqual(recus[1].at(-1), { role: 'tool', tool_call_id: 'c1', content: '{"resultat":42}' })
})

test('une erreur d’outil est rendue au modèle au lieu d’interrompre la réponse', async () => {
  for (const [nom, args, attendu] of [
    ['double', '{"n":"x"}', /^Erreur : .*n/],
    ['double', 'pas du json', /^Erreur : /],
    ['inconnu', '{}', /^Erreur : outil inconnu\. Outils disponibles : double\./],
  ] as const) {
    const { modele, recus } = scenario(appel(nom, args), final('fini'))
    assert.equal(await lancerAgent({ modele, outils: [double], messages, signal }), 'fini')
    assert.match(String(recus[1].at(-1)!.content), attendu)
  }
})

test('au-delà du plafond de tours, pas de réponse', async () => {
  const { modele, recus } = scenario(...Array.from({ length: 5 }, (_, i) => appel('double', '{"n":1}', `c${i}`)))
  assert.equal(await lancerAgent({ modele, outils: [double], messages, signal, maxTours: 4 }), null)
  assert.equal(recus.length, 4)
})

test('au dernier tour, le modèle n’a plus d’outils et répond avec les résultats déjà obtenus', async () => {
  const { modele, recus, outilsRecus } = scenario(appel('double', '{"n":1}', 'c1'), appel('double', '{"n":2}', 'c2'), final('4'))
  assert.equal(await lancerAgent({ modele, outils: [double], messages, signal, maxTours: 3 }), '4')
  assert.deepEqual(outilsRecus, [1, 1, 0])
  assert.deepEqual(recus[2].at(-1), { role: 'tool', tool_call_id: 'c2', content: '{"resultat":4}' })
})
