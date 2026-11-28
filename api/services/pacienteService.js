import pacienteRepository from "../repositories/pacienteRepository.js";
import planificacionService from "./planificacionService.js";
import bcrypt from "bcryptjs";
import { EstadoPaciente, Turno, EstadoTurno } from "../models/index.js";
import { Op } from "sequelize";

class PacienteService {
  #normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  // Cache simple en memoria para mejorar rendimiento
  #cache = {
    pacientes: null,
    timestamp: null,
    TTL: 30000, // 30 segundos de cache
  };

  // Limpiar cache cuando se modifica un paciente
  #invalidarCache() {
    this.#cache.pacientes = null;
    this.#cache.timestamp = null;
  }

  // Verificar si el cache es válido
  #esCacheValido() {
    if (!this.#cache.pacientes || !this.#cache.timestamp) return false;
    return (Date.now() - this.#cache.timestamp) < this.#cache.TTL;
  }

  // Mapea el modelo a la forma expuesta por el API
  mapPaciente(p) {
    if (!p) return null;
    
    // Manejar el estado de forma segura
    let estadoLower = null;
    try {
      if (p.estado && p.estado.nombre) {
        estadoLower = String(p.estado.nombre).toLowerCase();
      } else if (typeof p.estado === 'string') {
        estadoLower = p.estado.toLowerCase();
      }
    } catch (e) {
      console.error('Error al procesar estado del paciente:', e);
      estadoLower = null;
    }
    
    return {
      id: p.id,
      nombre: p.usuario?.nombre || '',
      apellido: p.usuario?.apellido || '',
      edad: this.#convertirFechaNacimientoAEdad(p.fechaNacimiento),
      fechaNacimiento: p.fechaNacimiento,
      dni: p.usuario?.dni,
      email: p.usuario?.email,
      ocupacion: p.ocupacion,
      antecedentesEnfermedades: p.antecedentesEnfermedades,
      historialClinico: p.historialClinico,
      telefono: p.usuario?.telefono,
      estadoPacienteId: p.estadoPacienteId,
      estado: estadoLower, // activo | inactivo | suspendido
      contrasena: p.usuario?.contrasena,
      habitos: p.habitos,
      cirugias: p.cirugias,
      sexo: p.sexo,
      peso: p.peso,
      altura: p.altura,
      sesiones: p.sesiones || [], // Incluir sesiones si están disponibles
      turnos: p.turnos || [], // Incluir turnos si están disponibles
    };
  }

  async obtenerTodos({ pagina, limite }) {
  try {
    // Verificar si tenemos cache válido
    if (this.#esCacheValido()) {
      console.log('[CACHE] Retornando pacientes desde cache');
      return this.#cache.pacientes;
    }

    console.log('[CACHE] Cache inválido o expirado, cargando desde DB');
    const pacientes = await pacienteRepository.obtenerTodos({ pagina, limite });
    const pacientesMapeados = pacientes.map(p => {
      try {
        return this.mapPaciente(p);
      } catch (err) {
        console.error('Error al mapear paciente:', p?.id, err);
        // Retornar un objeto básico en caso de error
        return {
          id: p?.id,
          nombre: p?.usuario?.nombre || '',
          apellido: p?.usuario?.apellido || '',
          dni: p?.usuario?.dni,
          error: true
        };
      }
    });

    // Guardar en cache
    this.#cache.pacientes = pacientesMapeados;
    this.#cache.timestamp = Date.now();
    console.log('[CACHE] Pacientes guardados en cache');

    return pacientesMapeados;
  } catch (err) {
    console.error('Error en obtenerTodos:', err);
    throw err;
  }
}


async crear(datos) {
    console.log('[DEBUG CREATE] Iniciando creación de paciente con datos:', JSON.stringify(datos, null, 2));
    await this.validarDatos(datos);

    if (!datos.usuario) throw new Error("Falta el objeto 'usuario' en el body.");

    // Regla: como no existe 'password' en el modelo, usamos el DNI como password por defecto
    const plain = String(datos.usuario.dni);
    const rounds = Number(process.env.BCRYPT_ROUNDS || 12);
    const hash = await bcrypt.hash(plain, rounds);

    // Construimos una copia "sanitizada" para no arrastrar campos extra
    // Filtrar campos vacíos para evitar problemas con el cifrado
    const datosSanitizados = {
      usuario: {
        nombre:   datos.usuario.nombre,
        apellido: datos.usuario.apellido,
        dni:      datos.usuario.dni,
        email:    datos.usuario.email,
        telefono: datos.usuario.telefono,
        rol:      datos.usuario.rol || "paciente",
        contrasena: hash,
      },
      // Solo incluir campos del paciente si tienen valor (no son strings vacíos, null o undefined)
      ...(datos.fechaNacimiento && { fechaNacimiento: datos.fechaNacimiento }),
      ...(datos.ocupacion && datos.ocupacion.trim() && { ocupacion: datos.ocupacion }),
      ...(datos.habitos && datos.habitos.trim() && { habitos: datos.habitos }),
      ...(datos.antecedentesEnfermedades && datos.antecedentesEnfermedades.trim() && { antecedentesEnfermedades: datos.antecedentesEnfermedades }),
      ...(datos.historialClinico && datos.historialClinico.trim() && { historialClinico: datos.historialClinico }),
      ...(datos.cirugias && datos.cirugias.trim() && { cirugias: datos.cirugias }),
      ...(datos.sexo && { sexo: datos.sexo }),
      ...(datos.peso !== null && datos.peso !== undefined && { peso: datos.peso }),
      ...(datos.altura !== null && datos.altura !== undefined && { altura: datos.altura }),
      estadoPacienteId: datos.estadoPacienteId || 1,
    };

    console.log('[DEBUG CREATE] Creando paciente con datos sanitizados');
    const creado = await pacienteRepository.crear(datosSanitizados);
    console.log('[DEBUG CREATE] Paciente creado con ID:', creado.id);
    
    // Invalidar cache
    this.#invalidarCache();
    
    // Buscar el paciente recién creado con todos los datos y mapeo completo
    const pacienteCompleto = await this.obtenerPorId(creado.id);
    // Mapear respuesta unificada
    return this.mapPaciente(pacienteCompleto);
  }


async actualizar(id, datos) {
  // Validar (maneja dni en raiz o anidado dentro de usuario)
  await this.validarDatos(datos, id);

  // Persistir cambios
  await pacienteRepository.actualizar(id, datos);

  // Invalidar cache
  this.#invalidarCache();

  // Volver a leer el paciente con sus relaciones para responder con forma consistente
  const pacienteCompleto = await this.obtenerPorId(id);

  // Devolver mapeo unificado
  return this.mapPaciente(pacienteCompleto);
}

  async eliminar(id) {
    // Invalidar cache
    this.#invalidarCache();
    return await pacienteRepository.eliminar(id);
  }

  async buscarFiltrado(filtros) {
   return await pacienteRepository.buscarFiltrado(filtros);
  }

  async obtenerPorId(id) {
    return await pacienteRepository.obtenerPorId(id);
  }

  async obtenerPorIdConPlanes(id) {
    const paciente = await pacienteRepository.obtenerPorId(id);
    if (!paciente) return null;

    // Obtener planes del paciente
    const planesInfo = await planificacionService.obtenerPlanesConEstado(id);

    // Mapear datos del paciente
    const pacienteMapeado = this.mapPaciente(paciente);
    return { ...pacienteMapeado, planActual: planesInfo.planActual, historialPlanes: planesInfo.historial };
  }


async validarDatos(datos, idActual = null) {
    const u = datos?.usuario || {};
    const dni = datos?.dni ?? u?.dni;

    if (datos?.fechaNacimiento !== undefined && datos.fechaNacimiento !== null) {
      const fechaNacimiento = String(datos.fechaNacimiento);
      const coincidencia = fechaNacimiento.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const fecha = coincidencia ? new Date(`${fechaNacimiento}T00:00:00`) : null;
      const esFechaValida = fecha
        && fecha.getFullYear() === Number(coincidencia[1])
        && fecha.getMonth() + 1 === Number(coincidencia[2])
        && fecha.getDate() === Number(coincidencia[3]);

      if (!esFechaValida) {
        throw new Error('La fecha de nacimiento no es válida.');
      }
    }

    console.log('[DEBUG SERVICE] Validando datos - idActual:', idActual, 'DNI recibido:', dni, 'tipo:', typeof dni);

    // Para creación, exigir campos mínimos del usuario
    if (!idActual) {
      if (!u.nombre || !u.apellido) {
        throw new Error('Nombre y apellido son obligatorios.');
      }
      if (dni === undefined || dni === null || dni === '' || Number.isNaN(Number(dni))) {
        throw new Error('DNI es obligatorio y debe ser numérico.');
      }
      if (!u.email) {
        throw new Error('Email es obligatorio.');
      }
      if (!u.telefono && u.telefono !== '') { // permitir string vacío si así lo desean
        throw new Error('Teléfono (contacto) es obligatorio.');
      }

      // Unicidad de email
      const existenteEmail = await pacienteRepository.buscarUsuarioPorEmail(u.email);
      if (existenteEmail) {
        throw new Error('El email ingresado ya corresponde a un paciente registrado.');
      }
    } else {
      // Para actualización, solo validar si se están enviando los campos
      if (u.email) {
        const pacienteActual = await pacienteRepository.obtenerPorId(idActual);

        if (!pacienteActual) {
          throw new Error('Paciente no encontrado para actualizar.');
        }

        const emailNuevo = this.#normalizeEmail(u.email);
        const emailActual = this.#normalizeEmail(pacienteActual?.usuario?.email);

        // Si el email no cambió, no hay que validar unicidad.
        if (emailNuevo !== emailActual) {
          const existenteEmail = await pacienteRepository.buscarUsuarioPorEmail(u.email);
          if (existenteEmail && Number(existenteEmail.id) !== Number(pacienteActual.usuarioId)) {
            throw new Error('El email ingresado ya corresponde a un paciente registrado.');
          }
        }

      }
    }

    // Validar unicidad de DNI si viene presente
    if (dni !== undefined && dni !== null && dni !== '') {
      console.log('[DEBUG SERVICE] Validando unicidad de DNI:', dni);
      await this.#validarDNIUnico(dni, idActual);
    }
  }

async #validarDNIUnico(dni, idActual = null) {
    // Normalizar el DNI a string para comparación consistente
    const dniNormalizado = String(dni).trim();
    console.log('[DEBUG] Validando DNI:', dniNormalizado, 'tipo:', typeof dni, 'idActual:', idActual);
    
    const existente = await pacienteRepository.buscarPorDni(dniNormalizado);
    console.log('[DEBUG] Resultado búsqueda - existente:', existente?.id);
    
    // Si no existe ningún paciente con ese DNI, la validación pasa
    if (!existente) {
      console.log('[DEBUG] No existe paciente con DNI:', dniNormalizado, '- Validación OK');
      return;
    }
    
    // Si existe un paciente con ese DNI
    if (idActual) {
      // Estamos actualizando: verificar si el DNI pertenece al mismo paciente
      if (existente.id === idActual) {
        console.log('[DEBUG] DNI pertenece al mismo paciente - Validación OK');
        return; // Es el mismo paciente, permitir
      }
      // El DNI pertenece a otro paciente
      console.log('[DEBUG] DNI duplicado detectado:', dniNormalizado, 'existente.id:', existente.id, 'idActual:', idActual);
      throw new Error(`Ya existe un paciente con ese dni "${dniNormalizado}".`);
    }
    
    // No hay idActual (creación): el DNI ya existe
    console.log('[DEBUG] DNI duplicado en creación:', dniNormalizado, 'existente.id:', existente.id);
    throw new Error(`Ya existe un paciente con ese dni "${dniNormalizado}".`);
}


