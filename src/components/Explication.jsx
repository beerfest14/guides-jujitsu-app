import { useMemo, useState } from "react";
import ExplicationModal from "./ExplicationModal";
import { useDonnees } from "../context/DataContext";
import { PIEDS, PRINCIPES, SECURITE, explicationPossible, interditU14, trouverExplication } from "../lib/explications";
import { NAVY, RED } from "../lib/constants";

function Etape({ numero, titre, children }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden="true" className="shrink-0 h-8 w-8 rounded-full text-white font-black flex items-center justify-center" style={{ background: RED }}>{numero}</span>
      <div>
        {titre && <p className="font-bold leading-8" style={{ color: NAVY }}>{titre}</p>}
        <p className={`text-gray-800 ${titre ? "" : "pt-1"}`}>{children}</p>
      </div>
    </li>
  );
}

// « Comment faire » : les trois principes pour une projection, des étapes pour
// une clé, un étranglement, un coup ou un blocage, puis le conseil du professeur.
export default function Explication({ item, id }) {
  const { data, admin, mutate } = useDonnees();
  const [edition, setEdition] = useState(false);
  const trouvee = trouverExplication(data, item);
  const existe = Boolean(trouvee);
  const possible = useMemo(() => (admin && !existe ? explicationPossible(data, item) : null), [admin, existe, data, item]);
  const explication = trouvee || possible;
  if (!explication) return null;
  const { type, cle, valeur } = explication;
  const principes = type === "principes";
  const textes = !existe ? [] : principes ? PRINCIPES.map((p) => valeur[p.cle] && { titre: `${p.nom}, ${p.fr}`, texte: valeur[p.cle] }).filter(Boolean) : valeur.etapes.map((texte) => ({ texte }));
  const pieds = existe && principes ? PIEDS.filter((p) => valeur[p.cle]) : [];
  const interdit = existe && interditU14(explication);
  const securite = existe && SECURITE[valeur.genre];

  return (
    <section id={id} className="mt-6 scroll-mt-4" aria-label="Explication de la technique">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-xl font-black" style={{ color: NAVY }}>Comment faire</h4>
        {admin && <button onClick={() => setEdition(true)} className="min-h-10 px-3 rounded-lg text-sm text-white font-bold" style={{ background: NAVY }}>{existe ? "✎ Modifier" : "+ Explication"}</button>}
      </div>
      {existe && (
        <>
          {principes && /\b(droite?|gauche)s?\b/.test([...textes.map((t) => t.texte), ...pieds.map((p) => valeur[p.cle])].join(" ")) && <p className="mt-1 text-sm text-gray-600">« Tu », c'est tori. Explication pour une garde à droite : inverse les côtés pour une garde à gauche.</p>}
          <ol className="mt-3 space-y-4">
            {textes.map((t, i) => <Etape key={i} numero={i + 1} titre={t.titre}>{t.texte}</Etape>)}
          </ol>
          {pieds.length > 0 && (
            <div className="mt-4 rounded-xl border-2 p-3" style={{ borderColor: NAVY }}>
              <h5 className="text-lg font-black" style={{ color: NAVY }}>Les pieds et les jambes de tori</h5>
              <dl className="mt-1 divide-y divide-gray-200">
                {pieds.map((p) => (
                  <div key={p.cle} className="py-2">
                    <dt className="font-bold" style={{ color: p.cle === "attaque" ? RED : NAVY }}>{p.nom}</dt>
                    <dd className="text-gray-800">{valeur[p.cle]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {valeur.conseil && <p className="mt-4 rounded-xl bg-stone-100 p-3 text-gray-800"><strong style={{ color: NAVY }}>À retenir. </strong>{valeur.conseil}</p>}
          {interdit && <p className="mt-3 rounded-xl p-3 font-bold text-white" style={{ background: RED }}>{interdit}</p>}
          {securite && <p className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-red-900"><strong>Sécurité. </strong>{securite}</p>}
        </>
      )}
      {edition && (
        <ExplicationModal
          nom={item.nom}
          principes={principes}
          initial={valeur}
          onSave={(v) => { mutate((d) => { (d[type] ||= {})[cle] = v; }); setEdition(false); }}
          onClose={() => setEdition(false)}
        />
      )}
    </section>
  );
}
