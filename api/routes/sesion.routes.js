import { Router } from 'express';
import sesionService from '../services/sesionService.js';
import { verifyJWT, requireRole } from '../middlewares/auth.js';

const router = Router();
router.use(verifyJWT, requireRole('profesional'));

/**
 * GET /api/sesiones/paciente/:pacienteId
 * Obtener todas las sesiones de un paciente
 */
router.get('/paciente/:pacienteId', async (req, res) => {
  try {
    const { pacienteId } = req.params;
    const sesiones = await sesionService.getSesionesByPaciente(parseInt(pacienteId));
    const sesionesPropias = sesiones.filter((sesion) => sesion.profesionalId === req.user.profesionalId);
    res.json(sesionesPropias);
  } catch (error) {
    console.error('Error al obtener sesiones del paciente:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/sesiones/profesional/:profesionalId
 * Obtener todas las sesiones de un profesional
 */
router.get('/profesional/:profesionalId', async (req, res) => {
  try {
    const profesionalId = parseInt(req.params.profesionalId);
    if (profesionalId !== req.user.profesionalId) {
      return res.status(403).json({ error: 'No autorizado para consultar sesiones de otro profesional' });
    }

    const sesiones = await sesionService.getSesionesByProfesional(profesionalId);
    res.json(sesiones);
  } catch (error) {
    console.error('Error al obtener sesiones del profesional:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/sesiones/:id
 * Obtener una sesión por ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sesion = await sesionService.getSesionById(parseInt(id));
    if (sesion.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: 'Sesión no encontrada' });
    }
    res.json(sesion);
  } catch (error) {
    console.error('Error al obtener sesión:', error);
    if (error.message === 'Sesión no encontrada') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/sesiones
 * Crear una nueva sesión
 */
router.post('/', async (req, res) => {
  try {
    const sesionData = req.body;

    if (!req.user.profesionalId) {
      return res.status(400).json({ error: 'El usuario no está registrado como profesional' });
    }

    if (!sesionData.pacienteId) {
      return res.status(400).json({ error: 'El pacienteId es obligatorio' });
    }

    const nuevaSesion = await sesionService.createSesion(sesionData, req.user.profesionalId);
    res.status(201).json(nuevaSesion);
  } catch (error) {
    console.error('Error al crear sesión:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/sesiones/:id
 * Actualizar una sesión
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sesionData = req.body;

    const sesionExistente = await sesionService.getSesionById(parseInt(id));
    if (sesionExistente.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: 'Sesión no encontrada' });
    }
    
    const sesionActualizada = await sesionService.updateSesion(parseInt(id), sesionData);
    res.json(sesionActualizada);
  } catch (error) {
    console.error('Error al actualizar sesión:', error);
    if (error.message === 'Sesión no encontrada') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/sesiones/:id
 * Eliminar una sesión
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const sesionExistente = await sesionService.getSesionById(parseInt(id));
    if (sesionExistente.profesionalId !== req.user.profesionalId) {
      return res.status(404).json({ error: 'Sesión no encontrada' });
    }

    await sesionService.deleteSesion(parseInt(id));
    res.status(204).send();
  } catch (error) {
    console.error('Error al eliminar sesión:', error);
    if (error.message === 'Sesión no encontrada') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

export default router;
