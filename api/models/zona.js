import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Zona extends Model {}

Zona.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, unique: true, field: "nombre" },
  },
  {
    sequelize,
    modelName: "Zona",
    tableName: "zona",
    timestamps: false,
  }
);

export default Zona;
