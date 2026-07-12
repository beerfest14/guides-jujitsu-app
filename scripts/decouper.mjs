// Découpe des zones rectangulaires dans les pages scannées des fiches de
// grade, pour en extraire une illustration par technique (les fiches
// contiennent plusieurs photos légendées sur une même page).
//
// Lit la liste de découpes dans decoupes.json (à côté de ce script) :
//   [{ "source": "<id image source>", "id": "<nouvel id>", "box": [left, top, width, height] }, ...]
// Écrit chaque découpe dans public/images/<id>.webp
//
// Usage : node scripts/decouper.mjs [--verif]   (--verif écrit dans decoupes-tmp/ au lieu de public/images/)

import sharp from "sharp";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOSSIER_IMAGES = path.join(__dirname, "..", "public", "images");
const DOSSIER_VERIF = path.join(__dirname, "decoupes-tmp");
const verif = process.argv.includes("--verif");

const jobs = JSON.parse(readFileSync(path.join(__dirname, "decoupes.json"), "utf8"));

for (const job of jobs) {
  const [left, top, width, height] = job.box;
  const src = path.join(DOSSIER_IMAGES, `${job.source}.webp`);
  const dest = path.join(verif ? DOSSIER_VERIF : DOSSIER_IMAGES, `${job.id}.webp`);
  await sharp(src).extract({ left, top, width, height }).toFile(dest);
  console.log(`✓ ${job.id}  <-  ${job.source} [${left},${top},${width}x${height}]${verif ? "  (vérif)" : ""}`);
}
