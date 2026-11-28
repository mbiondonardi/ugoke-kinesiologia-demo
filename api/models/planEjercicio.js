import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class PlanEjercicio extends Model {}

PlanEjercicio.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    planId: { type: DataTypes.INTEGER, allowNull: false, field: "plan_id" },
    ejercicioId: { type: DataTypes.INTEGER, allowNull: false, field: "ejercicio_id" },
    orden: { type: DataTypes.INTEGER, allowNull: false, field: "orden" },
    dia: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: "dia" },
    series: { type: DataTypes.INTEGER, allowNull: false, field: "series" },
    repeticiones: { type: DataTypes.INTEGER, allowNull: true, field: "repeticiones" },
    porcentajePeso: { type: DataTypes.INTEGER, allowNull: true, field: "porcentaje_peso" },
    tiempoRepeticiones: { type: DataTypes.INTEGER, allowNull: true, field: "tiempo_repeticiones" },
    observaciones: { type: DataTypes.TEXT, allowNull: true, field: "observaciones" },
  },
  {
    sequelize,
    modelName: "PlanEjercicio",
    tableName: "planes_ejercicios",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      { unique: true, fields: ["plan_id", "orden"] },
      { name: "idx_plan_ej_plan", fields: ["plan_id"] },
      { name: "idx_plan_ej_ejercicio", fields: ["ejercicio_id"] },
    ],
  }
);

export default PlanEjercicio;
