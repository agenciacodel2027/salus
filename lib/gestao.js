// Cadastros da gestão (clientes, propostas, contratos, dinheiro, projetos e agenda).
// Só campos desta lista são guardados. Valores em centavos. Os dados ficam só no banco, nunca no site.
const erro = m => Object.assign(new Error(m), { status: 400 });
const T = (max = 200, rot) => ({ k: 't', max, rot }), N = (max = 1e11) => ({ k: 'n', max }), DT = rot => ({ k: 'd', rot }), H = { k: 'h' }, B = { k: 'b' }, O = (...o) => ({ k: 'o', o }), ID = rot => ({ k: 'id', rot }), L = (campos, max) => ({ k: 'l', campos, max });
const ANEXOS = L({ id: ID('o arquivo'), nome: T(160), em: DT() }, 40);
const NOTAS = L({ em: T(30), texto: T(3000) }, 300);
const ITENS = L({ servico: T(160, 'o serviço'), desc: T(1000), qtd: N(9999), valor: N() }, 40);
const PARCELAS = L({ desc: T(160), venc: DT('o vencimento da parcela'), valor: N() }, 60);
const TIPOS = {
  cliente: { nome: T(160, 'o nome'), tipo: O('empresa', 'prefeitura', 'camara', 'entidade', 'pessoa'), contato: T(160), cargo: T(120), telefone: T(30), telefone2: T(30), email: T(160), doc: T(30), razao: T(200), endereco: T(300), cidade: T(120), origem: T(60), obs: T(4000), anexos: ANEXOS },
  atendimento: { clienteId: ID('o cliente'), titulo: T(200), servico: T(160), etapa: O('novo', 'conversa', 'proposta', 'fechado', 'perdido'), valor: N(), proximo: DT(), fechadoEm: DT(), notas: NOTAS },
  proposta: { clienteId: ID('o cliente'), atendimentoId: ID(), titulo: T(200, 'o título'), data: DT(), validade: DT(), status: O('rascunho', 'enviada', 'aprovada', 'recusada'), itens: ITENS, parcelas: PARCELAS, obs: T(4000) },
  contrato: { clienteId: ID('o cliente'), propostaId: ID(), titulo: T(200, 'o título'), data: DT(), inicio: DT(), fim: DT(), valor: N(), etapa: O('assinar', 'mandar', 'esperando', 'assinado', 'encerrado'), texto: T(60000), anexos: ANEXOS },
  conta: { lado: O('receber', 'pagar'), clienteId: ID(), propostaId: ID(), quem: T(200), desc: T(300, 'a descrição'), categoria: T(80), venc: DT('o vencimento'), valor: N(), paga: DT(), forma: T(40), nota: T(60), semNota: B, cancelada: B, avisos: L({ etapa: T(10), em: DT() }, 60) },
  projeto: { clienteId: ID('o cliente'), propostaId: ID(), titulo: T(200, 'o nome do projeto'), servico: T(160), status: O('andamento', 'pausado', 'concluido'), responsavel: T(120), inicio: DT(), prazo: DT(), tarefas: L({ texto: T(300), quem: T(120), prazo: DT(), feita: B }, 150), notas: NOTAS, obs: T(4000) },
  compromisso: { titulo: T(200, 'o compromisso'), tipo: O('reuniao', 'visita', 'curso', 'evento', 'outro'), clienteId: ID(), data: DT('a data'), hora: H, local: T(200), obs: T(2000), feito: B },
  config: { razao: T(200), fantasia: T(160), cnpj: T(30), endereco: T(300), telefone: T(40), representante: T(160), cargo: T(120), pix: T(160), banco: T(300), municipio: T(120), foro: T(160), servicos: L({ nome: T(160, 'o nome do serviço'), desc: T(1000), valor: N() }, 80), avisoAntes: T(1000), avisoDia: T(1000), avisoDepois: T(1000), modelo: T(40000), modeloRevisado: B },
};
const NUMERADOS = ['proposta', 'contrato', 'conta'];
const idBom = v => typeof v === 'string' && /^[\w-]{5,80}$/.test(v);
const dataBoa = v => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
function campo(c, v, nome) {
  const falta = () => { if (c.rot) throw erro(`Preencha ${c.rot}.`); };
  if (c.k === 'b') return v === true;
  if (c.k === 'o') { if (v == null || v === '') return c.o[0]; if (!c.o.includes(v)) throw erro('Opção inválida em ' + nome + '.'); return v; }
  if (c.k === 'n') { if (v == null || v === '') return 0; const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > c.max) throw erro('Confira os números: há um valor inválido.'); return n; }
  if (c.k === 'l') { if (v == null) return []; if (!Array.isArray(v) || v.length > c.max) throw erro('Lista grande demais.'); return v.map(x => objeto(c.campos, x)); }
  if (v != null && typeof v !== 'string') throw erro('Dados inválidos.');
  const s = (v || '').replace(/\u0000/g, '').trim(); if (!s) { falta(); return ''; }
  if (c.k === 'd') { if (!dataBoa(s)) throw erro('Há uma data inválida.'); return s; }
  if (c.k === 'h') { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) throw erro('Horário inválido.'); return s; }
  if (c.k === 'id') { if (!idBom(s)) throw erro('Dados inválidos.'); return s; }
  if (s.length > c.max) throw erro(`Texto grande demais (máximo de ${c.max} letras).`); return s;
}
function objeto(campos, v) { if (!v || typeof v !== 'object' || Array.isArray(v)) throw erro('Dados inválidos.'); return Object.fromEntries(Object.entries(campos).map(([n, c]) => [n, campo(c, v[n], n)])); }
function limpar(tipo, v) {
  if (!Object.hasOwn(TIPOS, tipo)) throw erro('Cadastro desconhecido.');
  const r = objeto(TIPOS[tipo], v);
  if (tipo === 'conta' && !r.valor) throw erro('Preencha o valor.');
  if (tipo === 'conta' && r.lado === 'receber' && !r.clienteId) throw erro('Escolha o cliente.');
  return r;
}
module.exports = { TIPOS, NUMERADOS, limpar, idBom };
