import { useNavigate } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import { NAVY, RED } from "../lib/constants";

export default function CodeMoral() {
  const { data } = useDonnees();
  const navigate = useNavigate();

  return (
    <>
      <button onClick={() => navigate("/")} className="text-sm font-bold text-gray-500 mb-3">← Accueil</button>
      <h2 className="text-2xl font-black tracking-tight mb-4" style={{ color: NAVY }}>Le code moral</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {data.codeMoral.map((v, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="font-black uppercase tracking-wide" style={{ color: RED }}>{v.t}</p>
            <p className="text-sm text-gray-600 italic mt-1">{v.d}</p>
          </div>
        ))}
      </div>
    </>
  );
}
