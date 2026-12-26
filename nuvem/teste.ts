// PINGOU=file:///C:/.../supabase deno test -A --no-lock --no-check nuvem/teste.ts
import { CODIGO, fotos, git, pg, rota, semear } from "./simulado.ts";
let ses = "", ip = 1; const SITE = "https://www.somossalus.com.br";
const ch = async (r: string, m = "GET", b?: unknown, h: Record<string, string> = {}) => { const x = await rota(new Request("http://x/functions/v1/painel-salus/" + r, { method: m, headers: { origin: SITE, "x-forwarded-for": "10.0.0." + ip, ...(ses && { authorization: "Bearer " + ses }), ...h }, ...(b === undefined ? {} : { body: b instanceof Uint8Array ? b : JSON.stringify(b) }) } as RequestInit)); return { http: x.status, cab: x.headers, ...(await x.json().catch(() => ({}))) }; };
const ig = (a: unknown, b: unknown, o = "") => { if (a !== b) throw new Error(`${o}: esperado ${b}, veio ${a}`); };
const t = (nome: string, fn: () => Promise<void>) => Deno.test({ name: nome, sanitizeOps: false, sanitizeResources: false, fn });
const evNuvem = async (id: string) => (await pg.query("select * from ingressos_eventos where id = $1", [id])).rows[0];
await semear();
t("sem senha não entra em nada", async () => {
  for (const [r, m] of [["tudo", "GET"], ["conteudo/textos", "PUT"], ["foto", "POST"], ["ingressos/lista", "GET"], ["ingressos/lotes/escala-5x2", "PUT"], ["senha", "POST"], ["ingressos/avulso", "POST"], ["gestao", "GET"], ["gestao/cliente/cliente-01", "PUT"], ["gestao/cliente/cliente-01", "DELETE"], ["documento", "POST"], ["documento/00000000-0000-4000-8000-000000000000", "GET"], ["documento/00000000-0000-4000-8000-000000000000/", "GET"]]) ig((await ch(r, m, m === "GET" ? undefined : {})).http, 401, r);
  ig((await ch("entrar", "POST", { senha: "qualquer-uma" })).http, 403);
});
t("ativação: código certo, uma vez só", async () => {
  ig((await ch("ativar", "POST", { codigo: "errado", senha: "senha-de-teste-1" })).http, 403); ig((await ch("ativar", "POST", { codigo: CODIGO, senha: "curta" })).http, 400);
  const r = await ch("ativar", "POST", { codigo: CODIGO, senha: "senha-de-teste-1" }); ig(r.http, 200, r.erro); ses = r.sessao;
  ig((await ch("ativar", "POST", { codigo: CODIGO, senha: "outra-senha-22" })).http, 409); ig((await ch("estado")).logado, true);
});
t("painel lê tudo e o lote real", async () => { const d = await ch("tudo"); ig(d.http, 200, d.erro); ig(d.erroVendas, ""); ig(d.lotes["escala-5x2"].lotes[0].preco, 7500); ig(d.lotes["escala-5x2"].lotes[0].taxa, true); ig(d.lotes["escala-5x2"].lotes[0].quantidade, 25); });
t("salvar texto muda o público e chama o GitHub", async () => {
  const d = await ch("tudo"), n = git.n, r = await ch("conteudo/textos", "PUT", { ...d.conteudo.textos, chamada: "Frase <b>nova</b>" }); ig(r.publicando, true, r.erro); ig(git.n, n + 1);
  ig((await ch("publico")).conteudo.textos.chamada, "Frase <b>nova</b>"); ig((await ch("conteudo/empresa", "PUT", { ...d.conteudo.empresa, whatsapp: "" })).http, 400); ig((await ch("conteudo/senha", "PUT", {})).http, 404);
});
t("eventos: mudar data preserva o lote; remover fecha a venda; escondido não vaza", async () => {
  const evs = (await ch("tudo")).conteudo.eventos; let r = await ch("conteudo/eventos", "PUT", [{ ...evs[0], hora: "20h" }, { titulo: "Secreto", data: "2099-01-01", visivel: false }]); ig(r.http, 200, r.erro);
  let e = await evNuvem("escala-5x2"); ig(e.dados.hora, "20h"); ig(e.lotes[0].preco, 7900); ig(e.lotes[0].base, 7500); ig(e.lotes[0].quantidade, 25); ig(e.vendas, true);
  ig((await ch("publico")).conteudo.eventos.length, 1);
  r = await ch("conteudo/eventos", "PUT", [r.valor[1]]); ig(r.http, 200, r.erro); e = await evNuvem("escala-5x2"); ig(e.vendas, false); r = await ch("conteudo/eventos", "PUT", evs); ig(r.http, 200, r.erro); ig((await evNuvem("escala-5x2")).vendas, true);
});
t("lotes, cortesia, entrada e senha da porta", async () => {
  const l = (await ch("tudo")).lotes["escala-5x2"]; let r = await ch("ingressos/lotes/escala-5x2", "PUT", { ...l, lotes: [{ ...l.lotes[0], quantidade: 30 }] }); ig(r.http, 200, r.erro); ig((await evNuvem("escala-5x2")).lotes[0].preco, 7900); ig((await evNuvem("escala-5x2")).lotes[0].quantidade, 30);
  const ps = Object.values(await ch("ingressos/avulso", "POST", { evento: "escala-5x2", tipo: "cortesia", nomes: "Ana Teste" })).find((x) => (x as any)?.ingressos) as any; ig(ps.status, "pago");
  ig((await ch("ingressos/entrada", "POST", { codigo: ps.ingressos[0].codigo, evento: "escala-5x2" })).ok, true); ig((await ch("ingressos/entrada", "POST", { codigo: ps.ingressos[0].codigo, evento: "escala-5x2" })).ok, false);
  r = await ch("ingressos/porta/escala-5x2", "POST", {}); ig(/^.{4}-.{4}-.{4}$/.test(r.senha), true);
});
t("devolver: sem a taxa mostra o valor antes; o normal devolve tudo", async () => {
  const P = Deno.env.get("PINGOU")!, { rota: loja } = await import(P + "/functions/apps/index.ts"), { asaas } = await import(P + "/testes/simulado.ts");
  const comprar = async () => { const r = await (await loja(new Request("http://x/apps/ingressos/salus/comprar", { method: "POST", headers: { origin: SITE }, body: JSON.stringify({ evento: "escala-5x2", itens: { ingresso: 1 }, nome: "Maria Teste", email: "m@exemplo.test", telefone: "34999990000", documento: "52998224725", participantes: ["Maria Teste"], aceite: true, forma: "pix", teste: true }) }))).json(); ig(r.ok, true, r.erro);
    const p = Object.values(await ch("ingressos/lista")).find((x) => (x as any)?.chave === r.chave) as any, pay = [...asaas.pagamentos.values()].find((x: any) => x.externalReference.endsWith(p.id)) as any; pay.status = "RECEIVED"; pay.netValue = 77.01; await ch(`ingressos/pedido/${p.id}/conferir`, "POST", {}); return { p, pay }; };
  const achar = (r: any, id: string) => Object.values(r).find((x) => (x as any)?.id === id) as any;
  const a = await comprar(), rota1 = `ingressos/pedido/${a.p.id}/devolver`; let r = await ch(rota1, "POST", { sem_taxa: true, so_ver: true }); ig(r.devolver, 7701, r.erro); ig(a.pay.refunds, undefined);
  r = await ch(rota1, "POST", { sem_taxa: true, confirmado: 7701 }); ig(achar(r, a.p.id)?.status, "devolvido", r.erro); ig(a.pay.refunds[0].value, 77.01);
  const b = await comprar(); r = await ch(`ingressos/pedido/${b.p.id}/devolver`, "POST", {}); ig(achar(r, b.p.id)?.status, "devolvido", r.erro); ig(b.pay.status, "REFUNDED"); ig(b.pay.refunds, undefined);
});
t("fotos: só imagem de verdade", async () => { ig((await ch("foto", "POST", new TextEncoder().encode("<script>alert(1)</script>"))).http, 400); const r = await ch("foto", "POST", new Uint8Array([255, 216, 255, 1, 2])); ig(r.http, 200, r.erro); ig(fotos.size, 1); ig((await ch(r.foto.slice(1).replace("fotos", "foto"))).http, 200); });
t("gestão: cria, numera, protege e não vaza para o site", async () => {
  const p = (tipo: string, id: string, b: unknown) => ch(`gestao/${tipo}/${id}`, "PUT", b); const ano = new Date().getFullYear();
  ig((await p("cliente", "cli-00001", { nome: " " })).http, 400); ig((await p("cliente", "x", { nome: "A" })).http, 404); ig((await p("nada", "cli-00001", {})).http, 404); ig((await p("cliente", "cli-00001", { nome: "A", em: "2026-01-01" })).http, 409);
  let c = await p("cliente", "cli-00001", { nome: "Padaria Segredo", tipo: "empresa", hash: "intruso" }); ig(c.http, 200, c.erro); ig(c.hash, undefined); ig(c.tipoReg, "cliente");
  ig((await p("cliente", "cli-00001", { nome: "Outra" })).http, 409, "criar por cima"); const c2 = await p("cliente", "cli-00001", { ...c, cidade: "Coromandel" }); ig(c2.http, 200, c2.erro); ig(c2.cidade, "Coromandel");
  ig((await p("cliente", "cli-00001", { ...c, cidade: "Velha" })).http, 409, "versão velha"); c = c2;
  const pr = await p("proposta", "prop-0001", { clienteId: c.id, titulo: "Mentoria", itens: [{ servico: "Mentorias", qtd: 2, valor: 50000 }], numero: "999/9999" }); ig(pr.numero, "001/" + ano, pr.erro);
  const pr2 = await p("proposta", "prop-0002", { clienteId: c.id, titulo: "Curso" }); ig(pr2.numero, "002/" + ano); ig((await p("proposta", "prop-0001", { ...pr, numero: "7" })).numero, "001/" + ano);
  ig((await ch("gestao/proposta/prop-0002", "DELETE")).ok, true); ig((await p("proposta", "prop-0003", { clienteId: c.id, titulo: "Outra" })).numero, "003/" + ano, "número não repete");
  ig((await ch("gestao/cliente/cli-00001", "DELETE")).http, 409, "cliente em uso");
  for (const b of [{ venc: "2027-02-31", valor: 1 }, { venc: "2027-01-10", valor: -1 }, { venc: "2027-01-10", valor: 1.5 }, { venc: "2027-01-10", valor: 0 }, { venc: "", valor: 10 }]) ig((await p("conta", "conta-001", { lado: "receber", clienteId: c.id, desc: "x", ...b })).http, 400, JSON.stringify(b));
  const k = await p("conta", "conta-001", { lado: "receber", clienteId: c.id, desc: "Parcela", venc: "2027-01-10", valor: 10000 }); ig(k.numero, "001/" + ano, k.erro); ig((await p("conta", "conta-002", { lado: "pagar", quem: "Aluguel", desc: "Sala", venc: "2027-01-10", valor: 5 })).numero, undefined);
  ig((await ch("gestao/config/geral", "DELETE")).http, 200); ig((await p("config", "geral", { pix: "x" })).http, 200); ig((await ch("gestao/config/geral", "DELETE")).http, 400);
  const pub = JSON.stringify(await ch("publico")); ig(/Padaria Segredo|cli-00001|prop-0001|conta-001/.test(pub), false, "vazou"); ig((await ch("tudo")).gestao.length, 6);
  const rs = await Promise.all([1, 2, 3, 4].map((i) => p("contrato", "contr-00" + i, { clienteId: c.id, titulo: "C" + i }))); ig(new Set(rs.map((r) => r.numero)).size, 4, "números ao mesmo tempo");
});
t("gestão: mais de mil cadastros aparecem todos", async () => {
  await pg.exec("insert into public.salus_painel (nome, valor) select 'gestao:compromisso:massa-' || i, '{}'::jsonb from generate_series(1, 2100) i"); ig((await ch("gestao")).gestao.length, 2110); await pg.exec("delete from public.salus_painel where nome like 'gestao:compromisso:massa-%'");
});
t("documentos: só PDF, só com senha, some junto com o cadastro", async () => {
  const n = fotos.size; ig((await ch("documento", "POST", new TextEncoder().encode("<html>"))).http, 400); const d = await ch("documento", "POST", new TextEncoder().encode("%PDF-1.7 teste")); ig(d.http, 200, d.erro); ig(fotos.size, n + 1);
  const guarda = ses; ses = ""; ig((await ch("documento/" + d.id)).http, 401); ig((await ch("foto/doc-" + d.id + ".pdf")).http, 401); ses = guarda; const x = await rota(new Request("http://x/functions/v1/painel-salus/documento/" + d.id, { headers: { authorization: "Bearer " + ses } })); ig(await x.text(), "%PDF-1.7 teste");
  const c = await ch("gestao/cliente/cli-doc01", "PUT", { nome: "Com arquivo", anexos: [{ id: d.id, nome: "a.pdf" }] }); ig(c.http, 200, c.erro); ig((await ch("gestao/cliente/cli-doc01", "DELETE")).ok, true); ig(fotos.size, n);
});
t("outros sites não são liberados", async () => { ig((await ch("estado", "GET", undefined, { origin: "https://mau.example" })).cab.get("access-control-allow-origin"), null); ig((await ch("estado")).cab.get("access-control-allow-origin"), SITE); });
t("trocar a senha derruba as sessões; sair funciona; força bruta trava", async () => {
  const velha = ses; ig((await ch("senha", "POST", { atual: "errada-errada", nova: "senha-de-teste-2" })).http, 403); const r = await ch("senha", "POST", { atual: "senha-de-teste-1", nova: "senha-de-teste-2" }); ig(r.http, 200, r.erro);
  ses = velha; ig((await ch("tudo")).http, 401); ses = r.sessao; ig((await ch("sair", "POST", {})).ok, true); ig((await ch("tudo")).http, 401); ses = ""; ip = 9;
  for (let i = 0; i < 8; i++) ig((await ch("entrar", "POST", { senha: "chute-numero-" + i })).http, 403); ig((await ch("entrar", "POST", { senha: "senha-de-teste-2" })).http, 429); ip = 10; ig((await ch("entrar", "POST", { senha: "senha-de-teste-2" })).ok, true);
});
