import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Sucursal extends Model {}

Sucursal.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, field: "nombre" },
    direccion: { type: DataTypes.TEXT, allowNull: true, field: "direccion" },
  },
  {
    sequelize,
    modelName: "Sucursal",
    tableName: "sucursal",
    timestamps: false,
  }
);

export default Sucursal;
