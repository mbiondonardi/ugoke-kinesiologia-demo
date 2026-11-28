-- =============================================================
-- Ugoke Demo - Esquema SQLite limpio (sin datos reales)
-- =============================================================
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS usuarios (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre              TEXT NOT NULL,
  apellido            TEXT NOT NULL,
  dni                 TEXT NOT NULL,
  email               TEXT NOT NULL,
  contrasena          TEXT NOT NULL,
  telefono            TEXT NOT NULL,
  rol                 TEXT NOT NULL,
  primer_login        INTEGER NOT NULL DEFAULT 1,
  password_changed_at DATETIME,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS estados_paciente (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS estados_turno (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tipos_notificacion (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tipo_ejercicio (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS zona (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS sucursal (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre    TEXT NOT NULL,
  direccion TEXT
);

CREATE TABLE IF NOT EXISTS pacientes (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id                INTEGER NOT NULL UNIQUE,
  fecha_nacimiento          TEXT,
  historial_clinico         TEXT,
  estado_paciente_id        INTEGER NOT NULL,
  ocupacion                 TEXT,
  habitos                   TEXT,
  antecedentes_enfermedades TEXT,
  cirugias                  TEXT,
  sexo                      TEXT CHECK (sexo IN ('M', 'F')),
  peso                      REAL,
  altura                    REAL,
  created_at                DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at                DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (estado_paciente_id) REFERENCES estados_paciente(id)
);

CREATE TABLE IF NOT EXISTS profesionales (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id           INTEGER NOT NULL UNIQUE,
  especialidad         TEXT,
  google_access_token  TEXT,
  google_refresh_token TEXT,
  google_token_expiry  INTEGER,
  google_email         TEXT,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS profesional_sucursal (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profesional_id   INTEGER NOT NULL,
  sucursal_id      INTEGER NOT NULL,
  dias_atencion    TEXT NOT NULL,
  hora_inicio      TEXT NOT NULL,
  hora_fin         TEXT NOT NULL,
  horarios_por_dia TEXT,
  activo           INTEGER NOT NULL DEFAULT 1,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
  FOREIGN KEY (sucursal_id) REFERENCES sucursal(id)
);

CREATE TABLE IF NOT EXISTS ejercicios (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre            TEXT NOT NULL,
  zona_id           INTEGER NOT NULL,
  descripcion       TEXT,
  video_url         TEXT,
  imagen_url        TEXT,
  observaciones     TEXT,
  tipo_ejercicio_id INTEGER NOT NULL,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (zona_id) REFERENCES zona(id),
  FOREIGN KEY (tipo_ejercicio_id) REFERENCES tipo_ejercicio(id)
);

CREATE INDEX IF NOT EXISTS idx_ejercicios_tipo ON ejercicios (tipo_ejercicio_id);
CREATE INDEX IF NOT EXISTS idx_ejercicios_nombre ON ejercicios (nombre);

CREATE TABLE IF NOT EXISTS planes (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id    INTEGER,
  profesional_id INTEGER NOT NULL,
  nombre         TEXT NOT NULL,
  descripcion    TEXT,
  favorito       INTEGER NOT NULL DEFAULT 0,
  dias           INTEGER NOT NULL DEFAULT 1,
  activo         INTEGER NOT NULL DEFAULT 1,
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (profesional_id) REFERENCES profesionales(id)
);

CREATE INDEX IF NOT EXISTS idx_planes_paciente ON planes (paciente_id);
CREATE INDEX IF NOT EXISTS idx_planes_profesional ON planes (profesional_id);
CREATE INDEX IF NOT EXISTS idx_planes_activo ON planes (activo);

CREATE TABLE IF NOT EXISTS planes_ejercicios (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id             INTEGER NOT NULL,
  ejercicio_id        INTEGER NOT NULL,
  orden               INTEGER NOT NULL,
  dia                 INTEGER NOT NULL DEFAULT 1,
  series              INTEGER NOT NULL,
  repeticiones        INTEGER,
  porcentaje_peso     INTEGER,
  tiempo_repeticiones INTEGER,
  observaciones       TEXT,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (plan_id, orden),
  FOREIGN KEY (plan_id) REFERENCES planes(id),
  FOREIGN KEY (ejercicio_id) REFERENCES ejercicios(id)
);

CREATE INDEX IF NOT EXISTS idx_plan_ej_plan ON planes_ejercicios (plan_id);
CREATE INDEX IF NOT EXISTS idx_plan_ej_ejercicio ON planes_ejercicios (ejercicio_id);

CREATE TABLE IF NOT EXISTS turnos (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id      INTEGER,
  profesional_id   INTEGER NOT NULL,
  sucursal_id      INTEGER NOT NULL,
  fecha_hora       DATETIME NOT NULL,
  estado_turno_id  INTEGER NOT NULL,
  motivo           TEXT,
  google_event_id  TEXT,
  duracion_minutos INTEGER NOT NULL DEFAULT 60,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sucursal_id) REFERENCES sucursal(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
  FOREIGN KEY (estado_turno_id) REFERENCES estados_turno(id)
);

CREATE INDEX IF NOT EXISTS idx_turnos_paciente_fecha ON turnos (paciente_id, fecha_hora);
CREATE INDEX IF NOT EXISTS idx_turnos_profesional_fecha ON turnos (profesional_id, fecha_hora);
CREATE INDEX IF NOT EXISTS idx_turnos_estado ON turnos (estado_turno_id);
CREATE INDEX IF NOT EXISTS idx_turnos_sucursal ON turnos (sucursal_id);

CREATE TABLE IF NOT EXISTS sesion (
  id                           INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id                  INTEGER NOT NULL,
  profesional_id               INTEGER NOT NULL,
  turno_id                     INTEGER,
  fecha_consulta               DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  motivo_consulta              TEXT,
  evaluacion_postural          TEXT,
  evaluacion_postural_obs      TEXT,
  evaluacion_funcional_dolor   TEXT,
  evaluacion_funcional_dolor_obs TEXT,
  test_movilidad               TEXT,
  test_movilidad_obs           TEXT,
  tratamientos_realizados      TEXT,
  trabajo_fuerza               TEXT,
  trabajo_fuerza_obs           TEXT,
  terapia_manual               TEXT,
  created_at                   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at                   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
  FOREIGN KEY (turno_id) REFERENCES turnos(id)
);

CREATE INDEX IF NOT EXISTS idx_sesion_paciente ON sesion (paciente_id);
CREATE INDEX IF NOT EXISTS idx_sesion_profesional ON sesion (profesional_id);
CREATE INDEX IF NOT EXISTS idx_sesion_turno ON sesion (turno_id);

CREATE TABLE IF NOT EXISTS notificaciones (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id           INTEGER NOT NULL,
  turno_id             INTEGER NOT NULL,
  tipo_notificacion_id INTEGER NOT NULL,
  mensaje              TEXT NOT NULL,
  leida                INTEGER NOT NULL DEFAULT 0,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (turno_id) REFERENCES turnos(id),
  FOREIGN KEY (tipo_notificacion_id) REFERENCES tipos_notificacion(id)
);

CREATE INDEX IF NOT EXISTS idx_notif_usuario ON notificaciones (usuario_id);
CREATE INDEX IF NOT EXISTS idx_notif_turno ON notificaciones (turno_id);
CREATE INDEX IF NOT EXISTS idx_notif_tipo ON notificaciones (tipo_notificacion_id);

CREATE TABLE IF NOT EXISTS recuperacion_contrasena (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  usuarioId INTEGER NOT NULL,
  codigo    TEXT NOT NULL,
  email     TEXT NOT NULL,
  expiraEn  DATETIME NOT NULL,
  usado     INTEGER NOT NULL DEFAULT 0,
  intentos  INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuarioId) REFERENCES usuarios(id)
);

-- Catálogos base (sin datos personales)
INSERT OR IGNORE INTO estados_paciente (nombre) VALUES ('Activo'), ('Suspendido'), ('Inactivo');
INSERT OR IGNORE INTO estados_turno (nombre) VALUES ('PROGRAMADO'), ('REALIZADO'), ('CANCELADO'), ('AUSENTE'), ('Confirmado');
INSERT OR IGNORE INTO tipos_notificacion (nombre) VALUES ('PROXIMO_TURNO'), ('REPROGRAMACION'), ('CANCELACION');
INSERT OR IGNORE INTO tipo_ejercicio (nombre) VALUES ('Fuerza'), ('Movilidad');
INSERT OR IGNORE INTO zona (nombre) VALUES ('Cervical'), ('Hombro'), ('Codo'), ('Mano'), ('Dorsal'), ('Lumbar'), ('Cadera'), ('Rodilla'), ('Tobillo'), ('Pie');
