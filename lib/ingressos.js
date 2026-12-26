// Regras de venda: lotes, cupons, pedidos, ingressos, entrada e certificados. Valores sempre em centavos.
const cripto = require('node:crypto'), db = require('./dados'), pingou = require('./pingou');
const falha = (msg, status = 400) => Object.assign(new Error(msg), { status });
const RESERVA = 30 * 6e4, VIGIA = 3 * 864e5; // vaga guardada por 30 minutos; pagamento atrasado é procurado por 3 dias
const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const txt = (v, m) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, m);
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const novoCodigo = () => { let c; do c = [...cripto.randomBytes(12)].map(b => ALFABETO[b & 31]).join(''); while (acharIngresso(c)); return c; };
const evento = id => db.conteudo.eventos.find(e => e.id === id);
const config = id => (Object.hasOwn(db.lotes, id) && db.lotes[id]) || { lotes: [], cupons: [] };

// ---------- taxa da Pingou embutida ----------
// Tabela do site da Pingou (23/12/2026), cartão à vista. Se ela mudar, troque aqui.
const TAXAS = { pixFixo: 199, cartaoFixo: 49, cartaoPct: 3.49 };
/** Preço único para quem compra: cobre a maior taxa (Pix ou cartão) e sobe até o real inteiro. */
const comTaxa = base => base ? Math.ceil(Math.max(base + TAXAS.pixFixo, (base + TAXAS.cartaoFixo) / (1 - TAXAS.cartaoPct / 100)) / 100 - 1e-9) * 100 : 0;

// ---------- vagas ----------
const ocupa = p => p.status === 'pago' || p.status === 'devolvendo' || (p.status === 'aguardando' && Date.parse(p.vence) > Date.now());
const pedidosDe = id => db.pedidos.filter(p => p.evento.id === id);
const contar = (id, lote) => pedidosDe(id).filter(ocupa).reduce((n, p) => n + p.ingressos.filter(i => !lote || i.lote === lote).length, 0);
function vagas(ev) { return ev.vagas ? Math.max(0, ev.vagas - contar(ev.id)) : Infinity; }
function lotes(ev) {
  const livre = vagas(ev);
  return config(ev.id).lotes.map(l => {
    const restam = Math.min(livre, l.quantidade ? Math.max(0, l.quantidade - contar(ev.id, l.id)) : Infinity);
    const motivo = l.inicio && hoje() < l.inicio ? 'em breve' : l.ate && hoje() > l.ate ? 'encerrado' : restam <= 0 ? 'esgotado' : '';
    return { ...l, base: l.preco, preco: l.taxa ? comTaxa(l.preco) : l.preco, restam, motivo };
  });
}
const aberto = ev => !!(ev && ev.visivel && ev.vendas && ev.data >= hoje() && config(ev.id).lotes.length && (pingou.pronta() || config(ev.id).lotes.every(l => !l.preco)));

// ---------- lotes e cupons (painel) ----------
const data = (v, nome) => { const s = txt(v, 10); if (s && (!/^\d{4}-\d\d-\d\d$/.test(s) || Number.isNaN(Date.parse(s)))) throw falha(`${nome}: data inválida.`); return s; };
const inteiro = (v, nome, min, max) => { if (v === '' || v == null) return null; const n = Number(v); if (!Number.isInteger(n) || n < min || n > max) throw falha(`${nome}: número inválido.`); return n; };
function salvarLotes(id, b) {
  if (!evento(id)) throw falha('Evento não encontrado.', 404);
  if (!Array.isArray(b.lotes) || !Array.isArray(b.cupons) || b.lotes.length > 20 || b.cupons.length > 100) throw falha('Lista inválida ou grande demais.');
  const lotes = b.lotes.map(l => {
    const nome = txt(l.nome, 60); if (!nome) throw falha('Dê um nome para cada lote.');
    const preco = inteiro(l.preco, `Preço de "${nome}"`, 0, 1e7); if (preco === null) throw falha(`Preencha o preço de "${nome}". Use 0 para gratuito.`);
    const r = { id: typeof l.id === 'string' && /^[\w-]{1,40}$/.test(l.id) ? l.id : cripto.randomUUID(), nome, preco, quantidade: inteiro(l.quantidade, `Quantidade de "${nome}"`, 1, 1e5), inicio: data(l.inicio, nome), ate: data(l.ate, nome), meia: l.meia === true, taxa: l.taxa === true };
    if (r.inicio && r.ate && r.inicio > r.ate) throw falha(`"${nome}": o fim da venda está antes do começo.`);
    return r;
  });
  const cupons = b.cupons.map(c => {
    const codigo = txt(c.codigo, 30).toUpperCase(); if (!/^[A-Z0-9-]{3,30}$/.test(codigo)) throw falha('Cupom: use de 3 a 30 letras e números, sem espaço.');
    const tipo = c.tipo === 'valor' ? 'valor' : 'porcento', valor = inteiro(c.valor, `Desconto de ${codigo}`, 1, tipo === 'valor' ? 1e7 : 100);
    if (valor === null) throw falha(`Preencha o desconto do cupom ${codigo}.`);
    return { codigo, tipo, valor, usos: inteiro(c.usos, `Usos de ${codigo}`, 1, 1e5), ate: data(c.ate, codigo) };
  });
  if (new Set(cupons.map(c => c.codigo)).size !== cupons.length) throw falha('Há dois cupons com o mesmo código.');
  db.lotes[id] = { lotes, cupons }; db.salvar('lotes'); return db.lotes[id];
}

