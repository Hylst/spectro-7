type Props = {
  value: number; // °C
  baseline: number;
};

export default function ThermoMeter({ value, baseline }: Props) {
  const cold = value < 5;
  const hot = value > 18;
  const anomaly = Math.abs(value - baseline) > 6;

  const color = cold
    ? "text-cyan-300 glow-cyan"
    : hot
    ? "text-red-400 glow-red"
    : "text-emerald-300 glow-green";

  // Visualize on a vertical thermometer (-10 to 30)
  const min = -10;
  const max = 30;
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));

  return (
    <div className="relative rounded-md border-2 border-emerald-900/60 bg-black/70 p-3">
      <div className="mb-2 flex items-center justify-between text-emerald-400">
        <span className="text-lg tracking-widest">THERMO-X</span>
        <span className={`text-2xl ${color}`}>{value.toFixed(1)}°C</span>
      </div>

      <div className="flex gap-3">
        {/* Thermometer column */}
        <div className="relative h-32 w-6 overflow-hidden rounded-full border border-emerald-900/60 bg-gradient-to-t from-blue-950 via-emerald-950 to-red-950">
          <div
            className={`absolute bottom-0 left-0 right-0 transition-all duration-200 ${
              cold ? "bg-cyan-400" : hot ? "bg-red-500" : "bg-emerald-400"
            }`}
            style={{ height: `${pct * 100}%` }}
          />
          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((p) => (
            <div
              key={p}
              className="absolute left-0 right-0 h-px bg-black/50"
              style={{ bottom: `${p}%` }}
            />
          ))}
        </div>

        <div className="flex-1 space-y-1 text-xs text-emerald-600">
          <div className="flex justify-between">
            <span>Référence :</span>
            <span className="text-emerald-300">{baseline.toFixed(1)}°C</span>
          </div>
          <div className="flex justify-between">
            <span>Δ :</span>
            <span className={anomaly ? "glow-red text-red-400" : "text-emerald-300"}>
              {(value - baseline >= 0 ? "+" : "") + (value - baseline).toFixed(1)}°
            </span>
          </div>
          <div className="mt-2">
            {cold && <div className="glow-cyan text-cyan-300 blink">⚠ ZONE FROIDE</div>}
            {hot && <div className="glow-red text-red-400 blink">⚠ SOURCE THERMIQUE</div>}
            {!cold && !hot && <div className="text-emerald-600">— normal —</div>}
          </div>
          <div className="mt-3 text-[10px] leading-tight text-emerald-800">
            Plage opérationnelle<br/>-10°C → 30°C
          </div>
        </div>
      </div>
    </div>
  );
}
