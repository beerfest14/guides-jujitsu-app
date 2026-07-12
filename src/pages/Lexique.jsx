import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import { NAVY } from "../lib/constants";

export default function Lexique() {
  const { data } = useDonnees();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const liste = data.lexique.filter((x) => !q.trim() || x.jp.toLowerCase().includes(q.toLowerCase()) || x.fr.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <button onClick={() => navigate("/")} className="text-sm font-bold text-gray-500 mb-3">← Accueil</button>
      <h2 className="text-2xl font-black tracking-tight mb-3" style={{ color: NAVY }}>Lexique japonais</h2>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="🔍 Chercher un mot…"
        className="w-full bg-white border border-gray-300 rounded-2xl px-4 py-2.5 text-sm mb-3"
        aria-label="Chercher un mot dans le lexique"
      />
      <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
        {liste.map((x, i) => (
          <div key={i} className="px-4 py-2.5 flex justify-between gap-3 text-sm">
            <span className="font-bold" style={{ color: NAVY }}>{x.jp}</span>
            <span className="text-gray-600 text-right">{x.fr}</span>
          </div>
        ))}
        {liste.length === 0 && <p className="p-4 text-sm text-gray-400 italic">Aucun mot trouvé.</p>}
      </div>
    </>
  );
}
