import React, { useState } from 'react';
import { Check, CheckCircle2, LogOut, RotateCcw, User } from 'lucide-react';

const STEPS = [
  {
    id: 'ingreso',
    title: 'Entrá con tu DNI',
    tip: 'Tu usuario es tu DNI. La primera vez, la clave te la da tu kinesiólogo.',
    action: 'Ingresar'
  },
  {
    id: 'perfil',
    title: 'Revisá tus datos',
    tip: 'En "Mi perfil" ves tus datos. Si alguno está mal, avisale a tu kinesiólogo.',
    action: 'Cambiar contraseña'
  },
  {
    id: 'clave',
    title: 'Elegí una clave tuya',
    tip: 'Usá una clave que puedas recordar y que otra persona no pueda adivinar.',
    action: 'Guardar'
  },
  {
    id: 'salida',
    title: 'Cerrá sesión al terminar',
    tip: 'Si el celular o la compu no son tuyos, tocá siempre "Cerrar sesión".',
    action: 'Cerrar sesión'
  }
];

const screenTitleClass = 'font-display font-semibold text-lg text-ugoke-600 dark:text-ugoke-200';
const rowClass = 'px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white';

// Datos de ejemplo fijos: la práctica no tiene campos para escribir,
// así nadie carga su DNI o su clave real en una pantalla que no es Ugoke.
function Dato({ label, value }) {
  return (
    <div>
      <p className="text-2xs text-slate-800 dark:text-slate-200">{label}</p>
      <p className={`mt-0.5 ${rowClass}`}>{value}</p>
    </div>
  );
}

function Pantalla({ stepId }) {
  if (stepId === 'ingreso') {
    return (
      <>
        <p className={screenTitleClass}>Iniciar sesión</p>
        <Dato label="Usuario (tu DNI)" value="12345678" />
        <Dato label="Contraseña" value="••••••" />
      </>
    );
  }
  if (stepId === 'perfil') {
    return (
      <>
        <p className={`${screenTitleClass} flex items-center gap-2`}>
          <User className="w-5 h-5" aria-hidden="true" />
          Mi perfil
        </p>
        <Dato label="Nombre" value="Ana Pérez" />
        <Dato label="DNI" value="12345678" />
      </>
    );
  }
  if (stepId === 'clave') {
    return (
      <>
        <p className={screenTitleClass}>Cambiar contraseña</p>
        <Dato label="Clave nueva" value="••••••••" />
        <Dato label="Repetí la clave" value="••••••••" />
      </>
    );
  }
  return (
    <>
      <p className={screenTitleClass}>Menú</p>
      <p className={rowClass}>Inicio</p>
      <p className={rowClass}>Mis planes</p>
      <p className={rowClass}>Mi perfil</p>
    </>
  );
}

export default function PracticaIngreso() {
  const [stepIdx, setStepIdx] = useState(0);
  const finished = stepIdx >= STEPS.length;
  const step = STEPS[Math.min(stepIdx, STEPS.length - 1)];

  return (
    <div className="bloque space-y-5">
      <div className="space-y-1 max-w-2xl">
        <h2 className="titulo-seccion">Probalo sin miedo</h2>
        <p className="texto-suave">
          Es una práctica con datos de ejemplo: no entra a tu cuenta y no hace falta escribir nada. Tocá el botón que se destaca en la pantalla.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,280px)_1fr] gap-6 items-start">
        {/* Pantalla de práctica */}
        <div className="w-full max-w-[280px] mx-auto md:mx-0 rounded-[2.25rem] bg-white dark:bg-slate-900 border-[6px] border-ugoke-200 dark:border-slate-700 p-4 min-h-[21rem] flex flex-col">
          {finished ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 animate-aparecer">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
              <p className={screenTitleClass}>Sesión cerrada</p>
              <p className="text-xs text-slate-800 dark:text-slate-200">Tus datos quedaron cuidados.</p>
            </div>
          ) : (
            <div key={step.id} className="flex-1 flex flex-col gap-3 animate-aparecer">
              <div className="flex-1 space-y-3">
                <Pantalla stepId={step.id} />
              </div>
              <button
                type="button"
                onClick={() => setStepIdx((prev) => prev + 1)}
                className="btn btn-primario aro-siguiente"
              >
                {step.id === 'salida' && <LogOut className="w-4 h-4" aria-hidden="true" />}
                {step.action}
              </button>
            </div>
          )}
        </div>

        {/* Qué estás haciendo */}
        <ol className="space-y-2">
          {STEPS.map((item, i) => {
            const isDone = i < stepIdx;
            const isCurrent = i === stepIdx;
            return (
              <li
                key={item.id}
                aria-current={isCurrent ? 'step' : undefined}
                className={`flex items-start gap-3 p-3 rounded-[1.5rem] transition ${isCurrent ? 'bg-white dark:bg-slate-900' : ''}`}
              >
                <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-bold text-[15px] ${
                  isDone
                    ? 'bg-emerald-700 text-white'
                    : isCurrent
                    ? 'bg-ugoke-600 text-white dark:bg-ugoke-200 dark:text-ugoke-950'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                }`}>
                  {isDone ? <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" /> : i + 1}
                </span>
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</p>
                  {(isCurrent || isDone) && (
                    <p className="text-sm text-slate-800 dark:text-slate-200">{item.tip}</p>
                  )}
                </div>
              </li>
            );
          })}
          <li aria-live="polite">
            {finished && (
              <div className="animate-aparecer flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 pl-4 rounded-[1.5rem] bg-white dark:bg-slate-900">
                <p className="font-bold text-sm text-emerald-800 dark:text-emerald-300">¡Listo! Ya hiciste todo el camino.</p>
                <button type="button" onClick={() => setStepIdx(0)} className="btn btn-suave">
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Practicar de nuevo
                </button>
              </div>
            )}
          </li>
        </ol>
      </div>
    </div>
  );
}
