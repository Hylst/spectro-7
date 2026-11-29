import { GHOSTS } from "../game/data";
import type { Stats } from "../game/types";

type Props = {
  stats: Stats;
  onClose: () => void;
};

export default function Bestiary({ stats, onClose }: Props) {
  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bestiary-title"
      data-testid="bestiary"
    >
      <div className="overlay-card max-w-4xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] tracking-[0.25em] text-emerald-500">DOSSIER DU MANOIR</p>
            <h2 id="bestiary-title" className="text-2xl tracking-widest text-emerald-200 glow-green">
              ENTITÉS CONNUES
            </h2>
          </div>
          <button type="button" onClick={onClose} className="btn-ghost px-3 py-2">
            FERMER
          </button>
        </div>

        <p className="mb-4 text-sm text-emerald-400">
          Chaque entité laisse une signature mesurable. Les fiches déjà rencontrées sont marquées
          d'un sceau. Les autres restent à découvrir.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {GHOSTS.map((ghost) => {
            const found = stats.discovered.includes(ghost.id);
            return (
              <article
                key={ghost.id}
                className={`bestiary-card ${found ? "is-found" : "is-locked"}`}
                style={{ ["--ghost-color" as string]: ghost.color }}
              >
                <img
                  src={ghost.portrait}
                  alt=""
                  className="bestiary-portrait"
                  width="512"
                  height="512"
                  loading="lazy"
                  decoding="async"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg text-emerald-100">{ghost.name}</h3>
                    <span className={`bestiary-seal ${found ? "is-found" : ""}`}>
                      {found ? "IDENTIFIÉE" : "NON RENCONTRÉE"}
                    </span>
                  </div>
                  <p className="text-[11px] uppercase tracking-widest text-emerald-500">
                    {ghost.signature}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-300">{ghost.description}</p>
                  <p className="mt-1 text-xs text-amber-300/90">
                    <span className="text-emerald-500">Faiblesse · </span>
                    {ghost.weakness}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-emerald-600">
          Une entité identifiée rejoint le dossier. Le dossier est conservé dans ce navigateur.
        </p>
      </div>
    </div>
  );
}
