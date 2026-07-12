// Complète les fiches techniques du Guide Enfants qui n'ont aucune image,
// en réutilisant les images d'une technique du même nom déjà illustrée dans
// le Guide Ados/Adultes (ex : O-soto-gari existe illustré chez les adultes
// mais pas chez les enfants → on copie la même image).
//
// Ne modifie que public/data.json (jamais le JSON source d'origine).
// Usage : node scripts/enrichir-images-enfants.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHEMIN_DATA = path.join(__dirname, "..", "public", "data.json");

const data = JSON.parse(readFileSync(CHEMIN_DATA, "utf8"));

const normaliser = (s) => s.toLowerCase().trim().replace(/[\s-]+/g, "-");

const enfants = data.guides.find((g) => g.nom.includes("Enfants"));
const adultes = data.guides.find((g) => g.nom.includes("Ados"));

if (!enfants || !adultes) {
  console.error("Guides introuvables (noms attendus : contient 'Enfants' / contient 'Ados').");
  process.exit(1);
}

// Indexe les techniques adultes illustrées par nom normalisé.
const adultesParNom = new Map();
adultes.grades.forEach((gr) => gr.sections.forEach((s) => {
  if (s.type !== "items") return;
  s.contenu.forEach((it) => {
    if (it.images && it.images.length > 0) {
      const clef = normaliser(it.nom);
      const liste = adultesParNom.get(clef) || [];
      liste.push({ grade: gr.nom, nom: it.nom, images: it.images });
      adultesParNom.set(clef, liste);
    }
  });
}));

// Pour chaque technique enfant sans image, choisit la meilleure correspondance
// adulte (le plus grand nombre d'images) et copie ses références d'images.
const rapport = [];
let miseAJour = 0;

enfants.grades.forEach((gr) => gr.sections.forEach((s) => {
  if (s.type !== "items") return;
  s.contenu.forEach((it) => {
    if (it.images && it.images.length > 0) return; // déjà illustrée
    const clef = normaliser(it.nom);
    const correspondances = adultesParNom.get(clef);
    if (!correspondances) return;
    const meilleure = correspondances.reduce((a, b) => (b.images.length > a.images.length ? b : a));
    it.images = [...meilleure.images];
    miseAJour++;
    rapport.push(`${gr.nom} | ${it.nom}  ←  Adultes/${meilleure.grade}/${meilleure.nom} (${meilleure.images.length} image${meilleure.images.length > 1 ? "s" : ""})`);
  });
}));

writeFileSync(CHEMIN_DATA, JSON.stringify(data));

console.log(`Techniques enfants complétées : ${miseAJour}`);
console.log("");
rapport.forEach((l) => console.log("  " + l));

const tailleKo = (Buffer.byteLength(JSON.stringify(data)) / 1024).toFixed(1);
console.log("");
console.log(`Nouvelle taille de data.json : ${tailleKo} Ko`);
