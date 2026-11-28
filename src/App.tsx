import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import EMFMeter from "./components/EMFMeter";
import ThermoMeter from "./components/ThermoMeter";
import RoomMap from "./components/RoomMap";
import ActivityLog from "./components/ActivityLog";
import SpiritBox from "./components/SpiritBox";
import Waveform from "./components/Waveform";
import StaticOverlay from "./components/StaticOverlay";
import IdentifyPanel from "./components/IdentifyPanel";
import FlashlightFog from "./components/FlashlightFog";
import GhostApparition from "./components/GhostApparition";
import Radar from "./components/Radar";
import { AMBIENT_EVENTS, GHOSTS, ROOMS } from "./game/data";
import type { GameState, LogEntry } from "./game/types";
import { audio } from "./audio/AudioEngine";

const BASELINE_TEMP = 14.5;
const MAX_DIST = Math.hypot(2, 3); // grid diagonal

function pad(n: number) {
  return n.toString().padStart(2, "0");
}
function nowTime() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function roomById(id: string) {
  return ROOMS.find((r) => r.id === id)!;
}
function proximity(a: string, b: string) {
  const ra = roomById(a);
  const rb = roomById(b);
  return Math.max(0, 1 - Math.hypot(ra.x - rb.x, ra.y - rb.y) / MAX_DIST);
}

