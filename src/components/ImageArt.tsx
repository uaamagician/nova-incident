export default function ImageArt({ name, className }: { name: string; className?: string }) {
  const common = { viewBox: "0 0 400 300", className, preserveAspectRatio: "xMidYMid slice" as const };

  if (name === "宿舍窗外.jpg") {
    const lit = [
      [40, 150], [70, 150], [100, 190], [40, 190], [130, 150], [160, 230], [215, 170], [245, 170], [275, 210], [215, 210],
      [305, 150], [335, 190], [335, 230], [275, 250], [100, 230],
    ];
    return (
      <svg {...common}>
        <defs>
          <linearGradient id="nightsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1a4a" />
            <stop offset="1" stopColor="#3b4f9a" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#nightsky)" />
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 120} r={0.8 + (i % 3) * 0.4} fill="#fff" opacity="0.85" />
        ))}
        <circle cx="330" cy="50" r="22" fill="#fff6c8" />
        <circle cx="340" cy="44" r="20" fill="#0b1a4a" opacity="0.0" />
        <rect x="20" y="120" width="140" height="180" fill="#1a2250" />
        <rect x="190" y="140" width="190" height="160" fill="#202a5e" />
        {lit.map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="16" height="20" rx="2" fill="#ffd98a" opacity={0.9 - (i % 3) * 0.2} />
        ))}
        <rect x="0" y="270" width="400" height="30" fill="#10163a" />
      </svg>
    );
  }

  if (name === "截圖.png") {
    return (
      <svg {...common}>
        <rect width="400" height="300" fill="#e9f1ff" />
        <rect x="30" y="30" width="340" height="240" rx="12" fill="#14161d" />
        <rect x="30" y="30" width="340" height="26" rx="12" fill="#2a2e38" />
        <circle cx="48" cy="43" r="5" fill="#ff6b6b" />
        <circle cx="66" cy="43" r="5" fill="#ffd166" />
        <circle cx="84" cy="43" r="5" fill="#4cc26b" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x="48" y={78 + i * 28} width={90 + ((i * 53) % 160)} height="8" rx="4" fill={i === 5 ? "#3ddc97" : "#6b7a99"} />
        ))}
      </svg>
    );
  }

  if (name === "社團合照.jpg") {
    const colors = ["#ffb3c6", "#8fd3ff", "#ffe08a", "#c9b6ff", "#a8f0c0"];
    return (
      <svg {...common}>
        <defs>
          <linearGradient id="partybg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe3a8" />
            <stop offset="1" stopColor="#ffb98a" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#partybg)" />
        <ellipse cx="200" cy="130" rx="150" ry="22" fill="#a0522d" opacity="0.5" />
        {colors.map((c, i) => (
          <g key={i} transform={`translate(${70 + i * 65} ${i === 4 ? 160 : 150})`}>
            <circle r="24" fill="#ffe0c4" />
            <path d="M-26 50 Q0 20 26 50 L30 110 L-30 110 Z" fill={c} />
            <circle cx="-8" cy="-3" r="2.4" fill="#4a3a2a" />
            <circle cx="8" cy="-3" r="2.4" fill="#4a3a2a" />
            <path d="M-8 8 Q0 15 8 8" stroke="#4a3a2a" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg {...common}>
      <defs>
        <linearGradient id="catbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfeaff" />
          <stop offset="1" stopColor="#bfe3a8" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#catbg)" />
      <ellipse cx="200" cy="245" rx="120" ry="18" fill="#7fb36a" opacity="0.5" />
      <ellipse cx="200" cy="190" rx="95" ry="68" fill="#f3b46a" />
      <path d="M130 140 L140 85 L175 120 Z" fill="#f3b46a" />
      <path d="M270 140 L260 85 L225 120 Z" fill="#f3b46a" />
      <circle cx="200" cy="150" r="62" fill="#f6c27f" />
      <circle cx="176" cy="148" r="7" fill="#3a2a1a" />
      <circle cx="224" cy="148" r="7" fill="#3a2a1a" />
      <circle cx="178" cy="146" r="2.4" fill="#fff" />
      <circle cx="226" cy="146" r="2.4" fill="#fff" />
      <path d="M192 164 L208 164 L200 172 Z" fill="#ff8fa3" />
      <path d="M200 172 Q190 184 180 178 M200 172 Q210 184 220 178" stroke="#3a2a1a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M150 158 L120 152 M150 168 L118 172 M250 158 L280 152 M250 168 L282 172" stroke="#3a2a1a" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
