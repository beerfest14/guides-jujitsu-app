// Compression et conversion des photos ajoutées par l'admin, entièrement
// côté navigateur (aucun envoi vers un serveur).
import { nid } from "./id";
import { BASE_PATH } from "./constants";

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

// Ajoute sous la photo le bandeau du club (logo + mention), sans recouvrir l'image.
async function ajouterTamponClub(canvas) {
  const logo = new Image();
  logo.src = `${BASE_PATH}logo-club.png`;
  await logo.decode();
  const bandeau = Math.max(44, Math.round(canvas.width * 0.115));
  const sortie = document.createElement("canvas");
  sortie.width = canvas.width;
  sortie.height = canvas.height + bandeau;
  const ctx = sortie.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, sortie.width, sortie.height);
  ctx.drawImage(canvas, 0, 0);
  ctx.fillStyle = "#1C2C5B";
  ctx.fillRect(0, canvas.height, sortie.width, Math.max(2, Math.round(bandeau * 0.03)));
  // Le logo est coupé avant « Depuis 1996 », illisible à cette taille.
  const hSource = logo.naturalHeight * 0.887;
  const h = bandeau * 0.84;
  const l = (h * logo.naturalWidth) / hSource;
  const texte = "© Jujitsu Self-Défense Merville";
  ctx.font = `bold ${Math.round(bandeau * 0.33)}px Arial, sans-serif`;
  ctx.textBaseline = "middle";
  const x = (sortie.width - l - bandeau * 0.17 - ctx.measureText(texte).width) / 2;
  ctx.drawImage(logo, 0, 0, logo.naturalWidth, hSource, x, canvas.height + bandeau * 0.1, l, h);
  ctx.fillText(texte, x + l + bandeau * 0.17, canvas.height + bandeau * 0.53);
  return sortie;
}

// Compresse un fichier image en un Blob WebP (redimensionné si trop grand).
// Si le navigateur ne sait pas encoder en WebP (très rare), on retombe sur JPEG.
export async function compresserImage(fichier, { tampon = false, largeurMax = LARGEUR_MAX, qualite = QUALITE } = {}) {
  const img = await chargerImage(fichier);
  const echelle = Math.min(1, largeurMax / Math.max(img.width, img.height));
  let canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * echelle));
  canvas.height = Math.max(1, Math.round(img.height * echelle));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  if (tampon) canvas = await ajouterTamponClub(canvas);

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
