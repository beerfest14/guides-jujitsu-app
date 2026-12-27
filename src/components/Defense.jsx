import { useState } from "react";
import ListesModal from "./ListesModal";
import { useDonnees } from "../context/DataContext";
import { trouverDefense } from "../lib/facettes";
import { NAVY, RED } from "../lib/constants";

const CHAMPS = [
  { cle: "attaque", nom: "L'attaque d'uke" },
  { cle: "etapes", nom: "La défense de tori", liste: true },
  { cle: "conseil", nom: "À retenir" },
];

// Attaque et défense d'une technique du kata ou des attaques imposées.
export default function Defense({ item, id }) {
  const { data, admin, mutate } = useDonnees();
  const [edition, setEdition] = useState(false);
  const trouvee = trouverDefense(data, item);
  if (!trouvee) return null;
  const { cle, valeur } = trouvee;
  return (
    <section id={id} className="mt-6 scroll-mt-4" aria-label="La défense étape par étape">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-xl font-black" style={{ color: NAVY }}>La défense étape par étape</h4>
        {admin && <button onClick={() => setEdition(true)} className="min-h-10 px-3 rounded-lg text-sm text-white font-bold" style={{ background: NAVY }}>✎ Modifier</button>}
      </div>
      <p className="mt-1 text-sm text-gray-600">« Tu », c'est tori.{cle.startsWith("duo-") && " C'est un exemple : d'autres défenses sont possibles."}</p>
      {valeur.attaque && <p className="mt-3 rounded-xl p-3 text-white" style={{ background: NAVY }}><strong>L'attaque. </strong>{valeur.attaque}</p>}
      <ol className="mt-3 space-y-3">
        {(valeur.etapes || []).map((t, i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden="true" className="shrink-0 h-8 w-8 rounded-full text-white font-black flex items-center justify-center" style={{ background: RED }}>{i + 1}</span>
            <p className="pt-1 text-gray-800">{t}</p>
          </li>
        ))}
      </ol>
      {valeur.conseil && <p className="mt-4 rounded-xl bg-stone-100 p-3 text-gray-800"><strong style={{ color: NAVY }}>À retenir. </strong>{valeur.conseil}</p>}
      <p className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-red-900"><strong>Sécurité. </strong>Travaille lentement, avec un professeur. Contrôle tes coups et relâche dès qu'uke tape.</p>
      {edition && (
        <ListesModal
          titre={`Défense : ${item.nom}`}
          champs={CHAMPS}
          initial={valeur}
          onSave={(v) => { mutate((d) => { d.defenses[cle] = v; }); setEdition(false); }}
          onClose={() => setEdition(false)}
        />
      )}
    </section>
  );
}
