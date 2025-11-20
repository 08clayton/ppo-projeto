/* ========= UTIL ========= */

// senha mestre para criação de admin (troque quando for publicar)
const SENHA_MESTRE = "ADMIN2024";

/* ========= CADASTRO ========= */
document.getElementById("cadastroForm")?.addEventListener("submit", async e => {
  e.preventDefault();

  const tipo = document.getElementById("tipoConta")?.value || "usuario";
  const senhaEspecial = document.getElementById("senhaEspecial")?.value || "";

  if (tipo === "admin" && senhaEspecial !== SENHA_MESTRE) {
    alert("Senha especial incorreta. Apenas pessoas autorizadas podem criar administradores.");
    return;
  }

  const data = {
    usuario: document.getElementById("usuarioCadastro").value.trim(),
    senha: document.getElementById("senhaCadastro").value.trim(),
    idade: document.getElementById("idade").value.trim(),
    localizacao: document.getElementById("localizacao").value.trim(),
    interesses: document.getElementById("interesses").value.trim(),
    tipo
  };

  const res = await fetch("/cadastro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const json = await res.json();

  if (json.success) {
    alert("Cadastro realizado com sucesso!");
    window.location.href = "index.html";
  } else {
    alert(json.error || "Erro no cadastro");
  }
});

/* ========= LOGIN ========= */
document.getElementById("loginForm")?.addEventListener("submit", async e => {
  e.preventDefault();

  const data = {
    usuario: document.getElementById("usuario").value.trim(),
    senha: document.getElementById("senha").value.trim()
  };

  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  const json = await res.json();
  if (json.success) {
    localStorage.setItem("usuarioLogado", json.usuario);
    localStorage.setItem("tipoUsuario", json.tipo);
    window.location.href = "visualizacao.html";
  } else {
    alert(json.error || "Usuário ou senha incorretos");
  }
});

/* ========= VARIÁVEIS GLOBAIS ========= */
const usuarioLogado = localStorage.getItem("usuarioLogado");
const tipoUsuario = localStorage.getItem("tipoUsuario");
const admin = tipoUsuario === "admin";

/* ========= FUNÇÕES COMUNS ========= */
async function carregarPerfil() {
  if (!window.location.pathname.includes("perfil.html")) return;
  if (!usuarioLogado) { window.location.href = "index.html"; return; }

  const res = await fetch(`/usuario/${usuarioLogado}`);
  const user = await res.json();

  if (!user) return;
  document.getElementById("pNome").textContent = user.usuario || "";
  document.getElementById("pIdade").textContent = user.idade || "";
  document.getElementById("pLocal").textContent = user.localizacao || "";
  document.getElementById("pInteresses").textContent = user.interesses || "";
  document.getElementById("pTipo").textContent = (user.tipo || "").toUpperCase();
}

const listaArtigos = document.getElementById("listaArtigos");

//carrega artigos
async function carregarArtigos() {
  if (!listaArtigos) return;

  const res = await fetch("/artigos");
  const artigos = await res.json();

  listaArtigos.innerHTML = "";

  artigos.forEach(a => {
    const div = document.createElement("div");
    div.className = "artigo";

    const podeEditar = admin || usuarioLogado === a.autor;

    div.innerHTML = `
    <h3>${a.titulo}</h3>
    <small>
      por <strong>${a.autor}</strong> —
      ${a.data ? new Date(a.data).toLocaleString() : "Data indisponível"}
    </small>

    <p>${a.conteudo}</p>

    ${podeEditar ? `
      <button onclick="editarArtigo(${a.id}, '${a.titulo}', \`${a.conteudo}\`)">Editar</button>
      <button class="btn-danger" onclick="apagarArtigo(${a.id})">Excluir</button>
    ` : ""}
  `;

    listaArtigos.appendChild(div);
  });

}

carregarArtigos();

// cria artigo
document.getElementById("formArtigo")?.addEventListener("submit", async e => {
  e.preventDefault();

  const titulo = tituloArtigo.value.trim();
  const conteudo = conteudoArtigo.value.trim();

  const res = await fetch("/artigos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ titulo, conteudo, autor: usuarioLogado })
  });

  const json = await res.json();
  if (json.success) {
    e.target.reset();
    carregarArtigos();
  }
});

