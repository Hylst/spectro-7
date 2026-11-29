import { useEffect, useRef } from "react";
import type { LogEntry } from "../game/types";

type Props = { entries: LogEntry[] };

const styles: Record<LogEntry["level"], { color: string; icon: string }> = {
  info: { color: "text-emerald-300", icon: "·" },
  warn: { color: "text-yellow-300", icon: "▲" },
  danger: { color: "text-orange-300", icon: "⚠" },
  ghost: { color: "text-red-300 glow-red", icon: "✦" },
  success: { color: "text-emerald-200 glow-green", icon: "✓" },
};

export default function ActivityLog({ entries }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [entries]);

  return (
    <div className="panel flex h-full min-h-[220px] flex-col" data-testid="journal">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="panel-title">JOURNAL</span>
        <span className="blink text-[11px] text-emerald-500">● REC</span>
      </div>
      <div
        ref={ref}
        className="log-scroll flex-1 overflow-y-auto pr-1 text-sm leading-relaxed"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {entries.length === 0 && (
          <p className="text-emerald-700">Aucun relevé. Le manoir attend.</p>
        )}
        {entries.map((entry) => {
          const style = styles[entry.level];
          return (
            <div key={entry.id} className={`${style.color} mb-1`}>
              <span className="text-emerald-800">[{entry.time}]</span>{" "}
              <span aria-hidden="true">{style.icon}</span> {entry.text}
            </div>
          );
        })}
      </div>
    </div>
  );
}
