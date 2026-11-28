import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario } from '../models/index.js';
import emailService from '../services/emailService.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'ugoke-demo-jwt-secret-local-only';

// Almacenamiento temporal de códigos en memoria (se limpia automáticamente con TTL)
const codigosRecuperacion = new Map();

function normalizarDni(dni) {
  return String(dni || '').replace(/\D/g, '');
}

async function buscarUsuarioPorDni(dni) {
  const dniNormalizado = normalizarDni(dni);
  if (!dniNormalizado) {
    return null;
  }

  // El DNI está cifrado en DB, se consulta y compara con getter descifrado.
  const usuarios = await Usuario.findAll();
  return usuarios.find((u) => normalizarDni(u.dni) === dniNormalizado) || null;
}

async function buscarUsuarioPorEmail(email) {
  const emailNormalizado = String(email || '').trim().toLowerCase();
  if (!emailNormalizado) {
    return null;
  }

  const usuarios = await Usuario.findAll();
  return usuarios.find((u) => (u.email || '').toLowerCase() === emailNormalizado) || null;
}

/**
 * POST /api/recuperar-contrasena/buscar-email
 * Buscar email por DNI para confirmación del usuario
 */
router.post('/buscar-email', async (req, res) => {
  try {
    const { dni } = req.body;

    if (!dni) {
      return res.status(400).json({ error: 'El DNI es requerido' });
    }

    const usuario = await buscarUsuarioPorDni(dni);

    if (!usuario) {
      return res.status(404).json({ error: 'No existe un usuario con ese DNI' });
    }

    return res.json({
      success: true,
      email: usuario.email,
      dni: usuario.dni
    });
  } catch (error) {
    console.error('Error al buscar email por DNI:', error);
    return res.status(500).json({ error: 'Error al procesar la solicitud' });
  }
});

/**
 * POST /api/recuperar-contrasena/solicitar
 * Solicitar código de recuperación
 */
router.post('/solicitar', async (req, res) => {
  try {
    const { dni, email } = req.body;

    if (!dni && !email) {
      return res.status(400).json({ error: 'Debes indicar DNI o email' });
    }

    let usuario = null;
    let emailConfirmado = '';

    if (dni) {
      usuario = await buscarUsuarioPorDni(dni);
      emailConfirmado = String(email || '').trim().toLowerCase();
      console.log('🔍 Búsqueda de usuario por DNI:');
      console.log('   DNI ingresado:', dni);
    } else {
      usuario = await buscarUsuarioPorEmail(email);
      emailConfirmado = (usuario?.email || String(email || '')).trim().toLowerCase();
      console.log('🔍 Búsqueda de usuario por EMAIL (compatibilidad):');
      console.log('   Email ingresado:', email);
    }

    console.log('   Usuario encontrado:', !!usuario);
    if (usuario) {
      console.log('   DNI del usuario:', usuario.dni);
      console.log('   Email del usuario:', usuario.email);
      console.log('   ID del usuario:', usuario.id);
    }

    if (!usuario) {
      return res.status(404).json({
        error: dni ? 'No existe un usuario con ese DNI' : 'No existe un usuario con ese email'
      });
    }

    if (dni && !emailConfirmado) {
      return res.status(400).json({
        error: 'Debes confirmar el email asociado al DNI antes de enviar el código'
      });
    }

    if (emailConfirmado && usuario.email?.toLowerCase() !== emailConfirmado) {
      return res.status(400).json({
        error: 'El email confirmado no coincide con el asociado al DNI ingresado'
      });
    }

    // Generar código de 6 dígitos
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();

    // Establecer expiración (15 minutos)
    const expiraEn = Date.now() + 15 * 60 * 1000;

    // Guardar en memoria con limpieza automática
    const key = usuario.email.toLowerCase();
    codigosRecuperacion.set(key, {
      usuarioId: usuario.id,
      codigo,
      email: usuario.email,
      expiraEn,
      intentos: 0
    });

    // Limpiar el código después de 15 minutos
    setTimeout(() => {
      codigosRecuperacion.delete(key);
    }, 15 * 60 * 1000);

    // Enviar email con el código
    const userName = usuario.nombre || usuario.email.split('@')[0] || 'Usuario';
    console.log('📧 Preparando envío de email:');
    console.log('   Destinatario:', usuario.email);
    console.log('   Nombre de usuario:', userName);
    console.log('   Código:', codigo);

    let emailResult;
    try {
      emailResult = await emailService.enviarCodigoRecuperacion(
        usuario.email,
        codigo,
        userName
      );
      console.log('   Resultado del envío: ✅ Exitoso', emailResult?.mocked ? '(Modo Mock)' : '');
    } catch (mailErr) {
      console.error('❌ Falló el envío de correo:', mailErr.message);
      return res.status(500).json({
        error: mailErr.message || 'Error al recuperar contraseña'
      });
    }

    if (emailResult?.mocked) {
      return res.json({
        message: 'Modo Demo (sin SMTP): usá el código generado abajo para completar la prueba.',
        success: true,
        mocked: true,
        demoCode: codigo
      });
    }

    res.json({ 
      message: 'Código enviado. Revisa tu email (también la carpeta de spam).',
      success: true
    });

  } catch (error) {
    console.error('Error al solicitar recuperación:', error);
    res.status(500).json({ error: 'Error al procesar la solicitud' });
  }
});

