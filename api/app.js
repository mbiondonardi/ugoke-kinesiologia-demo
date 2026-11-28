import "dotenv/config";
import sequelize, { initDb } from "./db.js";
import { setupAssociations, EstadoPaciente, Usuario } from "./models/index.js";
import { generarTurnosAutomaticamente } from "./services/turnoAutomaticoService.js";
import { seedDemoData } from "./scripts/seed-demo.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

import authRouter from "./routes/auth.routes.js";
import logoutRouter from "./routes/logout.routes.js";
import EjercicioRoutes from "./routes/ejercicio.routes.js";
import PacienteRoutes from "./routes/paciente.routes.js";
import ZonaRoutes from "./routes/zona.routes.js";
import TipoEjercicioRoutes from "./routes/tipoEjercicio.routes.js";
import PlanificacionesRoutes from "./routes/planificaciones.routes.js";
import SesionRoutes from "./routes/sesion.routes.js";
import RecuperarContrasenaRoutes from "./routes/recuperar-contrasena.routes.js";
import TurnoRoutes from "./routes/turno.routes.js";
import SucursalRoutes from "./routes/sucursal.routes.js";
import GoogleCalendarRoutes from "./routes/google-calendar.routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

const frontendBuildCandidates = [
  path.join(__dirname, "public"),
  path.join(__dirname, "../frontend/dist"),
];
const frontendBuildPath =
  frontendBuildCandidates.find((candidate) => fs.existsSync(path.join(candidate, "index.html"))) ||
  frontendBuildCandidates[0];

const capacitacionBuildCandidates = [
  path.join(__dirname, "public", "capacitacion"),
  path.join(__dirname, "../capacitacion/dist"),
];
const capacitacionBuildPath =
  capacitacionBuildCandidates.find((candidate) => fs.existsSync(path.join(candidate, "index.html"))) ||
  capacitacionBuildCandidates[0];

// Almacenamiento local para analítica del Plan de Capacitación
const analyticsFilePath = path.join(__dirname, "data", "capacitacion-evaluaciones.json");

function readCapacitacionAnalytics() {
  try {
    if (!fs.existsSync(analyticsFilePath)) return { sessions: [] };
    const parsed = JSON.parse(fs.readFileSync(analyticsFilePath, "utf-8"));
    return Array.isArray(parsed?.sessions) ? parsed : { sessions: [] };
  } catch {
    return { sessions: [] };
  }
}

