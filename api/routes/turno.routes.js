import express from "express";
import turnoService from "../services/turnoService.js";
import { verifyJWT } from "../middlewares/auth.js";

const router = express.Router();
router.use(verifyJWT);

function requireProfessional(req, res, next) {
  if (req.user?.rol !== "profesional") {
    return res.status(403).json({ error: "No autorizado" });
  }
  next();
}

function validarAccesoPaciente(req, pacienteIdParam) {
  if (req.user?.rol !== "paciente") return null;

  const pacienteIdToken = Number(req.user.pacienteId);
  const pacienteIdSolicitado = Number(pacienteIdParam);

  if (!Number.isInteger(pacienteIdToken) || pacienteIdToken <= 0) {
    return "No se pudo identificar el paciente autenticado";
  }

  if (!Number.isInteger(pacienteIdSolicitado) || pacienteIdSolicitado <= 0) {
    return "Paciente inválido";
  }

  if (pacienteIdToken !== pacienteIdSolicitado) {
    return "No autorizado para consultar turnos de otro paciente";
  }

  return null;
}

// Obtener todos los turnos
router.get("/", requireProfessional, async (req, res) => {
  try {
    const turnos = await turnoService.obtenerPorProfesional(req.user.profesionalId);
    res.json(turnos);
  } catch (error) {
    console.error("Error al obtener turnos:", error);
    res.status(500).json({ error: error.message });
  }
});

// Obtener turnos por profesional
router.get("/profesional/:profesionalId", requireProfessional, async (req, res) => {
  try {
    const profesionalId = parseInt(req.params.profesionalId);
    if (profesionalId !== req.user.profesionalId) {
      return res.status(403).json({ error: "No autorizado para consultar turnos de otro profesional" });
    }
    const { fechaInicio, fechaFin } = req.query;
    
    const turnos = await turnoService.obtenerPorProfesional(
      profesionalId,
      fechaInicio,
      fechaFin
    );
    res.json(turnos);
  } catch (error) {
    console.error("Error al obtener turnos del profesional:", error);
    res.status(500).json({ error: error.message });
  }
});

// Obtener turnos por paciente
router.get("/paciente/:pacienteId", async (req, res) => {
  try {
    const { pacienteId } = req.params;
    const { fechaInicio, fechaFin } = req.query;

    const errorAcceso = validarAccesoPaciente(req, pacienteId);
    if (errorAcceso) {
      return res.status(403).json({ error: errorAcceso });
    }
    
    const turnosPaciente = await turnoService.obtenerPorPaciente(
      parseInt(pacienteId),
      fechaInicio,
      fechaFin
    );

    const turnos = req.user?.rol === "profesional"
      ? turnosPaciente.filter((turno) => turno.profesionalId === req.user.profesionalId)
      : turnosPaciente;
    res.json(turnos);
  } catch (error) {
    console.error("Error al obtener turnos del paciente:", error);
    res.status(500).json({ error: error.message });
  }
});

// Obtener turnos libres de un profesional
router.get("/profesional/:profesionalId/libres", requireProfessional, async (req, res) => {
  try {
    const profesionalId = parseInt(req.params.profesionalId);
    if (profesionalId !== req.user.profesionalId) {
      return res.status(403).json({ error: "No autorizado para consultar turnos libres de otro profesional" });
    }
    const { fechaInicio, fechaFin } = req.query;
    
    const turnos = await turnoService.obtenerLibres(
      profesionalId,
      fechaInicio,
      fechaFin
    );
    res.json(turnos);
  } catch (error) {
    console.error("Error al obtener turnos libres:", error);
    res.status(500).json({ error: error.message });
  }
});

// Obtener un turno por ID
router.get("/:id", async (req, res) => {
  try {
    const turno = await turnoService.obtenerPorId(parseInt(req.params.id));
    if (!turno) {
      return res.status(404).json({ error: "Turno no encontrado" });
    }

    const esProfesionalAutorizado =
      req.user?.rol === "profesional" && turno.profesionalId === req.user.profesionalId;
    const esPacienteAutorizado =
      req.user?.rol === "paciente" && turno.pacienteId === req.user.pacienteId;

    if (!esProfesionalAutorizado && !esPacienteAutorizado) {
      return res.status(404).json({ error: "Turno no encontrado" });
    }

    res.json(turno);
  } catch (error) {
    console.error("Error al obtener turno:", error);
    res.status(500).json({ error: error.message });
  }
});

