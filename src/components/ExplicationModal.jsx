import { useState } from "react";
import Modal from "./Modal";
import { PIEDS, PRINCIPES } from "../lib/explications";
import { NAVY } from "../lib/constants";

// Édition (admin) de l'explication d'une technique.
export default function ExplicationModal({ nom, principes, initial, onSave, onClose }) {
  const [v, setV] = useState({ conseil: "", ...initial });
  const [etapes, setEtapes] = useState((initial?.etapes || []).join("\n"));
  const champ = (cle, libelle) => (
    <label key={cle} className="block">
      <span className="text-sm font-bold text-gray-700">{libelle}</span>
      <textarea rows={3} value={v[cle] || ""} onChange={(e) => setV((x) => ({ ...x, [cle]: e.target.value }))} className="mt-1 w-full border border-gray-400 rounded-lg px-3 py-2 text-base" />
    </label>
  );
  const enregistrer = () => onSave(principes ? v : { ...v, etapes: etapes.split("\n").map((l) => l.trim()).filter(Boolean) });

  return (
    <Modal onClose={onClose} wide titre={`Explication : ${nom}`}>
      <div className="p-5 space-y-4">
        <h3 className="text-xl font-black" style={{ color: NAVY }}>Expliquer {nom}</h3>
        <p className="text-sm text-gray-700">Le texte change dans tous les grades où cette technique apparaît.</p>
        {principes ? [...PRINCIPES.map((p) => champ(p.cle, `${p.nom}, ${p.fr}`)), ...PIEDS.map((p) => champ(p.cle, `Pieds et jambes : ${p.nom.toLowerCase()}`))] : (
          <label className="block">
            <span className="text-sm font-bold text-gray-700">Étapes (une par ligne)</span>
            <textarea rows={10} value={etapes} onChange={(e) => setEtapes(e.target.value)} className="mt-1 w-full border border-gray-400 rounded-lg px-3 py-2 text-base" />
          </label>
        )}
        {champ("conseil", "À retenir")}
        <div className="flex gap-2">
          <button onClick={enregistrer} className="flex-1 min-h-12 rounded-xl text-white font-bold" style={{ background: NAVY }}>Enregistrer</button>
          <button onClick={onClose} className="min-h-12 px-4 rounded-xl border border-gray-400 font-bold">Annuler</button>
        </div>
      </div>
    </Modal>
  );
}
