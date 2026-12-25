// Classement des techniques par thème, pour la recherche par listes déroulantes.
// Le thème est déduit de la section et du nom ; l'admin peut le forcer (item.theme).

export const THEMES = [
  { id: "projections", nom: "Projections", jp: "nage-waza", types: { koshi: "Hanches (koshi-waza)", te: "Bras et épaules (te-waza)", ashi: "Jambes (ashi-waza)", sutemi: "Sacrifices (sutemi-waza)", jujitsu: "Projections de jujitsu" } },
  { id: "cles", nom: "Clés", jp: "kansetsu-waza", types: { debout: "Poignet et bras, debout", coude: "Coude (juji, waki, ude…)", jambe: "Jambe" } },
  { id: "chutes", nom: "Chutes", jp: "ukemi", types: { arriere: "Chute arrière", avant: "Chute avant", laterale: "Chute latérale" } },
  { id: "positions", nom: "Positions et déplacements", jp: "shisei", types: { postures: "Postures debout", gardes: "Gardes au sol", mobilite: "Mobilité au sol" } },
  { id: "atemi", nom: "Coups", jp: "atemi-waza", types: { poing: "Poing et main", pied: "Pied et genou", autre: "Tête et coude" } },
  { id: "blocages", nom: "Blocages et parades", jp: "uke-waza" },
  { id: "immobilisations", nom: "Immobilisations", jp: "osae-komi-waza" },
  { id: "etranglements", nom: "Étranglements", jp: "shime-waza" },
  { id: "sol", nom: "Travail au sol", jp: "ne-waza", types: { renverser: "Renversements et retournements", degager: "Se dégager, sortir, défendre", garde: "Passer ou utiliser la garde", autre: "Contrôle et enchaînements" } },
  { id: "defense", nom: "Self-défense", jp: "goshin", types: { saisie: "Sur une saisie", coup: "Sur un coup", etranglement: "Sur un étranglement", duo: "Attaques imposées (duo système)" } },
  { id: "katas", nom: "Katas", jp: "kata", types: { nage: "Nage-no-kata", goshin: "Kodokan Goshin Jitsu" } },
];

export const trouverTheme = (id) => THEMES.find((t) => t.id === id);

export const sansAccent = (t) => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const typeProjection = (n) => {
  if (/makikomi|maki-komi|ura-nage|tomoe|tani-otoshi|yoko-|sumi-gaeshi|uki-waza/.test(n)) return "sutemi";
  if (/irimi|kaiten|kokyu|koshi-nage|shih?o-nage|tenshi|ude-kime/.test(n)) return "jujitsu";
  if (/goshi|kubi-nage|koshi/.test(n)) return "koshi";
  if (/^o-guruma|ashi|gake|hiza|uchi-mata|soto|(ko|o)-uchi/.test(n)) return "ashi";
  return "te";
};
const typeCle = (n) => (/(ashi|hiza)-hishigi/.test(n) ? "jambe" : /ude-hishigi|garami/.test(n) ? "coude" : "debout");
const typeCoup = (n) => (/atama|empi/.test(n) ? "autre" : /geri|barai|ke-?age|kekomi/.test(n) ? "pied" : "poing");
const typeSol = (n) => {
  if (/sortie|sortir|degage|defen|riposter|remettre|initiative/.test(n)) return "degager";
  if (/renvers|retourn/.test(n)) return "renverser";
  if (/garde|entre mes jambes/.test(n)) return "garde";
  return "autre";
};

// Renvoie { theme, type } ou null si la fiche n'est pas une technique.
export function classer(item, section) {
  const n = sansAccent(item.nom);
  const f = sansAccent(item.fr);
  const s = sansAccent(section?.titre);
  const projection = { theme: "projections", type: typeProjection(n) };

  if (/fiche du grade/.test(s) || /fiche officielle/.test(n)) return null;
  if (item.theme && trouverTheme(item.theme)) {
    const calcul = { projections: typeProjection, cles: typeCle, atemi: typeCoup, sol: typeSol }[item.theme];
    return { theme: item.theme, type: calcul?.(n) };
  }
  if (/duo syst/.test(s) || /attaques imposees|^series? a/.test(n)) return { theme: "defense", type: "duo" };
  if (/planche/.test(n) && /goshin/.test(n)) return { theme: "katas", type: "goshin" };
  if (n === "nage-no-kata") return { theme: "katas", type: "nage" };
  if (/^nage-waza/.test(n)) return { theme: "projections" };
  if (/shintai/.test(n)) return { theme: "positions", type: "postures" };
  if (/chute/.test(s) || /ukemi|^chute/.test(n)) {
    return { theme: "chutes", type: /arriere/.test(n) ? "arriere" : /avant/.test(n) ? "avant" : /laterale/.test(n) ? "laterale" : undefined };
  }
  if (/nage-no-kata/.test(s)) return { theme: "katas", type: "nage" };
  if (/goshin/.test(s)) return { theme: "katas", type: "goshin" };
  if (/self-defense/.test(s) || /defense sur/.test(n)) {
    return { theme: "defense", type: /jime/.test(n) ? "etranglement" : /tsuki|geri|shuto/.test(n) ? "coup" : "saisie" };
  }
  if (/mobilite/.test(s)) return { theme: "positions", type: "mobilite" };
  if (/blocage|uke-waza/.test(s) || /-uke$|^gedan-barai/.test(n)) return { theme: "blocages" };
  if (/tachi-waza|nage-waza/.test(s)) return projection;
  if (/jime$/.test(n) || /shime-waza/.test(s)) return { theme: "etranglements" };
  if (/hishigi|garami/.test(n) || /^(kote|shiho)-/.test(n)) return { theme: "cles", type: typeCle(n) };
  if (/-gatame$/.test(n) && !/sortie/.test(n)) return { theme: "immobilisations" };
  if (/travail en garde/.test(n)) return { theme: "positions", type: "gardes" };
  if (/sumi-gaeshi|yoko-guruma/.test(n)) return projection;
  if (/ne-waza/.test(s) && !/kansetsu|osae/.test(s)) return { theme: "sol", type: typeSol(`${n} ${f}`) };
  if (/osae/.test(s)) return { theme: "immobilisations" };
  if (/atemi|^jujitsu$/.test(s) ) return { theme: "atemi", type: typeCoup(n) };
  if (/kansetsu|cles/.test(s)) return { theme: "cles", type: typeCle(n) };
  return { theme: "sol", type: typeSol(n) };
}

