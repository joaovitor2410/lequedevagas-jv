import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { API } from "../lib/configuracao.ts";

// Usa o HTML e as Server Actions reais, inclusive cookies e argumentos vinculados.
// Não executa JavaScript do navegador nem substitui a revisão visual/por teclado.
const argumentos = process.argv.slice(2);
const origem = new URL(argumentos.find((arg) => !arg.startsWith("--")) ?? "https://lequedevagas-jv.vercel.app").origin;
const testarEscritas = argumentos.includes("--crud");
const resultados = [];

function decodificar(texto) {
  return texto.replace(/&(?:quot|amp|lt|gt|#39|#x27);/g, (entidade) => ({
    "&quot;": '"', "&amp;": "&", "&lt;": "<", "&gt;": ">", "&#39;": "'", "&#x27;": "'",
  })[entidade]);
}

function formularios(html) {
  return [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].map(([trecho]) => {
    const dados = new Map();
    for (const [entrada] of trecho.matchAll(/<input\b[^>]*>/g)) {
      const atributos = Object.fromEntries([...entrada.matchAll(/([\w:$-]+)="([^"]*)"/g)]
        .map(([, chave, valor]) => [chave, decodificar(valor)]));
      if (atributos.type === "hidden" && atributos.name) dados.set(atributos.name, atributos.value ?? "");
    }
    return { html: trecho, dados };
  });
}

function formulario(html, botao) {
  const encontrado = formularios(html).find((form) =>
    [...form.html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)]
      .some(([, conteudo]) => decodificar(conteudo.replace(/<[^>]+>/g, "")).trim() === botao));
  assert.ok(encontrado, `Formulário “${botao}” ausente.`);
  return encontrado;
}

class Cliente {
  cookies = new Map();

  async pedir(caminho, opcoes = {}) {
    const resposta = await fetch(`${origem}${caminho}`, {
      ...opcoes,
      redirect: "manual",
      signal: AbortSignal.timeout(30_000),
      headers: {
        origin: origem,
        cookie: [...this.cookies].map(([chave, valor]) => `${chave}=${valor}`).join("; "),
      },
    }).catch((erro) => { throw new Error(`${opcoes.method ?? "GET"} ${caminho}: ${erro.message}`); });
    for (const cookie of resposta.headers.getSetCookie()) {
      const par = cookie.split(";")[0];
      const indice = par.indexOf("=");
      const chave = par.slice(0, indice);
      const valor = par.slice(indice + 1);
      if (valor) this.cookies.set(chave, valor);
      else this.cookies.delete(chave);
    }
    const html = await resposta.text().catch((erro) => { throw new Error(`${opcoes.method ?? "GET"} ${caminho}: ${erro.message}`); });
    assert.ok(resposta.status < 500, `${caminho}: HTTP ${resposta.status}. Confira os logs do servidor e AUTH_SECRET.`);
    assert.ok(!html.includes("Application error:"), `${caminho}: erro de renderização.`);
    return { status: resposta.status, local: resposta.headers.get("location"), html };
  }

  async enviar(caminho, form, campos = {}) {
    const dados = new FormData();
    for (const [chave, valor] of form.dados) dados.append(chave, valor);
    for (const [chave, valor] of Object.entries(campos)) {
      dados.delete(chave);
      for (const item of Array.isArray(valor) ? valor : valor === undefined ? [] : [valor]) dados.append(chave, item);
    }
    return this.pedir(caminho, { method: "POST", body: dados });
  }

  async entrar(email, senha = "leque1234") {
    const pagina = await this.pedir("/entrar");
    const resposta = await this.enviar("/entrar", formulario(pagina.html, "Entrar"), { email, senha });
    assert.equal(resposta.status, 303, "Login deve redirecionar.");
    assert.equal(new URL(resposta.local, origem).pathname, "/painel", "Login não chegou ao painel.");
    return this.identidade();
  }

  async identidade() {
    const pagina = await this.pedir("/api/auth/session");
    const sessao = JSON.parse(pagina.html);
    assert.ok(sessao?.user?.id, "Sessão autenticada ausente.");
    return sessao.user.id;
  }
}

