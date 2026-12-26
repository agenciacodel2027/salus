// Telas da gestão: clientes, propostas, contratos, dinheiro, projetos e agenda. Usa as funções de painel.js e ingressos.js.
// Os dados ficam só na nuvem da Salus (banco fechado), nunca no site.
const hojeISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const dataBR = d => d ? d.split('-').reverse().join('/') : '';
const maisDias = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const maisMeses = (d, n) => { const [a, m, dia] = d.split('-').map(Number), fim = new Date(Date.UTC(a, m - 1 + n + 1, 0)); return `${fim.toISOString().slice(0, 7)}-${String(Math.min(dia, fim.getUTCDate())).padStart(2, '0')}`; };
const diasAte = d => Math.round((Date.parse(d) - Date.parse(hojeISO())) / 864e5);
const quandoE = d => { const n = diasAte(d); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n < 0 ? `há ${-n} dias` : `em ${n} dias`; };
const porExtenso = d => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const novoId = () => crypto.randomUUID(), soma = (l, f) => l.reduce((s, x) => s + (f(x) || 0), 0);
const G = tipo => (D.gestao || []).filter(x => x.tipoReg === tipo), acha = id => id && (D.gestao || []).find(x => x.id === id);
const cliente = id => acha(id) || { nome: '(sem cliente)', telefone: '' };
const primeiro = n => (n || '').trim().split(/\s+/)[0] || '';
const contem = (q, ...t) => !q || t.join(' ').toLowerCase().includes(q.toLowerCase().trim());

const TIPO_CLI = { empresa: 'Empresa', prefeitura: 'Prefeitura', camara: 'Câmara municipal', entidade: 'Entidade ou associação', pessoa: 'Pessoa' };
const ETAPA = { novo: 'Novo', conversa: 'Em conversa', proposta: 'Proposta', fechado: 'Fechado', perdido: 'Perdido' };
const ST_PROP = { rascunho: 'Rascunho', enviada: 'Enviada', aprovada: 'Aprovada', recusada: 'Recusada' };
const ST_CONT = { assinar: 'Revisar e assinar', mandar: 'Mandar ao cliente', esperando: 'Esperando o cliente', assinado: 'Assinado pelos dois', encerrado: 'Encerrado' };
const ST_PROJ = { andamento: 'Em andamento', pausado: 'Pausado', concluido: 'Concluído' };
const T_AG = { reuniao: 'Reunião', visita: 'Visita', curso: 'Curso ou palestra', evento: 'Evento', outro: 'Outro' };
const FORMAS = ['', 'Pix', 'Transferência', 'Boleto', 'Cartão', 'Dinheiro', 'Outro'];
const PASSOS = ['Conversa inicial e levantamento', 'Diagnóstico', 'Plano de ação', 'Execução com a equipe', 'Acompanhamento', 'Relatório final e avaliação'];
const situacao = c => c.cancelada ? 'cancelada' : c.paga ? 'paga' : c.venc < hojeISO() ? 'vencida' : 'aberta';
const ST_CONTA = { cancelada: 'Cancelada', paga: 'Paga', vencida: 'Vencida', aberta: 'Em aberto' };
const totalProp = p => soma(p.itens, i => i.qtd * i.valor);
const AVISOS = {
  avisoAntes: 'Olá, {nome}! Tudo bem? Aqui é da {salus}. Passando para lembrar que a fatura {numero} ({descricao}), de {valor}, vence em {vencimento}.{pix} Qualquer dúvida, é só chamar. Obrigado!',
  avisoDia: 'Olá, {nome}! Aqui é da {salus}. A fatura {numero} ({descricao}), de {valor}, vence hoje.{pix} Depois é só mandar o comprovante por aqui. Obrigado!',
  avisoDepois: 'Olá, {nome}! Aqui é da {salus}. Não localizamos o pagamento da fatura {numero} ({descricao}), de {valor}, que venceu em {vencimento}. Se já pagou, pode desconsiderar e mandar o comprovante por aqui.{pix} Obrigado!',
};
const MODELO = `CONTRATO DE PRESTAÇÃO DE SERVIÇOS Nº {numero}

CONTRATADA: {salus_razao}, CNPJ {salus_cnpj}, com sede em {salus_endereco}, representada por {salus_representante}.

CONTRATANTE: {cliente}, {cliente_doc}, com endereço em {cliente_endereco}, representada por {cliente_contato}.

As partes combinam o seguinte:

Cláusula 1ª. Do objeto
A CONTRATADA prestará à CONTRATANTE os serviços abaixo:
{servicos}
Serviços fora desta lista serão combinados e orçados à parte.

Cláusula 2ª. Do prazo
O trabalho começa em {inicio} e termina em {fim}. As partes podem mudar as datas por acordo escrito, inclusive por WhatsApp ou e-mail.

Cláusula 3ª. Do valor e do pagamento
O valor total é de {valor}, pago desta forma:
{parcelas}
O atraso gera multa de 2%, juros de 1% ao mês e correção pelo IPCA.

Cláusula 4ª. Das obrigações da CONTRATADA
Prestar os serviços com zelo e qualificação técnica, cumprir as datas combinadas e manter a CONTRATANTE informada sobre o andamento.

Cláusula 5ª. Das obrigações da CONTRATANTE
Fornecer as informações e os documentos necessários, indicar uma pessoa responsável, garantir a participação da equipe e pagar nas datas combinadas.

Cláusula 6ª. Da natureza do serviço
A consultoria orienta e capacita. As decisões e a aplicação das recomendações cabem à CONTRATANTE, e a CONTRATADA não garante um resultado econômico específico.

Cláusula 7ª. Do sigilo e dos dados pessoais
As partes guardam sigilo sobre as informações recebidas, mesmo depois do fim do contrato, e tratam dados pessoais conforme a Lei nº 13.709/2018 (LGPD), só para executar este contrato.

Cláusula 8ª. Do material
Apostilas, métodos e apresentações da CONTRATADA são para uso interno da CONTRATANTE. Cópia ou repasse a terceiros depende de autorização escrita.

Cláusula 9ª. Da remarcação e do encerramento
Encontros podem ser remarcados com aviso de 48 horas. Qualquer parte pode encerrar o contrato com aviso escrito de 30 dias, e os serviços já prestados são pagos.

Cláusula 10ª. Do foro
Fica eleito o foro da Comarca de {foro}.

{municipio}, {data}.`;

/** Dados usados nos documentos: o que não foi preenchido em Ajustes vem dos Dados da empresa do site. */
function config() {
  const c = G('config')[0] || {}, e = D.conteudo.empresa, ou = (a, b) => a || b || '';
  return { ...c, razao: ou(c.razao, e.nome), fantasia: ou(c.fantasia, e.nome), cnpj: ou(c.cnpj, e.cnpj), endereco: ou(c.endereco, [e.endereco, e.cidade].filter(Boolean).join(', ')), telefone: ou(c.telefone, e.whatsapp), municipio: ou(c.municipio, e.cidade), foro: ou(c.foro, e.cidade),
    servicos: c.servicos || D.conteudo.servicos.map(s => ({ nome: s.titulo, desc: s.texto, valor: 0 })), ...Object.fromEntries(Object.entries(AVISOS).map(([k, v]) => [k, c[k] || v])), modelo: c.modelo || MODELO, modeloRevisado: c.modeloRevisado === true };
}
const trocarCampos = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m);
async function salvarG(tipo, o) {
  const { tipoReg, id = novoId(), ...dados } = o, r = await api(`gestao/${tipo}/${id}`, 'PUT', dados), i = D.gestao.findIndex(x => x.id === id && x.tipoReg === tipo);
  if (i < 0) D.gestao.push(r); else D.gestao[i] = r; return r;
}
async function apagarG(o) { await api(`gestao/${o.tipoReg}/${o.id}`, 'DELETE'); D.gestao = D.gestao.filter(x => x !== o && !(x.id === o.id && x.tipoReg === o.tipoReg)); }
const recarregarG = async () => { D.gestao = (await api('gestao')).gestao; };

// ---------- peças de tela ----------
const selo = (t, cor) => el('span', { className: 'selo ' + (cor || '') }, t);
const COR = { fechado: 'bom', aprovada: 'bom', assinado: 'bom', paga: 'bom', concluido: 'bom', vencida: 'mau', perdido: 'mau', recusada: 'mau', enviada: 'azul', esperando: 'azul', proposta: 'azul', andamento: 'azul', assinar: 'ocre', mandar: 'ocre' };
const linha = (tit, sub, dir, st, abrir) => el('button', { type: 'button', className: 'linha', onclick: abrir }, el('span', { className: 'l1' }, el('b', {}, tit), sub && el('small', {}, sub)), el('span', { className: 'l2' }, dir && el('b', {}, dir), st));
const vazio = (t, ...b) => el('div', { className: 'vazio' }, el('p', {}, t), ...b);
const cartao = (n, r, abrir, cor) => el(abrir ? 'button' : 'div', { className: 'kpi ' + (cor || ''), ...(abrir && { type: 'button', onclick: abrir }) }, el('span', {}, r), el('b', {}, String(n)));
const bloco = (t, acao, ...f) => el('section', { className: 'bloco' }, el('header', {}, el('h2', {}, t), acao), ...f);
const procura = (rot, mudar) => el('input', { type: 'search', placeholder: rot, 'aria-label': rot, oninput: ev => mudar(ev.target.value) });
const fichas = (ops, atual, mudar) => el('div', { className: 'fichas', role: 'group', 'aria-label': 'Filtrar' }, ops.map(([k, r, n]) => el('button', { type: 'button', 'aria-pressed': String(k === atual), onclick: () => mudar(k) }, r, n ? el('i', {}, String(n)) : null)));
const zap = (tel, txt, rot = 'Mandar no WhatsApp', depois) => { const u = zapDe(tel || '', txt); return u ? el('a', { className: 'bt', href: u, target: '_blank', rel: 'noopener', onclick: depois }, rot) : el('small', {}, 'Sem WhatsApp no cadastro do cliente.'); };
const atualizar = () => el('button', { type: 'button', onclick: tentar(async () => { await recarregarG(); desenhar(); avisar('Atualizado.'); }) }, 'Atualizar');