function Flame() {
  return (
    <span className="relative inline-block h-4 w-3 align-middle">
      <span className="flame absolute inset-0 origin-bottom bg-gradient-to-t from-orange-600 via-yellow-300 to-yellow-100"
        style={{ clipPath: "ellipse(45% 60% at 50% 60%)", borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%" }} />
    </span>
  );
}

export default function App() {
  const [state, setState] = useState<GameState>("menu");
  const [currentRoom, setCurrentRoom] = useState(ROOMS[0].id);
  const [ghostRoom, setGhostRoom] = useState(ROOMS[0].id);
  const [ghostType, setGhostType] = useState(GHOSTS[0]);
  const [emf, setEmf] = useState(0.4);
  const [temp, setTemp] = useState(BASELINE_TEMP);
  const [spike, setSpike] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [spiritOn, setSpiritOn] = useState(false);
  const [staticIntensity, setStaticIntensity] = useState(0.05);
  const [shake, setShake] = useState(false);
  const [emfPerRoom, setEmfPerRoom] = useState<Record<string, number>>({});
  const [evidence, setEvidence] = useState({ emfMax: 0, tempMin: 99, tempMax: -99, spiritResponses: 0 });
  const [sanity, setSanity] = useState(100);
  const [guessResult, setGuessResult] = useState<{ ok: boolean; ghost: string } | null>(null);
  const [tick, setTick] = useState(0);
  const [muted, setMuted] = useState(false);
  const [scanFlash, setScanFlash] = useState(false);
  const logId = useRef(0);
  const curEmf = useRef(0);
  const curTemp = useRef(BASELINE_TEMP);
  curEmf.current = emf;
  curTemp.current = temp;

  const addLog = useCallback((text: string, level: LogEntry["level"] = "info") => {
    setLogs((prev) => [...prev, { id: logId.current++, time: nowTime(), text, level }].slice(-90));
  }, []);

  const startGame = useCallback(() => {
    audio.init();
    audio.setCalm();
    audio.playUiClick();
    const ghost = GHOSTS[Math.floor(Math.random() * GHOSTS.length)];
    const room = ROOMS[Math.floor(Math.random() * ROOMS.length)].id;
    setGhostType(ghost);
    setGhostRoom(room);
    setCurrentRoom(ROOMS[0].id);
    setEmf(0.4);
    setTemp(BASELINE_TEMP);
    setLogs([]);
    setEvidence({ emfMax: 0, tempMin: 99, tempMax: -99, spiritResponses: 0 });
    setSanity(100);
    setEmfPerRoom({});
    setGuessResult(null);
    setSpiritOn(false);
    setState("hunting");
    setTimeout(() => {
      addLog("SPECTRO-7 initialisé. Bonne chasse, agent.", "info");
      addLog("Cible : entité non identifiée dans le manoir Saint-Croix.", "warn");
    }, 120);
  }, [addLog]);

  const toggleMute = () => {
    audio.init();
    const m = audio.toggleMute();
    setMuted(m);
  };

  // Main simulation loop
  useEffect(() => {
    if (state !== "hunting") return;
    const id = setInterval(() => setTick((t) => t + 1), 200);
    return () => clearInterval(id);
  }, [state]);

  // Update readings based on tick
  useEffect(() => {
    if (state !== "hunting") return;
    const prox = proximity(currentRoom, ghostRoom);
    const nearGhost = prox >= 0.99;
    const [emfMin, emfMax] = ghostType.emfRange;
    const [tMin, tMax] = ghostType.tempRange;

    let targetEmf = 0.2 + Math.random() * 0.6 + prox * 0.4;
    if (nearGhost) targetEmf = emfMin + Math.random() * (emfMax - emfMin);

    const isSpike = nearGhost && Math.random() < 0.09;
    if (isSpike) {
      targetEmf = Math.min(5, emfMax + Math.random() * 1.3);
      setSpike(true);
      setShake(true);
      audio.playSpike();
      setStaticIntensity((s) => Math.min(1, s + 0.5));
      setTimeout(() => setSpike(false), 400);
      setTimeout(() => setShake(false), 400);
      if (Math.random() < 0.45) {
        audio.playWhisper(0.6);
        addLog(AMBIENT_EVENTS[Math.floor(Math.random() * AMBIENT_EVENTS.length)], "ghost");
      }
    }
    setEmf((cur) => cur + (targetEmf - cur) * 0.35 + (Math.random() - 0.5) * 0.15);

    let targetTemp = BASELINE_TEMP + (Math.random() - 0.5) * 1.2;
    if (nearGhost) targetTemp = tMin + Math.random() * (tMax - tMin);
    setTemp((cur) => cur + (targetTemp - cur) * 0.15 + (Math.random() - 0.5) * 0.3);

    setStaticIntensity((s) => {
      const target = 0.04 + prox * 0.35;
      return s + (target - s) * 0.12;
    });

    if (nearGhost) setSanity((s) => Math.max(0, s - 0.16));
    else setSanity((s) => Math.min(100, s + 0.05));

    setEvidence((e) => ({
      emfMax: Math.max(e.emfMax, curEmf.current),
      tempMin: Math.min(e.tempMin, curTemp.current),
      tempMax: Math.max(e.tempMax, curTemp.current),
      spiritResponses: e.spiritResponses + (spiritOn && nearGhost && Math.random() < 0.05 ? 1 : 0),
    }));

    setEmfPerRoom((m) => ({ ...m, [currentRoom]: Math.max(m[currentRoom] || 0, curEmf.current) }));

    // Tension drives the whole audio atmosphere
    const tension = Math.min(1, 0.12 + prox * 0.7 + (1 - sanity / 100) * 0.2);
    audio.setTension(tension, curEmf.current);

    if (!isSpike && Math.random() < 0.018) {
      addLog(AMBIENT_EVENTS[Math.floor(Math.random() * AMBIENT_EVENTS.length)], nearGhost ? "danger" : "warn");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  // Lose on sanity depletion
  useEffect(() => {
    if (sanity <= 0 && state === "hunting") {
      audio.playLose();
      setState("lose");
      addLog("Santé mentale épuisée. Vous fuyez le manoir...", "ghost");
    }
  }, [sanity, state, addLog]);

  const onSelectRoom = (id: string) => {
    if (state !== "hunting" || id === currentRoom) return;
    audio.playFootstep();
    setCurrentRoom(id);
    addLog(`Déplacement vers ${roomById(id).name}...`, "info");
    setStaticIntensity(0.45);
    setShake(true);
    setTimeout(() => setShake(false), 300);
  };

  // Active scan: take a focused reading in the current room
  const onScan = () => {
    audio.playUiClick();
    setScanFlash(true);
    setTimeout(() => setScanFlash(false), 500);
    const v = curEmf.current;
    setEmfPerRoom((m) => ({ ...m, [currentRoom]: Math.max(m[currentRoom] || 0, v) }));
    addLog(`Relevé ciblé @ ${roomById(currentRoom).name} → EMF ${v.toFixed(2)} mG · ${curTemp.current.toFixed(1)}°C`, "warn");
  };

  const ghostHintRevealed = useMemo(
    () => evidence.emfMax >= 4 || evidence.spiritResponses >= 3,
    [evidence]
  );

  const onGuess = (id: string) => {
    audio.playUiClick();
    if (id === ghostType.id) {
      addLog(`IDENTIFICATION CORRECTE : ${ghostType.name}. Esprit scellé.`, "info");
      audio.playWin();
      setState("win");
    } else {
      const wrong = GHOSTS.find((g) => g.id === id)!;
      addLog(`Erreur : ce n'était pas un ${wrong.name}.`, "ghost");
      audio.playLose();
      setGuessResult({ ok: false, ghost: ghostType.name });
      setState("lose");
    }
  };

  const prox = proximity(currentRoom, ghostRoom);
  const ghostOpacity = spike ? 0.85 : prox > 0.6 ? (prox - 0.6) * 2 * 0.8 : 0;
  const currentRoomName = roomById(currentRoom).name;

  // ===== MENU =====
  if (state === "menu") {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black">
        <div className="crt-scanlines crt-vignette absolute inset-0" />
        <FlashlightFog danger={false} intensity={0.1} />
        <StaticOverlay intensity={0.12} />
        <div className="absolute right-4 top-4 z-30">
          <button onClick={toggleMute} aria-label={muted ? "Activer le son" : "Couper le son"} className="border border-emerald-800 bg-black/60 px-3 py-1 text-xs text-emerald-400 hover:bg-emerald-900/40">
            {muted ? "🔇 MUET" : "🔊 SON"}
          </button>
        </div>
        <div className="relative z-10 max-w-2xl min-h-[420px] px-6 text-center">
          <div className="pointer-events-none absolute -top-28 left-1/2 z-0 hidden -translate-x-1/2 scale-[0.6] opacity-50 sm:block">
            <GhostApparition opacity={0.5} />
          </div>
          <div
            className="glitch relative mb-4 text-6xl tracking-widest text-emerald-300 glow-green md:text-7xl"
            data-text="SPECTRO-7"
          >
            SPECTRO-7
          </div>
          <p className="mb-2 text-xl text-emerald-400 flicker">── Traqueur Paranormal Portable ──</p>
          <p className="mb-8 text-sm leading-relaxed text-emerald-600">
            Manoir Saint-Croix · 03h17 · Une entité hante les lieux.<br />
            Localisez-la, observez ses manifestations, puis identifiez l'esprit.<br />
            Restez prudent : votre santé mentale s'érode en sa présence.
          </p>

          <div className="mb-8 grid grid-cols-2 gap-3 text-left text-xs text-emerald-500 md:grid-cols-4">
            {[["EMF-K2", "Champs électromagnétiques"], ["THERMO-X", "Anomalies thermiques"], ["SPIRIT-BOX", "Voix de l'au-delà"], ["RADAR", "Proximité de l'entité"]].map(([k, v]) => (
              <div key={k} className="rounded-sm border border-emerald-900 bg-emerald-950/30 p-2">
                <div className="text-emerald-300">{k}</div>
                <div className="text-emerald-700">{v}</div>
              </div>
            ))}
          </div>

          <button
            onClick={startGame}
            className="rounded-sm border-2 border-emerald-400 bg-emerald-500/10 px-8 py-3 text-2xl tracking-widest text-emerald-300 glow-green transition-all hover:bg-emerald-500/30 hover:shadow-[0_0_30px_#22c55e]"
          >
            ▶ COMMENCER LA CHASSE
          </button>
          <p className="mt-6 text-xs text-emerald-800 blink">⚠ N'utilisez pas cet appareil seul. Conservez sel et bougies à portée.</p>
        </div>
      </div>
    );
  }

  // ===== WIN / LOSE =====
  if (state === "win" || state === "lose") {
    const isWin = state === "win";
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black">
        <div className="crt-scanlines crt-vignette absolute inset-0" />
        <FlashlightFog danger={!isWin} intensity={isWin ? 0.05 : 0.35} />
        <StaticOverlay intensity={isWin ? 0.05 : 0.4} />
        {isWin && <div className="pointer-events-none absolute inset-0 z-10 hue-shift opacity-20" style={{ background: "radial-gradient(circle at center, #22c55e, transparent 70%)" }} />}
        <div className="relative z-10 max-w-xl px-6 text-center">
          <div
            className={`glitch relative mb-4 text-5xl tracking-widest ${isWin ? "text-emerald-300 glow-green" : "text-red-400 glow-red"}`}
            data-text={isWin ? "MISSION RÉUSSIE" : "MISSION ÉCHOUÉE"}
          >
            {isWin ? "MISSION RÉUSSIE" : "MISSION ÉCHOUÉE"}
          </div>
          <p className="mb-6 text-lg text-emerald-500">
            {isWin
              ? `L'entité « ${ghostType.name} » a été identifiée et scellée.`
              : guessResult
              ? `L'entité réelle était : ${guessResult.ghost}. Vous n'êtes jamais ressorti...`
              : `Le manoir vous a englouti. L'entité court toujours.`}
          </p>
          <div className="mb-6 rounded-sm border border-emerald-900 bg-emerald-950/30 p-4 text-left text-sm text-emerald-500">
            <div>EMF max relevé : <span className="text-yellow-400">{evidence.emfMax.toFixed(2)}</span></div>
            <div>Température min : <span className="text-cyan-300">{evidence.tempMin === 99 ? "—" : evidence.tempMin.toFixed(1) + "°C"}</span></div>
            <div>Température max : <span className="text-red-400">{evidence.tempMax === -99 ? "—" : evidence.tempMax.toFixed(1) + "°C"}</span></div>
            <div>Réponses spirites : <span className="text-amber-300">{evidence.spiritResponses}</span></div>
          </div>
          <button
            onClick={startGame}
            className="rounded-sm border-2 border-emerald-400 bg-emerald-500/10 px-6 py-2 text-lg tracking-widest text-emerald-300 hover:bg-emerald-500/30"
          >
            ↻ NOUVELLE CHASSE
          </button>
        </div>
      </div>
    );
  }

  // ===== HUNTING =====
  const nearGhost = prox >= 0.99;

  return (
    <div className={`relative h-full w-full overflow-hidden bg-black ${shake ? "shake" : ""} ${nearGhost ? "danger-pulse" : ""}`}>
      <div className="crt-scanlines crt-vignette absolute inset-0" />
      <FlashlightFog danger={nearGhost} intensity={staticIntensity} />
      <GhostApparition opacity={ghostOpacity} />
      <StaticOverlay intensity={staticIntensity} />

      {/* Scan line */}
      <div className="pointer-events-none absolute inset-x-0 z-30 h-12 bg-gradient-to-b from-transparent via-emerald-400/10 to-transparent scan-line" />
      {scanFlash && <div className="pointer-events-none absolute inset-0 z-40 bg-emerald-400/10" />}

      <div className="relative z-10 flex h-full flex-col p-3">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between rounded-sm border border-emerald-900/60 bg-black/70 px-3 py-1.5">
          <div className="flex items-center gap-3">
            <span className="text-xl tracking-widest text-emerald-300 glow-green flicker">SPECTRO-7</span>
            <Flame />
            <span className="hidden text-xs text-emerald-700 sm:inline">v3.14 · MANOIR SAINT-CROIX</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-emerald-500">
            <span className="hidden md:inline">
              PIÈCE : <span className={nearGhost ? "glow-red text-red-400" : "glow-green text-emerald-300"}>{currentRoomName}</span>
            </span>
            <span>
              SANTÉ :{" "}
              <span className={sanity > 60 ? "text-emerald-300" : sanity > 30 ? "text-yellow-400" : "glow-red text-red-400 blink"}>
                {sanity.toFixed(0)}%
              </span>
            </span>
            <button onClick={toggleMute} aria-label={muted ? "Activer le son" : "Couper le son"} className="border border-emerald-800 bg-black/40 px-2 py-0.5 text-emerald-400 hover:bg-emerald-900/40">
              {muted ? "🔇" : "🔊"}
            </button>
            <span className="hidden text-emerald-700 lg:inline">{nowTime()}</span>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
          {/* Left column */}
          <div className="col-span-12 flex flex-col gap-3 md:col-span-3">
            <EMFMeter value={Math.max(0, emf)} spike={spike} />
            <ThermoMeter value={temp} baseline={BASELINE_TEMP} />
          </div>

          {/* Center column */}
          <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Radar proximity={prox} active />
              <div className="flex flex-col gap-2">
                <button
                  onClick={onScan}
                  className="rounded-sm border-2 border-cyan-700 bg-cyan-950/40 py-2 text-sm tracking-widest text-cyan-300 transition-all hover:bg-cyan-900/50 hover:glow-cyan"
                >
                  ⌖ ANALYSER LA PIÈCE
                </button>
                <button
                  onClick={() => setState("identify")}
                  className="flex-1 rounded-sm border-2 border-red-700 bg-red-950/40 py-2 text-sm tracking-widest text-red-300 transition-all hover:bg-red-900/60 hover:glow-red"
                >
                  ⚠ IDENTIFIER L'ENTITÉ
                </button>
              </div>
            </div>
            <RoomMap
              currentRoom={currentRoom}
              ghostRoom={ghostRoom}
              ghostHintRevealed={ghostHintRevealed}
              emfPerRoom={emfPerRoom}
              onSelect={onSelectRoom}
            />
            <Waveform activity={nearGhost ? 0.5 : prox * 0.3 + 0.12} spike={spike} />
          </div>

          {/* Right column */}
          <div className="col-span-12 flex min-h-0 flex-col gap-3 md:col-span-4">
            <SpiritBox active={spiritOn} ghostNearby={nearGhost} />
            <button
              onClick={() => {
                audio.playUiClick();
                setSpiritOn((s) => !s);
                addLog(spiritOn ? "Spirit-box désactivée." : "Spirit-box activée. Balayage en cours...", "info");
              }}
              className={`rounded-sm border py-1 text-xs tracking-widest transition-all ${
                spiritOn ? "border-amber-500 bg-amber-900/30 text-amber-300" : "border-emerald-800 bg-emerald-950/30 text-emerald-500 hover:bg-emerald-900/30"
              }`}
            >
              {spiritOn ? "[ ÉTEINDRE SPIRIT-BOX ]" : "[ ALLUMER SPIRIT-BOX ]"}
            </button>
            <div className="min-h-0 flex-1">
              <ActivityLog entries={logs} />
            </div>
          </div>
        </div>

        {/* Footer hint */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-emerald-900/60 bg-black/70 px-3 py-1 text-xs text-emerald-700">
          <span>
            INDICES : EMF max <span className="text-yellow-400">{evidence.emfMax.toFixed(2)}</span> ·
            T° min <span className="text-cyan-300">{evidence.tempMin === 99 ? "—" : evidence.tempMin.toFixed(1) + "°"}</span> ·
            T° max <span className="text-red-400">{evidence.tempMax === -99 ? "—" : evidence.tempMax.toFixed(1) + "°"}</span> ·
            Spirit-box <span className="text-amber-300">{evidence.spiritResponses}</span>
          </span>
          <span className={nearGhost ? "glow-red text-red-400 blink" : "text-emerald-500"}>
            {nearGhost ? "● PRÉSENCE DÉTECTÉE" : `○ proximité ${(prox * 100).toFixed(0)}%`}
          </span>
        </div>
      </div>

      {state === "identify" && <IdentifyPanel evidence={evidence} onGuess={onGuess} onCancel={() => setState("hunting")} />}
    </div>
  );
}
