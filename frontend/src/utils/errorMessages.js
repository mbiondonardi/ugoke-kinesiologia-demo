/**
 * Utilidad centralizada para manejo de mensajes de error
 * Proporciona mensajes amigables y específicos para cada tipo de error
 */

/**
 * Mapeo de códigos HTTP a mensajes genéricos
 */
const HTTP_ERROR_MESSAGES = {
  400: 'Los datos proporcionados no son válidos',
  401: 'Tu sesión ha expirado. Por favor inicia sesión nuevamente',
  403: 'No tienes permisos para realizar esta acción',
  404: 'El recurso solicitado no fue encontrado',
  409: 'Ya existe un registro con estos datos',
  422: 'Los datos proporcionados no cumplen con los requisitos',
  500: 'Error interno del servidor. Por favor intenta más tarde',
  502: 'El servidor no responde. Por favor intenta más tarde',
  503: 'Servicio temporalmente no disponible. Por favor intenta más tarde',
};

/**
 * Mensajes de error específicos por contexto
 */
export const ERROR_MESSAGES = {
  // Errores de Pacientes
  PACIENTE: {
    CREAR: {
      title: 'Error al crear paciente',
      default: 'No se pudo crear el paciente. Verifica que los datos sean correctos',
      duplicado: 'Ya existe un paciente con este DNI',
      validacion: 'Por favor completa todos los campos requeridos correctamente',
      conexion: 'No se pudo conectar con el servidor. Verifica tu conexión',
    },
    ACTUALIZAR: {
      title: 'Error al actualizar paciente',
      default: 'No se pudo actualizar la información del paciente',
      noEncontrado: 'El paciente no fue encontrado en el sistema',
      validacion: 'Los datos proporcionados no son válidos',
    },
    ELIMINAR: {
      title: 'Error al eliminar paciente',
      default: 'No se pudo eliminar el paciente',
      tieneRelaciones: 'No se puede eliminar el paciente porque tiene sesiones o planes asociados',
      noEncontrado: 'El paciente no fue encontrado en el sistema',
    },
    CARGAR: {
      title: 'Error al cargar pacientes',
      default: 'No se pudieron cargar los pacientes',
      conexion: 'No se pudo conectar con el servidor',
    },
    BUSCAR: {
      title: 'Error al buscar paciente',
      default: 'No se pudo realizar la búsqueda',
      sinResultados: 'No se encontraron pacientes con los criterios especificados',
    }
  },

  // Errores de Sesiones
  SESION: {
    CREAR: {
      title: 'Error al crear sesión',
      default: 'No se pudo crear la sesión',
      validacion: 'Por favor completa todos los campos obligatorios',
      pacienteNoEncontrado: 'El paciente seleccionado no existe',
    },
    ACTUALIZAR: {
      title: 'Error al actualizar sesión',
      default: 'No se pudo actualizar la sesión',
      noEncontrado: 'La sesión no fue encontrada',
    },
    ELIMINAR: {
      title: 'Error al eliminar sesión',
      default: 'No se pudo eliminar la sesión',
      noEncontrado: 'La sesión no fue encontrada',
    },
    CARGAR: {
      title: 'Error al cargar sesiones',
      default: 'No se pudieron cargar las sesiones del paciente',
    }
  },

  // Errores de Ejercicios
  EJERCICIO: {
    CREAR: {
      title: 'Error al crear ejercicio',
      default: 'No se pudo crear el ejercicio',
      duplicado: 'Ya existe un ejercicio con este nombre',
      validacion: 'Por favor completa todos los campos correctamente',
    },
    ACTUALIZAR: {
      title: 'Error al actualizar ejercicio',
      default: 'No se pudo actualizar el ejercicio',
      noEncontrado: 'El ejercicio no fue encontrado',
    },
    ELIMINAR: {
      title: 'Error al eliminar ejercicio',
      default: 'No se pudo eliminar el ejercicio',
      enUso: 'No se puede eliminar el ejercicio porque está siendo utilizado en planes de rehabilitación',
    },
    CARGAR: {
      title: 'Error al cargar ejercicios',
      default: 'No se pudieron cargar los ejercicios',
    }
  },

  // Errores de Planes
  PLAN: {
    CREAR: {
      title: 'Error al crear plan',
      default: 'No se pudo crear el plan de rehabilitación',
      validacion: 'Por favor completa todos los campos requeridos',
      sinEjercicios: 'Debes agregar al menos un ejercicio al plan',
      pacienteNoEncontrado: 'El paciente seleccionado no existe',
    },
    ACTUALIZAR: {
      title: 'Error al actualizar plan',
      default: 'No se pudo actualizar el plan',
      noEncontrado: 'El plan no fue encontrado',
      validacion: 'Los datos proporcionados no son válidos',
    },
    ELIMINAR: {
      title: 'Error al eliminar plan',
      default: 'No se pudo eliminar el plan',
      enUso: 'No se puede eliminar el plan porque está actualmente asignado a un paciente',
    },
    CARGAR: {
      title: 'Error al cargar planes',
      default: 'No se pudieron cargar los planes de rehabilitación',
    },
    DETALLE: {
      title: 'Error al cargar detalle',
      default: 'No se pudo cargar el detalle del plan',
      noEncontrado: 'El plan solicitado no fue encontrado',
    },
    FAVORITO: {
      title: 'Error al actualizar favorito',
      default: 'No se pudo actualizar el estado de favorito',
    }
  },

  // Errores de Autenticación
  AUTH: {
    LOGIN: {
      title: 'Error al iniciar sesión',
      default: 'Credenciales inválidas. Verifica tu DNI y contraseña',
      bloqueado: 'Tu cuenta ha sido bloqueada. Contacta al administrador',
      credencialesInvalidas: 'DNI o contraseña incorrectos',
      conexion: 'No se pudo conectar con el servidor',
    },
    CAMBIAR_PASSWORD: {
      title: 'Error al cambiar contraseña',
      default: 'No se pudo cambiar la contraseña',
      passwordActualIncorrecta: 'La contraseña actual es incorrecta',
      passwordDebil: 'La nueva contraseña no cumple con los requisitos de seguridad',
      passwordsNoCoinciden: 'Las contraseñas nuevas no coinciden',
    },
    RECUPERAR_PASSWORD: {
      title: 'Error al recuperar contraseña',
      default: 'No se pudo procesar la solicitud',
      usuarioNoEncontrado: 'No existe un usuario con ese DNI',
      codigoInvalido: 'El código ingresado es inválido o ha expirado',
      emailFallo: 'No se pudo enviar el código de recuperación',
    },
    SESION_EXPIRADA: {
      title: 'Sesión expirada',
      default: 'Tu sesión ha expirado por inactividad. Por favor inicia sesión nuevamente',
    }
  },

  // Errores de Perfil
  PERFIL: {
    ACTUALIZAR: {
      title: 'Error al actualizar perfil',
      default: 'No se pudo actualizar tu información',
      emailInvalido: 'El formato del email no es válido',
      validacion: 'Por favor completa correctamente todos los campos',
    }
  },

  // Errores de Red/Conexión
  RED: {
    SIN_CONEXION: {
      title: 'Error de conexión',
      default: 'No se pudo conectar con el servidor. Verifica tu conexión a internet',
    },
    TIMEOUT: {
      title: 'Tiempo de espera agotado',
      default: 'La solicitud tardó demasiado tiempo. Por favor intenta nuevamente',
    },
    CORS: {
      title: 'Error de acceso',
      default: 'No se pudo acceder al recurso solicitado',
    }
  },

  // Errores Genéricos
  GENERICO: {
    title: 'Error',
    default: 'Ha ocurrido un error inesperado. Por favor intenta nuevamente',
  }
};

