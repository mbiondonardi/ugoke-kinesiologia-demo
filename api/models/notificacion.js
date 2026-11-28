import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Notificacion extends Model {}

Notificacion.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    usuarioId: { type: DataTypes.INTEGER, allowNull: false, field: "usuario_id" },
    turnoId: { type: DataTypes.INTEGER, allowNull: false, field: "turno_id" },
    tipoNotificacionId: { type: DataTypes.INTEGER, allowNull: false, field: "tipo_notificacion_id" },
    mensaje: { type: DataTypes.TEXT, allowNull: false, field: "mensaje" },
    leida: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "leida" }, // 1/0
  },
  {
    sequelize,
    modelName: "Notificacion",
    tableName: "notificaciones",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      { name: "idx_notif_usuario", fields: ["usuario_id"] },
      { name: "idx_notif_turno", fields: ["turno_id"] },
      { name: "idx_notif_tipo", fields: ["tipo_notificacion_id"] },
    ],
  }
);

export default Notificacion;
