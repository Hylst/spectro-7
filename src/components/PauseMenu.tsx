import type { Difficulty } from "../game/types";

type Props = {
  difficulty: Difficulty;
  volume: number;
  muted: boolean;
  onVolume: (value: number) => void;
  onToggleMute: () => void;
  onResume: () => void;
  onHowTo: () => void;
  onRestart: () => void;
  onQuit: () => void;
};

export default function PauseMenu({
  difficulty,
  volume,
  muted,
  onVolume,
  onToggleMute,
  onResume,
  onHowTo,
  onRestart,
  onQuit,
}: Props) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="pause-title" data-testid="pause">
      <div className="overlay-card max-w-md text-center">
        <p className="text-[11px] tracking-[0.3em] text-emerald-500">MANOIR SAINT-CROIX</p>
        <h2 id="pause-title" className="mb-2 text-4xl tracking-[0.3em] text-emerald-200 glow-green">
          PAUSE
        </h2>
        <p className="mb-5 text-sm text-emerald-400">
          La chasse est suspendue. L'entité vous attend.
          <br />
          Mode <span style={{ color: difficulty.color }}>{difficulty.name}</span>.
        </p>

        <div className="mb-5 rounded-sm border border-emerald-900/70 bg-emerald-950/30 p-3 text-left">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs uppercase tracking-widest text-emerald-400">Volume</span>
            <button type="button" onClick={onToggleMute} className="btn-ghost px-2 py-1 text-xs">
              {muted ? "🔇 MUET" : "🔊 SON"}
            </button>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round(volume * 100)}
            onChange={(event) => onVolume(Number(event.target.value) / 100)}
            className="w-full accent-emerald-400"
            aria-label="Volume du jeu"
          />
        </div>

        <div className="grid gap-2">
          <button type="button" onClick={onResume} className="btn-primary" data-testid="resume">
            ▶ REPRENDRE LA CHASSE
          </button>
          <button type="button" onClick={onHowTo} className="btn-ghost">
            COMMENT JOUER
          </button>
          <button type="button" onClick={onRestart} className="btn-ghost">
            ↻ RECOMMENCER
          </button>
          <button type="button" onClick={onQuit} className="btn-ghost text-red-300 hover:text-red-200">
            QUITTER AU MENU
          </button>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-emerald-600">
          Astuce : la Spirit-Box et l'analyse de la pièce ne servent à rien si l'entité n'est pas
          dans la pièce. Le radar vous dit seulement si vous êtes proche.
        </p>
      </div>
    </div>
  );
}
