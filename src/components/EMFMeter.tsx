type Props = {
  value: number; // 0 - 5
  spike: boolean;
};

/** EMF-K2 with a dramatic arc-gauge needle + LED bar. */
export default function EMFMeter({ value, spike }: Props) {
  const level = Math.ceil(value);
  const clamped = Math.max(0, Math.min(5, value));

  // Needle angle: -90deg (left) -> +90deg (right)
  const angle = -90 + (clamped / 5) * 180;

  const colorFor = (i: number) => {
    if (i < 8) return "bg-emerald-400";
    if (i < 14) return "bg-yellow-400";
    if (i < 17) return "bg-orange-500";
    return "bg-red-500";
  };
  const bars = 18;
  const filled = Math.round((clamped / 5) * bars);

  return (
    <div className="relative rounded-md border-2 border-emerald-900/60 bg-black/70 p-3">
      <div className="mb-1 flex items-center justify-between text-emerald-400">
        <span className="text-lg tracking-widest">EMF-K2</span>
        <span className={`text-2xl ${spike ? "glow-red text-red-400" : "glow-green text-emerald-300"}`}>
          {clamped.toFixed(2)} <span className="text-sm">mG</span>
        </span>
      </div>

      {/* Arc gauge */}
      <div className="relative mx-auto mb-1 h-[92px] w-full max-w-[230px]">
        <svg viewBox="0 0 200 110" className="h-full w-full">
          <defs>
            <linearGradient id="emfArc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="55%" stopColor="#eab308" />
              <stop offset="80%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          {/* Colored track */}
          <path
            d="M 15 100 A 85 85 0 0 1 185 100"
            fill="none"
            stroke="url(#emfArc)"
            strokeWidth="10"
            strokeLinecap="round"
            opacity="0.35"
          />
          {/* Ticks */}
          {Array.from({ length: 11 }).map((_, i) => {
            const a = -90 + (i / 10) * 180;
            const x1 = 100 + Math.cos((a * Math.PI) / 180) * 80;
            const y1 = 100 + Math.sin((a * Math.PI) / 180) * 80;
            const x2 = 100 + Math.cos((a * Math.PI) / 180) * 92;
            const y2 = 100 + Math.sin((a * Math.PI) / 180) * 92;
            return (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#14532d" strokeWidth="2" />
            );
          })}
          {/* Needle */}
          <g className="needle" style={{ transform: `rotate(${angle}deg)`, transformOrigin: "100px 100px" }}>
            <line x1="100" y1="100" x2="100" y2="22" stroke={spike ? "#ef4444" : "#4ade80"} strokeWidth="3" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 4px ${spike ? "#ef4444" : "#4ade80"})` }} />
            <circle cx="100" cy="100" r="6" fill="#1f2937" stroke="#4ade80" strokeWidth="2" />
          </g>
        </svg>
        {spike && (
          <div className="absolute inset-0 flex items-start justify-center pt-1">
            <span className="glow-red text-xs text-red-400 blink">⚠ PIC PARANORMAL</span>
          </div>
        )}
      </div>

      {/* LED level row */}
      <div className="mb-2 flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = level >= n;
          const danger = n >= 4;
          return (
            <div
              key={n}
              className={`flex h-7 flex-1 items-center justify-center rounded-sm border text-xs font-bold transition-all ${
                active
                  ? danger
                    ? "border-red-500 bg-red-500/80 text-black pulse-glow text-red-500"
                    : n >= 3
                    ? "border-yellow-400 bg-yellow-400/80 text-black"
                    : "border-emerald-400 bg-emerald-500/80 text-black"
                  : "border-emerald-900/40 bg-black/60 text-emerald-900"
              }`}
            >
              {n}
            </div>
          );
        })}
      </div>

      {/* Spectrum bars */}
      <div className="flex h-10 items-end gap-[2px] rounded-sm border border-emerald-900/40 bg-black/80 p-1">
        {Array.from({ length: bars }).map((_, i) => {
          const isFilled = i < filled;
          const h = isFilled ? 25 + Math.random() * 75 : 4 + Math.random() * 6;
          return (
            <div
              key={i}
              className={`flex-1 ${isFilled ? colorFor(i) : "bg-emerald-950"} ${spike && isFilled ? "animate-pulse" : ""}`}
              style={{ height: `${h}%` }}
            />
          );
        })}
      </div>
    </div>
  );
}
