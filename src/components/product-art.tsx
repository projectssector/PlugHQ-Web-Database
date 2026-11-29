const themes = [
  { background: "#fef3c7", accent: "#f59e0b", deep: "#92400e" },
  { background: "#dbeafe", accent: "#3b82f6", deep: "#1e3a8a" },
  { background: "#ede9fe", accent: "#8b5cf6", deep: "#4c1d95" },
  { background: "#dcfce7", accent: "#22c55e", deep: "#14532d" },
  { background: "#ffe4e6", accent: "#f43f5e", deep: "#881337" },
  { background: "#e0f2fe", accent: "#0ea5e9", deep: "#075985" },
  { background: "#f3e8ff", accent: "#a855f7", deep: "#581c87" },
  { background: "#fef9c3", accent: "#eab308", deep: "#713f12" },
];

function Shape({ art, accent, deep }: { art: number; accent: string; deep: string }) {
  switch (art) {
    case 1:
    case 5:
      return (
        <>
          <rect x="135" y="65" width="130" height="240" rx="24" fill={deep} />
          <rect x="145" y="75" width="110" height="220" rx="18" fill={accent} opacity="0.55" />
          <circle cx="200" cy="88" r="4" fill={deep} />
          <rect x="170" y="278" width="60" height="4" rx="2" fill="#ffffff" opacity="0.7" />
        </>
      );
    case 2:
      return (
        <>
          <path d="M84 248c22-6 40-20 54-44l34 22c-8 30 2 46 30 52 18 4 24 14 20 28H92c-18-18-20-42-8-58Z" fill={deep} />
          <path d="M138 204c12 4 24 2 34-6" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity="0.7" />
          <path d="M96 306h212" stroke={accent} strokeWidth="12" strokeLinecap="round" />
        </>
      );
    case 3:
      return (
        <>
          <path d="M105 205a95 95 0 0 1 190 0" stroke={deep} strokeWidth="22" strokeLinecap="round" fill="none" />
          <rect x="82" y="190" width="56" height="90" rx="24" fill={deep} />
          <rect x="262" y="190" width="56" height="90" rx="24" fill={deep} />
          <rect x="94" y="206" width="32" height="58" rx="14" fill={accent} opacity="0.6" />
          <rect x="274" y="206" width="32" height="58" rx="14" fill={accent} opacity="0.6" />
        </>
      );
    case 4:
      return (
        <>
          <rect x="118" y="120" width="164" height="180" rx="28" fill={deep} />
          <path d="M150 130v-18a50 50 0 0 1 100 0v18" stroke={deep} strokeWidth="14" fill="none" />
          <rect x="145" y="170" width="110" height="70" rx="14" fill={accent} opacity="0.65" />
          <rect x="175" y="255" width="50" height="8" rx="4" fill="#ffffff" opacity="0.6" />
        </>
      );
    case 6:
      return (
        <>
          <rect x="145" y="80" width="110" height="170" rx="16" fill={accent} opacity="0.7" stroke={deep} strokeWidth="8" />
          <path d="M160 110h80" stroke={deep} strokeWidth="6" strokeLinecap="round" />
          <rect x="130" y="248" width="140" height="55" rx="12" fill={deep} />
          <circle cx="238" cy="275" r="8" fill={accent} />
        </>
      );
    case 7:
      return (
        <>
          <path d="M150 95 108 130l20 55-20 150h184l-20-150 20-55-42-35-30 18h-50l-30-18Z" fill={deep} />
          <path d="m150 113 30 18h40l30-18" stroke="#ffffff" strokeWidth="6" opacity="0.5" />
          <path d="M200 148v185" stroke={accent} strokeWidth="7" />
          <path d="M140 224h120" stroke={accent} strokeWidth="7" />
        </>
      );
    default:
      return (
        <>
          <rect x="108" y="98" width="184" height="204" rx="32" fill={deep} />
          <rect x="126" y="116" width="148" height="168" rx="24" fill={accent} opacity="0.7" />
          <rect x="168" y="180" width="64" height="40" rx="12" fill={deep} />
          <path d="M140 70h120" stroke={deep} strokeWidth="14" strokeLinecap="round" />
          <path d="M140 330h120" stroke={deep} strokeWidth="14" strokeLinecap="round" />
        </>
      );
  }
}

export function ProductArt({
  art,
  className = "size-full",
}: {
  art: number;
  className?: string;
}) {
  const theme = themes[(art - 1) % themes.length];
  const gradientId = `plug-art-${art}`;

  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 400 400">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={theme.background} />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#${gradientId})`} />
      <circle cx="335" cy="72" r="68" fill={theme.accent} opacity="0.16" />
      <circle cx="58" cy="330" r="88" fill={theme.accent} opacity="0.12" />
      <Shape art={art} accent={theme.accent} deep={theme.deep} />
    </svg>
  );
}