#convertirFechaNacimientoAEdad(fechaNacimiento) {
    if (!fechaNacimiento || fechaNacimiento === "0000-00-00") return null;

    let fechaProcesada = fechaNacimiento;

    // Si viene en formato "DD/MM/YYYY", lo convertimos a "YYYY-MM-DD"
    if (typeof fechaNacimiento === "string" && fechaNacimiento.includes("/")) {
      const partes = fechaNacimiento.split("/");
      if (partes.length === 3) {
        fechaProcesada = `${partes[2]}-${partes[1]}-${partes[0]}`;
      }
    }

    // Evitar problema de timezone con "YYYY-MM-DD"
    const f = (typeof fechaProcesada === "string" && /^\d{4}-\d{2}-\d{2}$/.test(fechaProcesada))
      ? new Date(fechaProcesada + "T00:00:00")
      : new Date(fechaProcesada);

    if (Number.isNaN(f.getTime())) return null;

    const hoy = new Date();
    let edad = hoy.getFullYear() - f.getFullYear();
    const mes = hoy.getMonth() - f.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < f.getDate())) edad--;
    
    return edad;
  }

  async buscarPorDni(dni) {
  const paciente = await pacienteRepository.buscarPorDni(dni);
  if (!paciente) return null;
  return this.mapPaciente(paciente);
  }


  async buscarPorNombre(nombre) {
    const pacientes = await pacienteRepository.buscarPorNombre(nombre);
    return pacientes.map(p => this.mapPaciente(p));
  }

  async buscarPorApellido(apellido) {
    const pacientes = await pacienteRepository.buscarPorApellido(apellido);
    return pacientes.map(p => this.mapPaciente(p));
  }

  async cambiarEstado(id, estadoTexto) {
    const nombreDb = estadoTexto
      ? estadoTexto.charAt(0).toUpperCase() + estadoTexto.slice(1)
      : null; // "activo" => "Activo"
    if (!nombreDb) throw new Error('Estado requerido');

    const estado = await EstadoPaciente.findOne({ where: { nombre: nombreDb } });
    if (!estado) throw new Error(`Estado '${estadoTexto}' no existe en catálogo`);

    await pacienteRepository.actualizar(id, { estadoPacienteId: estado.id });
    
    // Invalidar cache
    this.#invalidarCache();
    
    const paciente = await this.obtenerPorId(id);
    return this.mapPaciente(paciente);
  }

  async calcularAdherencia(pacienteId) {
    try {
      // Obtener todos los turnos del paciente que ya pasaron
      const ahora = new Date();
      
      const turnos = await Turno.findAll({
        where: {
          pacienteId: pacienteId,
          fechaHora: {
            [Op.lt]: ahora, // Solo turnos que ya pasaron
          },
        },
        include: [
          {
            model: EstadoTurno,
            as: "estado",
          },
        ],
      });

      const totalTurnos = turnos.length;
      
      if (totalTurnos === 0) {
        return {
          totalTurnos: 0,
          turnosAsistidos: 0,
          turnosNoAsistidos: 0,
          turnosPendientes: 0,
          porcentajeAdherencia: 0,
        };
      }

      // Contar turnos por estado
      const turnosAsistidos = turnos.filter(
        (t) => t.estado?.nombre === "REALIZADO"
      ).length;
      
      const turnosNoAsistidos = turnos.filter(
        (t) => t.estado?.nombre === "AUSENTE"
      ).length;
      
      const turnosPendientes = turnos.filter(
        (t) => t.estado?.nombre !== "REALIZADO" && 
              t.estado?.nombre !== "AUSENTE" &&
              t.estado?.nombre !== "CANCELADO"
      ).length;

      // Calcular porcentaje de adherencia
      const turnosMarcados = turnosAsistidos + turnosNoAsistidos;
      const porcentajeAdherencia = turnosMarcados > 0
        ? Math.round((turnosAsistidos / turnosMarcados) * 100)
        : 0;

      return {
        totalTurnos,
        turnosAsistidos,
        turnosNoAsistidos,
        turnosPendientes,
        porcentajeAdherencia,
      };
    } catch (err) {
      console.error("Error al calcular adherencia:", err);
      throw err;
    }
  }

}

export default new PacienteService();