let volta = null;
function fecharGaveta(forcar) {
  const g = document.getElementById('gaveta'); if (!g) return true;
  if (!forcar && sujo && !confirm('Há alterações sem salvar. Fechar mesmo assim?')) return false;
  sujo = false; g.remove(); document.body.classList.remove('presa'); volta?.isConnected && volta.focus(); volta = null; return true;
}
/** Janela lateral de cadastro. */
function gaveta(titulo, corpo, botoes) {
  if (!fecharGaveta()) return; volta = document.activeElement;
  const x = el('button', { type: 'button', className: 'fechar', 'aria-label': 'Fechar', onclick: () => fecharGaveta() }, '×');
  const caixa = el('div', { className: 'gaveta', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo }, el('header', {}, el('h2', {}, titulo), x), el('div', { className: 'gcorpo' }, corpo), el('footer', {}, botoes));
  document.body.append(el('div', { id: 'gaveta', onmousedown: ev => { if (ev.target.id === 'gaveta') fecharGaveta(); } }, caixa)); document.body.classList.add('presa'); sujo = false; x.focus();
}
addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { if (document.getElementById('folha')) fecharFolha(); else fecharGaveta(); }
  const g = document.getElementById('gaveta'); if (ev.key !== 'Tab' || !g || document.getElementById('folha')) return;
  const f = [...g.querySelectorAll('button,a[href],input,select,textarea,summary')].filter(e => !e.disabled && e.offsetParent), a = document.activeElement;
  if (ev.shiftKey && a === f[0]) { ev.preventDefault(); f.at(-1).focus(); } else if (!ev.shiftKey && a === f.at(-1)) { ev.preventDefault(); f[0].focus(); }
});
const din = c => c ? (c / 100).toFixed(2).replace('.', ',') : '';
/** Campo de dinheiro: a pessoa digita em reais, o cadastro guarda em centavos. Texto errado impede salvar. */
function dinheiro(rot, o, k, mudou, semRotulo) {
  const i = el('input', { inputMode: 'decimal', value: din(o[k]), placeholder: '0,00', 'aria-label': rot, className: 'dinheiro', oninput: () => { sujo = true; try { o[k] = centavos(i.value) || 0; i.setCustomValidity(''); } catch (e) { i.setCustomValidity(e.message); } i.classList.toggle('ruim', !i.validity.valid); mudou?.(); } });
  return semRotulo ? i : el('label', {}, rot, i);
}
const conferirCampos = () => { const r = document.querySelector('#gaveta .ruim, main .ruim'); if (r) { r.focus(); throw new Error('Preço inválido. Exemplo: 1.500,00'); } };
const camposG = (o, defs) => el('div', { className: 'campos' }, defs.map(d => Array.isArray(d) ? campoDe({ nome: d[0], rotulo: d[1], tipo: d[2] || 'texto', ...d[3] }, o) : d));
const ops = m => ({ opcoes: Object.entries(m) });
function escolheCliente(o, obrig = true) {
  const s = el('select', { onchange: ev => { if (ev.target.value === '+') { ev.target.value = o.clienteId || ''; novo.hidden = false; nome.focus(); } else { o.clienteId = ev.target.value; sujo = true; } } });
  const encher = () => s.replaceChildren(el('option', { value: '' }, obrig ? 'Escolha' : 'Nenhum'), ...G('cliente').sort((a, b) => a.nome.localeCompare(b.nome)).map(c => el('option', { value: c.id, selected: c.id === o.clienteId }, c.nome)), el('option', { value: '+' }, 'Cadastrar cliente novo'));
  const nome = el('input', { placeholder: 'Nome da empresa, órgão ou pessoa', 'aria-label': 'Nome do cliente novo', maxLength: 160 }), tel = el('input', { type: 'tel', placeholder: 'WhatsApp com DDD', 'aria-label': 'WhatsApp do cliente novo', maxLength: 30 });
  const novo = el('div', { className: 'campos largo mini', hidden: true }, nome, tel, el('div', { className: 'largo' }, el('button', { type: 'button', onclick: tentar(async () => { const c = await salvarG('cliente', { nome: nome.value, telefone: tel.value }); o.clienteId = c.id; sujo = true; encher(); novo.hidden = true; avisar('Cliente cadastrado.'); }) }, 'Cadastrar este cliente')));
  encher(); return [el('label', { className: 'largo' }, 'Cliente', s), novo];
}
/** Lista editável dentro de um cadastro (serviços, parcelas, tarefas). */
function listaEdit(o, k, desenho, novo, rot, mudou) {
  const caixa = el('div', { className: 'sublista' });
  const mostrar = () => { caixa.replaceChildren(...o[k].map((x, i) => el('div', { className: 'sub' }, desenho(x, i, mostrar), el('button', { type: 'button', className: 'tirar', 'aria-label': 'Tirar', onclick: () => { o[k].splice(i, 1); sujo = true; mostrar(); } }, '×'))), el('button', { type: 'button', onclick: () => { o[k].push(novo()); sujo = true; mostrar(); } }, rot)); mudou?.(); };
  mostrar(); caixa.mostrar = mostrar; return caixa;
}
const ent = (o, k, at, mudou) => el('input', { value: o[k] ?? '', oninput: ev => { o[k] = at.type === 'number' ? Math.max(0, Math.round(Number(ev.target.value) || 0)) : ev.target.value; sujo = true; mudou?.(); }, ...at });
function notasDe(o) { // anotações: a nova entra ao salvar
  const t = el('textarea', { rows: 2, maxLength: 3000, placeholder: 'O que foi conversado ou decidido', oninput: () => sujo = true });
  return { campo: el('label', { className: 'largo' }, 'Nova anotação', t), juntar: () => { if (t.value.trim()) o.notas = [...(o.notas || []), { em: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), texto: t.value.trim() }]; }, lista: el('div', { className: 'notas' }, (o.notas || []).slice().reverse().map(n => el('p', {}, el('small', {}, n.em), n.texto))) };
}
async function baixarDoc(a) {
  const r = await fetch(`${NUVEM}/documento/${a.id}`, { headers: { Authorization: 'Bearer ' + sessao() } }); if (!r.ok) throw new Error('Não consegui abrir o arquivo.');
  const u = URL.createObjectURL(await r.blob()); el('a', { href: u, download: /\.pdf$/i.test(a.nome) ? a.nome : a.nome + '.pdf' }).click(); setTimeout(() => URL.revokeObjectURL(u), 9000);
}
function anexos(o) {
  o.anexos ||= []; const caixa = el('div', { className: 'anexos' });
  const mostrar = () => caixa.replaceChildren(el('h3', {}, 'Arquivos em PDF'), ...o.anexos.map((a, i) => el('div', { className: 'sub' }, el('button', { type: 'button', className: 'lk', onclick: tentar(() => baixarDoc(a)) }, a.nome), el('small', {}, dataBR(a.em)), el('button', { type: 'button', className: 'tirar', 'aria-label': 'Tirar ' + a.nome, onclick: () => { if (!confirm(`Tirar ${a.nome}? Ao salvar, o arquivo é apagado.`)) return; o.anexos.splice(i, 1); sujo = true; mostrar(); } }, '×'))),
    el('label', { className: 'bt' }, 'Guardar um PDF', el('input', { type: 'file', accept: 'application/pdf', className: 'oculto', onchange: tentar(async ev => { const f = ev.target.files[0]; if (!f) return; if (f.size > 6e6) throw new Error('O PDF passa de 6 MB.'); avisar('Enviando o arquivo...'); const r = await api('documento', 'POST', f); o.anexos.push({ id: r.id, nome: f.name.slice(0, 160), em: hojeISO() }); sujo = true; mostrar(); avisar('Arquivo enviado. Falta salvar.'); }) })));
  mostrar(); return caixa;
}
/** Botões padrão de um cadastro. */
function pe(tipo, o, { antes, depois, extra = [] } = {}) {
  return [el('button', { type: 'button', className: 'p', onclick: tentar(async () => { conferirCampos(); await antes?.(); const r = await salvarG(tipo, o); await depois?.(r); fecharGaveta(true); desenhar(); avisar('Salvo.'); }) }, 'Salvar'), ...extra,
    o.em && el('button', { type: 'button', className: 'x', onclick: tentar(async () => { if (!confirm('Apagar este cadastro? Não dá para desfazer.')) return; await apagarG(o); fecharGaveta(true); desenhar(); avisar('Apagado.'); }) }, 'Apagar')].filter(Boolean);
}
/** Botão que só funciona com o cadastro já salvo, para o papel sair igual ao que está guardado. */
const salvo = (rot, f, cls) => el('button', { type: 'button', className: cls || '', onclick: tentar(async () => { if (sujo) throw new Error('Salve as mudanças primeiro.'); await f(); }) }, rot);

