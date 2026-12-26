// Telas de ingressos do painel. Usa as funções de painel.js.
const real = c => ((c || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const centavos = s => { s = String(s).replace(/[R$\s]/g, ''); if (!s) return null; const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s); if (!Number.isFinite(n) || n < 0) throw new Error('Preço inválido. Exemplo: 75,00'); return Math.round(n * 100); };
const hora = q => new Date(q).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const RST = { pago: 'Pago', aguardando: 'Aguardando pagamento', expirado: 'Prazo vencido', cancelado: 'Cancelado', devolvendo: 'Devolvendo', devolvido: 'Devolvido' };
let evAtual = '';
function baixarPlanilha(ps) {
  const f = q => new Date(q).toLocaleString('pt-BR'), n = v => (v / 100).toFixed(2).replace('.', ','), cel = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const l = [['Pedido em', 'Evento', 'Participante', 'Lote', 'Preço', 'Situação', 'Entrou em', 'Código', 'Comprador', 'Telefone', 'E-mail', 'Forma', 'Total do pedido', 'Cupom'], ...ps.flatMap(p => p.ingressos.map(i => [f(p.criado), p.evento.titulo, i.nome, i.loteNome, n(i.preco), p.status, i.entrou ? f(i.entrou) : '', i.codigo, p.comprador.nome, p.comprador.telefone, p.comprador.email, p.forma, n(p.total), p.cupom]))];
  const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + l.map(x => x.map(cel).join(';')).join('\r\n')], { type: 'text/csv' })), download: 'ingressos-salus.csv' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const buscarPedidos = async () => { D.pedidos = await api('ingressos/lista'); };
function escolherEvento(mudar) {
  const m = new Map(D.conteudo.eventos.map(e => [e.id, e.titulo])); D.pedidos.forEach(p => { if (!m.has(p.evento.id)) m.set(p.evento.id, p.evento.titulo + ' (removido)'); });
  if (!m.has(evAtual)) evAtual = [...m.keys()][0] || '';
  const s = el('select', { 'aria-label': 'Evento', onchange: ev => { if (sujo && !confirm('Há alterações sem salvar. Trocar mesmo assim?')) { ev.target.value = evAtual; return; } sujo = false; evAtual = ev.target.value; mudar(); } }, [...m].map(([k, t]) => el('option', { value: k, selected: k === evAtual }, t)));
  s.style.cssText = 'width:auto;max-width:100%;margin:0'; return s;
}
const semEvento = t => [cab(t), el('p', {}, 'Cadastre um evento primeiro, em Eventos.')];
const zapDe = (tel, t) => { const n = tel.replace(/\D/g, ''); return n.length >= 10 ? `https://wa.me/${n.length > 11 ? n : '55' + n}?text=${encodeURIComponent(t)}` : ''; };
const num = (n, r) => el('div', {}, el('b', {}, String(n)), r);

