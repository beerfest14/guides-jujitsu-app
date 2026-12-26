// Explication d'une technique selon les trois principes. Rangée par nom : une
// technique présente dans plusieurs grades n'a qu'un seul texte à modifier.
import { sansAccent } from "./themes";

export const clePrincipes = (nom) => sansAccent(nom).replace(/[^a-z0-9]/g, "");

export const PRINCIPES = [
  { cle: "kuzushi", nom: "Kuzushi", fr: () => "le déséquilibre" },
  { cle: "tsukuri", nom: "Tsukuri", fr: () => "le placement" },
  { cle: "kake", nom: "Kake", fr: (controle) => (controle ? "le contrôle final" : "la projection") },
];