/**
 * Extrae el mensaje de error desde diferentes formatos de respuesta
 * @param {Error} error - Objeto de error capturado
 * @returns {Object} - { message: string, statusCode: number|null }
 */
export const extractErrorInfo = (error) => {
  // Un error con `status` viene de fetch: el servidor respondio, pero el error
  // no tiene la forma `.response` que arma axios. Sin este caso caia en la rama
  // de abajo y se lo reportaba como corte de red, de modo que un 400 con su
  // motivo salia en pantalla como "verifica tu conexion a internet".
  if (!error.response && error.status) {
    return {
      message: error.message || null,
      statusCode: error.status,
      isNetworkError: false
    };
  }

  // Error de red (sin respuesta del servidor)
  if (!error.response) {
    return {
      message: error.message || 'Error de conexión',
      statusCode: null,
      isNetworkError: true
    };
  }

  const { response } = error;
  const statusCode = response?.status || null;
  
  // Intentar extraer mensaje del backend en diferentes formatos
  const backendMessage = 
    response?.data?.error ||      // Formato principal de la API
    response?.data?.message ||    // Formato alternativo
    response?.data?.msg ||        // Otro formato posible
    response?.statusText ||       // Texto del status HTTP
    null;

  return {
    message: backendMessage,
    statusCode,
    isNetworkError: false
  };
};

/**
 * Obtiene un mensaje de error amigable según el contexto y tipo de error
 * @param {Error} error - Error capturado
 * @param {string} context - Contexto de la operación (ej: 'PACIENTE.CREAR')
 * @returns {Object} - { title: string, message: string }
 */
