const TOP = 96;
const DEPTH = 116;
const WAVE = 'M78 96' + ' q15.5 -5 31 0 t31 0'.repeat(4) + ' V230 H78 Z';

/** Xícara que começa cheia e esvazia conforme a sessão avança. level: 1 = cheia, 0 = vazia. */
export default function Cup({ level, running, label }: { level: number; running: boolean; label: string }) {
  const l = Math.min(1, Math.max(0, level));
  return (
    <svg viewBox="-10 0 300 250" className={`cup ${running ? 'running' : ''}`} role="img" aria-label={label}>
      <defs>
        <clipPath id="cup-inside">
          <path d="M79 84 H201 V184 a27 27 0 0 1 -27 27 H106 a27 27 0 0 1 -27 -27 Z" />
        </clipPath>
      </defs>
      {l > 0.02 && (
        <g className="steam">
          <path d="M115 64 q-9 -10 0 -20 t0 -20" />
          <path d="M140 64 q-9 -10 0 -20 t0 -20" />
          <path d="M165 64 q-9 -10 0 -20 t0 -20" />
        </g>
      )}
      <g clipPath="url(#cup-inside)">
        <g className="coffee" style={{ transform: `translateY(${(1 - l) * DEPTH}px)` }}>
          <path className="wave" d={WAVE} />
          <rect className="crema" x="78" y={TOP - 1} width="250" height="5" />
        </g>
      </g>
      <path className="cup-line" d="M70 80 H210 V184 a36 36 0 0 1 -36 36 H106 a36 36 0 0 1 -36 -36 Z" />
      <path className="cup-line" d="M210 106 h12 a29 29 0 0 1 0 58 h-12" />
      <path className="cup-line saucer" d="M46 240 H234" />
    </svg>
  );
}
