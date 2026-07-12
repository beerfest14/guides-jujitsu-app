import { useState } from "react";
import Modal from "./Modal";
import { useDonnees } from "../context/DataContext";
import { NAVY } from "../lib/constants";

export default function ChangerMotDePasseModal({ onClose }) {
  const { changerMotDePasse } = useDonnees();
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [fait, setFait] = useState(false);

  const valider = async () => {
    if (nouveau.length < 4) return window.alert("Le mot de passe doit contenir au moins 4 caractères.");
    if (nouveau !== confirmation) return window.alert("Les deux mots de passe ne correspondent pas.");
    await changerMotDePasse(nouveau);
    setFait(true);
  };

  return (
    <Modal onClose={onClose} titre="Changer le mot de passe admin">
      <div className="p-5">
        <h3 className="text-xl font-black" style={{ color: NAVY }}>Changer le mot de passe admin</h3>
        {fait ? (
          <>
            <p className="text-sm text-emerald-700 font-bold mt-3">Mot de passe modifié ✓</p>
            <p className="text-xs text-gray-500 mt-1">
              N'oublie pas de cliquer sur « 📦 Préparer la publication » puis de déposer le
              nouveau data.json sur GitHub pour que ce mot de passe s'applique au site en ligne.
            </p>
            <button onClick={onClose} className="mt-3 w-full py-2.5 rounded-xl text-white font-bold" style={{ background: NAVY }}>Fermer</button>
          </>
        ) : (
          <>
            <div className="mt-3">
              <label className="text-xs font-bold text-gray-500 uppercase">Nouveau mot de passe</label>
              <input type="password" value={nouveau} onChange={(e) => setNouveau(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" autoFocus />
            </div>
            <div className="mt-3">
              <label className="text-xs font-bold text-gray-500 uppercase">Confirmer le mot de passe</label>
              <input type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} onKeyDown={(e) => e.key === "Enter" && valider()} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <button onClick={valider} className="mt-4 w-full py-2.5 rounded-xl text-white font-bold" style={{ background: NAVY }}>Valider</button>
          </>
        )}
      </div>
    </Modal>
  );
}
