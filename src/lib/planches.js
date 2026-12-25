// Planches complètes : chaque technique d'une planche renvoie à une fiche des
// guides (technique.fiche = id), ou contient elle-même ses images et sa vidéo.
import { sansAccent } from "./themes";

const cle = (t) => sansAccent(t).replace(/[^a-z0-9]/g, "");
const lettres = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const NUMEROTATIONS = { "": "Sans numéro", continue: "1, 2, 3… sur toute la planche", groupe: "1, 2, 3… dans chaque série", lettre: "A1, A2… B1, B2…" };

export const trouverPlanche = (d, id) => (d.planches || []).find((p) => p.id === id);
export const trouverGroupe = (d, plancheId, groupeId) => trouverPlanche(d, plancheId)?.groupes.find((g) => g.id === groupeId);

export function indexerFiches(data) {
  const parId = new Map();
  const parNom = new Map();
  data.guides.forEach((guide) => guide.grades.forEach((grade) => grade.sections.forEach((s) => {
    if (s.type !== "items") return;
    s.contenu.forEach((item) => {
      parId.set(item.id, item);
      const deja = parNom.get(cle(item.nom));
      if (!deja || (item.images?.length || 0) > (deja.images?.length || 0)) parNom.set(cle(item.nom), item);
    });
  })));
  return { parId, parNom };
}

// Fiche complète à afficher. Si la fiche liée a été supprimée, on reprend celle
// d'un autre grade portant le même nom.
export function ficheDe(technique, { parId, parNom }) {
  if (!technique.fiche) return technique;
  const fiche = parId.get(technique.fiche) || parNom.get(cle(technique.nom)) || {};
  return { ...fiche, nom: technique.nom, fr: technique.fr || fiche.fr };
}

export function numeroter(planche) {
  let suite = 0;
  return planche.groupes.map((g, i) => g.techniques.map((_, j) => {
    suite += 1;
    if (planche.numerotation === "continue") return `${suite}`;
    if (planche.numerotation === "groupe") return `${j + 1}`;
    if (planche.numerotation === "lettre") return `${lettres[i] || ""}${j + 1}`;
    return "";
  }));
}
