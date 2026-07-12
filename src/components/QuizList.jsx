import { useState } from "react";
import { RED } from "../lib/constants";

// Quiz de vocabulaire : réponse masquée, révélée au toucher/clic (ou à la touche Entrée).
export default function QuizList({ contenu }) {
  const [reveles, setReveles] = useState({});
  return (
    <div className="space-y-2">
      {contenu.map((qa, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-3">
          <p className="font-semibold text-gray-800 text-sm">{qa.q}</p>
          {reveles[i] ? (
            <p className="mt-1.5 text-sm font-bold" style={{ color: "#1a7a2e" }}>{qa.a}</p>
          ) : (
            <button
              onClick={() => setReveles((r) => ({ ...r, [i]: true }))}
              className="mt-1.5 text-xs font-bold px-3 py-1.5 rounded-full text-white"
              style={{ background: RED }}
            >
              Voir la réponse
            </button>
          )}
        </div>
      ))}
      {Object.keys(reveles).length > 0 && (
        <button onClick={() => setReveles({})} className="text-xs text-gray-500 underline">
          Masquer toutes les réponses
        </button>
      )}
    </div>
  );
}
