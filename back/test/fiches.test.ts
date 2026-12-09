import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BESOINS, chercherFiches, FICHES, outilChercherFiches } from '../src/fiches.ts'
import { SOURCES } from '../../front/src/data/sources.js'

const ids = (r: ReturnType<typeof chercherFiches>) => r.fiches.map((f) => f.id)

// accueil_temporaire n'a encore aucune fiche (source S09 indisponible, voir data/base-connaissances/README.md).
test('chaque besoin proposé au modèle trouve au moins une fiche', () => {
  for (const besoin of Object.keys(BESOINS) as (keyof typeof BESOINS)[]) {
    assert.ok(chercherFiches({ besoins: [besoin] }).fiches.length, `${besoin} : aucune fiche`)
  }
})

test('au plus 5 fiches, toutes du besoin demandé', () => {
  assert.equal(chercherFiches({ besoins: [] }).fiches.length, 5)
  const r = chercherFiches({ besoins: ['travail'] })
  assert.ok(r.fiches.length > 0)
  assert.ok(ids(r).every((id) => FICHES.find((f) => f.id === id)!.besoins_couverts.includes('conges_et_emploi')))
})

test('sans commune, aucune fiche locale, et le modèle est invité à la demander', () => {
  const r = chercherFiches({ besoins: ['domicile'] })
  assert.ok(!ids(r).some((id) => id.startsWith('clic_var_') && id !== 'clic_var_definition'))
  assert.ok(r.remarques.some((m) => m.includes('demande la commune')))
})

test('« La Seyne » trouve le CLIC de La Seyne-sur-Mer, « St » vaut « Saint »', () => {
  assert.ok(ids(chercherFiches({ besoins: ['domicile'], commune: 'La Seyne' })).includes('clic_var_cap_sicie'))
  assert.ok(ids(chercherFiches({ besoins: ['domicile'], commune: 'la seyne sur mer' })).includes('clic_var_cap_sicie'))
  assert.ok(!ids(chercherFiches({ besoins: ['domicile'], commune: 'La Sey' })).includes('clic_var_cap_sicie'))
})

test('une commune sans ressource locale renvoie vers la MDA', () => {
  const r = chercherFiches({ besoins: ['domicile'], commune: 'Marseille' })
  assert.ok(r.remarques.some((m) => m.includes('Aucune ressource locale vérifiée')))
})

test('seule la permanence de la commune est gardée', () => {
  const permanences = (commune?: string) =>
    chercherFiches({ besoins: ['interlocuteur'], commune }).fiches.find((f) => f.id === 'mda_var_permanences')?.demarches ?? []
  const aHyeres = permanences('Hyères')
  assert.ok(aHyeres.some((d) => d.startsWith('Hyères :')))
  assert.ok(!aHyeres.some((d) => d.startsWith('Draguignan :')))
})

test('une fiche de confiance faible passe après les autres', () => {
  const r = chercherFiches({ besoins: ['interlocuteur'], commune: 'Draguignan' })
  const confiances = r.fiches.map((f) => f.confiance)
  assert.deepEqual(confiances, [...confiances].sort((a, b) => Number(a === 'faible') - Number(b === 'faible')))
})

test('l’outil valide ses arguments et décrit chaque besoin', () => {
  assert.deepEqual(
    (outilChercherFiches.definition.function.parameters as any).properties.besoins.items.enum,
    Object.keys(BESOINS),
  )
  assert.throws(() => outilChercherFiches.executer('{"besoins":["inconnu"]}'))
  assert.equal((outilChercherFiches.executer('{"besoins":["repit"],"commune":null}') as any).commune, null)
})

test('chaque source citée par une fiche est connue du front, avec la même adresse', () => {
  // Sinon le front n'affiche pas la source dans le bloc « D'où vient cette réponse ».
  for (const { source } of FICHES) {
    assert.equal((SOURCES as Record<string, { url: string }>)[source.cle]?.url, source.url, `source ${source.cle}`)
  }
})
