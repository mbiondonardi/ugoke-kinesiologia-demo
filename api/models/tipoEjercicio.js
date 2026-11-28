import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class TipoEjercicio extends Model {}

TipoEjercicio.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, unique: true, field: "nombre" },
  },
  {
    sequelize,
    modelName: "TipoEjercicio",
    tableName: "tipo_ejercicio",
    timestamps: false,
  }
);

export default TipoEjercicio;
