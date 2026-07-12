// Empreinte SHA-256 d'un texte, encodée en hexadécimal.
// Utilisée pour ne jamais stocker le mot de passe admin en clair.
export async function sha256Hex(texte) {
  const donnees = new TextEncoder().encode(texte);
  const hash = await crypto.subtle.digest("SHA-256", donnees);
  return [...new Uint8Array(hash)].map((o) => o.toString(16).padStart(2, "0")).join("");
}
