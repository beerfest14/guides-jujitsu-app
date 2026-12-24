import { useState } from "react";
import { idYoutube } from "../lib/video";
import { NAVY, RED } from "../lib/constants";

// Une image extraite de la vidéo, fournie par YouTube. Masquée si elle n'existe
// pas (YouTube renvoie alors une image grise de 120 px) ou hors-ligne.
function ImageVideo({ id, n, titre, onClick }) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <button onClick={onClick} aria-label={`Lire la vidéo de ${titre}`}>
      <img
        src={`https://i.ytimg.com/vi/${id}/hq${n}.jpg`}
        alt={`Image ${n} de la vidéo : ${titre}`}
        className="w-full aspect-video object-cover rounded-lg bg-gray-100"
        onError={() => setVisible(false)}
        onLoad={(e) => { if (e.currentTarget.naturalWidth <= 120) setVisible(false); }}
      />
    </button>
  );
}

// Vidéo de la technique. Le lecteur YouTube n'est chargé qu'au clic : la fiche
// reste légère. Avec « apercu », trois images de la vidéo sont affichées
// au-dessus du bouton (utile quand la fiche a peu de photos).
export default function LecteurVideo({ url, titre, apercu }) {
  const [lecture, setLecture] = useState(false);
  const id = idYoutube(url);

  return (
    <div className="mt-6 no-print">
      <h4 className="font-black text-sm uppercase tracking-wide mb-2" style={{ color: NAVY }}>Vidéo</h4>
      {id && lecture && (
        <iframe
          className="w-full aspect-video rounded-xl bg-black"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={`Vidéo : ${titre}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      )}
      {id && !lecture && apercu && (
        <div className="mb-2">
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((n) => <ImageVideo key={n} id={id} n={n} titre={titre} onClick={() => setLecture(true)} />)}
          </div>
        </div>
      )}
      {id && !lecture && (
        <button
          onClick={() => setLecture(true)}
          className="w-full rounded-xl text-white font-bold flex items-center justify-center gap-3 py-5"
          style={{ background: NAVY }}
        >
          <span className="w-12 h-12 rounded-full flex items-center justify-center text-xl pl-1" style={{ background: RED }} aria-hidden="true">▶</span>
          Lire la vidéo ici
        </button>
      )}
      <a href={url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold underline" style={{ color: RED }}>
        {id ? "Ouvrir sur YouTube" : "Voir la vidéo"}
      </a>
    </div>
  );
}
