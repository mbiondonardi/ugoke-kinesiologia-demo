import React from 'react';
import { ExternalLink } from 'lucide-react';

export default function UsabilitySurvey() {
  const formUrl = "https://docs.google.com/forms/d/e/1FAIpQLSfP61B458B4NkDTpelKecJvhgsEabrVsIHtqaWoQOf9DUkaIA/viewform";

  return (
    <div className="no-print panel space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="titulo-seccion">La encuesta</h2>
        <a
          href={formUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-suave shrink-0 self-start sm:self-auto"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          <span>Abrir en otra pestaña</span>
        </a>
      </div>

      <div className="w-full rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950">
        <iframe
          src={`${formUrl}?embedded=true`}
          width="100%"
          height="850"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          title="Encuesta de opinión sobre la capacitación de Ugoke"
          className="w-full border-0"
        >
          Cargando la encuesta...
        </iframe>
      </div>
    </div>
  );
}
