import { ROOMS } from "../game/data";

type Props = {
  currentRoom: string;
  ghostRoom: string;
  ghostHintRevealed: boolean;
  emfPerRoom: Record<string, number>;
  onSelect: (id: string) => void;
};

export default function RoomMap({
  currentRoom,
  ghostRoom,
  ghostHintRevealed,
  emfPerRoom,
  onSelect,
}: Props) {
  const cols = 3;
  const rows = 4;

  return (
    <div className="rounded-md border-2 border-emerald-900/60 bg-black/70 p-3">
      <div className="mb-2 flex items-center justify-between text-emerald-400">
        <span className="text-lg tracking-widest">PLAN · MANOIR</span>
        <span className="text-xs text-emerald-700">[ Cliquer une pièce ]</span>
      </div>

      <div
        className="relative grid gap-2 rounded-sm border border-emerald-900/40 bg-emerald-950/20 p-2"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, 56px)`,
        }}
      >
        {ROOMS.map((r) => {
          const active = r.id === currentRoom;
          const isGhost = r.id === ghostRoom && ghostHintRevealed;
          const emf = emfPerRoom[r.id] || 0;
          return (
            <button
              key={r.id}
              onClick={() => onSelect(r.id)}
              className={`relative flex flex-col items-center justify-center rounded-sm border text-xs transition-all ${
                active
                  ? "border-emerald-300 bg-emerald-500/20 glow-green text-emerald-200"
                  : "border-emerald-900/60 bg-black/40 text-emerald-500 hover:border-emerald-600 hover:bg-emerald-900/20"
              }`}
              style={{ gridColumn: r.x + 1, gridRow: r.y + 1 }}
            >
              <span className="text-xl">{r.icon}</span>
              <span className="uppercase tracking-wider">{r.name}</span>
              {isGhost && (
                <span className="absolute right-1 top-1 text-red-500 blink">●</span>
              )}
              {emf > 2 && (
                <span className="absolute left-1 top-1 text-[9px] text-yellow-400">
                  {emf.toFixed(1)}
                </span>
              )}
              {active && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] text-emerald-400">
                  ▲ ICI
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
