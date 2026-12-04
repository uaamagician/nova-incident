import { WALLPAPER_SRC, type WallpaperId } from "@/lib/prefs";

function Cloud({ x, y, s = 1, o = 1, fill = "#ffffff" }: { x: number; y: number; s?: number; o?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={fill}>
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

interface Scene {
  sky: [string, string, string];
  sun: string;
  sunPos: [number, number, number];
  cloud: string;
  cloudOpacity: number;
  hillBack: [string, string];
  hillFront: [string, string, string];
  path: string;
  flowers: string[];
  stars?: boolean;
  petals?: boolean;
}

const SCENES: Record<Exclude<WallpaperId, "custom" | "chiikawa">, Scene> = {
  bliss: {
    sky: ["#2f86e8", "#74b9f5", "#cfeaff"],
    sun: "#fff6b8",
    sunPos: [1290, 150, 54],
    cloud: "#ffffff",
    cloudOpacity: 1,
    hillBack: ["#8fd16a", "#5fb34a"],
    hillFront: ["#6fcb47", "#3fa63a", "#2f8a31"],
    path: "#e9d9a8",
    flowers: ["#ff8fb1", "#ffffff", "#ffd166"],
  },
  sunset: {
    sky: ["#6a5ad8", "#ff8fa3", "#ffd9a0"],
    sun: "#fff0c2",
    sunPos: [1100, 470, 74],
    cloud: "#ffe3ec",
    cloudOpacity: 0.85,
    hillBack: ["#9a7fd0", "#7a5fb8"],
    hillFront: ["#5f7fc8", "#4a64a8", "#3a4f8c"],
    path: "#f5c9a8",
    flowers: ["#ffd166", "#ffb3c6", "#ffffff"],
  },
  night: {
    sky: ["#0b1a4a", "#1d3a8a", "#3d62b8"],
    sun: "#fffbe6",
    sunPos: [1250, 150, 44],
    cloud: "#8fa8e0",
    cloudOpacity: 0.35,
    hillBack: ["#1f4a6e", "#18405e"],
    hillFront: ["#17604a", "#124c3c", "#0e3a30"],
    path: "#5a7a8a",
    flowers: ["#fff3a8", "#bde0ff", "#ffffff"],
    stars: true,
  },
  sakura: {
    sky: ["#ffb7d1", "#ffd9e6", "#fff3f7"],
    sun: "#fffbe6",
    sunPos: [1290, 140, 50],
    cloud: "#ffffff",
    cloudOpacity: 0.9,
    hillBack: ["#b8e6b0", "#8fd49a"],
    hillFront: ["#8fd98f", "#5fbf7a", "#3fa563"],
    path: "#f6dcc4",
    flowers: ["#ff9ec0", "#ffffff", "#ffc4da"],
    petals: true,
  },
};

const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 337) % 1600,
  y: (i * 211) % 430,
  r: 0.8 + ((i * 7) % 5) / 4,
}));
const PETALS = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 211) % 1600,
  y: 40 + ((i * 139) % 700),
  rot: (i * 47) % 360,
}));

export default function Wallpaper({ kind, custom }: { kind: WallpaperId; custom: string | null }) {
  if (kind === "chiikawa") {
    return (
      <div className="pointer-events-none absolute inset-0 bg-[#7fd6e6]" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={WALLPAPER_SRC}
          alt=""
          className="w-full h-full object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      </div>
    );
  }
  if (kind === "custom" && custom) {
    return (
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${custom})` }}
        aria-hidden
      />
    );
  }
  const sc = SCENES[kind === "custom" ? "bliss" : (kind as Exclude<WallpaperId, "custom" | "chiikawa">)];
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id={`sky-${kind}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sc.sky[0]} />
          <stop offset="0.55" stopColor={sc.sky[1]} />
          <stop offset="1" stopColor={sc.sky[2]} />
        </linearGradient>
        <radialGradient id={`glow-${kind}`} cx={sc.sunPos[0] / 1600} cy={sc.sunPos[1] / 900} r="0.5">
          <stop offset="0" stopColor={sc.sun} stopOpacity="0.85" />
          <stop offset="1" stopColor={sc.sun} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`hb-${kind}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sc.hillBack[0]} />
          <stop offset="1" stopColor={sc.hillBack[1]} />
        </linearGradient>
        <linearGradient id={`hf-${kind}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sc.hillFront[0]} />
          <stop offset="0.6" stopColor={sc.hillFront[1]} />
          <stop offset="1" stopColor={sc.hillFront[2]} />
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill={`url(#sky-${kind})`} />
      <rect width="1600" height="900" fill={`url(#glow-${kind})`} />
      {sc.stars &&
        STARS.map((st, i) => <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#ffffff" opacity="0.85" />)}
      <circle cx={sc.sunPos[0]} cy={sc.sunPos[1]} r={sc.sunPos[2]} fill={sc.sun} opacity="0.92" />

      <Cloud x={470} y={190} s={1.25} o={sc.cloudOpacity} fill={sc.cloud} />
      <Cloud x={720} y={110} s={0.8} o={sc.cloudOpacity * 0.9} fill={sc.cloud} />
      <Cloud x={1030} y={290} s={1} o={sc.cloudOpacity * 0.95} fill={sc.cloud} />
      <Cloud x={1450} y={330} s={0.7} o={sc.cloudOpacity * 0.85} fill={sc.cloud} />
      <Cloud x={660} y={440} s={0.8} o={sc.cloudOpacity * 0.8} fill={sc.cloud} />

      <path
        d="M0 560 C 220 470, 470 470, 720 540 C 980 610, 1240 490, 1600 540 L1600 900 L0 900 Z"
        fill={`url(#hb-${kind})`}
      />
      <path
        d="M0 690 C 300 560, 620 600, 900 690 C 1150 770, 1380 650, 1600 700 L1600 900 L0 900 Z"
        fill={`url(#hf-${kind})`}
      />
      <path
        d="M1010 900 C 1050 800, 980 745, 900 700"
        stroke={sc.path}
        strokeWidth="22"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />

      {sc.petals &&
        PETALS.map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx="7" ry="4" fill="#ffb3cf" opacity="0.85" transform={`rotate(${p.rot} ${p.x} ${p.y})`} />
        ))}

      <Flower x={250} y={760} c={sc.flowers[0]} />
      <Flower x={330} y={800} c={sc.flowers[1]} />
      <Flower x={470} y={740} c={sc.flowers[2]} />
      <Flower x={620} y={790} c={sc.flowers[0]} />
      <Flower x={1200} y={770} c={sc.flowers[1]} />
      <Flower x={1300} y={810} c={sc.flowers[0]} />
      <Flower x={1420} y={760} c={sc.flowers[2]} />
    </svg>
  );
}
