// Avance de la persona por la capacitación.
// - El recorrido (módulos terminados) queda en localStorage: se recuerda entre visitas.
// - Las respuestas de la evaluación quedan en sessionStorage, igual que la sesión de
//   evaluationAnalytics: así no se pierden al cambiar de módulo ni se mezclan entre sesiones.
import { useSyncExternalStore } from 'react';

const PROGRESS_KEY = 'ugoke_progress_v1';

function readProgress() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PROGRESS_KEY));
    return Array.isArray(parsed?.done) ? parsed : { done: [] };
  } catch {
    return { done: [] };
  }
}

let state = readProgress();
const listeners = new Set();

function setState(next) {
  state = next;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Sin localStorage el avance dura hasta recargar
  }
  listeners.forEach((listener) => listener());
}

export function markModuleDone(moduleId) {
  if (!state.done.includes(moduleId)) {
    setState({ ...state, done: [...state.done, moduleId] });
  }
}

export function resetProgress() {
  setState({ done: [] });
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useProgress() {
  return useSyncExternalStore(subscribe, () => state);
}

export function readSessionState(key, fallback) {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeSessionState(key, value) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin sessionStorage las respuestas duran hasta cambiar de módulo
  }
}
