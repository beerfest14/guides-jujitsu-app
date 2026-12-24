import { useState } from "react";
import { idYoutube } from "../lib/video";
import { NAVY, RED } from "../lib/constants";

// Vidéo de la technique. Le lecteur YouTube n'est chargé qu'au clic : la fiche
// reste légère et utilisable hors-ligne, et rien n'est envoyé à YouTube avant.
export default function LecteurVideo({ url, titre }) {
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
