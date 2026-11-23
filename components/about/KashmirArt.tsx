/* Kashmiri motifs drawn as vectors: the chinar leaf, the valley skyline over
   Dal Lake with a shikara, and the khatamband (wooden lattice ceiling) pattern. */

export const CHINAR =
  "M50 96 L50 70 M50 70 C 44 72 30 79 18 74 C 25 68 23 61 12 57 C 21 54 25 49 21 40 C 31 45 38 43 40 35 C 42 27 38 17 50 5 C 62 17 58 27 60 35 C 62 43 69 45 79 40 C 75 49 79 54 88 57 C 77 61 75 68 82 74 C 70 79 56 72 50 70 Z";

export function ChinarLeaf({ size = 28, color = "#C8553D", className, style }: { size?: number; color?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d={CHINAR} fill={color} stroke={color} strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 70 L50 14 M50 52 L30 40 M50 52 L70 40 M50 64 L26 66 M50 64 L74 66" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/* Hexagram lattice used as a subtle background texture */
export function Khatamband({ id, color = "rgba(19,41,118,.08)", size = 64 }: { id: string; color?: string; size?: number }) {
  const s = size, hlf = s / 2;
  return (
    <svg width="100%" height="100%" aria-hidden="true" focusable="false" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
          <g fill="none" stroke={color} strokeWidth="1.2">
            <path d={`M${hlf} 4 L${s - 8} ${hlf} L${hlf} ${s - 4} L8 ${hlf}Z`} />
            <path d={`M${hlf} 14 L${s - 18} ${hlf} L${hlf} ${s - 14} L18 ${hlf}Z`} />
            <path d={`M0 0 L${hlf} 4 M${s} 0 L${hlf} 4 M0 ${s} L${hlf} ${s - 4} M${s} ${s} L${hlf} ${s - 4} M0 0 L8 ${hlf} M0 ${s} L8 ${hlf} M${s} 0 L${s - 8} ${hlf} M${s} ${s} L${s - 8} ${hlf}`} />
            <circle cx={hlf} cy={hlf} r="3" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/* Shikara silhouette (boat + canopy + boatman), drawn in a 160×60 box */
export function Shikara({ color = "#132976" }: { color?: string }) {
  return (
    <svg width="160" height="60" viewBox="0 0 160 60" aria-hidden="true" focusable="false">
      <path d="M4 40 C 30 52 130 52 156 38 L150 44 C 120 56 40 56 10 46Z" fill={color} />
      <path d="M38 40 V22 H112 V40" fill="none" stroke={color} strokeWidth="3" />
      <path d="M32 22 C 50 12 100 12 118 22Z" fill={color} />
      <path d="M44 26 H106 V31 H44Z" fill={color} opacity=".35" />
      <circle cx="136" cy="20" r="4.5" fill={color} />
      <path d="M136 25 L134 40 M136 28 L146 34 M146 30 L118 58" stroke={color} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}
