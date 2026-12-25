import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import ItemModal from "../components/ItemModal";
import ItemEditor from "../components/ItemEditor";
import ImageZoom from "../components/ImageZoom";
import ChoixTechniqueModal from "../components/ChoixTechniqueModal";
import { compresserImage } from "../lib/imageUtils";
import { NUMEROTATIONS, ficheDe, indexerFiches, numeroter, trouverGroupe, trouverPlanche } from "../lib/planches";
import { nid } from "../lib/id";
import { NAVY, RED } from "../lib/constants";

const petit = "min-h-9 min-w-9 px-2 rounded-lg border border-gray-400 bg-white text-sm font-bold text-gray-800";

const deplacer = (liste, id, pas) => {
  const i = liste.findIndex((x) => x.id === id);
  const j = i + pas;
  if (i >= 0 && j >= 0 && j < liste.length) [liste[i], liste[j]] = [liste[j], liste[i]];
};

function Vignette({ technique, fiche, numero, onOuvrir }) {
  const { resoudreSrc } = useDonnees();
  const refs = fiche.images || [];
  const vignette = [technique.vignette, fiche.vignette].find((v) => refs.includes(v)) || refs[0];
  const src = vignette && resoudreSrc(vignette);
  return (
    <button onClick={onOuvrir} className="w-full h-full text-left bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-400 flex flex-col">
      {src ? (
        <img src={src} alt="" loading="lazy" className="aspect-square w-full object-contain bg-white p-1" />
      ) : (
        <span className="aspect-square w-full flex items-center justify-center text-center p-3 text-sm font-bold text-gray-600 bg-stone-100">{fiche.video ? "Dessin à venir, vidéo disponible" : "Dessin à venir"}</span>
      )}
      <span className="block p-2">
        <span className="block text-sm font-bold leading-tight" style={{ color: NAVY }}>
          {numero && <span style={{ color: RED }}>{numero}. </span>}{fiche.nom}
        </span>
        {fiche.fr && <span className="block text-xs text-gray-600 leading-tight mt-0.5">{fiche.fr}</span>}
      </span>
    </button>
  );
}

