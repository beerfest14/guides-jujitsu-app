// Couleurs et constantes partagées dans toute l'application.
export const NAVY = "#1C2C5B";
export const RED = "#C1272D";

// Chemin du data.json publié (relatif, compatible avec n'importe quel sous-dossier GitHub Pages).
export const CHEMIN_DATA_JSON = `${import.meta.env.BASE_URL}data.json`;
// Les références d'images stockées dans data.json incluent déjà le préfixe "images/"
// (ex: "images/abc123.webp") : ne pas le rajouter ici, sous peine de "images/images/...".
export const BASE_PATH = import.meta.env.BASE_URL;

export const TYPES_SECTION = ["items", "criteres", "quiz", "texte"];
