import { useState, useEffect, useCallback } from 'react';

// Opciones de lectura: alto contraste y modo dislexia.
// Cada una pone una clase en <html> (ver index.css) y se recuerda entre visitas.
// index.html aplica las mismas clases antes del primer pintado para evitar el parpadeo.
const OPCIONES = {
  altoContraste: { clave: 'altoContraste', clase: 'alto-contraste' },
  dislexia: { clave: 'dislexia', clase: 'dislexia' }
};

function leer(clave) {
  try {
    return localStorage.getItem(clave) === '1';
  } catch {
    return false;
  }
}

function usarOpcion({ clave, clase }) {
  const [activa, setActiva] = useState(() => (typeof window !== 'undefined' ? leer(clave) : false));

  useEffect(() => {
    document.documentElement.classList.toggle(clase, activa);
    try {
      localStorage.setItem(clave, activa ? '1' : '0');
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [activa, clave, clase]);

  const alternar = useCallback(() => setActiva((prev) => !prev), []);
  return [activa, alternar];
}

export function useReadingPrefs() {
  const [highContrast, toggleHighContrast] = usarOpcion(OPCIONES.altoContraste);
  const [dyslexia, toggleDyslexia] = usarOpcion(OPCIONES.dislexia);
  return { highContrast, toggleHighContrast, dyslexia, toggleDyslexia };
}
