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
  const { data, erreurChargement } = useDonnees();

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
      <main className="conteneur-page max-w-3xl mx-auto px-4 py-5 pb-24">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/guide/:guideId" element={<GuidePage />} />
          <Route path="/guide/:guideId/grade/:gradeId" element={<GradePage />} />
          <Route path="/lexique" element={<Lexique />} />
          <Route path="/code-moral" element={<CodeMoral />} />
        </Routes>
      </main>
    </div>
  );
}
