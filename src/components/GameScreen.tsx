import { useState } from "react";
import { BASELINE_TEMP, ROOMS, formatTime } from "../game/data";
import type { GameActions, GameView } from "../game/types";
import { useMediaQuery } from "../utils/useMediaQuery";
import ActivityLog from "./ActivityLog";
import EMFMeter from "./EMFMeter";
import FlashlightFog from "./FlashlightFog";
import GhostApparition from "./GhostApparition";
import Radar from "./Radar";
import RoomCamera from "./RoomCamera";
import RoomMap from "./RoomMap";
import SpiritBox from "./SpiritBox";
import StaticOverlay from "./StaticOverlay";
import ThermoMeter from "./ThermoMeter";
import Waveform from "./Waveform";

type Props = {
  view: GameView;
  actions: GameActions;
};

type MobileTab = "instruments" | "plan" | "journal";

export default function GameScreen({ view, actions }: Props) {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [tab, setTab] = useState<MobileTab>("plan");
  const room = ROOMS.find((item) => item.id === view.currentRoom) ?? ROOMS[0];
  const cameraIndex = Math.max(0, ROOMS.findIndex((item) => item.id === view.currentRoom));
  const signal = Math.round(view.proximity * 100);
  const scanBusy = view.scanCooldown > 0;
  const scanDisabled = scanBusy || view.paused;
  const ghostOpacity =
    view.spike ? 0.72 : view.proximity > 0.6 ? Math.min(0.72, (view.proximity - 0.6) * 1.9) : 0;
  const staticIntensity = 0.04 + view.proximity * 0.32 + (view.spike ? 0.28 : 0);
  const currentObjective =
    view.objectives.find((objective) => !objective.done) ??
    view.objectives[view.objectives.length - 1];

  const scanButton = (
    <button
      type="button"
      onClick={actions.onScan}
      disabled={scanDisabled}
      data-testid="scan"
      className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
    >
      {scanBusy ? `⌖ RECHARGE ${view.scanCooldown.toFixed(1)} s` : "⌖ ANALYSER LA PIÈCE"}
    </button>
  );

  const identifyButton = (
    <button
      type="button"
      onClick={actions.onIdentify}
      data-testid="identify-open"
      className="btn-danger w-full"
    >
      ⚠ IDENTIFIER L'ENTITÉ
    </button>
  );

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden bg-black ${
        view.spike ? "shake" : ""
      } ${view.nearGhost ? "danger-pulse" : ""}`}
      data-testid="game"
    >
      <FlashlightFog danger={view.nearGhost} intensity={staticIntensity} />
      <GhostApparition opacity={ghostOpacity} portrait={view.ghost.portrait} />
      <StaticOverlay intensity={staticIntensity} />
      <div className="crt-scanlines crt-vignette pointer-events-none absolute inset-0 z-40" />
      <div className="pointer-events-none absolute inset-x-0 z-30 h-12 bg-gradient-to-b from-transparent via-emerald-400/10 to-transparent scan-line" />
      {view.scanFlash && (
        <div className="pointer-events-none absolute inset-0 z-50 bg-emerald-300/10" aria-hidden="true" />
      )}

      <div className="relative z-10 flex h-full min-h-0 flex-col gap-2 p-2 sm:p-3">
        <header className="game-header">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <span className="shrink-0 text-base tracking-widest text-emerald-200 glow-green flicker sm:text-xl">
              SPECTRO-7
            </span>
            <span className="hidden text-[11px] text-emerald-600 lg:inline">
              v4.0 · MANOIR SAINT-CROIX
            </span>
            <span className="hidden items-center gap-1 text-[11px] text-emerald-500 sm:flex">
              <span className="text-emerald-700">PIÈCE</span>
              <span className={view.nearGhost ? "text-red-300 glow-red" : "text-emerald-200"}>
                {room.name}
              </span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <span className="hidden text-xs tabular-nums text-emerald-400 sm:inline">
              ⏱ {formatTime(view.elapsed)}
            </span>
            <span className="text-[11px] text-emerald-500 sm:text-xs">
              SANTÉ{" "}
              <span
                className={
                  view.sanity > 60
                    ? "text-emerald-200"
                    : view.sanity > 30
                      ? "text-yellow-200"
                      : "text-red-300 glow-red blink"
                }
              >
                {Math.max(0, view.sanity).toFixed(0)}%
              </span>
            </span>
            <button
              type="button"
              onClick={actions.onPause}
              className="icon-button"
              aria-label="Mettre la chasse en pause"
              data-testid="pause-button"
            >
              ⏸
            </button>
            <button
              type="button"
              onClick={actions.onToggleMute}
              className="icon-button"
              aria-label={view.muted ? "Activer le son" : "Couper le son"}
              aria-pressed={view.muted}
            >
              {view.muted ? "🔇" : "🔊"}
            </button>
          </div>
        </header>

        <div className="sanity-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(view.sanity)} aria-label="Santé mentale">
          <div
            className={`sanity-fill ${
              view.sanity > 60 ? "is-good" : view.sanity > 30 ? "is-warn" : "is-danger"
            }`}
            style={{ width: `${Math.max(0, Math.min(100, view.sanity))}%` }}
          />
        </div>

        <div className="mission-bar">
          <span className="mission-label">OBJECTIF</span>
          <div className="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
            {view.objectives.map((objective) => (
              <span
                key={objective.id}
                className={`mission-objective ${objective.done ? "is-done" : ""}`}
                title={objective.hint}
              >
                <span aria-hidden="true">{objective.done ? "✓" : "○"}</span> {objective.label}
              </span>
            ))}
          </div>
          <span className="min-w-0 flex-1 truncate text-xs text-emerald-200 sm:hidden">
            {currentObjective?.label}
          </span>
          <span className="shrink-0 text-[11px] text-emerald-500" data-testid="proof-count">
            Preuves {Math.min(view.ghostScans, 3)}/3
          </span>
        </div>

        {isMobile ? (
          <div className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="tab-bar" role="tablist" aria-label="Panneaux du traqueur">
              {(
                [
                  ["plan", "PLAN"],
                  ["instruments", "INSTRUMENTS"],
                  ["journal", "JOURNAL"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`tab-button ${tab === id ? "is-active" : ""}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
              {tab === "plan" && (
                <div className="flex flex-col gap-2">
                  <RoomCamera
                    room={room}
                    ghost={view.ghost}
                    ghostNearby={view.nearGhost}
                    signal={signal}
                    index={cameraIndex}
                  />
                  <RoomMap
                    currentRoom={view.currentRoom}
                    emfPerRoom={view.emfPerRoom}
                    onSelect={actions.onSelectRoom}
                    disabled={view.paused}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {scanButton}
                    {identifyButton}
                  </div>
                  {view.hint && (
                    <p className="rounded-sm border border-emerald-900/60 bg-black/50 px-3 py-2 text-[11px] leading-relaxed text-emerald-400">
                      <span className="text-emerald-200">INDICE · </span>
                      {view.hint}
                    </p>
                  )}
                </div>
              )}

              {tab === "instruments" && (
                <div className="grid gap-2">
                  <EMFMeter value={view.emf} spike={view.spike} />
                  <ThermoMeter value={view.temp} baseline={BASELINE_TEMP} />
                  <Radar proximity={view.proximity} active />
                  <Waveform activity={view.nearGhost ? 0.5 : view.proximity * 0.3 + 0.12} spike={view.spike} />
                  <SpiritBox
                    active={view.spiritOn}
                    ghostNearby={view.nearGhost}
                    onPhrase={actions.onSpiritPhrase}
                  />
                  <button
                    type="button"
                    onClick={actions.onToggleSpirit}
                    className={`btn-ghost ${view.spiritOn ? "is-active" : ""}`}
                    aria-pressed={view.spiritOn}
                    data-testid="spirit-toggle"
                  >
                    {view.spiritOn ? "[ ÉTEINDRE LA SPIRIT-BOX ]" : "[ ALLUMER LA SPIRIT-BOX ]"}
                  </button>
                </div>
              )}

              {tab === "journal" && (
                <ActivityLog entries={view.logs} />
              )}
            </div>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
            <div className="col-span-3 flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
              <EMFMeter value={view.emf} spike={view.spike} />
              <ThermoMeter value={view.temp} baseline={BASELINE_TEMP} />
              <Waveform activity={view.nearGhost ? 0.5 : view.proximity * 0.3 + 0.12} spike={view.spike} />
            </div>

            <div className="col-span-5 flex min-h-0 flex-col gap-2 overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-2">
                <Radar proximity={view.proximity} active />
                <div className="flex flex-col gap-2">
                  {scanButton}
                  {identifyButton}
                  <div className="rounded-sm border border-emerald-900/60 bg-black/50 px-2 py-1 text-[11px] text-emerald-500">
                    Relevés sur l'entité : <span className="text-emerald-200">{view.ghostScans}</span>
                    <br />
                    Erreurs restantes :{" "}
                    <span className="text-amber-200">
                      {Math.max(0, view.difficulty.maxMistakes - view.mistakes)}
                    </span>
                  </div>
                </div>
              </div>
              <RoomCamera
                room={room}
                ghost={view.ghost}
                ghostNearby={view.nearGhost}
                signal={signal}
                index={cameraIndex}
              />
              <RoomMap
                currentRoom={view.currentRoom}
                emfPerRoom={view.emfPerRoom}
                onSelect={actions.onSelectRoom}
                disabled={view.paused}
              />
              {view.hint && (
                <p className="rounded-sm border border-emerald-900/60 bg-black/50 px-3 py-2 text-[11px] leading-relaxed text-emerald-400">
                  <span className="text-emerald-200">INDICE · </span>
                  {view.hint}
                </p>
              )}
            </div>

            <div className="col-span-4 flex min-h-0 flex-col gap-3">
              <SpiritBox
                active={view.spiritOn}
                ghostNearby={view.nearGhost}
                onPhrase={actions.onSpiritPhrase}
              />
              <button
                type="button"
                onClick={actions.onToggleSpirit}
                className={`btn-ghost ${view.spiritOn ? "is-active" : ""}`}
                aria-pressed={view.spiritOn}
                data-testid="spirit-toggle"
              >
                {view.spiritOn ? "[ ÉTEINDRE LA SPIRIT-BOX ]" : "[ ALLUMER LA SPIRIT-BOX ]"}
              </button>
              <div className="min-h-0 flex-1">
                <ActivityLog entries={view.logs} />
              </div>
            </div>
          </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-emerald-950 bg-black/70 px-2 py-1 text-[11px] text-emerald-600">
          <span>
            DÉPLACEMENT · <span className="text-emerald-300">{room.name}</span> · SIGNAUX{" "}
            <span className="text-emerald-300">{signal}%</span>
          </span>
          <span className={view.nearGhost ? "text-red-300 glow-red blink" : "text-emerald-500"}>
            {view.nearGhost ? "● PRÉSENCE DANS LA PIÈCE" : "○ aucun contact direct"}
          </span>
        </footer>
      </div>
    </div>
  );
}
