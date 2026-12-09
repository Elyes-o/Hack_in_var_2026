// Illustration d'un café des aidants : quatre personnes autour d'une table, tasses fumantes,
// aux couleurs du site (les vêtements reprennent les couleurs des rubriques de var.fr).
// Par la fenêtre, un bout de Var (mer, soleil, pin parasol) ; un brin d'olivier sur la table.
// La scène est à droite : à gauche, la carte du titre la recouvre.

import { useId } from 'react'

const C = {
  table: '#e59b6c',
  tableBord: '#d98a5c',
  tableOmbre: '#a8562f',
  tasse: '#fffaf3',
  cafe: '#5a2f1d',
  trait: '#3a2418',
}

function Tasse({ x, y, delai = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="16" rx="36" ry="9" fill={C.tasse} />
      <ellipse cx="0" cy="14" rx="24" ry="5" fill="#000" opacity="0.06" />
      <path d="M-22 -14 h44 v16 a22 17 0 0 1 -44 0z" fill={C.tasse} />
      <path d="M22 -8 a9 8 0 0 1 0 16" fill="none" stroke={C.tasse} strokeWidth="5" />
      <ellipse cx="0" cy="-14" rx="22" ry="5" fill={C.cafe} />
      <g className="vapeur" style={{ animationDelay: `${delai}s` }} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round">
        <path d="M-7 -24 c-7 -9 7 -13 0 -24" />
        <path d="M7 -24 c-7 -9 7 -13 0 -24" />
      </g>
    </g>
  )
}

