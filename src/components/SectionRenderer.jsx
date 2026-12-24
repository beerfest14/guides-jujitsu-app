import QuizList from "./QuizList";
import { useDonnees } from "../context/DataContext";
import { NAVY, RED } from "../lib/constants";

// Affiche une section d'un grade (critères, chutes/techniques, quiz, ou texte),
// avec les contrôles d'édition en mode admin.
export default function SectionRenderer({ section: s, admin, onOpenItem, onEditItem, onMoveItem, onEditMeta, onDeleteSection, onEditListe }) {
  const { resoudreSrc } = useDonnees();

  const entete = (
    <div className="flex items-center justify-between gap-2 mb-2">
      <h3 className="font-black text-sm uppercase tracking-wide" style={{ color: NAVY }}>
        {s.titre} {s.points != null && <span className="ml-1 text-white text-xs px-2 py-0.5 rounded-full" style={{ background: RED }}>/ {s.points} pts</span>}
      </h3>
      {admin && (
        <div className="flex gap-1 shrink-0 no-print">
          {s.type === "items" && (
            <button onClick={() => onEditItem(s, null)} className="text-xs px-2 py-1 rounded-lg text-white font-bold" style={{ background: NAVY }}>+ Technique</button>
          )}
          <button onClick={() => onEditMeta(s)} className="text-xs px-2 py-1 rounded-lg border border-gray-300 font-bold">✎</button>
          <button onClick={() => onDeleteSection(s)} className="text-xs px-2 py-1 rounded-lg border border-red-300 text-red-600 font-bold">🗑</button>
        </div>
      )}
    </div>
  );

  if (s.type === "criteres") {
    return (
      <div className="mb-6">
        {entete}
        <ul className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {s.contenu.map((c, i) => (
            <li key={i} className="px-3 py-2 text-sm text-gray-700 flex gap-2"><span style={{ color: RED }}>▸</span>{c}</li>
          ))}
        </ul>
        {admin && <button onClick={() => onEditListe(s)} className="mt-1 text-xs text-gray-500 underline no-print">Modifier la liste</button>}
      </div>
    );
  }

  if (s.type === "quiz") {
    return (
      <div className="mb-6">
        {entete}
        <QuizList contenu={s.contenu} />
        {admin && <button onClick={() => onEditListe(s)} className="mt-1 text-xs text-gray-500 underline no-print">Modifier le quiz</button>}
      </div>
    );
  }

  if (s.type === "texte") {
    return (
      <div className="mb-6">
        {entete}
        <div className="bg-white rounded-xl border border-gray-200 p-3 text-sm text-gray-700 whitespace-pre-line">{s.contenu}</div>
        {admin && <button onClick={() => onEditListe(s)} className="mt-1 text-xs text-gray-500 underline no-print">Modifier le texte</button>}
      </div>
    );
  }

  // items
  return (
    <div className="mb-6">
      {entete}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {s.contenu.map((it) => (
          <div key={it.id} className="relative">
            <button onClick={() => onOpenItem(it)} className="w-full text-left bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-400 transition-colors">
              {it.images && it.images.length > 0 ? (
                <img src={resoudreSrc(it.images.includes(it.vignette) ? it.vignette : it.images[0])} alt="" loading="lazy" className="aspect-square w-full object-contain bg-white p-1" />
              ) : (
                <div className="aspect-square w-full flex items-center justify-center text-3xl font-black text-white" style={{ background: `linear-gradient(135deg, ${NAVY}, #33477e)` }}>
                  {it.nom.charAt(0)}
                </div>
              )}
              <div className="p-2">
                <p className="text-sm font-bold leading-tight" style={{ color: NAVY }}>{it.nom}</p>
                {it.fr && <p className="text-xs text-gray-500 leading-tight mt-0.5 line-clamp-2">{it.fr}</p>}
                <p className="mt-1 flex gap-2 text-xs">
                  {it.images?.length > 0 && <span className="text-gray-500">{it.images.length} vue{it.images.length > 1 ? "s" : ""}</span>}
                  {it.video && <span className="font-bold" style={{ color: RED }}>▶ vidéo</span>}
                </p>
              </div>
            </button>
            {admin && (
              <div className="absolute top-1 right-1 flex gap-1 no-print">
                <button onClick={() => onMoveItem(s, it.id, -1)} className="w-6 h-6 rounded bg-white/90 border text-xs font-bold" title="Monter">↑</button>
                <button onClick={() => onMoveItem(s, it.id, +1)} className="w-6 h-6 rounded bg-white/90 border text-xs font-bold" title="Descendre">↓</button>
                <button onClick={() => onEditItem(s, it)} className="w-6 h-6 rounded text-white text-xs font-bold" style={{ background: NAVY }} title="Modifier">✎</button>
              </div>
            )}
          </div>
        ))}
        {s.contenu.length === 0 && <p className="text-sm text-gray-400 italic col-span-2">Section vide.</p>}
      </div>
    </div>
  );
}
