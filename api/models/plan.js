import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Plan extends Model {}

Plan.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    pacienteId: { type: DataTypes.INTEGER, allowNull: true, field: "paciente_id" },
    profesionalId: { type: DataTypes.INTEGER, allowNull: false, field: "profesional_id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, field: "nombre" },
    descripcion: { type: DataTypes.TEXT, allowNull: true, field: "descripcion" },
    favorito: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: "favorito" },
    dias: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: "dias" },
    activo: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: "activo" }, // 1/0
    fechaCreacion: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: "fecha_creacion" },
  },
  {
    sequelize,
    modelName: "Plan",
    tableName: "planes",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      { name: "idx_planes_paciente", fields: ["paciente_id"] },
      { name: "idx_planes_profesional", fields: ["profesional_id"] },
      { name: "idx_planes_activo", fields: ["activo"] },
    ],
  }
);

export default Plan;
