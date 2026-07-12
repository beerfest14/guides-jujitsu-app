import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import Belt from "../components/Belt";
import Chip from "../components/Chip";
import ItemModal from "../components/ItemModal";
import { NAVY, RED } from "../lib/constants";

// Recherche globale par nom japonais ou traduction française, tous guides confondus.
function rechercherTechniques(data, q) {
  const requete = q.trim().toLowerCase();
  if (requete.length < 2) return null;
  const resultats = [];
  data.guides.forEach((g) => g.grades.forEach((gr) => gr.sections.forEach((s) => {
    if (s.type === "items") s.contenu.forEach((it) => {
      if (it.nom.toLowerCase().includes(requete) || (it.fr || "").toLowerCase().includes(requete)) {
        resultats.push({ guide: g, grade: gr, section: s, item: it });
      }
    });
  })));
  return resultats.slice(0, 40);
}

export default function Home() {
  const { data } = useDonnees();
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");
  const [itemOuvert, setItemOuvert] = useState(null);
  const resultats = rechercherTechniques(data, recherche);

  return (
    <>
      <input
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        placeholder="🔍 Rechercher une technique (ex : o-goshi, fauchage…)"
        className="w-full bg-white border border-gray-300 rounded-2xl px-4 py-3 text-sm shadow-sm"
        aria-label="Rechercher une technique"
      />
      {resultats ? (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-bold text-gray-500 uppercase">{resultats.length} résultat{resultats.length > 1 ? "s" : ""}</p>
          {resultats.map((r, i) => (
            <button key={i} onClick={() => setItemOuvert(r.item)} className="w-full text-left bg-white rounded-xl border border-gray-200 p-3 hover:border-gray-400">
              <p className="font-bold" style={{ color: NAVY }}>{r.item.nom}</p>
              {r.item.fr && <p className="text-xs text-gray-500">{r.item.fr}</p>}
              <p className="text-xs mt-1"><span className="font-semibold" style={{ color: RED }}>{r.guide.nom}</span> · {r.grade.nom} · {r.section.titre}</p>
            </button>
          ))}
          {resultats.length === 0 && <p className="text-sm text-gray-400 italic">Aucune technique trouvée.</p>}
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            {data.guides.map((g) => (
              <button key={g.id} onClick={() => navigate(`/guide/${g.id}`)} className="text-left bg-white rounded-2xl border border-gray-200 p-4 hover:border-gray-400 shadow-sm transition-colors">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black tracking-tight" style={{ color: NAVY }}>{g.nom}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">{g.sousTitre}</p>
                    <p className="text-xs font-bold mt-2" style={{ color: RED }}>{g.grades.length} grades →</p>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    {g.grades.slice(0, 4).map((gr) => <Belt key={gr.id} couleurs={gr.couleurs} w={64} h={10} />)}
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Chip onClick={() => navigate("/code-moral")}>Code moral</Chip>
            <Chip onClick={() => navigate("/lexique")}>Lexique japonais</Chip>
          </div>
        </>
      )}
      {itemOuvert && <ItemModal item={itemOuvert} onClose={() => setItemOuvert(null)} />}
    </>
  );
}
