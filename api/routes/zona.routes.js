import express from "express";
import Zona from "../models/zona.js";

const router = express.Router();

// GET /api/zonas
router.get("/", async (_req, res) => {
  try {
    const zonas = await Zona.findAll({ order: [["id", "ASC"]] });
    res.json(zonas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
