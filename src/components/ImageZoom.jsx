import { useEffect, useRef, useState } from "react";

// Visionneuse plein écran pour les images séquentielles d'une technique.
// Navigation : flèches du clavier ou balayage du doigt, Échap pour fermer.
export default function ImageZoom({ images, indexInitial, alt, onClose }) {
  const [index, setIndex] = useState(indexInitial);
  const [zoom, setZoom] = useState(false);
  const departX = useRef(null);
  const cadre = useRef(null);
  const aller = (pas) => { setZoom(false); setIndex((i) => Math.max(0, Math.min(images.length - 1, i + pas))); };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") setIndex((i) => Math.min(images.length - 1, i + 1));
      else if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [images.length, onClose]);

  // Au zoom, on se place au milieu de l'image ; le doigt permet ensuite de se déplacer.
  useEffect(() => {
    const c = cadre.current;
    if (zoom && c) c.scrollTo((c.scrollWidth - c.clientWidth) / 2, (c.scrollHeight - c.clientHeight) / 2);
  }, [zoom]);

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 flex flex-col" onClick={onClose}>
      <div className="flex items-center justify-between text-white p-3 text-sm">
        <span><b>{alt}</b> · {images[index].legende} <span className="opacity-70">({index + 1}/{images.length})</span></span>
        <button onClick={onClose} className="text-2xl leading-none px-2" aria-label="Fermer">×</button>
      </div>
      <div
        ref={cadre}
        className="flex-1 min-h-0 flex overflow-auto p-2"
        onClick={(e) => { e.stopPropagation(); setZoom((z) => !z); }}
        onTouchStart={(e) => { departX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
        onTouchEnd={(e) => {
          if (zoom || departX.current === null) return;
          const dx = e.changedTouches[0].clientX - departX.current;
          if (Math.abs(dx) > 50) aller(dx < 0 ? 1 : -1);
        }}
      >
        <img
          src={images[index].src}
          alt={`${alt} : ${images[index].legende}`}
          className={zoom ? "max-w-none shrink-0 m-auto cursor-zoom-out" : "w-full h-full max-w-5xl m-auto cursor-zoom-in object-contain"}
          style={zoom ? { width: "220%" } : {}}
        />
      </div>
      {images.length > 1 && (
        <div className="flex items-center justify-center gap-6 text-white p-3" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => aller(-1)} disabled={index === 0} className="px-4 py-2 rounded-full bg-white/10 disabled:opacity-30 font-bold">← Précédent</button>
          <button onClick={() => aller(1)} disabled={index === images.length - 1} className="px-4 py-2 rounded-full bg-white/10 disabled:opacity-30 font-bold">Suivant →</button>
        </div>
      )}
    </div>
  );
}
