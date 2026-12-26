// Conversa com a Pingou (função "apps"): receber, consultar e devolver. A chave fica só em dados/segredos.json.
const db = require('./dados');
// Pagamento de mentira, só para testar neste computador: PAGAMENTO_TESTE=1. Não funciona na hospedagem nem com a Pingou ligada.
const teste = () => process.env.PAGAMENTO_TESTE === '1' && process.env.CONFIAR_PROXY !== '1' && !db.segredos.pingou;
const ligada = () => !!db.segredos.pingou;
const falha = (msg, extra = {}) => Object.assign(new Error(msg), { status: 502, ...extra });

async function chamar(rota, corpo, c = db.segredos.pingou) {
  if (!c) throw falha('O pagamento ainda não está ligado.', { status: 503 });
  let r, d;
  try {
    r = await fetch(`${c.url}/${rota}`, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000), headers: { 'Content-Type': 'application/json', 'x-app': c.app, 'x-chave': c.chave }, body: JSON.stringify(corpo) });
    d = await r.json();
  } catch { throw falha('A Pingou não respondeu. Tente de novo em instantes.'); }
  if (!r.ok || !d.ok) throw falha(d.erro || 'A Pingou não aceitou o pedido.', { recusado: d.recusado === true, http: r.status });
  return d;
}

const simulados = new Map(); // só no modo de teste
function simular(rota, b) {
  if (rota === 'receber' && !simulados.has(b.referencia)) simulados.set(b.referencia, { referencia: b.referencia, valor: b.valor, forma: b.forma, situacao: 'aguardando', link: null });
  const m = simulados.get(b.referencia); if (!m) throw falha('Operação não encontrada.', { http: 404 });
  if (rota === 'devolver') m.situacao = 'devolvido';
  return { ok: true, ...m, ...(rota === 'receber' && { pix_copia: 'PAGAMENTO-DE-TESTE-NAO-PAGUE', pix_qr: null }) };
}
const usar = (rota, corpo) => teste() ? simular(rota, corpo) : chamar(rota, corpo);

async function conectar({ url, app, chave }) {
  let u; try { u = new URL(String(url || '').trim()); } catch { throw falha('Endereço da Pingou inválido.', { status: 400 }); }
  if (u.protocol !== 'https:' || u.username || u.search) throw falha('O endereço da Pingou precisa começar com https://', { status: 400 });
  const c = { url: (u.origin + u.pathname).replace(/\/+$/, ''), app: String(app || '').trim().toLowerCase(), chave: String(chave || '').trim() };
  if (!/^[a-z0-9-]{2,48}$/.test(c.app) || c.chave.length < 32) throw falha('Confira o código e a chave da Pingou.', { status: 400 });
  await chamar('extrato', {}, c); // só guarda se a Pingou aceitar
  c.nuvem = await chamar('ingressos-painel/lista', {}, c).then(d => Array.isArray(d.pedidos), () => false); // a venda pelo site do GitHub já existe lá?
  db.segredos.pingou = c; db.salvar('segredos');
}
const desconectar = () => { delete db.segredos.pingou; db.salvar('segredos'); };
const estado = () => ({ ligada: ligada(), teste: teste(), app: db.segredos.pingou?.app || '', url: db.segredos.pingou?.url || '', nuvem: !!db.segredos.pingou?.nuvem });
module.exports = { chamar, pronta: () => ligada() || teste(), teste, estado, conectar, desconectar,
  receber: b => usar('receber', b), consultar: ref => usar('consultar', { tipo: 'entrada', referencia: ref }), devolver: ref => usar('devolver', { referencia: ref }),
  simularPago: ref => { const m = teste() && simulados.get(ref); if (m) m.situacao = 'pago'; return !!m; } };
