// Boucle d'agent : le modèle répond, ou demande des outils. On exécute ses appels et on lui rend
// les résultats, jusqu'à sa réponse finale. Au dernier tour, il n'a plus d'outils : il doit répondre
// avec les résultats qu'il a déjà.
import { z } from 'zod'
import type {
  ChatCompletionFunctionTool,
  ChatCompletionMessage,
  ChatCompletionMessageParam,
  ChatCompletionMessageToolCall,
} from 'openai/resources/chat/completions'

/** Un appel au modèle : il rend soit une réponse, soit des appels d'outils (jamais si `outils` est vide). */
export type Modele = (
  messages: ChatCompletionMessageParam[],
  outils: ChatCompletionFunctionTool[],
  signal: AbortSignal,
) => Promise<ChatCompletionMessage>

export type Outil = {
  definition: ChatCompletionFunctionTool
  /** Reçoit les arguments tels que le modèle les a écrits (texte JSON). */
  executer: (args: string) => unknown
}

/** Déclare un outil : son schéma zod donne à la fois la description envoyée au modèle et la validation. */
export function outil<S extends z.ZodType>(o: {
  nom: string
  description: string
  parametres: S
  executer: (args: z.output<S>) => unknown
}): Outil {
  const { $schema, ...parameters } = z.toJSONSchema(o.parametres, { io: 'input' })
  return {
    definition: { type: 'function', function: { name: o.nom, description: o.description, parameters } },
    executer: (args) => o.executer(o.parametres.parse(JSON.parse(args || '{}'))),
  }
}

export async function lancerAgent(o: {
  modele: Modele
  outils: Outil[]
  messages: ChatCompletionMessageParam[]
  signal: AbortSignal
  maxTours?: number
}): Promise<string | null> {
  const parNom = new Map(o.outils.map((x) => [x.definition.function.name, x]))
  const definitions = o.outils.map((x) => x.definition)
  const fil = [...o.messages]
  const maxTours = o.maxTours ?? 4
  for (let tour = 1; tour <= maxTours; tour++) {
    const dernier = tour === maxTours
    const reponse = await o.modele(fil, dernier ? [] : definitions, o.signal)
    if (!reponse.tool_calls?.length) return reponse.content
    if (dernier) break
    fil.push(reponse)
    for (const appel of reponse.tool_calls) {
      fil.push({ role: 'tool', tool_call_id: appel.id, content: await executer(parNom, appel) })
    }
  }
  return null
}

// Une erreur d'outil n'interrompt pas la réponse : elle est rendue au modèle, qui peut corriger son appel.
async function executer(parNom: Map<string, Outil>, appel: ChatCompletionMessageToolCall): Promise<string> {
  const outil = appel.type === 'function' ? parNom.get(appel.function.name) : undefined
  if (!outil || appel.type !== 'function') {
    return `Erreur : outil inconnu. Outils disponibles : ${[...parNom.keys()].join(', ')}.`
  }
  try {
    return JSON.stringify(await outil.executer(appel.function.arguments))
  } catch (e) {
    return `Erreur : ${e instanceof z.ZodError ? z.prettifyError(e) : (e as Error).message}`
  }
}
