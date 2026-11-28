import bcrypt from "bcryptjs";
import Usuario from "../models/usuario.js";
import Paciente from "../models/paciente.js";
import Profesional from "../models/profesional.js";
import EstadoPaciente from "../models/estadoPaciente.js";
import { encrypt } from "../utils/crypto.js";

export default {
  async register(dni, password) {
    // Buscar por DNI (ahora cifrado)
    const usuarios = await Usuario.findAll();
    const existe = usuarios.find(u => u.dni === String(dni));
    if (existe) throw new Error("DNI ya registrado");
    
    const contrasena = await bcrypt.hash(password, 12);
    const nuevo = await Usuario.create({
      dni,
      contrasena,
      rol: "paciente",
      nombre: "",
      apellido: "",
      email: `${dni}@example.com`,
      telefono: ""
    });
    return nuevo.id;
  },

  async login(dni, password) {
    // Buscar usuario por DNI (campo cifrado - buscar todos y filtrar)
    const usuarios = await Usuario.findAll();
    const candidatos = usuarios.filter(u => u.dni === String(dni));
    if (candidatos.length === 0) return null;

    // Validar contraseña sobre todos los candidatos para tolerar DNIs duplicados históricos.
    const candidatosValidos = [];
    for (const candidato of candidatos) {
      const ok = await bcrypt.compare(password, candidato.contrasena);
      if (ok) candidatosValidos.push(candidato);
    }

    if (candidatosValidos.length === 0) return null;

    // Si hay más de un match, elegir el más reciente para evitar tomar registros antiguos.
    const user = candidatosValidos.sort((a, b) => Number(b.id) - Number(a.id))[0];

    if (candidatosValidos.length > 1) {
      console.warn(
        `[AUTH] Se detectaron ${candidatosValidos.length} usuarios con el mismo DNI y contraseña. ` +
        `Se usa el más reciente (id=${user.id}).`
      );
    }
    
    // Convertir a objeto plano
    const userData = user.toJSON();
    
    // Buscar pacienteId o profesionalId según el rol
    if (userData.rol === 'paciente') {
      const paciente = await Paciente.findOne({ 
        where: { usuarioId: user.id },
        include: [{ model: EstadoPaciente, as: "estado", attributes: ["nombre"] }]
      });
      if (paciente) {
        userData.pacienteId = paciente.id;
        // Convertir el estado a mayúsculas para el frontend
        userData.estado = paciente.estado?.nombre ? paciente.estado.nombre.toUpperCase() : null;
      }
    } else if (userData.rol === 'profesional') {
      const profesional = await Profesional.findOne({ where: { usuarioId: user.id } });
      if (profesional) {
        userData.profesionalId = profesional.id;
      }
      // Los profesionales siempre están activos
      userData.estado = 'ACTIVO';
    }
    
    return userData;
  },
};
