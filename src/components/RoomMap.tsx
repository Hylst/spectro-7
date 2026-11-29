import { ROOMS } from "../game/data";

type Props = {
  currentRoom: string;
  emfPerRoom: Record<string, number>;
  onSelect: (id: string) => void;
  disabled?: boolean;
};

export default function RoomMap({ currentRoom, emfPerRoom, onSelect, disabled = false }: Props) {
  const cols = 3;
  const rows = 4;

  return (
    <div className="panel" data-testid="map">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="panel-title">PLAN · MANOIR</span>
        <span className="hidden text-[11px] text-emerald-600 sm:inline">
          Cliquez une pièce pour vous déplacer
        </span>
      </div>

      <div
        className="relative grid gap-2 rounded-sm border border-emerald-950 bg-emerald-950/20 p-2"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, 44px)`,
        }}
      >
        {ROOMS.map((room) => {
          const active = room.id === currentRoom;
          const emf = emfPerRoom[room.id] || 0;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelect(room.id)}
              disabled={disabled}
              aria-current={active ? "true" : undefined}
              aria-label={`Aller dans ${room.name}${emf > 0 ? `, relevé EMF ${emf.toFixed(1)}` : ""}`}
              data-testid={`room-${room.id}`}
              className={`relative flex min-h-[44px] flex-col items-center justify-center rounded-sm border px-1 text-[11px] leading-none transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 ${
                active
                  ? "border-emerald-300 bg-emerald-500/20 text-emerald-100 glow-green"
                  : "border-emerald-950 bg-black/40 text-emerald-300 hover:border-emerald-600 hover:bg-emerald-900/20"
              } ${disabled ? "cursor-not-allowed opacity-70" : ""}`}
              style={{ gridColumn: room.x + 1, gridRow: room.y + 1 }}
            >
              <span className="text-base leading-none" aria-hidden="true">
                {room.icon}
              </span>
              <span className="mt-0.5 truncate uppercase tracking-wider">{room.name}</span>
              {emf > 2 && (
                <span className="absolute left-1 top-1 rounded bg-black/70 px-1 text-[9px] text-yellow-300">
                  {emf.toFixed(1)}
                </span>
              )}
              {active && (
                <span
                  className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-300 glow-green"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-emerald-600">
        Les petits chiffres sont le relevé EMF le plus haut gardé dans chaque pièce.
      </p>
    </div>
  );
}
