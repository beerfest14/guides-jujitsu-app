// Préparation des dessins d'une technique pour les refaire avec Gemini.
// Gemini ne lit pas les images d'un site à partir d'un lien : on lui joint des fichiers.

export const MAX_IMAGES = 10; // limite de fichiers par message dans Gemini

const nomFichier = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");

// Les photos FFJDA ne doivent pas servir de modèle.
export const estDessin = (ref) => !/ffjda/i.test(ref);

// Convertit un dessin en JPEG, sans la bande du club (que Gemini recopierait).
export async function preparerImage(ref, src, nom) {
  const reponse = await fetch(src);
  if (!reponse.ok) throw new Error("image introuvable");
  const image = await createImageBitmap(await reponse.blob());
  const bande = /\/club-(fd|gm)-/.test(ref) ? Math.round(image.width * 0.115) + 4 : 0;
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height - bande;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0);
  const blob = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.93));
  return new File([blob], `${nomFichier(nom)}.jpg`, { type: "image/jpeg" });
}

export function construirePrompt(item, vues, total = vues.length) {
  const liste = vues.map((v, i) => `- Image ${i + 1} : ${v.legende}`).join("\n");
  return `Tu es illustrateur de manuels de judo et de jujitsu. Redessine les images du guide technique de mon club.

TECHNIQUE : ${item.nom}${item.fr ? ` (${item.fr})` : ""}
Je te joins ${vues.length} dessin${vues.length > 1 ? "s" : ""} de référence${total > vues.length ? ` (sur ${total})` : ""}, dans l'ordre :
${liste}

FAÇON DE TRAVAILLER
- Crée une seule image par réponse. Commence par l'image 1.
- Quand j'écris « suivante », crée l'image suivante, dans le même style.
- Ne regroupe jamais plusieurs vues dans une même image.

POSITION (le plus important)
- Reproduis exactement la position de la référence : pieds, hanches, bras, têtes, saisies, sens de la projection et angle de vue.
- N'inverse jamais la gauche et la droite, ni les deux personnages.
- Chaque main saisit la même chose que sur la référence (manche, revers, dos, bras). Aucune main ne tient sa propre ceinture ni ne reste dans le vide.
- Si une partie est illisible, pose-moi une question au lieu d'inventer.

PERSONNAGES
- Garde la couleur de judogi de chaque personnage de la référence. S'ils sont deux : tori, qui fait la technique, est en blanc ; uke, qui la subit, est en bleu (#3E82EE).
- Judogis complets : col croisé, manches longues, pantalon long, tout de la même couleur. Les manches sont entières, jamais déchirées, et vont jusqu'au poignet. Jamais de hakama.
- Ceinture noire bien visible, nouée à la taille, avec ses deux pans quand l'angle le permet.
- Adultes, cheveux noirs courts, pieds nus, peau unie de couleur #F8D2B5.
- Visages lisses, sans yeux, ni nez, ni bouche.
- Anatomie correcte : deux bras, deux jambes et cinq doigts par main pour chacun. On voit tout de suite à qui appartient chaque membre.

STYLE
- Illustration de manuel technique, très nette, haute définition.
- Contours noirs, lisses, réguliers et assez épais, identiques sur toutes les images. Quelques plis simples sur les judogis.
- Couleurs en aplats, sans dégradé, sans ombre, sans effet photo.
- Fond uni vert clair (#C8D9CD), sans tapis ni décor.
- Format carré, corps entiers avec une marge autour. Si la référence est un gros plan, garde le même gros plan.
- Aucun texte, numéro, logo, flèche ni signature.

Avant de répondre, vérifie : couleurs des judogis, ceintures, nombre de bras et de jambes, position identique à la référence.`;
}
