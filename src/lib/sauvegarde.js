// Sauvegarde complète et restauration : un unique fichier JSON autonome,
// contenant les données ET les images encodées en base64 (comme le fichier
// d'origine "guides-jujitsu-donnees-illustrees.json"). Portabilité maximale :
// une seule sauvegarde contient tout, sans dépendre du dépôt GitHub.
import { listerImagesNouvelles, ajouterImageNouvelle } from "./db";

function blobVersDataURL(blob) {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resolve(lecteur.result);
    lecteur.onerror = reject;
    lecteur.readAsDataURL(blob);
  });
}

// "images/xxx.webp" / "brouillon:xxx.webp" -> "lib:xxx" (partout dans l'objet).
function versReferencesLib(valeur) {
  if (typeof valeur === "string") {
    if (valeur.startsWith("images/")) return "lib:" + retirerExtension(valeur.slice("images/".length));
    if (valeur.startsWith("brouillon:")) return "lib:" + retirerExtension(valeur.slice("brouillon:".length));
    return valeur;
  }
  if (Array.isArray(valeur)) return valeur.map(versReferencesLib);
  if (valeur && typeof valeur === "object") {
    const copie = {};
    for (const [cle, val] of Object.entries(valeur)) copie[versReferencesLib(cle)] = versReferencesLib(val);
    return copie;
  }
  return valeur;
}

// "lib:xxx" -> "brouillon:<clef réelle avec extension>" (à partir du mapping construit à l'import).
function depuisReferencesLib(valeur, mappingIdVersClef) {
  if (typeof valeur === "string") {
    if (valeur.startsWith("lib:")) {
      const id = valeur.slice(4);
      const clef = mappingIdVersClef[id];
      return clef ? "brouillon:" + clef : valeur;
    }
    return valeur;
  }
  if (Array.isArray(valeur)) return valeur.map((v) => depuisReferencesLib(v, mappingIdVersClef));
  if (valeur && typeof valeur === "object") {
    const copie = {};
    for (const [cle, val] of Object.entries(valeur)) copie[depuisReferencesLib(cle, mappingIdVersClef)] = depuisReferencesLib(val, mappingIdVersClef);
    return copie;
  }
  return valeur;
}

const retirerExtension = (clef) => clef.replace(/\.[a-zA-Z0-9]+$/, "");

function collecterReferencesImages(valeur, ensemble) {
  if (typeof valeur === "string") {
    if (valeur.startsWith("images/")) ensemble.add({ origine: "images", clef: valeur.slice("images/".length) });
    else if (valeur.startsWith("brouillon:")) ensemble.add({ origine: "brouillon", clef: valeur.slice("brouillon:".length) });
  } else if (Array.isArray(valeur)) {
    valeur.forEach((v) => collecterReferencesImages(v, ensemble));
  } else if (valeur && typeof valeur === "object") {
    Object.values(valeur).forEach((v) => collecterReferencesImages(v, ensemble));
  }
}

// Construit le fichier de sauvegarde complète (JSON, images en base64).
export async function construireSauvegardeComplete(data, basePath) {
  const references = new Set();
  collecterReferencesImages(data, references);
  // Set ne déduplique pas les objets par valeur : on regroupe manuellement.
  const parClef = new Map();
  for (const ref of references) parClef.set(ref.clef, ref);

  const imagesNouvelles = await listerImagesNouvelles();
  const imageLib = {};

  await Promise.all(
    [...parClef.values()].map(async ({ origine, clef }) => {
      const id = retirerExtension(clef);
      try {
        let blob;
        if (origine === "brouillon") blob = imagesNouvelles.get(clef);
        else {
          const reponse = await fetch(basePath + "images/" + clef);
          if (reponse.ok) blob = await reponse.blob();
        }
        if (blob) imageLib[id] = await blobVersDataURL(blob);
      } catch { /* image inaccessible : absente de la sauvegarde, signalé nulle part car cas rarissime hors-ligne */ }
    })
  );

  const donneesAvecLib = versReferencesLib(data);
  return { ...donneesAvecLib, imageLib };
}

// Lit un fichier de sauvegarde (JSON) et restitue des données actives :
// les images base64 sont stockées en brouillon local (IndexedDB), les
// références "lib:ID" sont transformées en "brouillon:ID.ext".
export async function restaurerSauvegarde(fichierTexte) {
  const json = JSON.parse(fichierTexte);
  if (!json.guides) throw new Error("Fichier de sauvegarde invalide : le champ « guides » est manquant.");

  const imageLib = json.imageLib || {};
  const mappingIdVersClef = {};

  for (const [id, dataUrl] of Object.entries(imageLib)) {
    const correspondance = /^data:image\/([a-zA-Z0-9+.]+);base64,/.exec(dataUrl);
    if (!correspondance) continue;
    const format = correspondance[1] === "jpeg" ? "jpg" : correspondance[1];
    const clef = `${id}.${format}`;
    const blob = await (await fetch(dataUrl)).blob();
    await ajouterImageNouvelle(clef, blob);
    mappingIdVersClef[id] = clef;
  }

  const { imageLib: _ignore, ...reste } = json;
  return depuisReferencesLib(reste, mappingIdVersClef);
}
