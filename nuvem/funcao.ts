// @ts-nocheck
// Painel online do site da Salus (somossalus.com.br/painel). Gerado por nuvem/montar.js: edite nuvem/funcao.ts, não o arquivo pronto.
// Segredos: SALUS_CHAVE (chave do aplicativo "salus" na função apps) e SALUS_GITHUB_TOKEN (só Actions, só no repositório do site).
// Publicar com "Verify JWT" desligado: o painel tem senha e sessão próprias.
import cripto from "node:crypto";
const criptoNode = cripto;
/*PARTES*/
const env = (n) => Deno.env.get(n) || "";
const SITE = "https://www.somossalus.com.br", ORIGENS = [SITE, "https://somossalus.com.br"], REPO = "agenciacodel2027/salus";
const { SECOES, validar } = moduloEsquema(), GESTAO = moduloGestao();
const falha = (status, msg) => Object.assign(new Error(msg), { status });
const chaveBanco = () => { try { const n = JSON.parse(env("SUPABASE_SECRET_KEYS")).default; if (n) return n; } catch { /* sem a nova */ } return env("SUPABASE_SECRET_KEY") || env("SUPABASE_SERVICE_ROLE_KEY"); };
const raiz = () => env("SUPABASE_URL").replace(/\/+$/, ""), cab = () => ({ apikey: chaveBanco(), Authorization: `Bearer ${chaveBanco()}` });
async function db(caminho, metodo = "GET", corpo) {
  const r = await fetch(`${raiz()}/rest/v1/${caminho}`, { method: metodo, headers: { ...cab(), "Content-Type": "application/json", Prefer: "return=representation" }, ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }) });
  const t = await r.text(); if (!r.ok) throw Object.assign(new Error(`banco ${r.status}`), { banco: r.status }); return t ? JSON.parse(t) : [];
}
const rpc = (n, c) => db("rpc/" + n, "POST", c);
const ler = async (nome) => (await db(`salus_painel?nome=eq.${encodeURIComponent(nome)}&select=*`))[0]?.valor;
const guardar = (nome, valor) => rpc("salus_guardar", { p_nome: nome, p_valor: valor });
const sha = (v) => cripto.createHash("sha256").update(v).digest("hex");
const iguais = (a, b) => cripto.timingSafeEqual(cripto.createHash("sha256").update(a).digest(), cripto.createHash("sha256").update(b).digest());

// ---------- senha e sessão ----------
async function digerir(senha, sal) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  return [...new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sal), iterations: 300000 }, k, 256))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function definirSenha(senha, primeira) {
  if (typeof senha !== "string" || senha.length < 10 || senha.length > 200) throw falha(400, "A senha precisa ter pelo menos 10 caracteres.");
  const sal = cripto.randomBytes(16).toString("hex");
  if (await rpc("salus_definir_senha", { p_senha: { sal, hash: await digerir(senha, sal) }, p_primeira: primeira }) !== true) throw falha(409, "O painel já foi ativado.");
}
async function conferirSenha(senha) { const s = await ler("senha"); return !!s && typeof senha === "string" && senha.length <= 200 && iguais(await digerir(senha, s.sal), s.hash); }
async function entrar() { const t = cripto.randomBytes(32).toString("hex"); await db("salus_sessoes", "POST", { hash: sha(t), vence_em: new Date(Date.now() + 12 * 36e5).toISOString() }); return { ok: true, sessao: t }; }
const sessaoDe = (req) => /^Bearer ([a-f0-9]{64})$/.exec(req.headers.get("authorization") || "")?.[1];
async function logado(req) { const t = sessaoDe(req), s = t && (await db(`salus_sessoes?hash=eq.${sha(t)}&select=*`))[0]; return !!s && Date.parse(s.vence_em) > Date.now(); }
async function limitar(req, nome, max, minutos, geral) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (!await rpc("salus_limitar", { p_chave: nome + ":" + sha(ip).slice(0, 32), p_max: max, p_minutos: minutos }) || (geral && !await rpc("salus_limitar", { p_chave: nome, p_max: geral, p_minutos: minutos }))) throw falha(429, "Muitas tentativas. Espere alguns minutos e tente de novo.");
}

