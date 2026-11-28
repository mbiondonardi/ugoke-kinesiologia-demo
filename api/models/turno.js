import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Turno extends Model {}

Turno.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    pacienteId: { type: DataTypes.INTEGER, allowNull: true, field: "paciente_id" },
    profesionalId: { type: DataTypes.INTEGER, allowNull: false, field: "profesional_id" },
    sucursalId: { type: DataTypes.INTEGER, allowNull: false, field: "sucursal_id" },
    fechaHora: { type: DataTypes.DATE, allowNull: false, field: "fecha_hora" },
    estadoTurnoId: { type: DataTypes.INTEGER, allowNull: false, field: "estado_turno_id" },
    motivo: { type: DataTypes.TEXT, allowNull: true, field: "motivo" },
    googleEventId: { type: DataTypes.TEXT, allowNull: true, field: "google_event_id" },
    duracionMinutos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 60, field: "duracion_minutos" },
  },
  {
    sequelize,
    modelName: "Turno",
    tableName: "turnos",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      { name: "idx_turnos_paciente_fecha", fields: ["paciente_id", "fecha_hora"] },
      { name: "idx_turnos_profesional_fecha", fields: ["profesional_id", "fecha_hora"] },
      { name: "idx_turnos_estado", fields: ["estado_turno_id"] },
      { name: "idx_turnos_sucursal", fields: ["sucursal_id"] },
    ],
  }
);

export default Turno;
