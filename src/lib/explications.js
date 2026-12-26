// Explication des techniques, rangée par nom : une technique présente dans
// plusieurs grades n'a qu'un seul texte à modifier.
//  - data.principes : projections (nage-waza), selon kuzushi, tsukuri, kake ;
//  - data.explications : clés, étranglements, coups et blocages, étape par étape.
import { construireIndex, sansAccent } from "./themes";

export const cleTechnique = (nom) => sansAccent(nom).replace(/[^a-z0-9]/g, "");

export const PRINCIPES = [
  { cle: "kuzushi", nom: "Kuzushi", fr: "le déséquilibre" },
  { cle: "tsukuri", nom: "Tsukuri", fr: "le placement" },
  { cle: "kake", nom: "Kake", fr: "la projection" },
];

const CONTROLE = "À travailler avec un professeur, lentement. Dès qu'uke tape ou dit stop, relâche tout de suite.";
export const SECURITE = {
  cle: CONTROLE,
  etranglement: CONTROLE,
  coup: "Contrôle tes coups : à l'entraînement, arrête-toi avant le contact, sauf consigne de ton professeur.",
};

// Règlement France Judo : les clés et les étranglements sont interdits en U14.
export const INTERDIT_U14 = {
  cle: "Les clés sont interdites en compétition U14 (règlement France Judo).",
  etranglement: "Les étranglements sont interdits en compétition U14 (règlement France Judo).",
};

const GENRES = { cles: "cle", etranglements: "etranglement", atemi: "coup", blocages: "blocage" };

// Dans le Goshin-jutsu et les attaques imposées, la fiche montre une défense :
// l'explication du coup du même nom n'y a pas sa place (item.sansExplication).
export function trouverExplication(data, item) {
  if (item.sansExplication) return null;
  const cle = cleTechnique(item.nom);
  if (data.principes?.[cle]) return { type: "principes", cle, valeur: data.principes[cle] };
  if (data.explications?.[cle]) return { type: "explications", cle, valeur: data.explications[cle] };
  return null;
}

// Type d'explication que l'admin peut ajouter à une fiche qui n'en a pas.
export function explicationPossible(data, item) {
  if (item.sansExplication) return null;
  const cle = cleTechnique(item.nom);
  const entree = construireIndex(data).find((e) => cleTechnique(e.item.nom) === cle);
  if (entree?.theme === "projections" || entree?.type === "nage") return { type: "principes", cle, valeur: null };
  const genre = GENRES[entree?.theme];
  return genre ? { type: "explications", cle, valeur: { genre, etapes: [] } } : null;
}
