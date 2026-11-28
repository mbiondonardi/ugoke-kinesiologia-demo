import React from 'react';
import {
  ArrowRight,
  ExternalLink,
  KeyRound,
  Lock,
  ShieldAlert,
  Smartphone,
  UserCheck
} from 'lucide-react';
import AudioGuideBanner from '../layout/AudioGuideBanner';
import ModuleHeader from '../common/ModuleHeader';
import ZoomableImage from '../common/ZoomableImage';
import QuickQuiz from '../common/QuickQuiz';
import GeniallyViewer from '../common/GeniallyViewer';
import PracticaIngreso from './PracticaIngreso';

// El informe de capacitadores guarda el índice de cada opción: no cambiar el orden
const quizOptions = [
  {
    text: 'Busco "Ugoke" en Google, entro y dejo la sesión abierta para no volver a escribir la clave.',
    correct: false,
    feedback: 'En un equipo ajeno, otra persona podría ver tus datos. Entrá siempre por ugoke.com.ar/login y tocá "Cerrar sesión" al terminar.'
  },
  {
    text: 'Entro a ugoke.com.ar/login con mi DNI y mi clave, y al terminar toco "Cerrar sesión".',
    correct: true,
    feedback: 'Entrás por la página oficial y, al cerrar sesión, tus datos de salud quedan cuidados.'
  }
];

const steps = [
  {
    title: 'Te damos de alta',
    body: <>Tu kinesiólogo crea tu ficha y te da tu usuario (tu <strong>DNI</strong>) y una <strong>clave temporal</strong>.</>
  },
  {
    title: 'Abrí la página',
    body: <>Desde la compu, el celular o la tablet, entrá a la dirección oficial o tocá tu acceso directo.</>
  },
  {
    title: 'Iniciá sesión',
    body: <>Escribí tu DNI y tu clave, y tocá <strong>"Ingresar"</strong>.</>
  }
];

export default function Modulo1Acceso({ setActiveTab, speech, onOpenImage }) {
  const goToShortcutGuide = () => {
    setActiveTab('inicio');
    // Espera a que se muestre Inicio y baja directo hasta el acceso directo
    setTimeout(() => {
      document.getElementById('modulo-0')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
  };

  return (
    <section className="space-y-6 md:space-y-8 animate-fadeIn">
      <ModuleHeader
        moduleId="acceso-y-perfil"
        title="¿Cómo entro a Ugoke por primera vez?"
        intro="Son tres pasos simples. Después lo practicás sin riesgo y vemos cómo cuidar tus datos."
      >
        <a
          href="https://ugoke.com.ar/login"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primario shrink-0 self-start md:self-auto"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          <span>Ir a Ugoke</span>
        </a>
      </ModuleHeader>

      <AudioGuideBanner
        tabId="acceso-y-perfil"
        tabTitle="¿Preferís escuchar este módulo?"
        tabSubtitle="Cómo entrar con tu DNI y cambiar tu clave."
        speech={speech}
      />

      <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {steps.map((step, idx) => (
          <li key={step.title} className="border-t-[3px] border-ugoke-200 dark:border-slate-700 pt-5 space-y-2">
            <span className="w-12 h-12 shrink-0 rounded-full fondo-pastel text-ugoke-700 dark:text-ugoke-100 font-display font-semibold text-[22px] flex items-center justify-center">
              {idx + 1}
            </span>
            <h2 className="font-display font-semibold text-xl text-ugoke-600 dark:text-ugoke-200">{step.title}</h2>
            <p className="texto-suave">{step.body}</p>
            {idx === 1 && (
              <div className="flex flex-col items-start gap-1 pt-1">
                <a href="https://ugoke.com.ar/login" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-8 text-sm font-bold text-ugoke-700 dark:text-ugoke-200 underline underline-offset-2">
                  <span>ugoke.com.ar/login</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={goToShortcutGuide}
                  className="inline-flex items-center gap-1.5 min-h-8 text-sm font-bold text-ugoke-700 dark:text-ugoke-200 underline underline-offset-2 text-left"
                >
                  <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Crear el acceso directo
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>

      <div className="bg-ugoke-50 dark:bg-slate-800 p-5 rounded-[2rem] flex items-start gap-4">
        <ShieldAlert className="w-6 h-6 text-ugoke-600 dark:text-ugoke-200 shrink-0" aria-hidden="true" />
        <div className="text-sm text-slate-800 dark:text-slate-100">
          <p className="font-bold">¿El celular o la compu no son tuyos?</p>
          <p>
            Al terminar, tocá siempre <strong>"Cerrar sesión"</strong> (abajo a la izquierda, en el menú lateral). Así nadie más ve tu información.
          </p>
        </div>
      </div>

      <PracticaIngreso />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          <h2 className="titulo-seccion">¿Cómo veo mis datos y cambio la clave?</h2>
          <ul className="space-y-3 text-sm text-slate-800 dark:text-slate-200">
            <li className="flex items-start gap-3">
              <UserCheck className="w-5 h-5 text-ugoke-600 dark:text-ugoke-200 shrink-0 mt-0.5" aria-hidden="true" />
              <span><strong>Tus datos:</strong> ahí ves tu nombre, apellido, DNI, teléfono y correo.</span>
            </li>
            <li className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-ugoke-600 dark:text-ugoke-200 shrink-0 mt-0.5" aria-hidden="true" />
              <span><strong>Si algo está mal:</strong> estos datos no se pueden cambiar desde la página. Pedile a tu kinesiólogo que los corrija.</span>
            </li>
            <li className="flex items-start gap-3">
              <KeyRound className="w-5 h-5 text-ugoke-600 dark:text-ugoke-200 shrink-0 mt-0.5" aria-hidden="true" />
              <span><strong>Tu clave:</strong> tocá <em>"Cambiar contraseña"</em>, escribí tu clave nueva y guardá los cambios.</span>
            </li>
          </ul>
        </div>

        <ZoomableImage
          src="assets/images/acceso-y-perfil_2.png"
          alt="Pantalla de perfil de Ugoke"
          caption="Así se ve tu perfil. Tocá la imagen para verla más grande."
          onOpen={onOpenImage}
        />
      </div>

      <GeniallyViewer
        url="https://view.genially.com/6adbce2c6b612a91ecbb500e"
        title="Guía interactiva: tus primeros pasos"
        subtitle="Recorré la presentación para repasar cómo entrar, ver tus datos y cambiar tu clave."
      />

      <QuickQuiz
        number={1}
        moduleId="acceso-y-perfil"
        question="Tenés que entrar a Ugoke desde una computadora que no es tuya. ¿Qué hacés?"
        options={quizOptions}
      />

      <div className="flex justify-end">
        <button type="button" onClick={() => setActiveTab('mis-ejercicios')} className="btn btn-primario">
          <span>Seguir con el módulo 2</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
