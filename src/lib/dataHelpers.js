// Recherche d'éléments dans l'arborescence guides → grades → sections → contenu.
export const trouverGuide = (d, guideId) => d.guides.find((g) => g.id === guideId);
export const trouverGrade = (d, { guideId, gradeId }) => trouverGuide(d, guideId)?.grades.find((g) => g.id === gradeId);
export const trouverSection = (d, loc, sectionId) => trouverGrade(d, loc)?.sections.find((s) => s.id === sectionId);

// Constructeurs pour l'ajout de nouveaux éléments en mode admin.
import { nid } from "./id";
export const nouvelleTechnique = (nom, fr = "", video = "") => ({ id: nid(), nom, fr, images: [], video });
export const nouvelleSection = (titre, type, contenu, points = null) => ({ id: nid(), titre, type, points, contenu });
export const nouveauGrade = (nom, sousTitre, couleurs, sections = []) => ({ id: nid(), nom, sousTitre, couleurs, sections });
