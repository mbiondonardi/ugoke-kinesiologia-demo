import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import UsuarioService from "../services/usuarioService.js";
import Usuario from "../models/usuario.js";
import { verifyJWT } from "../middlewares/auth.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "ugoke-demo-jwt-secret-local-only";
const JWT_EXPIRES = process.env.JWT_EXPIRES || "7d";

router.post("/register", async (req, res) => {
  const { dni, password } = req.body;
  if (!dni || !password) return res.status(400).json({ error: "DNI y contraseña requeridos" });
  try {
    const id = await UsuarioService.register(dni, password);
    return res.status(201).json({ id, dni });
  } catch (err) {
    return res.status(400).json({ error: "DNI ya registrado" });
  }
});

router.post("/login", async (req, res) => {
  const { dni, password } = req.body;
  try {
    const user = await UsuarioService.login(dni, password);
    if (!user) return res.status(401).json({ error: "Credenciales inválidas" });

    const token = jwt.sign(
      { 
        id: user.id, 
        rol: user.rol,
        pacienteId: user.pacienteId || null,
        profesionalId: user.profesionalId || null,
        lastActivity: Date.now() 
      }, 
      JWT_SECRET, 
      { expiresIn: JWT_EXPIRES }
    );

    // Cookie segura para dev (HTTP): secure:false + sameSite:lax
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,     // poner true sólo bajo HTTPS
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    // Determinar si debe mostrar el modal de cambio de contraseña
    // Solo los pacientes deben cambiar contraseña obligatoriamente
    const requirePasswordChange = (user.rol === 'paciente' && user.primerLogin === true);

    // Si estás usando SPA:
    return res.json({ 
      ok: true, 
      token: token, // Enviar el token en el body también
      user: { 
        id: user.id, 
        rol: user.rol, 
        nombre: user.nombre, 
        apellido: user.apellido,
        dni: user.dni,
        email: user.email,
        telefono: user.telefono,
        primerLogin: requirePasswordChange,
        pacienteId: user.pacienteId || null, // Agregar pacienteId
        profesionalId: user.profesionalId || null, // Agregar profesionalId
        estado: user.estado || null // Agregar estado del usuario
      } 
    });

    // Si querés server-side:
    // return res.redirect("/home");
  } catch (err) {
    console.error("Error en login:", err);
    return res.status(500).json({ error: "Error de login" });
  }
});

// Endpoint para renovar token (mantener sesión activa)
router.post("/refresh-token", verifyJWT, async (req, res) => {
  try {
    const user = await Usuario.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Obtener pacienteId o profesionalId según el rol
    let pacienteId = null;
    let profesionalId = null;
    
    if (user.rol === 'paciente') {
      const paciente = await Usuario.sequelize.models.Paciente.findOne({ where: { usuarioId: user.id } });
      if (paciente) pacienteId = paciente.id;
    } else if (user.rol === 'profesional') {
      const profesional = await Usuario.sequelize.models.Profesional.findOne({ where: { usuarioId: user.id } });
      if (profesional) profesionalId = profesional.id;
    }
    
    // Generar nuevo token con nueva marca de tiempo de actividad
    const newToken = jwt.sign(
      { 
        id: user.id, 
        rol: user.rol,
        pacienteId,
        profesionalId,
        lastActivity: Date.now(),
        passwordChangedAt: user.passwordChangedAt 
      }, 
      JWT_SECRET, 
      { expiresIn: JWT_EXPIRES }
    );

    // Actualizar cookie
    res.cookie("token", newToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.json({ 
      ok: true, 
      token: newToken
    });

  } catch (err) {
    console.error("Error al renovar token:", err);
    return res.status(500).json({ error: "Error al renovar token" });
  }
});

// Endpoint para cambiar contraseña
router.post("/change-password", verifyJWT, async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  
  // Validaciones básicas
  if (!currentPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({ error: "Todos los campos son requeridos" });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: "Las contraseñas nuevas no coinciden" });
  }

  // Validación de política de contraseñas desactivada - ahora es solo una recomendación
  // const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  // if (!passwordRegex.test(newPassword)) {
  //   return res.status(400).json({ 
  //     error: "La contraseña debe tener al menos 8 caracteres, incluyendo mayúsculas, minúsculas, números y símbolos (@$!%*?&)" 
  //   });
  // }

  try {
    // Obtener usuario actual
    const user = await Usuario.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Verificar contraseña actual
    const isValidPassword = await bcrypt.compare(currentPassword, user.contrasena);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Contraseña actual incorrecta" });
    }

    // Verificar que la nueva contraseña no sea igual a la actual
    const isSamePassword = await bcrypt.compare(newPassword, user.contrasena);
    if (isSamePassword) {
      return res.status(400).json({ error: "La nueva contraseña debe ser diferente a la actual" });
    }

    // Hashear nueva contraseña
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Actualizar contraseña y marcar que ya no es primer login
    await user.update({
      contrasena: hashedPassword,
      primerLogin: false,
      passwordChangedAt: new Date()
    });

    // Generar nuevo token (invalida sesiones anteriores con passwordChangedAt)
    const newToken = jwt.sign(
      { 
        id: user.id, 
        rol: user.rol,
        lastActivity: Date.now(),
        passwordChangedAt: user.passwordChangedAt 
      }, 
      JWT_SECRET, 
      { expiresIn: JWT_EXPIRES }
    );

    // Actualizar cookie
    res.cookie("token", newToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.json({ 
      ok: true, 
      message: "Contraseña actualizada exitosamente",
      token: newToken,
      user: {
        id: user.id,
        rol: user.rol,
        nombre: user.nombre,
        apellido: user.apellido,
        dni: user.dni,
        email: user.email,
        telefono: user.telefono,
        // Solo marcar como false si es paciente, para profesionales mantener el estado
        primerLogin: user.rol === 'paciente' ? false : user.primerLogin
      }
    });

  } catch (err) {
    console.error("Error al cambiar contraseña:", err);
    return res.status(500).json({ error: "Error al cambiar la contraseña" });
  }
});

// Endpoint para actualizar información del perfil
router.put("/profile", verifyJWT, async (req, res) => {
  const { nombre, apellido, email, telefono } = req.body;

  // Validaciones básicas
  if (!nombre || !apellido) {
    return res.status(400).json({ error: "Nombre y apellido son requeridos" });
  }

  // Validar email si se proporciona
  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Email inválido" });
    }
  }

  try {
    // Obtener usuario actual
    const user = await Usuario.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Verificar si el email ya existe (si se está cambiando)
    if (email && email !== user.email) {
      const existingUser = await Usuario.findOne({ where: { email } });
      if (existingUser && existingUser.id !== user.id) {
        return res.status(400).json({ error: "El email ya está en uso" });
      }
    }

    // Actualizar información del usuario (sin cambiar el rol)
    await user.update({
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: email ? email.trim() : user.email,
      telefono: telefono ? telefono.trim() : user.telefono
    });

    // Devolver usuario actualizado
    return res.json({
      ok: true,
      message: "Perfil actualizado exitosamente",
      user: {
        id: user.id,
        rol: user.rol,
        nombre: user.nombre,
        apellido: user.apellido,
        dni: user.dni,
        email: user.email,
        telefono: user.telefono,
        primerLogin: user.primerLogin
      }
    });

  } catch (err) {
    console.error("Error al actualizar perfil:", err);
    return res.status(500).json({ error: "Error al actualizar el perfil" });
  }
});

export default router;
