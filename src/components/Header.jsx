import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import { NAVY, RED } from "../lib/constants";
import PasswordModal from "./PasswordModal";
import ChangerMotDePasseModal from "./ChangerMotDePasseModal";

export default function Header() {
  const { data, admin, deconnecterAdmin, aUnBrouillon, preparerPublication, exporterSauvegardeComplete, importerSauvegarde, abandonnerBrouillon } = useDonnees();
  const navigate = useNavigate();
  const [askPwd, setAskPwd] = useState(false);
  const [changerPwd, setChangerPwd] = useState(false);
  const [message, setMessage] = useState("");
  const importRef = useRef(null);

  const flashMessage = (texte) => { setMessage(texte); setTimeout(() => setMessage(""), 4000); };

  const surImporter = async (fichier) => {
    try {
      await importerSauvegarde(fichier);
      flashMessage("Sauvegarde restaurée ✓ — pense à « Préparer la publication » si tu veux la mettre en ligne.");
    } catch (e) {
      window.alert("Fichier de sauvegarde invalide : " + e.message);
    }
  };

  return (
    <header className="text-white no-print" style={{ background: NAVY }}>
      <div className="conteneur-page max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <button onClick={() => navigate("/")} className="text-left flex items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}logo-club.png`}
            alt=""
            className="h-10 w-10 sm:h-12 sm:w-12 object-contain shrink-0"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
          <div>
            <p className="text-xs font-bold tracking-widest uppercase opacity-70">Depuis 1996</p>
            <h1 className="font-black leading-tight text-lg sm:text-xl tracking-tight">{data.clubName}</h1>
          </div>
        </button>
        <button
          onClick={() => (admin ? deconnecterAdmin() : setAskPwd(true))}
          className={`shrink-0 text-xs font-bold px-3 py-2 rounded-full border ${admin ? "bg-white" : "border-white/40 text-white/80 hover:border-white"}`}
          style={admin ? { color: NAVY } : {}}
        >
          {admin ? "Quitter l'admin" : "🔒 Admin"}
        </button>
      </div>

      {admin && (
        <div className="border-t border-white/15" style={{ background: "#16224a" }}>
          <div className="conteneur-page max-w-3xl mx-auto px-4 py-2 flex flex-wrap items-center gap-2 text-xs">
            <button onClick={preparerPublication} className="px-3 py-1.5 rounded-full font-bold text-white" style={{ background: RED }}>
              📦 Préparer la publication
            </button>
            <button onClick={exporterSauvegardeComplete} className="px-3 py-1.5 rounded-full font-bold bg-white/10 text-white hover:bg-white/20">
              Exporter la sauvegarde complète
            </button>
            <button onClick={() => importRef.current?.click()} className="px-3 py-1.5 rounded-full font-bold bg-white/10 text-white hover:bg-white/20">
              Restaurer une sauvegarde
            </button>
            <input ref={importRef} type="file" accept=".json" className="hidden" onChange={(e) => e.target.files?.[0] && surImporter(e.target.files[0])} />
            <button onClick={() => setChangerPwd(true)} className="px-3 py-1.5 rounded-full font-bold bg-white/10 text-white hover:bg-white/20">
              Mot de passe
            </button>
            {aUnBrouillon && (
              <button
                onClick={() => window.confirm("Abandonner les modifications non publiées ? Cette action est irréversible.") && abandonnerBrouillon()}
                className="px-3 py-1.5 rounded-full font-bold bg-white/10 text-amber-200 hover:bg-white/20"
              >
                Abandonner le brouillon
              </button>
            )}
            {aUnBrouillon && <span className="text-amber-300 font-bold">● Modifications non publiées</span>}
            {message && <span className="text-emerald-300 font-bold">{message}</span>}
          </div>
        </div>
      )}

      {askPwd && (
        <PasswordModal
          onClose={() => setAskPwd(false)}
          onSuccess={() => setAskPwd(false)}
        />
      )}
      {changerPwd && <ChangerMotDePasseModal onClose={() => setChangerPwd(false)} />}
    </header>
  );
}
