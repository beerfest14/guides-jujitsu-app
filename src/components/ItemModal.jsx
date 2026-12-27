import { useState } from "react";
import Modal from "./Modal";
import ImageZoom from "./ImageZoom";
import LecteurVideo from "./LecteurVideo";
import GeminiModal from "./GeminiModal";
import Explication from "./Explication";
import Defense from "./Defense";
import Facettes from "./Facettes";
import { useDonnees } from "../context/DataContext";
import { trouverExplication } from "../lib/explications";
import { trouverDefense } from "../lib/facettes";
import { estDessin } from "../lib/gemini";
import { NAVY } from "../lib/constants";

// Fiche technique en lecture : nom japonais, traduction, images séquentielles
// légendées et zoomables (lazy loading), vidéo optionnelle.
export default function ItemModal({ item, onClose }) {
  const { data, resoudreSrc, admin } = useDonnees();
  const [gemini, setGemini] = useState(false);
  const [indexZoom, setIndexZoom] = useState(null);
  const images = (item.images || [])
    .map((ref, i) => ({ src: resoudreSrc(ref), legende: item.legendes?.[ref] || `Vue ${i + 1}` }))
    .filter((im) => im.src);

  if (gemini) return <GeminiModal item={item} onClose={() => setGemini(false)} />;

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
        {(trouverDefense(data, item) || trouverExplication(data, item)) && images.length > 0 && (
          <button onClick={() => document.getElementById("comment-faire")?.scrollIntoView({ behavior: "smooth" })} className="mt-3 mr-2 min-h-11 px-4 rounded-full text-sm font-bold text-white" style={{ background: NAVY }}>Comment faire ↓</button>
        )}
        {admin && item.images?.some(estDessin) && (
          <button onClick={() => setGemini(true)} className="mt-3 min-h-11 px-4 rounded-full border border-gray-400 text-sm font-bold text-gray-800">Refaire ces dessins avec Gemini</button>
        )}
        {images.length > 0 ? (
          <div className={`mt-4 grid gap-3 ${images.length === 1 ? "" : "sm:grid-cols-2"}`}>
            {images.map((im, i) => (
              <button key={i} onClick={() => setIndexZoom(i)} className="text-left" aria-label={`Agrandir : ${im.legende}`}>
                <img
                  src={im.src}
                  alt={`${item.nom} : ${im.legende}`}
                  loading="lazy"
                  className={`w-full bg-white rounded-xl border border-gray-200 cursor-zoom-in object-contain ${images.length === 1 ? "max-h-[70vh]" : ""}`}
                />
                <span className="mt-1 block text-base font-bold text-gray-700 leading-snug">{im.legende}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-500 italic">Pas encore de photo pour cette technique.</p>
        )}
        <Defense item={item} id="comment-faire" />
        {!item.defense && <Explication item={item} id="comment-faire" />}
        <Facettes item={item} />
        {item.video && <LecteurVideo url={item.video} titre={item.nom} apercu={images.length < 3} />}
      </div>
      {indexZoom !== null && (
        <ImageZoom images={images} indexInitial={indexZoom} alt={item.nom} onClose={() => setIndexZoom(null)} />
      )}
    </Modal>
  );
}