function writeCapacitacionAnalytics(store) {
  try {
    fs.mkdirSync(path.dirname(analyticsFilePath), { recursive: true });
    fs.writeFileSync(analyticsFilePath, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Ignorar si el sistema de archivos es solo lectura
  }
}

// CORS: permitir origen de desarrollo (Vite) y credenciales
const allowedOrigins = new Set([
  ORIGIN,
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
  credentials: true,
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API analítica del Plan de Capacitación Web (integrado bajo /capacitacion)
app.get("/capacitacion/api/analytics", (_req, res) => {
  res.json(readCapacitacionAnalytics());
});

app.post("/capacitacion/api/analytics", (req, res) => {
  const incoming = req.body?.session;
  const store = readCapacitacionAnalytics();
  if (incoming && typeof incoming.sessionId === "string") {
    const idx = store.sessions.findIndex((s) => s.sessionId === incoming.sessionId);
    if (idx >= 0) store.sessions[idx] = incoming;
    else store.sessions.push(incoming);
    writeCapacitacionAnalytics(store);
  }
  res.json({ ok: true });
});

app.delete("/capacitacion/api/analytics", (_req, res) => {
  writeCapacitacionAnalytics({ sessions: [] });
  res.json({ ok: true, sessions: [] });
});

// Servir Plan de Capacitación Web estático bajo /capacitacion/
app.use("/capacitacion", (req, res, next) => {
  if (req.originalUrl === "/capacitacion") {
    return res.redirect(301, "/capacitacion/");
  }
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  next();
}, express.static(capacitacionBuildPath));

// Servir frontend principal de Ugoke
app.use(express.static(frontendBuildPath));

// API principal de Ugoke
app.use("/api/auth", authRouter);
app.use("/api/auth", logoutRouter);
app.use("/api/ejercicios", EjercicioRoutes);
app.use("/api/pacientes", PacienteRoutes);
app.use("/api/zonas", ZonaRoutes);
app.use("/api/tipos-ejercicio", TipoEjercicioRoutes);
app.use("/api/planificaciones", PlanificacionesRoutes);
app.use("/api/sesiones", SesionRoutes);
app.use("/api/recuperar-contrasena", RecuperarContrasenaRoutes);
app.use("/api/turnos", TurnoRoutes);
app.use("/api/sucursales", SucursalRoutes);
app.use("/api/google-calendar", GoogleCalendarRoutes);

// Health checks (antes del fallback SPA)
app.get("/health", (_req, res) =>
  res.json({
    ok: true,
    demoMode: process.env.DEMO_MODE !== "false",
    capacitacionAvailable: fs.existsSync(path.join(capacitacionBuildPath, "index.html")),
  })
);
app.get("/api/health", (_req, res) =>
  res.json({
    ok: true,
    demoMode: process.env.DEMO_MODE !== "false",
    capacitacionAvailable: fs.existsSync(path.join(capacitacionBuildPath, "index.html")),
  })
);

// Servir SPA - redirigir todas las rutas desconocidas al index.html
app.get(/.*/, (req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API route not found" });
  }

  if (req.path.startsWith("/capacitacion/")) {
    const capIndex = path.join(capacitacionBuildPath, "index.html");
    if (fs.existsSync(capIndex)) {
      return res.sendFile(capIndex);
    }
    return res.status(503).json({
      error: "Capacitación build not found",
      hint: "Ejecutá `npm run build` en la raíz del proyecto",
    });
  }

  const indexPath = path.join(frontendBuildPath, "index.html");
  if (!fs.existsSync(indexPath)) {
    return res.status(503).json({
      error: "Frontend build not found",
      hint: "Ejecutá `npm run build` en la raíz del proyecto antes de iniciar el servidor",
    });
  }

  return res.sendFile(indexPath);
});

(async function start() {
  try {
    await sequelize.authenticate();
    await initDb();
    setupAssociations();

    // Asegurar catálogo de EstadoPaciente (Activo, Suspendido, Inactivo)
    try {
      const estados = ["Activo", "Suspendido", "Inactivo"];
      for (const nombre of estados) {
        await EstadoPaciente.findOrCreate({ where: { nombre }, defaults: { nombre } });
      }
      console.log("✅ Catálogo EstadoPaciente verificado (Activo/Suspendido/Inactivo)");
    } catch (seedErr) {
      console.warn("⚠️ No se pudo verificar/sembrar EstadoPaciente:", seedErr?.message || seedErr);
    }

    // Auto-sembrar datos ficticios en modo demo si la base está vacía
    const autoSeed = process.env.AUTO_SEED_DEMO !== "false";
    if (autoSeed) {
      try {
        const userCount = await Usuario.count();
        if (userCount === 0) {
          console.log("🌱 Base de datos vacía detectada. Ejecutando seed de demostración automático...");
          await seedDemoData({ reset: false, silentIfNotEmpty: true });
        }
      } catch (autoSeedErr) {
        console.warn("⚠️ No se pudo ejecutar el auto-seed:", autoSeedErr?.message || autoSeedErr);
      }
    }

    // Generar turnos libres automáticamente
    try {
      await generarTurnosAutomaticamente();
    } catch (turnosErr) {
      console.warn("⚠️ No se pudieron generar turnos automáticos:", turnosErr?.message || turnosErr);
    }

    app.listen(PORT, () => {
      console.log(`\n🚀 Ugoke Demo iniciado en http://localhost:${PORT}`);
      console.log(`🎓 Plan de Capacitación Web en http://localhost:${PORT}/capacitacion/`);
      console.log(`ℹ️  Modo Demo activo (datos 100% ficticios, SQLite local)\n`);
    });
  } catch (err) {
    console.error("Error al iniciar el servidor:", err);
    process.exit(1);
  }
})();
