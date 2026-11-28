import { useEffect, useRef } from "react";
import type { LogEntry } from "../game/types";

type Props = { entries: LogEntry[] };

const colors: Record<LogEntry["level"], string> = {
  info: "text-emerald-400",
  warn: "text-yellow-400",
  danger: "text-orange-500",
  ghost: "text-red-500 glow-red",
};

export default function ActivityLog({ entries }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [entries]);

  return (
    <div className="flex h-full flex-col rounded-md border-2 border-emerald-900/60 bg-black/70 p-3">
      <div className="mb-2 flex items-center justify-between text-emerald-400">
        <span className="text-lg tracking-widest">JOURNAL</span>
        <span className="text-xs text-emerald-700 blink">● REC</span>
      </div>
      <div
        ref={ref}
        className="log-scroll flex-1 overflow-y-auto pr-1 text-sm leading-tight"
      >
        {entries.map((e) => (
          <div key={e.id} className={`${colors[e.level]} mb-0.5`}>
            <span className="text-emerald-800">[{e.time}]</span> {e.text}
          </div>
        ))}
      </div>
    </div>
  );
}
