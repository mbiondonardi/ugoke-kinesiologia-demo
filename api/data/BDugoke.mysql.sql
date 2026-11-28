SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- =========================
-- Tablas base y catalogos
-- =========================
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  apellido VARCHAR(150) NOT NULL,
  dni TEXT NOT NULL,
  email TEXT NOT NULL,
  contrasena TEXT NOT NULL,
  telefono TEXT NOT NULL,
  rol VARCHAR(50) NOT NULL,
  primer_login TINYINT(1) NOT NULL DEFAULT 1,
  password_changed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS estados_paciente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS estados_turno (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tipos_notificacion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tipo_ejercicio (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS zona (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sucursal (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  direccion TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pacientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL UNIQUE,
  fecha_nacimiento TEXT NULL,
  historial_clinico TEXT NULL,
  estado_paciente_id INT NOT NULL,
  ocupacion TEXT NULL,
  habitos TEXT NULL,
  antecedentes_enfermedades TEXT NULL,
  cirugias TEXT NULL,
  sexo VARCHAR(1) NULL,
  peso DECIMAL(10,2) NULL,
  altura DECIMAL(10,2) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pacientes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_pacientes_estado FOREIGN KEY (estado_paciente_id) REFERENCES estados_paciente(id),
  CONSTRAINT chk_pacientes_sexo CHECK (sexo IN ('M', 'F'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS profesionales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL UNIQUE,
  especialidad TEXT NULL,
  google_access_token TEXT NULL,
  google_refresh_token TEXT NULL,
  google_token_expiry BIGINT NULL,
  google_email TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profesionales_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS profesional_sucursal (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profesional_id INT NOT NULL,
  sucursal_id INT NOT NULL,
  dias_atencion TEXT NOT NULL,
  hora_inicio TEXT NOT NULL,
  hora_fin TEXT NOT NULL,
  horarios_por_dia TEXT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_prof_suc_profesional FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
  CONSTRAINT fk_prof_suc_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursal(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- Ejercicios y planes
-- =========================
CREATE TABLE IF NOT EXISTS ejercicios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(200) NOT NULL,
  zona_id INT NOT NULL,
  descripcion TEXT NULL,
  video_url TEXT NULL,
  imagen_url TEXT NULL,
  observaciones TEXT NULL,
  tipo_ejercicio_id INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ejercicios_zona FOREIGN KEY (zona_id) REFERENCES zona(id),
  CONSTRAINT fk_ejercicios_tipo FOREIGN KEY (tipo_ejercicio_id) REFERENCES tipo_ejercicio(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_ejercicios_tipo ON ejercicios (tipo_ejercicio_id);
CREATE INDEX idx_ejercicios_nombre ON ejercicios (nombre);

CREATE TABLE IF NOT EXISTS planes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id INT NULL,
  profesional_id INT NOT NULL,
  nombre VARCHAR(200) NOT NULL,
  descripcion TEXT NULL,
  favorito TINYINT(1) NOT NULL DEFAULT 0,
  dias INT NOT NULL DEFAULT 1,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_planes_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  CONSTRAINT fk_planes_profesional FOREIGN KEY (profesional_id) REFERENCES profesionales(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_planes_paciente ON planes (paciente_id);
CREATE INDEX idx_planes_profesional ON planes (profesional_id);
CREATE INDEX idx_planes_activo ON planes (activo);

CREATE TABLE IF NOT EXISTS planes_ejercicios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plan_id INT NOT NULL,
  ejercicio_id INT NOT NULL,
  orden INT NOT NULL,
  dia INT NOT NULL DEFAULT 1,
  series INT NOT NULL,
  repeticiones INT NULL,
  porcentaje_peso INT NULL,
  tiempo_repeticiones INT NULL,
  observaciones TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_plan_orden (plan_id, orden),
  CONSTRAINT fk_planes_ej_plan FOREIGN KEY (plan_id) REFERENCES planes(id),
  CONSTRAINT fk_planes_ej_ejercicio FOREIGN KEY (ejercicio_id) REFERENCES ejercicios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_plan_ej_plan ON planes_ejercicios (plan_id);
CREATE INDEX idx_plan_ej_ejercicio ON planes_ejercicios (ejercicio_id);

-- =========================
-- Turnos y sesiones
-- =========================
CREATE TABLE IF NOT EXISTS turnos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id INT NULL,
  profesional_id INT NOT NULL,
  sucursal_id INT NOT NULL,
  fecha_hora DATETIME NOT NULL,
  estado_turno_id INT NOT NULL,
  motivo TEXT NULL,
  google_event_id TEXT NULL,
  duracion_minutos INT NOT NULL DEFAULT 60,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_turnos_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursal(id),
  CONSTRAINT fk_turnos_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  CONSTRAINT fk_turnos_profesional FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
  CONSTRAINT fk_turnos_estado FOREIGN KEY (estado_turno_id) REFERENCES estados_turno(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_turnos_paciente_fecha ON turnos (paciente_id, fecha_hora);
CREATE INDEX idx_turnos_profesional_fecha ON turnos (profesional_id, fecha_hora);
CREATE INDEX idx_turnos_estado ON turnos (estado_turno_id);
CREATE INDEX idx_turnos_sucursal ON turnos (sucursal_id);

CREATE TABLE IF NOT EXISTS sesion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id INT NOT NULL,
  profesional_id INT NOT NULL,
  turno_id INT NULL,
  fecha_consulta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  motivo_consulta TEXT NULL,
  evaluacion_postural TINYINT(1) NULL,
  evaluacion_postural_obs TEXT NULL,
  evaluacion_funcional_dolor TEXT NULL,
  evaluacion_funcional_dolor_obs TEXT NULL,
  test_movilidad TINYINT(1) NULL,
  test_movilidad_obs TEXT NULL,
  tratamientos_realizados TEXT NULL,
  trabajo_fuerza TINYINT(1) NULL,
  trabajo_fuerza_obs TEXT NULL,
  terapia_manual TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sesion_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  CONSTRAINT fk_sesion_profesional FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
  CONSTRAINT fk_sesion_turno FOREIGN KEY (turno_id) REFERENCES turnos(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_sesion_paciente ON sesion (paciente_id);
CREATE INDEX idx_sesion_profesional ON sesion (profesional_id);
CREATE INDEX idx_sesion_turno ON sesion (turno_id);

CREATE TABLE IF NOT EXISTS notificaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  turno_id INT NOT NULL,
  tipo_notificacion_id INT NOT NULL,
  mensaje TEXT NOT NULL,
  leida TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_notif_turno FOREIGN KEY (turno_id) REFERENCES turnos(id),
  CONSTRAINT fk_notif_tipo FOREIGN KEY (tipo_notificacion_id) REFERENCES tipos_notificacion(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_notif_usuario ON notificaciones (usuario_id);
CREATE INDEX idx_notif_turno ON notificaciones (turno_id);
CREATE INDEX idx_notif_tipo ON notificaciones (tipo_notificacion_id);

CREATE TABLE IF NOT EXISTS recuperacion_contrasena (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuarioId INT NOT NULL,
  codigo TEXT NOT NULL,
  email TEXT NOT NULL,
  expiraEn DATETIME NOT NULL,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  intentos INT NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_recuperacion_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- Catálogos base (sin datos reales de usuarios)
-- =========================
INSERT IGNORE INTO estados_paciente (nombre) VALUES ('Activo'), ('Suspendido'), ('Inactivo');

INSERT IGNORE INTO estados_turno (nombre)
VALUES ('PROGRAMADO'), ('REALIZADO'), ('CANCELADO'), ('AUSENTE'), ('Confirmado');

INSERT IGNORE INTO tipos_notificacion (nombre)
VALUES ('PROXIMO_TURNO'), ('REPROGRAMACION'), ('CANCELACION');

INSERT IGNORE INTO tipo_ejercicio (nombre)
VALUES ('Fuerza'), ('Movilidad');

INSERT IGNORE INTO zona (nombre)
VALUES ('Cervical'), ('Hombro'), ('Codo'), ('Mano'), ('Dorsal'), ('Lumbar'), ('Cadera'), ('Rodilla'), ('Tobillo'), ('Pie');

-- Para cargar usuarios y datos ficticios de demostración, ejecutar:
-- npm run seed

