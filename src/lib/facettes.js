// « Aller plus loin » : data.facettes[clé du nom] = { moment, avant, apres, contres, variantes }.
// « La défense » : data.defenses[item.defense] = { attaque, etapes, conseil }, pour le
// kata Goshin-jutsu et les attaques imposées.
import { cleTechnique } from "./explications";

export const FACETTES = [
  { cle: "moment", nom: "Le bon moment", aide: "Les déplacements d'uke et de tori qui ouvrent la technique" },
  { cle: "avant", nom: "Enchaîner avant", aide: "Ce que tori peut faire pour amener cette technique" },
  { cle: "apres", nom: "Enchaîner après", aide: "Ce que tori peut faire si uke résiste, ou après la technique" },
  { cle: "contres", nom: "Les contres", aide: "Ce qu'uke peut faire contre cette technique" },
  { cle: "variantes", nom: "Autres formes", aide: "Des façons différentes de la faire" },
];

const cleFacettes = (item) => (item.sansExplication || item.defense ? null : cleTechnique(item.nom));

export function trouverFacettes(data, item) {
  const cle = cleFacettes(item);
  const valeur = cle && data.facettes?.[cle];
  return valeur ? { cle, valeur } : null;
}

export const trouverDefense = (data, item) => {
  const valeur = item.defense && data.defenses?.[item.defense];
  return valeur ? { cle: item.defense, valeur } : null;
};
