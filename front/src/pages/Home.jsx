import { Link } from 'react-router-dom'
import CafeScene from '../components/CafeScene.jsx'
import Wave from '../components/Wave.jsx'
import { Underline, Circle } from '../components/Doodle.jsx'
import Footer from '../components/Footer.jsx'
import { SOURCE_LIST, SOURCES } from '../data/sources.js'
import { LIVE } from '../lib/chat.js'
import logoVar from '../assets/logo-departement-var.png'

// Exemples de questions, écrites comme un aidant les poserait.
const NOTES = [
  { text: 'Ma mère ne peut plus faire ses courses seule. Est-ce que je suis « aidant » ?', bg: 'bg-jaune-soft', rot: '-rotate-2' },
  { text: 'Qui peut rester avec mon mari un après-midi, le temps de mon rendez-vous ?', bg: 'bg-bleu-soft', rot: 'rotate-1' },
  { text: 'Je suis fatiguée tout le temps. À qui je peux en parler ?', bg: 'bg-magenta-50', rot: '-rotate-1' },
  { text: 'Est-ce qu’il existe des aides pour moi, pas seulement pour mon père ?', bg: 'bg-vert-soft', rot: 'rotate-2' },
]

const STEPS = [
  {
    title: 'Posez votre question',
    text: 'Écrivez avec vos mots, ou touchez une question déjà prête.',
    color: 'text-orange',
  },
  {
    title: 'Lisez une réponse claire',
    text: 'Des cartes courtes, faciles à lire, avec la source de chaque information.',
    color: 'text-violet',
  },
  {
    title: 'Faites-vous accompagner',
    text: 'Vous savez à qui vous adresser, près de chez vous, quand vous en avez besoin.',
    color: 'text-magenta-600',
  },
]

const FAQ = [
  {
    q: 'Qu’est-ce qu’un proche aidant ?',
    a: (
      <>
        C’est une personne qui aide régulièrement, sans être payée pour cela, un proche âgé, malade ou en
        situation de handicap : un parent, un conjoint, un enfant, un ami ou un voisin. Beaucoup d’aidants
        ne savent pas qu’ils le sont. L’assistant peut vous aider à le savoir.
      </>
    ),
  },
  {
    q: 'Qu’est-ce que la Maison départementale des aidants ?',
    a: (
      <>
        C’est le lieu du Département du Var dédié aux proches aidants. Elle propose un accompagnement
        social et psychologique, des cafés des aidants pour échanger, des formations et des activités de
        répit. Plus d’informations sur{' '}
        <a className="font-bold text-magenta-700 underline" href={SOURCES.mda.url} target="_blank" rel="noreferrer">
          var.fr
        </a>
        .
      </>
    ),
  },
  {
    q: 'L’assistant remplace-t-il un professionnel ?',
    a: 'Non. Il vous informe et vous oriente. Pour votre situation personnelle, il vous met en lien avec les professionnels de la Maison départementale des aidants et de ses partenaires.',
  },
  {
    q: 'Est-ce gratuit ? Dois-je créer un compte ?',
    a: 'Cap Aidant est gratuit et sans inscription. Vous pouvez poser vos questions tout de suite.',
  },
  {
    q: 'Que deviennent mes messages ?',
    // Le texte dépend du mode : en démo rien ne part de l'appareil ; avec le vrai chatbot,
    // la question est envoyée au serveur pour obtenir une réponse.
    a: LIVE
      ? 'Votre question est envoyée à notre serveur pour que l’assistant puisse y répondre. Vous n’avez pas besoin de créer de compte. Les e-mails, numéros de téléphone et numéros de Sécurité sociale sont masqués avant l’envoi. Évitez quand même d’écrire des informations personnelles, comme un nom, une adresse ou des détails sur la santé de votre proche.'
      : 'Dans cette version de démonstration, vos messages restent sur votre appareil. Ils ne sont pas enregistrés. Évitez quand même d’écrire des informations personnelles, comme un nom ou une adresse.',
  },
]

