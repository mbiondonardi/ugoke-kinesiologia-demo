import { useState, useEffect } from 'react';

const MIN_STEP = -1;
const MAX_STEP = 3;
// Cada paso cambia el texto un 10 %. El mismo cálculo está en index.html para evitar el parpadeo.
const STEP_SIZE = 0.1;

export function useFontSize() {
  const [fontStep, setFontStep] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('fontStep');
        const parsed = parseInt(stored, 10);
        if (!Number.isNaN(parsed)) {
          return Math.min(Math.max(parsed, MIN_STEP), MAX_STEP);
        }
      } catch {
        // Ignorar errores de localStorage bloqueado
      }
    }
    return 0;
  });

  const scale = 1 + fontStep * STEP_SIZE;

  useEffect(() => {
    // Solo cambia --font-scale: el tamaño de la raíz queda fijo para que márgenes, íconos y cajas no se muevan
    document.documentElement.style.setProperty('--font-scale', String(scale));
    try {
      localStorage.setItem('fontStep', fontStep.toString());
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [fontStep, scale]);

  const increaseFont = () => setFontStep(prev => Math.min(prev + 1, MAX_STEP));
  const decreaseFont = () => setFontStep(prev => Math.max(prev - 1, MIN_STEP));
  const resetFont = () => setFontStep(0);

  return {
    fontStep,
    fontPercent: Math.round(scale * 100),
    increaseFont,
    decreaseFont,
    resetFont,
    canIncrease: fontStep < MAX_STEP,
    canDecrease: fontStep > MIN_STEP
  };
}
