// Le modèle servi par ninfer, par son API compatible OpenAI.
// Les réponses finales sont contraintes par le schéma ReponseModele de contrat.ts.
import OpenAI from 'openai'
import { z } from 'zod'
import type { Modele } from './agent.ts'
import { ReponseModele } from './contrat.ts'

const { $schema, ...schema } = z.toJSONSchema(ReponseModele)

export function modeleNinfer(o: { url: string; cle: string; modele: string }): Modele {
  const client = new OpenAI({ baseURL: o.url, apiKey: o.cle, maxRetries: 1 })
  return async (messages, tools, signal) => {
    const r = await client.chat.completions.create({
      model: o.modele,
      messages,
      tools,
      temperature: 0.5,
      max_tokens: 1500,
      reasoning_effort: 'low',
      response_format: { type: 'json_schema', json_schema: { name: 'reponse', strict: true, schema } },
    }, { signal })
    const choix = r.choices[0]
    if (!choix) throw new Error('ninfer : réponse sans choix')
    return choix.message
  }
}
