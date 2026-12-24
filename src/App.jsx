import { Routes, Route } from "react-router-dom";
import { useDonnees } from "./context/DataContext";
import Belt from "./components/Belt";
import Header from "./components/Header";
import Home from "./pages/Home";
import GuidePage from "./pages/GuidePage";
import GradePage from "./pages/GradePage";
import Lexique from "./pages/Lexique";
import CodeMoral from "./pages/CodeMoral";

export default function App() {
  const { data, erreurChargement, brouillonPerime, abandonnerBrouillon, exporterSauvegardeComplete } = useDonnees();

  if (erreurChargement) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100 p-6 text-center">
        <p className="text-gray-600">
          Impossible de charger les données de l'application. Vérifie ta connexion et recharge la page.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100">
        <div className="text-center">
          <Belt couleurs={["#111"]} w={140} h={24} />
          <p className="mt-4 text-gray-500 font-semibold animate-pulse">Ouverture du dojo…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#F2F1EC" }}>
      <Header />
      {brouillonPerime && (
        <div className="no-print bg-amber-100 border-b border-amber-300 px-4 py-3 text-sm text-amber-950">
          <div className="max-w-3xl mx-auto flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="flex-1 min-w-60">Une nouvelle version des guides est en ligne, mais cet appareil affiche encore ton ancien brouillon.</p>
            <button onClick={exporterSauvegardeComplete} className="font-bold underline">Sauvegarder le brouillon</button>
            <button
              onClick={() => window.confirm("Remplacer le brouillon de cet appareil par la version en ligne ? Les modifications non publiées seront perdues.") && abandonnerBrouillon()}
              className="px-3 py-1.5 rounded-full font-bold bg-amber-950 text-white"
            >
              Afficher la nouvelle version
            </button>
          </div>
        </div>
      )}
      <main className="conteneur-page max-w-3xl mx-auto px-4 py-5 pb-24">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/guide/:guideId" element={<GuidePage />} />
          <Route path="/guide/:guideId/grade/:gradeId" element={<GradePage />} />
          <Route path="/lexique" element={<Lexique />} />
          <Route path="/code-moral" element={<CodeMoral />} />
        </Routes>
      </main>
      <footer className="no-print pb-6 text-center text-xs text-gray-600">Version du {__DATE_VERSION__}</footer>
    </div>
  );
}
