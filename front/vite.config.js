import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Politique de sécurité du contenu (CSP), ajoutée seulement à la version publiée
// (en développement, Vite a besoin de scripts que la CSP bloquerait).
// - Aucun script, police ou image venant d'un autre site.
// - La page ne peut contacter que son propre serveur et l'API du chat.
//   Une adresse relative (/api/chat, le back derrière le même nginx) est couverte par 'self'.
// 'unsafe-inline' pour les styles : React pose quelques attributs style (délai d'animation).
function securite(env) {
  let api = ''
  try {
    if (env.VITE_CHAT_API_URL) api = ` ${new URL(env.VITE_CHAT_API_URL).origin}`
  } catch {
    // Adresse relative : même origine que la page, déjà couverte par 'self'.
  }
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "media-src 'self'",
    `connect-src 'self'${api}`,
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  return {
    name: 'cap-aidant-securite',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`,
      )
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), tailwindcss(), securite(env)],
    base: './',
  }
})
