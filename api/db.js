// src/db.js
import fs from "fs";
import path from "node:path";
import { Sequelize } from "sequelize";
import "dotenv/config";

const dbDialect = (process.env.DB_DIALECT || "sqlite").toLowerCase();
const isMySql = dbDialect === "mysql";
const isSqlite = dbDialect === "sqlite";

if (!isMySql && !isSqlite) {
  throw new Error(
    `DB_DIALECT invalido: '${dbDialect}'. Valores permitidos: mysql | sqlite`
  );
}

const storage = process.env.SQLITE_STORAGE || path.resolve("./data/dbUgoke.sqlite");
const sqlInitFile =
  process.env.SQL_INIT_FILE ||
  path.resolve(isMySql ? "./data/BDugoke.mysql.sql" : "./data/BDugoke.sql");
const mysqlHost = process.env.DB_HOST || "localhost";
const mysqlPort = Number(process.env.DB_PORT || 3306);
const mysqlDatabase = process.env.DB_NAME || "ugoke";
const mysqlUser = process.env.DB_USER || "root";
const mysqlPassword = process.env.DB_PASSWORD || "";
const isProduction = process.env.NODE_ENV === "production";
// Seguridad anti-perdida de datos:
// En producción requiere habilitación explícita; en desarrollo/demo permite
// inicializar SQLite automáticamente salvo que se desactive explícitamente.
const allowBootstrapOnMissing = isProduction
  ? process.env.ALLOW_DB_BOOTSTRAP_ON_MISSING === "true"
  : process.env.ALLOW_DB_BOOTSTRAP_ON_MISSING !== "false";
const allowRelativeSqlitePathInProd =
  process.env.ALLOW_RELATIVE_SQLITE_STORAGE_IN_PROD === "true";
const backupOnStartup =
  process.env.DB_BACKUP_ON_STARTUP === "true" ||
  (isProduction && process.env.DB_BACKUP_ON_STARTUP !== "false");
const backupDir =
  process.env.DB_BACKUP_DIR || path.resolve(path.dirname(storage), "backups");

const logging =
  process.env.DB_LOGGING === "true"
    ? (...args) => console.log("[Sequelize]", ...args)
    : false;

const sequelize = isMySql
  ? new Sequelize(mysqlDatabase, mysqlUser, mysqlPassword, {
      host: mysqlHost,
      port: mysqlPort,
      dialect: "mysql",
      logging,
      define: {
        charset: "utf8mb4",
        collate: "utf8mb4_unicode_ci",
      },
    })
  : new Sequelize({
      dialect: "sqlite",
      storage,
      logging,
    });

function buildBackupBaseName() {
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const dbName = path.basename(storage, path.extname(storage));
  return `${dbName}_${ts}`;
}

function isRelativePath(p) {
  return !path.isAbsolute(p);
}

function copyIfExists(src, dest) {
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
}

function createDbBackup(reason = "startup") {
  if (!isSqlite) {
    return null;
  }

  if (!fs.existsSync(storage)) {
    return null;
  }

  fs.mkdirSync(backupDir, { recursive: true });

  const baseName = buildBackupBaseName();
  const backupMain = path.join(backupDir, `${baseName}_${reason}.sqlite`);

  copyIfExists(storage, backupMain);
  copyIfExists(`${storage}-wal`, `${backupMain}-wal`);
  copyIfExists(`${storage}-shm`, `${backupMain}-shm`);

  return backupMain;
}