TELAS.vendas = () => {
  const sel = escolherEvento(desenhar); if (!evAtual) return semEvento('Vendas de ingressos');
  const ev = D.conteudo.eventos.find(e => e.id === evAtual), ps = D.pedidos.filter(p => p.evento.id === evAtual && (p.aviso !== 'teste' || p.status === 'pago')), pagos = ps.filter(p => p.status === 'pago'), n = l => l.reduce((s, p) => s + p.ingressos.length, 0);
  const corpo = el('div'), busca = el('input', { type: 'search', placeholder: 'Nome, telefone ou código', 'aria-label': 'Procurar', oninput: () => mostrar() }), filtro = el('select', { 'aria-label': 'Situação', onchange: () => mostrar() }, el('option', { value: '' }, 'Todas as situações'), Object.entries(RST).map(([k, r]) => el('option', { value: k }, r)));
  const semTaxa = p => tentar(async () => {
    const rota = `ingressos/pedido/${p.id}/devolver`; let r = await api(rota, 'POST', { sem_taxa: true, so_ver: true });
    if (!Array.isArray(r)) {
      if (!confirm(`${p.comprador.nome} pagou ${real(p.total)}. Voltam ${real(r.devolver)}, já sem a taxa.\n\nO dinheiro sai da conta e o ingresso deixa de valer. Não dá para desfazer.\n\nNos primeiros 7 dias, o cliente tem direito ao valor inteiro: use só se ele concordou com o desconto.`)) return;
      r = await api(rota, 'POST', { sem_taxa: true, confirmado: r.devolver });
    }
    D.pedidos = r; desenhar(); avisar(RST[D.pedidos.find(x => x.id === p.id).status]);
  });
  const agir = (p, acao, pergunta) => tentar(async () => { if (pergunta && !confirm(pergunta)) return; D.pedidos = await api(`ingressos/pedido/${p.id}/${acao}`, 'POST', {}); desenhar(); avisar(RST[D.pedidos.find(x => x.id === p.id).status]); });
  function mostrar() {
    const q = busca.value.toLowerCase().trim(), l = ps.filter(p => (!filtro.value || p.status === filtro.value) && (!q || [p.comprador.nome, p.comprador.telefone, p.comprador.email, ...p.ingressos.flatMap(i => [i.nome, i.codigo])].join(' ').toLowerCase().includes(q)));
    corpo.replaceChildren(...(l.length ? l.map(p => { const link = D.pingou.nuvem ? `${D.pingou.site}/pedido.html#${p.chave}` : `${location.origin}/pedido/${p.chave}`, z = zapDe(p.comprador.telefone, p.status === 'pago' ? `Olá! Aqui está o seu ingresso para ${p.evento.titulo}: ${link}` : `Olá! Aqui é da Salus, sobre o seu pedido para ${p.evento.titulo}: ${link}`), online = p.origem === 'site' && p.total;
      return el('article', { className: 'msg' }, el('header', {}, el('h3', {}, p.comprador.nome), el('span', {}, RST[p.status]), el('span', {}, p.origem === 'cortesia' ? 'Cortesia' : p.origem === 'direto' ? `${real(p.total)}, pago direto` : p.total ? `${real(p.total)}, ${p.forma === 'cartao' ? 'cartão' : 'Pix'}` : 'Gratuito'), el('span', {}, hora(p.criado))),
        el('p', {}, p.ingressos.map(i => `${i.nome} (${i.loteNome}${i.entrou ? ', entrou' : ''})`).join('; ')), p.cupom && el('p', {}, `Cupom ${p.cupom}: ${real(p.desconto)} de desconto`), p.aviso && el('p', { className: 'erro' }, p.aviso),
        el('div', { className: 'acoes' }, el('a', { className: 'bt', href: linkDe('pedido', p.chave), target: '_blank' }, p.status === 'pago' ? 'Abrir ingresso' : 'Abrir pedido'), p.status === 'pago' && p.total > 0 && el('a', { className: 'bt', href: linkDe('recibo', p.chave), target: '_blank' }, 'Abrir recibo'), z && el('a', { className: 'bt', href: z, target: '_blank', rel: 'noopener' }, 'Mandar no WhatsApp'),
          online && ['aguardando', 'expirado', 'cancelado', 'devolvendo'].includes(p.status) && el('button', { onclick: agir(p, 'conferir') }, 'Conferir pagamento'),
          (p.status === 'aguardando' || (p.status === 'pago' && !online)) && el('button', { className: 'x', onclick: agir(p, 'cancelar', `Cancelar o pedido de ${p.comprador.nome}? O ingresso deixa de valer.`) }, 'Cancelar'),
          online && p.status === 'pago' && el('button', { className: 'x', onclick: agir(p, 'devolver', `Devolver ${real(p.total)} para ${p.comprador.nome}? O dinheiro sai da conta e o ingresso deixa de valer. Não dá para desfazer.`) }, 'Devolver'),
          online && D.pingou.nuvem && p.status === 'pago' && el('button', { className: 'x', onclick: semTaxa(p) }, 'Devolver sem a taxa'))); }) : [el('p', {}, 'Nenhum pedido aqui.')]));
  }
  mostrar();
  const ls = D.lotes[evAtual]?.lotes || [], av = { tipo: 'cortesia', lote: ls[0]?.id || '', nomes: '', telefone: '', evento: evAtual };
  const lote = el('label', { hidden: true }, 'Lote', el('select', { onchange: e => av.lote = e.target.value }, ls.map(x => el('option', { value: x.id }, `${x.nome}, ${real(x.preco)}`))));
  const manual = ev && el('details', { className: 'item' }, el('summary', {}, 'Emitir cortesia ou venda paga direto à Salus'), el('div', {}, el('div', { className: 'campos' },
    el('label', {}, 'Tipo', el('select', { onchange: e => { av.tipo = e.target.value; lote.hidden = av.tipo !== 'direto'; } }, el('option', { value: 'cortesia' }, 'Cortesia'), el('option', { value: 'direto' }, 'Paga direto à Salus'))), lote,
    el('label', {}, 'WhatsApp (opcional)', el('input', { type: 'tel', maxLength: 30, oninput: e => av.telefone = e.target.value })), el('label', { className: 'largo' }, 'Participantes (um nome completo por linha)', el('textarea', { oninput: e => av.nomes = e.target.value }))),
    el('div', { className: 'acoes' }, el('button', { className: 'p', onclick: tentar(async () => { D.pedidos = await api('ingressos/avulso', 'POST', av); desenhar(); avisar('Ingresso emitido.'); }) }, 'Emitir'))));
  const barra = el('div', { className: 'campos' }, busca, filtro); barra.style.marginBottom = '12px';
  return [cab('Vendas de ingressos', sel), el('div', { className: 'numeros' }, num(ev?.vagas ? `${n(pagos)} de ${ev.vagas}` : n(pagos), 'ingressos confirmados'), num(real(pagos.reduce((s, p) => s + p.total, 0)), 'recebido, sem tirar as taxas'), num(n(ps.filter(p => p.status === 'aguardando')), 'aguardando pagamento')),
    el('div', { className: 'acoes' }, el('button', { onclick: tentar(async () => { await buscarPedidos(); desenhar(); }) }, 'Atualizar'), NUVEM ? el('button', { onclick: () => baixarPlanilha(ps) }, 'Baixar planilha') : el('a', { className: 'bt', href: '/api/ingressos/planilha/' + evAtual }, 'Baixar planilha'), ev && el('a', { className: 'bt', href: linkDe('evento', evAtual), target: '_blank' }, 'Ver a página do evento')), el('br'), manual, barra, corpo];
};

