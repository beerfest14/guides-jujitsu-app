import { useNavigate, useParams } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import Belt from "../components/Belt";
import { trouverGuide, nouveauGrade } from "../lib/dataHelpers";
import { NAVY } from "../lib/constants";

export default function GuidePage() {
  const { guideId } = useParams();
  const { data, admin, mutate } = useDonnees();
  const navigate = useNavigate();
  const guide = trouverGuide(data, guideId);

  if (!guide) return <p className="text-sm text-gray-400 italic">Guide introuvable.</p>;

  const deplacerGrade = (index, direction) => mutate((d) => {
    const g = trouverGuide(d, guideId);
    const j = index + direction;
    if (j < 0 || j >= g.grades.length) return;
    [g.grades[index], g.grades[j]] = [g.grades[j], g.grades[index]];
  });

  const ajouterGrade = () => {
    const nom = window.prompt("Nom du nouveau grade (ex : Jaune-Orange) :");
    if (!nom) return;
    mutate((d) => { trouverGuide(d, guideId).grades.push(nouveauGrade(nom, "", ["#CCCCCC"], [])); });
  };

  return (
    <>
      <button onClick={() => navigate("/")} className="text-sm font-bold text-gray-500 mb-3">← Accueil</button>
      <h2 className="text-2xl font-black tracking-tight mb-1" style={{ color: NAVY }}>{guide.nom}</h2>
      <p className="text-sm text-gray-500 mb-4">{guide.sousTitre}</p>
      <div className="space-y-2">
        {guide.grades.map((gr, i) => (
          <div key={gr.id} className="flex items-center gap-2">
            <button onClick={() => navigate(`/guide/${guide.id}/grade/${gr.id}`)} className="flex-1 flex items-center gap-3 bg-white rounded-2xl border border-gray-200 p-3 hover:border-gray-400 transition-colors">
              <Belt couleurs={gr.couleurs} />
              <div className="text-left">
                <p className="font-black" style={{ color: NAVY }}>{gr.nom}</p>
                {gr.sousTitre && <p className="text-xs text-gray-500">{gr.sousTitre}</p>}
              </div>
              <span className="ml-auto text-gray-300 font-black">›</span>
            </button>
            {admin && (
              <div className="flex flex-col gap-1 no-print">
                <button onClick={() => deplacerGrade(i, -1)} className="w-7 h-7 rounded bg-white border text-xs font-bold">↑</button>
                <button onClick={() => deplacerGrade(i, +1)} className="w-7 h-7 rounded bg-white border text-xs font-bold">↓</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {admin && (
        <button onClick={ajouterGrade} className="mt-3 w-full py-2.5 rounded-xl border-2 border-dashed border-gray-300 text-sm font-bold text-gray-500 hover:border-gray-500 no-print">
          + Ajouter un grade
        </button>
      )}
    </>
  );
}
