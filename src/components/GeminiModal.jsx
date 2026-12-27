import { useEffect, useMemo, useState } from "react";
import Modal from "./Modal";
import { useDonnees } from "../context/DataContext";
import { telechargerBlob } from "../lib/zip";
import { MAX_IMAGES, construirePrompt, estDessin, preparerImage } from "../lib/gemini";
import { trouverExplication } from "../lib/explications";
import { NAVY } from "../lib/constants";

// Admin : envoie les vues d'une technique à Gemini, avec le prompt déjà rempli.
export default function GeminiModal({ item, onClose }) {
  const { data, resoudreSrc } = useDonnees();
  const [fichiers, setFichiers] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [lot, setLot] = useState(0);
  const [message, setMessage] = useState("");

  const dessins = useMemo(() => (item.images || []).filter(estDessin).map((ref, i) => ({
    ref, src: resoudreSrc(ref), legende: item.legendes?.[ref] || `Vue ${i + 1}`,
  })).filter((v) => v.src), [item, resoudreSrc]);
  const vues = useMemo(() => dessins.slice(lot * MAX_IMAGES, (lot + 1) * MAX_IMAGES), [dessins, lot]);
  const nbLots = Math.ceil(dessins.length / MAX_IMAGES);
  const prompt = construirePrompt(item, vues, dessins.length, trouverExplication(data, item)?.valeur);

  // Les fichiers sont prêts avant l'appui : le partage exige un geste immédiat.
  useEffect(() => {
    let actif = true;
    setFichiers(null);
    setErreur(false);
    Promise.all(vues.map((v, i) => preparerImage(v.ref, v.src, `${item.nom} ${lot * MAX_IMAGES + i + 1}`)))
      .then((f) => actif && setFichiers(f))
      .catch(() => actif && setErreur(true));
    return () => { actif = false; };
  }, [vues, item.nom, lot]);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage("Prompt copié. Passe à l'étape 2.");
    } catch {
      setMessage("Copie impossible : sélectionne le texte ci-dessous et copie-le.");
    }
  };
  const partagePossible = Boolean(fichiers && navigator.canShare?.({ files: fichiers }));
  const partager = async () => {
    try {
      await navigator.share({ files: fichiers });
    } catch (e) {
      if (e.name !== "AbortError") setMessage("Partage impossible ici : utilise « Télécharger les images ».");
    }
  };
  const telecharger = () => {
    fichiers.forEach((f, i) => setTimeout(() => telechargerBlob(f, f.name), i * 400));
    setMessage("Images téléchargées. Joins-les dans Gemini, puis colle le prompt.");
  };

  const bouton = "w-full min-h-12 rounded-xl px-4 py-3 text-base font-bold disabled:opacity-50";
  return (
    <Modal onClose={onClose} titre="Refaire avec Gemini">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-black" style={{ color: NAVY }}>Refaire avec Gemini : {item.nom}</h3>
          <button onClick={onClose} className="text-gray-500 text-2xl leading-none px-2" aria-label="Fermer">×</button>
        </div>
        {nbLots > 1 && (
          <label className="block mt-3">
            <span className="text-sm font-bold text-gray-700">Gemini accepte {MAX_IMAGES} images à la fois</span>
            <select value={lot} onChange={(e) => { setLot(Number(e.target.value)); setMessage(""); }} className="mt-1 w-full min-h-12 border border-gray-400 rounded-xl px-3 text-base">
              {Array.from({ length: nbLots }, (_, i) => (
                <option key={i} value={i}>{`Images ${i * MAX_IMAGES + 1} à ${Math.min((i + 1) * MAX_IMAGES, dessins.length)}`}</option>
              ))}
            </select>
          </label>
        )}
        <div className="mt-4 grid gap-2">
          <button onClick={copier} className={`${bouton} text-white`} style={{ background: NAVY }}>1. Copier le prompt</button>
          {(partagePossible || !fichiers) && !erreur && (
            <button onClick={partager} disabled={!fichiers} className={`${bouton} text-white`} style={{ background: NAVY }}>
              {fichiers ? `2. Envoyer ${fichiers.length > 1 ? `les ${fichiers.length} images` : "l'image"} vers Gemini` : "Préparation des images…"}
            </button>
          )}
          <button onClick={telecharger} disabled={!fichiers} className={`${bouton} border border-gray-400 text-gray-800`}>
            {partagePossible || !fichiers ? "Ou télécharger les images" : "2. Télécharger les images"}
          </button>
        </div>
        {erreur && <p className="mt-3 text-sm font-bold text-red-700">Images indisponibles. Vérifie ta connexion, puis rouvre cette fenêtre.</p>}
        {message && <p className="mt-3 text-sm font-bold text-gray-800" role="status">{message}</p>}
        <p className="mt-3 text-sm text-gray-700">3. Dans Gemini, colle le prompt et envoie. Écris ensuite « suivante » pour chaque nouvelle vue.</p>
        <textarea readOnly value={prompt} rows={8} aria-label="Prompt pour Gemini" className="mt-3 w-full border border-gray-300 rounded-xl p-3 text-sm" />
      </div>
    </Modal>
  );
}
