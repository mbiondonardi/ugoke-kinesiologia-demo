import { DataTypes, Model } from "sequelize";
import sequelize from "../db.js";

class ProfesionalSucursal extends Model {}

ProfesionalSucursal.init(
  {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true, 
      field: "id" 
    },
    profesionalId: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      field: "profesional_id",
      references: {
        model: 'profesionales',
        key: 'id'
      }
    },
    sucursalId: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      field: "sucursal_id",
      references: {
        model: 'sucursal',
        key: 'id'
      }
    },
    diasAtencion: { 
      type: DataTypes.TEXT, 
      allowNull: false, 
      field: "dias_atencion",
      // Se guarda como JSON string: "[1,2,3,4,5]"
      // 0=Domingo, 1=Lunes, 2=Martes, 3=Miércoles, 4=Jueves, 5=Viernes, 6=Sábado
      get() {
        const value = this.getDataValue('diasAtencion');
        return value ? JSON.parse(value) : [];
      },
      set(value) {
        this.setDataValue('diasAtencion', JSON.stringify(value));
      }
    },
    horaInicio: { 
      type: DataTypes.TEXT, 
      allowNull: false, 
      field: "hora_inicio" 
      // Formato: "HH:MM" (ej: "08:00", "14:30")
    },
    horaFin: { 
      type: DataTypes.TEXT, 
      allowNull: false, 
      field: "hora_fin" 
      // Formato: "HH:MM" (ej: "20:00", "18:00")
    },
    horariosPorDia: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'horarios_por_dia',
      // Formato JSON: {"1": {"inicio": "08:00", "fin": "12:00"}, "2": {"inicio": "14:00", "fin": "20:00"}}
      // Si es null, se usa horaInicio y horaFin para todos los días
      get() {
        const rawValue = this.getDataValue('horariosPorDia');
        return rawValue ? JSON.parse(rawValue) : null;
      },
      set(value) {
        this.setDataValue('horariosPorDia', value ? JSON.stringify(value) : null);
      },
    },
    activo: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      defaultValue: 1,
      field: "activo"
      // 1 = activo, 0 = inactivo
    }
  },
  {
    sequelize,
    modelName: "ProfesionalSucursal",
    tableName: "profesional_sucursal",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default ProfesionalSucursal;
