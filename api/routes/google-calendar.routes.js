import express from "express";
import { google } from "googleapis";
import { verifyJWT } from "../middlewares/auth.js";
import Profesional from "../models/profesional.js";
import Turno from "../models/turno.js";
import Paciente from "../models/paciente.js";
import Usuario from "../models/usuario.js";
import { Op } from "sequelize";
import googleCalendarService from "../services/googleCalendarService.js";

const router = express.Router();

function isGoogleCalendarConfigured() {
  const clientId = String(process.env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = String(process.env.GOOGLE_CLIENT_SECRET || "").trim();
  const redirectUri = String(process.env.GOOGLE_REDIRECT_URI || "").trim();
  const isPlaceholder = (v) => !v || /^(your-|tu-|change-this)/i.test(v);
  return !isPlaceholder(clientId) && !isPlaceholder(clientSecret) && !isPlaceholder(redirectUri);
}

// Inicializar cliente OAuth2 (solo si hay credenciales válidas)
const oauth2Client = isGoogleCalendarConfigured()
  ? new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    )
  : null;

// Scopes necesarios para Google Calendar
const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events'
];

async function limpiarConexionGoogleCalendar(profesional) {
  if (!profesional) return;

  profesional.googleAccessToken = null;
  profesional.googleRefreshToken = null;
  profesional.googleTokenExpiry = null;
  profesional.googleEmail = null;
  await profesional.save();
}

function construirEventDataDesdeTurno(turno) {
  const fechaInicio = new Date(turno.fechaHora);
  const fechaFin = new Date(
    fechaInicio.getTime() + (turno.duracionMinutos || 60) * 60000
  );

  let summary = "Turno libre";

  if (turno.pacienteId) {
    const pacienteNombre = turno.paciente?.usuario?.nombre;
    const pacienteApellido = turno.paciente?.usuario?.apellido;
    const pacienteDni = turno.paciente?.usuario?.dni;

    if (pacienteNombre && pacienteApellido && pacienteDni) {
      summary = `${pacienteNombre} ${pacienteApellido} - DNI: ${pacienteDni}`;
    } else {
      summary = `Turno asignado - Paciente ${turno.pacienteId}`;
    }
  }

  return {
    summary,
    description: turno.motivo || "",
    start: {
      dateTime: fechaInicio.toISOString(),
      timeZone: "America/Argentina/Buenos_Aires",
    },
    end: {
      dateTime: fechaFin.toISOString(),
      timeZone: "America/Argentina/Buenos_Aires",
    },
    colorId: turno.pacienteId ? "9" : "2",
  };
}

/**
 * GET /api/google-calendar/auth
 * Inicia el flujo OAuth2 - Redirige al usuario a la página de autorización de Google
 */
router.get("/auth", verifyJWT, (req, res) => {
  try {
    // Verificar que el usuario sea un profesional
    if (req.user.rol !== 'profesional') {
      return res.status(403).json({ 
        error: "Solo los profesionales pueden conectar Google Calendar" 
      });
    }

    if (!isGoogleCalendarConfigured() || !oauth2Client) {
      return res.json({
        mockMode: true,
        authUrl: null,
        reason: "mock_mode",
        message: "Google Calendar opera en modo demo local (sin credenciales OAuth configuradas en api/.env).",
      });
    }

    // Guardar el profesionalId en el state para recuperarlo después del callback
    const state = JSON.stringify({ 
      profesionalId: req.user.profesionalId,
      userId: req.user.id 
    });

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline', // Para obtener refresh token
      scope: SCOPES,
      state: state,
      prompt: 'consent' // Forzar pantalla de consentimiento para obtener refresh token
    });

    res.json({ authUrl });
  } catch (error) {
    console.error("Error al generar URL de autenticación:", error);
    res.status(500).json({ error: "Error al iniciar autenticación con Google" });
  }
});

/**
 * GET /api/google-calendar/callback
 * Callback de OAuth2 - Google redirige aquí después de la autorización
 */
router.get("/callback", async (req, res) => {
  const { code, state, error } = req.query;

  // Si el usuario canceló o hubo un error
  if (error) {
    console.error("Error en callback de Google:", error);
    return res.redirect(`${process.env.FRONTEND_ORIGIN}?google_calendar_error=${error}`);
  }

  if (!code) {
    return res.redirect(`${process.env.FRONTEND_ORIGIN}?google_calendar_error=no_code`);
  }

  try {
    // Recuperar el profesionalId del state
    const stateData = JSON.parse(state);
    const { profesionalId } = stateData;

    // Intercambiar el código por tokens
    const { tokens } = await oauth2Client.getToken(code);
    
    // Guardar tokens en la base de datos
    const profesional = await Profesional.findByPk(profesionalId);
    if (!profesional) {
      return res.redirect(`${process.env.FRONTEND_ORIGIN}?google_calendar_error=profesional_not_found`);
    }

    // Almacenar tokens (encriptados si es posible)
    profesional.googleAccessToken = tokens.access_token || profesional.googleAccessToken;
    profesional.googleRefreshToken = tokens.refresh_token || profesional.googleRefreshToken;
    profesional.googleTokenExpiry = tokens.expiry_date || profesional.googleTokenExpiry;
    await profesional.save();

    // Redirigir al frontend con éxito
    res.redirect(`${process.env.FRONTEND_ORIGIN}/agenda?google_calendar_connected=true`);
  } catch (error) {
    console.error("Error al procesar callback de Google:", error);
    res.redirect(`${process.env.FRONTEND_ORIGIN}?google_calendar_error=callback_failed`);
  }
});

