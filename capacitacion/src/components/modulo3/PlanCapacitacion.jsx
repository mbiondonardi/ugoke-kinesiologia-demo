import React from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';

// Rutas relativas: funcionan igual en desarrollo y en dist/ publicado en una subcarpeta
const PDF_URL = 'docs/Plan_de_Capacitacion_Ugoke.pdf';
const PDF_NOMBRE = 'Plan de Capacitación - Ugoke.pdf';
const PORTADA = 'assets/images/plan-capacitacion-portada.png';

const secciones = [
  'Fundamentación',
  'Objetivos',
  'Contenidos',
  'Estrategias metodológicas',
  'Recursos',
  'Fuentes de información',
  'Tiempo y secuencia',
  'Evaluación',
  'Seguimiento'
];

export default function PlanCapacitacion() {
  return (
    <section aria-labelledby="plan-capacitacion" className="panel">
      <div className="grid grid-cols-1 md:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)] gap-6 md:gap-10 items-start">
        {/* Portada: también abre el documento */}
        <a
          href={PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group block w-40 sm:w-48 md:w-full mx-auto md:mx-0 rounded-lg"
        >
          <span className="sr-only">Abrir el plan de capacitación en otra pestaña</span>
          <img
            src={PORTADA}
            alt=""
            width="909"
            height="1287"
            loading="lazy"
            className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 shadow-[0_12px_32px_-12px_rgba(10,120,178,0.35)] transition duration-200 group-hover:-translate-y-1"
          />
        </a>

        <div className="space-y-6 min-w-0">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-ugoke-600 dark:text-ugoke-200">
              Documento técnico-pedagógico · 2026
            </p>
            <h2 id="plan-capacitacion" className="font-display font-semibold text-2xl md:text-3xl text-slate-900 dark:text-white">
              Plan de capacitación
            </h2>
            <p className="texto-suave max-w-2xl">
              El documento completo detrás de esta guía: a quién está dirigida, qué tiene que lograr cada módulo,
              cómo se evalúa lo aprendido y con qué indicadores se hace el seguimiento.
            </p>
          </div>

          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div className="flex items-center gap-2">
              <dt className="sr-only">Formato</dt>
              <FileText className="w-4 h-4 text-ugoke-600 dark:text-ugoke-200" aria-hidden="true" />
              <dd className="font-semibold text-slate-800 dark:text-slate-100">PDF</dd>
            </div>
            <div>
              <dt className="sr-only">Extensión</dt>
              <dd className="text-slate-600 dark:text-slate-300">11 páginas</dd>
            </div>
            <div>
              <dt className="sr-only">Tamaño</dt>
              <dd className="text-slate-600 dark:text-slate-300">0,5 MB</dd>
            </div>
            <div>
              <dt className="sr-only">Autores</dt>
              <dd className="text-slate-600 dark:text-slate-300">Grupo 04</dd>
            </div>
          </dl>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Qué incluye</h3>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
              {secciones.map((seccion, i) => (
                <li key={seccion} className="flex items-baseline gap-3 text-sm text-slate-800 dark:text-slate-200">
                  <span className="w-5 shrink-0 text-right tabular-nums font-semibold text-ugoke-600 dark:text-ugoke-200">
                    {i + 1}
                  </span>
                  <span>{seccion}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-3">
            <a href={PDF_URL} download={PDF_NOMBRE} className="btn btn-primario">
              <Download className="w-5 h-5" aria-hidden="true" />
              <span>Descargar el plan</span>
            </a>
            <a href={PDF_URL} target="_blank" rel="noopener noreferrer" className="btn btn-suave">
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>Abrir en otra pestaña</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
