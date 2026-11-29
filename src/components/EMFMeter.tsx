type Props = {
  value: number; // 0 - 5
  spike: boolean;
};

export default function EMFMeter({ value, spike }: Props) {
  const level = Math.ceil(value);
  const clamped = Math.max(0, Math.min(5, value));
  const angle = -90 + (clamped / 5) * 180;

  const colorFor = (index: number) => {
    if (index < 8) return "bg-emerald-400";
    if (index < 14) return "bg-yellow-400";
    if (index < 17) return "bg-orange-500";
    return "bg-red-500";
  };
  const bars = 18;
  const filled = Math.round((clamped / 5) * bars);

  return (
    <div className="panel" data-testid="emf">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="panel-title">EMF-K2</span>
        <span
          className={`text-2xl tabular-nums ${spike ? "glow-red text-red-300" : "glow-green text-emerald-200"}`}
          aria-label={`Champ électromagnétique ${clamped.toFixed(2)} milligauss`}
        >
          {clamped.toFixed(2)} <span className="text-sm">mG</span>
        </span>
      </div>

      <div className="relative mx-auto mb-1 h-[86px] w-full max-w-[220px]">
        <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="emfArc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="55%" stopColor="#eab308" />
              <stop offset="80%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <path
            d="M 15 100 A 85 85 0 0 1 185 100"
            fill="none"
            stroke="url(#emfArc)"
            strokeWidth="10"
            strokeLinecap="round"
            opacity="0.38"
          />
          {Array.from({ length: 11 }).map((_, index) => {
            const a = -90 + (index / 10) * 180;
            const x1 = 100 + Math.cos((a * Math.PI) / 180) * 80;
            const y1 = 100 + Math.sin((a * Math.PI) / 180) * 80;
            const x2 = 100 + Math.cos((a * Math.PI) / 180) * 92;
            const y2 = 100 + Math.sin((a * Math.PI) / 180) * 92;
            return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#14532d" strokeWidth="2" />;
          })}
          <g
            className="needle"
            style={{ transform: `rotate(${angle}deg)`, transformOrigin: "100px 100px" }}
          >
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="22"
              stroke={spike ? "#ef4444" : "#4ade80"}
              strokeWidth="3"
              strokeLinecap="round"
              style={{ filter: `drop-shadow(0 0 4px ${spike ? "#ef4444" : "#4ade80"})` }}
            />
            <circle cx="100" cy="100" r="6" fill="#1f2937" stroke="#4ade80" strokeWidth="2" />
          </g>
        </svg>
        {spike && (
          <div className="absolute inset-0 flex items-start justify-center pt-1">
            <span className="glow-red blink text-xs text-red-300">⚠ PIC PARANORMAL</span>
          </div>
        )}
      </div>

      <div className="mb-2 flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((number) => {
          const active = level >= number;
          const danger = number >= 4;
          return (
            <div
              key={number}
              className={`flex h-7 flex-1 items-center justify-center rounded-sm border text-xs font-bold transition-all ${
                active
                  ? danger
                    ? "border-red-400 bg-red-500/80 text-black"
                    : number >= 3
                      ? "border-yellow-300 bg-yellow-400/80 text-black"
                      : "border-emerald-300 bg-emerald-500/80 text-black"
                  : "border-emerald-950 bg-black/60 text-emerald-900"
              }`}
            >
              {number}
            </div>
          );
        })}
      </div>

      <div className="flex h-9 items-end gap-[2px] rounded-sm border border-emerald-950 bg-black/80 p-1" aria-hidden="true">
        {Array.from({ length: bars }).map((_, index) => {
          const isFilled = index < filled;
          const height = isFilled ? 25 + Math.random() * 75 : 4 + Math.random() * 6;
          return (
            <div
              key={index}
              className={`flex-1 ${isFilled ? colorFor(index) : "bg-emerald-950"} ${
                spike && isFilled ? "animate-pulse" : ""
              }`}
              style={{ height: `${height}%` }}
            />
          );
        })}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-emerald-500">
        Un pic au-dessus de 4 mG signe une présence active.
      </p>
    </div>
  );
}
