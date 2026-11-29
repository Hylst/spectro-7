import { RANK_LABELS, formatTime } from "../game/data";
import type { GhostType, Rank } from "../game/types";

type Props = {
  result: "win" | "lose";
  ghost: GhostType;
  reason: string;
  time: number;
  sanity: number;
  mistakes: number;
  ghostScans: number;
  rank: Rank;
  newDiscovery: boolean;
  onReplay: () => void;
  onMenu: () => void;
};

export default function EndScreen({
  result,
  ghost,
  reason,
  time,
  sanity,
  mistakes,
  ghostScans,
  rank,
  newDiscovery,
  onReplay,
  onMenu,
}: Props) {
  const win = result === "win";
  const rankInfo = RANK_LABELS[rank];

  return (
    <div className="overlay overlay-scroll" data-testid="end" data-result={result}>
      <div className={`overlay-card max-w-2xl ${win ? "end-win" : "end-lose"}`}>
        <p className="text-[11px] tracking-[0.3em] text-emerald-500">RAPPORT DE CHASSE</p>
        <h2
          className={`mb-2 text-3xl tracking-widest md:text-4xl ${
            win ? "text-emerald-200 glow-green" : "text-red-300 glow-red"
          }`}
        >
          {win ? "ENTITÉ IDENTIFIÉE" : "MISSION ÉCHOUÉE"}
        </h2>

        <div className="mb-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
          <img
            src={ghost.portrait}
            alt={`Portrait de ${ghost.name}`}
            className={`end-portrait ${win ? "" : "grayscale"}`}
            width="512"
            height="512"
            decoding="async"
          />
          <div className="min-w-0 text-left">
            <p className="text-lg text-emerald-100">
              {win ? `« ${ghost.name} » a été nommée et scellée.` : `L'entité était « ${ghost.name} ».`}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-emerald-400">{reason}</p>
            <p className="mt-2 text-xs uppercase tracking-widest" style={{ color: ghost.color }}>
              {ghost.signature}
            </p>
            {newDiscovery && win && (
              <p className="mt-2 inline-block border border-emerald-500/50 bg-emerald-500/10 px-2 py-1 text-[11px] tracking-widest text-emerald-200">
                NOUVELLE ENTRÉE AU DOSSIER
              </p>
            )}
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          <div className="evidence-chip">
            <span className="evidence-label">Temps</span>
            <span className="evidence-value text-emerald-200">{formatTime(time)}</span>
          </div>
          <div className="evidence-chip">
            <span className="evidence-label">Santé mentale</span>
            <span className="evidence-value text-cyan-200">{Math.max(0, Math.round(sanity))}%</span>
          </div>
          <div className="evidence-chip">
            <span className="evidence-label">Relevés</span>
            <span className="evidence-value text-yellow-200">{ghostScans}</span>
          </div>
          <div className="evidence-chip">
            <span className="evidence-label">Erreurs</span>
            <span className="evidence-value text-red-200">{mistakes}</span>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-center gap-3 rounded-sm border border-emerald-900/70 bg-black/40 px-3 py-3">
          <span className="text-[11px] uppercase tracking-[0.25em] text-emerald-500">Rang</span>
          <span
            className="rank-badge"
            style={{ ["--rank-color" as string]: rankInfo.color }}
            aria-label={`Rang ${rank}, ${rankInfo.note}`}
          >
            {rank}
          </span>
          <span className="text-sm text-emerald-300">{rankInfo.note}</span>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={onReplay} className="btn-primary" data-testid="replay">
            ↻ REJOUER
          </button>
          <button type="button" onClick={onMenu} className="btn-ghost" data-testid="back-menu">
            RETOUR AU MENU
          </button>
        </div>
      </div>
    </div>
  );
}
