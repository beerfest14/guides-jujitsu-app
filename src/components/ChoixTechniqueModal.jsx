import { useMemo, useState } from "react";
import Modal from "./Modal";
import { useDonnees } from "../context/DataContext";
import { construireIndex, filtrer } from "../lib/themes";
import { NAVY } from "../lib/constants";

// Admin : ajoute à une planche une technique des guides, ou une nouvelle.
export default function ChoixTechniqueModal({ onChoisir, onCreer, onClose }) {
  const { data, resoudreSrc } = useDonnees();
  const [texte, setTexte] = useState("");
  const index = useMemo(() => construireIndex({ ...data, planches: [] }), [data]);
  const resultats = filtrer(index, { texte }).slice(0, 40);

  return (
    <Modal onClose={onClose} titre="Ajouter une technique">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-black" style={{ color: NAVY }}>Ajouter une technique</h3>
          <button onClick={onClose} className="text-gray-500 text-2xl leading-none px-2" aria-label="Fermer">×</button>
        </div>
        <label className="block mt-3">
          <span className="text-sm font-bold text-gray-700">Chercher dans les guides</span>
          <input type="search" value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Ex : kote-gaeshi" className="mt-1 w-full min-h-12 border border-gray-400 rounded-xl px-3 py-2 text-base" />
        </label>
        <ul className="mt-3 max-h-[45vh] overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-200">
          {resultats.map(({ id, item }) => (
            <li key={id}>
              <button onClick={() => onChoisir(item)} className="w-full min-h-12 px-3 py-2 text-left flex items-center gap-3 hover:bg-stone-50">
                {item.images?.[0] ? <img src={resoudreSrc(item.images[0])} alt="" loading="lazy" className="h-10 w-10 object-contain" /> : <span className="h-10 w-10" />}
                <span><span className="block font-bold text-sm" style={{ color: NAVY }}>{item.nom}</span>{item.fr && <span className="block text-xs text-gray-600">{item.fr}</span>}</span>
              </button>
            </li>
          ))}
          {resultats.length === 0 && <li className="p-3 text-sm text-gray-600">Aucune technique trouvée.</li>}
        </ul>
        <button onClick={onCreer} className="mt-3 w-full min-h-12 rounded-xl text-white font-bold" style={{ background: NAVY }}>Créer une nouvelle technique</button>
      </div>
    </Modal>
  );
}
