import { Router } from "express";
import planificacionService from "../services/planificacionService.js";
import pdfService from "../services/pdfService.js";
import { verifyJWT } from "../middlewares/auth.js";

const router = Router();
router.use(verifyJWT);

function requireProfessional(req, res, next) {
  if (req.user?.rol !== "profesional") {
    return res.status(403).json({ message: "No autorizado" });
  }
  next();
}

function obtenerFiltroProfesional(req) {
  return req.user?.rol === "profesional" ? req.user.profesionalId : null;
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
    return "No autorizado";
  }

  return null;
}

// Listar todas las planificaciones
router.get("/", async (req, res) => {
  try {
    const planes = await planificacionService.obtenerTodasLasPlanificaciones(
      obtenerFiltroProfesional(req)
    );
    res.json(planes);
  } catch (err) {
    console.error("Error al obtener planificaciones:", err);
    res.status(400).json({ error: err.message, stack: err.stack });
  }
});

// Crear planificación
router.post("/", requireProfessional, async (req, res) => {
  try {
    const plan = await planificacionService.crearPlanificacion(req.body, req.user.profesionalId);
    res.status(201).json(plan);
  } catch (err) {
    console.error("Error al crear plan:", err);
    res.status(400).json({ error: err.message, details: err });
  }
});

// Consultar todas las planificaciones de un paciente
router.get("/paciente/:pacienteId", async (req, res) => {
  try {
    const errorAcceso = validarAccesoPaciente(req, req.params.pacienteId);
    if (errorAcceso) {
      return res.status(403).json({ error: errorAcceso });
    }

    const planes = await planificacionService.obtenerPlanificacionesPorPaciente(
      req.params.pacienteId,
      obtenerFiltroProfesional(req)
    );
    res.json(planes);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Consultar el plan actual de un paciente
router.get("/paciente/:pacienteId/actual", async (req, res) => {
  try {
    const errorAcceso = validarAccesoPaciente(req, req.params.pacienteId);
    if (errorAcceso) {
      return res.status(403).json({ error: errorAcceso });
    }

    const planActual = await planificacionService.obtenerPlanActualPorPaciente(
      req.params.pacienteId,
      obtenerFiltroProfesional(req)
    );
    res.json(planActual);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Consultar el historial de planes de un paciente
router.get("/paciente/:pacienteId/historial", async (req, res) => {
  try {
    const errorAcceso = validarAccesoPaciente(req, req.params.pacienteId);
    if (errorAcceso) {
      return res.status(403).json({ error: errorAcceso });
    }

    const historial =
      await planificacionService.obtenerHistorialPlanesPorPaciente(
        req.params.pacienteId,
        obtenerFiltroProfesional(req)
      );
    res.json(historial);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Consultar plan actual y historial de un paciente (estructura completa)
router.get("/paciente/:pacienteId/completo", async (req, res) => {
  try {
    const errorAcceso = validarAccesoPaciente(req, req.params.pacienteId);
    if (errorAcceso) {
      return res.status(403).json({ error: errorAcceso });
    }

    const planesCompletos = await planificacionService.obtenerPlanesConEstado(
      req.params.pacienteId,
      obtenerFiltroProfesional(req)
    );
    res.json(planesCompletos);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Consultar una planificación por id
router.get("/:id", async (req, res) => {
  try {
    const plan = await planificacionService.obtenerPlanificacionPorId(
      req.params.id,
      obtenerFiltroProfesional(req)
    );
    if (!plan) {
      return res.status(404).json({ error: "Plan no encontrado" });
    }

    if (req.user?.rol === "paciente" && Number(plan.pacienteId) !== Number(req.user.pacienteId)) {
      return res.status(403).json({ error: "No autorizado" });
    }

    res.json(plan);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Actualizar una planificación existente
router.put("/:id", requireProfessional, async (req, res) => {
  try {
    const planExistente = await planificacionService.obtenerPlanificacionPorId(req.params.id, req.user.profesionalId);
    if (!planExistente) {
      return res.status(404).json({ error: "Plan no encontrado" });
    }

    const planActualizado = await planificacionService.actualizarPlanificacion(
      req.params.id,
      req.body,
      req.user.profesionalId
    );
    res.json(planActualizado);
  } catch (err) {
    console.error("Error al actualizar plan:", err);
    res.status(400).json({ error: err.message, details: err });
  }
});

// Actualizar solo el estado favorito de una planificación
router.patch("/:id/favorito", requireProfessional, async (req, res) => {
  try {
    const planExistente = await planificacionService.obtenerPlanificacionPorId(req.params.id, req.user.profesionalId);
    if (!planExistente) {
      return res.status(404).json({ error: "Plan no encontrado" });
    }

    const { favorito } = req.body;
    if (typeof favorito !== 'boolean') {
      return res.status(400).json({ error: "El campo favorito debe ser un booleano" });
    }
    const planActualizado = await planificacionService.actualizarFavorito(
      req.params.id,
      favorito
    );
    res.json(planActualizado);
  } catch (err) {
    console.error("Error al actualizar favorito:", err);
    res.status(400).json({ error: err.message, details: err });
  }
});

// Activar una planificación (desactiva las demás del mismo paciente)
router.patch("/:id/activar", requireProfessional, async (req, res) => {
  try {
    const planExistente = await planificacionService.obtenerPlanificacionPorId(req.params.id, req.user.profesionalId);
    if (!planExistente) {
      return res.status(404).json({ error: "Plan no encontrado" });
    }

    const planActualizado = await planificacionService.activarPlan(req.params.id);
    res.json(planActualizado);
  } catch (err) {
    console.error("Error al activar plan:", err);
    res.status(400).json({ error: err.message, details: err });
  }
});

// Generar PDF del plan
// Datos para generar el PDF en el frontend
router.get("/:id/pdf", async (req, res) => {
  try {
    const plan = await planificacionService.obtenerPlanificacionPorId(
      req.params.id,
      obtenerFiltroProfesional(req)
    );

    if (!plan) {
      return res.status(404).json({ error: "Plan no encontrado" });
    }

    if (req.user?.rol === "paciente" && Number(plan.pacienteId) !== Number(req.user.pacienteId)) {
      return res.status(403).json({ error: "No autorizado" });
    }

    const datosEstructurados = pdfService.obtenerDatosPlanPdf(plan);

    res.setHeader("Cache-Control", "no-store");
    return res.json(datosEstructurados);
  } catch (err) {
    console.error("Error al obtener datos del PDF:", err);
    return res.status(500).json({
      error: "Error al obtener datos del PDF",
      details: err.message,
    });
  }
});

export default router;