// ---------- papel: proposta, fatura, recibo e contrato ----------
let tituloAntes = '';
function fecharFolha() { document.getElementById('folha')?.remove(); document.body.classList.remove('imprimindo'); if (tituloAntes) document.title = tituloAntes; tituloAntes = ''; }
function folha(nome, ...corpo) {
  fecharFolha(); tituloAntes = document.title; document.title = nome.replace(/[\\/:*?"<>|]+/g, '-'); document.body.classList.add('imprimindo');
  document.body.append(el('div', { id: 'folha', role: 'dialog', 'aria-label': nome }, el('div', { className: 'fbarra' }, el('button', { type: 'button', className: 'p', onclick: () => print() }, 'Imprimir ou salvar em PDF'), el('button', { type: 'button', onclick: fecharFolha }, 'Fechar')), el('article', { className: 'papel' }, corpo)));
  document.querySelector('#folha button').focus();
}
const timbre = (tit, ...l) => { const c = config(); return el('header', { className: 'timbre' }, el('div', {}, el('strong', {}, c.fantasia), el('small', {}, [c.razao !== c.fantasia && c.razao, c.cnpj && 'CNPJ ' + c.cnpj].filter(Boolean).join(' · ')), el('small', {}, [c.endereco, c.telefone].filter(Boolean).join(' · '))), el('div', {}, el('h1', {}, tit), l.filter(Boolean).map(x => el('small', {}, x)))); };
const docDe = c => { const n = (c.doc || '').replace(/\D/g, '').length; return c.doc ? (n > 11 ? 'CNPJ ' : 'CPF ') + c.doc : ''; };
const para = c => el('section', { className: 'para' }, el('small', {}, 'Cliente'), el('b', {}, c.razao || c.nome), el('span', {}, [docDe(c), c.contato && 'A/C ' + c.contato, [c.endereco, c.cidade].filter(Boolean).join(', ')].filter(Boolean).join(' · ')));
const tabela = (cab, linhas, pe) => el('table', {}, el('thead', {}, el('tr', {}, cab.map(c => el('th', {}, c)))), el('tbody', {}, linhas.map(l => el('tr', {}, l.map(c => el('td', {}, c))))), pe && el('tfoot', {}, el('tr', {}, pe.map(c => el('td', {}, c)))));
function comoPagar() { const c = config(); return (c.pix || c.banco) && el('section', { className: 'para' }, el('small', {}, 'Como pagar'), c.pix && el('span', {}, 'Pix: ' + c.pix), c.banco && el('span', {}, c.banco), el('span', {}, 'Favorecido: ' + c.razao)); }
function papelProposta(p) {
  const c = cliente(p.clienteId), cf = config();
  folha(`Salus - ${c.nome} - Proposta ${p.numero}`, timbre('Proposta', 'Nº ' + p.numero, 'Data: ' + dataBR(p.data), p.validade && 'Válida até ' + dataBR(p.validade)), para(c), el('h2', {}, p.titulo),
    tabela(['Serviço', 'Qtd.', 'Valor', 'Total'], p.itens.map(i => [el('span', {}, el('b', {}, i.servico), i.desc && el('small', { className: 'quebra' }, i.desc)), String(i.qtd), real(i.valor), real(i.qtd * i.valor)]), ['Total', '', '', real(totalProp(p))]),
    p.parcelas.length > 0 && el('h3', {}, 'Pagamento'), p.parcelas.length > 0 && tabela(['Parcela', 'Vencimento', 'Valor'], p.parcelas.map((x, i) => [x.desc || `Parcela ${i + 1}`, dataBR(x.venc), real(x.valor)])),
    p.obs && el('h3', {}, 'Condições'), p.obs && el('p', { className: 'quebra' }, p.obs), el('div', { className: 'assina' }, el('p', {}, cf.representante || cf.fantasia, el('small', {}, [cf.representante && cf.cargo, cf.fantasia].filter(Boolean).join(', '))), el('p', {}, c.contato || c.nome, el('small', {}, 'De acordo'))));
}
const papelFatura = f => { const c = cliente(f.clienteId); folha(`Salus - ${c.nome} - Fatura ${f.numero}`, timbre('Fatura', 'Nº ' + f.numero, 'Vencimento: ' + dataBR(f.venc)), para(c), tabela(['Descrição', 'Vencimento', 'Valor'], [[f.desc, dataBR(f.venc), real(f.valor)]], ['Total', '', real(f.valor)]), f.paga ? el('p', {}, `Paga em ${dataBR(f.paga)}${f.forma ? ', ' + f.forma : ''}.`) : comoPagar(), el('p', {}, el('small', {}, 'Esta fatura não substitui a nota fiscal.'))); };
function papelRecibo(f) {
  const c = cliente(f.clienteId), cf = config();
  folha(`Salus - ${c.nome} - Recibo ${f.numero}`, timbre('Recibo', 'Fatura ' + f.numero, 'Pago em ' + dataBR(f.paga)), el('p', { className: 'grande' }, 'Recebemos de ', el('b', {}, c.razao || c.nome), docDe(c) ? `, ${docDe(c)},` : '', ' a quantia de ', el('b', {}, real(f.valor)), `, referente a ${f.desc}, paga em ${dataBR(f.paga)}${f.forma ? ' (' + f.forma + ')' : ''}.${f.nota ? ` Nota fiscal nº ${f.nota}.` : ''}`),
    el('p', {}, `${cf.municipio}, ${porExtenso(hojeISO())}.`), el('div', { className: 'assina' }, el('p', {}, cf.representante || cf.razao, el('small', {}, [cf.razao, cf.cnpj && 'CNPJ ' + cf.cnpj].filter(Boolean).join(', ')))));
}
const papelContrato = k => { const cf = config(), c = cliente(k.clienteId); folha(`Salus - ${c.nome} - Contrato ${k.numero}`, el('div', { className: 'contrato' }, k.texto.split('\n').map(l => !l.trim() ? el('br') : /^(cláusula \d+|contrato de )/i.test(l) ? el(/^contrato/i.test(l) ? 'h1' : 'h3', {}, l) : el('p', {}, l))), el('div', { className: 'assina' }, el('p', {}, cf.representante || cf.razao, el('small', {}, cf.razao + ' (CONTRATADA)')), el('p', {}, c.contato || c.nome, el('small', {}, (c.razao || c.nome) + ' (CONTRATANTE)')))); };
function textoContrato(k, p) {
  const c = cliente(k.clienteId), cf = config(), b = '____________________';
  return trocarCampos(cf.modelo, { numero: k.numero || '{numero}', salus_razao: cf.razao, salus_cnpj: cf.cnpj || b, salus_endereco: cf.endereco || b, salus_representante: cf.representante || b, cliente: c.razao || c.nome, cliente_doc: docDe(c) || 'CNPJ/CPF ' + b, cliente_endereco: [c.endereco, c.cidade].filter(Boolean).join(', ') || b, cliente_contato: c.contato || b,
    servicos: p ? p.itens.map(i => `- ${i.servico}${i.qtd > 1 ? ` (${i.qtd} vezes)` : ''}${i.desc ? ': ' + i.desc.replace(/\s*\n\s*/g, ' ') : ''};`).join('\n') : b, valor: k.valor ? real(k.valor) : b, parcelas: p?.parcelas.length ? p.parcelas.map((x, i) => `- ${x.desc || `Parcela ${i + 1}`}: ${real(x.valor)}, com vencimento em ${dataBR(x.venc)};`).join('\n') : b, inicio: dataBR(k.inicio) || b, fim: dataBR(k.fim) || b, foro: cf.foro || b, municipio: cf.municipio || b, data: porExtenso(k.data || hojeISO()) });
}

// ---------- cadastros ----------
function editarCliente(o) {
  const c = structuredClone(o || { nome: '', tipo: 'empresa', telefone: '', cidade: 'Coromandel, MG' });
  const liga = [['atendimento', 'Atendimentos', editarAtendimento, x => [x.titulo || x.servico, ETAPA[x.etapa]]], ['proposta', 'Propostas', editarProposta, x => [`${x.numero} · ${x.titulo}`, ST_PROP[x.status]]], ['contrato', 'Contratos', editarContrato, x => [`${x.numero} · ${x.titulo}`, ST_CONT[x.etapa]]], ['projeto', 'Projetos', editarProjeto, x => [x.titulo, ST_PROJ[x.status]]], ['conta', 'Contas', editarConta, x => [`${x.desc} · ${dataBR(x.venc)}`, real(x.valor)]]];
  const hist = o ? liga.flatMap(([t, r, ed, f]) => { const l = G(t).filter(x => x.clienteId === o.id); return l.length ? [el('h3', {}, r), ...l.map(x => { const [a, b] = f(x); return linha(a, '', b, null, () => ed(x)); })] : []; }) : [];
  gaveta(o ? c.nome : 'Novo cliente', [camposG(c, [['nome', 'Nome da empresa, órgão ou pessoa', 'texto', { max: 160 }], ['tipo', 'Tipo', 'opcao', ops(TIPO_CLI)], ['contato', 'Pessoa de contato', 'texto', { max: 160 }], ['cargo', 'Cargo', 'texto', { max: 120 }], ['telefone', 'WhatsApp com DDD', 'texto', { max: 30 }], ['telefone2', 'Outro telefone', 'texto', { max: 30 }], ['email', 'E-mail', 'texto', { max: 160 }], ['doc', 'CNPJ ou CPF', 'texto', { max: 30 }], ['razao', 'Razão social', 'texto', { max: 200 }], ['endereco', 'Endereço', 'texto', { max: 300 }], ['cidade', 'Cidade', 'texto', { max: 120 }], ['origem', 'Como chegou até a Salus', 'texto', { max: 60 }], ['obs', 'Observações', 'longo', { max: 4000 }]]), anexos(c), hist.length > 0 && el('div', { className: 'historico' }, hist)],
    pe('cliente', c, { extra: o ? [zap(c.telefone, `Olá, ${primeiro(c.contato || c.nome)}! Aqui é da Salus.`), el('button', { type: 'button', onclick: () => editarAtendimento(null, { clienteId: o.id }) }, 'Novo atendimento')] : [] }));
}
const MSG_AT = { novo: (n, s) => `Olá, ${n}! Aqui é da Salus. Vi o seu interesse em ${s}. Posso fazer três perguntas rápidas para entender o que você precisa?`, conversa: (n, s) => `Olá, ${n}! Aqui é da Salus. Com o que conversamos, já posso preparar uma proposta de ${s}. Podemos marcar uma conversa rápida?`, proposta: (n, s) => `Olá, ${n}! Aqui é da Salus. Conseguiu olhar a proposta de ${s}? Se quiser, tiro as dúvidas ou ajusto com você.`, fechado: (n, s) => `Olá, ${n}! Aqui é da Salus. Obrigado pela confiança. Vamos combinar o início de ${s}?`, perdido: (n, s) => `Olá, ${n}! Aqui é da Salus. Se quiser retomar o assunto ${s}, estamos à disposição.` };
function editarAtendimento(o, base) {
  const a = structuredClone(o || { titulo: '', servico: config().servicos[0]?.nome || '', etapa: 'novo', valor: 0, proximo: hojeISO(), notas: [], ...base }), n = notasDe(a), c = cliente(a.clienteId);
  gaveta(o ? 'Atendimento' : 'Novo atendimento', [camposG(a, [...escolheCliente(a), ['titulo', 'O que a pessoa precisa', 'texto', { max: 200 }], ['servico', 'Serviço', 'opcao', { opcoes: [...new Set([a.servico, ...config().servicos.map(s => s.nome), 'Outro'])].filter(Boolean).map(s => [s, s]) }], ['etapa', 'Etapa', 'opcao', ops(ETAPA)], dinheiro('Valor previsto (R$)', a, 'valor'), ['proximo', 'Falar de novo em', 'data'], n.campo]), n.lista],
    pe('atendimento', a, { antes: () => { n.juntar(); a.fechadoEm = a.etapa === 'fechado' ? a.fechadoEm || hojeISO() : ''; }, extra: o ? [zap(c.telefone, MSG_AT[a.etapa](primeiro(c.contato || c.nome), (a.titulo || a.servico).toLowerCase())), salvo('Fazer proposta', () => editarProposta(null, { clienteId: o.clienteId, atendimentoId: o.id, titulo: o.titulo || o.servico, itens: [{ servico: o.servico, desc: '', qtd: 1, valor: o.valor }] }))] : [] }));
}
function editarProposta(o, base) {
  const p = structuredClone(o || { titulo: '', data: hojeISO(), validade: maisDias(hojeISO(), 15), status: 'rascunho', itens: [], parcelas: [], obs: '', ...base }), c = cliente(p.clienteId), cat = config().servicos;
  const conta = el('p', { className: 'conta', role: 'status' }), vezes = el('input', { type: 'number', min: 1, max: 60, value: Math.max(1, p.parcelas.length), 'aria-label': 'Número de parcelas' }), desde = el('input', { type: 'date', value: p.parcelas[0]?.venc || maisDias(hojeISO(), 7), 'aria-label': 'Primeiro vencimento' });
  const somar = () => { const t = totalProp(p), s = soma(p.parcelas, x => x.valor); conta.replaceChildren(el('b', {}, 'Total: ' + real(t)), p.parcelas.length && s !== t ? el('span', { className: 'erro' }, ` As parcelas somam ${real(s)}.`) : ''); };
  const nomes = el('datalist', { id: 'servicos-lista' }, cat.map(s => el('option', { value: s.nome })));
  const itens = listaEdit(p, 'itens', (x, i, mostrar) => el('div', { className: 'item3' }, ent(x, 'servico', { placeholder: 'Serviço', 'aria-label': 'Serviço', maxLength: 160, list: 'servicos-lista', onchange: () => { const s = cat.find(s => s.nome === x.servico); if (s && !x.valor && !x.desc) { x.valor = s.valor; x.desc = s.desc; mostrar(); } } }), ent(x, 'qtd', { type: 'number', min: 1, 'aria-label': 'Quantidade' }, somar), dinheiro('Valor de cada', x, 'valor', somar, true), el('textarea', { className: 'largo', rows: 2, maxLength: 1000, placeholder: 'O que está incluído', 'aria-label': 'O que está incluído', value: x.desc, oninput: ev => { x.desc = ev.target.value; sujo = true; } })), () => ({ servico: '', desc: '', qtd: 1, valor: 0 }), 'Adicionar serviço', somar);
  const parcelas = listaEdit(p, 'parcelas', x => el('div', { className: 'item3' }, ent(x, 'desc', { placeholder: 'Descrição', 'aria-label': 'Descrição da parcela', maxLength: 160 }), ent(x, 'venc', { type: 'date', 'aria-label': 'Vencimento' }), dinheiro('Valor da parcela', x, 'valor', somar, true)), () => ({ desc: `Parcela ${p.parcelas.length + 1}`, venc: maisMeses(p.parcelas.at(-1)?.venc || hojeISO(), 1), valor: 0 }), 'Adicionar parcela', somar);
  const dividir = () => { const n = Math.min(60, Math.max(1, Number(vezes.value) || 1)), t = totalProp(p), b = Math.floor(t / n); if (!t) return avisar('Preencha os serviços e os valores primeiro.', true); if (!desde.value) return avisar('Escolha o primeiro vencimento.', true); p.parcelas = Array.from({ length: n }, (_, i) => ({ desc: n === 1 ? 'Pagamento único' : `Parcela ${i + 1} de ${n}`, venc: maisMeses(desde.value, i), valor: i === n - 1 ? t - b * (n - 1) : b })); sujo = true; parcelas.mostrar(); };
  const contrato = o && G('contrato').find(k => k.propostaId === o.id), contas = o ? G('conta').filter(k => k.propostaId === o.id) : [], proj = o && G('projeto').find(k => k.propostaId === o.id);
  const aprovada = o?.status === 'aprovada' && el('section', { className: 'ig' }, el('h3', {}, 'Proposta aprovada: próximos passos'), el('div', { className: 'acoes' },
    contrato ? el('button', { type: 'button', onclick: () => editarContrato(contrato) }, 'Abrir contrato ' + contrato.numero) : salvo('Gerar contrato', () => gerarContrato(o), 'p'),
    contas.length < o.parcelas.length ? salvo('Lançar as parcelas a receber', async () => { const n = await lancarParcelas(o); fecharGaveta(true); ir('financeiro'); avisar(`${n} ${n === 1 ? 'conta lançada' : 'contas lançadas'} no Financeiro.`); }, 'p') : o.parcelas.length > 0 && selo('Parcelas lançadas', 'bom'),
    proj ? el('button', { type: 'button', onclick: () => editarProjeto(proj) }, 'Abrir projeto') : salvo('Criar projeto', () => editarProjeto(null, { clienteId: o.clienteId, propostaId: o.id, titulo: o.titulo, servico: o.itens[0]?.servico || '' }))));
  gaveta(o ? `Proposta ${p.numero}` : 'Nova proposta', [aprovada, camposG(p, [...escolheCliente(p), ['titulo', 'Título', 'texto', { max: 200, exemplo: 'Mentoria em gestão financeira' }], ['status', 'Situação', 'opcao', ops(ST_PROP)], ['data', 'Data', 'data'], ['validade', 'Válida até', 'data']]), nomes, el('h3', {}, 'Serviços'), itens, conta, el('h3', {}, 'Pagamento'), el('div', { className: 'dividir' }, 'Dividir em', vezes, 'vez(es), a partir de', desde, el('button', { type: 'button', onclick: dividir }, 'Dividir')), parcelas, camposG(p, [['obs', 'Condições e observações', 'longo', { max: 4000 }]])],
    pe('proposta', p, { depois: async r => { const a = acha(r.atendimentoId), e = { enviada: 'proposta', aprovada: 'fechado' }[r.status]; if (a && e && a.etapa !== e && a.etapa !== 'fechado') await salvarG('atendimento', { ...a, etapa: e, valor: totalProp(r) || a.valor, fechadoEm: e === 'fechado' ? hojeISO() : '' }); },
      extra: o ? [salvo('Ver em PDF', () => papelProposta(o)), zap(c.telefone, `Olá, ${primeiro(c.contato || c.nome)}! Aqui é da Salus. Segue a nossa proposta ${o.numero}, ${o.titulo}, no valor de ${real(totalProp(o))}${o.validade ? `, válida até ${dataBR(o.validade)}` : ''}. Qualquer dúvida, é só chamar.`)] : [] }));
}
async function lancarParcelas(p) { let n = 0; for (const [i, x] of p.parcelas.entries()) { const id = `${p.id}-p${i + 1}`; if (acha(id)) continue; await salvarG('conta', { id, lado: 'receber', clienteId: p.clienteId, propostaId: p.id, desc: `${p.titulo.slice(0, 200)}, ${x.desc || `parcela ${i + 1}`}`.slice(0, 300), categoria: 'Consultoria', venc: x.venc, valor: x.valor }); n++; } return n; }
async function gerarContrato(p) {
  const id = p.id + '-c'; let k = acha(id) || await salvarG('contrato', { id, clienteId: p.clienteId, propostaId: p.id, titulo: p.titulo, data: hojeISO(), inicio: hojeISO(), fim: '', valor: totalProp(p), etapa: 'assinar', texto: '' });
  if (!k.texto) k = await salvarG('contrato', { ...k, texto: textoContrato(k, p) }); desenhar(); editarContrato(k);
}
function editarContrato(o, base) {
  const k = structuredClone(o || { titulo: '', data: hojeISO(), inicio: hojeISO(), fim: '', valor: 0, etapa: 'assinar', texto: '', ...base }), c = cliente(k.clienteId), publico = ['prefeitura', 'camara'].includes(c.tipo);
  const texto = el('textarea', { className: 'texto-contrato', value: k.texto, maxLength: 60000, oninput: ev => { k.texto = ev.target.value; sujo = true; } });
  const refazer = el('button', { type: 'button', onclick: () => { if (k.texto && !confirm('Montar o texto de novo pelo modelo? As mudanças feitas à mão neste contrato se perdem.')) return; k.texto = texto.value = textoContrato(k, acha(k.propostaId)); sujo = true; } }, k.texto ? 'Montar o texto de novo' : 'Montar o texto pelo modelo');
  gaveta(o ? `Contrato ${k.numero}` : 'Novo contrato', [!config().modeloRevisado && el('p', { className: 'aviso' }, 'O modelo de contrato ainda não foi revisado. Peça a revisão ao Willian ou a um advogado antes de assinar, e marque como revisado em Ajustes.'), !(G('config')[0]?.razao && G('config')[0]?.representante) && el('p', { className: 'aviso' }, 'Falta preencher em Ajustes a razão social e quem assina pela Salus. Depois, toque em Montar o texto de novo.'), publico && el('p', { className: 'aviso' }, 'Cliente público: em geral o contrato é feito pelo próprio órgão, pela Lei nº 14.133/2021. Confira antes de mandar este.'),
    camposG(k, [...escolheCliente(k), ['titulo', 'Título', 'texto', { max: 200 }], ['etapa', 'Situação', 'opcao', ops(ST_CONT)], ['data', 'Data do contrato', 'data'], dinheiro('Valor total (R$)', k, 'valor'), ['inicio', 'Começa em', 'data'], ['fim', 'Termina em', 'data']]), el('div', { className: 'acoes' }, refazer), el('label', {}, 'Texto do contrato', texto), el('p', { className: 'ajuda baixo' }, 'Depois de assinado, guarde aqui o PDF e mude a situação.'), anexos(k)],
    pe('contrato', k, { depois: async r => { if (!o && r.texto.includes('{numero}')) await salvarG('contrato', { ...r, texto: r.texto.replaceAll('{numero}', r.numero) }); }, extra: o ? [salvo('Ver em PDF', () => papelContrato(o)), zap(c.telefone, `Olá, ${primeiro(c.contato || c.nome)}! Aqui é da Salus. Segue o contrato ${o.numero}, ${o.titulo}. Por favor, confira, assine e devolva por aqui.`)] : [] }));
}
function editarConta(o, base) {
  const f = structuredClone(o || { lado: 'receber', clienteId: '', quem: '', desc: '', categoria: '', venc: hojeISO(), valor: 0, paga: '', forma: '', nota: '', semNota: false, cancelada: false, avisos: [], ...base }), receber = f.lado === 'receber', c = cliente(f.clienteId);
  const rep = el('input', { type: 'number', min: 1, max: 24, value: 1 });
  gaveta(o ? (receber ? `Fatura ${f.numero}` : 'Conta a pagar') : receber ? 'Nova conta a receber' : 'Nova conta a pagar', [camposG(f, [...(receber ? escolheCliente(f) : [['quem', 'Para quem', 'texto', { max: 200, exemplo: 'Aluguel, palestrante, gráfica' }]]), ['desc', 'Descrição', 'texto', { max: 300 }], ['categoria', 'Categoria', 'texto', { max: 80, exemplo: receber ? 'Consultoria' : 'Evento, estrutura, imposto' }], dinheiro('Valor (R$)', f, 'valor'), ['venc', 'Vencimento', 'data'],
    !o && el('label', {}, 'Repetir por quantos meses', rep, el('small', {}, '1 = só esta vez')), ['paga', receber ? 'Recebida em' : 'Paga em', 'data'], ['forma', 'Forma', 'opcao', { opcoes: FORMAS.map(x => [x, x || 'Não informada']) }], receber && ['nota', 'Nota fiscal nº', 'texto', { max: 60 }], receber && ['semNota', 'Não precisa de nota', 'sim'], o && ['cancelada', 'Cancelada', 'sim']].filter(Boolean)),
    receber && f.avisos?.length > 0 && el('div', { className: 'notas' }, f.avisos.map(a => el('p', {}, el('small', {}, dataBR(a.em)), 'Cobrança: ' + nomeAviso(a.etapa))))],
    pe('conta', f, { depois: async r => { if (!o) for (let i = 1; i < Math.min(24, Number(rep.value) || 1); i++) await salvarG('conta', { ...r, id: undefined, em: undefined, numero: undefined, venc: maisMeses(r.venc, i), paga: '', forma: '', nota: '' }); },
      extra: o ? [!o.paga && !o.cancelada && salvo(receber ? 'Recebi hoje' : 'Paguei hoje', () => baixa(o), 'p'), receber && salvo('Ver fatura', () => papelFatura(o)), receber && o.paga && salvo('Ver recibo', () => papelRecibo(o)), receber && zap(c.telefone, o.paga ? `Olá, ${primeiro(c.contato || c.nome)}! Aqui é da Salus. Recebemos o pagamento de ${real(o.valor)}, ${o.desc}. Obrigado!` : textoAviso(o, diasAte(o.venc) > 0 ? 'antes' : diasAte(o.venc) === 0 ? 'dia' : 'depois'))].filter(Boolean) : [] }));
}
async function baixa(f) { if (!confirm(`Marcar ${real(f.valor)} como ${f.lado === 'receber' ? 'recebido' : 'pago'} hoje?`)) return; await salvarG('conta', { ...f, paga: hojeISO() }); fecharGaveta(true); desenhar(); avisar('Marcado.'); }
function editarProjeto(o, base) {
  const p = structuredClone(o || { titulo: '', servico: '', status: 'andamento', responsavel: '', inicio: hojeISO(), prazo: '', tarefas: PASSOS.map(texto => ({ texto, quem: '', prazo: '', feita: false })), notas: [], obs: '', ...base }), n = notasDe(p);
  const tarefas = listaEdit(p, 'tarefas', x => el('div', { className: 'tarefa' }, el('input', { type: 'checkbox', checked: x.feita, 'aria-label': 'Feita', onchange: ev => { x.feita = ev.target.checked; sujo = true; } }), ent(x, 'texto', { placeholder: 'Tarefa', 'aria-label': 'Tarefa', maxLength: 300 }), ent(x, 'quem', { placeholder: 'Quem', 'aria-label': 'Responsável', maxLength: 120, list: 'equipe-lista' }), ent(x, 'prazo', { type: 'date', 'aria-label': 'Prazo' })), () => ({ texto: '', quem: '', prazo: '', feita: false }), 'Adicionar tarefa');
  gaveta(o ? p.titulo : 'Novo projeto', [camposG(p, [...escolheCliente(p), ['titulo', 'Nome do projeto', 'texto', { max: 200 }], ['status', 'Situação', 'opcao', ops(ST_PROJ)], ['servico', 'Serviço', 'texto', { max: 160 }], ['responsavel', 'Responsável', 'texto', { max: 120 }], ['inicio', 'Começa em', 'data'], ['prazo', 'Prazo final', 'data']]), el('datalist', { id: 'equipe-lista' }, D.conteudo.equipe.map(x => el('option', { value: x.nome }))), el('h3', {}, 'Etapas e tarefas'), tarefas, camposG(p, [['obs', 'Objetivo e observações', 'longo', { max: 4000 }], n.campo]), n.lista], pe('projeto', p, { antes: () => { n.juntar(); p.tarefas = p.tarefas.filter(t => t.texto.trim()); } }));
}
function editarCompromisso(o, base) {
  const a = structuredClone(o || { titulo: '', tipo: 'reuniao', clienteId: '', data: hojeISO(), hora: '', local: '', obs: '', feito: false, ...base });
  gaveta(o ? 'Compromisso' : 'Novo compromisso', [camposG(a, [['titulo', 'Compromisso', 'texto', { max: 200 }], ['tipo', 'Tipo', 'opcao', ops(T_AG)], ['data', 'Data', 'data'], el('label', {}, 'Horário', ent(a, 'hora', { type: 'time' })), ...escolheCliente(a, false), ['local', 'Local', 'texto', { max: 200 }], ['obs', 'Observações', 'longo', { max: 2000 }], ['feito', 'Já aconteceu', 'sim']])], pe('compromisso', a));
}

// ---------- cobrança: a mesma regra do painel da agência ----------
const PASSOS_COB = ['antes', 'dia', 'd1', 'd3', 'd7', 'd15', 'd30'];
const nomeAviso = k => k === 'antes' ? 'lembrete' : k === 'dia' ? 'vence hoje' : `vencida há ${k.slice(1)} ${k === 'd1' ? 'dia' : 'dias'} ou mais`;
function avisoDe(f) { // o passo mais adiantado que já chegou; se já foi avisado, nada a fazer
  if (f.lado !== 'receber' || f.paga || f.cancelada) return null; const d = diasAte(f.venc);
  const k = PASSOS_COB.filter(k => k === 'antes' ? d > 0 && d <= 3 : k === 'dia' ? d === 0 : -d >= Number(k.slice(1))).at(-1); return k && !(f.avisos || []).some(a => a.etapa === k) ? k : null;
}
const aCobrar = () => G('conta').map(f => [f, avisoDe(f)]).filter(x => x[1]).sort((a, b) => a[0].venc.localeCompare(b[0].venc));
function textoAviso(f, k) { const c = cliente(f.clienteId), cf = config(); return trocarCampos(cf[k === 'antes' ? 'avisoAntes' : k === 'dia' ? 'avisoDia' : 'avisoDepois'], { nome: primeiro(c.contato || c.nome), salus: cf.fantasia, numero: f.numero, descricao: f.desc, valor: real(f.valor), vencimento: dataBR(f.venc), pix: cf.pix ? ` Pix: ${cf.pix} (${cf.razao}).` : '' }); }
const anotarAviso = tentarCom => async (f, k) => { await salvarG('conta', { ...acha(f.id), avisos: [...(acha(f.id).avisos || []), { etapa: k, em: hojeISO() }] }); desenhar(); avisar(tentarCom); };

// ---------- telas ----------
const proximoEvento = () => D.conteudo.eventos.filter(e => e.data >= hojeISO()).sort((a, b) => a.data.localeCompare(b.data))[0];
const pagosDe = id => D.pedidos.filter(p => p.status === 'pago' && (!id || p.evento.id === id));
function agendaToda() { // junta o que foi anotado com o que o painel já sabe
  const r = G('compromisso').map(a => ({ data: a.data, hora: a.hora, t: a.titulo, s: [T_AG[a.tipo], a.clienteId && cliente(a.clienteId).nome, a.local].filter(Boolean).join(' · '), feito: a.feito, abrir: () => editarCompromisso(a), f: 'compromisso', reg: a }));
  G('atendimento').filter(a => a.proximo && !['fechado', 'perdido'].includes(a.etapa)).forEach(a => r.push({ data: a.proximo, t: 'Falar com ' + cliente(a.clienteId).nome, s: a.titulo || a.servico, abrir: () => editarAtendimento(a), f: 'cliente' }));
  G('projeto').filter(p => p.status === 'andamento').forEach(p => { p.tarefas.filter(t => t.prazo && !t.feita).forEach(t => r.push({ data: t.prazo, t: t.texto, s: [p.titulo, t.quem].filter(Boolean).join(' · '), abrir: () => editarProjeto(p), f: 'projeto' })); if (p.prazo) r.push({ data: p.prazo, t: 'Prazo final: ' + p.titulo, s: cliente(p.clienteId).nome, abrir: () => editarProjeto(p), f: 'projeto' }); });
  D.conteudo.eventos.filter(e => e.data).forEach(e => r.push({ data: e.data, t: e.titulo, s: ['Evento', e.hora, e.local].filter(Boolean).join(' · '), abrir: () => { evAtual = e.id; ir('vendas'); }, f: 'evento', feito: e.data < hojeISO() }));
  G('contrato').filter(k => k.fim && k.etapa === 'assinado').forEach(k => r.push({ data: k.fim, t: 'Fim do contrato ' + k.numero, s: cliente(k.clienteId).nome, abrir: () => editarContrato(k), f: 'cliente' }));
  return r.sort((a, b) => (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')));
}
const itemAgenda = a => linha(a.t, a.s, [dataBR(a.data).slice(0, 5), a.hora].filter(Boolean).join(' '), selo(quandoE(a.data), !a.feito && a.data < hojeISO() ? 'mau' : a.data === hojeISO() ? 'ocre' : ''), a.abrir);
let fEtapa = '', fConta = 'receber', fAgenda = 'tudo';

if (NUVEM) {
  const inicioDoSite = TELAS.inicio;
  TELAS.site = () => { const [c, ...r] = inicioDoSite(); c.querySelector('h1').textContent = 'Site'; return [c, ...r]; };
  TELAS.inicio = () => {
    const h = Number(new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' }).format(new Date())), abertos = G('atendimento').filter(a => !['fechado', 'perdido'].includes(a.etapa)), mes = hojeISO().slice(0, 7), contas = G('conta').filter(c => c.lado === 'receber' && !c.cancelada), venc = contas.filter(c => situacao(c) === 'vencida');
    const ag = agendaToda().filter(a => !a.feito && diasAte(a.data) <= 7).slice(0, 8), ev = proximoEvento(), n = ev ? soma(pagosDe(ev.id), p => p.ingressos.length) : 0, cob = aCobrar(), props = G('proposta').filter(p => p.status === 'enviada'), parados = G('contrato').filter(k => ['assinar', 'mandar', 'esperando'].includes(k.etapa));
    const fazer = [cob.length && linha(`${cob.length} ${cob.length === 1 ? 'cobrança para mandar' : 'cobranças para mandar'}`, 'Mensagem pronta para o WhatsApp', '', null, () => ir('cobranca')), ...parados.slice(0, 4).map(k => linha(`Contrato ${k.numero}: ${cliente(k.clienteId).nome}`, k.titulo, '', selo(ST_CONT[k.etapa], COR[k.etapa]), () => editarContrato(k))), ...props.filter(p => p.validade && diasAte(p.validade) <= 3).slice(0, 4).map(p => linha(`Proposta ${p.numero}: ${cliente(p.clienteId).nome}`, 'Validade ' + quandoE(p.validade), real(totalProp(p)), null, () => editarProposta(p)))].filter(Boolean);
    return [el('div', { className: 'cab' }, el('div', { className: 'saudacao' }, el('h1', {}, h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'), el('p', {}, new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' }))), atualizarTudo(), el('button', { className: 'p', onclick: () => editarAtendimento() }, 'Novo atendimento')),
      D.erroVendas && el('p', { className: 'erro' }, 'Vendas de ingressos: ' + D.erroVendas),
      el('div', { className: 'kpis' }, cartao(abertos.length, 'Atendimentos em aberto', () => ir('atendimentos')), cartao(real(soma(props, totalProp)), 'Em propostas enviadas', () => ir('propostas')), cartao(real(soma(contas.filter(c => c.paga.startsWith(mes)), c => c.valor)), 'Recebido no mês', () => { fConta = 'recebidas'; ir('financeiro'); }), cartao(real(soma(venc, c => c.valor)), 'Vencido, a receber', () => { fConta = 'vencidas'; ir('financeiro'); }, venc.length ? 'mau' : '')),
      ev && el('section', { className: 'destaque' }, el('div', {}, el('small', {}, `Próximo evento, ${quandoE(ev.data)}`), el('h2', {}, ev.titulo), el('p', {}, [dataBR(ev.data), ev.hora, ev.local].filter(Boolean).join(' · '))), el('div', { className: 'lugar' }, el('b', {}, ev.vagas ? `${n} de ${ev.vagas}` : String(n)), el('span', {}, 'ingressos confirmados'), ev.vagas && el('progress', { max: ev.vagas, value: n, 'aria-label': 'Lugares confirmados' })), el('div', { className: 'acoes' }, el('button', { onclick: () => { evAtual = ev.id; ir('vendas'); } }, 'Vendas'), el('button', { onclick: () => { evAtual = ev.id; ir('entrada'); } }, 'Entrada'))),
      el('div', { className: 'duas' }, bloco('Próximos 7 dias', el('button', { className: 'lk', onclick: () => ir('agenda') }, 'Ver agenda'), ...(ag.length ? ag.map(itemAgenda) : [vazio('Nada marcado para os próximos dias.')])), bloco('Precisa de atenção', null, ...(fazer.length ? fazer : [vazio('Nenhuma pendência de cobrança, contrato ou proposta.')])))].filter(Boolean);
  };
  const atualizarTudo = () => el('button', { onclick: tentar(async () => { await carregar(); avisar('Atualizado.'); }) }, 'Atualizar');
  /** Tela com busca e filtro: só a lista é redesenhada. */
  const telaLista = (titulo, novo, busca, filtros, corpo) => { const l = el('div', { className: 'lista' }); let q = ''; const mostrar = () => { const r = corpo(q); l.replaceChildren(...(r.length ? r : [vazio(q ? 'Nada encontrado.' : 'Nada aqui ainda.')])); }; mostrar(); return [cab(titulo, atualizar(), novo), filtros, busca && procura(busca, v => { q = v; mostrar(); }), l].filter(Boolean); };

  TELAS.atendimentos = () => {
    const quadro = el('div', { className: 'quadro' }); let q = '';
    const mostrar = () => quadro.replaceChildren(...Object.entries(ETAPA).map(([k, nome]) => {
      const l = G('atendimento').filter(a => a.etapa === k && contem(q, a.titulo, a.servico, cliente(a.clienteId).nome)).sort((a, b) => (a.proximo || '9').localeCompare(b.proximo || '9'));
      const mudar = tentar(async id => { const a = acha(id); if (a && a.etapa !== k) { await salvarG('atendimento', { ...a, etapa: k, fechadoEm: k === 'fechado' ? hojeISO() : '' }); mostrar(); } });
      const col = el('section', { className: 'coluna e-' + k, ondragover: ev => { ev.preventDefault(); col.classList.add('sobre'); }, ondragleave: () => col.classList.remove('sobre'), ondrop: ev => { ev.preventDefault(); col.classList.remove('sobre'); mudar(ev.dataTransfer.getData('text')); } }, el('header', {}, el('h2', {}, nome), el('span', {}, String(l.length)), el('small', {}, l.some(a => a.valor) ? real(soma(l, a => a.valor)) : '')),
        ...l.map(a => el('button', { type: 'button', className: 'cartao', draggable: true, ondragstart: ev => ev.dataTransfer.setData('text', a.id), onclick: () => editarAtendimento(a) }, el('b', {}, cliente(a.clienteId).nome), el('span', {}, a.titulo || a.servico), el('small', {}, [a.valor && real(a.valor), a.proximo && !['fechado', 'perdido'].includes(k) && 'Retorno ' + quandoE(a.proximo)].filter(Boolean).join(' · '))))); return col;
    }));
    mostrar(); return [cab('Atendimentos', atualizar(), el('button', { className: 'p', onclick: () => editarAtendimento() }, 'Novo atendimento')), procura('Procurar cliente ou assunto', v => { q = v; mostrar(); }), G('atendimento').length ? null : el('p', { className: 'ajuda baixo' }, 'Anote aqui cada pessoa que procurar a Salus. O cartão anda de uma coluna para a outra até fechar.'), quadro].filter(Boolean);
  };
  TELAS.clientes = () => telaLista('Clientes', el('button', { className: 'p', onclick: () => editarCliente() }, 'Novo cliente'), 'Procurar por nome, contato, cidade ou documento', null, q => G('cliente').filter(c => contem(q, c.nome, c.razao, c.contato, c.telefone, c.cidade, c.doc, c.email)).sort((a, b) => a.nome.localeCompare(b.nome)).map(c => { const v = soma(G('conta').filter(k => k.clienteId === c.id && k.paga && !k.cancelada && k.lado === 'receber'), k => k.valor); return linha(c.nome, [c.contato, c.telefone, c.cidade].filter(Boolean).join(' · '), v ? real(v) : '', selo(TIPO_CLI[c.tipo]), () => editarCliente(c)); }));
  TELAS.propostas = () => telaLista('Propostas', el('button', { className: 'p', onclick: () => editarProposta() }, 'Nova proposta'), 'Procurar proposta ou cliente', fichas([['', 'Todas'], ...Object.entries(ST_PROP).map(([k, r]) => [k, r, G('proposta').filter(p => p.status === k).length])], fEtapa in ST_PROP ? fEtapa : '', k => { fEtapa = k; desenhar(); }), q => G('proposta').filter(p => (!(fEtapa in ST_PROP) || p.status === fEtapa) && contem(q, p.numero, p.titulo, cliente(p.clienteId).nome)).sort((a, b) => b.numero.slice(-4).localeCompare(a.numero.slice(-4)) || parseInt(b.numero) - parseInt(a.numero)).map(p => linha(`${p.numero} · ${p.titulo}`, cliente(p.clienteId).nome + (p.status === 'enviada' && p.validade ? ` · validade ${quandoE(p.validade)}` : ''), real(totalProp(p)), selo(ST_PROP[p.status], COR[p.status]), () => editarProposta(p))));
  TELAS.contratos = () => {
    const falta = G('proposta').filter(p => p.status === 'aprovada' && !G('contrato').some(k => k.propostaId === p.id)), r = [cab('Contratos', atualizar(), el('button', { className: 'p', onclick: () => editarContrato() }, 'Novo contrato'))];
    if (falta.length) r.push(bloco('Propostas aprovadas sem contrato', null, ...falta.map(p => linha(`${p.numero} · ${p.titulo}`, cliente(p.clienteId).nome, real(totalProp(p)), selo('Gerar contrato', 'ocre'), tentar(() => gerarContrato(p))))));
    for (const [k, nome] of Object.entries(ST_CONT)) { const l = G('contrato').filter(c => c.etapa === k); if (l.length) r.push(bloco(nome, null, ...l.map(c => linha(`${c.numero} · ${c.titulo}`, cliente(c.clienteId).nome + (c.fim ? ` · até ${dataBR(c.fim)}` : ''), real(c.valor), k === 'assinado' && c.fim && diasAte(c.fim) <= 30 ? selo(c.fim < hojeISO() ? 'Venceu' : 'Termina ' + quandoE(c.fim), 'ocre') : null, () => editarContrato(c))))); }
    if (r.length === 1) r.push(vazio('Nenhum contrato ainda. Aprove uma proposta e o contrato sai preenchido.', el('button', { onclick: () => ir('propostas') }, 'Ver propostas'))); return r;
  };
  TELAS.financeiro = () => {
    const t = G('conta'), mes = hojeISO().slice(0, 7), viva = c => !c.cancelada, R = c => c.lado === 'receber', F = { receber: c => R(c) && viva(c) && !c.paga, vencidas: c => situacao(c) === 'vencida', recebidas: c => R(c) && viva(c) && c.paga, pagar: c => !R(c) && viva(c) && !c.paga, pagas: c => !R(c) && viva(c) && c.paga, nota: c => R(c) && viva(c) && c.paga && !c.nota && !c.semNota, todas: () => true };
    const nomes = { receber: 'A receber', vencidas: 'Vencidas', recebidas: 'Recebidas', pagar: 'A pagar', pagas: 'Pagas', nota: 'Falta a nota', todas: 'Todas' }, s = (f, c) => soma(t.filter(x => viva(x) && f(x)), x => x.valor);
    const tela = telaLista('Financeiro', el('button', { className: 'p', onclick: () => editarConta(null, { lado: 'receber' }) }, 'Conta a receber'), 'Procurar conta ou cliente', fichas(Object.entries(nomes).map(([k, r]) => [k, r, ['vencidas', 'nota'].includes(k) ? t.filter(F[k]).length : 0]), fConta, k => { fConta = k; desenhar(); }), q => t.filter(c => F[fConta](c) && contem(q, c.numero, c.desc, c.quem, c.categoria, c.clienteId && cliente(c.clienteId).nome)).sort((a, b) => ['recebidas', 'pagas', 'todas', 'nota'].includes(fConta) ? (b.paga || b.venc).localeCompare(a.paga || a.venc) : a.venc.localeCompare(b.venc)).map(c => linha(R(c) ? cliente(c.clienteId).nome : c.quem || c.desc, [c.numero && 'Fatura ' + c.numero, c.desc, c.paga ? 'em ' + dataBR(c.paga) : 'vence ' + dataBR(c.venc)].filter(Boolean).join(' · '), (R(c) ? '' : '- ') + real(c.valor), selo(ST_CONTA[situacao(c)], COR[situacao(c)]), () => editarConta(c))));
    tela[0].append(el('button', { onclick: () => editarConta(null, { lado: 'pagar' }) }, 'Conta a pagar'));
    tela.splice(1, 0, el('div', { className: 'kpis' }, cartao(real(s(c => R(c) && c.paga.startsWith(mes))), 'Recebido no mês'), cartao(real(s(c => R(c) && !c.paga)), 'A receber'), cartao(real(s(c => !R(c) && !c.paga)), 'A pagar'), cartao(real(s(c => !R(c) && c.paga.startsWith(mes))), 'Pago no mês')), el('p', { className: 'ajuda baixo' }, 'Os ingressos vendidos pelo site não entram aqui: ficam em Vendas de ingressos e aparecem juntos em Relatórios.')); return tela;
  };
  TELAS.cobranca = () => { const l = aCobrar(), mandei = anotarAviso('Cobrança anotada.'), pular = anotarAviso('Pulado. O próximo aviso continua valendo.'); return [cab('Cobrança', atualizar(), el('button', { onclick: () => ir('ajustes') }, 'Mudar as mensagens')), el('p', { className: 'ajuda baixo' }, 'O painel avisa 3 dias antes, no dia e com 1, 3, 7, 15 e 30 dias de atraso. Você confere a mensagem e manda pelo WhatsApp.'), ...(l.length ? l.map(([f, k]) => { const c = cliente(f.clienteId), tx = textoAviso(f, k); return el('article', { className: 'bloco' }, el('header', {}, el('h2', {}, c.nome), selo(nomeAviso(k), k.startsWith('d') && k !== 'dia' ? 'mau' : 'ocre')), el('p', {}, `Fatura ${f.numero}, ${real(f.valor)}, vencimento ${dataBR(f.venc)}`), el('p', { className: 'balao' }, tx), el('div', { className: 'acoes' }, zap(c.telefone, tx, 'Mandar no WhatsApp', () => mandei(f, k).catch(e => avisar(e.message, true))), el('button', { onclick: tentar(async () => { await navigator.clipboard.writeText(tx); avisar('Mensagem copiada.'); }) }, 'Copiar'), el('button', { onclick: tentar(() => baixa(f)) }, 'Já recebi'), el('button', { onclick: tentar(() => pular(f, k)) }, 'Pular este aviso'))); }) : [vazio('Nenhuma cobrança para mandar hoje.')])]; };
  TELAS.projetos = () => { const l = G('projeto').sort((a, b) => Object.keys(ST_PROJ).indexOf(a.status) - Object.keys(ST_PROJ).indexOf(b.status) || (a.prazo || '9').localeCompare(b.prazo || '9')); return [cab('Projetos de consultoria', atualizar(), el('button', { className: 'p', onclick: () => editarProjeto() }, 'Novo projeto')), l.length ? el('div', { className: 'grade' }, l.map(p => { const f = p.tarefas.filter(t => t.feita).length, n = p.tarefas.length, prox = p.tarefas.find(t => !t.feita); return el('button', { type: 'button', className: 'proj', onclick: () => editarProjeto(p) }, selo(ST_PROJ[p.status], COR[p.status]), el('b', {}, p.titulo), el('span', {}, cliente(p.clienteId).nome), n > 0 && el('progress', { max: n, value: f, 'aria-label': 'Tarefas feitas' }), el('small', {}, [n > 0 && `${f} de ${n} tarefas`, p.prazo && p.status !== 'concluido' && 'prazo ' + quandoE(p.prazo)].filter(Boolean).join(' · ')), prox && p.status === 'andamento' && el('small', {}, 'Próxima: ' + prox.texto)); })) : vazio('Nenhum projeto ainda. Um projeto novo já vem com as etapas de uma consultoria.')]; };
  TELAS.agenda = () => {
    const t = agendaToda().filter(a => fAgenda === 'passados' ? a.feito : !a.feito && (fAgenda === 'tudo' || a.f === fAgenda)); if (fAgenda === 'passados') t.reverse(); const dias = Map.groupBy ? Map.groupBy(t, a => a.data) : t.reduce((m, a) => m.set(a.data, [...(m.get(a.data) || []), a]), new Map());
    return [cab('Agenda', atualizar(), el('button', { className: 'p', onclick: () => editarCompromisso() }, 'Novo compromisso')), fichas([['tudo', 'Tudo'], ['compromisso', 'Compromissos'], ['cliente', 'Clientes'], ['projeto', 'Projetos'], ['evento', 'Eventos'], ['passados', 'Passados']], fAgenda, k => { fAgenda = k; desenhar(); }), ...(dias.size ? [...dias].map(([d, l]) => el('section', { className: 'dia' + (d < hojeISO() && fAgenda !== 'passados' ? ' atrasado' : '') }, el('h2', {}, new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }), ' ', el('small', {}, quandoE(d))), ...l.map(a => { const li = linha(a.t, a.s, a.hora || '', null, a.abrir); return a.reg && !a.feito ? el('div', { className: 'comfeito' }, li, el('button', { onclick: tentar(async () => { await salvarG('compromisso', { ...a.reg, feito: true }); desenhar(); }) }, 'Feito')) : li; }))) : [vazio('Nada marcado aqui.')])];
  };
  TELAS.relatorios = () => {
    const mes = hojeISO().slice(0, 7), meses = Array.from({ length: 6 }, (_, i) => maisMeses(mes + '-01', i - 5).slice(0, 7)), contas = G('conta').filter(c => c.paga && !c.cancelada), dia = q => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(q)), pg = pagosDe();
    const lin = meses.map(m => { const a = soma(contas.filter(c => c.lado === 'receber' && c.paga.startsWith(m)), c => c.valor), b = soma(pg.filter(p => dia(p.pagoEm || p.criado).startsWith(m)), p => p.total), d = soma(contas.filter(c => c.lado === 'pagar' && c.paga.startsWith(m)), c => c.valor); return [new Date(m + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }), a, b, d, a + b - d]; }), tot = ['Total', ...[1, 2, 3, 4].map(i => soma(lin, l => l[i]))], din = l => l.map((x, i) => i ? real(x) : x);
    const fim = G('atendimento').filter(a => ['fechado', 'perdido'].includes(a.etapa)), fe = fim.filter(a => a.etapa === 'fechado').length, serv = new Map(); G('atendimento').filter(a => a.etapa === 'fechado').forEach(a => serv.set(a.servico, (serv.get(a.servico) || 0) + 1));
    const evs = D.conteudo.eventos.map(e => { const ps = pagosDe(e.id), ing = ps.flatMap(p => p.ingressos); return [e.titulo, e.vagas ? `${ing.length} de ${e.vagas}` : String(ing.length), String(ing.filter(i => i.entrou).length), real(soma(ps, p => p.total))]; });
    return [cab('Relatórios', atualizarTudo(), el('button', { onclick: () => print() }, 'Imprimir')), el('div', { className: 'kpis' }, cartao(new Set(G('contrato').filter(k => k.etapa === 'assinado' && (!k.fim || k.fim >= hojeISO())).map(k => k.clienteId)).size, 'Clientes com contrato ativo'), cartao(G('projeto').filter(p => p.status === 'andamento').length, 'Projetos em andamento'), cartao(fim.length ? Math.round(fe / fim.length * 100) + '%' : 'Sem dados', 'Atendimentos que fecharam')),
      bloco('Últimos 6 meses', null, el('div', { className: 'rolar' }, tabela(['Mês', 'Consultoria', 'Ingressos', 'Despesas', 'Saldo'], lin.map(din), din(tot))), el('p', { className: 'ajuda baixo' }, 'Conta o que foi marcado como pago. Ingressos sem descontar a taxa do pagamento.')), bloco('Eventos', null, evs.length ? el('div', { className: 'rolar' }, tabela(['Evento', 'Ingressos', 'Entraram', 'Recebido'], evs)) : vazio('Nenhum evento cadastrado.')), serv.size > 0 && bloco('Serviços fechados', null, el('div', { className: 'rolar' }, tabela(['Serviço', 'Quantidade'], [...serv].sort((a, b) => b[1] - a[1]).map(([a, b]) => [a, String(b)]))))].filter(Boolean);
  };
  TELAS.arquivo = () => telaLista('Arquivo', null, 'Procurar arquivo, cliente ou contrato', null, q => [...G('cliente').map(c => [c, c.nome, () => editarCliente(c)]), ...G('contrato').map(k => [k, `${cliente(k.clienteId).nome} · contrato ${k.numero}`, () => editarContrato(k)])].flatMap(([o, r, ab]) => (o.anexos || []).map(a => ({ a, r, ab }))).filter(x => contem(q, x.a.nome, x.r)).sort((a, b) => b.a.em.localeCompare(a.a.em)).map(x => el('div', { className: 'comfeito' }, linha(x.a.nome, x.r, dataBR(x.a.em), null, x.ab), el('button', { onclick: tentar(() => baixarDoc(x.a)) }, 'Baixar'))));
  TELAS.ajustes = () => {
    const c = structuredClone(config()), g = G('config')[0]; if (!g) for (const k of ['tipoReg', 'em']) delete c[k];
    const serv = listaEdit(c, 'servicos', x => el('div', { className: 'item3 dois' }, ent(x, 'nome', { placeholder: 'Serviço', 'aria-label': 'Serviço', maxLength: 160 }), dinheiro('Valor', x, 'valor', null, true), el('textarea', { className: 'largo', rows: 2, maxLength: 1000, 'aria-label': 'Descrição', placeholder: 'O que está incluído', value: x.desc, oninput: ev => { x.desc = ev.target.value; sujo = true; } })), () => ({ nome: '', desc: '', valor: 0 }), 'Adicionar serviço');
    return [cab('Ajustes'), bloco('Dados nos documentos', null, camposG(c, [['razao', 'Razão social', 'texto', { max: 200 }], ['fantasia', 'Nome nos documentos', 'texto', { max: 160 }], ['cnpj', 'CNPJ', 'texto', { max: 30 }], ['telefone', 'Telefone', 'texto', { max: 40 }], ['endereco', 'Endereço', 'texto', { max: 300 }], ['municipio', 'Cidade dos documentos', 'texto', { max: 120 }], ['representante', 'Quem assina pela Salus', 'texto', { max: 160 }], ['cargo', 'Cargo de quem assina', 'texto', { max: 120 }], ['pix', 'Chave Pix da consultoria', 'texto', { max: 160, ajuda: 'Sai na fatura e na mensagem de cobrança.' }], ['foro', 'Foro do contrato', 'texto', { max: 160 }], ['banco', 'Banco, agência e conta (opcional)', 'longo', { max: 300 }]])),
      bloco('Serviços e valores', null, el('p', { className: 'ajuda baixo' }, 'Aparecem ao montar uma proposta. Não mudam o site.'), serv),
      bloco('Mensagens de cobrança', null, camposG(c, [['avisoAntes', 'Três dias antes', 'longo', { max: 1000 }], ['avisoDia', 'No dia', 'longo', { max: 1000 }], ['avisoDepois', 'Depois de vencida', 'longo', { max: 1000 }]]), el('p', { className: 'ajuda baixo' }, 'O painel troca {nome}, {salus}, {numero}, {descricao}, {valor}, {vencimento} e {pix} pelos dados de cada cobrança.')),
      bloco('Modelo de contrato', null, !c.modeloRevisado && el('p', { className: 'aviso' }, 'Este modelo precisa ser revisado pelo Willian ou por um advogado antes do primeiro contrato.'), el('label', {}, 'Texto', el('textarea', { className: 'texto-contrato', value: c.modelo, maxLength: 40000, oninput: ev => { c.modelo = ev.target.value; sujo = true; } }), el('small', {}, 'As palavras entre chaves, como {cliente} e {valor}, são preenchidas sozinhas.')), camposG(c, [['modeloRevisado', 'O modelo já foi revisado', 'sim']])),
      bloco('Cópia de segurança', null, el('p', {}, 'Baixa um arquivo com clientes, propostas, contratos, contas, projetos, agenda e pedidos de ingressos. Guarde em lugar seguro: ele tem dados pessoais. Os PDFs ficam no Arquivo.'), el('div', { className: 'acoes' }, el('button', { onclick: tentar(async () => { await recarregarG(); const u = URL.createObjectURL(new Blob([JSON.stringify({ em: new Date().toISOString(), gestao: D.gestao, pedidos: D.pedidos, conteudo: D.conteudo }, null, 1)], { type: 'application/json' })); el('a', { href: u, download: `salus-copia-${hojeISO()}.json` }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }) }, 'Baixar cópia'))),
      el('div', { className: 'barra' }, el('button', { className: 'p', onclick: tentar(async () => { conferirCampos(); await salvarG('config', { ...c, id: 'geral' }); sujo = false; desenhar(); avisar('Salvo.'); }) }, 'Salvar'))];
  };
}
