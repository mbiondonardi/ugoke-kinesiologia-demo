/**
 * Sistema de detección y gestión de actividad de sesión
 * Monitorea la actividad del usuario y renueva el token automáticamente
 * Cierra la sesión si hay 30 minutos de inactividad
 */

import httpService from '../services/http.service';

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutos en milisegundos
const REFRESH_INTERVAL = 5 * 60 * 1000; // Renovar token cada 5 minutos si hay actividad
const WARNING_TIME = 2 * 60 * 1000; // Advertir 2 minutos antes de cerrar sesión

class SessionActivityManager {
  constructor() {
    this.lastActivityTime = Date.now();
    this.activityCheckInterval = null;
    this.refreshTokenInterval = null;
    this.warningTimeout = null;
    this.onSessionExpired = null;
    this.onSessionWarning = null;
    this.isActive = false;
  }

  /**
   * Inicializa el monitoreo de actividad
   * @param {Function} onSessionExpired - Callback cuando la sesión expira
   * @param {Function} onSessionWarning - Callback de advertencia antes de expirar
   */
  start(onSessionExpired, onSessionWarning) {
    if (this.isActive) return;

    this.onSessionExpired = onSessionExpired;
    this.onSessionWarning = onSessionWarning;
    this.isActive = true;
    this.lastActivityTime = Date.now();

    // Eventos que indican actividad del usuario
    const activityEvents = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click'
    ];

    // Registrar listeners para todos los eventos de actividad
    activityEvents.forEach(event => {
      document.addEventListener(event, this.handleActivity, true);
    });

    // Verificar inactividad cada minuto
    this.activityCheckInterval = setInterval(() => {
      this.checkInactivity();
    }, 60 * 1000);

    // Renovar token automáticamente cada 5 minutos si hay actividad
    this.refreshTokenInterval = setInterval(() => {
      this.refreshTokenIfActive();
    }, REFRESH_INTERVAL);

  }

  /**
   * Detiene el monitoreo de actividad
   */
  stop() {
    if (!this.isActive) return;

    this.isActive = false;

    const activityEvents = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click'
    ];

    activityEvents.forEach(event => {
      document.removeEventListener(event, this.handleActivity, true);
    });

    if (this.activityCheckInterval) {
      clearInterval(this.activityCheckInterval);
      this.activityCheckInterval = null;
    }

    if (this.refreshTokenInterval) {
      clearInterval(this.refreshTokenInterval);
      this.refreshTokenInterval = null;
    }

    if (this.warningTimeout) {
      clearTimeout(this.warningTimeout);
      this.warningTimeout = null;
    }

  }

  /**
   * Maneja eventos de actividad del usuario
   */
  handleActivity = () => {
    this.lastActivityTime = Date.now();
    
    // Cancelar advertencia si había una pendiente
    if (this.warningTimeout) {
      clearTimeout(this.warningTimeout);
      this.warningTimeout = null;
    }
  }

  /**
   * Verifica si ha habido inactividad prolongada
   */
  checkInactivity() {
    const currentTime = Date.now();
    const timeSinceLastActivity = currentTime - this.lastActivityTime;

    // Si supera el timeout, cerrar sesión
    if (timeSinceLastActivity >= INACTIVITY_TIMEOUT) {
      this.stop();
      if (this.onSessionExpired) {
        this.onSessionExpired();
      }
      return;
    }

    // Si está cerca de expirar, mostrar advertencia
    const timeUntilExpiry = INACTIVITY_TIMEOUT - timeSinceLastActivity;
    if (timeUntilExpiry <= WARNING_TIME && !this.warningTimeout) {
      this.warningTimeout = setTimeout(() => {
        if (this.onSessionWarning) {
          const minutesRemaining = Math.ceil(
            (INACTIVITY_TIMEOUT - (Date.now() - this.lastActivityTime)) / 60000
          );
          this.onSessionWarning(minutesRemaining);
        }
      }, 0);
    }
  }

  /**
   * Renueva el token si ha habido actividad reciente
   */
  async refreshTokenIfActive() {
    const currentTime = Date.now();
    const timeSinceLastActivity = currentTime - this.lastActivityTime;

    // Solo renovar si ha habido actividad en los últimos 5 minutos
    if (timeSinceLastActivity < REFRESH_INTERVAL) {
      try {
        const response = await httpService.post('/api/auth/refresh-token');
        
        if (response.data.token) {
          sessionStorage.setItem('accessToken', response.data.token);
        }
      } catch (error) {
        // Si falla la renovación, puede ser que la sesión ya expiró
        if (error.response?.status === 401) {
          this.stop();
          if (this.onSessionExpired) {
            this.onSessionExpired();
          }
        }
      }
    }
  }

  /**
   * Reinicia el temporizador de actividad manualmente
   * Útil después de acciones importantes como login
   */
  resetActivity() {
    this.lastActivityTime = Date.now();
    
    if (this.warningTimeout) {
      clearTimeout(this.warningTimeout);
      this.warningTimeout = null;
    }
  }

  /**
   * Obtiene el tiempo restante hasta la expiración
   * @returns {number} Tiempo en milisegundos
   */
  getTimeUntilExpiry() {
    const currentTime = Date.now();
    const timeSinceLastActivity = currentTime - this.lastActivityTime;
    return Math.max(0, INACTIVITY_TIMEOUT - timeSinceLastActivity);
  }
}

// Exportar instancia singleton
export const sessionActivityManager = new SessionActivityManager();
export default sessionActivityManager;
