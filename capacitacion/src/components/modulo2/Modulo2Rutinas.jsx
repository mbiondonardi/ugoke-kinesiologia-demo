import React from 'react';
import {
  ArrowRight,
  Clock,
  FileDown,
  Layers,
  Repeat,
  Search,
  ShieldAlert
} from 'lucide-react';
import AudioGuideBanner from '../layout/AudioGuideBanner';
import ModuleHeader from '../common/ModuleHeader';
import ZoomableImage from '../common/ZoomableImage';
import QuickQuiz from '../common/QuickQuiz';
import GeniallyViewer from '../common/GeniallyViewer';

// El informe de capacitadores guarda el índice de cada opción: no cambiar el orden
const quizOptions = [
  {
    text: 'Antes de salir, toco "PDF" en mi plan y lo guardo en el celular o lo imprimo.',
    correct: true,
    feedback: 'Con el PDF seguís tu rutina sin señal y sin gastar datos. Si lo imprimís, podés tildar cada serie a mano.'
  },
  {
    text: 'Dejo los ejercicios hasta volver, porque sin internet no se puede.',
    correct: false,
    feedback: 'Cortar varios días puede darte rigidez y demorar tu recuperación. Descargá el PDF antes de salir.'
  }
];

const terms = [
  { icon: Layers, name: 'Series', text: 'cuántas tandas hacés.' },
  { icon: Repeat, name: 'Repeticiones', text: 'cuántos movimientos hay en cada tanda.' },
  { icon: Clock, name: 'Tiempo', text: 'cuánto dura el movimiento o la pausa, según lo que te indicó tu kinesiólogo.' }
];

export default function Modulo2Rutinas({ setActiveTab, speech, onOpenImage }) {
  return (
    <section className="space-y-6 md:space-y-8 animate-fadeIn">
      <ModuleHeader
        moduleId="mis-ejercicios"
        title="Cómo ver tus ejercicios"
        intro="Vas a aprender a encontrar tu plan, repasar los anteriores y entender cuánto hacer de cada ejercicio."
      />

      <AudioGuideBanner
        tabId="mis-ejercicios"
        tabTitle="¿Preferís escuchar este módulo?"
        tabSubtitle="Series, repeticiones y descansos, explicados en simple."
        speech={speech}
      />

      {/* Plan actual y planes anteriores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-center">
        <div className="space-y-4">
          <h2 className="titulo-seccion">Tu plan de ahora</h2>
          <p className="texto-suave">
            En <strong>"Mis planes"</strong>, a la izquierda, está tu <strong>"Plan en progreso"</strong>: los ejercicios de esta etapa de tu recuperación.
          </p>
          <div className="bg-ugoke-50 dark:bg-slate-800 rounded-[1.5rem] p-5 space-y-1">
            <p className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <FileDown className="w-5 h-5 text-ugoke-700 dark:text-ugoke-200 shrink-0" aria-hidden="true" />
              ¿Lo querés en papel o sin internet?
            </p>
            <p className="text-sm text-slate-800 dark:text-slate-200">
              Tocá el botón <strong>"PDF"</strong> para guardarlo en el celular o imprimirlo con casilleros para tildar.
            </p>
          </div>
        </div>

        <ZoomableImage
          src="assets/images/mis-ejercicios_1.png"
          alt="Pantalla de Mis planes en Ugoke"
          caption="Tu plan en progreso a la izquierda y los planes anteriores a la derecha"
          onOpen={onOpenImage}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-center">
        <div className="order-2 md:order-1">
          <ZoomableImage
            src="assets/images/mis-ejercicios_2.png"
            alt="Lista de planes anteriores en Ugoke"
            onOpen={onOpenImage}
          />
        </div>
        <div className="space-y-4 order-1 md:order-2">
          <h2 className="titulo-seccion">Los planes que ya hiciste</h2>
          <p className="texto-suave">
            A la derecha, en <strong>"Planes anteriores"</strong>, están tus planes pasados. Tocá uno para ver el detalle.
          </p>
          <p className="flex items-start gap-2 text-sm text-slate-800 dark:text-slate-200">
            <Search className="w-5 h-5 text-ugoke-600 dark:text-ugoke-200 shrink-0" aria-hidden="true" />
            <span>También podés <strong>buscarlos por nombre</strong>.</span>
          </p>
        </div>
      </div>

      {/* Cómo leer cada ejercicio */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-center">
        <div className="space-y-4">
          <div>
            <h2 className="titulo-seccion">Cómo leer cada ejercicio</h2>
            <p className="texto-suave mt-1">Al tocar un ejercicio, ves cuánto tenés que hacer:</p>
          </div>
          <dl className="space-y-3">
            {terms.map(({ icon: Icon, name, text }) => (
              <div key={name} className="flex items-start gap-3">
                <span className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center fondo-pastel text-ugoke-700 dark:text-ugoke-100">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="text-sm">
                  <dt className="font-bold text-slate-900 dark:text-white">{name}</dt>
                  <dd className="text-slate-800 dark:text-slate-200">{text}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="flex items-start gap-2 p-4 rounded-[1.5rem] bg-ugoke-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100">
            <ShieldAlert className="w-5 h-5 text-ugoke-600 dark:text-ugoke-200 shrink-0" aria-hidden="true" />
            <span>Si no estás seguro de un movimiento, no lo fuerces: preguntale a tu kinesiólogo.</span>
          </p>
        </div>

        <ZoomableImage
          src="assets/images/mis-ejercicios_3_parametros.png"
          alt="Detalle de un ejercicio en Ugoke, con series, repeticiones y tiempo"
          caption="Cada ejercicio te muestra sus series, repeticiones y tiempo"
          onOpen={onOpenImage}
        />
      </div>

      <GeniallyViewer
        url="https://view.genially.com/6adbcf3cf0c903f42c56e36f"
        title="Guía interactiva: planes, series y repeticiones"
        subtitle="Recorré la presentación para repasar cómo leer tu plan."
      />

      <QuickQuiz
        number={2}
        moduleId="mis-ejercicios"
        question="Te vas el fin de semana al campo, sin señal ni datos. ¿Qué hacés con tus ejercicios?"
        options={quizOptions}
      />

      <div className="flex justify-end">
        <button type="button" onClick={() => setActiveTab('contacto')} className="btn btn-primario">
          <span>Seguir con el módulo 3</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