/**
 * GET /api/google-calendar/status
 * Verifica si el profesional tiene Google Calendar conectado
 */
router.get("/status", verifyJWT, async (req, res) => {
  try {
    if (req.user.rol !== 'profesional') {
      return res.json({ connected: false, reason: "not_professional" });
    }

    if (!isGoogleCalendarConfigured()) {
      return res.json({
        connected: false,
        mockMode: true,
        reason: "mock_mode",
        email: null,
        message: "Google Calendar opera en modo demo local.",
      });
    }

    const profesional = await Profesional.findByPk(req.user.profesionalId);
    if (!profesional) {
      return res.status(404).json({ error: "Profesional no encontrado" });
    }

    const connected = !!(profesional.googleAccessToken && profesional.googleRefreshToken);
    
    res.json({ 
      connected,
      reason: connected ? null : "not_connected",
      email: profesional.googleEmail || null
    });
  } catch (error) {
    console.error("Error al verificar estado de Google Calendar:", error);
    res.status(500).json({ error: "Error al verificar conexión" });
  }
});

/**
 * POST /api/google-calendar/disconnect
 * Desconecta Google Calendar eliminando los tokens
 */
router.post("/disconnect", verifyJWT, async (req, res) => {
  try {
    if (req.user.rol !== 'profesional') {
      return res.status(403).json({ 
        error: "Solo los profesionales pueden desconectar Google Calendar" 
      });
    }

    const profesional = await Profesional.findByPk(req.user.profesionalId);
    if (!profesional) {
      return res.status(404).json({ error: "Profesional no encontrado" });
    }

    // Revocar el token en Google (opcional pero recomendado)
    if (profesional.googleAccessToken) {
      try {
        oauth2Client.setCredentials({
          access_token: profesional.googleAccessToken
        });
        await oauth2Client.revokeCredentials();
      } catch (revokeError) {
        console.error("Error al revocar token en Google:", revokeError);
        // Continuar de todas formas para limpiar tokens locales
      }
    }

    // Eliminar tokens de la base de datos
    profesional.googleAccessToken = null;
    profesional.googleRefreshToken = null;
    profesional.googleTokenExpiry = null;
    profesional.googleEmail = null;
    await profesional.save();

    res.json({ 
      success: true, 
      message: "Google Calendar desconectado exitosamente" 
    });
  } catch (error) {
    console.error("Error al desconectar Google Calendar:", error);
    res.status(500).json({ error: "Error al desconectar Google Calendar" });
  }
});

/**
 * GET /api/google-calendar/test
 * Endpoint de prueba para verificar conexión y crear un evento de prueba
 */
router.get("/test", verifyJWT, async (req, res) => {
  try {
    if (req.user.rol !== 'profesional') {
      return res.status(403).json({ 
        error: "Solo los profesionales pueden probar Google Calendar" 
      });
    }

    const profesional = await Profesional.findByPk(req.user.profesionalId);
    if (!profesional || !profesional.googleAccessToken) {
      return res.status(400).json({ 
        error: "Google Calendar no está conectado" 
      });
    }

    // Configurar cliente con tokens del profesional
    oauth2Client.setCredentials({
      access_token: profesional.googleAccessToken,
      refresh_token: profesional.googleRefreshToken
    });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    // Crear evento de prueba
    const event = {
      summary: '🧪 Prueba de Sincronización - Ugoke',
      description: 'Este es un evento de prueba para verificar la conexión con Google Calendar',
      start: {
        dateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hora desde ahora
        timeZone: 'America/Argentina/Buenos_Aires',
      },
      end: {
        dateTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 horas desde ahora
        timeZone: 'America/Argentina/Buenos_Aires',
      },
      colorId: '10', // Verde para evento de prueba
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
    });

    res.json({ 
      success: true,
      message: "Evento de prueba creado exitosamente en Google Calendar",
      eventId: response.data.id,
      eventLink: response.data.htmlLink
    });
  } catch (error) {
    console.error("Error al crear evento de prueba:", error);
    
    // Si el token expiró, intentar refrescar
    if (error.code === 401) {
      return res.status(401).json({ 
        error: "Token expirado. Reconecta Google Calendar",
        needsReconnect: true
      });
    }
    
    res.status(500).json({ 
      error: "Error al crear evento de prueba",
      details: error.message
    });
  }
});

/**
 * POST /api/google-calendar/sync
 * Sincroniza turnos desde Google Calendar hacia la base de datos
 * Detecta turnos eliminados en Google Calendar y los elimina de la BD
 */
