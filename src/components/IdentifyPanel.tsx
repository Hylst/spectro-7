import { useState } from "react";
import { GHOSTS } from "../game/data";
import type { Difficulty, Evidence, GhostId } from "../game/types";

type Props = {
  evidence: Evidence;
  difficulty: Difficulty;
  ghostScans: number;
  mistakes: number;
  onGuess: (id: GhostId) => void;
  onCancel: () => void;
};

function average(values: number[]) {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function emfLabel(value: number | null) {
  if (value === null) return "Aucun relevé";
  if (value >= 4.2) return "Très forte";
  if (value >= 3.4) return "Forte";
  if (value >= 2.6) return "Moyenne";
  return "Faible";
}

function tempLabel(value: number | null) {
  if (value === null) return "Aucun relevé";
  if (value <= 0) return "Glaciale";
  if (value <= 6) return "Très froide";
  if (value <= 11) return "Froide";
  if (value <= 16) return "Neutre";
  return "Anormale (chaude)";
}

export default function IdentifyPanel({
  evidence,
  difficulty,
  ghostScans,
  mistakes,
  onGuess,
  onCancel,
}: Props) {
  const [selected, setSelected] = useState<GhostId | null>(null);
  const emf = average(evidence.emfReadings);
  const temp = average(evidence.tempReadings);
  const enough = ghostScans >= 1 || evidence.spiritResponses >= 1;
  const remaining = Math.max(0, difficulty.maxMistakes - mistakes);

  return (
    <div className="overlay overlay-scroll" role="dialog" aria-modal="true" aria-labelledby="identify-title">
      <div className="overlay-card max-w-4xl" data-testid="identify-panel">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] tracking-[0.25em] text-red-400">PROTOCOLE DE SCELLEMENT</p>
            <h2
              id="identify-title"
              className="text-2xl tracking-widest text-red-300 glow-red md:text-3xl"
            >
              ⚠ IDENTIFIER L'ENTITÉ
            </h2>
          </div>
          <button type="button" onClick={onCancel} className="btn-ghost px-3 py-2" data-testid="identify-cancel">
            ANNULER
          </button>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          <div className="evidence-chip">
            <span className="evidence-label">EMF moyen</span>
            <span className="evidence-value text-yellow-200" data-testid="evidence-emf">
              {emf === null ? "—" : `${emf.toFixed(2)} mG`}
            </span>
            <span className="evidence-note">{emfLabel(emf)}</span>
          </div>
          <div className="evidence-chip">
            <span className="evidence-label">Température</span>
            <span className="evidence-value text-cyan-200" data-testid="evidence-temp">
              {temp === null ? "—" : `${temp.toFixed(1)}°C`}
            </span>
            <span className="evidence-note">{tempLabel(temp)}</span>
          </div>
          <div className="evidence-chip">
            <span className="evidence-label">Spirit-Box</span>
            <span className="evidence-value text-amber-200" data-testid="evidence-spirit">
              {evidence.spiritResponses}
            </span>
            <span className="evidence-note">réponse(s)</span>
          </div>
          <div className="evidence-chip">
            <span className="evidence-label">Relevés</span>
            <span className="evidence-value text-emerald-200" data-testid="evidence-scans">
              {ghostScans}
            </span>
            <span className="evidence-note">sur l'entité</span>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-emerald-900/70 bg-emerald-950/30 px-3 py-2 text-xs">
          <span className="text-emerald-300">
            Chances restantes : <strong className="text-amber-200">{remaining}</strong>
          </span>
          <span className="text-emerald-500">
            {enough
              ? "Comparez vos moyennes aux signatures, puis confirmez."
              : "Il vous faut au moins un relevé ou une réponse de la Spirit-Box."}
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {GHOSTS.map((ghost) => {
            const active = selected === ghost.id;
            return (
              <button
                key={ghost.id}
                type="button"
                onClick={() => setSelected(ghost.id)}
                data-testid={`guess-${ghost.id}`}
                aria-pressed={active}
                className={`identify-card ${active ? "is-selected" : ""}`}
                style={{ ["--ghost-color" as string]: ghost.color }}
              >
                <img
                  src={ghost.portrait}
                  alt=""
                  className="identify-portrait"
                  width="512"
                  height="512"
                  loading="lazy"
                  decoding="async"
                />
                <span className="min-w-0 text-left">
                  <span className="flex flex-wrap items-baseline gap-2">
                    <strong className="text-base text-emerald-100">{ghost.name}</strong>
                    <span className="text-[10px] uppercase tracking-widest text-emerald-500">
                      {ghost.signature}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs leading-snug text-emerald-400">
                    {ghost.description}
                  </span>
                  <span className="mt-1 block text-[11px] text-amber-300/90">
                    Faiblesse · {ghost.weakness}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-xs leading-relaxed text-emerald-500">
            Une erreur coûte de la santé mentale et déplace l'entité. Au-delà des chances
            restantes, la chasse s'arrête.
          </p>
          <button
            type="button"
            onClick={() => selected && onGuess(selected)}
            disabled={!selected || !enough}
            data-testid="confirm-guess"
            className="btn-danger disabled:cursor-not-allowed disabled:opacity-40"
          >
            CONFIRMER L'IDENTIFICATION
          </button>
        </div>
      </div>
    </div>
  );
}
