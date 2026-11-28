import jwt from "jsonwebtoken";
import Usuario from "../models/usuario.js";
import Paciente from "../models/paciente.js";
import Profesional from "../models/profesional.js";

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutos en milisegundos
const JWT_SECRET = process.env.JWT_SECRET || "ugoke-demo-jwt-secret-local-only";

export async function verifyJWT(req, res, next) {
  let token = req.cookies?.token;
  if (!token) {
    const auth = req.get("authorization");
    if (auth?.startsWith("Bearer ")) token = auth.slice(7);
  }
  if (!token) return res.status(401).json({ message: "No autenticado" });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await Usuario.findByPk(payload.id);
    if (!user) return res.status(401).json({ message: "Usuario no encontrado" });

    // Validar si el token fue emitido antes del último cambio de contraseña
    if (user.passwordChangedAt) {
      const passwordChangedTimestamp = Math.floor(new Date(user.passwordChangedAt).getTime() / 1000);
      const tokenIssuedAt = payload.iat;
      
      if (tokenIssuedAt < passwordChangedTimestamp) {
        return res.status(401).json({ 
          message: "Token inválido: contraseña cambiada recientemente. Por favor inicie sesión nuevamente." 
        });
      }
    }

    // Validar inactividad (30 minutos)
    if (payload.lastActivity) {
      const lastActivityTime = payload.lastActivity;
      const currentTime = Date.now();
      const timeSinceLastActivity = currentTime - lastActivityTime;

      if (timeSinceLastActivity > INACTIVITY_TIMEOUT) {
        return res.status(401).json({ 
          message: "Sesión expirada por inactividad. Por favor inicie sesión nuevamente.",
          sessionExpired: true 
        });
      }
    }

    let pacienteId = payload.pacienteId || null;
    let profesionalId = payload.profesionalId || null;

    if (user.rol === "paciente" && !pacienteId) {
      const paciente = await Paciente.findOne({ where: { usuarioId: user.id } });
      pacienteId = paciente?.id || null;
    }

    if (user.rol === "profesional" && !profesionalId) {
      const profesional = await Profesional.findOne({ where: { usuarioId: user.id } });
      profesionalId = profesional?.id || null;
    }

    req.user = {
      id: user.id,
      nombre: user.nombre,
      rol: user.rol,
      pacienteId,
      profesionalId
    };
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido" });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "No autenticado" });
    if (!roles.includes(req.user.rol)) return res.status(403).json({ message: "No autorizado" });
    next();
  };
}
