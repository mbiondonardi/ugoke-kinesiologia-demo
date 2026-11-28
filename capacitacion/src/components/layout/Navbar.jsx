import React, { useState, useEffect } from 'react';
import {
  Activity,
  BookOpenText,
  Check,
  ChevronDown,
  Contrast,
  SlidersHorizontal,
  Home,
  Key,
  Dumbbell,
  UsersRound,
  ClipboardCheck,
  ClipboardList,
  Moon,
  Sun,
  Menu,
  X
} from 'lucide-react';
import { modulesData } from '../../data/modulesData';
import { useProgress } from '../../services/progress';

const tabs = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'acceso-y-perfil', label: 'Entrar y perfil', icon: Key },
  { id: 'mis-ejercicios', label: 'Mis ejercicios', icon: Dumbbell },
  { id: 'contacto', label: 'Ayuda y equipo', icon: UsersRound },
  { id: 'evaluacion', label: 'Evaluación', icon: ClipboardCheck },
  { id: 'encuesta', label: 'Tu opinión', icon: ClipboardList }
];

const activeClass = 'bg-ugoke-600 text-white dark:bg-ugoke-200 dark:text-ugoke-950';
const activeCheckClass = 'text-white dark:text-ugoke-950';
const doneCheckClass = 'text-emerald-600 dark:text-emerald-300';
const hoverClass = 'hover:bg-ugoke-100 dark:hover:bg-slate-800';

// Los controles de la barra usan px fijos: no se mueven de lugar mientras se cambia la letra
const controlClass = `h-11 min-w-11 px-2 rounded-full text-[15px] font-bold transition ${hoverClass} disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent`;

