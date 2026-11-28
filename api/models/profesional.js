import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Profesional extends Model {}

Profesional.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    usuarioId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: "usuario_id" },
    especialidad: { type: DataTypes.TEXT, allowNull: true, field: "especialidad" },
    googleAccessToken: { type: DataTypes.TEXT, allowNull: true, field: "google_access_token" },
    googleRefreshToken: { type: DataTypes.TEXT, allowNull: true, field: "google_refresh_token" },
    googleTokenExpiry: { type: DataTypes.BIGINT, allowNull: true, field: "google_token_expiry" },
    googleEmail: { type: DataTypes.TEXT, allowNull: true, field: "google_email" },
  },
  {
    sequelize,
    modelName: "Profesional",
    tableName: "profesionales",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default Profesional;
