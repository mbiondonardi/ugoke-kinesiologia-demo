import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class TipoNotificacion extends Model {}

TipoNotificacion.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, unique: true, field: "nombre" },
  },
  {
    sequelize,
    modelName: "TipoNotificacion",
    tableName: "tipos_notificacion",
    timestamps: false,
  }
);

export default TipoNotificacion;