// Interruptor de una opción de lectura: el estado se anuncia (role="switch") y se ve sin depender del color
function Interruptor({ activo, onClick, icono: Icono, texto, ancho = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={onClick}
      className={`h-11 inline-flex items-center gap-2 px-3 rounded-full text-[15px] font-semibold whitespace-nowrap transition ${hoverClass} ${
        ancho ? 'w-full justify-between' : ''
      }`}
    >
      <span className="inline-flex items-center gap-2">
        <Icono className="w-4 h-4" aria-hidden="true" />
        {texto}
      </span>
      <span
        aria-hidden="true"
        className={`relative w-9 h-5 rounded-full transition ${activo ? 'bg-ugoke-600 dark:bg-ugoke-200' : 'bg-slate-300 dark:bg-slate-700'}`}
      >
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white dark:bg-slate-950 transition-all ${activo ? 'left-[1.125rem]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

function BotonTema({ theme, toggleTheme }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`h-11 inline-flex items-center gap-2 px-3 rounded-full text-[15px] font-semibold whitespace-nowrap transition ${hoverClass}`}
    >
      {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
      {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
    </button>
  );
}

export default function Navbar({
  activeTab,
  setActiveTab,
  theme,
  toggleTheme,
  fontPercent = 100,
  increaseFont,
  decreaseFont,
  resetFont,
  canIncreaseFont = true,
  canDecreaseFont = true,
  readingPrefs
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const { highContrast, toggleHighContrast, dyslexia, toggleDyslexia } = readingPrefs;
  const { done } = useProgress();
  const doneCount = modulesData.filter((mod) => done.includes(mod.id)).length;

  // Cierra el menú móvil también cuando se navega con Atrás/Adelante
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeTab]);

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Tira de accesibilidad */}
      <header className="bg-ugoke-50 dark:bg-slate-900 text-ugoke-800 dark:text-slate-100">
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap justify-between items-center gap-x-2">
          <div role="group" aria-label="Tamaño de letra" className="flex items-center gap-0.5 sm:gap-1 text-[15px]">
            <span className="hidden sm:inline font-semibold mr-1">Letra</span>
            <button
              type="button"
              onClick={decreaseFont}
              disabled={!canDecreaseFont}
              className={controlClass}
              aria-label="Achicar la letra"
            >
              A-
            </button>
            <button
              type="button"
              onClick={resetFont}
              className={`h-11 w-14 rounded-full text-[15px] font-semibold tabular-nums transition ${hoverClass}`}
              aria-label={`La letra está al ${fontPercent} por ciento. Tocá para volver al tamaño normal`}
              title="Volver al tamaño normal"
            >
              <span aria-live="polite">{fontPercent}%</span>
            </button>
            <button
              type="button"
              onClick={increaseFont}
              disabled={!canIncreaseFont}
              className={controlClass}
              aria-label="Agrandar la letra"
            >
              A+
            </button>
          </div>

          {/* Pantallas grandes: todas las opciones a la vista */}
          <div role="group" aria-label="Opciones de lectura" className="hidden lg:flex items-center gap-1">
            <Interruptor activo={highContrast} onClick={toggleHighContrast} icono={Contrast} texto="Alto contraste" />
            <Interruptor activo={dyslexia} onClick={toggleDyslexia} icono={BookOpenText} texto="Modo dislexia" />
            <span className="w-px h-6 mx-1 bg-ugoke-200 dark:bg-slate-700" aria-hidden="true" />
            <BotonTema theme={theme} toggleTheme={toggleTheme} />
          </div>

          {/* Celular y tablet: las opciones se despliegan debajo */}
          <button
            type="button"
            onClick={() => setPrefsOpen((open) => !open)}
            aria-expanded={prefsOpen}
            aria-controls="opciones-lectura"
            className={`lg:hidden h-11 inline-flex items-center gap-1.5 px-2.5 rounded-full text-[15px] font-semibold whitespace-nowrap transition ${hoverClass} ${prefsOpen ? 'bg-ugoke-100 dark:bg-slate-800' : ''}`}
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span className="hidden min-[440px]:inline">Opciones de lectura</span>
            <span className="min-[440px]:hidden">Lectura</span>
            <ChevronDown className={`hidden min-[360px]:block w-4 h-4 transition ${prefsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>

        {prefsOpen && (
          <div id="opciones-lectura" role="group" aria-label="Opciones de lectura" className="lg:hidden max-w-6xl mx-auto px-4 pb-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1.5 rounded-[1.25rem] bg-white dark:bg-slate-950">
              <Interruptor activo={highContrast} onClick={toggleHighContrast} icono={Contrast} texto="Alto contraste" ancho />
              <Interruptor activo={dyslexia} onClick={toggleDyslexia} icono={BookOpenText} texto="Modo dislexia" ancho />
              <Interruptor activo={theme === 'dark'} onClick={toggleTheme} icono={Moon} texto="Modo oscuro" ancho />
            </div>
          </div>
        )}
      </header>

      {/* Navegación principal */}
      <nav
        aria-label="Módulos de la capacitación"
        className="sticky top-0 z-40 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100"
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center gap-4">
          <button
            type="button"
            onClick={() => handleTabClick('inicio')}
            className="flex items-center gap-2.5 group text-left shrink-0 rounded-full"
            aria-label="Ugoke Kinesiología: ir al inicio"
          >
            <span className="w-11 h-11 shrink-0 rounded-full bg-ugoke-600 flex items-center justify-center transition group-hover:-rotate-6">
              <Activity className="w-6 h-6 text-white" aria-hidden="true" />
            </span>
            <span className="font-display font-semibold text-xl text-ugoke-600 dark:text-ugoke-200">Ugoke</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`xl:hidden inline-flex items-center gap-2 min-h-11 px-3 rounded-full font-semibold text-sm transition ${hoverClass}`}
            aria-expanded={mobileMenuOpen}
            aria-controls="menu-movil"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            {/* En pantallas muy angostas queda solo el ícono; el nombre sigue disponible para lectores de pantalla */}
            <span className="sr-only min-[360px]:not-sr-only">{mobileMenuOpen ? 'Cerrar' : 'Menú'}</span>
          </button>

          {/* Pantallas grandes. Si la letra crece mucho, las pestañas bajan a otra línea sin desbordar */}
          <div className="hidden xl:flex flex-wrap justify-end items-center gap-1 min-w-0">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const isDone = done.includes(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition ${
                    isActive ? activeClass : hoverClass
                  }`}
                >
                  {isDone && (
                    <Check className={`w-4 h-4 stroke-[3] ${isActive ? activeCheckClass : doneCheckClass}`} aria-hidden="true" />
                  )}
                  <span>{tab.label}</span>
                  {isDone && <span className="sr-only">(terminado)</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Menú desplegable */}
        {mobileMenuOpen && (
          <div id="menu-movil" className="xl:hidden px-4 pb-4 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isDone = done.includes(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 min-h-12 px-4 py-2 rounded-full text-sm font-semibold text-left transition ${
                    isActive ? activeClass : hoverClass
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span className="flex-1">{tab.label}</span>
                  {isDone && (
                    <>
                      <Check className={`w-5 h-5 stroke-[3] ${isActive ? activeCheckClass : doneCheckClass}`} aria-hidden="true" />
                      <span className="sr-only">(terminado)</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Avance de la capacitación */}
        <div
          className="h-1 bg-ugoke-100 dark:bg-slate-800"
          role="progressbar"
          aria-label="Avance de la capacitación"
          aria-valuemin={0}
          aria-valuemax={modulesData.length}
          aria-valuenow={doneCount}
          aria-valuetext={`${doneCount} de ${modulesData.length} módulos terminados`}
        >
          <div
            className="h-full bg-ugoke-600 dark:bg-ugoke-200 transition-all duration-500"
            style={{ width: `${(doneCount / modulesData.length) * 100}%` }}
          />
        </div>
      </nav>
    </>
  );
}
