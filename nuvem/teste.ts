// PINGOU=file:///C:/.../supabase deno test -A --no-lock --no-check nuvem/teste.ts
import { CODIGO, fotos, git, pg, rota, semear } from "./simulado.ts";
let ses = "", ip = 1; const SITE = "https://www.somossalus.com.br";
const ch = async (r: string, m = "GET", b?: unknown, h: Record<string, string> = {}) => { const x = await rota(new Request("http://x/functions/v1/painel-salus/" + r, { method: m, headers: { origin: SITE, "x-forwarded-for": "10.0.0." + ip, ...(ses && { authorization: "Bearer " + ses }), ...h }, ...(b === undefined ? {} : { body: b instanceof Uint8Array ? b : JSON.stringify(b) }) } as RequestInit)); return { http: x.status, cab: x.headers, ...(await x.json().catch(() => ({}))) }; };
const ig = (a: unknown, b: unknown, o = "") => { if (a !== b) throw new Error(`${o}: esperado ${b}, veio ${a}`); };
const t = (nome: string, fn: () => Promise<void>) => Deno.test({ name: nome, sanitizeOps: false, sanitizeResources: false, fn });
const evNuvem = async (id: string) => (await pg.query("select * from ingressos_eventos where id = $1", [id])).rows[0];
await semear();
t("sem senha não entra em nada", async () => {
  for (const [r, m] of [["tudo", "GET"], ["conteudo/textos", "PUT"], ["foto", "POST"], ["ingressos/lista", "GET"], ["ingressos/lotes/escala-5x2", "PUT"], ["senha", "POST"], ["ingressos/avulso", "POST"]]) ig((await ch(r, m, m === "GET" ? undefined : {})).http, 401, r);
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
t("fotos: só imagem de verdade", async () => { ig((await ch("foto", "POST", new TextEncoder().encode("<script>alert(1)</script>"))).http, 400); const r = await ch("foto", "POST", new Uint8Array([255, 216, 255, 1, 2])); ig(r.http, 200, r.erro); ig(fotos.size, 1); ig((await ch(r.foto.slice(1).replace("fotos", "foto"))).http, 200); });
t("outros sites não são liberados", async () => { ig((await ch("estado", "GET", undefined, { origin: "https://mau.example" })).cab.get("access-control-allow-origin"), null); ig((await ch("estado")).cab.get("access-control-allow-origin"), SITE); });
t("trocar a senha derruba as sessões; sair funciona; força bruta trava", async () => {
  const velha = ses; ig((await ch("senha", "POST", { atual: "errada-errada", nova: "senha-de-teste-2" })).http, 403); const r = await ch("senha", "POST", { atual: "senha-de-teste-1", nova: "senha-de-teste-2" }); ig(r.http, 200, r.erro);
  ses = velha; ig((await ch("tudo")).http, 401); ses = r.sessao; ig((await ch("sair", "POST", {})).ok, true); ig((await ch("tudo")).http, 401); ses = ""; ip = 9;
  for (let i = 0; i < 8; i++) ig((await ch("entrar", "POST", { senha: "chute-numero-" + i })).http, 403); ig((await ch("entrar", "POST", { senha: "senha-de-teste-2" })).http, 429); ip = 10; ig((await ch("entrar", "POST", { senha: "senha-de-teste-2" })).ok, true);
});
