/**
 * Hook personalizado para manejar la expiración de sesión por inactividad
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { sessionActivityManager } from '../utils/sessionActivity';
import httpService from '../services/http.service';

export function useSessionTimeout() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [minutesRemaining, setMinutesRemaining] = useState(0);

  useEffect(() => {
    // Solo activar si hay un usuario autenticado
    if (!user) {
      sessionActivityManager.stop();
      return;
    }

    // Callback cuando la sesión expira
    const handleSessionExpired = async () => {
      setShowWarning(false);
      
      // Limpiar datos de sesión
      sessionStorage.removeItem('accessToken');
      setUser(null);

      // Intentar cerrar sesión en el servidor
      try {
        await httpService.post('/api/logout');
      } catch (error) {
        console.error('Error al cerrar sesión:', error);
      }

      // Redirigir al login con mensaje
      navigate('/login', { 
        state: { 
          message: 'Tu sesión expiró por inactividad. Por favor, inicia sesión nuevamente.' 
        } 
      });
    };

    // Callback de advertencia antes de expirar
    const handleSessionWarning = (minutes) => {
      setMinutesRemaining(minutes);
      setShowWarning(true);
    };

    // Iniciar monitoreo
    sessionActivityManager.start(handleSessionExpired, handleSessionWarning);

    // Limpiar al desmontar
    return () => {
      sessionActivityManager.stop();
    };
  }, [user, navigate, setUser]);

  // Función para continuar la sesión (cuando el usuario responde a la advertencia)
  const continueSession = () => {
    sessionActivityManager.resetActivity();
    setShowWarning(false);
  };

  return {
    showWarning,
    minutesRemaining,
    continueSession
  };
}
