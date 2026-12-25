import { useNavigate } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import { nid } from "../lib/id";
import { NAVY, RED } from "../lib/constants";

// Menu « Planches complètes » de l'accueil.
export default function MenuPlanches() {
  const { data, admin, mutate } = useDonnees();
  const navigate = useNavigate();
  const planches = data.planches || [];
  if (!planches.length && !admin) return null;

  const ajouter = () => {
    const nom = window.prompt("Nom de la nouvelle planche :")?.trim();
    if (!nom) return;
    const id = nid();
    mutate((d) => { (d.planches ||= []).push({ id, nom, jp: "", texte: "", numerotation: "", grandes: [], groupes: [] }); });
    navigate(`/planche/${id}`);
  };

  return (
    <section className="mt-6" aria-labelledby="titre-planches">
      <div className="flex items-center justify-between gap-3 mb-2">
        <h2 id="titre-planches" className="text-xl font-black tracking-tight" style={{ color: NAVY }}>Planches complètes</h2>
        {admin && <button onClick={ajouter} className="min-h-10 px-3 rounded-full text-sm text-white font-bold" style={{ background: NAVY }}>+ Planche</button>}
      </div>
      <ul className="bg-white rounded-2xl border border-gray-200 shadow-sm divide-y divide-gray-200 overflow-hidden">
        {planches.map((p) => {
          const nb = p.groupes.reduce((n, g) => n + g.techniques.length, 0);
          return (
            <li key={p.id}>
              <button onClick={() => navigate(`/planche/${p.id}`)} className="w-full min-h-14 px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-stone-50">
                <span className="min-w-0">
                  <span className="block font-bold leading-tight" style={{ color: NAVY }}>{p.nom}</span>
                  {p.jp && <span className="block text-sm text-gray-600 leading-tight mt-0.5">{p.jp}</span>}
                </span>
                <span className="shrink-0 text-sm font-bold" style={{ color: RED }}>{nb > 0 ? `${nb} techniques →` : "Voir →"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
