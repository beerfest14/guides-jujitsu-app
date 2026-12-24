import { useMemo, useState } from "react";
import { useDonnees } from "../context/DataContext";
import ItemModal from "./ItemModal";
import { THEMES, trouverTheme, construireIndex, filtrer } from "../lib/themes";
import { NAVY, RED } from "../lib/constants";

const VIDE = { theme: "", type: "", lieu: "", texte: "" };

function Liste({ label, valeur, onChange, children }) {
  return (
    <label className="block min-w-0">
      <span className="text-sm font-bold text-gray-700">{label}</span>
      <select
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full min-h-12 bg-white border border-gray-400 rounded-xl px-3 py-2 text-base"
      >
        {children}
      </select>
    </label>
  );
}

// Recherche par listes déroulantes (thème, type, grade), avec recherche écrite
// tolérante aux fautes. `children` s'affiche tant qu'aucun choix n'est fait.
export default function RechercheTechniques({ children }) {
  const { data, resoudreSrc } = useDonnees();
  const [choix, setChoix] = useState(VIDE);
  const [itemOuvert, setItemOuvert] = useState(null);
  const index = useMemo(() => construireIndex(data), [data]);

  const { theme, type, lieu, texte } = choix;
  const actif = Boolean(theme || lieu || texte.trim().length >= 2);
  const resultats = actif ? filtrer(index, choix) : [];

  // Les listes n'affichent que des choix qui mènent à au moins une technique.
  const duGrade = filtrer(index, { lieu });
  const duTheme = duGrade.filter((e) => e.theme === theme);
  const types = Object.entries(trouverTheme(theme)?.types || {})
    .map(([id, nom]) => ({ id, nom, nb: duTheme.filter((e) => e.type === id).length }))
    .filter((t) => t.nb > 0);

  const changerLieu = (v) => setChoix((c) => {
    const reste = filtrer(index, { lieu: v, theme: c.theme });
    if (c.theme && reste.length === 0) return { ...c, lieu: v, theme: "", type: "" };
    return { ...c, lieu: v, type: reste.some((e) => e.type === c.type) ? c.type : "" };
  });

  return (
    <>
      <section className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm" aria-label="Trouver une technique">
        <div className="flex items-center justify-between gap-3 min-h-10">
          <h2 className="text-xl font-black tracking-tight" style={{ color: NAVY }}>Trouver une technique</h2>
          {(actif || texte) && (
            <button onClick={() => setChoix(VIDE)} className="shrink-0 min-h-10 px-3 rounded-full border border-gray-400 text-sm font-bold text-gray-700">Tout effacer</button>
          )}
        </div>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <Liste label="Thème" valeur={theme} onChange={(v) => setChoix((c) => ({ ...c, theme: v, type: "" }))}>
            <option value="">Choisir un thème…</option>
            {THEMES.map((t) => {
              const nb = duGrade.filter((e) => e.theme === t.id).length;
              return nb > 0 && <option key={t.id} value={t.id}>{`${t.nom} · ${t.jp} (${nb})`}</option>;
            })}
          </Liste>
          {types.length > 1 && (
            <Liste label="Type" valeur={type} onChange={(v) => setChoix((c) => ({ ...c, type: v }))}>
              <option value="">{`Tous les types (${duTheme.length})`}</option>
              {types.map((t) => <option key={t.id} value={t.id}>{`${t.nom} (${t.nb})`}</option>)}
            </Liste>
          )}
          <Liste label="Grade" valeur={lieu} onChange={changerLieu}>
            <option value="">Tous les grades</option>
            {data.guides.map((g) => (
              <optgroup key={g.id} label={g.nom}>
                <option value={g.id}>{`${g.nom} : tous les grades`}</option>
                {g.grades.map((gr) => <option key={gr.id} value={`${g.id}/${gr.id}`}>{gr.nom}</option>)}
              </optgroup>
            ))}
          </Liste>
          <label className="block min-w-0">
            <span className="text-sm font-bold text-gray-700">Ou écris un nom, même avec des fautes</span>
            <input
              type="search"
              value={texte}
              onChange={(e) => setChoix((c) => ({ ...c, texte: e.target.value }))}
              placeholder="Ex : o goshi, fauchage"
              className="mt-1 w-full min-h-12 bg-white border border-gray-400 rounded-xl px-3 py-2 text-base"
            />
          </label>
        </div>
      </section>

      {actif ? (
        <div className="mt-4">
          <p className="text-sm font-bold text-gray-600" role="status">
            {resultats.length === 0 ? "Aucune technique avec ces choix." : `${resultats.length} technique${resultats.length > 1 ? "s" : ""}`}
          </p>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {resultats.map((r) => {
              const { item } = r;
              const image = item.images?.length > 0 && resoudreSrc(item.images.includes(item.vignette) ? item.vignette : item.images[0]);
              const [premier] = lieu ? r.lieux.filter((l) => lieu.startsWith(l.guide.id) && (!lieu.includes("/") || lieu.endsWith(l.grade.id))) : r.lieux;
              return (
                <button key={r.id} onClick={() => setItemOuvert(item)} className="text-left bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-400 flex flex-col">
                  {image ? (
                    <img src={image} alt="" loading="lazy" className="aspect-square w-full object-contain bg-white p-1" />
                  ) : (
                    <span className="aspect-square w-full flex items-center justify-center text-3xl font-black text-white" style={{ background: NAVY }}>{item.nom.charAt(0)}</span>
                  )}
                  <span className="block p-2">
                    <span className="block text-sm font-bold leading-tight" style={{ color: NAVY }}>{item.nom}</span>
                    {item.fr && <span className="block text-xs text-gray-600 leading-tight mt-0.5">{item.fr}</span>}
                    <span className="block text-xs mt-1 font-semibold" style={{ color: RED }}>
                      {premier.guide.nom.replace(/^Guide /, "")} · {premier.grade.nom}{r.lieux.length > 1 && !lieu ? ` et ${r.lieux.length - 1} autre${r.lieux.length > 2 ? "s" : ""}` : ""}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : children}
      {itemOuvert && <ItemModal item={itemOuvert} onClose={() => setItemOuvert(null)} />}
    </>
  );
}
