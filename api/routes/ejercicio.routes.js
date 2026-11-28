import express from 'express';
import ejercicioService from '../services/ejercicioService.js';

const router = express.Router();

// Helper para formatear errores de Sequelize con más detalle
const formatSequelizeError = (err) => {
  if (!err) return 'Error desconocido';
  const name = err.name || '';
  
  // Manejar errores de unicidad de Sequelize
  if (name.includes('UniqueConstraintError')) {
    const field = Object.keys(err.fields || {})[0];
    if (field === 'nombre') return 'Ya existe un ejercicio con ese nombre.';
    return 'Ya existe un ejercicio con esos datos.';
  }
  
  // Manejar errores de validación de Sequelize
  if (name.includes('ValidationError')) {
    const msgs = (err.errors || []).map(e => e.message || `${e.path} inválido`);
    return msgs.join(' ');
  }
  
  // Devolver el mensaje del error directamente si existe (para errores de servicios)
  return err.message || 'Error al procesar la solicitud';
};

// CRUD

router.get('/', async (req, res) => {
    try {
        const {pagina, limite} = req.query;
        const ejercicios = await ejercicioService.obtenerTodos({pagina, limite});
        res.json(ejercicios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        console.log('[DEBUG ROUTE] POST /api/ejercicios - Body recibido:', JSON.stringify(req.body, null, 2));
        const ejercicioCreado = await ejercicioService.crear(req.body);
        res.status(201).json(ejercicioCreado);
    } catch (error) {
        console.error('[ERROR ROUTE] Error al crear ejercicio:', error.message);
        console.error('[ERROR ROUTE] Nombre del error:', error.name);
        if (error.errors) {
            console.error('[ERROR ROUTE] Detalles de errores de validación:', JSON.stringify(error.errors, null, 2));
        }
        res.status(400).json({ error: formatSequelizeError(error) });
    }
});

    router.put("/:id", async (req, res) => {
  try {
    console.log('[DEBUG ROUTE] PUT /api/ejercicios/:id - ID:', req.params.id, 'Body recibido:', JSON.stringify(req.body, null, 2));
    const ejercicioActualizado = await ejercicioService.actualizar(parseInt(req.params.id), req.body);
    res.json(ejercicioActualizado);
  } catch (err) {
    console.error('[ERROR ROUTE] Error al actualizar ejercicio:', err.message);
    console.error('[ERROR ROUTE] Nombre del error:', err.name);
    if (err.errors) {
      console.error('[ERROR ROUTE] Detalles de errores de validación:', JSON.stringify(err.errors, null, 2));
    }
    res.status(400).json({ error: formatSequelizeError(err) });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await ejercicioService.eliminar(parseInt(req.params.id));
    res.status(204).end();
  } catch (err) {
    console.error('[ERROR ROUTE] Error al eliminar ejercicio:', err.message);
    res.status(404).json({ error: formatSequelizeError(err) });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const ejercicio = await ejercicioService.obtenerPorId(parseInt(req.params.id));
    if (!ejercicio) return res.status(404).json({ error: "Ejercicio no encontrado." });
    res.json(ejercicio);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



export default router;