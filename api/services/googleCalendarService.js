import { google } from 'googleapis';
import Profesional from '../models/profesional.js';

class GoogleCalendarService {
  constructor() {
    this.oauth2Client = null;
  }

  isConfigured() {
    const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
    const clientSecret = String(process.env.GOOGLE_CLIENT_SECRET || '').trim();
    const redirectUri = String(process.env.GOOGLE_REDIRECT_URI || '').trim();
    const isPlaceholder = (v) => !v || /^(your-|tu-|change-this)/i.test(v);
    return !isPlaceholder(clientId) && !isPlaceholder(clientSecret) && !isPlaceholder(redirectUri);
  }

  // Inicializar con las credenciales del profesional desde la BD
  async setCredentialsFromProfesional(profesionalId) {
    try {
      if (!this.isConfigured()) {
        this.oauth2Client = null;
        return false;
      }

      const profesional = await Profesional.findByPk(profesionalId);
      
      if (!profesional || !profesional.googleAccessToken || !profesional.googleRefreshToken) {
        console.warn('Google Calendar no configurado para este profesional');
        this.oauth2Client = null;
        return false;
      }

      if (!this.oauth2Client) {
        this.oauth2Client = new google.auth.OAuth2(
          process.env.GOOGLE_CLIENT_ID,
          process.env.GOOGLE_CLIENT_SECRET,
          process.env.GOOGLE_REDIRECT_URI
        );
      }

      this.oauth2Client.setCredentials({
        access_token: profesional.googleAccessToken,
        refresh_token: profesional.googleRefreshToken,
        expiry_date: profesional.googleTokenExpiry
      });

      // Si el token está por vencer o ya expiró, intentar refrescarlo
      if (profesional.googleTokenExpiry && profesional.googleTokenExpiry < Date.now()) {
        try {
          const { credentials } = await this.oauth2Client.refreshAccessToken();
          
          // Actualizar tokens en la BD
          profesional.googleAccessToken = credentials.access_token;
          if (credentials.refresh_token) {
            profesional.googleRefreshToken = credentials.refresh_token;
          }
          profesional.googleTokenExpiry = credentials.expiry_date;
          await profesional.save();
          
          this.oauth2Client.setCredentials(credentials);
        } catch (refreshError) {
          console.error('Error al refrescar token de Google:', refreshError);
          this.oauth2Client = null;
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Error al configurar credenciales de Google Calendar:', error);
      this.oauth2Client = null;
      return false;
    }
  }

  // Inicializar con las credenciales del profesional (método legacy para compatibilidad)
  setCredentials(tokens) {
    if (!this.oauth2Client) {
      this.oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI
      );
    }
    this.oauth2Client.setCredentials(tokens);
  }

  // Crear un evento en Google Calendar
  async createEvent(eventData) {
    try {
      if (!this.oauth2Client) {
        console.warn('Google Calendar no configurado, operando en modo local');
        return { id: null };
      }

      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
      const event = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: eventData,
      });
      return event.data;
    } catch (error) {
      console.error('Error al crear evento en Google Calendar:', error);
      return { id: null };
    }
  }

  // Actualizar un evento existente
  async updateEvent(eventId, eventData) {
    try {
      if (!this.oauth2Client || !eventId) {
        console.warn('Google Calendar no configurado o sin eventId');
        return { id: null };
      }

      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
      const event = await calendar.events.update({
        calendarId: 'primary',
        eventId: eventId,
        requestBody: eventData,
      });
      return event.data;
    } catch (error) {
      console.error('Error al actualizar evento en Google Calendar:', error);
      return { id: null };
    }
  }

  // Eliminar un evento
  async deleteEvent(eventId) {
    try {
      if (!this.oauth2Client || !eventId) {
        console.warn('Google Calendar no configurado o sin eventId');
        return;
      }

      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
      await calendar.events.delete({
        calendarId: 'primary',
        eventId: eventId,
      });
    } catch (error) {
      console.error('Error al eliminar evento en Google Calendar:', error);
    }
  }

  // Listar eventos en un rango de fechas
  async listEvents(timeMin, timeMax) {
    try {
      if (!this.oauth2Client) {
        console.warn('Google Calendar no configurado');
        return [];
      }

      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: timeMin,
        timeMax: timeMax,
        singleEvents: true,
        orderBy: 'startTime',
      });
      return response.data.items || [];
    } catch (error) {
      console.error('Error al listar eventos de Google Calendar:', error);
      return [];
    }
  }
}

export default new GoogleCalendarService();
