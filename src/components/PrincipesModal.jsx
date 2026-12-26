import { useState } from "react";
import Modal from "./Modal";
import { PRINCIPES } from "../lib/principes";
import { NAVY } from "../lib/constants";

// Édition (admin) des trois principes d'une technique.
export default function PrincipesModal({ nom, initial, onSave, onClose }) {
  const [v, setV] = useState({ kuzushi: "", tsukuri: "", kake: "", conseil: "", ...initial });
  const champs = [...PRINCIPES.map((p) => ({ cle: p.cle, nom: `${p.nom}, ${p.fr(v.controle)}` })), { cle: "conseil", nom: "À retenir" }];

  return (
    <Modal onClose={onClose} wide titre={`Les 3 principes : ${nom}`}>
      <div className="p-5 space-y-4">
        <h3 className="text-xl font-black" style={{ color: NAVY }}>{nom} : les 3 principes</h3>
        <p className="text-sm text-gray-700">Le texte change dans tous les grades où cette technique apparaît.</p>
        {champs.map((c) => (
          <label key={c.cle} className="block">
            <span className="text-sm font-bold text-gray-700">{c.nom}</span>
            <textarea rows={3} value={v[c.cle]} onChange={(e) => setV((x) => ({ ...x, [c.cle]: e.target.value }))} className="mt-1 w-full border border-gray-400 rounded-lg px-3 py-2 text-base" />
          </label>
        ))}
        <label className="flex items-center gap-2 min-h-11">
          <input type="checkbox" checked={Boolean(v.controle)} onChange={(e) => setV((x) => ({ ...x, controle: e.target.checked }))} className="h-5 w-5" />
          <span className="text-gray-800">Clé ou étranglement (affiche la consigne de sécurité)</span>
        </label>
        <div className="flex gap-2">
          <button onClick={() => onSave(v)} className="flex-1 min-h-12 rounded-xl text-white font-bold" style={{ background: NAVY }}>Enregistrer</button>
          <button onClick={onClose} className="min-h-12 px-4 rounded-xl border border-gray-400 font-bold">Annuler</button>
        </div>
      </div>
    </Modal>
  );
}
