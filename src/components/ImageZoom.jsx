import { useEffect, useState } from "react";

// Visionneuse plein écran pour les images séquentielles d'une technique.
// Navigation clavier : flèches gauche/droite, Échap pour fermer.
export default function ImageZoom({ images, indexInitial, alt, onClose }) {
  const [index, setIndex] = useState(indexInitial);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") setIndex((i) => Math.min(images.length - 1, i + 1));
      else if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [images.length, onClose]);

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 flex flex-col" onClick={onClose}>
      <div className="flex items-center justify-between text-white p-3 text-sm">
        <span>{alt} — étape {index + 1} / {images.length}</span>
        <button onClick={onClose} className="text-2xl leading-none px-2" aria-label="Fermer">×</button>
      </div>
      <div
        className="flex-1 flex items-center justify-center overflow-auto p-2"
        onClick={(e) => { e.stopPropagation(); setZoom((z) => !z); }}
      >
        <img
          src={images[index]}
          alt={`${alt} — étape ${index + 1}`}
          className={zoom ? "max-w-none cursor-zoom-out" : "max-w-full max-h-full cursor-zoom-in object-contain"}
          style={zoom ? { width: "auto", height: "auto", transform: "scale(2)", transformOrigin: "center" } : {}}
        />
      </div>
      {images.length > 1 && (
        <div className="flex items-center justify-center gap-6 text-white p-3" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0} className="px-4 py-2 rounded-full bg-white/10 disabled:opacity-30 font-bold">← Précédent</button>
          <button onClick={() => setIndex((i) => Math.min(images.length - 1, i + 1))} disabled={index === images.length - 1} className="px-4 py-2 rounded-full bg-white/10 disabled:opacity-30 font-bold">Suivant →</button>
        </div>
      )}
    </div>
  );
}
