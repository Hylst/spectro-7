type Props = { activity: number; spike: boolean };

export default function Waveform({ activity, spike }: Props) {
  const points = 60;
  const data = Array.from({ length: points }).map((_, i) => {
    const base = Math.sin(i * 0.5 + Date.now() * 0.005) * 0.15;
    const noise = (Math.random() - 0.5) * activity * 0.9;
    const spikeBoost = spike ? (Math.random() - 0.5) * 1.4 : 0;
    return 0.5 + base + noise + spikeBoost;
  });

  const path = data
    .map((v, i) => `${i === 0 ? "M" : "L"} ${(i / (points - 1)) * 100} ${v * 100}`)
    .join(" ");

  return (
    <div className="rounded-md border-2 border-emerald-900/60 bg-black/70 p-3">
      <div className="mb-1 flex items-center justify-between text-emerald-400">
        <span className="text-sm tracking-widest">SISMOGRAPHE PARANORMAL</span>
        <span className={`text-xs ${spike ? "glow-red text-red-400 blink" : "text-emerald-700"}`}>
          {spike ? "PIC DÉTECTÉ" : "écoute…"}
        </span>
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-16 w-full">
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
