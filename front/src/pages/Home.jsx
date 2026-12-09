import { Link } from 'react-router-dom'
import Landscape from '../components/Landscape.jsx'
import Wave from '../components/Wave.jsx'
import Icon from '../components/Icon.jsx'
import Footer from '../components/Footer.jsx'
import { SOURCE_LIST, SOURCES } from '../data/sources.js'

const FEATURES = [
  {
    icon: 'chat',
    title: 'Des mots simples',
    text: 'Posez votre question comme vous la diriez à un proche. L’assistant répond sans jargon ni sigles.',
    tone: 'bg-magenta-50 text-magenta-700',
    bar: 'bg-magenta-600',
  },
  {
    icon: 'book',
    title: 'Des sources fiables',
    text: 'Chaque réponse indique d’où vient l’information : le Département du Var et des sites publics.',
    tone: 'bg-bleu-soft text-bleu',
    bar: 'bg-bleu',
  },
  {
    icon: 'pin',
    title: 'Les bonnes personnes',
    text: 'L’assistant vous oriente vers la Maison départementale des aidants et les services près de chez vous.',
    tone: 'bg-vert-soft text-vert',
    bar: 'bg-vert',
  },
]

const STEPS = [
  {
    title: 'Posez votre question',
    text: 'Écrivez avec vos mots, ou touchez une question déjà prête.',
    color: 'bg-orange',
  },
  {
    title: 'Lisez une réponse claire',
    text: 'Des cartes courtes, faciles à lire, avec la source de chaque information.',
    color: 'bg-violet',
  },
  {
    title: 'Faites-vous accompagner',
    text: 'Vous savez à qui vous adresser, près de chez vous, quand vous en avez besoin.',
    color: 'bg-magenta-600',
  },
]

const FAQ = [
  {
    q: 'Qu’est-ce qu’un proche aidant ?',
    a: (
      <>
        C’est une personne qui aide régulièrement, sans être payée pour cela, un proche âgé, malade ou en
        situation de handicap : un parent, un conjoint, un enfant, un ami ou un voisin. Beaucoup d’aidants
        ne savent pas qu’ils le sont. L’assistant peut vous aider à le savoir.
      </>
    ),
  },
  {
    q: 'Qu’est-ce que la Maison départementale des aidants ?',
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
    q: 'L’assistant remplace-t-il un professionnel ?',
    a: 'Non. Il vous informe et vous oriente. Pour votre situation personnelle, il vous met en lien avec les professionnels de la Maison départementale des aidants et de ses partenaires.',
  },
  {
    q: 'Est-ce gratuit ? Dois-je créer un compte ?',
    a: 'Cap Aidant est gratuit et sans inscription. Vous pouvez poser vos questions tout de suite.',
  },
  {
    q: 'Que deviennent mes messages ?',
    a: 'Dans cette version de démonstration, vos messages restent sur votre appareil. Ils ne sont pas enregistrés. Évitez quand même d’écrire des informations personnelles, comme un nom ou une adresse.',
  },
]