let camera = null;
const fecharCamera = () => { camera?.getTracks().forEach(t => t.stop()); camera = null; };
TELAS.entrada = () => {
  fecharCamera(); const sel = escolherEvento(desenhar); if (!evAtual) return semEvento('Entrada do evento');
  const certos = D.conteudo.eventos.find(e => e.id === evAtual)?.certificados, resp = el('div', { role: 'status', className: 'resposta' }), corpo = el('div'), conta = el('div', { className: 'numeros' }), campo = el('input', { autocomplete: 'off', placeholder: 'Código do ingresso ou nome', 'aria-label': 'Código do ingresso ou nome', oninput: () => mostrar() });
  const todos = () => D.pedidos.filter(p => p.evento.id === evAtual && p.status === 'pago').flatMap(p => p.ingressos).sort((a, b) => a.nome.localeCompare(b.nome));
  async function marcar(codigo, desfazer) {
    let r; try { r = await api('ingressos/entrada', 'POST', { codigo, evento: evAtual, desfazer }); } catch (e) { r = { ok: false, nome: 'Não liberar', motivo: e.message }; }
    resp.className = 'resposta ' + (r.ok ? 'sim' : 'nao'); resp.replaceChildren(el('strong', {}, r.desfeito ? 'Entrada desfeita' : r.ok ? 'Pode entrar' : 'Não liberar'), el('p', {}, r.ok || r.lote ? `${r.nome}. ${r.lote}.${r.meia && r.ok ? ' Confira o documento.' : ''}` : ''), r.motivo ? el('p', {}, r.motivo) : '');
    navigator.vibrate?.(r.ok ? 80 : [200, 80, 200]); await buscarPedidos().catch(() => {}); mostrar();
  }
  function mostrar() {
    const l = todos(), q = campo.value.toLowerCase().trim(); conta.replaceChildren(num(l.filter(i => i.entrou).length, 'já entraram'), num(l.length, 'ingressos válidos'));
    const v = l.filter(i => !q || i.nome.toLowerCase().includes(q) || i.codigo.toLowerCase().includes(q.replace(/-/g, '')));
    corpo.replaceChildren(el('ul', { className: 'falta' }, v.map(i => el('li', {}, el('span', {}, el('strong', {}, i.nome), el('small', {}, `${i.loteNome}${i.entrou ? '. Entrou ' + hora(i.entrou) : ''}`)), certos && i.entrou && el('a', { className: 'bt', href: linkDe('certificado', i.codigo), target: '_blank' }, 'Certificado'), i.entrou ? el('button', { onclick: tentar(async () => { if (confirm(`Desfazer a entrada de ${i.nome}?`)) await marcar(i.codigo, true); }) }, 'Desfazer') : el('button', { className: 'p', onclick: tentar(() => marcar(i.codigo)) }, 'Confirmar entrada')))), v.length ? '' : el('p', {}, 'Ninguém encontrado.'));
  }
  const f = el('form', { className: 'leitor', onsubmit: async ev => { ev.preventDefault(); const c = campo.value.trim(); if (c.replace(/.*\//, '').replace(/[^a-z0-9]/gi, '').length !== 12) return; campo.value = ''; await marcar(c); campo.focus(); } }, campo, el('button', { className: 'p' }, 'Confirmar código'));
  const video = el('video', { muted: true, playsInline: true, hidden: true }), pode = 'BarcodeDetector' in window && navigator.mediaDevices;
  const ler = pode && el('button', { onclick: tentar(async () => {
    if (camera) { fecharCamera(); video.hidden = true; ler.textContent = 'Ler com a câmera'; return; }
    const det = new BarcodeDetector({ formats: ['qr_code'] }); try { camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { throw new Error('Libere o uso da câmera para este site.'); }
    video.srcObject = camera; video.hidden = false; await video.play(); ler.textContent = 'Fechar a câmera'; let ultimo = '', quando = 0;
    const rodar = async () => { if (!camera || !video.isConnected) return fecharCamera(); try { const [c] = await det.detect(video); if (c && (c.rawValue !== ultimo || Date.now() - quando > 6000)) { ultimo = c.rawValue; quando = Date.now(); await marcar(c.rawValue); } } catch {} setTimeout(rodar, 250); }; rodar();
  }) }, 'Ler com a câmera');
  const equipe = D.pingou.nuvem && el('details', { className: 'item' }, el('summary', {}, 'Usar o celular na porta'), el('div', {}, el('p', {}, 'Gere uma senha e passe só para a equipe. No celular, abra o endereço, digite a senha uma vez e depois leia os ingressos com a câmera. Uma senha nova cancela a anterior.'), el('div', { className: 'acoes' }, el('button', { onclick: tentar(async ev => { const b = document.getElementById('senha-porta'), r = await api('ingressos/porta/' + evAtual, 'POST', {}); b.textContent = `${D.pingou.site}/entrada.html?evento=${evAtual}   Senha: ${r.senha}`; }) }, 'Gerar senha da equipe')), el('p', { id: 'senha-porta', role: 'status' })));
  mostrar();
  return [cab('Entrada do evento', sel), conta, equipe, el('p', { className: 'ajuda' }, pode ? 'Leia o QR com a câmera, digite o código ou procure pelo nome.' : 'Aponte a câmera do celular para o QR e abra o link: aparece o botão Confirmar entrada. Você também pode digitar o código ou procurar pelo nome.'), pode && ler, video, resp, f, corpo].filter(Boolean);
};

TELAS.lotes = () => {
  const sel = escolherEvento(desenhar), eventos = D.conteudo.eventos; if (!eventos.length) return semEvento('Lotes e cupons');
  if (!eventos.some(e => e.id === evAtual)) evAtual = eventos[0].id;
  const v = structuredClone(D.lotes[evAtual] || { lotes: [], cupons: [] }), corpo = el('div'), campos = (l, ...cs) => el('div', { className: 'campos' }, cs.map(([rot, k, at = {}]) => at.type === 'checkbox' ? el('label', { className: 'sim' }, el('input', { type: 'checkbox', checked: !!l[k], onchange: e => { l[k] = e.target.checked; sujo = true; } }), rot) : el('label', {}, rot, el('input', { ...at, value: l[k] ?? '', oninput: e => { l[k] = e.target.value; sujo = true; } }))));
  const din = c => c == null ? '' : (c / 100).toFixed(2).replace('.', ',');
  v.lotes.forEach(l => l.preco = din(l.preco)); v.cupons.forEach(c => { if (c.tipo === 'valor') c.valor = din(c.valor); });
  const tirar = (l, i, r) => el('div', { className: 'acoes' }, el('button', { type: 'button', className: 'x', onclick: () => { l.splice(i, 1); sujo = true; mostrar(); } }, r));
  const aviso = l => { // mostra o preço final enquanto a pessoa digita
    const p = el('p', { className: 'ajuda', role: 'status' }), T = D.taxas;
    const pinta = () => { let b; try { b = centavos(l.preco); } catch { b = null; } const f = !b ? 0 : l.taxa ? Math.ceil(Math.max(b + T.pixFixo, (b + T.cartaoFixo) / (1 - T.cartaoPct / 100)) / 100 - 1e-9) * 100 : b; p.textContent = !b ? '' : `Quem compra paga ${real(f)}. Depois da taxa, a Salus recebe ${real(f - T.pixFixo)} no Pix e ${real(Math.floor(f - f * T.cartaoPct / 100 - T.cartaoFixo))} no cartão.`; };
    pinta(); setTimeout(() => p.parentElement?.addEventListener('input', pinta)); return p;
  };
  const mostrar = () => corpo.replaceChildren(...v.lotes.map((l, i) => el('details', { className: 'item', open: true }, el('summary', {}, l.nome || 'Novo lote'), el('div', {}, campos(l, ['Nome', 'nome', { maxLength: 60, placeholder: 'Primeiro lote' }], ['Quanto a Salus quer receber, em reais (0 = gratuito)', 'preco', { inputMode: 'decimal', placeholder: '75,00' }], ['Quantidade (vazio = até acabar as vagas)', 'quantidade', { type: 'number', min: 1 }], ['Começa a vender em (opcional)', 'inicio', { type: 'date' }], ['Vende até (opcional)', 'ate', { type: 'date' }], ['Meia-entrada: pedir documento na entrada', 'meia', { type: 'checkbox' }], ['Embutir a taxa da Pingou no preço', 'taxa', { type: 'checkbox' }]), aviso(l), tirar(v.lotes, i, 'Remover lote')))),
    el('div', { className: 'acoes' }, el('button', { type: 'button', onclick: () => { v.lotes.push({ nome: '', preco: '', quantidade: '', inicio: '', ate: '', meia: false, taxa: true }); sujo = true; mostrar(); } }, 'Adicionar lote')), el('br'), el('h2', {}, 'Cupons de desconto'), el('br'),
    ...v.cupons.map((c, i) => el('details', { className: 'item', open: true }, el('summary', {}, c.codigo || 'Novo cupom'), el('div', {}, el('label', {}, 'Tipo de desconto', el('select', { onchange: e => { c.tipo = e.target.value; sujo = true; } }, el('option', { value: 'porcento', selected: c.tipo === 'porcento' }, 'Porcentagem'), el('option', { value: 'valor', selected: c.tipo === 'valor' }, 'Valor em reais, na compra toda'))), el('br'), campos(c, ['Código', 'codigo', { maxLength: 30, placeholder: 'SALUS10' }], ['Desconto', 'valor', { inputMode: 'decimal' }], ['Quantas compras podem usar (vazio = sem limite)', 'usos', { type: 'number', min: 1 }], ['Vale até (opcional)', 'ate', { type: 'date' }]), tirar(v.cupons, i, 'Remover cupom')))),
    el('div', { className: 'acoes' }, el('button', { type: 'button', onclick: () => { v.cupons.push({ codigo: '', tipo: 'porcento', valor: '', usos: '', ate: '' }); sujo = true; mostrar(); } }, 'Adicionar cupom')));
  mostrar(); const ev = eventos.find(e => e.id === evAtual), n = x => x === '' || x == null ? null : Number(x);
  return [cab('Lotes e cupons', sel), !ev.vendas && el('p', { className: 'ajuda' }, 'As vendas deste evento estão desligadas. Ligue em Eventos, na opção Vender ingressos.'), ev.vendas && !D.pingou.ligada && el('p', { className: 'ajuda' }, D.pingou.teste ? 'Modo de teste: os pagamentos são de mentira.' : 'A venda abre no site quando a Pingou estiver ligada, em Pagamentos.'), corpo,
    el('div', { className: 'barra' }, el('button', { className: 'p', onclick: tentar(async () => { D.lotes[evAtual] = await api('ingressos/lotes/' + evAtual, 'PUT', { lotes: v.lotes.map(l => ({ ...l, preco: centavos(l.preco), quantidade: n(l.quantidade) })), cupons: v.cupons.map(c => ({ ...c, valor: c.tipo === 'valor' ? centavos(c.valor) : n(c.valor), usos: n(c.usos) })) }); sujo = false; desenhar(); avisar('Salvo.'); }) }, 'Salvar'), el('a', { href: linkDe('evento', evAtual), target: '_blank' }, 'Ver a página do evento'))].filter(Boolean);
};

TELAS.pagamentos = () => {
  const p = D.pingou, d = { url: '', app: p.app || 'salus', chave: '' };
  if (p.ligada) return [cab('Pagamentos (Pingou)'), el('section', { className: 'ig' }, el('h2', {}, 'Pingou ligada'), el('p', {}, `Código do aplicativo: ${p.app}`), el('p', {}, p.url), el('div', {}, el('button', { className: 'x', onclick: tentar(async () => { if (!confirm('Desligar a Pingou? As vendas pagas param na hora.')) return; D.pingou = await api('ingressos/pingou', 'DELETE'); desenhar(); }) }, 'Desligar')))];
  return [cab('Pagamentos (Pingou)'), p.teste && el('p', { className: 'erro' }, 'Modo de teste ligado: os pagamentos são de mentira.'), el('section', { className: 'ig' }, el('h2', {}, 'Ligar a Pingou'), el('p', {}, 'Peça o endereço, o código e a chave do aplicativo na Pingou e cole aqui. A chave fica guardada só no servidor.'),
    el('label', {}, 'Endereço', el('input', { type: 'url', autocomplete: 'off', oninput: e => d.url = e.target.value })), el('label', {}, 'Código do aplicativo', el('input', { value: d.app, autocomplete: 'off', oninput: e => d.app = e.target.value })), el('label', {}, 'Chave', el('input', { type: 'password', autocomplete: 'off', oninput: e => d.chave = e.target.value })),
    el('div', {}, el('button', { className: 'p', onclick: tentar(async () => { D.pingou = await api('ingressos/pingou', 'POST', d); desenhar(); avisar('Pingou ligada.'); }) }, 'Ligar'))), el('p', { className: 'ajuda' }, '')].filter(Boolean);
};
