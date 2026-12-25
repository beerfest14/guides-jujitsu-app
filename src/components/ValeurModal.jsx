import { useRef, useState } from "react";
import Modal from "./Modal";
import { useDonnees } from "../context/DataContext";
import { compresserImage } from "../lib/imageUtils";
import { NAVY } from "../lib/constants";

const CHAMPS = [
  { cle: "d", nom: "Phrase du code moral" },
  { cle: "explication", nom: "Explication" },
  { cle: "dojo", nom: "Au dojo" },
  { cle: "vie", nom: "Dans la vie" },
];

// Édition (admin) d'une valeur du code moral.
export default function ValeurModal({ valeur, onSave, onClose }) {
  const { ajouterImage, resoudreSrc } = useDonnees();
  const [v, setV] = useState({ ...valeur });
  const [erreur, setErreur] = useState("");
  const fichierRef = useRef(null);

  const changerImage = async (fichier) => {
    try {
      const { id, blob, extension } = await compresserImage(fichier);
      const clef = `${id}.${extension}`;
      await ajouterImage(clef, blob);
      setV((x) => ({ ...x, image: `brouillon:${clef}` }));
      setErreur("");
    } catch {
      setErreur("Ce fichier n'est pas une image lisible.");
    }
  };

  return (
    <Modal onClose={onClose} wide titre={`Modifier : ${valeur.t}`}>
      <div className="p-5 space-y-4">
        <h3 className="text-xl font-black" style={{ color: NAVY }}>{valeur.t}</h3>
        <div className="flex items-center gap-3">
          {v.image && <img src={resoudreSrc(v.image)} alt="" className="h-28 w-28 object-contain border border-gray-200 rounded-lg" />}
          <button onClick={() => fichierRef.current?.click()} className="min-h-11 px-3 rounded-lg border border-gray-400 text-sm font-bold">Changer l'image</button>
          <input ref={fichierRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && changerImage(e.target.files[0])} />
        </div>
        {erreur && <p role="alert" className="text-sm font-bold text-red-700">{erreur}</p>}
        {CHAMPS.map(({ cle, nom }) => (
          <label key={cle} className="block">
            <span className="text-sm font-bold text-gray-700">{nom}</span>
            <textarea value={v[cle] || ""} rows={cle === "explication" ? 5 : 2} onChange={(e) => setV((x) => ({ ...x, [cle]: e.target.value }))} className="mt-1 w-full border border-gray-400 rounded-lg px-3 py-2 text-base" />
          </label>
        ))}
        <div className="flex gap-2">
          <button onClick={() => onSave(v)} className="flex-1 min-h-12 rounded-xl text-white font-bold" style={{ background: NAVY }}>Enregistrer</button>
          <button onClick={onClose} className="min-h-12 px-4 rounded-xl border border-gray-400 font-bold">Annuler</button>
        </div>
      </div>
    </Modal>
  );
}