export default function Home() {
  return (
    <>
      <main id="contenu" className="flex-1">
        {/* HERO */}
        <section aria-labelledby="hero-titre" className="relative isolate overflow-hidden">
          <Landscape className="absolute inset-0 -z-10 h-full w-full" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/0 via-white/0 to-white/10" />
          <div className="mx-auto max-w-6xl px-4 pb-28 pt-10 sm:pb-40 sm:pt-20">
            <div className="max-w-xl rounded-3xl bg-white/95 p-6 shadow-[0_20px_60px_-20px_rgba(77,2,48,0.45)] sm:p-10">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-magenta-50 px-3 py-1 text-sm font-bold text-magenta-700">
                <Icon name="heart" className="h-4 w-4" />
                Proches aidants du Var
              </p>
              <h1 id="hero-titre" className="title-caps text-3xl leading-tight text-magenta-600 sm:text-5xl">
                Vous aidez un proche&nbsp;?
                <span className="block text-ink">On vous guide.</span>
              </h1>
              <p className="mt-4 text-lg text-muted sm:text-xl">
                Vos droits, les aides, les personnes à contacter près de chez vous : posez vos questions,
                on vous répond simplement.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  to="/assistant"
                  className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-magenta-600 px-8 text-xl font-bold text-white shadow-lg shadow-magenta-600/30 transition hover:bg-magenta-700"
                >
                  Go&nbsp;!
                  <Icon name="arrow" className="h-6 w-6 transition group-hover:translate-x-1" />
                  <span className="sr-only">Poser ma question à l’assistant</span>
                </Link>
                <a href="#comment" className="font-bold text-magenta-700 underline-offset-4 hover:underline">
                  Comment ça marche&nbsp;?
                </a>
              </div>
            </div>
          </div>
          <Wave className="absolute inset-x-0 bottom-0 h-16 w-full sm:h-24" />
        </section>

        {/* L'ASSISTANT */}
        <section aria-labelledby="assistant-titre" className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <h2 id="assistant-titre" className="title-caps text-2xl text-magenta-600 sm:text-3xl">
            Un assistant pour les aidants
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Aider un proche prend du temps et de l’énergie. Trouver la bonne information ne devrait pas en
            prendre en plus.
          </p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="relative overflow-hidden rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
                <span className={`absolute inset-x-0 top-0 h-1.5 ${f.bar}`} aria-hidden="true" />
                <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${f.tone}`}>
                  <Icon name={f.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold">{f.title}</h3>
                <p className="mt-2 text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-start gap-3 rounded-2xl bg-jaune-soft p-4 text-jaune-ink">
            <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              <strong>L’assistant ne remplace pas un professionnel.</strong> Il vous informe et vous oriente vers
              les bonnes personnes.
            </span>
          </p>
        </section>

        {/* COMMENT ÇA MARCHE */}
        <section id="comment" aria-labelledby="comment-titre" className="scroll-mt-20 bg-sable py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 id="comment-titre" className="title-caps text-2xl text-magenta-600 sm:text-3xl">
              Comment ça marche&nbsp;?
            </h2>
            <ol className="mt-10 grid gap-6 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4 sm:flex-col">
                  <span
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-extrabold text-white ${s.color}`}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <div>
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
          <div className="mt-8 space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-magenta-100 bg-white p-5 open:bg-magenta-50/60"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-magenta-600 text-xl leading-none text-white transition group-open:rotate-45"
                    aria-hidden="true"
                  >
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
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SOURCE_LIST.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-full items-start justify-between gap-3 rounded-2xl border border-black/10 p-4 transition hover:border-magenta-200 hover:bg-magenta-50/50"
                >
                  <span>
                    <span className="block font-bold">{s.name}</span>
                    <span className="block text-sm text-muted">{s.what}</span>
                  </span>
                  <Icon name="external" className="mt-1 h-4 w-4 shrink-0 text-magenta-600" />
                  <span className="sr-only">(nouvelle fenêtre)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA FINAL */}
        <section aria-labelledby="lancer-titre" className="relative overflow-hidden bg-magenta-600 text-white">
          <Wave className="absolute inset-x-0 top-0 h-12 w-full rotate-180" />
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 pb-16 pt-20 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="lancer-titre" className="title-caps text-2xl sm:text-3xl">
                Une question&nbsp;? Lancez-vous.
              </h2>
              <p className="mt-2 text-lg text-magenta-100">C’est gratuit, sans inscription, et ça prend une minute.</p>
            </div>
            <Link
              to="/assistant"
              className="inline-flex min-h-14 items-center gap-3 rounded-full bg-white px-8 text-xl font-bold text-magenta-700 shadow-lg transition hover:bg-magenta-50"
            >
              Me lancer
              <Icon name="arrow" className="h-6 w-6" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
