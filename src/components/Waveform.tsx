type Props = { activity: number; spike: boolean };

export default function Waveform({ activity, spike }: Props) {
  const points = 60;
  const phase = Date.now() * 0.005;
  const data = Array.from({ length: points }).map((_, index) => {
    const base = Math.sin(index * 0.5 + phase) * 0.15;
    const noise = (Math.random() - 0.5) * activity * 0.9;
    const spikeBoost = spike ? (Math.random() - 0.5) * 1.4 : 0;
    return 0.5 + base + noise + spikeBoost;
  });

  const path = data
    .map((value, index) => `${index === 0 ? "M" : "L"} ${(index / (points - 1)) * 100} ${value * 100}`)
    .join(" ");

  return (
    <div className="panel" data-testid="waveform">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="panel-title">SISMOGRAPHE</span>
        <span className={`text-[11px] ${spike ? "glow-red blink text-red-300" : "text-emerald-600"}`}>
          {spike ? "PIC DÉTECTÉ" : "écoute…"}
        </span>
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-14 w-full" aria-hidden="true">
        <path
          d={path}
          fill="none"
          stroke={spike ? "#ef4444" : "#22c55e"}
          strokeWidth="0.6"
          style={{ filter: `drop-shadow(0 0 2px ${spike ? "#ef4444" : "#22c55e"})` }}
        />
      </svg>
    </div>
  );
}
