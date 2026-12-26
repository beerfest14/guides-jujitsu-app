import { useMemo, useState } from "react";
import PrincipesModal from "./PrincipesModal";
import { useDonnees } from "../context/DataContext";
import { PRINCIPES, clePrincipes } from "../lib/principes";
import { construireIndex } from "../lib/themes";
import { NAVY, RED } from "../lib/constants";

// Explication d'une projection (nage-waza) : kuzushi, tsukuri, kake, puis le conseil du professeur.
export default function Principes({ nom, id }) {
  const { data, admin, mutate } = useDonnees();
  const [edition, setEdition] = useState(false);
  const cle = clePrincipes(nom);
  const p = data.principes?.[cle];
  // Les trois principes ne concernent que les projections.
  const projection = useMemo(
    () => Boolean(p) || (admin && construireIndex(data).some((e) => (e.theme === "projections" || e.type === "nage") && clePrincipes(e.item.nom) === cle)),
    [p, admin, data, cle],
  );
  if (!projection) return null;

  return (
    <section id={id} className="mt-6 scroll-mt-4" aria-label="Explication de la technique">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-xl font-black" style={{ color: NAVY }}>Comment faire</h4>
        {admin && <button onClick={() => setEdition(true)} className="min-h-10 px-3 rounded-lg text-sm text-white font-bold" style={{ background: NAVY }}>{p ? "✎ Modifier" : "+ Les 3 principes"}</button>}
      </div>
      {p && (
        <>
          {/\b(droite?|gauche)s?\b/.test(`${p.kuzushi} ${p.tsukuri} ${p.kake}`) && <p className="mt-1 text-sm text-gray-600">« Tu », c'est tori. Explication pour une garde à droite : inverse les côtés pour une garde à gauche.</p>}
          <ol className="mt-3 space-y-4">
            {PRINCIPES.filter(({ cle: c }) => p[c]).map(({ cle: c, nom: n, fr }, i) => (
              <li key={c} className="flex gap-3">
                <span aria-hidden="true" className="shrink-0 h-8 w-8 rounded-full text-white font-black flex items-center justify-center" style={{ background: RED }}>{i + 1}</span>
                <div>
                  <p className="font-bold leading-8" style={{ color: NAVY }}>{n}, {fr}</p>
                  <p className="text-gray-800">{p[c]}</p>
                </div>
              </li>
            ))}
          </ol>
          {p.conseil && <p className="mt-4 rounded-xl bg-stone-100 p-3 text-gray-800"><strong style={{ color: NAVY }}>À retenir. </strong>{p.conseil}</p>}
        </>
      )}
      {edition && (
        <PrincipesModal
          nom={nom}
          initial={p}
          onSave={(v) => { mutate((d) => { (d.principes ||= {})[cle] = v; }); setEdition(false); }}
          onClose={() => setEdition(false)}
        />
      )}
    </section>
  );
}
