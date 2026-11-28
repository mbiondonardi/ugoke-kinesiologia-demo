import ejercicioRepository from "../repositories/ejercicioRepository.js";

class EjercicioService {
  async obtenerTodos({ pagina, limite }) {
    const ejercicios = await ejercicioRepository.obtenerTodos({ pagina, limite });
    return ejercicios.map(e => ({
      id: e.id,
      nombre: e.nombre,
      descripcion: e.descripcion,
      videoUrl: e.videoUrl,
      imagenUrl: e.imagenUrl,
      observaciones: e.observaciones,
      zona: e.zona ? { id: e.zonaId, nombre: e.zona.nombre } : null,
      zonaId: e.zonaId,
      tipo: e.tipo ? { id: e.tipoEjercicioId, nombre: e.tipo.nombre } : null,
      tipoEjercicioId: e.tipoEjercicioId,
      createdAt: e.created_at,
      updatedAt: e.updated_at,
    }));
  }


  async crear(datos) {
    await this.validarDatos(datos);
    const creado = await ejercicioRepository.crear(datos);
    return creado;
  }


async actualizar(id, datos) {
  await this.validarDatos(datos, id);
    const actualizado = await ejercicioRepository.actualizar(id, datos);
    return actualizado;
  }

  async eliminar(id) {
    return await ejercicioRepository.eliminar(id);
  }

  async buscarFiltrado(filtros) {
   return await ejercicioRepository.buscarFiltrado(filtros);
  }

  async obtenerPorId(id) {
    const e = await ejercicioRepository.obtenerPorId(id);
    if (!e) return null;
    return {
      id: e.id,
      nombre: e.nombre,
      descripcion: e.descripcion,
      videoUrl: e.videoUrl,
      imagenUrl: e.imagenUrl,
      observaciones: e.observaciones,
      zona: e.zona ? { id: e.zonaId, nombre: e.zona.nombre } : null,
      zonaId: e.zonaId,
      tipo: e.tipo ? { id: e.tipoEjercicioId, nombre: e.tipo.nombre } : null,
      tipoEjercicioId: e.tipoEjercicioId,
      createdAt: e.created_at,
      updatedAt: e.updated_at,
    };
  }

async validarDatos({ nombre, zona }, idActual = null) {
  await this.#validarNombreUnico(nombre, idActual);
    await this.#validarNombreNoVacio(nombre);
  }

async #validarNombreUnico(nombre, idActual = null) {
    const existente = await ejercicioRepository.buscarPorNombreExacto(nombre);
    if (existente && (!idActual || existente.id !== idActual)) {
      throw new Error(`Ya existe un ejercicio con ese nombre "${nombre}".`);
    }
  }

async #validarNombreNoVacio(nombre) {
    if (!nombre || nombre.trim() === "") {
      throw new Error("El nombre del ejercicio no puede estar vacío.");
    }
  }


}

export default new EjercicioService();