// ---------- conteúdo ----------
async function conteudo() {
  const c = structuredClone(INICIAL);
  for (const l of await db("salus_painel?nome=like.conteudo:*&select=*")) if (Object.hasOwn(SECOES, l.nome.slice(9))) c[l.nome.slice(9)] = l.valor;
  return c;
}
/** Avisa o GitHub para refazer o site. Se falhar, a conferência automática do GitHub pega depois. */
async function publicar() {
  await guardar("versao", new Date().toISOString());
  const t = env("SALUS_GITHUB_TOKEN"); if (!t) return false;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/publicar.yml/dispatches`, { method: "POST", signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${t}`, Accept: "application/vnd.github+json", "User-Agent": "painel-salus", "Content-Type": "application/json" }, body: JSON.stringify({ ref: "main" }) });
    if (!r.ok) console.error("GitHub respondeu", r.status); return r.ok;
  } catch (e) { console.error("GitHub:", e.message); return false; }
}

// ---------- ingressos ----------
async function apps(rota, corpo = {}) {
  if (!env("SALUS_CHAVE")) throw falha(503, "Falta ligar a chave de vendas no servidor.");
  let r, d;
  try { r = await fetch(`${raiz()}/functions/v1/apps/ingressos-painel/${rota}`, { method: "POST", signal: AbortSignal.timeout(30000), headers: { "Content-Type": "application/json", "x-app": "salus", "x-chave": env("SALUS_CHAVE") }, body: JSON.stringify(corpo) }); d = await r.json(); }
  catch { throw falha(502, "O sistema de vendas não respondeu. Tente de novo em instantes."); }
  if (!r.ok || (!d.ok && rota !== "entrada")) throw falha(r.status === 401 ? 502 : r.status >= 400 && r.status < 500 ? r.status : 502, r.status === 401 ? "A chave de vendas foi recusada." : d.erro || "O sistema de vendas não aceitou o pedido.");
  return d;
}
const pedidos = async (rota = "lista", corpo) => (await apps(rota, corpo)).pedidos;
/** O que está à venda fica guardado na nuvem de ingressos: é a única fonte de preços e lotes. */
async function vendaAtual() {
  const app = (await db("pingou_apps?codigo=eq.salus&select=*"))[0]; if (!app) return { app: null, lotes: {} };
  const lotes = {};
  for (const e of await db(`ingressos_eventos?app_id=eq.${app.id}&select=*`)) lotes[e.id] = { lotes: e.lotes.map(({ base, ...l }) => ({ ...l, preco: base ?? l.preco, taxa: base != null && base !== l.preco })), cupons: e.cupons };
  return { app, lotes };
}
/** As mesmas regras do painel do computador (lib/ingressos.js), com os dados desta chamada. */
const regras = (eventos, lotes) => moduloIngressos({ conteudo: { eventos }, lotes, pedidos: [], salvar() {} });
async function mandar(ing, id, porta) {
  const ev = ing.evento(id); if (!ev) throw falha(404, "Evento não encontrado.");
  await apps("evento", { evento: ev, lotes: ing.lotes(ev).map(({ restam, motivo, taxa, ...l }) => l), cupons: ing.config(id).cupons, vendas: ev.vendas === true, ...(porta && { porta }) });
}
async function salvarEventos(novos) {
  const { app, lotes } = await vendaAtual(), ing = regras(novos, lotes), antes = (await conteudo()).eventos;
  const venda = (e) => JSON.stringify([e.titulo, e.tema, e.data, e.hora, e.local, e.endereco, e.foto, e.devolucao, e.vagas, e.limite, e.visivel, e.certificados, e.assina, e.cargaHoraria, e.vendas]);
  for (const ev of novos) { const velho = antes.find((x) => x.id === ev.id); if (!velho || !lotes[ev.id] || venda(velho) !== venda(ev)) await mandar(ing, ev.id); }
  if (app) for (const id of Object.keys(lotes)) if (!novos.some((e) => e.id === id)) await db(`ingressos_eventos?app_id=eq.${app.id}&id=eq.${encodeURIComponent(id)}`, "PATCH", { vendas: false }); // evento removido não continua à venda
}
async function apiIngressos(req, rota) {
  const M = req.method, [a, id, acao] = rota.split("/");
  if (M === "GET" && a === "lista") return await pedidos();
  if (a === "lotes" && id && M === "PUT") {
    const c = await conteudo(), { lotes } = await vendaAtual(), ing = regras(c.eventos, lotes), r = ing.salvarLotes(id, await json(req)); await mandar(ing, id); return r;
  }
  if (M !== "POST") throw falha(405, "Método inválido.");
  if (a === "porta") {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = [...cripto.randomBytes(12)].map((b) => A[b & 31]).join("").match(/.{4}/g).join("-");
    await mandar(regras((await conteudo()).eventos, (await vendaAtual()).lotes), id, s); return { senha: s };
  }
  if (a === "avulso") return await pedidos("avulso", await json(req));
  if (a === "entrada") { const { codigo, evento, desfazer } = await json(req); return await apps("entrada", { codigo, evento, desfazer }); }
  if (a === "pedido" && acao === "devolver") {
    const { sem_taxa, so_ver, confirmado } = await json(req), r = await apps("devolver", sem_taxa === true ? { id, sem_taxa, so_ver, confirmado } : { id });
    return r.pedidos || { devolver: r.devolver };
  }
  if (a === "pedido" && ["conferir", "cancelar"].includes(acao)) return await pedidos(acao, { id });
  throw falha(404, "Não encontrado.");
}

