function Cloud({ x, y, s = 1, o = 1 }: { x: number; y: number; s?: number; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="#ffffff">
      <ellipse cx="0" cy="0" rx="90" ry="30" />
      <ellipse cx="-55" cy="-8" rx="45" ry="30" />
      <ellipse cx="-10" cy="-26" rx="52" ry="36" />
      <ellipse cx="45" cy="-12" rx="46" ry="30" />
      <ellipse cx="85" cy="4" rx="40" ry="22" />
    </g>
  );
}

function Flower({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="0" y1="0" x2="0" y2="14" stroke="#3f9a3c" strokeWidth="2.5" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-6" rx="4" ry="6" fill={c} transform={`rotate(${a})`} />
      ))}
      <circle r="3.2" fill="#ffe066" />
    </g>
  );
}

export default function Wallpaper() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f86e8" />
          <stop offset="0.55" stopColor="#74b9f5" />
          <stop offset="1" stopColor="#cfeaff" />
        </linearGradient>
        <radialGradient id="sun" cx="0.8" cy="0.2" r="0.5">
          <stop offset="0" stopColor="#fffbe0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fffbe0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd16a" />
          <stop offset="1" stopColor="#5fb34a" />
        </linearGradient>
        <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6fcb47" />
          <stop offset="0.6" stopColor="#3fa63a" />
          <stop offset="1" stopColor="#2f8a31" />
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#sky)" />
      <rect width="1600" height="900" fill="url(#sun)" />
      <circle cx="1290" cy="150" r="54" fill="#fff6b8" opacity="0.9" />

      <Cloud x={470} y={190} s={1.25} />
      <Cloud x={720} y={110} s={0.8} o={0.9} />
      <Cloud x={1030} y={290} s={1} o={0.95} />
      <Cloud x={1450} y={330} s={0.7} o={0.85} />
      <Cloud x={660} y={440} s={0.8} o={0.8} />

      <path
        d="M0 560 C 220 470, 470 470, 720 540 C 980 610, 1240 490, 1600 540 L1600 900 L0 900 Z"
        fill="url(#hillBack)"
      />
      <path
        d="M0 690 C 300 560, 620 600, 900 690 C 1150 770, 1380 650, 1600 700 L1600 900 L0 900 Z"
        fill="url(#hillFront)"
      />
      <path
        d="M1010 900 C 1050 800, 980 745, 900 700"
        stroke="#e9d9a8"
        strokeWidth="22"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />

      <Flower x={250} y={760} c="#ff8fb1" />
      <Flower x={330} y={800} c="#ffffff" />
      <Flower x={470} y={740} c="#ffd166" />
      <Flower x={620} y={790} c="#ff8fb1" />
      <Flower x={1200} y={770} c="#ffffff" />
      <Flower x={1300} y={810} c="#ff8fb1" />
      <Flower x={1420} y={760} c="#ffd166" />
    </svg>
  );
}
