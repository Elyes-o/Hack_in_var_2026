import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import type { ChatCompletionMessage } from 'openai/resources/chat/completions'
import type { Modele } from '../src/agent.ts'
import { creerAssistant } from '../src/assistant.ts'
import { creerServeur } from '../src/serveur.ts'

// Le faux modèle cherche d'abord les fiches, puis répond avec la première fiche trouvée.
const modele: Modele = async (messages) => {
  const resultat = messages.findLast((m) => m.role === 'tool')
  const reponse: ChatCompletionMessage = resultat
    ? {
        role: 'assistant', refusal: null,
        content: JSON.stringify({
          blocks: [{ type: 'fiches', title: '', text: 'Voici :', ids: [JSON.parse(String(resultat.content)).fiches[0].id] }],
          sources: [], followups: ['Et ensuite ?'],
        }),
      }
    : {
        role: 'assistant', content: null, refusal: null,
        tool_calls: [{ id: 'c1', type: 'function', function: { name: 'chercher_fiches', arguments: '{"besoins":["repit"]}' } }],
      }
  return reponse
}

const serveur = creerServeur({
  assistant: creerAssistant({ modele }),
  origines: ['https://cap-aidant.example'],
  requetesParMinute: 5,
  confianceProxy: false,
})
let base = ''
before(() => new Promise<void>((ok) => serveur.listen(0, () => {
  base = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`
  ok()
})))
after(() => serveur.close())

const corps = { message: 'J’ai besoin de souffler', sessionId: '0123456789abcdef0123456789abcdef' }
const poster = (body: unknown, origine = 'https://cap-aidant.example') =>
  fetch(`${base}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origine }, body: typeof body === 'string' ? body : JSON.stringify(body) })

test('une question donne des blocs affichables et des suites', async () => {
  const r = await poster(corps)
  assert.equal(r.status, 200)
  assert.equal(r.headers.get('access-control-allow-origin'), 'https://cap-aidant.example')
  const json = await r.json()
  assert.deepEqual(json.blocks.map((b: { type: string }) => b.type), ['text', 'cards', 'sources'])
  assert.deepEqual(json.followups, ['Et ensuite ?'])
})

test('les requêtes invalides sont refusées', async () => {
  assert.equal((await poster({ message: '', sessionId: corps.sessionId })).status, 400)
  assert.equal((await poster('{pas du json')).status, 400)
  assert.equal((await poster({ ...corps, message: 'x'.repeat(20_000) })).status, 413)
  assert.equal((await fetch(`${base}/api/chat`)).status, 405)
  assert.equal((await fetch(`${base}/ailleurs`)).status, 404)
})

test('une autre origine ne reçoit pas l’autorisation CORS', async () => {
  const r = await fetch(`${base}/api/chat`, { method: 'OPTIONS', headers: { Origin: 'https://pirate.example' } })
  assert.equal(r.status, 204)
  assert.equal(r.headers.get('access-control-allow-origin'), null)
})

test('un autre site ne peut pas faire poser de question par le navigateur de ses visiteurs', async () => {
  assert.equal((await poster(corps, 'https://pirate.example')).status, 403)
  const texte = await fetch(`${base}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(corps) })
  assert.equal(texte.status, 415)
})

test('trop de requêtes depuis la même adresse : 429', async () => {
  // Les tests précédents ont fait 4 POST sur les 5 permis dans la minute.
  assert.equal((await poster(corps)).status, 200)
  assert.equal((await poster(corps)).status, 429)
})

test('GET /sante répond', async () => {
  assert.equal((await fetch(`${base}/sante`)).status, 200)
})
