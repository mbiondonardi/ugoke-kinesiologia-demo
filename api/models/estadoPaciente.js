import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class EstadoPaciente extends Model {}

EstadoPaciente.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, unique: true, field: "nombre" },
  },
  {
    sequelize,
    modelName: "EstadoPaciente",
    tableName: "estados_paciente",
    timestamps: false,
  }
);

export default EstadoPaciente;
