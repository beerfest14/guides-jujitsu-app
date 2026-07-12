// Attache aux techniques du Guide Enfants les images découpées depuis les
// fiches de grade scannées (voir scripts/decouper.mjs), d'après la liste de
// correspondances scripts/liaisons.json :
//   [{ "grade": "<nom du grade>", "nom": "<nom technique>", "fr"?: "<désambiguïsation>", "image": "images/xxx.webp" }, ...]
//
// N'écrase jamais une technique qui a déjà une image (sécurité).
// Usage : node scripts/lier-decoupes.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHEMIN_DATA = path.join(__dirname, "..", "public", "data.json");

const data = JSON.parse(readFileSync(CHEMIN_DATA, "utf8"));
const liaisons = JSON.parse(readFileSync(path.join(__dirname, "liaisons.json"), "utf8"));

const enfants = data.guides.find((g) => g.nom.includes("Enfants"));

let appliquees = 0;
let ignorees = 0;

for (const liaison of liaisons) {
  const grade = enfants.grades.find((g) => g.nom === liaison.grade);
  if (!grade) { console.log(`⚠ Grade introuvable : ${liaison.grade}`); continue; }

  let trouve = false;
  for (const section of grade.sections) {
    if (section.type !== "items") continue;
    for (const item of section.contenu) {
      if (item.nom !== liaison.nom) continue;
      if (liaison.fr && item.fr !== liaison.fr) continue;
      if (item.images && item.images.length > 0) {
        console.log(`↷ Déjà illustrée, ignorée : ${liaison.grade} | ${item.nom}${liaison.fr ? " (" + liaison.fr + ")" : ""}`);
        ignorees++;
        trouve = true;
        continue;
      }
      item.images = [liaison.image];
      console.log(`✓ ${liaison.grade} | ${item.nom}${liaison.fr ? " (" + liaison.fr + ")" : ""}  ←  ${liaison.image}`);
      appliquees++;
      trouve = true;
    }
  }
  if (!trouve) console.log(`⚠ Technique introuvable : ${liaison.grade} | ${liaison.nom}${liaison.fr ? " (" + liaison.fr + ")" : ""}`);
}

writeFileSync(CHEMIN_DATA, JSON.stringify(data));
console.log("");
console.log(`Liaisons appliquées : ${appliquees}, déjà illustrées (ignorées) : ${ignorees}, total demandées : ${liaisons.length}`);
