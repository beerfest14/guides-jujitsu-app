import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDonnees } from "../context/DataContext";
import SectionRenderer from "../components/SectionRenderer";
import ItemModal from "../components/ItemModal";
import ItemEditor from "../components/ItemEditor";
import { trouverGuide, trouverGrade, trouverSection, nouvelleSection } from "../lib/dataHelpers";
import { NAVY, TYPES_SECTION } from "../lib/constants";
import { nid } from "../lib/id";

const CHUTES_INTRO = "L'objectif est de protéger les parties sensibles du corps en chutant avec une bonne position de la tête et du corps. La maîtrise de l'UKEMI (chute) permet de chuter et se relever pour continuer le randori (combat).";

export default function GradePage() {
  const { guideId, gradeId } = useParams();
  const { data, admin, mutate } = useDonnees();
  const navigate = useNavigate();
  const [itemOuvert, setItemOuvert] = useState(null);
  const [editItem, setEditItem] = useState(null); // { section, item|null }

  const guide = trouverGuide(data, guideId);
  const grade = trouverGrade(data, { guideId, gradeId });

  // Navigation clavier : flèches ← → pour passer au grade précédent/suivant du même guide.
  useEffect(() => {
    if (!guide) return;
    const onKeyDown = (e) => {
      const cible = e.target;
      const editionEnCours = cible.tagName === "INPUT" || cible.tagName === "TEXTAREA" || cible.isContentEditable;
      if (editionEnCours || itemOuvert || editItem) return;
      const index = guide.grades.findIndex((g) => g.id === gradeId);
      if (e.key === "ArrowRight" && index < guide.grades.length - 1) navigate(`/guide/${guideId}/grade/${guide.grades[index + 1].id}`);
      else if (e.key === "ArrowLeft" && index > 0) navigate(`/guide/${guideId}/grade/${guide.grades[index - 1].id}`);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [guide, gradeId, guideId, navigate, itemOuvert, editItem]);

  if (!guide || !grade) return <p className="text-sm text-gray-400 italic">Grade introuvable.</p>;

  const gLoc = { guideId, gradeId };

  const renommer = () => {
    const nom = window.prompt("Nom du grade :", grade.nom);
    if (nom) mutate((d) => { trouverGrade(d, gLoc).nom = nom; });
  };

  const ajouterSection = () => {
    const titre = window.prompt("Titre de la nouvelle section :");
    if (!titre) return;
    const type = window.prompt("Type : items / criteres / quiz / texte", "items");
    if (!TYPES_SECTION.includes(type)) return window.alert("Type inconnu.");
    mutate((d) => { trouverGrade(d, gLoc).sections.push(nouvelleSection(titre, type, type === "texte" ? "" : [], null)); });
  };

  const supprimerGrade = () => {
    if (!window.confirm(`Supprimer le grade « ${grade.nom} » et tout son contenu ?`)) return;
    mutate((d) => { const g = trouverGuide(d, guideId); g.grades = g.grades.filter((x) => x.id !== gradeId); });
    navigate(`/guide/${guideId}`);
  };

  const onEditMeta = (s) => {
    const titre = window.prompt("Titre de la section :", s.titre);
    if (titre === null) return;
    const points = window.prompt("Points (vide = aucun) :", s.points ?? "");
    mutate((d) => { const sec = trouverSection(d, gLoc, s.id); sec.titre = titre; sec.points = points === "" || points === null ? null : Number(points); });
  };

  const onDeleteSection = (s) => {
    if (!window.confirm("Supprimer toute la section ?")) return;
    mutate((d) => { const gr = trouverGrade(d, gLoc); gr.sections = gr.sections.filter((x) => x.id !== s.id); });
  };

  const onEditListe = (s) => {
    if (s.type === "criteres") {
      const txt = window.prompt("Un critère par ligne :", s.contenu.join("\n"));
      if (txt !== null) mutate((d) => { trouverSection(d, gLoc, s.id).contenu = txt.split("\n").map((x) => x.trim()).filter(Boolean); });
    } else if (s.type === "quiz") {
      const txt = window.prompt("Format : question | réponse (une par ligne)", s.contenu.map((x) => `${x.q} | ${x.a}`).join("\n"));
      if (txt !== null) mutate((d) => {
        trouverSection(d, gLoc, s.id).contenu = txt.split("\n").map((l) => {
          const [q, ...a] = l.split("|");
          return q && a.length ? { q: q.trim(), a: a.join("|").trim() } : null;
        }).filter(Boolean);
      });
    } else if (s.type === "texte") {
      const txt = window.prompt("Texte :", s.contenu);
      if (txt !== null) mutate((d) => { trouverSection(d, gLoc, s.id).contenu = txt; });
    }
  };

  const onMoveItem = (s, itemId, direction) => mutate((d) => {
    const sec = trouverSection(d, gLoc, s.id);
    const i = sec.contenu.findIndex((x) => x.id === itemId);
    const j = i + direction;
    if (j < 0 || j >= sec.contenu.length) return;
    [sec.contenu[i], sec.contenu[j]] = [sec.contenu[j], sec.contenu[i]];
  });

  const onEditItem = (s, item) => setEditItem({ location: { ...gLoc, sectionId: s.id }, item });

  const saveItem = (values, dest) => {
    mutate((d) => {
      const loc = editItem.location;
      if (editItem.item) {
        const srcSec = trouverSection(d, loc, loc.sectionId);
        const idx = srcSec.contenu.findIndex((x) => x.id === editItem.item.id);
        const modifie = { ...srcSec.contenu[idx], ...values };
        if (dest.guideId === loc.guideId && dest.gradeId === loc.gradeId && dest.sectionId === loc.sectionId) {
          srcSec.contenu[idx] = modifie;
        } else {
          srcSec.contenu.splice(idx, 1);
          trouverSection(d, dest, dest.sectionId).contenu.push(modifie);
        }
      } else {
        trouverSection(d, dest, dest.sectionId).contenu.push({ id: nid(), ...values });
      }
    });
    setEditItem(null);
  };

  const deleteItem = () => {
    mutate((d) => {
      const loc = editItem.location;
      const sec = trouverSection(d, loc, loc.sectionId);
      sec.contenu = sec.contenu.filter((x) => x.id !== editItem.item.id);
    });
    setEditItem(null);
  };

  return (
    <div className="zone-imprimable">
      <button onClick={() => navigate(`/guide/${guideId}`)} className="text-sm font-bold text-gray-500 mb-3 no-print">← {guide.nom}</button>
      <div className="rounded-2xl p-4 mb-5 text-white shadow" style={{ background: `linear-gradient(120deg, ${grade.couleurs[0]}, ${grade.couleurs[1] || grade.couleurs[0]})` }}>
        <div className="bg-black/35 rounded-xl px-3 py-2 inline-block">
          <h2 className="text-2xl font-black tracking-tight">Ceinture {grade.nom}</h2>
          {grade.sousTitre && <p className="text-sm opacity-90">{grade.sousTitre}</p>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4 no-print">
        <button onClick={() => window.print()} className="text-xs px-3 py-1.5 rounded-full border border-gray-300 font-bold bg-white">🖨 Imprimer cette fiche</button>
        {admin && (
          <>
            <button onClick={renommer} className="text-xs px-3 py-1.5 rounded-full border border-gray-300 font-bold bg-white">✎ Renommer</button>
            <button onClick={ajouterSection} className="text-xs px-3 py-1.5 rounded-full text-white font-bold" style={{ background: NAVY }}>+ Section</button>
            <button onClick={supprimerGrade} className="text-xs px-3 py-1.5 rounded-full border border-red-300 text-red-600 font-bold bg-white">🗑 Supprimer le grade</button>
          </>
        )}
      </div>

      {grade.sections.some((s) => s.titre === "Les chutes") && <p className="text-xs text-gray-500 italic mb-4">{CHUTES_INTRO}</p>}

      {grade.sections.map((s) => (
        <SectionRenderer
          key={s.id}
          section={s}
          admin={admin}
          onOpenItem={setItemOuvert}
          onEditItem={onEditItem}
          onMoveItem={onMoveItem}
          onEditMeta={onEditMeta}
          onDeleteSection={onDeleteSection}
          onEditListe={onEditListe}
        />
      ))}

      {itemOuvert && <ItemModal item={itemOuvert} onClose={() => setItemOuvert(null)} />}
      {editItem && (
        <ItemEditor
          initial={editItem.item}
          guides={data.guides}
          location={editItem.location}
          onSave={saveItem}
          onDelete={editItem.item ? deleteItem : null}
          onClose={() => setEditItem(null)}
        />
      )}
    </div>
  );
}
