// Stockage local (IndexedDB) du brouillon admin.
// Un site statique ne peut pas écrire de fichiers : les modifications de
// l'enseignant sont conservées ici, sur son appareil, jusqu'à publication.
import { openDB } from "idb";

const NOM_BASE = "guides-jujitsu-brouillon";
const VERSION_BASE = 1;
const MAGASIN_DONNEES = "donnees"; // { id: 'brouillon', valeur: <objet data complet> }
const MAGASIN_IMAGES = "imagesNouvelles"; // { id: <idImage>, blob: <Blob webp> }

let promesseDB;
function getDB() {
  if (!promesseDB) {
    promesseDB = openDB(NOM_BASE, VERSION_BASE, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(MAGASIN_DONNEES)) db.createObjectStore(MAGASIN_DONNEES);
        if (!db.objectStoreNames.contains(MAGASIN_IMAGES)) db.createObjectStore(MAGASIN_IMAGES);
      },
    });
  }
  return promesseDB;
}

export async function lireBrouillon() {
  const db = await getDB();
  return db.get(MAGASIN_DONNEES, "brouillon");
}

export async function ecrireBrouillon(data) {
  const db = await getDB();
  return db.put(MAGASIN_DONNEES, data, "brouillon");
}

export async function supprimerBrouillon() {
  const db = await getDB();
  await db.delete(MAGASIN_DONNEES, "brouillon");
  await viderImagesNouvelles();
}

export async function ajouterImageNouvelle(id, blob) {
  const db = await getDB();
  return db.put(MAGASIN_IMAGES, blob, id);
}

export async function lireImageNouvelle(id) {
  const db = await getDB();
  return db.get(MAGASIN_IMAGES, id);
}

export async function listerImagesNouvelles() {
  const db = await getDB();
  const cles = await db.getAllKeys(MAGASIN_IMAGES);
  const valeurs = await db.getAll(MAGASIN_IMAGES);
  const map = new Map();
  cles.forEach((cle, i) => map.set(cle, valeurs[i]));
  return map;
}

export async function supprimerImageNouvelle(id) {
  const db = await getDB();
  return db.delete(MAGASIN_IMAGES, id);
}

async function viderImagesNouvelles() {
  const db = await getDB();
  return db.clear(MAGASIN_IMAGES);
}
