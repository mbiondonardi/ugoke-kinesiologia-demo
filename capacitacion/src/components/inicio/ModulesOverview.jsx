import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { modulesData } from '../../data/modulesData';
import { useProgress } from '../../services/progress';

export default function ModulesOverview({ onSelectModule }) {
  const { done } = useProgress();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="titulo-seccion">Qué vas a aprender</h2>
        <p className="texto-suave mt-1">Son 4 módulos cortos. Podés hacerlos en orden o ir directo al que necesites.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modulesData.map((mod) => {
          const isDone = done.includes(mod.id);
          return (
            <button
              key={mod.id}
              type="button"
              data-modulo={mod.id}
              onClick={() => onSelectModule(mod.id)}
              className="group fondo-pastel rounded-[2rem] p-6 md:p-8 text-left flex flex-col gap-2 transition active:scale-[0.995]"
            >
              <span className="flex items-center justify-between gap-3 w-full text-xs font-bold text-slate-800 dark:text-slate-200">
                Módulo {mod.number}
                {isDone && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Terminado
                  </span>
                )}
              </span>
              <span className="font-display font-semibold text-2xl text-ugoke-700 dark:text-ugoke-100">{mod.title}</span>
              <span className="texto-suave flex-1">{mod.description}</span>
              <span className="inline-flex items-center gap-1.5 pt-2 font-bold text-sm text-ugoke-700 dark:text-ugoke-100">
                {isDone ? 'Repasar' : 'Entrar al módulo'}
                <ArrowRight className="w-5 h-5 transition group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