function splitSqlStatements(sqlText) {
  const withoutBlockComments = sqlText.replace(/\/\*[\s\S]*?\*\//g, "");
  const normalized = withoutBlockComments
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

  return normalized
    .split(";")
    .map((stmt) => stmt.trim())
    .filter(Boolean);
}

async function executeSqlFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Archivo SQL no encontrado: ${filePath}`);
  }

  const sql = fs.readFileSync(filePath, "utf-8");
  const statements = splitSqlStatements(sql);

  for (const stmt of statements) {
    await sequelize.query(stmt);
  }
}

async function sqliteTableExists(tableName) {
  const [rows] = await sequelize.query(
    `SELECT name FROM sqlite_master WHERE type='table' AND name='${tableName}'`
  );

  return Array.isArray(rows) && rows.length > 0;
}

async function mySqlTableExists(tableName) {
  const [rows] = await sequelize.query(
    `SELECT 1
     FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = ?
     LIMIT 1`,
    { replacements: [tableName] }
  );

  return Array.isArray(rows) && rows.length > 0;
}

async function tableExists(tableName) {
  return isMySql
    ? mySqlTableExists(tableName)
    : sqliteTableExists(tableName);
}

async function sqliteColumnExists(tableName, columnName) {
  const [columns] = await sequelize.query(`PRAGMA table_info('${tableName}')`);
  return Array.isArray(columns)
    ? columns.some((col) => col.name === columnName)
    : false;
}

async function mySqlColumnExists(tableName, columnName) {
  const [rows] = await sequelize.query(
    `SELECT 1
     FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?
     LIMIT 1`,
    { replacements: [tableName, columnName] }
  );

  return Array.isArray(rows) && rows.length > 0;
}

async function columnExists(tableName, columnName) {
  return isMySql
    ? mySqlColumnExists(tableName, columnName)
    : sqliteColumnExists(tableName, columnName);
}

async function ensureTableExists(tableName, createSql) {
  const exists = await tableExists(tableName);

  if (!exists) {
    await sequelize.query(createSql);
    console.log(`✅ Tabla '${tableName}' creada automáticamente`);
  }
}

async function ensureColumnExists(tableName, columnName, alterSql) {
  const exists = await columnExists(tableName, columnName);

  if (!exists) {
    await sequelize.query(alterSql);
    console.log(`✅ Columna '${columnName}' agregada en '${tableName}'`);
  }
}

async function ensureSchemaCompatibility() {
  // fecha_nacimiento se cifra en el modelo Paciente. Debe ser texto; cuando
  // queda como DATE MySQL convierte el contenido cifrado en "0000-00-00".
  if (isMySql) {
    const [columns] = await sequelize.query(
      `SELECT DATA_TYPE
       FROM information_schema.columns
       WHERE table_schema = DATABASE()
         AND table_name = 'pacientes'
         AND column_name = 'fecha_nacimiento'
       LIMIT 1`
    );

    if (columns[0] && !['text', 'mediumtext', 'longtext'].includes(columns[0].DATA_TYPE.toLowerCase())) {
      await sequelize.query('ALTER TABLE pacientes MODIFY COLUMN fecha_nacimiento TEXT NULL');
      console.log("✅ Columna 'pacientes.fecha_nacimiento' migrada a TEXT para cifrado");
    }
  }

  // Las bases creadas antes de las mejoras de planes no tienen necesariamente
  // estas columnas. Sin esta migración, editar un plan existente falla con
  // "Unknown column" aunque la creación de otros recursos funcione.
  await ensureColumnExists("planes", "favorito", isMySql
    ? "ALTER TABLE planes ADD COLUMN favorito TINYINT(1) NOT NULL DEFAULT 0"
    : "ALTER TABLE planes ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0");
  await ensureColumnExists("planes", "dias", isMySql
    ? "ALTER TABLE planes ADD COLUMN dias INT NOT NULL DEFAULT 1"
    : "ALTER TABLE planes ADD COLUMN dias INTEGER NOT NULL DEFAULT 1");
  await ensureColumnExists("planes_ejercicios", "dia", isMySql
    ? "ALTER TABLE planes_ejercicios ADD COLUMN dia INT NOT NULL DEFAULT 1"
    : "ALTER TABLE planes_ejercicios ADD COLUMN dia INTEGER NOT NULL DEFAULT 1");
  await ensureColumnExists("planes_ejercicios", "porcentaje_peso", isMySql
    ? "ALTER TABLE planes_ejercicios ADD COLUMN porcentaje_peso INT NULL"
    : "ALTER TABLE planes_ejercicios ADD COLUMN porcentaje_peso INTEGER");
  await ensureColumnExists("planes_ejercicios", "tiempo_repeticiones", isMySql
    ? "ALTER TABLE planes_ejercicios ADD COLUMN tiempo_repeticiones INT NULL"
    : "ALTER TABLE planes_ejercicios ADD COLUMN tiempo_repeticiones INTEGER");

  await ensureColumnExists("sucursal", "direccion", isMySql
    ? "ALTER TABLE sucursal ADD COLUMN direccion TEXT NULL"
    : "ALTER TABLE sucursal ADD COLUMN direccion TEXT");

  await ensureColumnExists("profesionales", "google_access_token", isMySql
    ? "ALTER TABLE profesionales ADD COLUMN google_access_token TEXT NULL"
    : "ALTER TABLE profesionales ADD COLUMN google_access_token TEXT");
  await ensureColumnExists("profesionales", "google_refresh_token", isMySql
    ? "ALTER TABLE profesionales ADD COLUMN google_refresh_token TEXT NULL"
    : "ALTER TABLE profesionales ADD COLUMN google_refresh_token TEXT");
  await ensureColumnExists("profesionales", "google_token_expiry", isMySql
    ? "ALTER TABLE profesionales ADD COLUMN google_token_expiry BIGINT NULL"
    : "ALTER TABLE profesionales ADD COLUMN google_token_expiry BIGINT");
  await ensureColumnExists("profesionales", "google_email", isMySql
    ? "ALTER TABLE profesionales ADD COLUMN google_email TEXT NULL"
    : "ALTER TABLE profesionales ADD COLUMN google_email TEXT");

  await ensureTableExists(
    "profesional_sucursal",
    isMySql
      ? `CREATE TABLE profesional_sucursal (
          id               INT AUTO_INCREMENT PRIMARY KEY,
          profesional_id   INT NOT NULL,
          sucursal_id      INT NOT NULL,
          dias_atencion    TEXT NOT NULL,
          hora_inicio      TEXT NOT NULL,
          hora_fin         TEXT NOT NULL,
          horarios_por_dia TEXT,
          activo           TINYINT(1) NOT NULL DEFAULT 1,
          created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          CONSTRAINT fk_prof_suc_profesional FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
          CONSTRAINT fk_prof_suc_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursal(id)
        )`
      : `CREATE TABLE profesional_sucursal (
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
        )`
  );

  await ensureTableExists(
    "recuperacion_contrasena",
    isMySql
      ? `CREATE TABLE recuperacion_contrasena (
          id         INT AUTO_INCREMENT PRIMARY KEY,
          usuarioId  INT NOT NULL,
          codigo     TEXT NOT NULL,
          email      TEXT NOT NULL,
          expiraEn   DATETIME NOT NULL,
          usado      TINYINT(1) NOT NULL DEFAULT 0,
          intentos   INT NOT NULL DEFAULT 0,
          createdAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updatedAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          CONSTRAINT fk_recuperacion_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios(id)
        )`
      : `CREATE TABLE recuperacion_contrasena (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          usuarioId  INTEGER NOT NULL,
          codigo     TEXT NOT NULL,
          email      TEXT NOT NULL,
          expiraEn   DATETIME NOT NULL,
          usado      INTEGER NOT NULL DEFAULT 0,
          intentos   INTEGER NOT NULL DEFAULT 0,
          createdAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updatedAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (usuarioId) REFERENCES usuarios(id)
        )`
  );
}

async function ensurePlanesPacienteNullable() {
  if (isMySql) {
    const [rows] = await sequelize.query(
      `SELECT IS_NULLABLE
       FROM information_schema.columns
       WHERE table_schema = DATABASE() AND table_name = 'planes' AND column_name = 'paciente_id'
       LIMIT 1`
    );

    const isNotNullable =
      Array.isArray(rows) && rows.length > 0 && rows[0].IS_NULLABLE === "NO";

    if (isNotNullable) {
      console.log(
        "🔧 Actualizando tabla 'planes' para permitir paciente_id NULL (MySQL)"
      );
      await sequelize.query("ALTER TABLE planes MODIFY COLUMN paciente_id INT NULL");
      console.log("✅ Migración de 'planes' completada");
    }

    return;
  }

  const [columns] = await sequelize.query("PRAGMA table_info('planes')");
  const pacienteColumn = Array.isArray(columns)
    ? columns.find((col) => col.name === "paciente_id")
    : null;

  if (pacienteColumn && pacienteColumn.notnull === 1) {
    console.log("🔧 Actualizando tabla 'planes' para permitir paciente_id NULL");
    const backupPath = createDbBackup("before-planes-migration");
    if (backupPath) {
      console.log(`💾 Backup de seguridad creado: ${backupPath}`);
    }
    await sequelize.query("PRAGMA foreign_keys = OFF");

    try {
      await sequelize.query("ALTER TABLE planes RENAME TO planes_old;");

      await sequelize.query(`
        CREATE TABLE planes (
          id              INTEGER PRIMARY KEY AUTOINCREMENT,
          paciente_id     INTEGER,
          profesional_id  INTEGER NOT NULL,
          nombre          TEXT    NOT NULL,
          descripcion     TEXT,
          activo          INTEGER NOT NULL DEFAULT 1,
          fecha_creacion  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (paciente_id)    REFERENCES pacientes(id),
          FOREIGN KEY (profesional_id) REFERENCES profesionales(id)
        );
      `);

      await sequelize.query(`
        INSERT INTO planes (id, paciente_id, profesional_id, nombre, descripcion, activo, fecha_creacion, created_at, updated_at)
        SELECT id, paciente_id, profesional_id, nombre, descripcion, activo, fecha_creacion, created_at, updated_at
        FROM planes_old;
      `);

      await sequelize.query("DROP TABLE planes_old;");
      await sequelize.query("CREATE INDEX IF NOT EXISTS idx_planes_paciente ON planes (paciente_id);");
      await sequelize.query("CREATE INDEX IF NOT EXISTS idx_planes_profesional ON planes (profesional_id);");
      await sequelize.query("CREATE INDEX IF NOT EXISTS idx_planes_activo ON planes (activo);");

      console.log("✅ Migración de 'planes' completada");
    } finally {
      await sequelize.query("PRAGMA foreign_keys = ON");
    }
  }
}

export async function initDb() {
  let needInit = false;
  let needInitReason = "";

  if (isSqlite) {
    // Asegura carpeta ./data
    fs.mkdirSync(path.dirname(storage), { recursive: true });

    const dbFileExists = fs.existsSync(storage);
    needInit = !dbFileExists;
    needInitReason = dbFileExists ? "" : "missing-file";

    // Si el archivo existe, chequeá si falta el esquema (tabla sentinela)
    if (!needInit) {
      const { default: Database } = await import("better-sqlite3");
      const db = new Database(storage);
      db.pragma("foreign_keys = ON");
      const row = db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?")
        .get("usuarios");
      if (!row) {
        needInit = true;
        needInitReason = "missing-schema";
      }
      db.close();
    }

    if (
      needInit &&
      isProduction &&
      isRelativePath(storage) &&
      !allowRelativeSqlitePathInProd
    ) {
      throw new Error(
        `Falta la base SQLite en produccion (${storage}) y la ruta es relativa. ` +
        "Para evitar perdida de datos en redeploy, configure SQLITE_STORAGE en una ruta persistente absoluta " +
        "o habilite ALLOW_RELATIVE_SQLITE_STORAGE_IN_PROD=true bajo su responsabilidad."
      );
    }

    if (!needInit && backupOnStartup) {
      const backupPath = createDbBackup("startup");
      if (backupPath) {
        console.log(`💾 Backup de seguridad creado: ${backupPath}`);
      }
    }
  } else {
    needInit = !(await tableExists("usuarios"));
    needInitReason = needInit ? "missing-schema" : "";
  }

  if (needInit && !allowBootstrapOnMissing) {
    throw new Error(
      `Se bloqueó la inicialización automática de la base (${needInitReason}) en ${storage}. ` +
      "Para permitir bootstrap automático, define ALLOW_DB_BOOTSTRAP_ON_MISSING=true."
    );
  }

  await sequelize.authenticate();

  // Solo si hace falta, correr script SQL de inicialización
  if (needInit) {
    await executeSqlFile(sqlInitFile);
    console.log("🆕 Database inicializada desde SQL:", sqlInitFile);
  } else {
    console.log("🗂️ Database existente detectada. Omitiendo inicialización SQL");
  }

  if (isSqlite) {
    await sequelize.query("PRAGMA foreign_keys = ON");
    await sequelize.query("PRAGMA busy_timeout = 5000");
    if (process.env.SQLITE_WAL === "true") {
      await sequelize.query("PRAGMA journal_mode = WAL");
    }
  }

  await ensureSchemaCompatibility();
  await ensurePlanesPacienteNullable();

  console.log("✅ DB lista y conectada.");
}

export default sequelize;