async function api(caminho, status = 200) {
  const resposta = await fetch(`${API}${caminho}`, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  assert.equal(resposta.status, status, `API ${caminho}: status inesperado.`);
  return status === 404 ? null : resposta.json();
}

async function conferir(nome, verificar) {
  try {
    await verificar();
    resultados.push({ nome, ok: true });
    console.log(`OK ${nome}`);
    return true;
  } catch (erro) {
    resultados.push({ nome, ok: false });
    // Não imprime respostas, formulários, cookies, senhas ou stack de dependências.
    console.error(`FALHOU ${nome}: ${erro.message.split("\n")[0]}`);
    return false;
  }
}

const visitante = new Cliente();
console.log(`Verificando ${origem} · ${testarEscritas ? "CRUD com registros temporários" : "somente leitura"}`);
for (const caminho of ["/", "/entrar", "/cadastro", "/vagas", "/empresas", "/sobre", "/termos", "/privacidade"]) {
  await conferir(`página pública ${caminho}`, async () => {
    assert.equal((await visitante.pedir(caminho)).status, 200);
  });
}
await conferir("visitante não acessa páginas protegidas", async () => {
  for (const caminho of ["/painel", "/vagas/nova", "/vagas/1/editar", "/empresas/aurora-tech/editar"]) {
    const resposta = await visitante.pedir(caminho);
    assert.equal(resposta.status, 307);
    assert.equal(new URL(resposta.local, origem).pathname, "/entrar");
  }
});
await conferir("catálogo aberto, recente primeiro e dados na API da equipe", async () => {
  const vagas = await api("/vagas");
  assert.ok(vagas.every((vaga) => !vaga.arquivada));
  assert.ok(vagas.every((vaga, indice) => !indice || Date.parse(vagas[indice - 1].publicadaEm) >= Date.parse(vaga.publicadaEm)));
  const rota = await visitante.pedir("/api/vagas");
  assert.equal(rota.status, 200);
  assert.ok(Array.isArray(JSON.parse(rota.html)));
});
const autenticacaoPronta = await conferir("Auth.js configurado (providers, sessão e CSRF)", async () => {
  for (const caminho of ["providers", "session", "csrf"]) {
    const resposta = await visitante.pedir(`/api/auth/${caminho}`);
    assert.equal(resposta.status, 200);
    const dado = JSON.parse(resposta.html);
    if (caminho === "providers") assert.equal(dado.credentials?.type, "credentials");
    if (caminho === "csrf") assert.ok(dado.csrfToken);
    if (caminho === "session") assert.equal(dado, null);
  }
});

async function verificarCrud() {
  const ana = new Cliente();
  const bruno = new Cliente();
  const carla = new Cliente();
  const candidata = new Cliente();
  const marca = `${Date.now()}-${randomBytes(3).toString("hex")}`;
  const email = `validacao-${marca}@exemplo.com`;
  const senha = randomBytes(24).toString("base64url");
  const criadas = [];
  let candidataId;
  let anaId;
  let brunoId;

  const camposDaVaga = {
    titulo: `Validação temporária ${marca}`,
    area: "Front-end", senioridade: "Júnior", local: "Remoto", aceitaIniciante: "on",
    descricao: "Vaga temporária criada pela verificação automatizada do site. Este registro será removido ao final dos testes de cadastro, permissões, edição e candidatura.",
  };
  async function publicar(cliente, campos) {
    const pagina = await cliente.pedir("/vagas/nova");
    const resposta = await cliente.enviar("/vagas/nova", formulario(pagina.html, "Publicar vaga"), campos);
    assert.equal(resposta.status, 303);
    const caminho = new URL(resposta.local, origem).pathname;
    assert.match(caminho, /^\/vagas\/[^/]+$/);
    const id = decodeURIComponent(caminho.split("/").at(-1));
    criadas.push({ cliente, id });
    return id;
  }
  async function formularioDeArquivar(cliente, id, arquivada = false) {
    const painel = await cliente.pedir("/painel");
    const encontrado = formularios(painel.html).find((form) => form.dados.get("id") === id && form.html.includes(arquivada ? "Desarquivar" : "Arquivar"));
    assert.ok(encontrado, "Ação de arquivamento ausente do painel.");
    return encontrado;
  }
  async function removerVaga({ cliente, id }) {
    const existente = await fetch(`${API}/vagas/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(20_000) });
    if (existente.status === 404) return;
    assert.equal(existente.status, 200, "Não foi possível conferir a vaga temporária antes de removê-la.");
    const caminho = `/vagas/${encodeURIComponent(id)}/editar`;
    const pagina = await cliente.pedir(caminho);
    const resposta = await cliente.enviar(caminho, formulario(pagina.html, "Apagar a vaga"));
    assert.equal(resposta.status, 303);
    await api(`/vagas/${encodeURIComponent(id)}`, 404);
  }

  try {
    anaId = await ana.entrar("ana@exemplo.com");
    brunoId = await bruno.entrar("bruno@exemplo.com");
    await carla.entrar("carla@exemplo.com");
    console.log("  Sessões das contas de laboratório confirmadas.");

    const paginaCadastro = await candidata.pedir("/cadastro");
    const formCadastro = formulario(paginaCadastro.html, "Criar conta");
    const invalido = await candidata.enviar("/cadastro", formCadastro, { nome: "A", email: "invalido", senha: "curta" });
    assert.ok(invalido.html.includes('aria-invalid="true"'));
    const cadastro = await candidata.enviar("/cadastro", formCadastro, {
      nome: "Candidata de validação", email, senha, papel: "empresa", empresaSlug: "aurora-tech",
    });
    // Guarda a identidade antes de qualquer outra asserção, para permitir limpeza.
    candidataId = await candidata.identidade();
    assert.equal(cadastro.status, 303);
    const pessoa = await api(`/pessoas/${candidataId}`);
    assert.equal(pessoa.papel, "candidata");
    assert.equal(pessoa.empresaSlug, null);
    assert.ok((await candidata.pedir("/painel")).html.includes("Suas candidaturas"));
    console.log("  Cadastro validado; papel injetado ignorado.");

    const id = await publicar(ana, { ...camposDaVaga, autorId: brunoId, empresaSlug: "nuvem-rosa" });
    const outraId = await publicar(bruno, { ...camposDaVaga, titulo: `Outra empresa ${marca}` });
    const vaga = await api(`/vagas/${id}`);
    assert.equal(vaga.autorId, anaId);
    assert.equal(vaga.empresaSlug, "aurora-tech");
    assert.equal((await api("/vagas"))[0].id, outraId);
    console.log("  Publicação pelas duas empresas confirmada.");
    const caminho = `/vagas/${id}/editar`;
    const edicao = formulario((await ana.pedir(caminho)).html, "Salvar alterações");
    const apagar = formulario((await ana.pedir(caminho)).html, "Apagar a vaga");
    const publicarForm = formulario((await ana.pedir("/vagas/nova")).html, "Publicar vaga");
    for (const cliente of [candidata, bruno]) {
      await cliente.enviar(caminho, edicao, { ...camposDaVaga, titulo: "Alteração alheia indevida" });
      await cliente.enviar(caminho, apagar);
      assert.deepEqual(await api(`/vagas/${id}`), vaga);
    }
    const antes = (await api("/vagas")).length;
    await candidata.enviar("/vagas/nova", publicarForm, camposDaVaga);
    assert.equal((await api("/vagas")).length, antes);
    const arquivar = await formularioDeArquivar(ana, id);
    await ana.enviar("/painel", arquivar, { id: outraId });
    assert.equal((await api(`/vagas/${outraId}`)).arquivada, false);
    console.log("  Edição, exclusão, publicação e arquivamento alheios recusados.");

    const editada = await ana.enviar(caminho, edicao, {
      ...camposDaVaga, titulo: `Editada ${marca}`, aceitaIniciante: undefined,
      autorId: brunoId, empresaSlug: "nuvem-rosa", id: outraId, arquivada: "true",
    });
    assert.equal(editada.status, 303);
    const atual = await api(`/vagas/${id}`);
    assert.equal(atual.titulo, `Editada ${marca}`);
    assert.equal(atual.aceitaIniciante, false);
    for (const campo of ["autorId", "empresaSlug", "id", "publicadaEm", "arquivada"]) assert.equal(atual[campo], vaga[campo]);
    console.log("  Edição preserva identidade e situação; checkbox desmarcado persistido.");

    const detalhe = await candidata.pedir(`/vagas/${id}`);
    const candidatar = formulario(detalhe.html, "Enviar candidatura");
    const campos = { habilidades: ["HTML", "React"], pessoaId: anaId, nome: "Nome injetado", email: "injetado@exemplo.com" };
    await ana.enviar(`/vagas/${id}`, candidatar, campos);
    assert.equal((await api(`/vagas/${id}/candidaturas`)).length, 0);
    const enviada = await candidata.enviar(`/vagas/${id}`, candidatar, campos);
    assert.ok(enviada.html.includes("Candidatura enviada"));
    await candidata.enviar(`/vagas/${id}`, candidatar, campos);
    let candidaturas = await api(`/vagas/${id}/candidaturas`);
    assert.equal(candidaturas.length, 1);
    assert.equal(candidaturas[0].pessoaId, candidataId);
    assert.equal(candidaturas[0].email, email);
    const painel = await candidata.pedir("/painel");
    assert.ok(painel.html.includes(atual.titulo));
    const desistir = formulario(painel.html, "Desistir");
    await carla.enviar("/painel", desistir);
    assert.equal((await api(`/vagas/${id}/candidaturas`)).length, 1);
    await candidata.enviar("/painel", desistir);
    assert.equal((await api(`/vagas/${id}/candidaturas`)).length, 0);
    console.log("  Candidatura, duplicação, identidade e desistência verificadas.");

    await ana.enviar("/painel", await formularioDeArquivar(ana, id));
    assert.equal((await api(`/vagas/${id}`)).arquivada, true);
    assert.ok(!(await api("/vagas")).some((v) => v.id === id));
    assert.ok((await visitante.pedir(`/vagas/${id}`)).html.includes("Esta vaga foi arquivada"));
    await candidata.enviar(`/vagas/${id}`, candidatar, campos);
    assert.equal((await api(`/vagas/${id}/candidaturas`)).length, 0);
    await ana.enviar("/painel", await formularioDeArquivar(ana, id, true));
    assert.equal((await api(`/vagas/${id}`)).arquivada, false);
    assert.ok((await api("/vagas")).some((v) => v.id === id));
    console.log("  Arquivamento e desarquivamento atualizam mural e detalhe.");

    const empresa = await api("/empresas/aurora-tech");
    const perfil = formulario((await ana.pedir("/empresas/aurora-tech/editar")).html, "Salvar");
    await bruno.enviar("/empresas/aurora-tech/editar", perfil, { ...empresa, nome: "Nome alheio indevido" });
    assert.deepEqual(await api("/empresas/aurora-tech"), empresa);
    const salvo = await ana.enviar("/empresas/aurora-tech/editar", perfil, empresa);
    assert.ok(salvo.html.includes("Perfil salvo."));
    assert.deepEqual(await api("/empresas/aurora-tech"), empresa);

    // Recria uma candidatura para verificar a remoção em cascata da conta.
    console.log("  Perfil próprio salvo sem alterar conteúdo; perfil alheio recusado.");
    const novoForm = formulario((await candidata.pedir(`/vagas/${id}`)).html, "Enviar candidatura");
    await candidata.enviar(`/vagas/${id}`, novoForm, campos);
    candidaturas = await api(`/vagas/${id}/candidaturas`);
    assert.equal(candidaturas.length, 1);
    const conta = formulario((await candidata.pedir("/painel")).html, "Apagar a minha conta");
    await candidata.enviar("/painel", conta, { id: anaId, pessoaId: anaId });
    await api(`/pessoas/${candidataId}`, 404);
    assert.equal((await api(`/vagas/${id}/candidaturas`)).length, 0);
    assert.equal((await candidata.pedir("/painel")).status, 307);
    candidataId = undefined;
    console.log("  Exclusão da própria conta remove candidaturas e encerra a sessão.");

    const sair = formulario((await ana.pedir("/painel")).html, "Sair");
    await ana.enviar("/painel", sair);
    assert.equal((await ana.pedir("/painel")).status, 307);
    await ana.entrar("ana@exemplo.com");
  } finally {
    // Limpa somente os ids criados nesta execução, mesmo se uma asserção falhar.
    let falhaDeLimpeza = false;
    for (const criada of criadas.reverse()) {
      if (!await conferir("limpeza de vaga temporária", () => removerVaga(criada))) falhaDeLimpeza = true;
    }
    if (candidataId && !await conferir("limpeza da candidata temporária", async () => {
      const painel = await candidata.pedir("/painel");
      await candidata.enviar("/painel", formulario(painel.html, "Apagar a minha conta"));
      await api(`/pessoas/${candidataId}`, 404);
    })) falhaDeLimpeza = true;
    assert.ok(!falhaDeLimpeza, "Falhou a limpeza: revise os registros com título/nome de validação temporária.");
  }
}

if (testarEscritas && autenticacaoPronta) {
  await conferir("cadastro, CRUD, candidatura, perfil, saída e autorização com ids adulterados", verificarCrud);
} else if (testarEscritas) {
  console.error("CRUD bloqueado: corrija a configuração de autenticação antes de criar dados de teste.");
}
const falhas = resultados.filter((resultado) => !resultado.ok).length;
console.log(`${resultados.length - falhas} verificações aprovadas; ${falhas} falhas.`);
if (!testarEscritas) console.log("Para testar escritas com dados temporários: acrescente --crud.");
process.exitCode = falhas ? 1 : 0;
