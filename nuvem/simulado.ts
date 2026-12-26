// Banco em memória, vendas e fotos simuladas: testa o painel online sem rede. Usa o simulado da Pingou.
const P = Deno.env.get("PINGOU")!; // pasta supabase da Pingou, como file:///C:/...
export const { pg, hash, CHAVE, pagarTudo } = await import(P + "/testes/simulado.ts");
const apps = await import(P + "/functions/apps/index.ts");
await pg.exec("reset role; create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);");
await pg.exec(await Deno.readTextFile(new URL("./banco.sql", import.meta.url)));
export const CODIGO = "codigo1234";
await pg.query("insert into public.salus_painel (nome, valor) values ('ativacao', to_jsonb($1::text))", [await hash(CODIGO)]);
await pg.exec("set role service_role");
Deno.env.set("SALUS_CHAVE", CHAVE); Deno.env.set("SALUS_GITHUB_TOKEN", "teste"); Deno.env.set("SALUS_TESTE_LOCAL", "1");
export const fotos = new Map<string, Uint8Array>(), git = { n: 0 }, base = globalThis.fetch;
globalThis.fetch = (async (alvo: string, init: RequestInit = {}) => {
  const u = new URL(String(alvo));
  if (u.host === "api.github.com") { git.n++; return new Response(null, { status: 204 }); }
  if (u.host === "banco" && u.pathname.startsWith("/functions/v1/apps/")) return await apps.rota(new Request("http://x" + u.pathname.slice(13), init));
  if (u.host === "banco" && u.pathname.startsWith("/storage/")) {
    const n = u.pathname.split("/").at(-1)!; if (init.method === "POST") { fotos.set(n, init.body as Uint8Array); return new Response("{}"); }
    return fotos.has(n) ? new Response(fotos.get(n)! as BodyInit) : new Response("{}", { status: 404 });
  }
  if (u.host === "banco" && u.pathname.includes("/rpc/salus_") && init.body) { // jsonb vai como texto
    const b = JSON.parse(String(init.body)), ks = Object.keys(b), n = u.pathname.split("/").at(-1);
    const r = await pg.query(`select public.${n}(${ks.map((k, i) => `${k} => $${i + 1}${["p_senha", "p_valor"].includes(k) ? "::text::jsonb" : ""}`)}) r`, ks.map((k) => ["p_senha", "p_valor"].includes(k) ? JSON.stringify(b[k]) : b[k]));
    return new Response(JSON.stringify(r.rows[0].r));
  }
  return await base(alvo, init);
}) as typeof fetch;
export const { rota } = await import("./pronto/index.ts");
await rota(new Request("http://x/painel-salus/estado"));
const app = { "x-app": "salus", "x-chave": CHAVE };
export const semear = () => apps.rota(new Request("http://x/apps/ingressos-painel/evento", { method: "POST", headers: app, body: JSON.stringify({ evento: { id: "escala-5x2", titulo: "Seminário", data: "2027-01-13", vagas: 55, visivel: true }, vendas: true, cupons: [], lotes: [{ id: "ingresso", nome: "1º lote", preco: 7900, base: 7500, quantidade: 25, inicio: "", ate: "", meia: false }] }) }));
if (import.meta.main) { await semear(); Deno.serve({ port: 8787 }, rota); }