// ---------- gestão: um registro por linha, só no banco ----------
/** O banco entrega no máximo 1000 linhas por vez. */
async function linhas(prefixo) {
  const r = []; for (let i = 0; ; i += 1000) { const l = await db(`salus_painel?nome=like.${prefixo}:*&select=*&order=nome&limit=1000&offset=${i}`); r.push(...l); if (l.length < 1000) return r; }
}
const registro = (l) => { const [, tipo, id] = l.nome.split(":"); return { ...l.valor, tipoReg: tipo, id, em: l.atualizado_em }; };
/** Reserva um número que ninguém mais usa: 001/2026, 002/2026... */
async function numerar(tipo) {
  const ano = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).slice(0, 4), pre = `numero:${tipo}:${ano}`;
  let n = (await linhas(pre)).reduce((m, l) => Math.max(m, Number(l.nome.split(":")[3])), 0);
  for (let i = 0; i < 20; i++) { n++; try { await db("salus_painel", "POST", { nome: `${pre}:${n}`, valor: {} }); return String(n).padStart(3, "0") + "/" + ano; } catch (e) { if (e.banco !== 409) throw e; } }
  throw falha(409, "Não consegui numerar. Tente de novo.");
}
async function apiGestao(req, tipo, id) {
  if (!Object.hasOwn(GESTAO.TIPOS, tipo) || !GESTAO.idBom(id)) throw falha(404, "Não encontrado.");
  const nome = `gestao:${tipo}:${id}`, onde = `salus_painel?nome=eq.${encodeURIComponent(nome)}`, velho = (await db(onde + "&select=*"))[0];
  const mudou = () => falha(409, "Outra pessoa mudou este cadastro. Feche, toque em Atualizar e tente de novo.");
  if (req.method === "DELETE") {
    if (!velho) return { ok: true }; if (tipo === "config") throw falha(400, "Os ajustes não podem ser apagados.");
    const usam = (await linhas("gestao")).filter((l) => l.valor[tipo + "Id"] === id);
    if (["cliente", "proposta"].includes(tipo) && usam.length) throw falha(409, "Este cadastro está em uso (contrato, conta, projeto ou outro). Apague ou troque o que está ligado a ele antes.");
    await db(onde, "DELETE"); for (const a of velho.valor.anexos || []) await apagarArquivo(a.id); return { ok: true };
  }
  if (req.method !== "PUT") throw falha(405, "Método inválido.");
  const { em, ...dados } = await json(req), valor = GESTAO.limpar(tipo, dados), agora = new Date().toISOString();
  if (!velho) {
    if (em) throw falha(409, "Este cadastro foi apagado por outra pessoa.");
    if (GESTAO.NUMERADOS.includes(tipo) && !(tipo === "conta" && valor.lado === "pagar")) valor.numero = await numerar(tipo);
    try { return registro((await db("salus_painel", "POST", { nome, valor, atualizado_em: agora }))[0]); } catch (e) { if (e.banco === 409) throw mudou(); throw e; }
  }
  if (!em || Date.parse(em) !== Date.parse(velho.atualizado_em)) throw mudou();
  if (velho.valor.numero) valor.numero = velho.valor.numero;
  const r = await db(`${onde}&atualizado_em=eq.${encodeURIComponent(velho.atualizado_em)}`, "PATCH", { valor, atualizado_em: agora }); if (!r.length) throw mudou();
  const ficam = new Set((valor.anexos || []).map((a) => a.id)); for (const a of velho.valor.anexos || []) if (!ficam.has(a.id)) await apagarArquivo(a.id);
  return registro(r[0]);
}
/** PDFs de clientes e contratos: gaveta fechada, só com a sessão do painel. */
const arquivo = (id) => `${raiz()}/storage/v1/object/salus-fotos/doc-${id}.pdf`, UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
async function apagarArquivo(id) { if (!UUID.test(id)) return; const r = await fetch(arquivo(id), { method: "DELETE", headers: cab() }).catch(() => null); if (!r?.ok) console.error("arquivo não apagado", r?.status); }

