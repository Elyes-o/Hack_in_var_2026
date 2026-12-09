import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Memoire } from '../src/memoire.ts'

function horloge() {
  let t = 0
  return { maintenant: () => t, avancer: (ms: number) => void (t += ms) }
}

test('garde les derniers échanges seulement', () => {
  const m = new Memoire({ echanges: 2 })
  for (const i of [1, 2, 3]) m.ajouter('s', `q${i}`, `r${i}`)
  assert.deepEqual(m.lire('s').map((x) => x.content), ['q2', 'r2', 'q3', 'r3'])
  assert.deepEqual(m.lire('autre'), [])
})

test('oublie une session inactive', () => {
  const h = horloge()
  const m = new Memoire({ dureeMs: 1000, maintenant: h.maintenant })
  m.ajouter('s', 'q', 'r')
  h.avancer(1001)
  assert.deepEqual(m.lire('s'), [])
  m.ajouter('t', 'q', 'r')
  assert.equal(m.taille, 1)
})

test('au-delà du plafond, les sessions les plus anciennes sont effacées', () => {
  const h = horloge()
  const m = new Memoire({ maxSessions: 2, maintenant: h.maintenant })
  for (const s of ['a', 'b', 'c']) {
    m.ajouter(s, 'q', 'r')
    h.avancer(1)
  }
  assert.equal(m.taille, 2)
  assert.deepEqual(m.lire('a'), [])
  assert.equal(m.lire('c').length, 2)
})
