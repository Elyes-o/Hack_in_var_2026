// Le modèle servi par ninfer, par son API compatible OpenAI.
// Les réponses finales sont contraintes par le schéma ReponseModele de contrat.ts.
import OpenAI from 'openai'
import { z } from 'zod'
import type { Modele } from './agent.ts'
import { ReponseModele } from './contrat.ts'

const { $schema, ...schema } = z.toJSONSchema(ReponseModele)

export function modeleNinfer(o: { url: string; cle: string; modele: string; reflexion?: OpenAI.ReasoningEffort | '' }): Modele {
  const client = new OpenAI({ baseURL: o.url, apiKey: o.cle, maxRetries: 1 })
  return async (messages, tools, signal) => {
    const r = await client.chat.completions.create({
      model: o.modele,
      messages,
      ...(tools.length && { tools }),
      temperature: 0.3, // basse : réponses plus stables d’un essai à l’autre
      max_tokens: 1500,
      ...(o.reflexion && { reasoning_effort: o.reflexion }),
      response_format: { type: 'json_schema', json_schema: { name: 'reponse', strict: true, schema } },
    }, { signal })
    const choix = r.choices[0]
    if (!choix) throw new Error('ninfer : réponse sans choix')
    // Une réponse coupée n'est pas un JSON complet : on le dit dans le journal au lieu de la laisser échouer en silence.
    if (choix.finish_reason === 'length') throw new Error('ninfer : réponse coupée par la limite de tokens')
    return choix.message
  }
}
