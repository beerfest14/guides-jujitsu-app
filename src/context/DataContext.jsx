import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CHEMIN_DATA_JSON, BASE_PATH } from "../lib/constants";
import { lireBrouillon, ecrireBrouillon, supprimerBrouillon, listerImagesNouvelles, ajouterImageNouvelle } from "../lib/db";
import { sha256Hex } from "../lib/crypto";
import { resoudreImage } from "../lib/imageUtils";
import { preparerZipPublication, telechargerBlob } from "../lib/zip";
import { actualiserBrouillon, identiques } from "../lib/brouillon";
import { preparerHorsLigne } from "../lib/miseAJour";
import { construireSauvegardeComplete, restaurerSauvegarde } from "../lib/sauvegarde";

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [donneesPubliees, setDonneesPubliees] = useState(null);
  const [data, setData] = useState(null); // données actives affichées (brouillon si présent, sinon publiées)
  const [aUnBrouillon, setAUnBrouillon] = useState(false);
  const [erreurChargement, setErreurChargement] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [imagesLocales, setImagesLocales] = useState(new Map());
  const chargementInitial = useRef(true);

  const rafraichirImagesLocales = useCallback(async () => {
    setImagesLocales(await listerImagesNouvelles());
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const reponse = await fetch(CHEMIN_DATA_JSON);
        if (!reponse.ok) throw new Error("data.json introuvable");
        const publiees = await reponse.json();
        setDonneesPubliees(publiees);
        preparerHorsLigne(publiees).catch(() => {});

        let brouillon = await lireBrouillon();
        if (brouillon) {
          const aJour = actualiserBrouillon(brouillon, publiees);
          if (identiques(aJour, publiees)) {
            // Plus aucune différence avec le site : le brouillon est inutile.
            await supprimerBrouillon();
            brouillon = null;
          } else {
            if (!identiques(aJour, brouillon)) await ecrireBrouillon(aJour);
            brouillon = aJour;
          }
        }
        if (brouillon) {
          setData(brouillon);
          setAUnBrouillon(true);
        } else {
          setData(publiees);
        }
        await rafraichirImagesLocales();
      } catch (e) {
        console.error(e);
        setErreurChargement(true);
      } finally {
        chargementInitial.current = false;
      }
    })();
  }, [rafraichirImagesLocales]);

  // Applique une fonction de modification sur une copie profonde des données,
  // et persiste immédiatement le résultat comme brouillon local.
  const mutate = useCallback((fn) => {
    setData((d) => {
      const copie = structuredClone(d);
      fn(copie);
      ecrireBrouillon(copie);
      setAUnBrouillon(true);
      return copie;
    });
  }, []);

  const connecterAdmin = useCallback(async (motDePasse) => {
    const empreinte = await sha256Hex(motDePasse);
    // Le mot de passe du site en ligne reste valable même si un brouillon local en contient un autre.
    if ([data?.adminPasswordHash, donneesPubliees?.adminPasswordHash].includes(empreinte)) {
      setAdmin(true);
      return true;
    }
    return false;
  }, [data, donneesPubliees]);

  const deconnecterAdmin = useCallback(() => setAdmin(false), []);

  const changerMotDePasse = useCallback((nouveauMotDePasse) => {
    return sha256Hex(nouveauMotDePasse).then((empreinte) => {
      mutate((d) => { d.adminPasswordHash = empreinte; });
    });
  }, [mutate]);

  const ajouterImage = useCallback(async (id, blob) => {
    await ajouterImageNouvelle(id, blob);
    await rafraichirImagesLocales();
  }, [rafraichirImagesLocales]);

  const abandonnerBrouillon = useCallback(async () => {
    await supprimerBrouillon();
    setData(donneesPubliees);
    setAUnBrouillon(false);
    setImagesLocales(new Map());
  }, [donneesPubliees]);

  const preparerPublication = useCallback(async () => {
    const blob = await preparerZipPublication(data);
    telechargerBlob(blob, "publication-guides-jujitsu.zip");
  }, [data]);

  const exporterSauvegardeComplete = useCallback(async () => {
    const sauvegarde = await construireSauvegardeComplete(data, import.meta.env.BASE_URL);
    const date = new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(sauvegarde)], { type: "application/json" });
    telechargerBlob(blob, `sauvegarde-guides-jujitsu-${date}.json`);
  }, [data]);

  const importerSauvegarde = useCallback(async (fichier) => {
    const texte = await fichier.text();
    const donneesRestaurees = await restaurerSauvegarde(texte);
    await ecrireBrouillon(donneesRestaurees);
    setData(donneesRestaurees);
    setAUnBrouillon(true);
    await rafraichirImagesLocales();
  }, [rafraichirImagesLocales]);

  const resoudreSrc = useCallback((reference) => resoudreImage(reference, BASE_PATH, imagesLocales), [imagesLocales]);

  // Un brouillon créé avant une mise à jour du site masque les nouveautés sur cet appareil.
  const brouillonPerime = aUnBrouillon && (data?.version || 1) < (donneesPubliees?.version || 1);

  const valeur = {
    brouillonPerime,
    data,
    erreurChargement,
    admin,
    aUnBrouillon,
    mutate,
    connecterAdmin,
    deconnecterAdmin,
    changerMotDePasse,
    ajouterImage,
    abandonnerBrouillon,
    preparerPublication,
    exporterSauvegardeComplete,
    importerSauvegarde,
    resoudreSrc,
  };

  return <DataContext.Provider value={valeur}>{children}</DataContext.Provider>;
}

export function useDonnees() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useDonnees doit être utilisé à l'intérieur de <DataProvider>");
  return ctx;
}
