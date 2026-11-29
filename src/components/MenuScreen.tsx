import { DIFFICULTIES, GHOSTS, formatTime } from "../game/data";
import type { Difficulty, DifficultyId, Stats } from "../game/types";

type Props = {
  difficulty: Difficulty;
  onSelectDifficulty: (id: DifficultyId) => void;
  onStart: () => void;
  onHowTo: () => void;
  onBestiary: () => void;
  stats: Stats;
  muted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolume: (value: number) => void;
};

export default function MenuScreen({
  difficulty,
  onSelectDifficulty,
  onStart,
  onHowTo,
  onBestiary,
  stats,
  muted,
  volume,
  onToggleMute,
  onVolume,
}: Props) {
  const discovered = stats.discovered.length;

  return (
    <main className="menu-screen">
      <img
        src="./assets/img/menu-manoir.webp"
        alt=""
        className="menu-background"
        width="768"
        height="432"
        decoding="async"
      />
      <div className="menu-shade" aria-hidden="true" />
      <div className="crt-scanlines absolute inset-0" aria-hidden="true" />
      <div className="crt-vignette absolute inset-0" aria-hidden="true" />

      <div className="menu-content">
        <header className="menu-top">
          <a href="https://games.hylst.fr/" className="menu-link">
            ← HYLST.GAMES
          </a>
          <div className="flex items-center gap-2">
            <label className="menu-volume">
              <span className="sr-only">Volume</span>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(volume * 100)}
                onChange={(event) => onVolume(Number(event.target.value) / 100)}
                aria-label="Volume du jeu"
              />
            </label>
            <button
              type="button"
              onClick={onToggleMute}
              className="menu-sound"
              aria-pressed={muted}
              aria-label={muted ? "Activer le son" : "Couper le son"}
            >
              {muted ? "🔇 MUET" : "🔊 SON"}
            </button>
          </div>
        </header>

        <section className="menu-hero">
          <p className="menu-kicker">DOSSIER 07 · MANOIR SAINT-CROIX · 03H17</p>
          <h1 className="menu-title glitch" data-text="SPECTRO-7">
            SPECTRO-7
          </h1>
          <p className="menu-subtitle">Traqueur paranormal portable</p>
          <p className="menu-case">
            Trois disparitions. Une entité. Une nuit pour la nommer.
            <br />
            Explorez, mesurez, écoutez. Le manoir n'aime pas les curieux.
          </p>
        </section>

        <section className="menu-panel" aria-labelledby="difficulty-title">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id="difficulty-title" className="panel-title">
              CHOISIR LA DIFFICULTÉ
            </h2>
            <span className="text-[11px] text-emerald-500">La chasse reste en pause tant que vous ne bougez pas.</span>
          </div>

          <div className="menu-difficulties" role="radiogroup" aria-label="Difficulté">
            {DIFFICULTIES.map((item) => {
              const selected = item.id === difficulty.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSelectDifficulty(item.id)}
                  data-testid={`difficulty-${item.id}`}
                  className={`difficulty-card ${selected ? "is-selected" : ""}`}
                  style={{ ["--difficulty" as string]: item.color }}
                >
                  <span className="difficulty-name">{item.name}</span>
                  <span className="difficulty-tagline">{item.tagline}</span>
                  <span className="difficulty-desc">{item.description}</span>
                  <span className="difficulty-meta">
                    {item.maxMistakes} erreur{item.maxMistakes > 1 ? "s" : ""} tolérée
                    {item.maxMistakes > 1 ? "s" : ""} · entité toutes les {item.ghostMoveInterval}s
                  </span>
                </button>
              );
            })}
          </div>

          <button type="button" onClick={onStart} className="btn-primary menu-start" data-testid="start">
            ▶ COMMENCER LA CHASSE
          </button>

          <div className="menu-secondary">
            <button type="button" onClick={onHowTo} className="btn-ghost" data-testid="how-to">
              COMMENT JOUER
            </button>
            <button type="button" onClick={onBestiary} className="btn-ghost" data-testid="bestiary">
              DOSSIER DES ENTITÉS
            </button>
          </div>
        </section>

        <section className="menu-stats" aria-label="Votre dossier">
          <div>
            <span className="menu-stat-value">{formatTime(stats.bestTime ?? 0)}</span>
            <span className="menu-stat-label">Meilleur temps</span>
          </div>
          <div>
            <span className="menu-stat-value">
              {discovered}/{GHOSTS.length}
            </span>
            <span className="menu-stat-label">Entités identifiées</span>
          </div>
          <div>
            <span className="menu-stat-value">{stats.wins}</span>
            <span className="menu-stat-label">Chasses réussies</span>
          </div>
          <div>
            <span className="menu-stat-value">{stats.lastRank ?? "—"}</span>
            <span className="menu-stat-label">Dernier rang</span>
          </div>
        </section>

        <p className="menu-warning">
          Ambiance sonore, images de fantômes et flashs lumineux. Déconseillé aux jeunes enfants.
          <br />
          Jeu solo, sans compte, sans publicité. Les scores restent dans votre navigateur.
        </p>
      </div>
    </main>
  );
}
