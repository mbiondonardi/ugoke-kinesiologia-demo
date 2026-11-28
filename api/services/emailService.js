import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

class EmailService {
  constructor() {
    this.configError = null;
    this.transporter = null;

    const user =
      process.env.SMTP_USER ||
      process.env.EMAIL_USER ||
      process.env.MAIL_USER;
    const pass =
      process.env.SMTP_PASS ||
      process.env.SMTP_PASSWORD ||
      process.env.EMAIL_PASSWORD ||
      process.env.EMAIL_PASS ||
      process.env.MAIL_PASSWORD ||
      process.env.MAIL_PASS;
    const host =
      process.env.SMTP_HOST ||
      process.env.EMAIL_HOST ||
      process.env.MAIL_HOST;
    const port = Number(
      process.env.SMTP_PORT ||
      process.env.EMAIL_PORT ||
      process.env.MAIL_PORT ||
      587
    );
    const secureRaw =
      process.env.SMTP_SECURE ||
      process.env.EMAIL_SECURE ||
      process.env.MAIL_SECURE;
    const secure = secureRaw ? secureRaw === 'true' : port === 465;
    const service =
      process.env.SMTP_SERVICE ||
      process.env.EMAIL_SERVICE ||
      process.env.MAIL_SERVICE ||
      (!host ? 'gmail' : undefined);

    this.fromAddress =
      process.env.EMAIL_FROM ||
      process.env.SMTP_FROM ||
      process.env.MAIL_FROM ||
      `"Ugoke Demo - Sistema de Rehabilitación" <${user || 'demo@ugoke.local'}>`;

    const isPlaceholder = (val) =>
      !val || /^(your-|tu-|change-this|example)/i.test(String(val).trim());

    this.isMockMode = isPlaceholder(user) || isPlaceholder(pass);

    if (this.isMockMode) {
      console.log('ℹ️  EmailService operando en MODO MOCK (sin credenciales SMTP configuradas).');
      return;
    }

    const transportOptions = {
      service: service || 'gmail',
      auth: { user, pass }
    };

    if (host) {
      delete transportOptions.service;
      transportOptions.host = host;
      transportOptions.port = port;
      transportOptions.secure = secure;
    } else {
      transportOptions.service = 'gmail';
    }

    this.transporter = nodemailer.createTransport(transportOptions);
  }

  ensureConfigured() {
    if (this.isMockMode) return;

    if (this.configError) {
      throw this.configError;
    }

    if (!this.transporter) {
      throw new Error('No se pudo inicializar el servicio de email');
    }
  }

  obtenerDiagnostico(error) {
    if (this.isMockMode) {
      return 'Correo operando en modo mock local.';
    }
    if (this.configError) {
      return 'El correo no está configurado en el servidor.';
    }

    const code = String(error?.code || '').toUpperCase();
    if (code === 'EAUTH') return 'El servidor rechazó las credenciales SMTP.';
    if (['ECONNECTION', 'ECONNREFUSED', 'ETIMEDOUT', 'ESOCKET'].includes(code)) {
      return 'No se pudo conectar al servidor SMTP configurado.';
    }
    return 'El servidor SMTP no pudo enviar el correo.';
  }

