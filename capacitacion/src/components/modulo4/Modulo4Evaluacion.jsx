import React from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import AudioGuideBanner from '../layout/AudioGuideBanner';
import ModuleHeader from '../common/ModuleHeader';
import ClinicalSimulator from './ClinicalSimulator';
import ChecklistAutonomia from './ChecklistAutonomia';

export default function Modulo4Evaluacion({ setActiveTab, speech }) {
  const scrollToChecklist = () => {
    document.getElementById('checklist-box')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="space-y-6 md:space-y-8 animate-fadeIn">
      <ModuleHeader
        moduleId="evaluacion"
        title="Comprobá lo que aprendiste"
        intro="No es un examen. Son situaciones de todos los días para que veas cuánto aprendiste. Si algo no sale, te mostramos qué repasar."
      />

      <AudioGuideBanner
        tabId="evaluacion"
        tabTitle="¿Preferís escuchar este módulo?"
        tabSubtitle="Cómo es la evaluación y qué vas a hacer en cada paso."
        speech={speech}
      />

      <ClinicalSimulator onGoToTab={setActiveTab} onContinue={scrollToChecklist} />

      <ChecklistAutonomia />

      <div className="no-print bloque flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <h2 className="titulo-seccion flex items-center gap-2">
            <Heart className="w-6 h-6 text-ugoke-600 dark:text-ugoke-200 shrink-0" aria-hidden="true" />
            ¿Nos contás cómo te fue?
          </h2>
          <p className="texto-suave max-w-xl">
            Tu opinión nos ayuda a mejorar. Lleva menos de 2 minutos y no cambia tu resultado.
          </p>
        </div>

        <button type="button" onClick={() => setActiveTab('encuesta')} className="btn btn-primario shrink-0">
          <span>Dejar mi opinión</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
