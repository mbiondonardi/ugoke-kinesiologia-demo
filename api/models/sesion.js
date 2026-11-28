import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class Sesion extends Model {}

Sesion.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    pacienteId: { type: DataTypes.INTEGER, allowNull: false, field: "paciente_id" },
    profesionalId: { type: DataTypes.INTEGER, allowNull: false, field: "profesional_id" },
    turnoId: { type: DataTypes.INTEGER, allowNull: true, field: "turno_id" },
    fechaConsulta: { type: DataTypes.DATE, allowNull: false, field: "fecha_consulta" },
    motivoConsulta: { type: DataTypes.TEXT, allowNull: true, field: "motivo_consulta" },
    evaluacionPostural: { type: DataTypes.TEXT, allowNull: true, field: "evaluacion_postural" }, // Cambiado de BOOLEAN a TEXT para JSON
    evaluacionPosturalObs: { type: DataTypes.TEXT, allowNull: true, field: "evaluacion_postural_obs" },
    evaluacionFuncionalDolor: { type: DataTypes.TEXT, allowNull: true, field: "evaluacion_funcional_dolor" },
    evaluacionFuncionalDolorObs: { type: DataTypes.TEXT, allowNull: true, field: "evaluacion_funcional_dolor_obs" },
    testMovilidad: { type: DataTypes.TEXT, allowNull: true, field: "test_movilidad" }, // Cambiado de BOOLEAN a TEXT para JSON
    testMovilidadObs: { type: DataTypes.TEXT, allowNull: true, field: "test_movilidad_obs" },
    tratamientosRealizados: { type: DataTypes.TEXT, allowNull: true, field: "tratamientos_realizados" },
    trabajoFuerza: { type: DataTypes.TEXT, allowNull: true, field: "trabajo_fuerza" }, // Cambiado de BOOLEAN a TEXT para JSON
    trabajoFuerzaObs: { type: DataTypes.TEXT, allowNull: true, field: "trabajo_fuerza_obs" },
    terapiaManual: { type: DataTypes.TEXT, allowNull: true, field: "terapia_manual" },
  },
  {
    sequelize,
    modelName: "Sesion",
    tableName: "sesion",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      { name: "idx_sesion_paciente", fields: ["paciente_id"] },
      { name: "idx_sesion_profesional", fields: ["profesional_id"] },
      { name: "idx_sesion_turno", fields: ["turno_id"] },
    ],
  }
);

export default Sesion;
