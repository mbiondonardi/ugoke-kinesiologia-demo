// models/associations.js
import Usuario from "./usuario.js";
import EstadoPaciente from "./estadoPaciente.js";
import EstadoTurno from "./estadoTurno.js";
import TipoNotificacion from "./tipoNotificacion.js";
import Paciente from "./paciente.js";
import Profesional from "./profesional.js";
import Ejercicio from "./ejercicio.js";
import Plan from "./plan.js";
import PlanEjercicio from "./planEjercicio.js";
import Turno from "./turno.js";
import Notificacion from "./notificacion.js";
import RecuperacionContrasena from "./recuperacionContrasena.js";

// Catálogos adicionales según tu esquema
import Zona from "./zona.js";
import TipoEjercicio from "./tipoEjercicio.js";
import Sucursal from "./sucursal.js";
import ProfesionalSucursal from "./profesionalSucursal.js";

// (Opcional) Sesión, si la usás en tu esquema
import Sesion from "./sesion.js";

function setupAssociations() {
  // =========================
  // Usuario ↔ Paciente/Profesional (1:1)
  // =========================
  Paciente.belongsTo(Usuario, { foreignKey: { name: "usuarioId", field: "usuario_id" }, as: "usuario" });
  Usuario.hasOne(Paciente,   { foreignKey: { name: "usuarioId", field: "usuario_id" }, as: "paciente" });

  Profesional.belongsTo(Usuario, { foreignKey: { name: "usuarioId", field: "usuario_id" }, as: "usuario" });
  Usuario.hasOne(Profesional,    { foreignKey: { name: "usuarioId", field: "usuario_id" }, as: "profesional" });

  // =========================
  // Usuario ↔ RecuperacionContrasena (1:N)
  // =========================
  RecuperacionContrasena.belongsTo(Usuario, { foreignKey: { name: "usuarioId", field: "usuarioId" }, as: "usuarioRecuperacion" });
  Usuario.hasMany(RecuperacionContrasena, { foreignKey: { name: "usuarioId", field: "usuarioId" }, as: "recuperaciones" });

  // =========================
  // Paciente ↔ EstadoPaciente (N:1)
  // =========================
  Paciente.belongsTo(EstadoPaciente, { foreignKey: { name: "estadoPacienteId", field: "estado_paciente_id" }, as: "estado" });
  EstadoPaciente.hasMany(Paciente,   { foreignKey: { name: "estadoPacienteId", field: "estado_paciente_id" }, as: "pacientes" });

  // =========================
  // Ejercicio ↔ Zona / TipoEjercicio (N:1)
  // =========================
  Ejercicio.belongsTo(Zona,         { foreignKey: { name: "zonaId", field: "zona_id" }, as: "zona" });
  Zona.hasMany(Ejercicio,           { foreignKey: { name: "zonaId", field: "zona_id" }, as: "ejercicios" });

  Ejercicio.belongsTo(TipoEjercicio, { foreignKey: { name: "tipoEjercicioId", field: "tipo_ejercicio_id" }, as: "tipo" });
  TipoEjercicio.hasMany(Ejercicio,   { foreignKey: { name: "tipoEjercicioId", field: "tipo_ejercicio_id" }, as: "ejercicios" });

  // =========================
  // Turnos (N:1 hacia Paciente/Profesional/Estado/Sucursal)
  // =========================
  Turno.belongsTo(Paciente,     { foreignKey: { name: "pacienteId", field: "paciente_id" }, as: "paciente" });
  Paciente.hasMany(Turno,       { foreignKey: { name: "pacienteId", field: "paciente_id" }, as: "turnos" });

  Turno.belongsTo(Profesional,  { foreignKey: { name: "profesionalId", field: "profesional_id" }, as: "profesional" });
  Profesional.hasMany(Turno,    { foreignKey: { name: "profesionalId", field: "profesional_id" }, as: "turnos" });

  Turno.belongsTo(EstadoTurno,  { foreignKey: { name: "estadoTurnoId", field: "estado_turno_id" }, as: "estado" });
  EstadoTurno.hasMany(Turno,    { foreignKey: { name: "estadoTurnoId", field: "estado_turno_id" }, as: "turnos" });

  Turno.belongsTo(Sucursal,     { foreignKey: { name: "sucursalId", field: "sucursal_id" }, as: "sucursal" });
  Sucursal.hasMany(Turno,       { foreignKey: { name: "sucursalId", field: "sucursal_id" }, as: "turnos" });

  // =========================
  // Profesional ↔ Sucursal (N:M) a través de ProfesionalSucursal
  // =========================
  ProfesionalSucursal.belongsTo(Profesional, { foreignKey: { name: "profesionalId", field: "profesional_id" }, as: "profesional" });
  Profesional.hasMany(ProfesionalSucursal, { foreignKey: { name: "profesionalId", field: "profesional_id" }, as: "profesionalSucursales" });

  ProfesionalSucursal.belongsTo(Sucursal, { foreignKey: { name: "sucursalId", field: "sucursal_id" }, as: "sucursal" });
  Sucursal.hasMany(ProfesionalSucursal, { foreignKey: { name: "sucursalId", field: "sucursal_id" }, as: "profesionalSucursales" });

  Profesional.belongsToMany(Sucursal, {
    through: ProfesionalSucursal,
    foreignKey: { name: "profesionalId", field: "profesional_id" },
    otherKey: { name: "sucursalId", field: "sucursal_id" },
    as: "sucursales",
  });
  
  Sucursal.belongsToMany(Profesional, {
    through: ProfesionalSucursal,
    foreignKey: { name: "sucursalId", field: "sucursal_id" },
    otherKey: { name: "profesionalId", field: "profesional_id" },
    as: "profesionales",
  });

  // =========================
  // Notificaciones
  // =========================
  Notificacion.belongsTo(Usuario,         { foreignKey: { name: "usuarioId", field: "usuario_id" }, as: "usuario" });
  Usuario.hasMany(Notificacion,           { foreignKey: { name: "usuarioId", field: "usuario_id" }, as: "notificaciones" });

  Notificacion.belongsTo(Turno,           { foreignKey: { name: "turnoId", field: "turno_id" }, as: "turno" });
  Turno.hasMany(Notificacion,             { foreignKey: { name: "turnoId", field: "turno_id" }, as: "notificaciones" });

  Notificacion.belongsTo(TipoNotificacion,{ foreignKey: { name: "tipoNotificacionId", field: "tipo_notificacion_id" }, as: "tipo" });
  TipoNotificacion.hasMany(Notificacion,  { foreignKey: { name: "tipoNotificacionId", field: "tipo_notificacion_id" }, as: "notificaciones" });

  // =========================
  // Planes
  // =========================
  Plan.belongsTo(Paciente,    { foreignKey: { name: "pacienteId", field: "paciente_id" }, as: "paciente" });
  Paciente.hasMany(Plan,      { foreignKey: { name: "pacienteId", field: "paciente_id" }, as: "planes" });

  Plan.belongsTo(Profesional, { foreignKey: { name: "profesionalId", field: "profesional_id" }, as: "profesional" });
  Profesional.hasMany(Plan,   { foreignKey: { name: "profesionalId", field: "profesional_id" }, as: "planes" });

  // =========================
  // Plan ↔ Ejercicio (N:M) a través de PlanEjercicio
  // =========================
  PlanEjercicio.belongsTo(Plan,     { foreignKey: { name: "planId", field: "plan_id" }, as: "plan" });
  Plan.hasMany(PlanEjercicio,       { foreignKey: { name: "planId", field: "plan_id" }, as: "items" });

  PlanEjercicio.belongsTo(Ejercicio, { foreignKey: { name: "ejercicioId", field: "ejercicio_id" }, as: "ejercicio" });
  Ejercicio.hasMany(PlanEjercicio,   { foreignKey: { name: "ejercicioId", field: "ejercicio_id" }, as: "items" });

  Plan.belongsToMany(Ejercicio, {
    through: PlanEjercicio,
    foreignKey: { name: "planId", field: "plan_id" },
    otherKey:   { name: "ejercicioId", field: "ejercicio_id" },
    as: "ejercicios",
  });
  Ejercicio.belongsToMany(Plan, {
    through: PlanEjercicio,
    foreignKey: { name: "ejercicioId", field: "ejercicio_id" },
    otherKey:   { name: "planId", field: "plan_id" },
    as: "planes",
  });

  // =========================
  // Sesión (si la usás)
  // =========================
  if (Sesion) {
    Sesion.belongsTo(Paciente,    { foreignKey: { name: "pacienteId", field: "paciente_id" }, as: "paciente" });
    Paciente.hasMany(Sesion,      { foreignKey: { name: "pacienteId", field: "paciente_id" }, as: "sesiones" });

    Sesion.belongsTo(Profesional, { foreignKey: { name: "profesionalId", field: "profesional_id" }, as: "profesional" });
    Profesional.hasMany(Sesion,   { foreignKey: { name: "profesionalId", field: "profesional_id" }, as: "sesiones" });

    Sesion.belongsTo(Turno,       { foreignKey: { name: "turnoId", field: "turno_id" }, as: "turno" });
    Turno.hasMany(Sesion,         { foreignKey: { name: "turnoId", field: "turno_id" }, as: "sesiones" });
  }
}

export {
  Usuario,
  EstadoPaciente,
  EstadoTurno,
  TipoNotificacion,
  Paciente,
  Profesional,
  Ejercicio,
  Plan,
  PlanEjercicio,
  Turno,
  Notificacion,
  RecuperacionContrasena,
  Zona,
  TipoEjercicio,
  Sucursal,
  ProfesionalSucursal,
  Sesion,
  setupAssociations,
};
