import { useNavigate } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import Belt from "../components/Belt";
import Chip from "../components/Chip";
import RechercheTechniques from "../components/RechercheTechniques";
import MenuPlanches from "../components/MenuPlanches";
import { NAVY, RED } from "../lib/constants";

export default function Home() {
  const { data } = useDonnees();
  const navigate = useNavigate();

  return (
    <RechercheTechniques>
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
      <MenuPlanches />
      <div className="mt-5 flex flex-wrap gap-2">
        <Chip onClick={() => navigate("/code-moral")}>Code moral</Chip>
        <Chip onClick={() => navigate("/lexique")}>Lexique japonais</Chip>
      </div>
    </RechercheTechniques>
  );
}
