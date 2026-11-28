import React from 'react';
import AudioGuideBanner from '../layout/AudioGuideBanner';
import UsabilitySurvey from '../modulo4/UsabilitySurvey';
import { ArrowLeft, Home } from 'lucide-react';

export default function TabEncuesta({ setActiveTab, speech }) {
  return (
    <section className="space-y-6 md:space-y-8 animate-fadeIn">
      <div className="bloque space-y-3">
        <h1 className="font-display font-semibold text-3xl md:text-5xl text-ugoke-700 dark:text-ugoke-100">
          ¿Cómo te fue con la capacitación?
        </h1>
        <p className="text-base max-w-3xl text-slate-800 dark:text-slate-200">
          Contanos qué te resultó fácil y qué mejorarías. La encuesta es anónima, lleva menos de 2 minutos y nos ayuda a preparar mejor esta guía para otros pacientes.
        </p>
      </div>

      <AudioGuideBanner
        tabId="encuesta"
        tabTitle="¿Preferís escuchar?"
        tabSubtitle="Por qué tu opinión nos ayuda tanto."
        speech={speech}
      />

      <UsabilitySurvey />

      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <button type="button" onClick={() => setActiveTab('evaluacion')} className="btn btn-suave">
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span>Volver a la evaluación</span>
        </button>

        <button type="button" onClick={() => setActiveTab('inicio')} className="btn btn-primario">
          <Home className="w-5 h-5" aria-hidden="true" />
          <span>Ir al inicio</span>
        </button>
      </div>
    </section>
  );
}
