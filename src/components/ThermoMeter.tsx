type Props = {
  value: number;
  baseline: number;
};

export default function ThermoMeter({ value, baseline }: Props) {
  const cold = value < 5;
  const hot = value > 18;
  const anomaly = Math.abs(value - baseline) > 6;
  const color = cold ? "text-cyan-200 glow-cyan" : hot ? "text-red-300 glow-red" : "text-emerald-200 glow-green";

  const min = -10;
  const max = 30;
  const percent = Math.max(0, Math.min(1, (value - min) / (max - min)));

  return (
    <div className="panel" data-testid="thermo">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="panel-title">THERMO-X</span>
        <span
          className={`text-2xl tabular-nums ${color}`}
          aria-label={`Température ${value.toFixed(1)} degrés Celsius`}
        >
          {value.toFixed(1)}°C
        </span>
      </div>

      <div className="flex gap-3">
        <div className="relative h-28 w-6 overflow-hidden rounded-full border border-emerald-950 bg-gradient-to-t from-blue-950 via-emerald-950 to-red-950">
          <div
            className={`absolute bottom-0 left-0 right-0 transition-all duration-200 ${
              cold ? "bg-cyan-400" : hot ? "bg-red-500" : "bg-emerald-400"
            }`}
            style={{ height: `${percent * 100}%` }}
          />
          {[0, 25, 50, 75, 100].map((tick) => (
            <div
              key={tick}
              className="absolute left-0 right-0 h-px bg-black/50"
              style={{ bottom: `${tick}%` }}
            />
          ))}
        </div>

        <div className="flex-1 space-y-1 text-xs">
          <div className="flex justify-between gap-2 text-emerald-500">
            <span>Référence</span>
            <span className="text-emerald-300">{baseline.toFixed(1)}°C</span>
          </div>
          <div className="flex justify-between gap-2 text-emerald-500">
            <span>Écart</span>
            <span className={anomaly ? "glow-red text-red-300" : "text-emerald-300"}>
              {(value - baseline >= 0 ? "+" : "") + (value - baseline).toFixed(1)}°
            </span>
          </div>
          <div className="mt-2 min-h-[2.5rem]">
            {cold && <div className="glow-cyan blink text-cyan-200">⚠ ZONE FROIDE</div>}
            {hot && <div className="glow-red blink text-red-300">⚠ SOURCE THERMIQUE</div>}
            {!cold && !hot && <div className="text-emerald-500">— température stable —</div>}
          </div>
          <p className="text-[11px] leading-snug text-emerald-600">
            Le manoir tourne autour de 14,5°C. Une chute ou une hausse de plus de 6°C est un indice.
          </p>
        </div>
      </div>
    </div>
  );
}
