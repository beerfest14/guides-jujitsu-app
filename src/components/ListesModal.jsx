import { useState } from "react";
import Modal from "./Modal";
import { NAVY } from "../lib/constants";

// Édition (admin) de textes : champs = [{ cle, nom, liste }]. Une liste s'écrit une idée par ligne.
export default function ListesModal({ titre, champs, initial, onSave, onClose }) {
  const [v, setV] = useState(() => Object.fromEntries(champs.map(({ cle, liste }) => [cle, liste ? (initial?.[cle] || []).join("\n") : initial?.[cle] || ""])));
  const enregistrer = () => onSave(Object.fromEntries(champs.map(({ cle, liste }) => [cle, liste ? v[cle].split("\n").map((l) => l.trim()).filter(Boolean) : v[cle].trim()])));
  return (
    <Modal onClose={onClose} wide titre={titre}>
      <div className="p-5 space-y-4">
        <h3 className="text-xl font-black" style={{ color: NAVY }}>{titre}</h3>
        <p className="text-sm text-gray-700">Le texte change dans tous les grades où cette fiche apparaît.</p>
        {champs.map(({ cle, nom, liste }) => (
          <label key={cle} className="block">
            <span className="text-sm font-bold text-gray-700">{nom}{liste && " (une idée par ligne)"}</span>
            <textarea rows={liste ? 5 : 3} value={v[cle]} onChange={(e) => setV((x) => ({ ...x, [cle]: e.target.value }))} className="mt-1 w-full border border-gray-400 rounded-lg px-3 py-2 text-base" />
          </label>
        ))}
        <div className="flex gap-2">
          <button onClick={enregistrer} className="flex-1 min-h-12 rounded-xl text-white font-bold" style={{ background: NAVY }}>Enregistrer</button>
          <button onClick={onClose} className="min-h-12 px-4 rounded-xl border border-gray-400 font-bold">Annuler</button>
        </div>
      </div>
    </Modal>
  );
}
