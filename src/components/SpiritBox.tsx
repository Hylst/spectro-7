import { useEffect, useRef, useState } from "react";
import { SPIRIT_PHRASES } from "../game/data";

type Props = {
  active: boolean;
  ghostNearby: boolean;
  onPhrase: (phrase: string) => void;
};

const NOISE = "▒░▓█▓▒░ kkkkkrrrshhh ░▒▓█▓▒░";

export default function SpiritBox({ active, ghostNearby, onPhrase }: Props) {
  const [freq, setFreq] = useState(89.3);
  const [text, setText] = useState("…");
  const phraseRef = useRef(onPhrase);
  phraseRef.current = onPhrase;

  useEffect(() => {
    if (!active) {
      setText("— éteint —");
      return;
    }
    const id = window.setInterval(() => {
      setFreq((current) => {
        let next = current + (Math.random() - 0.5) * 4;
        if (next < 88) next = 108;
        if (next > 108) next = 88;
        return next;
      });
      if (ghostNearby && Math.random() < 0.55) {
        const phrase = SPIRIT_PHRASES[Math.floor(Math.random() * SPIRIT_PHRASES.length)];
        setText(phrase);
        phraseRef.current(phrase);
      } else {
        setText(NOISE.slice(0, 10 + Math.floor(Math.random() * 15)));
      }
    }, 1400);
    return () => window.clearInterval(id);
  }, [active, ghostNearby]);

  const bars = Array.from({ length: 14 }).map((_, index) => {
    const height = active ? 20 + Math.random() * 80 : 5;
    const color =
      index < 5 ? "bg-emerald-400" : index < 10 ? "bg-yellow-400" : "bg-red-500";
    return { height, color };
  });

  return (
    <div className="panel" data-testid="spirit-box">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="panel-title">SPIRIT-BOX</span>
        <span className={`text-xs ${active ? "text-emerald-200" : "text-emerald-700"}`}>
          {active ? "● ON" : "○ OFF"}
        </span>
      </div>

      <div className="mb-2 flex items-baseline gap-2 border-b border-emerald-950 pb-2">
        <span className="text-2xl tabular-nums text-amber-200 glow-amber">{freq.toFixed(1)}</span>
        <span className="text-xs text-emerald-500">MHz</span>
        <div className="ml-auto flex h-5 items-end gap-px" aria-hidden="true">
          {bars.map((bar, index) => (
            <div
              key={index}
              className={`w-1 ${active ? bar.color : "bg-emerald-950"}`}
              style={{ height: `${bar.height}%` }}
            />
          ))}
        </div>
      </div>

      <div
        className={`min-h-[2.8rem] rounded-sm border px-2 py-1.5 font-mono text-sm ${
          ghostNearby && active
            ? "border-red-500/50 bg-red-950/20 text-red-200 glow-red flicker-strong"
            : "border-emerald-950 bg-black/50 text-emerald-500"
        }`}
        data-testid="spirit-phrase"
        aria-live="polite"
      >
        &gt; {active ? text : "— éteint —"}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-emerald-600">
        La Spirit-Box ne capte les voix que dans la pièce de l'entité.
      </p>
    </div>
  );
}