// Une personne, dessinée autour de la base du cou (0, 0).
function Personne({ x, y = 360, peau, haut, cheveuxDerriere, cheveuxDevant, yeux = 'ouverts', bouche = 'sourire', details, vetement }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {cheveuxDerriere}
      {/* Buste */}
      <path d="M-88 240 L-88 62 Q-88 6 -36 0 L36 0 Q88 6 88 62 L88 240Z" fill={haut} />
      {vetement}
      <rect x="-17" y="-34" width="34" height="44" rx="12" fill={peau} />
      <path d="M-17 -6 Q0 6 17 -6 V4 Q0 16 -17 4Z" fill="#000" opacity="0.08" />
      {/* Tête */}
      <circle cx="-48" cy="-76" r="11" fill={peau} />
      <circle cx="48" cy="-76" r="11" fill={peau} />
      <ellipse cx="0" cy="-80" rx="49" ry="55" fill={peau} />
      {cheveuxDevant}
      {/* Visage */}
      <path d="M-28 -98 q10 -7 20 0 M8 -98 q10 -7 20 0" fill="none" stroke={C.trait} strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
      {yeux === 'rieurs' ? (
        <path d="M-25 -80 q7 -7 14 0 M11 -80 q7 -7 14 0" fill="none" stroke={C.trait} strokeWidth="4" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx="-17" cy="-80" rx="5" ry="6" fill={C.trait} />
          <ellipse cx="17" cy="-80" rx="5" ry="6" fill={C.trait} />
        </>
      )}
      <path d="M2 -72 q5 10 -3 14" fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="3" strokeLinecap="round" />
      <circle cx="-30" cy="-58" r="10" fill="#e8786f" opacity="0.28" />
      <circle cx="30" cy="-58" r="10" fill="#e8786f" opacity="0.28" />
      {bouche === 'rire' ? (
        <path d="M-15 -50 Q0 -30 15 -50Z" fill="#8e3b33" />
      ) : (
        <path d="M-13 -50 Q0 -40 13 -50" fill="none" stroke="#7a3328" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {details}
      {/* Bras qui tiennent la tasse */}
      <path d="M-70 40 Q-92 120 -34 150" fill="none" stroke={haut} strokeWidth="34" strokeLinecap="round" />
      <path d="M70 40 Q92 120 34 150" fill="none" stroke={haut} strokeWidth="34" strokeLinecap="round" />
      <path d="M-70 40 Q-92 120 -34 150" fill="none" stroke="#000" strokeOpacity="0.07" strokeWidth="34" strokeLinecap="round" />
    </g>
  )
}

const PERSONNES = [
  { x: 912, peau: '#f6caa8' },
  { x: 1035, peau: '#efb48c' },
  { x: 1158, peau: '#c98b63' },
  { x: 1281, peau: '#f1bf98' },
]

// cadrage « fond » : toute la scène, en arrière-plan (ordinateur).
// cadrage « groupe » : recadrée sur les quatre personnes et la table, en entier (téléphone, tablette).
// personnages={false} : seulement le décor (mur, fenêtre, plantes).
export default function CafeScene({ className = '', cadrage = 'fond', personnages = true }) {
  const [p1, p2, p3, p4] = PERSONNES
  // Identifiants uniques : la scène peut apparaître deux fois sur la même page.
  const uid = useId().replace(/:/g, '')
  const id = (nom) => `cafe-${nom}-${uid}`
  const groupe = cadrage === 'groupe'
  return (
    <svg
      viewBox={groupe ? '810 150 600 450' : '0 0 1440 640'}
      preserveAspectRatio={groupe ? 'xMidYMax meet' : 'xMaxYMid slice'}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id('mur')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3cf" />
          <stop offset="0.6" stopColor="#fbcdcf" />
          <stop offset="1" stopColor="#f3b3c6" />
        </linearGradient>
        <linearGradient id={id('ciel')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9a0" />
          <stop offset="1" stopColor="#ffb3a7" />
        </linearGradient>
        <radialGradient id={id('lumiere')} cx="0.72" cy="0.35" r="0.55">
          <stop offset="0" stopColor="#fff4dc" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff4dc" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id('fenetre')}>
          <rect x="930" y="60" width="340" height="230" rx="14" />
        </clipPath>
      </defs>

      {!groupe && (
        <>
      {/* Mur et lumière */}
      <rect width="1440" height="640" fill={`url(#${id('mur')})`} />
      <rect width="1440" height="640" fill={`url(#${id('lumiere')})`} />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={60 + ((i * 197) % 1380)} cy={60 + ((i * 113) % 360)} r={i % 3 ? 3 : 5} fill="#fff" opacity="0.5" />
      ))}

      {personnages && (
        <>
      {/* Fenêtre sur le Var */}
      {/* Agrandie d’un quart autour de son centre */}
      <g transform="translate(0 30) translate(1100 175) scale(1.25) translate(-1100 -175)">
      <g clipPath={`url(#${id('fenetre')})`}>
        <rect x="930" y="60" width="340" height="230" fill={`url(#${id('ciel')})`} />
        <circle cx="1000" cy="115" r="30" fill="#fff1b0" />
        <path d="M930 210 L1000 180 L1070 195 L1150 165 L1270 190 L1270 290 L930 290Z" fill="#c792c9" opacity="0.8" />
        <rect x="930" y="222" width="340" height="70" fill="#3d8fd1" />
        <path d="M960 240 h60 M990 254 h70" stroke="#ffe7a0" strokeWidth="3" strokeLinecap="round" />
        <path d="M1236 290 C1236 230 1241 180 1234 148" stroke="#5b3a24" strokeWidth="6" fill="none" />
        <path d="M1234 148 C1186 146 1181 126 1208 118 C1236 106 1262 110 1268 124 C1276 140 1262 150 1234 148Z" fill="#2f5d2c" />
      </g>
      <rect x="930" y="60" width="340" height="230" rx="14" fill="none" stroke="#fffaf3" strokeWidth="14" />
      <path d="M1100 60 V290 M930 175 H1270" stroke="#fffaf3" strokeWidth="8" />
      </g>

      {/* Plantes */}
      <rect x="420" y="380" width="70" height="80" rx="12" fill="#c7663d" />
      <path d="M455 380 C430 330 400 320 380 300 M455 380 C460 320 470 290 500 270 M455 380 C480 350 520 340 540 330" stroke="#3a7339" strokeWidth="12" fill="none" strokeLinecap="round" />
      <rect x="1380" y="380" width="70" height="90" rx="12" fill="#c7663d" />
      <path d="M1415 380 C1390 320 1360 300 1350 270 M1415 380 C1420 320 1430 280 1450 250" stroke="#3a7339" strokeWidth="14" fill="none" strokeLinecap="round" />

        </>
      )}
        </>
      )}

      {personnages && (
        <>
      {/* Grand-mère : chignon, lunettes, gilet corail */}
      <Personne
        {...p1}
        haut="#d94f82"
        cheveuxDerriere={<circle cx="-6" cy="-150" r="30" fill="#efe5da" />}
        cheveuxDevant={
          <path d="M-50 -76 C-56 -124 -24 -138 0 -138 C30 -138 56 -122 50 -76 C42 -104 22 -114 0 -114 C-24 -114 -42 -102 -50 -76Z" fill="#efe5da" />
        }
        vetement={<path d="M-30 0 L-22 240 L22 240 L30 0 Q0 18 -30 0Z" fill="#fdf0f7" />}
        details={
          <g fill="none" stroke={C.trait} strokeWidth="3.5">
            <circle cx="-18" cy="-80" r="15" />
            <circle cx="18" cy="-80" r="15" />
            <path d="M-3 -82 h6 M-33 -82 l-14 -4 M33 -82 l14 -4" />
          </g>
        }
      />

      {/* Grand-père : rieur, moustache blanche, pull brun */}
      <Personne
        {...p2}
        haut="#e2620b"
        yeux="rieurs"
        bouche="rire"
        cheveuxDevant={
          <>
            <path d="M-50 -74 C-54 -100 -46 -112 -36 -118 L-36 -76Z" fill="#e4ddd5" />
            <path d="M50 -74 C54 -100 46 -112 36 -118 L36 -76Z" fill="#e4ddd5" />
            <path d="M-30 -122 q30 -14 60 0" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="8" strokeLinecap="round" />
          </>
        }
        details={<path d="M-26 -56 Q-12 -66 0 -58 Q12 -66 26 -56 Q14 -48 0 -54 Q-14 -48 -26 -56Z" fill="#f4efe9" />}
      />

      {/* Jeune femme : longs cheveux bruns, haut terracotta */}
      <Personne
        {...p3}
        haut="#f4b400"
        cheveuxDerriere={<path d="M-54 -80 C-62 -150 62 -150 54 -80 L64 70 Q0 90 -64 70Z" fill="#5b2d1c" />}
        cheveuxDevant={
          <path d="M-50 -78 C-52 -126 -20 -140 4 -138 C34 -136 54 -118 50 -78 C40 -110 20 -116 -6 -108 C-26 -102 -42 -92 -50 -78Z" fill="#5b2d1c" />
        }
      />

      {/* Homme barbu : cheveux roux, pull taupe */}
      <Personne
        {...p4}
        haut="#6c35a8"
        cheveuxDevant={
          <>
            <path d="M-50 -82 C-56 -132 -20 -144 4 -142 C36 -140 58 -122 50 -82 C42 -110 20 -118 -2 -116 C-24 -114 -42 -102 -50 -82Z" fill="#b9532a" />
            {/* Bouc et moustache */}
            <g fill="#b9532a">
              <path d="M-20 -51 Q-11 -62 0 -56 Q11 -62 20 -51 Q10 -53 0 -51 Q-10 -53 -20 -51Z" />
              <path d="M-15 -40 Q0 -35 15 -40 C16 -25 8 -13 0 -12 C-8 -13 -16 -25 -15 -40Z" />
            </g>
            <path d="M-19 -51 Q-20 -44 -15 -39 M19 -51 Q20 -44 15 -39" fill="none" stroke="#b9532a" strokeWidth="5" strokeLinecap="round" />
          </>
        }
      />

      {/* Table */}
      <ellipse cx="1096" cy="548" rx="300" ry="50" fill={C.tableOmbre} />
      <ellipse cx="1096" cy="530" rx="300" ry="50" fill={C.tableBord} />
      <ellipse cx="1096" cy="522" rx="282" ry="42" fill={C.table} />

      {/* Brin d'olivier */}
      <g stroke="#7d7a35" strokeWidth="4" strokeLinecap="round" fill="#8f8c3e">
        <path d="M1044 530 Q1094 512 1149 518" fill="none" />
        {[1062, 1084, 1106, 1128].map((x, i) => {
          const y = i % 2 ? 528 : 512
          return <ellipse key={x} cx={x} cy={y} rx="13" ry="5" transform={`rotate(${i % 2 ? 20 : -20} ${x} ${y})`} stroke="none" />
        })}
      </g>

      {/* Mains et tasses */}
      {PERSONNES.map(({ x, peau }, i) => (
        <g key={x}>
          <Tasse x={x} y={505} delai={i * 0.7} />
          <circle cx={x - 30} cy="508" r="13" fill={peau} />
          <circle cx={x + 30} cy="508" r="13" fill={peau} />
        </g>
      ))}
        </>
      )}
    </svg>
  )
}