// Une même technique est écrite de plusieurs façons dans les guides
// (Haraï-goshi / Harai-goshi, tsuri-komi / tsurikomi, gesa / kesa).
const cleNom = (t) => sansAccent(t).replace(/[^a-z0-9]/g, "").replace(/gesa/g, "kesa").replace(/kasuki/g, "kazuki");
const VARIANTES_UTILES = /^(defense|retournement|serie|deux)/;

// Liste sans doublon : { id, item, theme, type, lieux: [{ guide, grade }] }.
export function construireIndex(data) {
  const index = new Map();
  const ajouter = (guide, grade, section, items) => items.forEach((item) => {
    const classe = classer(item, section);
    if (!classe) return;
    let id = `${classe.theme}/${cleNom(item.nom)}`;
    if (VARIANTES_UTILES.test(sansAccent(item.nom))) id += `/${cleNom(item.fr)}`;
    const lieu = { guide, grade };
    const deja = index.get(id);
    if (!deja) return index.set(id, { id, item, ...classe, noms: `${item.nom} ${item.fr || ""}`, lieux: [lieu] });
    if (!deja.lieux.some((l) => l.grade === grade)) deja.lieux.push(lieu);
    deja.noms += ` ${item.nom} ${item.fr || ""}`;
    // On garde la fiche la plus complète.
    const poids = (it) => (it.images?.length || 0) * 2 + (it.video ? 2 : 0) + (it.fr ? 1 : 0);
    if (poids(item) > poids(deja.item)) deja.item = item;
  });
  data.guides.forEach((guide) => guide.grades.forEach((grade) => grade.sections.forEach((section) => {
    if (section.type === "items") ajouter(guide, grade, section, section.contenu);
  })));
  // Techniques présentes seulement sur une planche. Les attaques imposées sont déjà classées par série.
  (data.planches || []).forEach((planche) => {
    if (planche.rubrique === "duo syst") return;
    const propres = planche.groupes.flatMap((g) => g.techniques).filter((t) => !t.fiche);
    ajouter({ id: "planche", nom: "Planche" }, planche, { titre: planche.rubrique || planche.nom }, propres);
  });
  return [...index.values()].sort((a, b) => a.item.nom.localeCompare(b.item.nom, "fr"));
}

// Écriture « comme ça se prononce » : o goshi, ogoci, ousoto, foute…
const phonetique = (t) => sansAccent(t)
  .replace(/[^a-z0-9]/g, "")
  .replace(/ou/g, "u").replace(/ph/g, "f").replace(/sh|ch/g, "s").replace(/ts|tz|z/g, "s")
  .replace(/c(?=[eiy])/g, "s").replace(/qu|q|c/g, "k").replace(/dj/g, "j")
  .replace(/y/g, "i").replace(/h/g, "").replace(/(.)\1+/g, "$1");

// Distance entre la requête et le morceau de texte le plus proche.
function ecart(requete, texte) {
  let avant = new Array(texte.length + 1).fill(0);
  for (let i = 1; i <= requete.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= texte.length; j++) {
      ligne[j] = Math.min(avant[j] + 1, ligne[j - 1] + 1, avant[j - 1] + (requete[i - 1] === texte[j - 1] ? 0 : 1));
    }
    avant = ligne;
  }
  return Math.min(...avant);
}

export function filtrer(index, { theme, type, lieu, texte }) {
  const [guideId, gradeId] = (lieu || "").split("/");
  const base = index.filter((e) =>
    (!theme || e.theme === theme) && (!type || e.type === type) &&
    (!lieu || e.lieux.some((l) => l.guide.id === guideId && (!gradeId || l.grade.id === gradeId))));
  const brut = sansAccent(texte).replace(/[^a-z0-9]/g, "");
  if (brut.length < 2) return base;
  const exacts = base.filter((e) => sansAccent(e.noms).replace(/[^a-z0-9]/g, "").includes(brut));
  if (exacts.length) return exacts;
  const q = phonetique(texte);
  if (q.length < 3) return [];
  const tolerance = q.length < 5 ? 0 : q.length < 8 ? 1 : 2;
  return base
    .map((e) => ({ e, d: ecart(q, phonetique(e.item.nom)) }))
    .filter((r) => r.d <= tolerance)
    .sort((a, b) => a.d - b.d)
    .map((r) => r.e);
}
