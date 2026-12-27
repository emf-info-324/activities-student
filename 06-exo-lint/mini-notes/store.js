/**
 * Stockage des notes.
 *
 * Par défaut, les notes sont écrites dans un fichier JSON (DATA_DIR/notes.json).
 * Si la variable d'environnement MYSQL_HOST est définie, elles sont enregistrées
 * dans une base MySQL. Ce second mode ne sert qu'à partir de l'exercice 10-exo-k8s-02.
 */
const fs = require("fs");
const path = require("path");

function createFileStore() {
  const dataDir = process.env.DATA_DIR || "./data";
  const dataFile = path.join(dataDir, "notes.json");

  async function list() {
    if (!fs.existsSync(dataFile)) {
      return [];
    }
    return JSON.parse(fs.readFileSync(dataFile, "utf-8")).notes || [];
  }

  async function add(note) {
    const notes = await list();
    notes.unshift(note);
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify({ notes }, null, 2));
  }

  return { description: `fichier ${dataFile}`, list, add };
}

function createMysqlStore() {
  const mysql = require("mysql2/promise");
  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    // Nécessaire avec MySQL 8 sans TLS. Acceptable ici : le trafic reste dans le réseau privé.
    allowPublicKeyRetrieval: true,
  });

  async function ensureTable() {
    await pool.query(
      "CREATE TABLE IF NOT EXISTS t_note (pk_note INTEGER PRIMARY KEY AUTO_INCREMENT, texte TEXT NOT NULL)"
    );
  }

  async function list() {
    await ensureTable();
    const [rows] = await pool.query("SELECT texte FROM t_note ORDER BY pk_note DESC");
    return rows.map((row) => row.texte);
  }

  async function add(note) {
    await ensureTable();
    await pool.execute("INSERT INTO t_note (texte) VALUES (?)", [note]);
  }

  return { description: `MySQL sur ${process.env.MYSQL_HOST}`, list, add };
}

module.exports = process.env.MYSQL_HOST ? createMysqlStore() : createFileStore();
