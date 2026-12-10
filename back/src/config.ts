// Réglages lus une fois au démarrage, depuis les variables d'environnement (voir .env.example).
import { z } from 'zod'

const Env = z.object({
  PORT: z.coerce.number().int().positive().default(8080),
  NINFER_URL: z.url(),
  NINFER_API_KEY: z.string().min(1),
  NINFER_MODELE: z.string().default('qwen4-35b-a3b'),
  // Effort de réflexion envoyé au modèle (reasoning_effort). Vide : rien n'est envoyé, le modèle
  // garde son réglage. « none » coupe la réflexion (Ollama qwen3, qui refuse « low »).
  NINFER_REFLEXION: z.enum(['', 'none', 'minimal', 'low', 'medium', 'high']).default('low'),
  ORIGINES: z.string().default('http://localhost:5173')
    .transform((s) => s.split(',').map((o) => o.trim()).filter(Boolean)),
  REQUETES_PAR_MINUTE: z.coerce.number().int().positive().default(20),
  CONFIANCE_PROXY: z.stringbool().default(false),
})
export type Config = z.infer<typeof Env>

export function lireConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = Env.safeParse(env)
  if (!r.success) throw new Error(`Configuration invalide :\n${z.prettifyError(r.error)}`)
  return r.data
}
