import RepositorioBase from "./repositorioBase.js";
import Turno from "../models/turno.js";
import Paciente from "../models/paciente.js";
import Usuario from "../models/usuario.js";
import Profesional from "../models/profesional.js";
import Sucursal from "../models/sucursal.js";
import EstadoTurno from "../models/estadoTurno.js";
import { Op } from "sequelize";

class TurnoRepository extends RepositorioBase {
  constructor() {
    super(Turno);
  }

  async obtenerPorId(id) {
    return this.modelo.findByPk(id, {
      include: [
        {
          model: Paciente,
          as: "paciente",
          include: [
            {
              model: Usuario,
              as: "usuario",
              attributes: ["nombre", "apellido", "email", "telefono", "dni"],
            },
          ],
        },
        {
          model: Profesional,
          as: "profesional",
          include: [
            {
              model: Usuario,
              as: "usuario",
              attributes: ["nombre", "apellido"],
            },
          ],
        },
        {
          model: Sucursal,
          as: "sucursal",
          attributes: ["id", "nombre", "direccion"],
        },
        {
          model: EstadoTurno,
          as: "estado",
          attributes: ["nombre"],
        },
      ],
    });
  }

  async obtenerTodos() {
    return this.modelo.findAll({
      include: [
        {
          model: Paciente,
          as: "paciente",
          include: [
            {
              model: Usuario,
              as: "usuario",
              attributes: ["nombre", "apellido", "email", "telefono", "dni"],
            },
          ],
        },
        {
          model: Profesional,
          as: "profesional",
          include: [
            {
              model: Usuario,
              as: "usuario",
              attributes: ["nombre", "apellido"],
            },
          ],
        },
        {
          model: Sucursal,
          as: "sucursal",
          attributes: ["id", "nombre", "direccion"],
        },
        {
          model: EstadoTurno,
          as: "estado",
          attributes: ["nombre"],
        },
      ],
      order: [["fecha_hora", "ASC"]],
    });
  }

  async obtenerPorProfesional(profesionalId, fechaInicio, fechaFin) {
    const where = { profesionalId };
    
    if (fechaInicio && fechaFin) {
      where.fechaHora = {
        [Op.between]: [fechaInicio, fechaFin],
      };
    }

    return this.modelo.findAll({
      where,
      include: [
        {
          model: Paciente,
          as: "paciente",
          required: false,
          include: [
            {
              model: Usuario,
              as: "usuario",
              attributes: ["nombre", "apellido", "email", "telefono"],
            },
          ],
        },
        {
          model: Profesional,
          as: "profesional",
          include: [
            {
              model: Usuario,
              as: "usuario",
              attributes: ["nombre", "apellido"],
            },
          ],
        },
        {
          model: Sucursal,
          as: "sucursal",
          attributes: ["id", "nombre", "direccion"],
        },
        {
          model: EstadoTurno,
          as: "estado",
          attributes: ["nombre"],
        },
      ],
      order: [["fecha_hora", "ASC"]],
    });
  }

  async obtenerPorPaciente(pacienteId, fechaInicio, fechaFin) {
    const where = { pacienteId };
    
    if (fechaInicio && fechaFin) {
      where.fechaHora = {
        [Op.between]: [fechaInicio, fechaFin],
      };
    }

    return this.modelo.findAll({
      where,
      include: [
        {
          model: Profesional,
          as: "profesional",
          include: [
            {
              model: Usuario,
              as: "usuario",
              attributes: ["nombre", "apellido", "telefono"],
            },
          ],
        },
        {
          model: Sucursal,
          as: "sucursal",
          attributes: ["id", "nombre", "direccion"],
        },
        {
          model: EstadoTurno,
          as: "estado",
          attributes: ["nombre"],
        },
      ],
      order: [["fecha_hora", "ASC"]],
    });
  }

  async obtenerLibres(profesionalId, fechaInicio, fechaFin) {
    const where = {
      profesionalId,
      pacienteId: null,
    };
    
    if (fechaInicio && fechaFin) {
      where.fechaHora = {
        [Op.between]: [fechaInicio, fechaFin],
      };
    }

    return this.modelo.findAll({
      where,
      include: [
        {
          model: Sucursal,
          as: "sucursal",
          attributes: ["id", "nombre", "direccion"],
        },
        {
          model: EstadoTurno,
          as: "estado",
          attributes: ["nombre"],
        },
      ],
      order: [["fecha_hora", "ASC"]],
    });
  }
}

export default new TurnoRepository();
