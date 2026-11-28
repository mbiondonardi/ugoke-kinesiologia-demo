import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";
import { encrypt, decrypt, isEncrypted } from "../utils/crypto.js";

class Usuario extends Model {}

Usuario.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "id" },
    nombre: { type: DataTypes.TEXT, allowNull: false, field: "nombre" },
    apellido: { type: DataTypes.TEXT, allowNull: false, field: "apellido" },
    dni: { 
      type: DataTypes.TEXT, // Cambiado a TEXT para almacenar cifrado
      allowNull: false, 
      field: "dni",
      get() {
        const raw = this.getDataValue("dni");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("dni", encrypt(String(value)));
        }
      }
    },
    email: { 
      type: DataTypes.TEXT, 
      allowNull: false, 
      field: "email",
      get() {
        const raw = this.getDataValue("email");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("email", encrypt(value));
        }
      }
    },
    contrasena: { type: DataTypes.TEXT, allowNull: false, field: "contrasena" },
    telefono: { 
      type: DataTypes.TEXT, 
      allowNull: false, 
      field: "telefono",
      get() {
        const raw = this.getDataValue("telefono");
        return raw ? decrypt(raw) : raw;
      },
      set(value) {
        if (value) {
          this.setDataValue("telefono", encrypt(value));
        }
      }
    },
    rol: { type: DataTypes.TEXT, allowNull: false, field: "rol" }, // 'paciente' | 'profesional'
    primerLogin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: "primer_login" },
    passwordChangedAt: { type: DataTypes.DATE, allowNull: true, field: "password_changed_at" },
  },
  {
    sequelize,
    modelName: "Usuario",
    tableName: "usuarios",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default Usuario;
