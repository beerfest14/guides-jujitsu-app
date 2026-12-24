// Construit le fichier ZIP de publication : data.json à jour + uniquement les
// nouvelles images (celles ajoutées depuis la dernière publication).
import JSZip from "jszip";
import { listerImagesNouvelles } from "./db";

const MODE_EMPLOI = `MODE D'EMPLOI — Publier les modifications
==========================================

Ce fichier ZIP contient les modifications faites dans l'espace « Administration »
de l'application Guides Jujitsu, prêtes à être mises en ligne.

Il contient :
  - data.json            → remplace le fichier "public/data.json" du dépôt GitHub
  - images/ (si présent)  → fichiers à AJOUTER dans le dossier "public/images/" du dépôt

ÉTAPES SUR GITHUB :
  1. Ouvrez votre dépôt sur github.com.
  2. Ouvrez le dossier "public".
  3. Cliquez sur "data.json" → icône crayon (Modifier) → sélectionnez tout le
     contenu → collez le contenu du data.json de ce ZIP → "Commit changes".
     (Ou : supprimez l'ancien fichier et utilisez "Add file → Upload files"
     pour déposer le nouveau data.json.)
  4. S'il y a un dossier "images" dans ce ZIP : ouvrez "public/images" sur
     GitHub → "Add file → Upload files" → glissez tous les fichiers du dossier
     "images" de ce ZIP → "Commit changes".
  5. Patientez 1 à 2 minutes : le site se reconstruit automatiquement
     (onglet "Actions" du dépôt pour suivre la progression).

Pour le détail pas-à-pas avec captures, voir le README.md du dépôt.
`;

// Remplace récursivement les références "brouillon:xxx" par "images/xxx"
// (les images ajoutées en admin deviennent des images publiées).
function reecrireReferencesBrouillon(valeur) {
  if (typeof valeur === "string") {
    return valeur.startsWith("brouillon:") ? "images/" + valeur.slice("brouillon:".length) : valeur;
  }
  if (Array.isArray(valeur)) return valeur.map(reecrireReferencesBrouillon);
  if (valeur && typeof valeur === "object") {
    const copie = {};
    for (const [cle, val] of Object.entries(valeur)) copie[reecrireReferencesBrouillon(cle)] = reecrireReferencesBrouillon(val);
    return copie;
  }
  return valeur;
}

export async function preparerZipPublication(data) {
  const zip = new JSZip();
  const donneesPubliees = reecrireReferencesBrouillon(data);
  zip.file("data.json", JSON.stringify(donneesPubliees));
  zip.file("MODE_EMPLOI.txt", MODE_EMPLOI);

  const imagesNouvelles = await listerImagesNouvelles();
  if (imagesNouvelles.size > 0) {
    const dossierImages = zip.folder("images");
    for (const [clef, blob] of imagesNouvelles) {
      dossierImages.file(clef, blob);
    }
  }

  return zip.generateAsync({ type: "blob" });
}

export function telechargerBlob(blob, nomFichier) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nomFichier;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}
