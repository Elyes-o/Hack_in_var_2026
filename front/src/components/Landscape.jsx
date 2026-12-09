// Illustration d'un paysage varois (collines, mer, pins parasols, lavande).
// Elle tient la place d'une photo : une vraie photo libre de droits peut la remplacer.
export default function Landscape({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1440 640"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd6a8" />
          <stop offset="0.45" stopColor="#ffb5a1" />
          <stop offset="1" stopColor="#f7a6c4" />
        </linearGradient>
        <linearGradient id="mer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d8fd1" />
          <stop offset="1" stopColor="#0a5c9e" />
        </linearGradient>
        <radialGradient id="soleil" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6c9" />
          <stop offset="0.6" stopColor="#ffd75e" />
          <stop offset="1" stopColor="#ffd75e" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1440" height="640" fill="url(#ciel)" />
      <circle cx="1080" cy="190" r="150" fill="url(#soleil)" />
      <circle cx="1080" cy="190" r="62" fill="#fff3b8" />

      {/* Massifs au loin */}
      <path d="M0 330 L120 270 L230 300 L360 220 L470 270 L560 240 L700 300 L820 250 L960 290 L1090 230 L1220 280 L1340 250 L1440 280 L1440 420 L0 420Z" fill="#c792c9" opacity="0.75" />
      <path d="M0 370 L150 320 L300 350 L420 300 L560 340 L690 310 L840 355 L980 315 L1120 350 L1260 320 L1440 345 L1440 440 L0 440Z" fill="#9c5fae" opacity="0.85" />

      {/* Mer */}
      <rect y="405" width="1440" height="80" fill="url(#mer)" />
      <path d="M980 420 h140 M1030 438 h170 M900 452 h110 M1150 462 h120" stroke="#ffe7a0" strokeWidth="4" strokeLinecap="round" opacity="0.7" />

      {/* Collines et pinède */}
      <path d="M0 470 C180 430 330 450 470 470 C640 495 760 445 930 455 C1100 465 1250 430 1440 450 L1440 640 L0 640Z" fill="#4f8f4a" />
      <path d="M0 520 C200 490 380 515 560 520 C760 525 900 495 1100 505 C1250 512 1350 500 1440 505 L1440 640 L0 640Z" fill="#3a7339" />

      {/* Champ de lavande */}
      <g>
        <path d="M0 560 C300 540 700 548 1440 552 L1440 640 L0 640Z" fill="#7a4bb0" />
        {Array.from({ length: 9 }).map((_, i) => (
          <path
            key={i}
            d={`M${-40 + i * 190} 640 Q ${60 + i * 175} 590 ${300 + i * 150} 556`}
            stroke="#a77fd8"
            strokeWidth="14"
            fill="none"
            strokeLinecap="round"
            opacity="0.8"
          />
        ))}
      </g>

      {/* Pins parasols */}
      {[
        [170, 470, 1],
        [300, 488, 0.8],
        [1240, 455, 1.15],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0 0 C-4 -40 4 -80 -6 -120" stroke="#5b3a24" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M-6 -118 C-90 -120 -110 -150 -70 -168 C-40 -190 40 -192 70 -170 C110 -150 80 -118 -6 -118Z" fill="#2f5d2c" />
          <path d="M-60 -160 C-20 -178 30 -178 62 -162" stroke="#43803d" strokeWidth="10" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}
