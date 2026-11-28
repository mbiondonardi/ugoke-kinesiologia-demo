import express from 'express';
import pacienteService from '../services/pacienteService.js';
import { verifyJWT, requireRole } from '../middlewares/auth.js';

const router = express.Router();
router.use(verifyJWT, requireRole('profesional'));

router.get('/', async (req, res) => {
    try {
        const {pagina, limite} = req.query;
        const pacientes = await pacienteService.obtenerTodos({pagina, limite});
        res.json(pacientes);
    } catch (error) {
        console.error('Error al obtener pacientes:', error);
        console.error('Stack:', error.stack);
        res.status(500).json({ error: error.message });
    }
});


// Helper para formatear errores de Sequelize con más detalle
const formatSequelizeError = (err) => {
  if (!err) return 'Error desconocido';
  const name = err.name || '';
  if (name.includes('UniqueConstraintError')) {
    const field = Object.keys(err.fields || {})[0];
    if (field === 'email') return 'El email ingresado ya corresponde a un paciente registrado.';
    if (field === 'dni') return 'Ya existe un usuario con ese DNI.';
    return 'Ya existe un registro con esos datos.';
  }
  if (name.includes('ValidationError')) {
    const msgs = (err.errors || []).map(e => e.message || `${e.path} inválido`);
    return msgs.join(' '); // concatenar mensajes
  }
  // Devolver el mensaje del error directamente si existe (para errores de servicios)
  return err.message || 'Error al procesar la solicitud';
};

router.post('/', async (req, res) => {
  try {
    console.log('[DEBUG ROUTE] POST /api/pacientes - Body recibido:', JSON.stringify(req.body, null, 2));
    const pacienteCreado = await pacienteService.crear(req.body);
    res.status(201).json(pacienteCreado);
  } catch (error) {
    console.error('[ERROR ROUTE] Error al crear paciente:', error.message);
    console.error('[ERROR ROUTE] Nombre del error:', error.name);
    console.error('[ERROR ROUTE] Stack:', error.stack);
    if (error.errors) {
      console.error('[ERROR ROUTE] Detalles de errores de validación:', JSON.stringify(error.errors, null, 2));
    }
    res.status(400).json({ error: formatSequelizeError(error) });
  }
});

// Ruta para modificar paciente
router.put('/:id', async (req, res) => {
  try {
    console.log('Actualizando paciente:', req.params.id);
    console.log('Datos recibidos:', JSON.stringify(req.body, null, 2));
    const actualizado = await pacienteService.actualizar(parseInt(req.params.id), req.body);
    res.json(actualizado);
  } catch (error) {
    console.error('Error al actualizar paciente:', error);
    res.status(400).json({ error: formatSequelizeError(error) });
  }
});

// Cambiar estado del paciente
router.patch('/:id/estado', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { estado } = req.body || {};
    if (!estado || !["activo", "inactivo", "suspendido"].includes(String(estado).toLowerCase())) {
      return res.status(400).json({ error: 'Estado inválido. Valores permitidos: activo, inactivo, suspendido.' });
    }
    const actualizado = await pacienteService.cambiarEstado(id, String(estado).toLowerCase());
    res.json(actualizado);
  } catch (error) {
    res.status(400).json({ error: formatSequelizeError(error) });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pacienteService.eliminar(parseInt(req.params.id));
    res.status(204).end();
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}); 

// Ruta para obtener un paciente por ID
router.get('/:id', async (req, res) => {
  try {
    const paciente = await pacienteService.obtenerPorId(parseInt(req.params.id));
    if (!paciente) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }
    res.json(paciente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener adherencia del paciente
router.get('/:id/adherencia', async (req, res) => {
  try {
    const adherencia = await pacienteService.calcularAdherencia(parseInt(req.params.id));
    res.json(adherencia);
  } catch (error) {
    console.error('Error al calcular adherencia:', error);
    res.status(500).json({ error: error.message });
  }
});

// Ruta para obtener un paciente con sus planes (actual e historial)
router.get('/:id/completo', async (req, res) => {
  try {
    const pacienteCompleto = await pacienteService.obtenerPorIdConPlanes(parseInt(req.params.id));
    if (!pacienteCompleto) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }
    res.json(pacienteCompleto);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar paciente por DNI
router.get('/buscar/dni', async (req, res) => {
  try {
    const { dni } = req.query;
    if (!dni) return res.status(400).json({ error: 'Falta el parámetro dni' });
    const paciente = await pacienteService.buscarPorDni(dni);
    if (!paciente) return res.status(404).json({ error: 'Paciente no encontrado' });
    res.json(paciente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar pacientes por nombre
router.get('/buscar/nombre', async (req, res) => {
  try {
    const { nombre } = req.query;
    if (!nombre) return res.status(400).json({ error: 'Falta el parámetro nombre' });
    const pacientes = await pacienteService.buscarPorNombre(nombre);
    if (!pacientes || pacientes.length === 0) return res.status(404).json({ error: 'No se encontraron pacientes' });
    res.json(pacientes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar pacientes por apellido
router.get('/buscar/apellido', async (req, res) => {
  try {
    const { apellido } = req.query;
    if (!apellido) return res.status(400).json({ error: 'Falta el parámetro apellido' });
    const pacientes = await pacienteService.buscarPorApellido(apellido);
    if (!pacientes || pacientes.length === 0) return res.status(404).json({ error: 'No se encontraron pacientes' });
    res.json(pacientes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router