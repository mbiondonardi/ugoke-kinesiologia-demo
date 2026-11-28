import express from "express";
import sucursalService from "../services/sucursalService.js";
import { verifyJWT } from "../middlewares/auth.js";

const router = express.Router();

/**
 * GET /api/sucursales
 * Obtiene todas las sucursales disponibles en el sistema
 */
router.get("/", async (_req, res) => {
  try {
    const sucursales = await sucursalService.obtenerTodasLasSucursales();
    res.json(sucursales);
  } catch (error) {
    console.error("Error al obtener sucursales:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/sucursales
 * Crea una nueva sucursal en el sistema
 * 
 * Body: {
 *   nombre: string,
 *   direccion: string
 * }
 */
router.post("/", verifyJWT, async (req, res) => {
  try {
    const nuevaSucursal = await sucursalService.crearSucursal(req.body);
    res.status(201).json(nuevaSucursal);
  } catch (error) {
    console.error("Error al crear sucursal:", error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * PUT /api/sucursales/sistema/:id
 * Actualiza una sucursal del sistema
 * 
 * Body: {
 *   nombre?: string,
 *   direccion?: string
 * }
 */
router.put("/sistema/:id", verifyJWT, async (req, res) => {
  try {
    const sucursalActualizada = await sucursalService.actualizarSucursal(
      parseInt(req.params.id),
      req.body
    );
    res.json(sucursalActualizada);
  } catch (error) {
    console.error("Error al actualizar sucursal:", error);
    const status = error.message === "Sucursal no encontrada" ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
});

/**
 * GET /api/sucursales/profesional/:profesionalId
 * Obtiene todas las sucursales de un profesional específico
 */
router.get("/profesional/:profesionalId", verifyJWT, async (req, res) => {
  try {
    const { profesionalId } = req.params;
    const sucursales = await sucursalService.obtenerSucursalesPorProfesional(
      parseInt(profesionalId)
    );
    res.json(sucursales);
  } catch (error) {
    console.error("Error al obtener sucursales del profesional:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/sucursales/:id
 * Obtiene una sucursal específica por ID
 */
router.get("/:id", verifyJWT, async (req, res) => {
  try {
    const sucursal = await sucursalService.obtenerSucursalPorId(
      parseInt(req.params.id)
    );
    res.json(sucursal);
  } catch (error) {
    console.error("Error al obtener sucursal:", error);
    const status = error.message === "Sucursal no encontrada" ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
});

/**
 * POST /api/sucursales/profesional
 * Crea una nueva asignación de sucursal para un profesional
 * 
 * Body: {
 *   profesionalId: number,
 *   sucursalId: number,
 *   diasAtencion: number[], // [1,2,3,4,5] Lunes a Viernes
 *   horaInicio: string, // "08:00"
 *   horaFin: string // "20:00"
 * }
 */
router.post("/profesional", verifyJWT, async (req, res) => {
  try {
    const nuevaSucursal = await sucursalService.crearSucursalProfesional(req.body);
    res.status(201).json(nuevaSucursal);
  } catch (error) {
    console.error("Error al crear sucursal del profesional:", error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * PUT /api/sucursales/:id
 * Actualiza una sucursal de un profesional
 * 
 * Body: {
 *   diasAtencion?: number[],
 *   horaInicio?: string,
 *   horaFin?: string,
 *   activo?: number
 * }
 */
router.put("/:id", verifyJWT, async (req, res) => {
  try {
    const sucursalActualizada = await sucursalService.actualizarSucursalProfesional(
      parseInt(req.params.id),
      req.body
    );
    res.json(sucursalActualizada);
  } catch (error) {
    console.error("Error al actualizar sucursal:", error);
    const status = error.message === "Sucursal no encontrada" ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
});

/**
 * DELETE /api/sucursales/:id
 * Desactiva una sucursal de un profesional
 */
router.delete("/:id", verifyJWT, async (req, res) => {
  try {
    const resultado = await sucursalService.eliminarSucursalProfesional(
      parseInt(req.params.id)
    );
    res.json(resultado);
  } catch (error) {
    console.error("Error al eliminar sucursal:", error);
    const status = error.message === "Sucursal no encontrada" ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
});

export default router;
