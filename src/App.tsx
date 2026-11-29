import { useCallback, useEffect, useRef, useState } from "react";
import Bestiary from "./components/Bestiary";
import EndScreen from "./components/EndScreen";
import GameScreen from "./components/GameScreen";
import IdentifyPanel from "./components/IdentifyPanel";
import MenuScreen from "./components/MenuScreen";
import PauseMenu from "./components/PauseMenu";
import TutorialOverlay from "./components/TutorialOverlay";
import {
  AMBIENT_EVENTS,
  BASELINE_TEMP,
  DIFFICULTIES,
  GHOSTS,
  MAX_DIST,
  ROOMS,
  computeRank,
} from "./game/data";
import {
  hasSeenTutorial,
  loadSettings,
  loadStats,
  markTutorialSeen,
  saveSettings,
  saveStats,
} from "./game/storage";
import type {
  Difficulty,
  DifficultyId,
  Evidence,
  GameState,
  GameView,
  GhostId,
  GhostType,
  LogEntry,
  Objective,
  Settings,
  Stats,
} from "./game/types";
import { audio } from "./audio/AudioEngine";

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

function nowTime() {
  const date = new Date();
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function roomById(id: string) {
  return ROOMS.find((room) => room.id === id) ?? ROOMS[0];
}

function proximity(a: string, b: string) {
  const roomA = roomById(a);
  const roomB = roomById(b);
  return Math.max(0, 1 - Math.hypot(roomA.x - roomB.x, roomA.y - roomB.y) / MAX_DIST);
}

const EMPTY_EVIDENCE: Evidence = { emfReadings: [], tempReadings: [], spiritResponses: 0 };

export default function App() {
  const [screen, setScreen] = useState<GameState>("menu");
  const [difficulty, setDifficulty] = useState<Difficulty>(DIFFICULTIES[1]);
  const [ghost, setGhost] = useState<GhostType>(GHOSTS[0]);
  const [currentRoom, setCurrentRoom] = useState(ROOMS[0].id);
  const [ghostRoom, setGhostRoom] = useState(ROOMS[0].id);
  const [emf, setEmf] = useState(0.4);
  const [temp, setTemp] = useState(BASELINE_TEMP);
  const [spike, setSpike] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [spiritOn, setSpiritOn] = useState(false);
  const [sanity, setSanity] = useState(100);
  const [elapsed, setElapsed] = useState(0);
  const [evidence, setEvidence] = useState<Evidence>(EMPTY_EVIDENCE);
  const [ghostScans, setGhostScans] = useState(0);
  const [scans, setScans] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [emfPerRoom, setEmfPerRoom] = useState<Record<string, number>>({});
  const [scanCooldown, setScanCooldown] = useState(0);
  const [scanFlash, setScanFlash] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialFirstRun, setTutorialFirstRun] = useState(false);
  const [bestiaryOpen, setBestiaryOpen] = useState(false);
  const [newDiscovery, setNewDiscovery] = useState(false);
  const [loseReason, setLoseReason] = useState("");
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [tick, setTick] = useState(0);

  const logId = useRef(0);
  const curEmf = useRef(0.4);
  const curTemp = useRef(BASELINE_TEMP);
  const elapsedRef = useRef(0);
  const nextMoveAt = useRef(0);
  const lastPhraseAt = useRef(-99);
  const simTick = useRef(-1);
  const resolved = useRef(false);

  curEmf.current = emf;
  curTemp.current = temp;

  useEffect(() => {
    audio.setVolume(settings.volume);
    audio.setMuted(settings.muted);
  }, [settings.volume, settings.muted]);

  const addLog = useCallback((text: string, level: LogEntry["level"] = "info") => {
    setLogs((previous) =>
      [...previous, { id: logId.current++, time: nowTime(), text, level }].slice(-100),
    );
  }, []);

  const beginHunt = useCallback(() => {
    markTutorialSeen();
    setTutorialOpen(false);
    setTutorialFirstRun(false);
    setScreen("hunting");
    audio.setScene("hunt");
    audio.setCalm();
    addLog("SPECTRO-7 initialisé. Bonne chasse, agent.", "success");
    addLog("Cible : entité non identifiée dans le manoir Saint-Croix.", "warn");
  }, [addLog]);

  const startGame = useCallback(
    (nextDifficulty: Difficulty = difficulty) => {
      const seen = hasSeenTutorial();
      const nextGhost = GHOSTS[Math.floor(Math.random() * GHOSTS.length)];
      const nextRoom = ROOMS[Math.floor(Math.random() * ROOMS.length)];

      audio.init();
      audio.playUiClick();
      audio.setSpiritBox(false);

      setDifficulty(nextDifficulty);
      setGhost(nextGhost);
      setGhostRoom(nextRoom.id);
      setCurrentRoom(ROOMS[0].id);
      setEmf(0.4);
      setTemp(BASELINE_TEMP);
      setSpike(false);
      setLogs([]);
      logId.current = 0;
      setSpiritOn(false);
      setSanity(100);
      setElapsed(0);
      elapsedRef.current = 0;
      setEvidence({ ...EMPTY_EVIDENCE });
      setGhostScans(0);
      setScans(0);
      setMistakes(0);
      setEmfPerRoom({});
      setScanCooldown(0);
      setScanFlash(false);
      setPaused(false);
      setNewDiscovery(false);
      setLoseReason("");
      setBestiaryOpen(false);
      setTutorialOpen(false);
      setTutorialFirstRun(!seen);
      setScreen(seen ? "hunting" : "briefing");
      nextMoveAt.current = nextDifficulty.ghostMoveInterval;
      lastPhraseAt.current = -99;
      simTick.current = -1;
      resolved.current = false;

      if (seen) {
        audio.setScene("hunt");
        audio.setCalm();
        addLog("SPECTRO-7 initialisé. Bonne chasse, agent.", "success");
        addLog("Cible : entité non identifiée dans le manoir Saint-Croix.", "warn");
      } else {
        audio.setScene("identify");
      }
    },
    [difficulty, addLog],
  );

  useEffect(() => {
    if (screen !== "hunting" || paused) return;
    const id = window.setInterval(() => setTick((value) => value + 1), 250);
    return () => window.clearInterval(id);
  }, [screen, paused]);

  const moveGhost = useCallback(
    (reason: "timer" | "wrong" = "timer") => {
      setGhostRoom((current) => {
        const candidates = ROOMS.filter((room) => room.id !== current);
        return candidates[Math.floor(Math.random() * candidates.length)].id;
      });
      if (reason === "timer") addLog("L'entité se déplace. Le radar s'affole.", "danger");
      audio.playGhostMove();
    },
    [addLog],
  );

  // Simulation loop: one pass per 250 ms tick.
  useEffect(() => {
    if (screen !== "hunting" || paused) return;
    if (simTick.current === tick) return;
    simTick.current = tick;

    const nextElapsed = elapsedRef.current + 0.25;
    elapsedRef.current = nextElapsed;
    setElapsed(nextElapsed);

    const prox = proximity(currentRoom, ghostRoom);
    const near = prox >= 0.99;
    const [emfMin, emfMax] = ghost.emfRange;
    const [tempMin, tempMax] = ghost.tempRange;

    let targetEmf = 0.2 + Math.random() * 0.6 + prox * 0.4;
    if (near) targetEmf = emfMin + Math.random() * (emfMax - emfMin);

    const isSpike = near && Math.random() < 0.08;
    if (isSpike) {
      targetEmf = Math.min(5, emfMax + Math.random() * 1.2);
      setSpike(true);
      audio.playSpike();
      window.setTimeout(() => setSpike(false), 450);
      if (Math.random() < 0.4) {
        audio.playWhisper(0.6);
        addLog(AMBIENT_EVENTS[Math.floor(Math.random() * AMBIENT_EVENTS.length)], "ghost");
      }
    }

    setEmf((current) => current + (targetEmf - current) * 0.35 + (Math.random() - 0.5) * 0.15);

    let targetTemp = BASELINE_TEMP + (Math.random() - 0.5) * 1.2;
    if (near) targetTemp = tempMin + Math.random() * (tempMax - tempMin);
    setTemp((current) => current + (targetTemp - current) * 0.15 + (Math.random() - 0.5) * 0.3);

    setSanity((current) => {
      const delta = near ? -0.16 * difficulty.sanityDrain : 0.04;
      return Math.max(0, Math.min(100, current + delta));
    });

    setScanCooldown((current) => Math.max(0, current - 0.25));

    if (nextElapsed >= nextMoveAt.current) {
      moveGhost("timer");
      nextMoveAt.current = nextElapsed + difficulty.ghostMoveInterval;
    }

    const tension = Math.min(1, 0.12 + prox * 0.7 + (1 - sanity / 100) * 0.2);
    audio.setTension(tension, curEmf.current);

    if (!isSpike && Math.random() < 0.014) {
      addLog(
        AMBIENT_EVENTS[Math.floor(Math.random() * AMBIENT_EVENTS.length)],
        near ? "danger" : "warn",
      );
    }
    // The simulation reads the values from this render; tick is the clock.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  useEffect(() => {
    if (screen !== "hunting" || sanity > 0 || resolved.current) return;
    resolved.current = true;
    audio.setScene("end");
    audio.playLose();
    const nextStats = { ...stats, losses: stats.losses + 1 };
    setStats(nextStats);
    saveStats(nextStats);
    setLoseReason("Votre santé mentale s'est épuisée. Le manoir vous a gardé.");
    setScreen("lose");
  }, [sanity, screen, stats]);

  const onSelectRoom = useCallback(
    (id: string) => {
      if (screen !== "hunting" || paused || id === currentRoom) return;
      audio.init();
      audio.playFootstep();
      setCurrentRoom(id);
      addLog(`Déplacement vers ${roomById(id).name}...`, "info");
    },
    [screen, paused, currentRoom, addLog],
  );

  const onScan = useCallback(() => {
    if (screen !== "hunting" || paused || scanCooldown > 0) return;
    audio.init();
    audio.setScene("hunt");
    audio.playScan();
    setScanFlash(true);
    window.setTimeout(() => setScanFlash(false), 350);
    setScanCooldown(2.4);

    const near = proximity(currentRoom, ghostRoom) >= 0.99;
    const roomName = roomById(currentRoom).name;
    const noise = (Math.random() - 0.5) * difficulty.scanNoise * 2;
    const [emfMin, emfMax] = ghost.emfRange;
    const [tempMin, tempMax] = ghost.tempRange;
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const emfReading = near
      ? clamp(curEmf.current, emfMin, emfMax) + noise
      : 0.2 + Math.random() * 0.5;
    const tempReading = near
      ? clamp(curTemp.current, tempMin, tempMax) + (Math.random() - 0.5) * 0.6
      : BASELINE_TEMP + (Math.random() - 0.5) * 0.8;

    setScans((value) => value + 1);
    setEmfPerRoom((map) => ({
      ...map,
      [currentRoom]: Math.max(map[currentRoom] || 0, emfReading),
    }));

    if (near) {
      const nextScans = ghostScans + 1;
      setGhostScans(nextScans);
      setEvidence((value) => ({
        ...value,
        emfReadings: [...value.emfReadings, emfReading].slice(-8),
        tempReadings: [...value.tempReadings, tempReading].slice(-8),
      }));
      addLog(
        `Relevé ${Math.min(nextScans, 3)}/3 @ ${roomName} : EMF ${emfReading.toFixed(2)} mG · ${tempReading.toFixed(1)}°C`,
        "warn",
      );
      if (nextScans === 3) {
        addLog("Signature stabilisée. Comparez-la au dossier avant d'identifier.", "success");
      }
    } else {
      addLog(`Relevé @ ${roomName} : aucune anomalie (EMF ${emfReading.toFixed(2)} mG).`, "info");
    }
  }, [screen, paused, scanCooldown, currentRoom, ghostRoom, difficulty, ghostScans, ghost, addLog]);

  const onSpiritPhrase = useCallback(
    (phrase: string) => {
      if (screen !== "hunting" || paused || !spiritOn) return;
      const now = elapsedRef.current;
      if (now - lastPhraseAt.current < 2.2) return;
      lastPhraseAt.current = now;
      audio.playWhisper(0.65);
      addLog(`Spirit-Box : « ${phrase} »`, "ghost");
      const next = evidence.spiritResponses + 1;
      setEvidence((value) => ({ ...value, spiritResponses: next }));
      if (next === 3) {
        addLog("Trois réponses vocales. La signature est confirmée.", "success");
      }
    },
    [screen, paused, spiritOn, evidence.spiritResponses, addLog],
  );

  const onToggleSpirit = useCallback(() => {
    if (screen !== "hunting") return;
    audio.init();
    audio.playUiClick();
    const next = !spiritOn;
    setSpiritOn(next);
    audio.setSpiritBox(next);
    addLog(next ? "Spirit-Box activée. Balayage des fréquences..." : "Spirit-Box éteinte.", "info");
  }, [screen, spiritOn, addLog]);

  const onPause = useCallback(() => {
    if (screen !== "hunting") return;
    audio.playUiClick();
    setPaused(true);
    setScreen("paused");
    audio.setScene("identify");
  }, [screen]);

  const onResume = useCallback(() => {
    setPaused(false);
    setScreen("hunting");
    audio.setScene("hunt");
    audio.playUiClick();
  }, []);

  const onQuit = useCallback(() => {
    setPaused(false);
    setSpiritOn(false);
    audio.setSpiritBox(false);
    audio.setScene("menu");
    audio.setCalm();
    setScreen("menu");
  }, []);

  const onIdentify = useCallback(() => {
    if (screen !== "hunting" || paused) return;
    audio.playUiClick();
    setScreen("identify");
    audio.setScene("identify");
  }, [screen, paused]);

  const onCancelIdentify = useCallback(() => {
    audio.playUiClick();
    setScreen("hunting");
    audio.setScene("hunt");
  }, []);

  const onGuess = useCallback(
    (id: GhostId) => {
      if (screen !== "identify" || resolved.current) return;
      audio.playUiClick();
      if (id === ghost.id) {
        resolved.current = true;
        const rank = computeRank(elapsed, sanity, mistakes);
        const first = !stats.discovered.includes(ghost.id);
        const nextStats: Stats = {
          ...stats,
          wins: stats.wins + 1,
          bestTime: stats.bestTime === null ? elapsed : Math.min(stats.bestTime, elapsed),
          discovered: first ? [...stats.discovered, ghost.id] : stats.discovered,
          lastRank: rank,
        };
        setStats(nextStats);
        saveStats(nextStats);
        setNewDiscovery(first);
        setScreen("win");
        audio.setScene("end");
        audio.playWin();
        addLog(`Identification correcte : ${ghost.name}. Esprit scellé.`, "success");
        return;
      }

      const wrong = GHOSTS.find((item) => item.id === id) ?? GHOSTS[0];
      const nextMistakes = mistakes + 1;
      const nextSanity = Math.max(0, sanity - 28);
      setMistakes(nextMistakes);
      setSanity(nextSanity);

      if (nextMistakes >= difficulty.maxMistakes || nextSanity <= 0) {
        resolved.current = true;
        const nextStats = { ...stats, losses: stats.losses + 1 };
        setStats(nextStats);
        saveStats(nextStats);
        setLoseReason(
          `Vous avez désigné « ${wrong.name} ». L'entité était « ${ghost.name} ». Le protocole a échoué.`,
        );
        setScreen("lose");
        audio.setScene("end");
        audio.playLose();
        addLog(`Erreur fatale : ${wrong.name}. La chasse s'arrête.`, "ghost");
        return;
      }

      setScreen("hunting");
      audio.setScene("hunt");
      audio.playWrong();
      moveGhost("wrong");
      nextMoveAt.current = elapsedRef.current + difficulty.ghostMoveInterval;
      addLog(
        `Erreur : ce n'était pas « ${wrong.name} ». L'entité vous a senti et se déplace.`,
        "ghost",
      );
      addLog(
        `Santé mentale -28. Il reste ${difficulty.maxMistakes - nextMistakes} chance(s).`,
        "danger",
      );
    },
    [screen, ghost, elapsed, sanity, mistakes, stats, difficulty, addLog, moveGhost],
  );

  const onHowTo = useCallback(() => {
    audio.init();
    audio.setScene(screen === "menu" || screen === "briefing" ? "menu" : "identify");
    audio.playUiClick();
    setTutorialFirstRun(false);
    setTutorialOpen(true);
  }, [screen]);

  const closeTutorial = useCallback(() => {
    setTutorialOpen(false);
    if (screen === "briefing") beginHunt();
  }, [screen, beginHunt]);

  const onOpenBestiary = useCallback(() => {
    audio.init();
    audio.setScene("menu");
    audio.playUiClick();
    setBestiaryOpen(true);
  }, []);

  const onSelectDifficulty = useCallback((id: DifficultyId) => {
    const next = DIFFICULTIES.find((item) => item.id === id) ?? DIFFICULTIES[1];
    setDifficulty(next);
    audio.init();
    audio.setScene("menu");
    audio.playUiClick();
  }, []);

  const onToggleMute = useCallback(() => {
    audio.init();
    const muted = audio.toggleMute();
    const next = { ...settings, muted };
    setSettings(next);
    saveSettings(next);
  }, [settings]);

  const onVolume = useCallback(
    (value: number) => {
      audio.init();
      const muted = value <= 0;
      audio.setVolume(value);
      audio.setMuted(muted);
      const next = { ...settings, volume: value, muted };
      setSettings(next);
      saveSettings(next);
    },
    [settings],
  );

  const prox = proximity(currentRoom, ghostRoom);
  const nearGhost = prox >= 0.99;

  const objectives: Objective[] = [
    {
      id: "locate",
      label: "Localiser l'entité",
      done: nearGhost || ghostScans > 0,
      hint: "Le radar donne la proximité, pas la direction.",
    },
    {
      id: "measure",
      label: "Récolter 3 relevés",
      done: ghostScans >= 3,
      hint: "Analysez la pièce trois fois pour stabiliser la signature.",
    },
    {
      id: "identify",
      label: "Identifier l'entité",
      done: false,
      hint: "Comparez les moyennes aux cinq signatures du dossier.",
    },
  ];

  let hint = "";
  if (difficulty.showHints) {
    if (ghostScans >= 3) {
      hint = "Vos moyennes sont stables. Ouvrez le dossier et comparez-les aux cinq signatures.";
    } else if (nearGhost) {
      hint = "Vous êtes dans la bonne pièce. Analysez-la trois fois pour stabiliser la signature.";
    } else if (spiritOn) {
      hint = "La Spirit-Box ne capte rien ici. Elle ne répond que dans la pièce de l'entité.";
    } else {
      hint = "Le radar donne la proximité, pas la direction. Faites le tour des pièces et cherchez le contact le plus fort.";
    }
  }

  const view: GameView = {
    ghost,
    currentRoom,
    emf,
    temp,
    spike,
    logs,
    spiritOn,
    sanity,
    elapsed,
    evidence,
    ghostScans,
    scans,
    nearGhost,
    proximity: prox,
    scanCooldown,
    difficulty,
    paused,
    muted: settings.muted,
    volume: settings.volume,
    objectives,
    emfPerRoom,
    hint,
    mistakes,
    scanFlash,
  };

  if (screen === "menu" || screen === "briefing") {
    return (
      <>
        <MenuScreen
          difficulty={difficulty}
          onSelectDifficulty={onSelectDifficulty}
          onStart={() => startGame()}
          onHowTo={onHowTo}
          onBestiary={onOpenBestiary}
          stats={stats}
          muted={settings.muted}
          volume={settings.volume}
          onToggleMute={onToggleMute}
          onVolume={onVolume}
        />
        {(screen === "briefing" || tutorialOpen) && (
          <TutorialOverlay
            firstRun={tutorialFirstRun}
            onClose={closeTutorial}
            onSkip={closeTutorial}
          />
        )}
        {bestiaryOpen && <Bestiary stats={stats} onClose={() => setBestiaryOpen(false)} />}
      </>
    );
  }

  if (screen === "win" || screen === "lose") {
    return (
      <EndScreen
        result={screen}
        ghost={ghost}
        reason={
          screen === "win"
            ? `Vous avez identifié l'entité en ${Math.floor(elapsed)} secondes, avec ${Math.round(sanity)} % de santé mentale.`
            : loseReason
        }
        time={elapsed}
        sanity={sanity}
        mistakes={mistakes}
        ghostScans={ghostScans}
        rank={computeRank(elapsed, sanity, mistakes)}
        newDiscovery={newDiscovery}
        onReplay={() => startGame(difficulty)}
        onMenu={onQuit}
      />
    );
  }

  return (
    <>
      <GameScreen
        view={view}
        actions={{
          onSelectRoom,
          onScan,
          onToggleSpirit,
          onToggleMute,
          onPause,
          onIdentify,
          onVolume,
          onSpiritPhrase,
        }}
      />

      {screen === "paused" && (
        <PauseMenu
          difficulty={difficulty}
          volume={settings.volume}
          muted={settings.muted}
          onVolume={onVolume}
          onToggleMute={onToggleMute}
          onResume={onResume}
          onHowTo={onHowTo}
          onRestart={() => startGame(difficulty)}
          onQuit={onQuit}
        />
      )}

      {screen === "identify" && (
        <IdentifyPanel
          evidence={evidence}
          difficulty={difficulty}
          ghostScans={ghostScans}
          mistakes={mistakes}
          onGuess={onGuess}
          onCancel={onCancelIdentify}
        />
      )}

      {tutorialOpen && (
        <TutorialOverlay
          firstRun={tutorialFirstRun}
          onClose={closeTutorial}
          onSkip={closeTutorial}
        />
      )}
    </>
  );
}