export default function Home() {
  return (
    <>
      <main id="contenu" className="flex-1">
        {/* HERO */}
        <section aria-labelledby="hero-titre" className="relative isolate overflow-hidden">
          {/* Grand écran (1400 px et plus) : la scène entière en fond, à droite de la carte. */}
          <CafeScene className="absolute inset-0 -z-10 hidden h-full w-full min-[1400px]:block" />
          {/* En dessous : le décor seul en fond, et le groupe à part (sous la carte, ou à côté dès 1024 px). */}
          <CafeScene personnages={false} className="absolute inset-0 -z-10 h-full w-full min-[1400px]:hidden" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/0 via-white/0 to-white/10" />
          <div className="mx-auto max-w-6xl px-4 pb-28 pt-10 sm:pb-40 sm:pt-20 lg:flex lg:items-center lg:gap-6 min-[1400px]:block">
            <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 sm:p-10 lg:mx-0 lg:w-[55%] lg:max-w-[36rem] lg:shrink-0">
              <h1 id="hero-titre" className="title-caps text-4xl leading-[1.05] text-magenta-600 sm:text-6xl">
                Vous aidez un proche&nbsp;?{' '}
                <span className="relative inline-block text-ink">
                  On vous guide.
                  <Underline className="absolute -bottom-3 left-0 h-4 w-full text-jaune" />
                </span>
              </h1>
              <p className="mt-7 text-lg text-muted sm:text-xl">
                Vos droits, les aides, les personnes à contacter près de chez vous : posez vos questions,
                on vous répond simplement.
              </p>
              <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-4">
                <span className="relative inline-block">
                  <Link
                    to="/assistant"
                    className="relative z-10 inline-flex min-h-14 items-center rounded-full bg-magenta-600 px-10 text-2xl font-bold text-white transition hover:bg-magenta-700"
                  >
                    Go&nbsp;!
                    <span className="sr-only"> Poser ma question à l’assistant</span>
                  </Link>
                  <Circle className="pointer-events-none absolute -inset-x-4 -inset-y-3 h-[calc(100%+1.5rem)] w-[calc(100%+2rem)] text-magenta-600" />
                </span>
              </div>
              <a href="#comment" className="mt-4 inline-flex min-h-11 items-center font-bold text-magenta-700 underline underline-offset-4">
                Comment ça marche&nbsp;?
              </a>
            </div>
            {/* Le groupe en entier, pour qu'il ne soit pas caché derrière la carte. */}
            <CafeScene
              cadrage="groupe"
              className="mx-auto -mb-6 mt-4 block h-56 w-full max-w-xl sm:-mb-10 sm:h-80 lg:my-0 lg:h-[26rem] lg:max-w-none lg:flex-1 min-[1400px]:hidden"
            />
          </div>
          <Wave className="absolute inset-x-0 bottom-0 h-16 w-full sm:h-24" />
        </section>

        {/* L'ASSISTANT */}
        <section aria-labelledby="assistant-titre" className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <h2 id="assistant-titre" className="title-caps text-2xl text-magenta-600 sm:text-3xl">
            Posez vos questions comme elles viennent
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Aider un proche prend du temps et de l’énergie. Trouver la bonne information ne devrait pas en
            prendre en plus. Voici le genre de questions que vous pouvez poser :
          </p>
          <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-label="Exemples de questions">
            {NOTES.map((n) => (
              <li key={n.text} className={`${n.bg} ${n.rot} rounded-sm p-5 shadow-[2px_3px_0_rgba(31,26,36,0.08)]`}>
                <p className="font-hand text-xl leading-snug text-ink">{n.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-magenta-700">Il parle simplement</h3>
              <p className="mt-1 text-muted">Pas de jargon, pas de sigles. Écrivez comme vous parlez.</p>
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-bleu">Il cite ses sources</h3>
              <p className="mt-1 text-muted">Chaque réponse dit d’où vient l’information : le Département du Var ou un site public.</p>
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-vert">Il vous oriente</h3>
              <p className="mt-1 text-muted">Vers la Maison départementale des aidants et les services près de chez vous.</p>
            </div>
          </div>
          <p className="mt-10 max-w-2xl border-l-4 border-jaune pl-4 text-lg">
            <strong>L’assistant ne remplace pas un professionnel.</strong> Quand votre situation le demande, il vous dit
            à qui vous adresser.
          </p>
        </section>

        {/* COMMENT ÇA MARCHE */}
        <section id="comment" aria-labelledby="comment-titre" className="scroll-mt-20 bg-sable py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 id="comment-titre" className="title-caps text-2xl text-magenta-600 sm:text-3xl">
              Comment ça marche&nbsp;?
            </h2>
            <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4 sm:flex-col">
                  <span
                    className={`relative flex h-16 w-16 shrink-0 items-center justify-center font-hand text-4xl font-bold ${s.color}`}
                    aria-hidden="true"
                  >
                    {i + 1}
                    <Circle className="absolute inset-0 h-full w-full" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-bold">
                      <span className="sr-only">Étape {i + 1} : </span>
                      {s.title}
                    </h3>
                    <p className="mt-1 text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-titre" className="mx-auto max-w-3xl px-4 py-14 sm:py-20">
          <h2 id="faq-titre" className="title-caps text-2xl text-magenta-600 sm:text-3xl">
            Questions fréquentes
          </h2>
          <div className="mt-6">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group border-b-2 border-magenta-100 py-4"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="shrink-0 font-hand text-3xl leading-none text-magenta-600 transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* SOURCES */}
        <section aria-labelledby="sources-titre" className="mx-auto max-w-6xl px-4 pb-14">
          <h2 id="sources-titre" className="title-caps text-xl text-ink">
            Nos sources
          </h2>
          <p className="mt-2 text-muted">L’assistant s’appuie sur ces sites et les cite dans ses réponses.</p>
          <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {SOURCE_LIST.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block h-full border-t-2 border-black/10 pt-3 hover:border-magenta-600"
                >
                  <span className="block font-bold text-magenta-700 underline underline-offset-4">{s.name}</span>
                  <span className="block text-sm text-muted">
                    {s.what} <span className="break-all">({new URL(s.url).hostname.replace('www.', '')})</span>
                  </span>
                  <span className="sr-only">(nouvelle fenêtre)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* SCHÉMA DÉPARTEMENTAL DE L'AUTONOMIE */}
        <section aria-labelledby="schema-titre" className="mx-auto max-w-6xl px-4 pb-14">
          <div className="flex flex-col gap-4 rounded-2xl bg-magenta-50 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
            <span className="flex shrink-0 self-start rounded-xl bg-white px-3 py-2 sm:self-center">
              <img src={logoVar} alt="" className="h-10 w-auto" />
            </span>
            <div className="min-w-0">
              <p className="text-muted">
                Cap Aidant s’inscrit dans le schéma départemental de l’autonomie 2027-2031 du Département du Var.
              </p>
              <h2 id="schema-titre" className="mt-1 font-display text-2xl font-bold text-magenta-700">
                Cap’Autonomie V.A.R · Vivre autonomes et reliés
              </h2>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section aria-labelledby="lancer-titre" className="relative overflow-hidden bg-magenta-600 text-white">
          <Wave className="absolute inset-x-0 top-0 h-12 w-full rotate-180" />
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 pb-16 pt-20 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="lancer-titre" className="title-caps text-2xl sm:text-3xl">
                Une question&nbsp;? Posez-la maintenant.
              </h2>
              <p className="mt-2 text-lg text-magenta-100">C’est gratuit, sans inscription, et ça prend une minute.</p>
            </div>
            <Link
              to="/assistant"
              className="inline-flex min-h-14 items-center rounded-full bg-white px-10 text-2xl font-bold text-magenta-700 transition hover:bg-magenta-50"
            >
              Me lancer
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
