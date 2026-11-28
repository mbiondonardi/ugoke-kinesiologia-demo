import React from 'react';
import { PlayCircle } from 'lucide-react';

// Ruta relativa: funciona igual en desarrollo y en dist/ publicado en una subcarpeta
const VIDEO_URL = 'assets/videos/video-tutorial-ayuda.mp4';

export default function VideoTutorial() {
  return (
    <section aria-labelledby="video-tutorial" className="panel space-y-5">
      <div className="space-y-2 max-w-2xl">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-ugoke-600 dark:text-ugoke-200">
          <PlayCircle className="w-4 h-4" aria-hidden="true" />
          Video tutorial · 3 min 41 s
        </p>
        <h2 id="video-tutorial" className="font-display font-semibold text-2xl md:text-3xl text-slate-900 dark:text-white">
          Mirá cómo se usa esta guía
        </h2>
        <p className="texto-suave">
          Un recorrido por toda la página, del inicio a la encuesta final. Si tenés dudas con la página, empezá por acá:
          podés pausarlo, volver atrás y verlo las veces que necesites.
        </p>
      </div>

      <video
        controls
        preload="metadata"
        playsInline
        className="w-full max-h-[70vh] rounded-lg bg-black border border-slate-200 dark:border-slate-700"
      >
        <source src={VIDEO_URL} type="video/mp4" />
        Tu navegador no puede reproducir este video. <a href={VIDEO_URL}>Descargalo acá</a>.
      </video>
    </section>
  );
}