  /**
   * Envía un email con código de recuperación de contraseña
   * (en modo mock imprime el código en consola y retorna mocked: true)
   * @param {string} to - Email del destinatario
   * @param {string} code - Código de verificación
   * @param {string} userName - Nombre del usuario
   * @returns {Promise<object>}
   */
  async enviarCodigoRecuperacion(to, code, userName) {
    if (this.isMockMode) {
      console.log('\n==========================================================');
      console.log('📧 [MODO DEMO / MOCK EMAIL] Recuperación de Contraseña');
      console.log(`   Para:   ${userName} <${to}>`);
      console.log(`   Código: ${code} (válido por 15 minutos)`);
      console.log('==========================================================\n');
      return {
        mocked: true,
        messageId: `mock-${Date.now()}`,
        demoCode: code,
      };
    }

    this.ensureConfigured();
    console.log(`📤 Intentando enviar email a: ${to}`);
    console.log(`📋 Código generado: ${code}`);

    const mailOptions = {
      from: this.fromAddress,
      to: to,
      subject: 'Recuperación de Contraseña - Ugoke',
      html: `
          <!DOCTYPE html>
          <html lang="es">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body {
                font-family: 'Arial', sans-serif;
                background-color: #f4f4f4;
                margin: 0;
                padding: 0;
              }
              .container {
                max-width: 600px;
                margin: 40px auto;
                background: white;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
              }
              .header {
                background: linear-gradient(135deg, #0077B6 0%, #00B3D8 100%);
                padding: 30px;
                text-align: center;
                color: white;
              }
              .header h1 {
                margin: 0;
                font-size: 28px;
              }
              .content {
                padding: 40px 30px;
              }
              .greeting {
                font-size: 18px;
                color: #333;
                margin-bottom: 20px;
              }
              .message {
                font-size: 16px;
                color: #555;
                line-height: 1.6;
                margin-bottom: 30px;
              }
              .code-container {
                background: #f8f9fa;
                border: 2px solid #0077B6;
                border-radius: 8px;
                padding: 25px;
                text-align: center;
                margin: 30px 0;
              }
              .code-label {
                font-size: 14px;
                color: #666;
                margin-bottom: 10px;
                text-transform: uppercase;
                letter-spacing: 1px;
              }
              .code {
                font-size: 36px;
                font-weight: bold;
                color: #0077B6;
                letter-spacing: 8px;
                font-family: 'Courier New', monospace;
              }
              .expiry {
                font-size: 14px;
                color: #e74c3c;
                margin-top: 15px;
              }
              .warning {
                background: #fff3cd;
                border-left: 4px solid #ffc107;
                padding: 15px;
                margin: 20px 0;
                border-radius: 4px;
              }
              .warning-title {
                font-weight: bold;
                color: #856404;
                margin-bottom: 5px;
              }
              .warning-text {
                font-size: 14px;
                color: #856404;
              }
              .footer {
                background: #f8f9fa;
                padding: 20px;
                text-align: center;
                font-size: 14px;
                color: #666;
                border-top: 1px solid #e0e0e0;
              }
              .footer a {
                color: #0077B6;
                text-decoration: none;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔐 Recuperación de Contraseña</h1>
              </div>
              
              <div class="content">
                <div class="greeting">
                  Hola ${userName},
                </div>
                
                <div class="message">
                  Recibimos una solicitud para restablecer la contraseña de tu cuenta en Ugoke.
                  Utiliza el siguiente código de verificación para continuar con el proceso:
                </div>
                
                <div class="code-container">
                  <div class="code-label">Tu código de verificación es:</div>
                  <div class="code">${code}</div>
                  <div class="expiry">⏰ Este código expira en 15 minutos</div>
                </div>
                
                <div class="warning">
                  <div class="warning-title">⚠️ Importante:</div>
                  <div class="warning-text">
                    Si no solicitaste este cambio, ignora este correo. Tu contraseña actual
                    permanecerá sin cambios y tu cuenta estará segura.
                  </div>
                </div>
                
                <div class="message">
                  Una vez que ingreses el código, podrás establecer una nueva contraseña para tu cuenta.
                </div>
              </div>
              
              <div class="footer">
                <p><strong>Ugoke</strong> - Sistema de Gestión de Rehabilitación</p>
                <p>
                  ¿Necesitas ayuda? Contacta a 
                  <a href="mailto:contacto@ugoke.com">contacto@ugoke.com</a>
                </p>
              </div>
            </div>
          </body>
          </html>
        `
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log(`✅ Email de recuperación enviado exitosamente`);
      console.log(`   ID del mensaje: ${info.messageId}`);
      console.log(`   Destinatario: ${to}`);
      return info;
    } catch (error) {
      const details = [
        `Mensaje: ${error.message}`,
        error.code ? `Código: ${error.code}` : null,
        error.response ? `Respuesta: ${error.response}` : null
      ]
        .filter(Boolean)
        .join(' | ');

      console.error('❌ Error al enviar email de recuperación:', details);
      const mailError = new Error(this.obtenerDiagnostico(error));
      mailError.code = error.code;
      throw mailError;
    }
  }

  /**
   * Verifica la configuración del servicio de email
   * @returns {Promise<boolean>}
   */
  async verificarConexion() {
    this.ensureConfigured();
    try {
      await this.transporter.verify();
      console.log('✅ Servicio de email configurado correctamente');
      return true;
    } catch (error) {
      console.error('❌ Error en configuración de email:', error.message);
      return false;
    }
  }
}

export default new EmailService();
