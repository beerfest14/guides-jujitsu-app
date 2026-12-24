import { useState } from "react";
import Modal from "./Modal";
import { useDonnees } from "../context/DataContext";
import { NAVY } from "../lib/constants";

// Demande du mot de passe pour entrer en mode administrateur.
export default function PasswordModal({ onClose, onSuccess }) {
  const { connecterAdmin } = useDonnees();
  const [motDePasse, setMotDePasse] = useState("");
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState(false);

  const tenter = async () => {
    const ok = await connecterAdmin(motDePasse.trim());
    if (ok) onSuccess();
    else setErreur(true);
  };

  return (
    <Modal onClose={onClose} titre="Mode administrateur">
      <div className="p-5">
        <h3 className="text-xl font-black" style={{ color: NAVY }}>Mode administrateur</h3>
        <p className="text-sm text-gray-500 mt-1">Réservé à l'enseignant.</p>
        <input
          type={visible ? "text" : "password"}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="current-password"
          value={motDePasse}
          onChange={(e) => { setMotDePasse(e.target.value); setErreur(false); }}
          onKeyDown={(e) => e.key === "Enter" && tenter()}
          placeholder="Mot de passe"
          className="mt-3 w-full border border-gray-300 rounded-lg px-3 py-2"
          autoFocus
        />
        <label className="mt-2 flex items-center gap-2 min-h-10 text-sm text-gray-700">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="w-5 h-5" />
          Afficher le mot de passe
        </label>
        {erreur && <p className="text-xs text-red-600 mt-1 font-bold">Mot de passe incorrect.</p>}
        <button onClick={tenter} className="mt-3 w-full py-2.5 rounded-xl text-white font-bold" style={{ background: NAVY }}>
          Entrer
        </button>
      </div>
    </Modal>
  );
}
