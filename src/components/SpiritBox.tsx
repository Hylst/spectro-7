import { useEffect, useState } from "react";
import { SPIRIT_PHRASES } from "../game/data";

type Props = { active: boolean; ghostNearby: boolean };

export default function SpiritBox({ active, ghostNearby }: Props) {
  const [freq, setFreq] = useState(89.3);
  const [text, setText] = useState("...");

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setFreq((f) => {
        let nf = f + (Math.random() - 0.5) * 4;
        if (nf < 88) nf = 108;
        if (nf > 108) nf = 88;
        return nf;
      });
      if (ghostNearby && Math.random() < 0.55) {
        setText(SPIRIT_PHRASES[Math.floor(Math.random() * SPIRIT_PHRASES.length)]);
      } else {
        const noise = "▒░▓█▓▒░ kkkkkrrrshhh ░▒▓█▓▒░";
        setText(noise.slice(0, 10 + Math.floor(Math.random() * 15)));
      }
    }, 600);
    return () => clearInterval(id);
  }, [active, ghostNearby]);

  return (
    <div className="rounded-md border-2 border-emerald-900/60 bg-black/70 p-3">
      <div className="mb-2 flex items-center justify-between text-emerald-400">
        <span className="text-lg tracking-widest">SPIRIT-BOX</span>
        <span className={`text-sm ${active ? "text-emerald-300" : "text-emerald-800"}`}>
          {active ? "● ON" : "○ OFF"}
        </span>
      </div>

      <div className="mb-2 flex items-baseline gap-2 border-b border-emerald-900/40 pb-2">
        <span className="text-2xl glow-amber text-amber-300">{freq.toFixed(1)}</span>
        <span className="text-xs text-emerald-700">MHz</span>
        <div className="ml-auto flex gap-px">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className={`h-3 w-1 ${
                active && Math.random() > 0.4
                  ? i < 4
                    ? "bg-emerald-400"
                    : i < 8
                    ? "bg-yellow-400"
                    : "bg-red-500"
                  : "bg-emerald-950"
              }`}
            />
          ))}
        </div>
      </div>

      <div
        className={`min-h-[2.5rem] font-mono text-sm ${
          ghostNearby && active ? "glow-red text-red-300 flicker-strong" : "text-emerald-700"
        }`}
      >
        &gt; {active ? text : "— éteint —"}
      </div>
    </div>
  );
}
