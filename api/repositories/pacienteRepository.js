import RepositorioBase from "./repositorioBase.js";
import Paciente from "../models/paciente.js";
import Usuario from "../models/usuario.js";
import EstadoPaciente from "../models/estadoPaciente.js";
import Sesion from "../models/sesion.js";
import Turno from "../models/turno.js";
import { Op } from "sequelize";
import sequelize from "../db.js";
import { includesIgnoringAccents } from "../utils/normalize.js";

class PacienteRepository extends RepositorioBase {
  async obtenerPorId(id) {
    return this.modelo.findByPk(id, {
      include: [
        { model: EstadoPaciente, as: "estado", attributes: ["nombre"] },
        { model: Usuario, as: "usuario", attributes: ["nombre", "apellido", "email", "dni", "telefono", "id"] },
      ]
    });
  }
  constructor() {
    super(Paciente);
  }

  async obtenerTodos({ pagina = 1} = {}) {
    const offset = (pagina - 1);
    const ahora = new Date();
    
    // Incluir turnos futuros para poder ordenar por próximo turno
    const pacientes = await this.modelo.findAll({
      offset,
      include: [
        { model: EstadoPaciente, as: "estado", attributes: ["nombre"] },
        { model: Usuario, as: "usuario", attributes: ["nombre", "apellido", "email", "dni", "telefono", "id"] },
        { 
          model: Turno, 
          as: "turnos",
          attributes: ["id", "fechaHora"],
          required: false, // LEFT JOIN para incluir pacientes sin turnos
        }
      ],
    });

    // Filtrar solo turnos futuros en la aplicación y asegurar id
    const resultado = pacientes.map(p => {
      const pacienteData = p.get({ plain: true });
      const turnosFuturos = pacienteData.turnos?.filter(t => new Date(t.fechaHora) >= ahora) || [];
      return {
        ...pacienteData,
        id: p.id,
        turnos: turnosFuturos
      };
    });
    
    return resultado;
  }

  async buscarPorDni(dni) {
    // Como DNI está cifrado, buscar todos y filtrar
    const pacientes = await this.modelo.findAll({
      include: [{
        model: Usuario,
        as: "usuario",
        required: true
      }]
    });
    
    const dniBuscado = String(dni).trim();
    console.log('[DEBUG REPO] Buscando DNI:', dniBuscado, 'tipo:', typeof dniBuscado);
    console.log('[DEBUG REPO] Total pacientes en DB:', pacientes.length);
    
    // Buscar con logs detallados y comparación normalizada
    const resultado = pacientes.find(p => {
      if (!p.usuario) {
        console.log('[DEBUG REPO] Paciente sin usuario:', p.id);
        return false;
      }
      const dniPaciente = String(p.usuario.dni || '').trim();
      const match = dniPaciente === dniBuscado;
      console.log('[DEBUG REPO] Comparando:', dniPaciente, '===', dniBuscado, '?', match, 'Paciente ID:', p.id);
      if (match) {
        console.log('[DEBUG REPO] ¡MATCH ENCONTRADO! Paciente ID:', p.id, 'DNI:', dniPaciente);
      }
      return match;
    });
    
    console.log('[DEBUG REPO] Resultado búsqueda:', resultado ? `Encontrado ID: ${resultado.id}` : 'No encontrado');
    return resultado;
  }

  async buscarPorNombre(nombre) {
    // Buscar todos los pacientes y filtrar ignorando acentos
    const pacientes = await this.modelo.findAll({
      include: [{
        model: Usuario,
        as: "usuario",
        attributes: ["nombre", "apellido", "email", "dni", "telefono", "id"],
        required: true
      },
      { model: EstadoPaciente, as: "estado", attributes: ["nombre"] }
      ]
    });
    
    // Filtrar en memoria ignorando acentos
    return pacientes.filter(p => 
      includesIgnoringAccents(p.usuario?.nombre || '', nombre)
    );
  }

  async buscarPorApellido(apellido) {
    // Buscar todos los pacientes y filtrar ignorando acentos
    const pacientes = await this.modelo.findAll({
      include: [{
        model: Usuario,
        as: "usuario",
        attributes: ["nombre", "apellido", "email", "dni", "telefono", "id"],
        required: true
      },
      { model: EstadoPaciente, as: "estado", attributes: ["nombre"] }
      ]
    });
    
    // Filtrar en memoria ignorando acentos
    return pacientes.filter(p => 
      includesIgnoringAccents(p.usuario?.apellido || '', apellido)
    );
  }

