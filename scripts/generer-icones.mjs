// Génère les icônes PNG de la PWA à partir de scripts/icone-source.svg
// Usage : node scripts/generer-icones.mjs
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { mkdirSync } from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SVG = path.join(__dirname, "icone-source.svg");
const DOSSIER_ICONS = path.join(__dirname, "..", "public", "icons");

mkdirSync(DOSSIER_ICONS, { recursive: true });

const tailles = [
  { fichier: "icon-192.png", taille: 192, padding: 0 },
  { fichier: "icon-512.png", taille: 512, padding: 0 },
  // Icône "maskable" : on ajoute une marge de sécurité (zone visible ~80%)
  { fichier: "icon-maskable-512.png", taille: 512, padding: 51 },
];

for (const { fichier, taille, padding } of tailles) {
  const contenu = taille - padding * 2;
  const base = sharp(SVG).resize(contenu, contenu);
  if (padding > 0) {
    await base
      .extend({ top: padding, bottom: padding, left: padding, right: padding, background: "#1C2C5B" })
      .png()
      .toFile(path.join(DOSSIER_ICONS, fichier));
  } else {
    await base.png().toFile(path.join(DOSSIER_ICONS, fichier));
  }
  console.log(`✓ ${fichier}`);
}

// Favicon
await sharp(SVG).resize(64, 64).png().toFile(path.join(__dirname, "..", "public", "favicon.png"));
console.log("✓ favicon.png");