/**
 * POST /api/recuperar-contrasena/verificar-codigo
 * Verificar código de recuperación
 */
router.post('/verificar-codigo', async (req, res) => {
  try {
    const { email, codigo } = req.body;

    if (!email || !codigo) {
      return res.status(400).json({ error: 'Email y código son requeridos' });
    }

    const key = email.toLowerCase();
    const registro = codigosRecuperacion.get(key);

    if (!registro) {
      return res.status(400).json({ 
        error: 'Código inválido o expirado' 
      });
    }

    // Verificar expiración
    if (Date.now() > registro.expiraEn) {
      codigosRecuperacion.delete(key);
      return res.status(400).json({ 
        error: 'El código ha expirado. Solicita uno nuevo.' 
      });
    }

    // Verificar intentos
    if (registro.intentos >= 5) {
      codigosRecuperacion.delete(key);
      return res.status(400).json({ 
        error: 'Demasiados intentos. Solicita un nuevo código.' 
      });
    }

    // Verificar código
    if (registro.codigo !== codigo) {
      registro.intentos++;
      codigosRecuperacion.set(key, registro);
      return res.status(400).json({ 
        error: `Código incorrecto. Intentos restantes: ${5 - registro.intentos}` 
      });
    }

    // Generar token JWT para el siguiente paso
    const token = jwt.sign(
      { 
        usuarioId: registro.usuarioId, 
        email: registro.email,
        step: 'resetear' 
      },
      JWT_SECRET,
      { expiresIn: '10m' }
    );

    res.json({ 
      message: 'Código verificado correctamente',
      token,
      success: true
    });

  } catch (error) {
    console.error('Error al verificar código:', error);
    res.status(500).json({ error: 'Error al verificar el código' });
  }
});

/**
 * POST /api/recuperar-contrasena/resetear
 * Resetear contraseña con código verificado
 */
router.post('/resetear', async (req, res) => {
  try {
    const { token, nuevaContrasena } = req.body;

    if (!token || !nuevaContrasena) {
      return res.status(400).json({ error: 'Token y nueva contraseña son requeridos' });
    }

    if (nuevaContrasena.length < 6) {
      return res.status(400).json({ 
        error: 'La contraseña debe tener al menos 6 caracteres' 
      });
    }

    // Verificar token JWT
    let decoded;
    try {
      decoded = jwt.verify(
        token, 
        JWT_SECRET
      );
      
      if (decoded.step !== 'resetear') {
        return res.status(400).json({ error: 'Token inválido para esta operación' });
      }
    } catch (err) {
      return res.status(400).json({ error: 'Token inválido o expirado' });
    }

    // Hashear nueva contraseña
    const hashedPassword = await bcrypt.hash(nuevaContrasena, 10);

    // Actualizar contraseña del usuario
    await Usuario.update(
      { contrasena: hashedPassword },
      { where: { id: decoded.usuarioId } }
    );

    // Eliminar el código de recuperación de memoria
    const key = decoded.email.toLowerCase();
    codigosRecuperacion.delete(key);

    res.json({ 
      message: 'Contraseña actualizada exitosamente',
      success: true
    });

  } catch (error) {
    console.error('Error al resetear contraseña:', error);
    res.status(500).json({ error: 'Error al resetear la contraseña' });
  }
});

export default router;
