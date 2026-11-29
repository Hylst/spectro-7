type Props = {
  proximity: number; // 0..1 (1 = ghost in this room)
  active: boolean;
};

export default function Radar({ proximity, active }: Props) {
  const blipAngle = -90 + 35;
  const radius = 40;
  const blipRadius = (1 - proximity) * radius;
  const bx = 50 + Math.cos((blipAngle * Math.PI) / 180) * blipRadius;
  const by = 50 + Math.sin((blipAngle * Math.PI) / 180) * blipRadius;
  const label =
    proximity >= 0.96 ? "CONTACT" : proximity > 0.58 ? "PROCHE" : proximity > 0.28 ? "FAIBLE" : "LOINTAIN";
  const signal = Math.round(proximity * 100);

  return (
    <div className="panel" data-testid="radar">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="panel-title">RADAR · PROXIMITÉ</span>
        <span
          className={`text-xs ${proximity > 0.58 ? "glow-red blink text-red-300" : "text-emerald-500"}`}
        >
          {label}
        </span>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[136px] rounded-full border border-emerald-800/60 bg-emerald-950/30">
        {[70, 45, 20].map((inset) => (
          <div
            key={inset}
            className="absolute rounded-full border border-emerald-800/40"
            style={{ inset: `${inset / 2}%` }}
          />
        ))}
        <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-emerald-800/30" />
        <div className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-emerald-800/30" />

        {active && (
          <div
            className="radar-sweep absolute inset-0 rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(34,197,94,0.35), rgba(34,197,94,0) 60deg)",
            }}
          />
        )}

        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300 glow-green" />

        {active && (
          <>
            <div
              className="radar-ping absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500 glow-red"
              style={{ left: `${bx}%`, top: `${by}%` }}
            />
            <div
              className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-300"
              style={{ left: `${bx}%`, top: `${by}%` }}
            />
          </>
        )}
      </div>

      <div className="mt-2 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-emerald-950">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-yellow-400 to-red-500 transition-all duration-300"
            style={{ width: `${signal}%` }}
          />
        </div>
        <span className="w-9 text-right text-[11px] tabular-nums text-emerald-400">{signal}%</span>
      </div>
      <p className="mt-1 text-center text-[11px] text-emerald-600">
        Le radar donne la proximité, pas la direction.
      </p>
    </div>
  );
}
