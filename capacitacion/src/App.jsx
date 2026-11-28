import React, { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ImageZoomModal from './components/common/ImageZoomModal';
import TabInicio from './components/inicio/TabInicio';
import Modulo1Acceso from './components/modulo1/Modulo1Acceso';
import Modulo2Rutinas from './components/modulo2/Modulo2Rutinas';
import Modulo3Contacto from './components/modulo3/Modulo3Contacto';
import Modulo4Evaluacion from './components/modulo4/Modulo4Evaluacion';
import TabEncuesta from './components/encuesta/TabEncuesta';
import TabReportesCapacitador from './components/reportes/TabReportesCapacitador';
import { useTheme } from './hooks/useTheme';
import { useFontSize } from './hooks/useFontSize';
import { useReadingPrefs } from './hooks/useReadingPrefs';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';

const TAB_TITLES = {
  'inicio': 'Inicio',
  'acceso-y-perfil': 'Módulo 1: Entrar a Ugoke',
  'mis-ejercicios': 'Módulo 2: Tus ejercicios',
  'contacto': 'Módulo 3: Pedir ayuda',
  'evaluacion': 'Módulo 4: Evaluación',
  'encuesta': 'Tu opinión',
  'reportes': 'Informe Analítico de Capacitadores'
};
const TAB_IDS = new Set(Object.keys(TAB_TITLES));

// La pestaña activa vive en la URL (#/modulo): así funcionan la recarga, Atrás/Adelante y los enlaces directos.
// Devuelve null para anclas internas que no son rutas (por ejemplo #contenido).
function tabFromHash() {
  const hash = window.location.hash;
  if (!hash.startsWith('#/')) return hash.length > 1 ? null : 'inicio';
  const id = hash.slice(2);
  if (id === 'modulo4') return 'evaluacion';
  if (id === 'admin' || id === 'informe') return 'reportes';
  return TAB_IDS.has(id) ? id : 'inicio';
}

export default function App() {
  const [activeTab, setActiveTabState] = useState(() => tabFromHash() || 'inicio');
  const [zoomedImage, setZoomedImage] = useState(null);
  const mainRef = useRef(null);
  const previousTabRef = useRef(activeTab);

  const { theme, toggleTheme } = useTheme();
  const { fontPercent, increaseFont, decreaseFont, resetFont, canIncrease, canDecrease } = useFontSize();
  const readingPrefs = useReadingPrefs();
  const speech = useSpeechSynthesis();

  useEffect(() => {
    const handleHashChange = () => {
      const tab = tabFromHash();
      if (tab) setActiveTabState(tab);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const setActiveTab = useCallback((tabId) => {
    const nextHash = `#/${tabId}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveTabState(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    speech.stop();
    setZoomedImage(null);
    document.title = activeTab === 'inicio'
      ? 'Capacitación Ugoke - Kinesiología'
      : `${TAB_TITLES[activeTab]} · Capacitación Ugoke`;

    if (previousTabRef.current === activeTab) return;
    previousTabRef.current = activeTab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Lleva el foco al contenido nuevo para quienes usan teclado o lector de pantalla
    mainRef.current?.focus({ preventScroll: true });
  }, [activeTab, speech.stop]);

  const closeZoom = useCallback(() => setZoomedImage(null), []);

  return (
    <div className="fondo-app min-h-screen bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 overflow-x-clip">
      {/* Skip link for keyboard users */}
      <a
        href="#contenido"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-ugoke-600 focus:text-white focus:font-bold focus:text-sm"
      >
        Saltar al contenido principal
      </a>

      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        toggleTheme={toggleTheme}
        fontPercent={fontPercent}
        increaseFont={increaseFont}
        decreaseFont={decreaseFont}
        resetFont={resetFont}
        canIncreaseFont={canIncrease}
        canDecreaseFont={canDecrease}
        readingPrefs={readingPrefs}
      />

      {/* Main Content Area */}
      <main
        id="contenido"
        data-modulo={activeTab}
        ref={mainRef}
        tabIndex={-1}
        className="flex-grow max-w-6xl w-full mx-auto px-4 py-6 md:py-8 focus:outline-none"
      >
        {activeTab === 'inicio' && (
          <TabInicio setActiveTab={setActiveTab} speech={speech} />
        )}
        {activeTab === 'acceso-y-perfil' && (
          <Modulo1Acceso
            setActiveTab={setActiveTab}
            speech={speech}
            onOpenImage={setZoomedImage}
          />
        )}
        {activeTab === 'mis-ejercicios' && (
          <Modulo2Rutinas
            setActiveTab={setActiveTab}
            speech={speech}
            onOpenImage={setZoomedImage}
          />
        )}
        {activeTab === 'contacto' && (
          <Modulo3Contacto setActiveTab={setActiveTab} speech={speech} />
        )}
        {activeTab === 'evaluacion' && (
          <Modulo4Evaluacion
            setActiveTab={setActiveTab}
            speech={speech}
          />
        )}
        {activeTab === 'encuesta' && (
          <TabEncuesta
            setActiveTab={setActiveTab}
            speech={speech}
          />
        )}
        {activeTab === 'reportes' && (
          <TabReportesCapacitador setActiveTab={setActiveTab} />
        )}
      </main>

      {/* Institutional Footer */}
      <Footer setActiveTab={setActiveTab} />

      {/* Image Zoom Modal */}
      <ImageZoomModal
        image={zoomedImage}
        onClose={closeZoom}
      />
    </div>
  );
}
