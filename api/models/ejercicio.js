import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Ejercicio extends Model {}

Ejercicio.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, field: "nombre" },
    zonaId: { type: DataTypes.INTEGER, allowNull: false, field: "zona_id" },
    descripcion: { type: DataTypes.TEXT, allowNull: true, field: "descripcion" },
    videoUrl: { type: DataTypes.TEXT, allowNull: true, field: "video_url" },
    imagenUrl: { type: DataTypes.TEXT, allowNull: true, field: "imagen_url" },
    observaciones: { type: DataTypes.TEXT, allowNull: true, field: "observaciones" },
    tipoEjercicioId: { type: DataTypes.INTEGER, allowNull: false, field: "tipo_ejercicio_id" },
  },
  {
    sequelize,
    modelName: "Ejercicio",
    tableName: "ejercicios",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      { name: "idx_ejercicios_tipo", fields: ["tipo_ejercicio_id"] },
      { name: "idx_ejercicios_nombre", fields: ["nombre"] },
    ],
  }
);

export default Ejercicio;
