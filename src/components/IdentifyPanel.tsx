import { GHOSTS } from "../game/data";
import { audio } from "../audio/AudioEngine";

type Evidence = { emfMax: number; tempMin: number; tempMax: number; spiritResponses: number };

type Props = {
  evidence: Evidence;
  onGuess: (id: string) => void;
  onCancel: () => void;
};

function classify(e: Evidence) {
  const emf = e.emfMax >= 4 ? "EMF maximale" : e.emfMax >= 2.8 ? "EMF moyenne" : "EMF faible";
  let temp = "Temp. modérée";
  if (e.tempMin < 4) temp = "Froid extrême";
  else if (e.tempMin < 7) temp = "Froid intermittent";
  else if (e.tempMax > 16) temp = "Chaleur anormale";
  return { emf, temp, spirit: e.spiritResponses >= 3 ? "voix multiples" : e.spiritResponses > 0 ? "voix rares" : "silence" };
}

export default function IdentifyPanel({ evidence, onGuess, onCancel }: Props) {
  const c = classify(evidence);
  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/92 p-4">
      <div className="w-full max-w-3xl rounded-md border-2 border-red-700 bg-black p-5 shake">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl glow-red text-red-400 tracking-widest">⚠ IDENTIFICATION DE L'ENTITÉ</h2>
          <button
            onClick={() => { audio.playUiClick(); onCancel(); }}
            className="border border-emerald-800 px-2 py-1 text-xs text-emerald-500 hover:bg-emerald-900/30"
          >
            [ANNULER]
          </button>
        </div>

        {/* Collected evidence */}
        <div className="mb-4 grid grid-cols-3 gap-2 rounded-sm border border-emerald-900 bg-emerald-950/30 p-3 text-center text-xs">
          <div><div className="text-emerald-700">EMF RELEVÉ</div><div className="text-yellow-400 glow-amber">{c.emf}</div></div>
          <div><div className="text-emerald-700">THERMIQUE</div><div className="text-cyan-300 glow-cyan">{c.temp}</div></div>
          <div><div className="text-emerald-700">SPIRIT-BOX</div><div className="text-amber-300 glow-amber">{c.spirit}</div></div>
        </div>

        <p className="mb-3 text-sm text-emerald-500">Comparez vos relevés aux signatures connues. Une erreur mettra fin à la chasse.</p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {GHOSTS.map((g) => (
            <button
              key={g.id}
              onMouseEnter={() => audio.playUiClick()}
              onClick={() => onGuess(g.id)}
              className="group rounded-sm border border-emerald-900 bg-emerald-950/30 p-3 text-left transition-all hover:border-red-500 hover:bg-red-950/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-lg text-emerald-300 group-hover:glow-red group-hover:text-red-300">{g.name}</span>
                <span className="text-right text-xs text-yellow-500">{g.signature}</span>
              </div>
              <p className="mt-1 text-xs text-emerald-600">{g.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
