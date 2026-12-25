import { useRef, useState } from "react";
import Modal from "./Modal";
import { useDonnees } from "../context/DataContext";
import { compresserImage } from "../lib/imageUtils";
import { THEMES } from "../lib/themes";
import { NAVY } from "../lib/constants";

// Édition (admin) d'une fiche technique : nom, traduction, vidéo, photos,
// et emplacement (guide / grade / section) pour pouvoir la déplacer.
// Sans `location` (technique propre à une planche), l'emplacement est masqué.
export default function ItemEditor({ initial, guides, location, onSave, onDelete, onClose }) {
  const { resoudreSrc, ajouterImage } = useDonnees();
  const [nom, setNom] = useState(initial?.nom || "");
  const [fr, setFr] = useState(initial?.fr || "");
  const [video, setVideo] = useState(initial?.video || "");
  const [theme, setTheme] = useState(initial?.theme || "");
  const [images, setImages] = useState(initial?.images ? [...initial.images] : []);
  const [urlImg, setUrlImg] = useState("");
  const [tampon, setTampon] = useState(false);
  const [dest, setDest] = useState(location);
  const fileRef = useRef(null);
  const guide = guides?.find((g) => g.id === dest?.guideId);
  const grade = guide?.grades.find((gr) => gr.id === dest?.gradeId);

  const ajouterFichiers = async (fichiers) => {
    for (const f of Array.from(fichiers)) {
      setImages((im) => [...im, "PENDING"]);
      try {
        const { id, blob, extension } = await compresserImage(f, { tampon });
        const clef = `${id}.${extension}`;
        await ajouterImage(clef, blob);
        setImages((im) => { const i = im.lastIndexOf("PENDING"); const copie = [...im]; copie[i] = `brouillon:${clef}`; return copie; });
      } catch {
        setImages((im) => { const i = im.lastIndexOf("PENDING"); return im.filter((_, j) => j !== i); });
      }
    }
  };

  return (
    <Modal onClose={onClose} wide titre={initial ? "Modifier la technique" : "Nouvelle technique"}>
      <div className="p-5 space-y-4">
        <h3 className="text-xl font-black" style={{ color: NAVY }}>{initial ? "Modifier la technique" : "Nouvelle technique"}</h3>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase">Nom (japonais ou savoir-faire)</label>
          <input value={nom} onChange={(e) => setNom(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="Ex : O-goshi" />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase">Traduction / description</label>
          <input value={fr} onChange={(e) => setFr(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="Ex : Grande bascule de hanche" />
        </div>
        <label className="block">
          <span className="text-xs font-bold text-gray-500 uppercase">Thème dans la recherche</span>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2">
            <option value="">Automatique</option>
            {THEMES.map((t) => <option key={t.id} value={t.id}>{`${t.nom} · ${t.jp}`}</option>)}
          </select>
        </label>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase">Lien vidéo (optionnel)</label>
          <input value={video} onChange={(e) => setVideo(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="https://youtube.com/…" />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase">Images ({images.length})</label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {images.map((src, i) => (
              <div key={i} className="relative">
                {src === "PENDING" ? (
                  <div className="h-20 rounded-lg bg-gray-100 animate-pulse" />
                ) : (
                  <img src={resoudreSrc(src)} alt="" className="h-20 w-full object-contain bg-white rounded-lg border" />
                )}
                <button onClick={() => setImages((im) => im.filter((_, j) => j !== i))} className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-5 h-5 text-xs font-bold" aria-label="Retirer cette image">×</button>
                {i > 0 && (
                  <button onClick={() => setImages((im) => { const c = [...im]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c; })} className="absolute bottom-1 left-1 bg-white border rounded w-6 h-6 text-xs font-bold" aria-label="Avancer cette image">←</button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2 items-center">
            <button onClick={() => fileRef.current?.click()} className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-semibold hover:bg-gray-50">📷 Ajouter des photos</button>
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && ajouterFichiers(e.target.files)} />
            <input value={urlImg} onChange={(e) => setUrlImg(e.target.value)} placeholder="ou coller une URL d'image" className="flex-1 min-w-40 border border-gray-300 rounded-lg px-3 py-1.5 text-sm" />
            {urlImg && <button onClick={() => { setImages((im) => [...im, urlImg.trim()]); setUrlImg(""); }} className="px-3 py-1.5 rounded-lg text-white text-sm font-bold" style={{ background: NAVY }}>Ajouter</button>}
          </div>
          <label className="mt-2 flex items-start gap-2 text-sm">
            <input type="checkbox" checked={tampon} onChange={(e) => setTampon(e.target.checked)} className="mt-1" />
            <span>Ajouter le logo du club sous les prochaines photos <span className="text-gray-500">(seulement pour les photos prises par le club)</span></span>
          </label>
          <p className="text-xs text-gray-400 mt-1">Les photos sont compressées et converties en WebP automatiquement.</p>
        </div>
        {location && <div className="border-t pt-3">
          <label className="text-xs font-bold text-gray-500 uppercase">Emplacement (déplacer la technique)</label>
          <div className="mt-1 grid gap-2">
            <select value={dest.guideId} onChange={(e) => { const g = guides.find((x) => x.id === e.target.value); setDest({ guideId: g.id, gradeId: g.grades[0].id, sectionId: g.grades[0].sections.find((s) => s.type === "items")?.id || g.grades[0].sections[0].id }); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              {guides.map((g) => <option key={g.id} value={g.id}>{g.nom}</option>)}
            </select>
            <select value={dest.gradeId} onChange={(e) => { const gr = guide.grades.find((x) => x.id === e.target.value); setDest((d) => ({ ...d, gradeId: gr.id, sectionId: gr.sections.find((s) => s.type === "items")?.id || gr.sections[0].id })); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              {guide?.grades.map((gr) => <option key={gr.id} value={gr.id}>{gr.nom}</option>)}
            </select>
            <select value={dest.sectionId} onChange={(e) => setDest((d) => ({ ...d, sectionId: e.target.value }))} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              {grade?.sections.filter((s) => s.type === "items").map((s) => <option key={s.id} value={s.id}>{s.titre}</option>)}
            </select>
          </div>
        </div>}
        <div className="flex gap-2 pt-2">
          <button
            onClick={() => nom.trim() && onSave({ nom: nom.trim(), fr: fr.trim(), video: video.trim(), theme: theme || undefined, images: images.filter((x) => x !== "PENDING") }, dest)}
            disabled={!nom.trim()}
            className="flex-1 py-2.5 rounded-xl text-white font-bold disabled:opacity-40"
            style={{ background: NAVY }}
          >
            Enregistrer
          </button>
          {initial && onDelete && (
            <button onClick={() => window.confirm("Supprimer cette technique ?") && onDelete()} className="px-4 py-2.5 rounded-xl bg-red-600 text-white font-bold">Supprimer</button>
          )}
        </div>
      </div>
    </Modal>
  );
}
