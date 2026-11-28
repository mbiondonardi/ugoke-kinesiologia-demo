import React from 'react';
import { Maximize2 } from 'lucide-react';

export default function GeniallyViewer({
  url,
  title = "Guía interactiva",
  subtitle = "Recorré la presentación paso a paso."
}) {
  if (!url) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h2 className="titulo-seccion">{title}</h2>
          {subtitle && <p className="texto-suave">{subtitle}</p>}
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-suave max-w-full"
        >
          <Maximize2 className="w-4 h-4" aria-hidden="true" />
          <span>Ver en pantalla completa</span>
        </a>
      </div>

      {/* Contenedor responsive con proporción 16:9 */}
      <div
        className="relative w-full rounded-[2rem] overflow-hidden bg-slate-100 dark:bg-slate-900"
        style={{ paddingTop: '56.25%' }}
      >
        <iframe
          title={title}
          src={url}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 w-full h-full border-0"
          allow="fullscreen"
          allowFullScreen
        />
      </div>
    </div>
  );
}
