import { DataTypes, Model } from 'sequelize';
import sequelize from '../db.js';

class RecuperacionContrasena extends Model {}

RecuperacionContrasena.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: 'id'
    },
    usuarioId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'usuarioId'
    },
    codigo: {
      type: DataTypes.STRING(6),
      allowNull: false,
      field: 'codigo'
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'email'
    },
    expiraEn: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'expiraEn'
    },
    usado: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'usado'
    },
    intentos: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'intentos'
    }
  },
  {
    sequelize,
    modelName: 'RecuperacionContrasena',
    tableName: 'recuperacion_contrasena',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  }
);

export default RecuperacionContrasena;