export const getErrorMessage = (error, context) => {
  const { message, statusCode, isNetworkError } = extractErrorInfo(error);
  
  // Obtener la configuración de mensajes para el contexto
  const contextParts = context.split('.');
  let contextConfig = ERROR_MESSAGES;
  
  for (const part of contextParts) {
    contextConfig = contextConfig?.[part];
    if (!contextConfig) break;
  }

  // Si no se encuentra el contexto, usar mensaje genérico
  if (!contextConfig || typeof contextConfig !== 'object') {
    return {
      title: ERROR_MESSAGES.GENERICO.title,
      message: message || ERROR_MESSAGES.GENERICO.default
    };
  }

  const title = contextConfig.title || ERROR_MESSAGES.GENERICO.title;

  // Si hay error de red, usar mensaje específico
  if (isNetworkError) {
    return {
      title,
      message: contextConfig.conexion || ERROR_MESSAGES.RED.SIN_CONEXION.default
    };
  }

  // Intentar encontrar mensaje específico basado en el contenido del mensaje del backend
  if (message) {
    const messageLower = message.toLowerCase();
    
    // Buscar palabras clave en el mensaje del backend
    if (messageLower.includes('duplicad') || messageLower.includes('ya existe')) {
      return { title, message: contextConfig.duplicado || message };
    }
    if (messageLower.includes('no encontrado') || messageLower.includes('not found')) {
      return { title, message: contextConfig.noEncontrado || message };
    }
    if (messageLower.includes('validación') || messageLower.includes('validation') || messageLower.includes('inválido')) {
      return { title, message: contextConfig.validacion || message };
    }
    if (messageLower.includes('en uso') || messageLower.includes('asociado') || messageLower.includes('referencia')) {
      return { title, message: contextConfig.enUso || contextConfig.tieneRelaciones || message };
    }
    if (messageLower.includes('sesión expiró') || messageLower.includes('session expired')) {
      return { 
        title: ERROR_MESSAGES.AUTH.SESION_EXPIRADA.title, 
        message: ERROR_MESSAGES.AUTH.SESION_EXPIRADA.default 
      };
    }
    if (messageLower.includes('credenciales') || messageLower.includes('credentials')) {
      return { title, message: contextConfig.credencialesInvalidas || message };
    }
    if (messageLower.includes('contraseña incorrecta') || messageLower.includes('password incorrect')) {
      return { title, message: contextConfig.passwordActualIncorrecta || message };
    }
    // Manejo específico de campos nulos/requeridos
    if (messageLower.includes('usuario.telefono cannot be null') || messageLower.includes('telefono') && messageLower.includes('null')) {
      return { title, message: 'El campo de contacto (teléfono) es obligatorio' };
    }
    if (messageLower.includes('cannot be null') || messageLower.includes('is required')) {
      // Extraer el nombre del campo si está disponible
      const fieldMatch = message.match(/(\w+\.\w+|\w+)\s+cannot be null/i);
      if (fieldMatch) {
        const field = fieldMatch[1].split('.').pop();
        const fieldNames = {
          telefono: 'contacto (teléfono)',
          nombre: 'nombre',
          apellido: 'apellido',
          dni: 'DNI',
          email: 'email',
        };
        const friendlyName = fieldNames[field] || field;
        return { title, message: `El campo ${friendlyName} es obligatorio` };
      }
      return { title, message: contextConfig.validacion || 'Todos los campos obligatorios deben ser completados' };
    }
  }

  // Si hay código de estado HTTP, intentar usar mensaje específico
  if (statusCode) {
    // Para errores 404 en operaciones específicas
    if (statusCode === 404) {
      return { title, message: contextConfig.noEncontrado || HTTP_ERROR_MESSAGES[404] };
    }
    // Para errores 409 (conflicto/duplicado)
    if (statusCode === 409) {
      return { title, message: contextConfig.duplicado || HTTP_ERROR_MESSAGES[409] };
    }
    // Para errores 401 (no autenticado)
    if (statusCode === 401) {
      return { 
        title: ERROR_MESSAGES.AUTH.SESION_EXPIRADA.title, 
        message: ERROR_MESSAGES.AUTH.SESION_EXPIRADA.default 
      };
    }
  }

  // Si el backend envió un mensaje específico, usarlo
  if (message && message !== 'Error') {
    return { title, message };
  }

  // Usar mensaje por defecto del contexto
  return {
    title,
    message: contextConfig.default || ERROR_MESSAGES.GENERICO.default
  };
};

/**
 * Versión simplificada que solo retorna el mensaje
 * @param {Error} error - Error capturado
 * @param {string} context - Contexto de la operación
 * @returns {string} - Mensaje de error
 */
export const getErrorMessageText = (error, context) => {
  const { message } = getErrorMessage(error, context);
  return message;
};

export default {
  getErrorMessage,
  getErrorMessageText,
  extractErrorInfo,
  ERROR_MESSAGES,
  HTTP_ERROR_MESSAGES
};