  async buscarUsuarioPorEmail(email) {
    // Como email está cifrado, buscar todos y filtrar
    const usuarios = await Usuario.findAll();
    const emailBuscado = String(email || '').trim().toLowerCase();
    return usuarios.find(u => String(u.email || '').trim().toLowerCase() === emailBuscado);
  }

  async crear(datos) {
    const { usuario, ...pacienteData } = datos;
    if (!usuario) throw new Error("Falta el objeto 'usuario' en el body.");

    console.log('[DEBUG REPO CREATE] Datos recibidos:', JSON.stringify(datos, null, 2));
    console.log('[DEBUG REPO CREATE] pacienteData:', JSON.stringify(pacienteData, null, 2));

    return await sequelize.transaction(async (t) => {
      // 1) Crear usuario (usuario = email, contraseña = dni)
      // ⚠️ Adaptá el nombre del campo de contraseña a tu modelo (password / passwordHash)
      const datosUsuario = {
        nombre:   usuario.nombre,
        apellido: usuario.apellido,
        email:    usuario.email,
        dni:      usuario.dni,
        telefono: usuario.telefono,
        contrasena: usuario.contrasena,
        rol: usuario.rol || "paciente",  // Usar el rol enviado o paciente por defecto
        primerLogin: true,  // ← IMPORTANTE: Marcar que es el primer login
      };
      console.log('[DEBUG REPO CREATE] Creando usuario con:', JSON.stringify(datosUsuario, null, 2));
      const nuevoUsuario = await Usuario.create(datosUsuario, { transaction: t });
      console.log('[DEBUG REPO CREATE] Usuario creado con ID:', nuevoUsuario.id);

      // 2) Crear paciente con la FK al usuario
      const datosPaciente = {
        ...pacienteData,
        usuarioId: nuevoUsuario.id,       // <<<<<<<<<<<< clave
      };
      console.log('[DEBUG REPO CREATE] Creando paciente con:', JSON.stringify(datosPaciente, null, 2));
      const paciente = await Paciente.create(datosPaciente, { transaction: t });

      return paciente;
    });
  }

  async actualizar(id, datos) {
    // Actualiza paciente y usuario en una transacción
    return await sequelize.transaction(async (t) => {
      // 1) Actualizar paciente
      const paciente = await Paciente.findByPk(id, { transaction: t });
      if (!paciente) throw new Error(`Paciente con id ${id} no encontrado`);

      // 2) Actualizar usuario si viene en datos
      if (datos.usuario) {
        const usuario = await Usuario.findByPk(paciente.usuarioId, { transaction: t });
        if (usuario) {
          // Solo actualizar los campos que vienen en datos.usuario
          const actualizacionUsuario = {};
          if (datos.usuario.nombre !== undefined) actualizacionUsuario.nombre = datos.usuario.nombre;
          if (datos.usuario.apellido !== undefined) actualizacionUsuario.apellido = datos.usuario.apellido;
          if (datos.usuario.dni !== undefined) actualizacionUsuario.dni = datos.usuario.dni;
          if (datos.usuario.email !== undefined) actualizacionUsuario.email = datos.usuario.email;
          if (datos.usuario.telefono !== undefined) actualizacionUsuario.telefono = datos.usuario.telefono;
          
          if (Object.keys(actualizacionUsuario).length > 0) {
            await usuario.update(actualizacionUsuario, { transaction: t });
          }
        }
      }

      // 3) Actualizar datos del paciente (sin el objeto usuario)
      // Nunca actualizar usuarioId, solo los campos permitidos
      const { usuario, usuarioId, ...pacienteData } = datos;
      
      // Filtrar solo los campos que tienen valor (no undefined y no null a menos que sea explícito)
      const actualizacionPaciente = {};
      const camposPermitidos = ['fechaNacimiento', 'historialClinico', 'estadoPacienteId', 'ocupacion', 'habitos', 'antecedentesEnfermedades', 'cirugias', 'sexo', 'peso', 'altura'];
      
      camposPermitidos.forEach(key => {
        if (pacienteData[key] !== undefined) {
          actualizacionPaciente[key] = pacienteData[key];
        }
      });
      
      if (Object.keys(actualizacionPaciente).length > 0) {
        await paciente.update(actualizacionPaciente, { transaction: t });
      }
      
      return paciente;
    });
  }

 
}

export default new PacienteRepository();