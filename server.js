const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./database");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

//cadastro
app.post("/cadastro", (req, res) => {
  const { usuario, senha, idade, localizacao, interesses, tipo } = req.body;

  if (!usuario || !senha || !tipo) {
    return res.status(400).json({ success: false, error: "Preencha todos os campos." });
  }

  db.run(
    `INSERT INTO usuarios (usuario, senha, idade, localizacao, interesses, tipo)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [usuario, senha, idade || null, localizacao || "", interesses || "", tipo],
    function (err) {
      if (err) {
        return res.status(400).json({ success: false, error: "Usuário já existe." });
      }
      res.json({ success: true });
    }
  );
});

// login
app.post("/login", (req, res) => {
  const { usuario, senha } = req.body;
  db.get(
    `SELECT * FROM usuarios WHERE usuario = ? AND senha = ?`,
    [usuario, senha],
    (err, row) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      if (!row) return res.status(401).json({ success: false, error: "Usuário ou senha incorretos." });
      res.json({ success: true, usuario: row.usuario, tipo: row.tipo });
    }
  );
});

// cria artigo
app.post("/artigos", (req, res) => {
  const { titulo, conteudo, autor } = req.body;

  db.run(
    `INSERT INTO artigos (titulo, conteudo, autor) VALUES (?, ?, ?)`,
    [titulo, conteudo, autor],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID });
    }
  );
});

app.get("/artigos", (req, res) => {
  db.all(`SELECT * FROM artigos ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.put("/artigo/:id", (req, res) => {
  const { titulo, conteudo } = req.body;
  db.run(
    `UPDATE artigos SET titulo = ?, conteudo = ? WHERE id = ?`,
    [titulo, conteudo, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.delete("/artigo/:id", (req, res) => {
  db.run(`DELETE FROM artigos WHERE id = ?`, [req.params.id], err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});


// Cria tópico
app.post("/topicos", (req, res) => {
  const { titulo, descricao, autor } = req.body;
  if (!titulo || !descricao || !autor) return res.status(400).json({ success: false, error: "Dados inválidos." });

  db.run(
    `INSERT INTO topicos (titulo, descricao, autor) VALUES (?, ?, ?)`,
    [titulo, descricao, autor],
    function (err) {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, id: this.lastID });
    }
  );
});

// Lista tópicos
app.get("/topicos", (req, res) => {
  db.all(`SELECT * FROM topicos ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json(rows);
  });
});

// Adiciona comentário
app.post("/comentarios", (req, res) => {
  const { topico_id, autor, texto } = req.body;
  if (!topico_id || !autor || !texto) return res.status(400).json({ success: false, error: "Dados inválidos." });

  db.run(
    `INSERT INTO comentarios (topico_id, autor, texto) VALUES (?, ?, ?)`,
    [topico_id, autor, texto],
    function (err) {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, id: this.lastID });
    }
  );
});

// Lista comentários de um tópico
app.get("/comentarios/:id", (req, res) => {
  const topicoId = req.params.id;
  db.all(
    `SELECT * FROM comentarios WHERE topico_id = ? ORDER BY id ASC`,
    [topicoId],
    (err, rows) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(rows);
    }
  );
});

// Rota para busca dados do usuário (perfil)
app.get("/usuario/:nome", (req, res) => {
  db.get(
    `SELECT usuario, idade, localizacao, interesses, tipo FROM usuarios WHERE usuario = ?`,
    [req.params.nome],
    (err, row) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(row || {});
    }
  );
});

// Deleta tópico (admin)
app.delete("/topico/:id", (req, res) => {
  const id = req.params.id;
  db.run("DELETE FROM topicos WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json({ success: false, error: err.message });
    db.run("DELETE FROM comentarios WHERE topico_id = ?", [id], function (err2) {
      if (err2) return res.status(500).json({ success: false, error: err2.message });
      res.json({ success: true });
    });
  });
});

// Deleta comentário (admin)
app.delete("/comentario/:id", (req, res) => {
  const id = req.params.id;
  db.run("DELETE FROM comentarios WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
