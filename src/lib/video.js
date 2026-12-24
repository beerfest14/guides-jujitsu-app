// Extrait l'identifiant d'une vidéo YouTube (formats watch?v=, youtu.be/, shorts/, embed/).
export function idYoutube(url) {
  const m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(url || "");
  return m ? m[1] : null;
}
