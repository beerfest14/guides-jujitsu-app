// Script de migration des données (Étape 1).
// Lit le JSON d'origine (jamais modifié) et produit :
//   - public/images/<id>.webp pour chaque image de la bibliothèque
//   - public/data.json : données légères, sans base64, avec des chemins d'images
//   - scripts/rapport-migration.txt : rapport de contrôle
//
// Usage : node scripts/migrer-donnees.mjs

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import path from "node:path";

// Mot de passe admin par défaut utilisé si la migration est rejouée depuis zéro
// (changement ultérieur : voir README.md, section "Changer le mot de passe admin").
const MOT_DE_PASSE_PAR_DEFAUT = "Jujitsu@59";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RACINE_PROJET = path.resolve(__dirname, ".."); // guides-jujitsu-app/
const RACINE_DEPOT = path.resolve(RACINE_PROJET, ".."); // dossier parent contenant le JSON source

const CHEMIN_SOURCE = path.join(RACINE_DEPOT, "guides-jujitsu-donnees-illustrees.json");
const DOSSIER_PUBLIC = path.join(RACINE_PROJET, "public");
const DOSSIER_IMAGES = path.join(DOSSIER_PUBLIC, "images");
const CHEMIN_DATA_JSON = path.join(DOSSIER_PUBLIC, "data.json");
const CHEMIN_RAPPORT = path.join(__dirname, "rapport-migration.txt");

const rapport = [];
const log = (ligne) => { rapport.push(ligne); console.log(ligne); };

log(`=== Migration des données — ${new Date().toISOString()} ===`);
log(`Source : ${CHEMIN_SOURCE}`);

if (!existsSync(CHEMIN_SOURCE)) {
  console.error(`Fichier source introuvable : ${CHEMIN_SOURCE}`);
  process.exit(1);
}

const brut = readFileSync(CHEMIN_SOURCE, "utf8");
const donnees = JSON.parse(brut);

log(`Taille du JSON source : ${(brut.length / 1024 / 1024).toFixed(2)} Mo`);
log(`Nombre d'images dans imageLib : ${Object.keys(donnees.imageLib).length}`);

// ---------- 1. Extraction des images base64 vers de vrais fichiers ----------
mkdirSync(DOSSIER_IMAGES, { recursive: true });

let imagesEcrites = 0;
let imagesEnErreur = 0;
const idsImages = Object.keys(donnees.imageLib);

for (const id of idsImages) {
  const dataUri = donnees.imageLib[id];
  const correspondance = /^data:image\/([a-z0-9+.]+);base64,(.*)$/s.exec(dataUri);
  if (!correspondance) {
    log(`ERREUR : format inattendu pour l'image "${id}" (ignorée)`);
    imagesEnErreur++;
    continue;
  }
  const [, format, base64] = correspondance;
  if (format !== "webp") {
    log(`ATTENTION : image "${id}" au format "${format}" (attendu webp) — extraite quand même`);
  }
  const cheminFichier = path.join(DOSSIER_IMAGES, `${id}.webp`);
  writeFileSync(cheminFichier, Buffer.from(base64, "base64"));
  imagesEcrites++;
}

log(`Images extraites avec succès : ${imagesEcrites}`);
if (imagesEnErreur > 0) log(`Images en erreur : ${imagesEnErreur}`);

// ---------- 2. Réécriture des références "lib:ID" en chemins "images/ID.webp" ----------
let referencesReecrites = 0;
const idsReferences = new Set();
const idsInconnus = new Set();

const reecrireReferences = (valeur) => {
  if (typeof valeur === "string") {
    if (valeur.startsWith("lib:")) {
      const id = valeur.slice(4);
      idsReferences.add(id);
      if (!donnees.imageLib[id]) {
        idsInconnus.add(id);
        return valeur; // référence cassée : on la laisse telle quelle, signalée dans le rapport
      }
      referencesReecrites++;
      return `images/${id}.webp`;
    }
    return valeur;
  }
  if (Array.isArray(valeur)) return valeur.map(reecrireReferences);
  if (valeur && typeof valeur === "object") {
    const copie = {};
    for (const [cle, val] of Object.entries(valeur)) copie[cle] = reecrireReferences(val);
    return copie;
  }
  return valeur;
};

const guidesReecrits = reecrireReferences(donnees.guides);

log(`Références "lib:ID" réécrites : ${referencesReecrites}`);
log(`Identifiants d'images uniques référencés : ${idsReferences.size}`);

// ---------- 3. Construction du data.json léger (sans base64, sans mot de passe en clair) ----------
const empreinteMotDePasse = createHash("sha256").update(MOT_DE_PASSE_PAR_DEFAUT).digest("hex");

const donneesLegeres = {
  version: donnees.version,
  clubName: donnees.clubName,
  adminPasswordHash: empreinteMotDePasse,
  guides: guidesReecrits,
  codeMoral: donnees.codeMoral,
  lexique: donnees.lexique,
};

writeFileSync(CHEMIN_DATA_JSON, JSON.stringify(donneesLegeres));
const tailleData = Buffer.byteLength(JSON.stringify(donneesLegeres));
log(`data.json écrit : ${(tailleData / 1024).toFixed(1)} Ko (${CHEMIN_DATA_JSON})`);
if (tailleData > 500 * 1024) {
  log(`ATTENTION : data.json dépasse 500 Ko (contrainte de performance de l'étape 4).`);
}

// Note : le mot de passe d'origine ("password") n'est PAS repris dans data.json.
// Le mode admin de l'application utilisera un mot de passe distinct, haché en SHA-256.
log(`Champ "password" de la source volontairement exclu de data.json (sera haché côté application).`);

// ---------- 4. Rapport de contrôle ----------
log("");
log("--- Contrôle d'intégrité ---");

// a) Toutes les images de imageLib sont-elles référencées au moins une fois ?
const idsOrphelins = idsImages.filter((id) => !idsReferences.has(id));
log(`Images de la bibliothèque jamais référencées (orphelines) : ${idsOrphelins.length}`);
if (idsOrphelins.length > 0) log(`  -> ${idsOrphelins.join(", ")}`);

// b) Toutes les références pointent-elles vers une image existante ?
log(`Références pointant vers une image inexistante : ${idsInconnus.size}`);
if (idsInconnus.size > 0) log(`  -> ${[...idsInconnus].join(", ")}`);

// c) Vérification finale : aucune chaîne "lib:" ne doit subsister dans le JSON produit
const jsonFinal = JSON.stringify(donneesLegeres);
const refsRestantes = jsonFinal.match(/"lib:[a-zA-Z0-9_-]+"/g) || [];
log(`Références "lib:" restantes dans data.json : ${refsRestantes.length}`);

// d) Vérification que chaque fichier image référencé existe bien sur le disque
let fichiersManquants = 0;
for (const id of idsReferences) {
  if (donnees.imageLib[id] && !existsSync(path.join(DOSSIER_IMAGES, `${id}.webp`))) {
    fichiersManquants++;
    log(`  Fichier manquant sur le disque : images/${id}.webp`);
  }
}
log(`Fichiers image manquants sur le disque : ${fichiersManquants}`);

const succes = idsInconnus.size === 0 && refsRestantes.length === 0 && fichiersManquants === 0 && imagesEnErreur === 0;
log("");
log(succes ? "RÉSULTAT : migration réussie, aucune référence cassée." : "RÉSULTAT : des problèmes ont été détectés, voir ci-dessus.");

writeFileSync(CHEMIN_RAPPORT, rapport.join("\n") + "\n", "utf8");

if (!succes) process.exit(1);
