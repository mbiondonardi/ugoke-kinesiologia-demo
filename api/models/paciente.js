import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";
import { encrypt, decrypt } from "../utils/crypto.js";

class Paciente extends Model {}

Paciente.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    usuarioId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: "usuario_id" },
    fechaNacimiento: { 
      type: DataTypes.TEXT, // Cambiado a TEXT para cifrar
      allowNull: true, 
      field: "fecha_nacimiento",
      get() {
        const raw = this.getDataValue("fechaNacimiento");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("fechaNacimiento", encrypt(String(value)));
        }
      }
    },
    historialClinico: { 
      type: DataTypes.TEXT, 
      allowNull: true, 
      field: "historial_clinico",
      get() {
        const raw = this.getDataValue("historialClinico");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("historialClinico", encrypt(value));
        }
      }
    },
    estadoPacienteId: { type: DataTypes.INTEGER, allowNull: false, field: "estado_paciente_id" },
    ocupacion: { 
      type: DataTypes.TEXT, 
      allowNull: true, 
      field: "ocupacion",
      get() {
        const raw = this.getDataValue("ocupacion");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("ocupacion", encrypt(value));
        }
      }
    },
    habitos: { 
      type: DataTypes.TEXT, 
      allowNull: true, 
      field: "habitos",
      get() {
        const raw = this.getDataValue("habitos");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("habitos", encrypt(value));
        }
      }
    },
    antecedentesEnfermedades: { 
      type: DataTypes.TEXT, 
      allowNull: true, 
      field: "antecedentes_enfermedades",
      get() {
        const raw = this.getDataValue("antecedentesEnfermedades");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("antecedentesEnfermedades", encrypt(value));
        }
      }
    },
    cirugias: { 
      type: DataTypes.TEXT, 
      allowNull: true, 
      field: "cirugias",
      get() {
        const raw = this.getDataValue("cirugias");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("cirugias", encrypt(value));
        }
      }
    },
    sexo: { type: DataTypes.STRING, allowNull: true, field: "sexo" },
    peso: { type: DataTypes.REAL, allowNull: true, field: "peso" },
    altura: { type: DataTypes.REAL, allowNull: true, field: "altura" },
  },
  {
    sequelize,
    modelName: "Paciente",
    tableName: "pacientes",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default Paciente;
