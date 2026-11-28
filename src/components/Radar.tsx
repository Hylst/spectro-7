type Props = {
  proximity: number; // 0..1 (1 = ghost in this room)
  active: boolean;
};

/** Circular proximity radar with a sweeping beam and ghost blip. */
export default function Radar({ proximity, active }: Props) {
  const blipAngle = -90 + 35; // generic ghost bearing
  const radius = 40; // % of half-width
  // strong return (prox~1) => blip near center; weak (prox~0) => near the rim
  const blipRadius = (1 - proximity) * radius;

  const bx = 50 + Math.cos((blipAngle * Math.PI) / 180) * blipRadius;
  const by = 50 + Math.sin((blipAngle * Math.PI) / 180) * blipRadius;

  return (
    <div className="rounded-md border-2 border-emerald-900/60 bg-black/70 p-3">
      <div className="mb-2 flex items-center justify-between text-emerald-400">
        <span className="text-sm tracking-widest">RADAR · PROXIMITÉ</span>
        <span
          className={`text-xs ${
            proximity > 0.6 ? "glow-red text-red-400 blink" : "text-emerald-700"
          }`}
        >
          {proximity > 0.6 ? "CONTACT" : proximity > 0.25 ? "PROCHE" : "LOINTAIN"}
        </span>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[170px] rounded-full border border-emerald-700/50 bg-emerald-950/30">
        {/* Rings */}
        {[70, 45, 20].map((r) => (
          <div
            key={r}
            className="absolute rounded-full border border-emerald-800/40"
            style={{ inset: `${r / 2}%` }}
          />
        ))}
        {/* Cross hair */}
        <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-emerald-800/30" />
        <div className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-emerald-800/30" />

        {/* Sweep beam */}
        {active && (
          <div
            className="radar-sweep absolute inset-0 rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(34,197,94,0.35), rgba(34,197,94,0) 60deg)",
            }}
          />
        )}

        {/* Center */}
        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400 glow-green" />

        {/* Ghost blip */}
        {active && (
          <>
            <div
              className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500 glow-red radar-ping"
              style={{ left: `${bx}%`, top: `${by}%` }}
            />
            <div
              className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-400"
              style={{ left: `${bx}%`, top: `${by}%` }}
            />
          </>
        )}
      </div>
      <div className="mt-1 text-center text-[10px] text-emerald-700">
        champ: 12m · {active ? "balayage actif" : "en veille"}
      </div>
    </div>
  );
}