// Crear un nuevo turno
router.post("/", requireProfessional, async (req, res) => {
  try {
    const payload = {
      ...req.body,
      profesionalId: req.user.profesionalId,
    };
    console.log("[DEBUG ROUTE] POST /api/turnos - Body:", payload);
    const turnoCreado = await turnoService.crear(payload);
    res.status(201).json(turnoCreado);
  } catch (error) {
    console.error("[ERROR ROUTE] Error al crear turno:", error);
    res.status(400).json({ error: error.message });
  }
});

// Asignar un paciente a un turno
router.patch("/:id/asignar", requireProfessional, async (req, res) => {
  try {
    const { id } = req.params;
    const turno = await turnoService.obtenerPorId(parseInt(id));
    if (!turno || turno.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: "Turno no encontrado" });
    }

    const { pacienteId, motivo } = req.body;
    
    if (!pacienteId) {
      return res.status(400).json({ error: "El pacienteId es obligatorio" });
    }
    
    const turnoActualizado = await turnoService.asignarPaciente(
      parseInt(id),
      pacienteId,
      motivo
    );
    res.json(turnoActualizado);
  } catch (error) {
    console.error("Error al asignar paciente:", error);
    res.status(400).json({ error: error.message });
  }
});

// Liberar un turno (quitar paciente)
router.patch("/:id/liberar", requireProfessional, async (req, res) => {
  try {
    const { id } = req.params;
    const turno = await turnoService.obtenerPorId(parseInt(id));
    if (!turno || turno.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: "Turno no encontrado" });
    }

    const turnoActualizado = await turnoService.liberarTurno(parseInt(id));
    res.json(turnoActualizado);
  } catch (error) {
    console.error("Error al liberar turno:", error);
    res.status(400).json({ error: error.message });
  }
});

// Confirmar un turno
router.patch("/:id/confirmar", requireProfessional, async (req, res) => {
  try {
    const { id } = req.params;
    const turno = await turnoService.obtenerPorId(parseInt(id));
    if (!turno || turno.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: "Turno no encontrado" });
    }

    const turnoActualizado = await turnoService.confirmarTurno(parseInt(id));
    res.json(turnoActualizado);
  } catch (error) {
    console.error("Error al confirmar turno:", error);
    res.status(400).json({ error: error.message });
  }
});

// Marcar asistencia de un turno
router.patch("/:id/asistencia", requireProfessional, async (req, res) => {
  try {
    const { id } = req.params;
    const turno = await turnoService.obtenerPorId(parseInt(id));
    if (!turno || turno.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: "Turno no encontrado" });
    }

    const { asistio } = req.body;
    
    if (typeof asistio !== 'boolean') {
      return res.status(400).json({ error: "El campo 'asistio' debe ser true o false" });
    }
    
    const turnoActualizado = await turnoService.marcarAsistencia(parseInt(id), asistio);
    res.json(turnoActualizado);
  } catch (error) {
    console.error("Error al marcar asistencia:", error);
    res.status(400).json({ error: error.message });
  }
});

// Actualizar un turno
router.put("/:id", requireProfessional, async (req, res) => {
  try {
    const { id } = req.params;
    const turno = await turnoService.obtenerPorId(parseInt(id));
    if (!turno || turno.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: "Turno no encontrado" });
    }

    console.log("Actualizando turno:", id);
    console.log("Datos recibidos:", req.body);
    const turnoActualizado = await turnoService.actualizar(
      parseInt(id),
      req.body
    );
    res.json(turnoActualizado);
  } catch (error) {
    console.error("Error al actualizar turno:", error);
    res.status(400).json({ error: error.message });
  }
});

// Eliminar un turno
router.delete("/:id", requireProfessional, async (req, res) => {
  try {
    const { id } = req.params;
    const turno = await turnoService.obtenerPorId(parseInt(id));
    if (!turno || turno.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: "Turno no encontrado" });
    }

    await turnoService.eliminar(parseInt(id));
    res.status(204).end();
  } catch (error) {
    console.error("Error al eliminar turno:", error);
    res.status(404).json({ error: error.message });
  }
});

export default router;
