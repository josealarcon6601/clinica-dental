const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'clinica.db');

let _db = null;

// ─── Wrapper que emula la API de better-sqlite3 sobre sql.js ─────────────────

class StatementWrapper {
  constructor(sqlDb, sql, wrapper) {
    this._sqlDb = sqlDb;
    this._sql = sql;
    this._wrapper = wrapper;
  }

  _normalizeParams(args) {
    if (args.length === 0) return [];
    if (args.length === 1 && Array.isArray(args[0])) return args[0];
    return args;
  }

  all(...args) {
    const params = this._normalizeParams(args);
    const stmt = this._sqlDb.prepare(this._sql);
    const rows = [];
    if (params.length > 0) stmt.bind(params);
    while (stmt.step()) {
      const cols = stmt.getColumnNames();
      const vals = stmt.get();
      const obj = {};
      cols.forEach((col, i) => { obj[col] = vals[i]; });
      rows.push(obj);
    }
    stmt.free();
    return rows;
  }

  get(...args) {
    return this.all(...args)[0] ?? undefined;
  }

  run(...args) {
    const params = this._normalizeParams(args);
    this._sqlDb.run(this._sql, params);
    const rowid = this._sqlDb.exec('SELECT last_insert_rowid()');
    const lastInsertRowid = rowid[0]?.values[0][0] ?? 0;
    this._wrapper._save();
    return { lastInsertRowid };
  }
}

class DatabaseWrapper {
  constructor(SQL) {
    if (fs.existsSync(DB_PATH)) {
      const buf = fs.readFileSync(DB_PATH);
      this._db = new SQL.Database(buf);
    } else {
      this._db = new SQL.Database();
    }
  }

  _save() {
    const data = this._db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }

  pragma() {
    // WAL no aplica en sql.js (WASM), se ignora
  }

  exec(sql) {
    this._db.exec(sql);
    this._save();
    return this;
  }

  prepare(sql) {
    return new StatementWrapper(this._db, sql, this);
  }
}

// ─── Proxy para uso normal en rutas (require('../db')) ────────────────────────
// initDatabase se incluye en el target para que el proxy no la bloquee
const apiTarget = {};
const proxy = new Proxy(apiTarget, {
  get(target, prop) {
    // Propiedades propias del módulo (ej: initDatabase) pasan directo
    if (Object.prototype.hasOwnProperty.call(target, prop)) return target[prop];
    if (!_db) throw new Error('[DB] Base de datos no inicializada todavía');
    const val = _db[prop];
    return typeof val === 'function' ? val.bind(_db) : val;
  }
});

// ─── Inicialización (async, llamada desde server/index.js) ───────────────────
async function initDatabase() {
  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs({
    locateFile: (file) => path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', file)
  });

  _db = new DatabaseWrapper(SQL);

  // Crear tablas y triggers
  _db._db.exec(`
    CREATE TABLE IF NOT EXISTS mensajes_whatsapp (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_telefono TEXT NOT NULL,
      contenido_mensaje TEXT NOT NULL,
      remitente TEXT NOT NULL CHECK(remitente IN ('usuario', 'asistente')),
      tipo_mensaje TEXT NOT NULL DEFAULT 'texto',
      respuesta_ia TEXT,
      procesado INTEGER DEFAULT 0,
      recibido_en DATETIME DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS turnos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_telefono TEXT NOT NULL,
      nombre_paciente TEXT,
      fecha_turno DATETIME,
      tipo_turno TEXT,
      estado TEXT DEFAULT 'pendiente' CHECK(estado IN ('pendiente', 'confirmado', 'cancelado', 'completado')),
      notas TEXT,
      creado_en DATETIME DEFAULT (datetime('now', 'localtime')),
      actualizado_en DATETIME DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS configuracion_clinica (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_clinica TEXT DEFAULT 'Clínica Dental Sonrisa',
      direccion TEXT,
      telefono TEXT,
      email TEXT,
      horarios TEXT,
      servicios TEXT,
      sobre_clinica TEXT,
      webhook_url TEXT,
      creado_en DATETIME DEFAULT (datetime('now', 'localtime')),
      actualizado_en DATETIME DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TRIGGER IF NOT EXISTS actualizar_turno_timestamp
    AFTER UPDATE ON turnos FOR EACH ROW
    BEGIN
      UPDATE turnos SET actualizado_en = datetime('now', 'localtime') WHERE id = OLD.id;
    END;

    CREATE TRIGGER IF NOT EXISTS actualizar_config_timestamp
    AFTER UPDATE ON configuracion_clinica FOR EACH ROW
    BEGIN
      UPDATE configuracion_clinica SET actualizado_en = datetime('now', 'localtime') WHERE id = OLD.id;
    END;
  `);

  // Insertar configuración por defecto si no existe
  const configExistente = proxy.prepare('SELECT id FROM configuracion_clinica LIMIT 1').get();
  if (!configExistente) {
    proxy.prepare(`
      INSERT INTO configuracion_clinica
        (nombre_clinica, direccion, telefono, email, horarios, servicios, sobre_clinica)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Clínica Dental Sonrisa',
      'Av. Libertador 1234, Piso 3, Buenos Aires',
      '+54 11 4567-8901',
      'turnos@clinicasonrisa.com.ar',
      'Lunes a Viernes: 9:00 a 18:00 hs | Sábados: 9:00 a 13:00 hs',
      JSON.stringify(['Limpieza dental', 'Blanqueamiento', 'Ortodoncia', 'Implantes dentales', 'Carillas', 'Extracciones', 'Endodoncia', 'Consulta general']),
      'Somos una clínica dental con más de 15 años de experiencia. Contamos con profesionales especializados y tecnología de última generación para cuidar tu sonrisa.'
    );
    console.log('[DB] Configuración por defecto insertada');
  }

  _db._save();
  console.log('[DB] Base de datos inicializada correctamente');
  return proxy;
}

// Registrar initDatabase en el target del proxy para que sea accesible
apiTarget.initDatabase = initDatabase;
module.exports = proxy;
