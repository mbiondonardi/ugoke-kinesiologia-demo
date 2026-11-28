import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class EstadoTurno extends Model {}

EstadoTurno.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, unique: true, field: "nombre" },
  },
  {
    sequelize,
    modelName: "EstadoTurno",
    tableName: "estados_turno",
    timestamps: false,
  }
);

export default EstadoTurno;
