// Un brouillon admin est une copie complète des données : sans précaution, il
// masque sur cet appareil les images publiées depuis sa création.

// Mot de passe remplacé le 24/12/2026 : un vieux brouillon ne doit pas le rétablir.
const ANCIENNE_EMPREINTE = "32ce545c88241948aadccb0a71ed9b477a7f";

// images/club-fd-164-0.webp et images/club-gm-164-0.webp sont deux versions du même dessin.
const cleDessin = (ref) => {
  const m = /^images\/club-(?:(?:d|bb|hd|fd|gm|t|v2|judogi)-)*(.+?)(?:-b)?\.webp$/.exec(ref);
  if (m) return m[1];
  // Affiches fédérales : v-x352.webp puis v-x352-hd.webp.
  return /^images\/(v-x\d+)(?:-hd)?\.webp$/.exec(ref)?.[1];
};

const fiches = function* (data) {
  for (const guide of data.guides) {
    for (const bloc of [guide, ...guide.grades]) {
      for (const section of bloc.sections || []) if (section.type === "items") yield* section.contenu;
    }
  }
  for (const planche of data.planches || []) for (const g of planche.groupes) yield* g.techniques;
};

// Empreinte d'une planche, pour savoir si l'enseignant l'a modifiée dans son brouillon.
export function empreintePlanche({ empreintes: _, ...planche }) {
  let h = 5381;
  for (const c of JSON.stringify(normaliser(planche))) h = (h * 33 + c.codePointAt(0)) >>> 0;
  return h.toString(36);
}

// Nom sans dossier ni extension : les anciens noms gardés dans data.json ne doivent pas être téléchargés.
const nomImage = (r) => (r || "").replace(/^images\//, "").replace(/\.webp$/, "");

// Remplace dans le brouillon les dessins retirés du site par leur nouvelle version.
// Les autres modifications de l'enseignant ne changent pas.
export function actualiserBrouillon(brouillon, publiees) {
  const copie = structuredClone(brouillon);
  // Brouillon commencé avant l'arrivée du menu « Planches complètes ».
  if (!copie.planches && publiees.planches) copie.planches = structuredClone(publiees.planches);
  // Le code moral n'était pas modifiable avant l'ajout des explications.
  if (copie.codeMoral && !copie.codeMoral.some((v) => v.explication)) copie.codeMoral = structuredClone(publiees.codeMoral);
  // Dessins du code moral remplacés sur le site : le brouillon les suit s'il avait encore l'ancien.
  for (const v of copie.codeMoral || []) {
    const p = publiees.codeMoral?.find((x) => x.imageAvant && x.imageAvant === nomImage(v.image));
    if (p) Object.assign(v, { image: p.image, imageAvant: p.imageAvant });
  }
  // Explications publiées depuis le début du brouillon ; celles modifiées ici sont gardées.
  for (const c of ["principes", "explications", "facettes", "defenses"]) if (publiees[c]) copie[c] = { ...structuredClone(publiees[c]), ...copie[c] };
  // Explications corrigées sur le site : le brouillon les suit s'il avait encore l'ancien texte.
  for (const [c, avant] of Object.entries(publiees.explicationsAvant || {}))
    if (JSON.stringify(copie.explications?.[c]) === JSON.stringify(avant)) copie.explications[c] = structuredClone(publiees.explications[c]);
  // Projections : ajoute la position des pieds et suit les textes corrigés, sauf ceux modifiés ici.
  for (const [c, p] of Object.entries(publiees.principes || {})) {
    const avant = publiees.principesAvant?.[c] || {};
    const garde = Object.entries(copie.principes[c]).filter(([champ, texte]) => texte !== avant[champ]);
    copie.principes[c] = { ...p, ...Object.fromEntries(garde) };
  }
  if (publiees.principesAvant) copie.principesAvant = publiees.principesAvant;
  // Défenses : une défense restée identique à l'ancien texte publié suit la correction.
  for (const [c, ancienne] of Object.entries(publiees.defensesAvant || {})) {
    if (JSON.stringify(copie.defenses[c]) === JSON.stringify(ancienne)) copie.defenses[c] = publiees.defenses[c];
  }
  if (publiees.defensesAvant) copie.defensesAvant = publiees.defensesAvant;
  const enLigne = new Set();
  for (const f of fiches(publiees)) (f.images || []).forEach((r) => enLigne.add(r));
  for (const p of publiees.planches || []) (p.grandes || []).forEach((g) => enLigne.add(g.image));
  const parCle = new Map([...enLigne].map((r) => [cleDessin(r), r]).filter(([c]) => c));
  const nouvelle = (r) => (enLigne.has(r) ? r : parCle.get(cleDessin(r) ?? "") || r);

  const traductions = new Map([...fiches(publiees)].map((f) => [f.id, f.fr]));
  const sansExplication = new Set([...fiches(publiees)].filter((f) => f.sansExplication).map((f) => f.id));
  const defenses = new Map([...fiches(publiees)].map((f) => [f.id, f.defense]));
  // Fiche dont les images n'ont pas été modifiées ici : elle suit les images publiées.
  const changees = new Map([...fiches(publiees)].filter((f) => f.imagesAvant).map((f) => [f.id, f]));
  for (const f of fiches(copie)) {
    const p = changees.get(f.id);
    if (p?.imagesAvant.includes((f.images || []).map(nomImage).join("|"))) Object.assign(f, { images: p.images, legendes: p.legendes, imagesAvant: p.imagesAvant });
    if (!f.defense && defenses.get(f.id)) f.defense = defenses.get(f.id);
    if (sansExplication.has(f.id)) f.sansExplication = true;
    if (!f.fr) f.fr = traductions.get(f.id) || f.fr;
    if (f.images) f.images = f.images.map(nouvelle);
    if (f.vignette) f.vignette = nouvelle(f.vignette);
    if (f.legendes) f.legendes = Object.fromEntries(Object.entries(f.legendes).map(([r, l]) => [nouvelle(r), l]));
  }
  for (const p of copie.planches || []) for (const g of p.grandes || []) g.image = nouvelle(g.image);
  // Une planche restée identique à une ancienne version publiée suit la nouvelle version.
  const avant = new Map((brouillon.planches || []).map((p) => [p.id, empreintePlanche(p)]));
  copie.planches = copie.planches?.map((p) => {
    const enLigneP = publiees.planches?.find((x) => x.id === p.id);
    return [empreintePlanche(p), avant.get(p.id)].some((e) => enLigneP?.empreintes?.includes(e)) ? structuredClone(enLigneP) : p;
  });
  if (copie.adminPasswordHash?.startsWith(ANCIENNE_EMPREINTE)) copie.adminPasswordHash = publiees.adminPasswordHash;
  return copie;
}

const normaliser = (v) => {
  if (Array.isArray(v)) return v.map(normaliser);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, normaliser(v[k])]));
  return v;
};
export const identiques = (a, b) => JSON.stringify(normaliser(a)) === JSON.stringify(normaliser(b));
