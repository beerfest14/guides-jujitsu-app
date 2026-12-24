// Mise à jour de l'application installée et préparation du mode hors-ligne.
import { registerSW } from "virtual:pwa-register";
import { BASE_PATH } from "./constants";

// L'application vérifie si une nouvelle version existe à l'ouverture, puis à
// chaque retour au premier plan. Elle se recharge seule dès qu'elle est prête.
export function activerMisesAJour() {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, enregistrement) {
      if (!enregistrement) return;
      const verifier = () => {
        if (document.visibilityState === "visible" && navigator.onLine) enregistrement.update().catch(() => {});
      };
      document.addEventListener("visibilitychange", verifier);
      setInterval(verifier, 60 * 60 * 1000);
    },
  });
}

// Charge en tâche de fond les images des guides : le service worker les garde
// pour la consultation hors-ligne. Une image en échec sera reprise à la
// prochaine ouverture, sans bloquer l'application.
export async function preparerHorsLigne(data) {
  if (!("serviceWorker" in navigator) || !navigator.onLine) return;
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) {
    await new Promise((ok) => navigator.serviceWorker.addEventListener("controllerchange", ok, { once: true }));
  }
  const images = [...new Set(JSON.stringify(data).match(/images\/[^"]+?\.\w+(?=")/g) || [])].map((ref) => BASE_PATH + ref);
  let suivante = 0;
  const telecharger = async () => {
    while (suivante < images.length) {
      const url = images[suivante++];
      try {
        if (!(await caches.match(url))) await (await fetch(url)).blob();
      } catch { /* reprise à la prochaine ouverture */ }
    }
  };
  await Promise.all([telecharger(), telecharger(), telecharger(), telecharger()]);

  // Libère la place prise par les images des versions précédentes.
  const utiles = new Set(images.map((url) => new URL(url, location.href).href));
  const cache = await caches.open("images-guides");
  for (const requete of await cache.keys()) if (!utiles.has(requete.url)) await cache.delete(requete);
}

// Bouton « Mettre à jour » : repart de la version en ligne. Les images déjà
// téléchargées et le brouillon admin sont conservés.
export async function forcerMiseAJour() {
  const reponse = await fetch(`${BASE_PATH}index.html?maj=${Date.now()}`, { cache: "no-store" });
  if (!reponse.ok) throw new Error("site injoignable");
  for (const nom of await caches.keys()) if (nom !== "images-guides") await caches.delete(nom);
  for (const e of await navigator.serviceWorker.getRegistrations()) await e.unregister();
  location.reload();
}