// ---------- entrada ----------
async function corpo(req, max) {
  if (Number(req.headers.get("content-length") || 0) > max) throw falha(413, "Arquivo grande demais.");
  const b = new Uint8Array(await req.arrayBuffer()); if (b.length > max) throw falha(413, "Arquivo grande demais."); return b;
}
async function json(req) {
  let v; const b = await corpo(req, 3e5); try { v = JSON.parse(new TextDecoder().decode(b)); } catch { throw falha(400, "Dados inválidos."); }
  if (!v || typeof v !== "object") throw falha(400, "Dados inválidos."); return v;
}
const TIPOS = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
function tipoFoto(b) {
  const t = String.fromCharCode(...b.subarray(0, 12));
  return b[0] === 255 && b[1] === 216 && b[2] === 255 ? "jpg" : t.startsWith("\x89PNG\r\n\x1a\n") ? "png" : t.startsWith("RIFF") && t.slice(8) === "WEBP" ? "webp" : "";
}
async function responder(req, rota) {
  const M = req.method;
  if (rota === "publico" && M === "GET") { // o que o site mostra: o GitHub lê daqui para montar as páginas
    const c = await conteudo(); return { versao: await ler("versao") || "", conteudo: { ...c, eventos: c.eventos.filter((e) => e.visivel) } };
  }
  if (rota === "estado" && M === "GET") return { logado: await logado(req), configurado: !!await ler("senha") };
  if (rota === "ativar" && M === "POST") {
    await limitar(req, "ativar", 8, 15, 60); const d = await json(req), h = await ler("ativacao");
    if (!h) throw falha(409, "O painel já foi ativado.");
    if (!iguais(sha(String(d.codigo || "").trim().toLowerCase()), String(h))) throw falha(403, "Código de ativação incorreto.");
    await definirSenha(d.senha, true); return await entrar();
  }
  if (rota === "entrar" && M === "POST") { await limitar(req, "entrar", 8, 15, 100); if (!await conferirSenha((await json(req)).senha)) throw falha(403, "Senha incorreta."); return await entrar(); }
  if (!await logado(req)) throw falha(401, "Entre de novo para continuar.");
  if (rota === "sair" && M === "POST") { await rpc("salus_sair", { p_hash: sha(sessaoDe(req)) }); return { ok: true }; }
  if (rota === "tudo" && M === "GET") {
    const [c, v, g] = await Promise.all([conteudo(), vendaAtual(), linhas("gestao")]); let erroVendas = ""; const ps = await pedidos().catch((e) => { erroVendas = e.message; return []; });
    return { esquema: SECOES, conteudo: c, mensagens: [], visitas: {}, instagram: { conectado: false, posts: [] }, gestao: g.map(registro), lotes: v.lotes, taxas: regras([], {}).TAXAS, pedidos: ps, erroVendas, pingou: { ligada: !erroVendas, teste: false, app: "salus", url: "", nuvem: true, site: SITE } };
  }
  if (rota.startsWith("ingressos/")) return await apiIngressos(req, rota.slice(10));
  if (rota === "senha" && M === "POST") {
    await limitar(req, "senha", 8, 15); const d = await json(req); if (!await conferirSenha(d.atual)) throw falha(403, "A senha atual está incorreta.");
    await definirSenha(d.nova, false); return await entrar();
  }
  if (rota === "foto" && M === "POST") {
    const b = await corpo(req, 6e6), ext = tipoFoto(b); if (!ext) throw falha(400, "Use uma foto JPG, PNG ou WebP.");
    const nome = `${crypto.randomUUID()}.${ext}`, r = await fetch(`${raiz()}/storage/v1/object/salus-fotos/${nome}`, { method: "POST", headers: { ...cab(), "Content-Type": TIPOS[ext] }, body: b });
    if (!r.ok) throw new Error(`fotos ${r.status}`); return { foto: "/fotos/" + nome };
  }
  const [tipo, id, reg] = rota.split("/");
  if (tipo === "gestao" && !id && M === "GET") return { gestao: (await linhas("gestao")).map(registro) };
  if (tipo === "gestao" && id) return await apiGestao(req, id, reg);
  if (rota === "documento" && M === "POST") {
    const b = await corpo(req, 6e6); if (new TextDecoder().decode(b.subarray(0, 5)) !== "%PDF-") throw falha(400, "Escolha um arquivo PDF.");
    const novo = crypto.randomUUID(), r = await fetch(arquivo(novo), { method: "POST", headers: { ...cab(), "Content-Type": "application/pdf" }, body: b }); if (!r.ok) throw new Error(`arquivos ${r.status}`); return { id: novo };
  }
  if (tipo === "conteudo" && Object.hasOwn(SECOES, id) && M === "PUT") {
    const v = validar(id, await json(req));
    if (id === "empresa" && !v.whatsapp) throw falha(400, "WhatsApp com DDD: preencha este campo. O site usa esse número nos formulários.");
    if (id === "eventos") await salvarEventos(v);
    await guardar("conteudo:" + id, v); return { valor: v, publicando: await publicar() };
  }
  throw falha(404, "Não encontrado.");
}
export async function rota(req) {
  const origem = req.headers.get("origin") || "", local = env("SALUS_TESTE_LOCAL") === "1" && /^http:\/\/localhost:\d+$/.test(origem);
  const cors = { Vary: "Origin", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...(ORIGENS.includes(origem) || local ? { "Access-Control-Allow-Origin": origem, "Access-Control-Allow-Headers": "authorization, content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE", "Access-Control-Max-Age": "3600" } : {}) };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const enviar = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
  try {
    const p = decodeURIComponent(new URL(req.url).pathname).replace(/^.*?\/painel-salus\//, "/").slice(1), f = /^foto\/([\w-]+)\.(jpg|png|webp)$/.exec(p);
    if (f && req.method === "GET") {
      const r = await fetch(`${raiz()}/storage/v1/object/salus-fotos/${f[1]}.${f[2]}`, { headers: cab() }); if (!r.ok) throw falha(404, "Foto não encontrada.");
      return new Response(r.body, { headers: { ...cors, "Content-Type": TIPOS[f[2]], "Cache-Control": "public, max-age=31536000, immutable" } });
    }
    const doc = /^documento\/([0-9a-f-]{36})$/.exec(p);
    if (doc && req.method === "GET") {
      if (!await logado(req)) throw falha(401, "Entre de novo para continuar."); if (!UUID.test(doc[1])) throw falha(404, "Arquivo não encontrado.");
      const r = await fetch(arquivo(doc[1]), { headers: cab() }); if (!r.ok) throw falha(404, "Arquivo não encontrado.");
      return new Response(r.body, { headers: { ...cors, "Content-Type": "application/pdf", "Content-Disposition": "attachment" } });
    }
    return enviar(await responder(req, p));
  } catch (e) { if (!e.status) console.error("painel-salus:", e.message); return enviar({ erro: e.status ? e.message : "Algo deu errado no servidor. Tente de novo." }, e.status || 500); }
}
if (import.meta.main) Deno.serve(rota);
