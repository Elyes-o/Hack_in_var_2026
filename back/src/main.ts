// Point d'entrée : lit la configuration, branche ninfer et démarre le serveur.
import { creerAssistant } from './assistant.ts'
import { lireConfig } from './config.ts'
import { modeleNinfer } from './ninfer.ts'
import { creerServeur } from './serveur.ts'

const config = lireConfig()

const serveur = creerServeur({
  assistant: creerAssistant({
    modele: modeleNinfer({
      url: config.NINFER_URL,
      cle: config.NINFER_API_KEY,
      modele: config.NINFER_MODELE,
      reflexion: config.NINFER_REFLEXION,
    }),
  }),
  origines: config.ORIGINES,
  requetesParMinute: config.REQUETES_PAR_MINUTE,
  confianceProxy: config.CONFIANCE_PROXY,
})

serveur.listen(config.PORT, () => console.log(`Cap Aidant : http://localhost:${config.PORT}/api/chat`))

for (const signal of ['SIGTERM', 'SIGINT'] as const) process.once(signal, () => serveur.close())