// ---------- preço ----------
function cupomDe(ev, codigo) {
  const c = config(ev.id).cupons.find(x => x.codigo === txt(codigo, 30).toUpperCase());
  if (!c) throw falha('Este cupom não existe.');
  if (c.ate && hoje() > c.ate) throw falha('Este cupom venceu.');
  if (c.usos && pedidosDe(ev.id).filter(p => p.cupom === c.codigo && ocupa(p)).length >= c.usos) throw falha('Este cupom já foi todo usado.');
  return c;
}
function calcular(ev, itens, codigo) {
  const lista = lotes(ev), linhas = []; let qtd = 0;
  for (const l of lista) {
    const n = Number(itens?.[l.id] || 0); if (!n) continue;
    if (!Number.isInteger(n) || n < 0) throw falha('Quantidade inválida.');
    if (l.motivo) throw falha(`${l.nome}: ${l.motivo}.`, 409);
    if (n > l.restam) throw falha(`${l.nome}: restam só ${l.restam}.`, 409);
    linhas.push({ lote: l, n }); qtd += n;
  }
  if (!qtd) throw falha('Escolha pelo menos um ingresso.');
  const max = ev.limite || 10;
  if (qtd > max) throw falha(`São no máximo ${max} ingressos por compra.`);
  if (qtd > vagas(ev)) throw falha(`Restam só ${vagas(ev)} vagas.`, 409);
  const soma = linhas.reduce((s, x) => s + x.n * x.lote.preco, 0), c = txt(codigo, 30) ? cupomDe(ev, codigo) : null;
  const desconto = c ? Math.min(soma, c.tipo === 'valor' ? c.valor : Math.round(soma * c.valor / 100)) : 0;
  return { linhas, qtd, soma, desconto, total: soma - desconto, cupom: c?.codigo || '' };
}
function documento(v) {
  const d = String(v ?? '').replace(/\D/g, ''), ig = /^(\d)\1+$/.test(d);
  const dv = (n, pesos) => { const r = pesos.reduce((s, p, i) => s + p * +n[i], 0) % 11; return r < 2 ? 0 : 11 - r; };
  if (d.length === 11 && !ig && dv(d, [10, 9, 8, 7, 6, 5, 4, 3, 2]) === +d[9] && dv(d, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]) === +d[10]) return d;
  const p = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  if (d.length === 14 && !ig && dv(d, p) === +d[12] && dv(d, [6, ...p]) === +d[13]) return d;
  throw falha('Confira o CPF ou CNPJ de quem paga.');
}

// ---------- pedidos ----------
const foto = ev => ({ id: ev.id, titulo: ev.titulo, data: ev.data });
function criar(ev, linhas, nomes, resto) {
  let k = 0; const agora = new Date();
  const p = { id: cripto.randomUUID(), chave: cripto.randomBytes(20).toString('hex'), evento: foto(ev), criado: agora.toISOString(), vence: new Date(+agora + RESERVA).toISOString(), status: 'aguardando', pagoEm: '', aviso: '', ...resto,
    ingressos: linhas.flatMap(({ lote, n }) => Array.from({ length: n }, () => ({ codigo: novoCodigo(), nome: nomes[k++], lote: lote.id, loteNome: lote.nome, meia: lote.meia, preco: lote.preco, entrou: '' }))) };
  db.pedidos.unshift(p); db.salvar('pedidos'); return p;
}
const pagar = p => { p.status = 'pago'; p.pagoEm = new Date().toISOString(); };

