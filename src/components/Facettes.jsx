import { useState } from "react";
import ListesModal from "./ListesModal";
import { useDonnees } from "../context/DataContext";
import { FACETTES, trouverFacettes } from "../lib/facettes";
import { NAVY, RED } from "../lib/constants";

// « Uke avance : balaie » : le début, avant les deux-points, est mis en gras.
function Ligne({ texte }) {
  const i = texte.indexOf(" : ");
  if (i < 0) return texte;
  return <><strong style={{ color: NAVY }}>{texte.slice(0, i)}</strong>{texte.slice(i)}</>;
}

export default function Facettes({ item }) {
  const { data, admin, mutate } = useDonnees();
  const [edition, setEdition] = useState(false);
  const trouvees = trouverFacettes(data, item);
  if (!trouvees) return null;
  const { cle, valeur } = trouvees;
  return (
    <section className="mt-6" aria-label="Aller plus loin">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-xl font-black" style={{ color: NAVY }}>Aller plus loin</h4>
        {admin && <button onClick={() => setEdition(true)} className="min-h-10 px-3 rounded-lg text-sm text-white font-bold" style={{ background: NAVY }}>✎ Modifier la suite</button>}
      </div>
      <p className="mt-1 text-sm text-gray-600">Garde à droite. Essaie d'abord lentement, avec ton professeur. Certaines de ces techniques sont interdites en compétition, surtout en U14.</p>
      <div className="mt-3 space-y-2">
        {FACETTES.filter((f) => valeur[f.cle]?.length).map((f) => (
          <details key={f.cle} className="group rounded-xl border border-gray-300 bg-white">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-lg font-bold leading-tight" style={{ color: NAVY }}>{f.nom}</span>
                <span className="block text-sm text-gray-600">{f.aide}</span>
              </span>
              <span aria-hidden="true" className="text-2xl font-black transition-transform group-open:rotate-45" style={{ color: RED }}>+</span>
            </summary>
            <ul className="space-y-2 border-t border-gray-200 px-4 py-3 text-gray-800">
              {valeur[f.cle].map((t, i) => <li key={i}><Ligne texte={t} /></li>)}
            </ul>
          </details>
        ))}
      </div>
      {edition && (
        <ListesModal
          titre={`Aller plus loin : ${item.nom}`}
          champs={FACETTES.map((f) => ({ ...f, liste: true }))}
          initial={valeur}
          onSave={(v) => { mutate((d) => { d.facettes[cle] = v; }); setEdition(false); }}
          onClose={() => setEdition(false)}
        />
      )}
    </section>
  );
}
