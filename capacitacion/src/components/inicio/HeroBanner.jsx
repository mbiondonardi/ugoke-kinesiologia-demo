import React from 'react';
import { ArrowRight, Check, ExternalLink, RotateCcw } from 'lucide-react';
import { modulesData } from '../../data/modulesData';
import { resetProgress, useProgress } from '../../services/progress';
import IlustracionCasa from './IlustracionCasa';

// Cinta que une las paradas en pantallas grandes (centros de columna: 12,5 %, 37,5 %, 62,5 % y 87,5 %)
const TRAIL = 'M125 78 C 200 78, 300 32, 375 32 S 550 78, 625 78 S 800 32, 875 32';

export default function HeroBanner({ setActiveTab }) {
  const { done } = useProgress();
  const total = modulesData.length;
  const doneCount = modulesData.filter((mod) => done.includes(mod.id)).length;
  const next = modulesData.find((mod) => !done.includes(mod.id));
  const lastDoneIndex = modulesData.reduce((last, mod, i) => (done.includes(mod.id) ? i : last), -1);
  const filled = Math.min((lastDoneIndex + 1) / (total - 1), 1);

  let title = 'Aprendé a usar Ugoke, paso a paso';
  let intro = 'Te mostramos cómo entrar, ver tus ejercicios y pedirle ayuda a tu kinesiólogo. Vas a tu ritmo y podés volver cuando quieras.';
  let actionLabel = 'Empezar por el módulo 1';
  let actionTab = modulesData[0].id;

  if (!next) {
    title = '¡Terminaste la capacitación!';
    intro = 'Podés repasar cualquier módulo cuando quieras. ¿Nos contás cómo te fue?';
    actionLabel = 'Dejar mi opinión';
    actionTab = 'encuesta';
  } else if (doneCount > 0) {
    title = '¡Vas muy bien! Seguí por acá';
    intro = `Ya terminaste ${doneCount} de ${total} módulos. Retomá cuando quieras: guardamos tu avance en este dispositivo.`;
    actionLabel = `Seguir con el módulo ${next.number}`;
    actionTab = next.id;
  }

  return (
    <div className="space-y-10 md:space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6 md:gap-10 items-center">
        <IlustracionCasa className="order-first md:order-last w-56 sm:w-72 md:w-full max-w-[25rem] mx-auto md:mr-0" />

        <div className="space-y-5">
          <h1 className="font-display font-semibold text-3xl sm:text-5xl lg:text-6xl text-ugoke-600 dark:text-ugoke-100 break-words">
            {title}
          </h1>
          <p className="text-base max-w-xl text-slate-800 dark:text-slate-200">{intro}</p>
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button type="button" onClick={() => setActiveTab(actionTab)} className="btn btn-primario">
              <span>{actionLabel}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <a
              href="https://ugoke.com.ar/login"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-suave"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>Entrar a Ugoke</span>
            </a>
          </div>
        </div>
      </div>

      {/* Tu recorrido: cada parada lleva a su módulo */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-5 md:mb-6">
          <h2 className="titulo-seccion">Tu recorrido</h2>
          <p className="text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-200">
            {doneCount} de {total} módulos
          </p>
        </div>

        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 110"
            preserveAspectRatio="none"
            className="hidden md:block absolute left-0 top-0 w-full h-[110px]"
          >
            <path d={TRAIL} fill="none" strokeWidth="16" strokeLinecap="round" className="stroke-ugoke-100 dark:stroke-slate-800" />
            <path
              d={TRAIL}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - filled}
              className={`stroke-ugoke-600 dark:stroke-ugoke-200 transition-all duration-700 ${filled === 0 ? 'opacity-0' : ''}`}
            />
          </svg>

          <ol className="relative grid grid-cols-1 md:grid-cols-4">
            {modulesData.map((mod, i) => {
              const isDone = done.includes(mod.id);
              const isNext = next?.id === mod.id;
              return (
                <li key={mod.id} data-modulo={mod.id} className={`relative ${i % 2 === 0 ? 'md:pt-[46px]' : ''}`}>
                  {/* Tramo vertical de la cinta en el celular */}
                  {i < total - 1 && (
                    <span
                      aria-hidden="true"
                      className={`md:hidden absolute left-[29px] top-16 bottom-0 w-[6px] ${isDone ? 'bg-ugoke-600 dark:bg-ugoke-200' : 'bg-ugoke-100 dark:bg-slate-800'}`}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab(mod.id)}
                    aria-current={isNext ? 'step' : undefined}
                    className="group w-full flex md:flex-col items-center gap-3 md:gap-2 pb-5 md:pb-0 text-left md:text-center rounded-3xl"
                  >
                    <span className={`relative w-16 h-16 shrink-0 rounded-full flex items-center justify-center font-display font-semibold text-[24px] transition group-hover:scale-105 group-active:scale-95 ${
                      isDone
                        ? 'bg-ugoke-600 text-white dark:bg-ugoke-200 dark:text-ugoke-950'
                        : `fondo-pastel text-ugoke-700 dark:text-ugoke-100 ${isNext ? 'border-[3px] border-ugoke-600 dark:border-ugoke-200 aro-siguiente' : ''}`
                    }`}>
                      {isDone ? <Check className="w-7 h-7 stroke-[3]" aria-hidden="true" /> : mod.number}
                    </span>
                    <span>
                      <span className="block font-bold text-sm text-slate-900 dark:text-white group-hover:underline underline-offset-2">
                        <span className="sr-only">Módulo {mod.number}: </span>
                        {mod.shortTitle}
                      </span>
                      {(isDone || isNext) && (
                        <span className={`block text-xs font-semibold ${isDone ? 'text-emerald-700 dark:text-emerald-300' : 'text-ugoke-600 dark:text-ugoke-200'}`}>
                          {isDone ? 'Terminado' : 'Seguí por acá'}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {doneCount > 0 && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={resetProgress}
              className="inline-flex items-center gap-1.5 min-h-11 px-2 rounded-full text-xs font-semibold text-slate-800 dark:text-slate-200 hover:underline underline-offset-2"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Empezar de nuevo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
