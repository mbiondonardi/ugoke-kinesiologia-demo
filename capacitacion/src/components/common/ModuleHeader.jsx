import React from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { modulesData } from '../../data/modulesData';
import { useProgress } from '../../services/progress';

// Encabezado de cada módulo, en su color: dónde estás, de qué se trata y (opcional) una acción
export default function ModuleHeader({ moduleId, title, intro, children }) {
  const { done } = useProgress();
  const mod = modulesData.find((m) => m.id === moduleId);

  return (
    <div className="no-print bloque flex flex-col md:flex-row md:items-end justify-between gap-5">
      <div className="space-y-3 max-w-3xl">
        <a
          href="#/inicio"
          className="inline-flex items-center gap-1.5 min-h-8 rounded-full text-xs font-bold text-ugoke-700 dark:text-ugoke-200 hover:underline underline-offset-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Tu recorrido
        </a>
        <div className="flex items-center gap-3 flex-wrap">
          <span aria-hidden="true" className="flex items-center gap-1.5">
            {modulesData.map((m) => (
              <span
                key={m.id}
                className={`w-2.5 h-2.5 rounded-full ${
                  m.number <= mod.number ? 'bg-ugoke-600 dark:bg-ugoke-200' : 'bg-white dark:bg-slate-700'
                }`}
              />
            ))}
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Módulo {mod.number} de {modulesData.length}
          </span>
          {done.includes(moduleId) && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Ya lo terminaste
            </span>
          )}
        </div>
        <h1 className="font-display font-semibold text-3xl md:text-5xl text-ugoke-700 dark:text-ugoke-100 break-words">
          {title}
        </h1>
        <p className="text-base text-slate-800 dark:text-slate-200">{intro}</p>
      </div>
      {children}
    </div>
  );
}