//edita artigo
async function editarArtigo(id, titulo, conteudo) {
  const novoTitulo = prompt("Novo título:", titulo);
  if (!novoTitulo) return;

  const novoConteudo = prompt("Novo conteúdo:", conteudo);
  if (!novoConteudo) return;

  const res = await fetch(`/artigo/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ titulo: novoTitulo, conteudo: novoConteudo })
  });

  const json = await res.json();
  if (json.success) carregarArtigos();
}

//apaga artigo
async function apagarArtigo(id) {
  if (!confirm("Deseja realmente apagar este artigo?")) return;

  const res = await fetch(`/artigo/${id}`, { method: "DELETE" });
  const json = await res.json();

  if (json.success) carregarArtigos();
}

/* ========= FÓRUM ========= */
if (window.location.pathname.includes("forum.html") && !usuarioLogado) {
  alert("Você precisa estar logado para acessar o fórum.");
  window.location.href = "index.html";
}

const listaTopicos = document.getElementById("listaTopicos");

async function carregarTopicos() {
  if (!listaTopicos) return;
  const res = await fetch("/topicos");
  const topicos = await res.json();

  listaTopicos.innerHTML = "";
  if (!topicos || topicos.length === 0) {
    listaTopicos.innerHTML = "<p>Sem tópicos ainda.</p>";
    return;
  }

  for (const t of topicos) {
    const div = document.createElement("div");
    div.className = "topico";

    // botão apagar aparece somente para admin
    const botaoApagarTopico = admin ? `<button class="btn-danger" onclick="apagarTopico(${t.id})">Apagar tópico</button>` : "";

    div.innerHTML = `
      <h3>${t.titulo} ${botaoApagarTopico}</h3>
      <small>por ${t.autor} — ${new Date(t.data).toLocaleString()}</small>
      <p>${t.descricao}</p>

      <div class="comentarios" id="c-${t.id}">
        <h4>Comentários</h4>
        <div class="comentarios-lista"></div>

        <form onsubmit="comentar(${t.id}, this); return false;">
          <textarea placeholder="Comente..." required></textarea>
          <button type="submit">Enviar</button>
        </form>
      </div>
    `;

    listaTopicos.appendChild(div);
    carregarComentarios(t.id);
  }
}

if (listaTopicos) carregarTopicos();

document.getElementById("formTopico")?.addEventListener("submit", async e => {
  e.preventDefault();
  const titulo = document.getElementById("tituloTopico").value.trim();
  const descricao = document.getElementById("descricaoTopico").value.trim();

  const res = await fetch("/topicos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ titulo, descricao, autor: usuarioLogado })
  });
  const json = await res.json();
  if (json.success) {
    e.target.reset();
    carregarTopicos();
  } else {
    alert(json.error || "Erro ao criar tópico");
  }
});

async function comentar(idTopico, form) {
  const texto = form.querySelector("textarea").value.trim();
  if (!texto) return;
  const res = await fetch("/comentarios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topico_id: idTopico, autor: usuarioLogado, texto })
  });
  const json = await res.json();
  if (json.success) {
    form.reset();
    carregarComentarios(idTopico);
  } else {
    alert(json.error || "Erro ao enviar comentário");
  }
}

async function carregarComentarios(idTopico) {
  const res = await fetch(`/comentarios/${idTopico}`);
  const comentarios = await res.json();
  const div = document.querySelector(`#c-${idTopico} .comentarios-lista`);
  div.innerHTML = "";
  if (!comentarios || comentarios.length === 0) return;

  for (const c of comentarios) {
    const p = document.createElement("p");
    const botaoApagarComentario = admin ? `<button class="btn-danger" onclick="apagarComentario(${c.id}, ${idTopico})">X</button>` : "";
    p.innerHTML = `<strong>${c.autor}:</strong> <span>${c.texto}</span> ${botaoApagarComentario}`;
    div.appendChild(p);
  }
}

/* ========= REMOÇÃO (ADMIN) ========= */
async function apagarTopico(id) {
  if (!confirm("Deseja apagar este tópico?")) return;
  const res = await fetch(`/topico/${id}`, { method: "DELETE" });
  const json = await res.json();
  if (json.success) carregarTopicos();
  else alert(json.error || "Erro ao apagar tópico");
}

async function apagarComentario(idComentario, idTopico) {
  if (!confirm("Deseja apagar este comentário?")) return;
  const res = await fetch(`/comentario/${idComentario}`, { method: "DELETE" });
  const json = await res.json();
  if (json.success) carregarComentarios(idTopico);
  else alert(json.error || "Erro ao apagar comentário");
}

/* ========= CARREGA PERFIL (se estiver em perfil.html) ========= */
carregarPerfil();
