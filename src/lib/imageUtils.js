// Compression et conversion des photos ajoutées par l'admin, entièrement
// côté navigateur (aucun envoi vers un serveur).
import { nid } from "./id";

const LARGEUR_MAX = 1280;
const QUALITE = 0.8;

function chargerImage(fichier) {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = lecteur.result;
    };
    lecteur.onerror = reject;
    lecteur.readAsDataURL(fichier);
  });
}

// Compresse un fichier image en un Blob WebP (redimensionné si trop grand).
// Si le navigateur ne sait pas encoder en WebP (très rare), on retombe sur JPEG.
export async function compresserImage(fichier, largeurMax = LARGEUR_MAX, qualite = QUALITE) {
  const img = await chargerImage(fichier);
  const echelle = Math.min(1, largeurMax / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * echelle));
  canvas.height = Math.max(1, Math.round(img.height * echelle));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

  const blobWebp = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", qualite));
  if (blobWebp && blobWebp.type === "image/webp") {
    return { id: nid(), blob: blobWebp, extension: "webp" };
  }
  // Repli JPEG si l'encodage WebP n'est pas disponible.
  const blobJpeg = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", qualite));
  return { id: nid(), blob: blobJpeg, extension: "jpg" };
}

// Résout une référence d'image de la donnée vers une URL affichable.
//   "images/xxx.webp"      -> fichier déjà publié (public/images/)
//   "brouillon:xxx.webp"   -> image ajoutée en admin, pas encore publiée (IndexedDB)
//   "http(s)://…"          -> URL externe collée par l'admin
const cacheObjectURL = new Map();

export function resoudreImage(reference, basePath, imagesLocales) {
  if (!reference) return "";
  if (reference.startsWith("http://") || reference.startsWith("https://") || reference.startsWith("data:")) {
    return reference;
  }
  if (reference.startsWith("brouillon:")) {
    const id = reference.slice("brouillon:".length);
    if (cacheObjectURL.has(id)) return cacheObjectURL.get(id);
    const blob = imagesLocales?.get(id);
    if (!blob) return "";
    const url = URL.createObjectURL(blob);
    cacheObjectURL.set(id, url);
    return url;
  }
  return basePath + reference;
}
