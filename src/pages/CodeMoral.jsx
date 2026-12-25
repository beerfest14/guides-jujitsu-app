import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import ValeurModal from "../components/ValeurModal";
import { NAVY, RED } from "../lib/constants";

export default function CodeMoral() {
  const { data, admin, mutate, resoudreSrc } = useDonnees();
  const navigate = useNavigate();
  const [edition, setEdition] = useState(null);

  return (
    <div className="zone-imprimable">
      <button onClick={() => navigate("/")} className="min-h-10 text-sm font-bold text-gray-600 no-print">← Accueil</button>
      <h2 className="mt-1 text-2xl font-black tracking-tight" style={{ color: NAVY }}>Le code moral</h2>
      <p className="mt-1 text-gray-700 max-w-prose">Huit valeurs guident chaque pratiquant, sur le tatami et en dehors.</p>
      <button onClick={() => window.print()} className="mt-3 min-h-9 px-3 rounded-lg border border-gray-400 bg-white text-sm font-bold text-gray-800 no-print">🖨 Imprimer le code moral</button>

      <div className="mt-4 grid gap-4 print:gap-2 sm:grid-cols-2 print:grid-cols-2">
        {data.codeMoral.map((v, i) => (
          <article key={v.t} className="bg-white rounded-2xl border border-gray-200 overflow-hidden break-inside-avoid">
            {v.image && <img src={resoudreSrc(v.image)} alt={`Dessin : ${v.t}`} loading={i > 1 ? "lazy" : undefined} className="w-full aspect-square object-contain print:max-h-36" />}
            <div className="p-4 print:px-3 print:py-1 print:text-[13px] print:leading-snug">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xl font-black" style={{ color: RED }}>{v.t}</h3>
                {admin && <button onClick={() => setEdition(i)} className="no-print shrink-0 min-h-9 px-3 rounded-lg text-sm text-white font-bold" style={{ background: NAVY }} aria-label={`Modifier ${v.t}`}>✎ Modifier</button>}
              </div>
              <p className="mt-1 text-lg print:text-sm font-bold leading-snug" style={{ color: NAVY }}>{v.d}</p>
              {v.explication && <p className="mt-2 print:mt-1 text-gray-800">{v.explication}</p>}
              <dl className="mt-3 space-y-2 print:mt-1 print:space-y-1 text-gray-800">
                {v.dojo && <div><dt className="font-bold" style={{ color: NAVY }}>Au dojo</dt><dd>{v.dojo}</dd></div>}
                {v.vie && <div><dt className="font-bold" style={{ color: NAVY }}>Dans la vie</dt><dd>{v.vie}</dd></div>}
              </dl>
            </div>
          </article>
        ))}
      </div>

      {edition !== null && (
        <ValeurModal
          valeur={data.codeMoral[edition]}
          onSave={(v) => { mutate((d) => { d.codeMoral[edition] = v; }); setEdition(null); }}
          onClose={() => setEdition(null)}
        />
      )}
    </div>
  );
}