export default function PlanchePage() {
  const { plancheId } = useParams();
  const { data, admin, mutate, resoudreSrc, ajouterImage } = useDonnees();
  const navigate = useNavigate();
  const [ouverte, setOuverte] = useState(null);
  const [zoom, setZoom] = useState(null);
  const [choix, setChoix] = useState(null); // groupe où ajouter une technique
  const [edition, setEdition] = useState(null); // { groupeId, technique|null }
  const [etat, setEtat] = useState("");
  const fichierRef = useRef(null);
  const fiches = useMemo(() => indexerFiches(data), [data]);
  const planche = trouverPlanche(data, plancheId);

  if (!planche) return <p className="text-gray-700">Planche introuvable. <button onClick={() => navigate("/")} className="font-bold underline">Retour à l'accueil</button></p>;

  const numeros = numeroter(planche);
  const parCinq = planche.groupes.length > 0 && planche.groupes.every((g) => g.techniques.length === 5);
  const grandes = (planche.grandes || []).map((g) => ({ ...g, src: resoudreSrc(g.image), legende: g.nom })).filter((g) => g.src);
  const modifier = (fn) => mutate((d) => fn(trouverPlanche(d, plancheId)));
  const modifierGroupe = (id, fn) => mutate((d) => fn(trouverGroupe(d, plancheId, id)));

  const ajouterGrandes = async (liste) => {
    const nouveaux = Array.from(liste);
    fichierRef.current.value = "";
    for (const f of nouveaux) {
      setEtat("Ajout de la planche…");
      try {
        const { id, blob, extension } = await compresserImage(f, { largeurMax: 2400, qualite: 0.86 });
        const clef = `${id}.${extension}`;
        await ajouterImage(clef, blob);
        const nom = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "Planche";
        modifier((p) => { (p.grandes ||= []).push({ id: nid(), nom, image: `brouillon:${clef}` }); });
        setEtat("");
      } catch {
        setEtat(`« ${f.name} » n'est pas une image lisible. Pour un PDF, fais d'abord une capture ou convertis-le en image.`);
      }
    }
  };

  const renommerPlanche = () => {
    const nom = window.prompt("Nom de la planche :", planche.nom)?.trim();
    if (!nom) return;
    const texte = window.prompt("Phrase de présentation :", planche.texte || "");
    modifier((p) => { p.nom = nom; if (texte !== null) p.texte = texte.trim(); });
  };

  const supprimerPlanche = () => {
    if (!window.confirm(`Supprimer la planche « ${planche.nom} » ? Les fiches des guides ne sont pas supprimées.`)) return;
    mutate((d) => { d.planches = d.planches.filter((p) => p.id !== plancheId); });
    navigate("/");
  };

  const demander = (question, valeur, appliquer) => {
    const reponse = window.prompt(question, valeur)?.trim();
    if (reponse) appliquer(reponse);
  };

  const enregistrerTechnique = (valeurs) => {
    modifierGroupe(edition.groupeId, (g) => {
      if (edition.technique) Object.assign(g.techniques.find((t) => t.id === edition.technique.id), valeurs);
      else g.techniques.push({ id: nid(), ...valeurs });
    });
    setEdition(null);
  };

  return (
    <div className="zone-imprimable">
      <button onClick={() => navigate("/")} className="min-h-10 text-sm font-bold text-gray-600 no-print">← Accueil</button>
      <h2 className="mt-1 text-2xl font-black tracking-tight" style={{ color: NAVY }}>{planche.nom}</h2>
      {planche.texte && <p className="mt-1 text-gray-700">{planche.texte}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-2 no-print">
        <button onClick={() => window.print()} className={petit}>🖨 Imprimer la planche</button>
        {admin && (
          <>
            <button onClick={() => fichierRef.current?.click()} className="min-h-9 px-3 rounded-lg text-sm text-white font-bold" style={{ background: NAVY }}>+ Planche en image</button>
            <input ref={fichierRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files?.length && ajouterGrandes(e.target.files)} />
            <button onClick={() => demander("Titre de la nouvelle série :", "", (titre) => modifier((p) => { p.groupes.push({ id: nid(), titre, techniques: [] }); }))} className={petit}>+ Série</button>
            <button onClick={renommerPlanche} className={petit}>✎ Renommer</button>
            <label className="text-sm text-gray-700">Numéros{" "}
              <select value={planche.numerotation || ""} onChange={(e) => { const v = e.target.value; modifier((p) => { p.numerotation = v; }); }} className="min-h-9 rounded-lg border border-gray-400 bg-white px-2">
                {Object.entries(NUMEROTATIONS).map(([v, nom]) => <option key={v} value={v}>{nom}</option>)}
              </select>
            </label>
            <button onClick={supprimerPlanche} className="min-h-9 px-3 rounded-lg border border-red-400 bg-white text-sm font-bold text-red-700">🗑 Supprimer</button>
          </>
        )}
      </div>
      <p role="status" className={etat ? "mt-2 text-sm font-bold text-gray-800" : "sr-only"}>{etat}</p>

      {planche.groupes.map((g, i) => (
        <section key={g.id} className="mt-6" aria-label={g.titre}>
          <h3 className="font-black text-lg leading-tight break-after-avoid" style={{ color: NAVY }}>{g.titre}</h3>
          {admin && (
            <div className="mt-1 flex flex-wrap gap-1 no-print">
              <button onClick={() => setChoix(g.id)} className="min-h-9 px-3 rounded-lg text-sm text-white font-bold" style={{ background: NAVY }}>+ Technique</button>
              <button onClick={() => demander("Titre de la série :", g.titre, (titre) => modifierGroupe(g.id, (x) => { x.titre = titre; }))} className={petit}>✎</button>
              <button onClick={() => modifier((p) => deplacer(p.groupes, g.id, -1))} className={petit} aria-label="Monter la série">↑</button>
              <button onClick={() => modifier((p) => deplacer(p.groupes, g.id, 1))} className={petit} aria-label="Descendre la série">↓</button>
              <button onClick={() => window.confirm(`Supprimer la série « ${g.titre} » de cette planche ?`) && modifier((p) => { p.groupes = p.groupes.filter((x) => x.id !== g.id); })} className={petit} aria-label="Supprimer la série">🗑</button>
            </div>
          )}
          <ul className={`mt-2 grid grid-cols-2 gap-2 ${parCinq ? "sm:grid-cols-5 print:grid-cols-5" : "sm:grid-cols-4 print:grid-cols-4"}`}>
            {g.techniques.map((t, j) => {
              const fiche = ficheDe(t, fiches);
              return (
                <li key={t.id} className="break-inside-avoid flex flex-col">
                  <div className="flex-1"><Vignette technique={t} fiche={fiche} numero={numeros[i][j]} onOuvrir={() => setOuverte(fiche)} /></div>
                  {admin && (
                    <div className="mt-1 flex gap-1 no-print">
                      <button onClick={() => modifierGroupe(g.id, (x) => deplacer(x.techniques, t.id, -1))} className={petit} aria-label={`Avancer ${t.nom}`}>←</button>
                      <button onClick={() => modifierGroupe(g.id, (x) => deplacer(x.techniques, t.id, 1))} className={petit} aria-label={`Reculer ${t.nom}`}>→</button>
                      {!t.fiche && <button onClick={() => setEdition({ groupeId: g.id, technique: t })} className={petit} aria-label={`Modifier ${t.nom}`}>✎</button>}
                      <button onClick={() => window.confirm(`Retirer « ${t.nom} » de cette planche ?`) && modifierGroupe(g.id, (x) => { x.techniques = x.techniques.filter((y) => y.id !== t.id); })} className={petit} aria-label={`Retirer ${t.nom}`}>×</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {g.techniques.length === 0 && <p className="mt-2 text-sm text-gray-600">Aucune technique dans cette série.</p>}
        </section>
      ))}

      {grandes.length > 0 && (
        <section className="mt-8 no-print" aria-label="Planches en image">
          <h3 className="font-black text-lg" style={{ color: NAVY }}>{grandes.length > 1 ? "Les planches en image" : "La planche en image"}</h3>
          <ul className="mt-2 grid gap-3 sm:grid-cols-2">
            {grandes.map((g, i) => (
              <li key={g.id}>
                <button onClick={() => setZoom(i)} className="w-full text-left" aria-label={`Agrandir : ${g.nom}`}>
                  <img src={g.src} alt={g.nom} loading="lazy" className="w-full bg-white rounded-xl border border-gray-200 cursor-zoom-in" />
                  <span className="mt-1 block text-sm font-bold text-gray-700">{g.nom}</span>
                </button>
                {admin && (
                  <div className="mt-1 flex gap-1">
                    <button onClick={() => modifier((p) => deplacer(p.grandes, g.id, -1))} className={petit} aria-label="Avancer cette planche">←</button>
                    <button onClick={() => modifier((p) => deplacer(p.grandes, g.id, 1))} className={petit} aria-label="Reculer cette planche">→</button>
                    <button onClick={() => demander("Nom de cette planche :", g.nom, (nom) => modifier((p) => { p.grandes.find((x) => x.id === g.id).nom = nom; }))} className={petit} aria-label={`Renommer ${g.nom}`}>✎</button>
                    <button onClick={() => window.confirm(`Retirer « ${g.nom} » ?`) && modifier((p) => { p.grandes = p.grandes.filter((x) => x.id !== g.id); })} className={petit} aria-label={`Retirer ${g.nom}`}>×</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {ouverte && <ItemModal item={ouverte} onClose={() => setOuverte(null)} />}
      {zoom !== null && <ImageZoom images={grandes} indexInitial={zoom} alt={planche.nom} onClose={() => setZoom(null)} />}
      {choix && (
        <ChoixTechniqueModal
          onChoisir={(item) => { modifierGroupe(choix, (g) => { g.techniques.push({ id: nid(), fiche: item.id, nom: item.nom }); }); setChoix(null); }}
          onCreer={() => { setEdition({ groupeId: choix, technique: null }); setChoix(null); }}
          onClose={() => setChoix(null)}
        />
      )}
      {edition && <ItemEditor initial={edition.technique} onSave={enregistrerTechnique} onClose={() => setEdition(null)} />}
    </div>
  );
}
