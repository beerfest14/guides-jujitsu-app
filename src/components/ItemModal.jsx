import { useState } from "react";
import Modal from "./Modal";
import ImageZoom from "./ImageZoom";
import { useDonnees } from "../context/DataContext";
import { NAVY, RED } from "../lib/constants";

// Fiche technique en lecture : nom japonais, traduction, images séquentielles
// zoomables (lazy loading), lien vidéo optionnel.
export default function ItemModal({ item, onClose }) {
  const { resoudreSrc } = useDonnees();
  const [indexZoom, setIndexZoom] = useState(null);
  const images = (item.images || []).map(resoudreSrc).filter(Boolean);

  return (
    <Modal onClose={onClose} wide titre={item.nom}>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-2xl font-black tracking-tight" style={{ color: NAVY }}>{item.nom}</h3>
            {item.fr && <p className="text-gray-600 italic mt-0.5">{item.fr}</p>}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl leading-none px-2" aria-label="Fermer">×</button>
        </div>
        {images.length > 0 ? (
          <div className="mt-4 space-y-3">
            {images.map((src, i) => (
              <button key={i} onClick={() => setIndexZoom(i)} className="block w-full">
                <img
                  src={src}
                  alt={`${item.nom} — étape ${i + 1}`}
                  loading="lazy"
                  className="w-full rounded-xl border border-gray-200 cursor-zoom-in"
                />
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-400 italic">Pas encore d'illustration pour cette technique.</p>
        )}
        {item.video && (
          <a href={item.video} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full text-white font-bold text-sm" style={{ background: RED }}>
            ▶ Voir la vidéo
          </a>
        )}
      </div>
      {indexZoom !== null && (
        <ImageZoom images={images} indexInitial={indexZoom} alt={item.nom} onClose={() => setIndexZoom(null)} />
      )}
    </Modal>
  );
}
