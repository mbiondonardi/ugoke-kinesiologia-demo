import React from 'react';
import { ArrowRight } from 'lucide-react';
import AudioGuideBanner from '../layout/AudioGuideBanner';
import ModuleHeader from '../common/ModuleHeader';
import QuickQuiz from '../common/QuickQuiz';
import PlanCapacitacion from './PlanCapacitacion';
import TeamSection from './TeamSection';
import VideoTutorial from './VideoTutorial';

// El informe de capacitadores guarda el índice de cada opción: no cambiar el orden
const quizOptions = [
  {
    text: 'Toco el botón de ayuda (?) para ver si el video tutorial explica por qué me duele.',
    correct: false,
    feedback: 'El botón de ayuda explica cómo usar la página, no por qué te duele. Si sentís dolor, frená el ejercicio y escribile a tu kinesiólogo por WhatsApp.'
  },
  {
    text: 'Freno el ejercicio y le escribo a mi kinesiólogo por WhatsApp.',
    correct: true,
    feedback: 'Frená siempre que sientas dolor. Tu kinesiólogo va a revisar y ajustar tu plan.'
  }
];

export default function Modulo3Contacto({ setActiveTab, speech }) {
  return (
    <section className="space-y-6 md:space-y-8 animate-fadeIn">
      <ModuleHeader
        moduleId="contacto"
        title="A quién pedirle ayuda"
        intro="La regla es simple: lo que tiene que ver con tu cuerpo, con tu kinesiólogo. Lo que tiene que ver con la página, con soporte."
      />

      <AudioGuideBanner
        tabId="contacto"
        tabTitle="¿Preferís escuchar este módulo?"
        tabSubtitle="A quién escribirle según lo que te pase."
        speech={speech}
      />

      <PlanCapacitacion />

      <QuickQuiz
        number={3}
        moduleId="contacto"
        question="En la segunda flexión de tu rutina sentís un pinchazo doloroso y raro en la zona operada. ¿Qué hacés?"
        options={quizOptions}
      />

      <VideoTutorial />

      <TeamSection />

      <div className="flex justify-end">
        <button type="button" onClick={() => setActiveTab('evaluacion')} className="btn btn-primario">
          <span>Seguir con el módulo 4</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
