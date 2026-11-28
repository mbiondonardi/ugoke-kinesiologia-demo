import RepositorioBase from "../repositories/repositorioBase.js";
import Ejercicio from "../models/ejercicio.js";
import TipoEjercicio from "../models/tipoEjercicio.js";
import Zona from "../models/zona.js";
import { Op } from "sequelize";

class EjercicioRepository extends RepositorioBase {
  constructor() {
    super(Ejercicio);
  }


async obtenerTodos({ pagina = 1} = {}) {
    const offset = (pagina - 1);
    return this.modelo.findAll({
      offset,
      order: [["id", "ASC"]],
      include: [
        { model: Zona, as: "zona", attributes: ["nombre"] },
        { model: TipoEjercicio, as: "tipo", attributes: ["nombre"] },
      ],
    });
  }


async obtenerPorId(id) {
    return this.modelo.findByPk(id, {
      include: [
        { model: Zona, as: "zona", attributes: ["nombre"] },
        { model: TipoEjercicio, as: "tipo", attributes: ["nombre"] },
      ],
    });
  }


async buscarPorNombreExacto(nombre) {
    return this.modelo.findOne({
      where: {
        nombre: { [Op.eq]: nombre }
      }
    });
  }
}

export default new EjercicioRepository();