async function comprar(b) {
  const ev = evento(b.evento); if (!aberto(ev)) throw falha('As vendas deste evento estão fechadas.', 409);
  const c = calcular(ev, b.itens, b.cupom);
  const comprador = { nome: txt(b.nome, 100), email: txt(b.email, 160).toLowerCase(), telefone: txt(b.telefone, 30), documento: c.total ? documento(b.documento) : '' };
  if (comprador.nome.length < 3) throw falha('Escreva o nome de quem está comprando.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(comprador.email)) throw falha('Confira o e-mail.');
  const tel = comprador.telefone.replace(/\D/g, ''); if (tel.length < 10 || tel.length > 13) throw falha('Coloque o telefone com DDD.');
  const nomes = (Array.isArray(b.participantes) ? b.participantes : []).slice(0, c.qtd).map(n => txt(n, 100));
  if (nomes.length < c.qtd || nomes.some(n => n.length < 3)) throw falha('Escreva o nome completo de cada participante.');
  if (b.aceite !== true) throw falha('Marque que você leu as regras da compra.');
  const p = criar(ev, c.linhas, nomes, { origem: 'site', comprador, soma: c.soma, desconto: c.desconto, total: c.total, cupom: c.cupom, forma: c.total ? (b.forma === 'cartao' ? 'cartao' : 'pix') : 'gratis' });
  if (!c.total) { pagar(p); db.salvar('pedidos'); return p; }
  try { await cobrar(p); }
  catch (e) { // recusa certa: libera a vaga. Queda de rede: o pedido fica e a página tenta de novo com a mesma referência
    if (e.recusado || (e.http >= 400 && e.http < 500 && e.http !== 409)) { p.status = 'cancelado'; p.aviso = e.message.slice(0, 300); db.salvar('pedidos'); throw falha(e.message, 400); }
  }
  return p;
}
async function cobrar(p) {
  const r = await pingou.receber({ referencia: 'ingresso:' + p.id, forma: p.forma, valor: p.total / 100, descricao: `${p.evento.titulo} (${p.ingressos.length} ingresso${p.ingressos.length > 1 ? 's' : ''})`, pagador: { nome: p.comprador.nome, cpf: p.comprador.documento } });
  p.cobranca = { link: /^https:\/\//.test(r.link || '') ? r.link : '', pix: r.pix_copia || '', qr: /^[A-Za-z0-9+/=]+$/.test(r.pix_qr || '') ? r.pix_qr : '' };
  aplicar(p, r); db.salvar('pedidos');
}
function aplicar(p, r) {
  if (r.referencia !== 'ingresso:' + p.id || Math.round(Number(r.valor) * 100) !== p.total) throw falha('A resposta da Pingou não bate com o pedido.', 502);
  if (r.situacao === 'pago' && ['aguardando', 'expirado', 'cancelado'].includes(p.status)) {
    const ev = evento(p.evento.id);
    if (p.status !== 'aguardando' || Date.parse(p.vence) < Date.now()) { p.aviso = 'Pago depois do prazo da reserva.'; if (ev && vagas(ev) < p.ingressos.length) p.aviso += ' Passou do número de vagas: confira.'; }
    pagar(p);
  } else if ((r.situacao === 'devolvendo' || r.situacao === 'devolvido') && p.status !== r.situacao) p.status = r.situacao;
  else if ((r.situacao === 'cancelado' || r.situacao === 'recusado') && p.status === 'aguardando') p.status = 'cancelado';
}
const vistos = new Map(), indo = new Map();
/** Pergunta à Pingou como está o pagamento. Várias telas abertas viram uma pergunta só. */
function conferir(p, forcar) {
  if (!p.total || p.origem !== 'site') return Promise.resolve(p);
  if (indo.has(p.id)) return indo.get(p.id);
  if (!forcar && Date.now() - (vistos.get(p.id) || 0) < 4000) return Promise.resolve(p);
  vistos.set(p.id, Date.now());
  const f = (async () => {
    if (!p.cobranca && p.status === 'aguardando') { await cobrar(p); return p; }
    const antes = p.status + p.aviso; aplicar(p, await pingou.consultar('ingresso:' + p.id));
    if (p.status + p.aviso !== antes) db.salvar('pedidos');
    return p;
  })().finally(() => indo.delete(p.id));
  indo.set(p.id, f); return f;
}
function vencer() { let m = false; for (const p of db.pedidos) if (p.status === 'aguardando' && Date.parse(p.vence) <= Date.now()) { p.status = 'expirado'; m = true; } if (m) db.salvar('pedidos'); }
let volta = 0;
async function vigiar() {
  volta++;
  if (pingou.pronta()) for (const p of db.pedidos) {
    const novo = Date.now() - Date.parse(p.criado) < VIGIA;
    if (p.origem === 'site' && p.total && (p.status === 'aguardando' || p.status === 'devolvendo' || (novo && volta % 10 === 1 && ['expirado', 'cancelado'].includes(p.status) && p.cobranca))) await conferir(p).catch(e => console.error('Pingou:', e.message));
  }
  vencer();
}

const porChave = c => /^[a-f0-9]{40}$/.test(c) && db.pedidos.find(p => p.chave === c);
const limpar = c => String(c ?? '').toUpperCase().split(/[?/#]/).filter(Boolean).pop()?.replace(/[^A-Z0-9]/g, '') || '';
function acharIngresso(codigo) { const c = limpar(codigo); if (c.length !== 12) return null; for (const p of db.pedidos) { const i = p.ingressos.find(x => x.codigo === c); if (i) return { p, i }; } return null; }
const meus = (email, doc) => { const e = txt(email, 160).toLowerCase(), d = String(doc ?? '').replace(/\D/g, ''); return d.length < 8 ? [] : db.pedidos.filter(p => p.comprador.email === e && (p.comprador.documento === d || p.comprador.telefone.replace(/\D/g, '') === d) && ['pago', 'aguardando'].includes(p.status)); };

// ---------- painel ----------
function avulso(b) { // cortesia ou venda paga direto à Salus
  const ev = evento(b.evento); if (!ev) throw falha('Evento não encontrado.', 404);
  const nomes = String(b.nomes || '').split('\n').map(n => txt(n, 100)).filter(Boolean);
  if (!nomes.length || nomes.length > 200 || nomes.some(n => n.length < 3)) throw falha('Escreva um nome completo por linha.');
  if (nomes.length > vagas(ev)) throw falha(`Restam só ${vagas(ev)} vagas.`, 409);
  const cortesia = b.tipo !== 'direto', l = cortesia ? { id: 'cortesia', nome: 'Cortesia', preco: 0, meia: false } : lotes(ev).find(x => x.id === b.lote);
  if (!l) throw falha('Escolha o lote.');
  if (!cortesia) l.preco = l.base; // pago direto à Salus não tem taxa
  if (!cortesia && nomes.length > l.restam) throw falha(`${l.nome}: restam só ${l.restam}.`, 409);
  const soma = l.preco * nomes.length;
  const p = criar(ev, [{ lote: l, n: nomes.length }], nomes, { origem: cortesia ? 'cortesia' : 'direto', comprador: { nome: nomes[0], email: '', telefone: txt(b.telefone, 30), documento: '' }, soma, desconto: 0, total: soma, cupom: '', forma: cortesia ? 'cortesia' : 'direto' });
  pagar(p); db.salvar('pedidos'); return p;
}
async function cancelar(p) {
  if (p.origem === 'site' && p.total && p.status === 'aguardando') { await conferir(p, true).catch(() => {}); if (p.status !== 'aguardando') return p; }
  else if (p.status === 'pago' && p.origem === 'site' && p.total) throw falha('Este pedido foi pago pela Pingou: use Devolver.', 409);
  if (!['pago', 'aguardando'].includes(p.status)) throw falha('Este pedido não pode ser cancelado.', 409);
  p.status = 'cancelado'; db.salvar('pedidos'); return p;
}
async function devolver(p) {
  if (p.status !== 'pago' || p.origem !== 'site' || !p.total) throw falha('Só dá para devolver um pedido pago pela Pingou.', 409);
  aplicar(p, await pingou.devolver('ingresso:' + p.id)); db.salvar('pedidos'); return p;
}
function entrada({ codigo, evento: id, desfazer }) {
  const a = acharIngresso(codigo); if (!a) throw falha('Ingresso não encontrado.', 404);
  const { p, i } = a, quem = { nome: i.nome, lote: i.loteNome, meia: i.meia, codigo: i.codigo, evento: p.evento.titulo };
  if (id && p.evento.id !== id) return { ok: false, motivo: `Este ingresso é de outro evento: ${p.evento.titulo}.`, ...quem };
  if (p.status !== 'pago') return { ok: false, motivo: 'Este ingresso não vale: o pedido não está pago.', ...quem };
  if (desfazer) { i.entrou = ''; db.salvar('pedidos'); return { ok: true, desfeito: true, ...quem }; }
  if (i.entrou) return { ok: false, repetido: true, motivo: 'Este ingresso já entrou às ' + new Date(i.entrou).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }) + '.', ...quem };
  i.entrou = new Date().toISOString(); db.salvar('pedidos'); return { ok: true, ...quem };
}
/** Pedidos para o painel, sem os dados internos da cobrança. */
const lista = () => { vencer(); return db.pedidos.map(({ cobranca, ...p }) => p); };
module.exports = { TAXAS, comTaxa, evento, config, lotes, vagas, aberto, salvarLotes, calcular, comprar, conferir, vigiar, vencer, porChave, acharIngresso, meus, avulso, cancelar, devolver, entrada, lista, hoje, falha,
  porId: id => db.pedidos.find(p => p.id === id) };
