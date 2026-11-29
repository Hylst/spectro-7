import { useEffect, useRef, useState } from "react";
import { TUTORIAL_STEPS } from "../game/data";

type Props = {
  onClose: () => void;
  onSkip: () => void;
  firstRun: boolean;
};

export default function TutorialOverlay({ onClose, onSkip, firstRun }: Props) {
  const [step, setStep] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  const current = TUTORIAL_STEPS[step];
  const last = step === TUTORIAL_STEPS.length - 1;

  useEffect(() => {
    nextRef.current?.focus();
  }, [step]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onSkip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onSkip]);

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
      data-testid="tutorial"
    >
      <div className="overlay-card max-w-2xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-[11px] tracking-[0.25em] text-emerald-500">
            {firstRun ? "BRIEFING INITIAL" : "AIDE DE LA CHASSE"} · {step + 1}/{TUTORIAL_STEPS.length}
          </p>
          <button type="button" onClick={onSkip} className="btn-ghost px-2 py-1 text-xs">
            PASSER
          </button>
        </div>

        <div className="mb-4 flex items-start gap-4">
          <span className="text-3xl" aria-hidden="true">
            {current.icon}
          </span>
          <div>
            <h2 id="tutorial-title" className="text-2xl tracking-widest text-emerald-200 glow-green">
              {current.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-emerald-300">{current.text}</p>
          </div>
        </div>

        <div className="mb-5 rounded-sm border border-emerald-900/70 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-400">
          <span className="text-emerald-200">CONSEIL · </span>
          {current.tip}
        </div>

        <div className="mb-5 flex gap-1.5" aria-hidden="true">
          {TUTORIAL_STEPS.map((item, index) => (
            <span
              key={item.title}
              className={`h-1.5 flex-1 rounded-full ${
                index <= step ? "bg-emerald-400" : "bg-emerald-950"
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            disabled={step === 0}
            className="btn-ghost disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← PRÉCÉDENT
          </button>
          <button
            ref={nextRef}
            type="button"
            onClick={() => (last ? onClose() : setStep((value) => value + 1))}
            className="btn-primary"
            data-testid="tutorial-next"
          >
            {last ? "J'AI COMPRIS, ENTRER" : "SUIVANT →"}
          </button>
        </div>
      </div>
    </div>
  );
}
