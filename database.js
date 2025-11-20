const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./database.sqlite");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT UNIQUE,
      senha TEXT,
      idade INTEGER,
      localizacao TEXT,
      interesses TEXT,
      tipo TEXT DEFAULT 'usuario'
    )
  `);

  db.run(`
  CREATE TABLE IF NOT EXISTS artigos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT,
    conteudo TEXT,
    autor TEXT,
    data DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);


  db.run(`
    CREATE TABLE IF NOT EXISTS topicos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT,
      descricao TEXT,
      autor TEXT,
      data DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS comentarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topico_id INTEGER,
      autor TEXT,
      texto TEXT,
      data DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (topico_id) REFERENCES topicos(id)
    )
  `);
});

module.exports = db;
