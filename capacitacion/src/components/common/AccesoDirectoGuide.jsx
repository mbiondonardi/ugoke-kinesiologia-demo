import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Smartphone,
  Share,
  Monitor,
  Tablet
} from 'lucide-react';

const UgokeLink = () => (
  <a
    href="https://ugoke.com.ar/login"
    target="_blank"
    rel="noopener noreferrer"
    className="font-bold text-ugoke-700 dark:text-ugoke-200 underline underline-offset-2"
  >
    ugoke.com.ar/login
  </a>
);

const platforms = [
  { id: 'android', label: 'Celular Android', browser: 'Con Google Chrome', icon: Smartphone },
  { id: 'iphone', label: 'iPhone o iPad', browser: 'Con Safari', icon: Tablet },
  { id: 'desktop', label: 'Computadora', browser: 'Con Chrome o Edge', icon: Monitor }
];

// Ugoke no es una app instalable (no publica manifiesto web): en todos los casos
// se crea un acceso directo desde el menú del navegador.
const guides = {
  android: [
    {
      title: 'Abrí el menú',
      body: <>Con <UgokeLink /> abierta en Chrome, tocá los <strong>tres puntitos (⋮)</strong> de arriba a la derecha.</>
    },
    {
      title: 'Agregalo a tu pantalla',
      body: <>Tocá <strong>"Agregar a la pantalla principal"</strong>. En algunos celulares dice <strong>"Agregar a pantalla de inicio"</strong>.</>
    },
    {
      title: 'Confirmá',
      body: <>Tocá <strong>"Agregar"</strong>. Si aparece otro aviso, tocá <strong>"Agregar automáticamente"</strong>. El ícono de Ugoke va a aparecer en tu pantalla.</>
    }
  ],
  iphone: [
    {
      title: 'Tocá "Compartir"',
      body: <>Con <UgokeLink /> abierta en Safari, tocá <strong>Compartir</strong>: el cuadradito con una flecha hacia arriba <Share className="inline w-4 h-4 align-text-bottom" aria-hidden="true" />. Si no lo ves, tocá primero <strong>"···"</strong>.</>
    },
    {
      title: 'Agregalo a tu pantalla',
      body: <>Bajá por la lista y tocá <strong>"Agregar a inicio"</strong>, la opción con un signo más. También puede decir <strong>"Agregar a pantalla de inicio"</strong>.</>
    },
    {
      title: 'Confirmá',
      body: <>Tocá <strong>"Agregar"</strong>, arriba a la derecha. El ícono de Ugoke va a aparecer en tu pantalla, como una app.</>
    }
  ],
  desktop: [
    {
      title: 'Abrí el menú',
      body: <>Con <UgokeLink /> abierta, hacé clic en los <strong>tres puntitos</strong> de arriba a la derecha (<strong>⋮</strong> en Chrome, <strong>···</strong> en Edge).</>
    },
    {
      title: 'Buscá el acceso directo',
      body: <>En <strong>Chrome</strong>: "Transmitir, guardar y compartir" y después <strong>"Crear acceso directo…"</strong>. En <strong>Edge</strong>: "Aplicaciones" y después <strong>"Instalar este sitio como una aplicación"</strong>.</>
    },
    {
      title: 'Confirmá',
      body: <>Hacé clic en <strong>"Crear"</strong> (o <strong>"Instalar"</strong> en Edge). El ícono de Ugoke va a aparecer en tu escritorio.</>
    }
  ]
};

function detectPlatform() {
  if (typeof navigator === 'undefined') return 'android';
  const ua = navigator.userAgent || '';
  // iPadOS se presenta como Mac: se distingue por la pantalla táctil
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'iphone';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

export default function AccesoDirectoGuide() {
  const [platform, setPlatform] = useState(detectPlatform);
  const [showGuide, setShowGuide] = useState(false);
  const [doneSteps, setDoneSteps] = useState({});

  const steps = guides[platform];
  const allDone = steps.every((step) => doneSteps[step.title]);

  const selectPlatform = (id) => {
    setPlatform(id);
    setDoneSteps({});
    setShowGuide(true);
  };

  const toggleStep = (title) => {
    setDoneSteps((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <div id="modulo-0" className="bloque scroll-mt-24 space-y-5">
      <div className="space-y-2 max-w-3xl">
        <span className="chip">
          <Smartphone className="w-4 h-4" aria-hidden="true" />
          Antes de empezar
        </span>
        <h2 className="titulo-seccion">Tené Ugoke a un toque</h2>
        <p className="texto-suave">
          Creá un acceso directo y vas a tener el ícono de Ugoke en tu pantalla, como WhatsApp. Así no tenés que buscar el enlace todos los días.
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-bold text-slate-900 dark:text-white">¿Dónde lo querés?</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {platforms.map((p) => {
            const Icon = p.icon;
            const isSelected = showGuide && platform === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => (isSelected ? setShowGuide(false) : selectPlatform(p.id))}
                className={`p-3.5 rounded-2xl border-2 text-left transition flex items-center gap-3 active:scale-[0.99] ${
                  isSelected
                    ? 'border-ugoke-600 bg-white dark:bg-slate-800 dark:border-ugoke-200'
                    : 'border-transparent bg-white/70 hover:bg-white dark:bg-slate-900 dark:hover:bg-slate-800'
                }`}
              >
                <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-ugoke-100 text-ugoke-700 dark:bg-slate-800 dark:text-ugoke-200">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-bold text-sm text-slate-900 dark:text-white">{p.label}</span>
                  <span className="block text-xs text-slate-800 dark:text-slate-200">{p.browser}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {showGuide && (
        <div className="space-y-3 animate-fadeIn">
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {steps.map((step, idx) => {
              const isDone = Boolean(doneSteps[step.title]);
              return (
                <li
                  key={step.title}
                  className={`flex flex-col gap-2 p-5 rounded-[1.5rem] transition ${
                    isDone ? 'bg-emerald-100 dark:bg-emerald-950' : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  <span className={`w-8 h-8 shrink-0 rounded-full text-white font-bold text-[15px] flex items-center justify-center ${isDone ? 'bg-emerald-700' : 'bg-ugoke-600'}`}>
                    {isDone ? <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" /> : idx + 1}
                  </span>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{step.title}</p>
                  <p className="text-sm text-slate-800 dark:text-slate-200 flex-1">{step.body}</p>
                  <button
                    type="button"
                    aria-pressed={isDone}
                    onClick={() => toggleStep(step.title)}
                    className={`btn ${isDone ? 'btn-exito' : 'btn-suave'}`}
                  >
                    {isDone ? 'Hecho' : 'Ya lo hice'}
                  </button>
                </li>
              );
            })}
          </ol>
          <div aria-live="polite">
            {allDone && (
              <p className="animate-aparecer flex items-center gap-2 p-4 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-sm font-bold text-emerald-950 dark:text-emerald-100">
                <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                ¡Listo! Ya tenés Ugoke a un toque.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
