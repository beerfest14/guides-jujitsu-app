// Génère un identifiant unique lisible pour un nouvel élément (grade, section, technique…).
let compteur = 0;
export const nid = () => "n" + Date.now().toString(36) + (++compteur) + Math.random().toString(36).slice(2, 7);
