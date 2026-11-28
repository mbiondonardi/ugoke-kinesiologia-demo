import express from "express";
import TipoEjercicio from "../models/tipoEjercicio.js";

const router = express.Router();

// GET /api/tipos-ejercicio
router.get("/", async (_req, res) => {
  try {
    const tipos = await TipoEjercicio.findAll({ order: [["id", "ASC"]] });
    res.json(tipos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