router.post("/sync", verifyJWT, async (req, res) => {
  try {
    if (req.user.rol !== 'profesional') {
      return res.status(403).json({ 
        error: "Solo los profesionales pueden sincronizar Google Calendar" 
      });
    }

    const profesionalId = req.user.profesionalId;
    if (!profesionalId) {
      return res.status(400).json({ error: "Profesional ID no encontrado" });
    }

    if (!isGoogleCalendarConfigured()) {
      return res.json({
        success: true,
        skipped: true,
        mockMode: true,
        reason: "mock_mode",
        message: "Modo Demo: los turnos se gestionan localmente en SQLite (sin sincronización externa con Google Calendar).",
        turnosCreadosEnGoogle: 0,
        turnosEliminados: 0,
        turnosPasadosMantenidos: 0,
      });
    }

    // Obtener profesional
    const profesional = await Profesional.findByPk(profesionalId);
    if (!profesional || !profesional.googleAccessToken || !profesional.googleRefreshToken) {
      return res.json({ 
        success: false,
        skipped: true,
        reason: "not_connected",
        message: "Google Calendar no está conectado."
      });
    }

    const configured = await googleCalendarService.setCredentialsFromProfesional(profesionalId);

    if (!configured) {
      await limpiarConexionGoogleCalendar(profesional);
      return res.json({ 
        success: false,
        skipped: true,
        reason: "not_connected",
        message: "Google Calendar no está conectado."
      });
    }

    // Obtener turnos ASIGNADOS de la BD de este profesional con googleEventId
    // (los turnos libres no deben sincronizarse con Google Calendar)
    const turnosBD = await Turno.findAll({
      where: {
        profesionalId,
        pacienteId: { [Op.ne]: null },
        googleEventId: { [Op.ne]: null }
      }
    });

    const ahora = new Date();
    const turnosSinEvento = await Turno.findAll({
      where: {
        profesionalId,
        pacienteId: { [Op.ne]: null },
        googleEventId: null,
        fechaHora: { [Op.gt]: ahora },
      },
      include: [
        {
          model: Paciente,
          as: "paciente",
          required: false,
          include: [
            {
              model: Usuario,
              as: "usuario",
              attributes: ["nombre", "apellido", "dni"],
            },
          ],
        },
      ],
      order: [["fecha_hora", "ASC"]],
    });

    // Obtener eventos de Google Calendar (últimos 30 días hacia atrás, próximos 90 días)
    const timeMin = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const timeMax = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
    
    try {
      const eventosGoogle = await googleCalendarService.listEvents(timeMin, timeMax);
      const eventIdsGoogle = new Set(eventosGoogle.map(e => e.id));

      let turnosCreadosEnGoogle = 0;

      for (const turnoSinEvento of turnosSinEvento) {
        const eventData = construirEventDataDesdeTurno(turnoSinEvento);
        const googleEvent = await googleCalendarService.createEvent(eventData);

        if (googleEvent?.id) {
          await turnoSinEvento.update({ googleEventId: googleEvent.id });
          turnosCreadosEnGoogle += 1;
        }
      }

      // Detectar turnos eliminados en Google Calendar
      // IMPORTANTE: Solo eliminar turnos FUTUROS, los pasados deben mantenerse para métricas
      const turnosEliminados = [];
      const turnosPasadosIgnorados = [];
      
      for (const turno of turnosBD) {
        if (!eventIdsGoogle.has(turno.googleEventId)) {
          const fechaTurno = new Date(turno.fechaHora);
          const esTurnoFuturo = fechaTurno > ahora;
          
          if (esTurnoFuturo) {
            // Solo eliminar turnos futuros
            turnosEliminados.push(turno.id);
            await turno.destroy();
          } else {
            // Turnos pasados se mantienen registrados
            turnosPasadosIgnorados.push(turno.id);
          }
        }
      }

      return res.json({
        success: true,
        message: "Sincronización completada",
        turnosCreadosEnGoogle,
        turnosEliminados: turnosEliminados.length,
        turnosEliminadosIds: turnosEliminados,
        turnosPasadosMantenidos: turnosPasadosIgnorados.length,
        turnosPasadosIds: turnosPasadosIgnorados
      });
    } catch (error) {
      const status = error?.code || error?.response?.status;
      const message = error?.response?.data?.error_description || error?.message || "No se pudo sincronizar";

      if (status === 400 || status === 401 || status === 403) {
        await limpiarConexionGoogleCalendar(profesional);

        return res.json({
          success: false,
          skipped: true,
          reason: "not_connected",
          message: "Google Calendar no está conectado.",
          details: message,
        });
      }

      return res.json({
        success: false,
        skipped: true,
        reason: "sync_failed",
        message: "No se pudo sincronizar con Google Calendar en este momento.",
        details: message,
      });
    }

  } catch (error) {
    console.error("Error al sincronizar Google Calendar:", error);
    
    if (error.code === 401) {
      return res.status(401).json({ 
        error: "Token expirado. Reconecta Google Calendar",
        needsReconnect: true
      });
    }
    
    res.status(500).json({ 
      error: "Error al sincronizar",
      details: error.message
    });
  }
});

export default router;
