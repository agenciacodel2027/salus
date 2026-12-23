// Compra, pagamento e entrada. O servidor confere tudo de novo: aqui é só a tela.
(() => {
  const no = (t, p = {}, ...f) => { const e = Object.assign(document.createElement(t), p); e.append(...f.filter(Boolean)); return e; };
  const real = c => c ? (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Gratuito';
  async function mandar(rota, corpo) {
    if (window.LOJA) return window.LOJA.mandar(rota, corpo); // site do GitHub: quem responde é a Pingou
    let r; try { r = await fetch(rota, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : {}); } catch { throw new Error('Sem conexão. Confira a internet e tente de novo.'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Algo deu errado. Tente de novo.'); return j;
  }
  const f = document.querySelector('.form-compra');
  if (f && f.querySelector('.passos')) {
    const passos = f.querySelector('.passos'), nomes = f.querySelector('.nomes>div'), total = f.querySelector('.total'), aviso = f.querySelector('.aviso'), qtds = [...f.querySelectorAll('[name=qtd]')], bt = f.querySelector('.concluir');
    let cupom = '', vez = 0;
    const itens = () => Object.fromEntries(qtds.filter(q => +q.value).map(q => [q.dataset.lote, +q.value]));
    const dizer = (t, ruim) => { aviso.textContent = t; aviso.className = 'aviso' + (ruim ? ' erro' : ''); };
    async function calcular() {
      const n = ++vez; dizer('');
      if (!Object.keys(itens()).length) return;
      try { const r = await mandar('/calcular', { evento: f.dataset.evento, itens: itens(), cupom }); if (n !== vez) return true;
        total.textContent = (r.desconto ? `Desconto: ${real(r.desconto)}. ` : '') + `Total: ${real(r.total)}`;
        f.querySelectorAll('.formas').forEach(e => e.hidden = !r.total); const doc = f.elements.documento; if (doc) doc.closest('label').hidden = !r.total; bt.textContent = r.total ? 'Ir para o pagamento' : 'Confirmar'; return true;
      } catch (e) { if (n === vez) { total.textContent = ''; dizer(e.message, true); } return false; }
    }
    function mudar() {
      const antes = [...nomes.querySelectorAll('input')].map(i => i.value), novos = [];
      qtds.forEach(q => { for (let i = 0; i < +q.value; i++) novos.push(q.dataset.nome); });
      nomes.replaceChildren(...novos.map((l, i) => no('label', {}, `Participante ${i + 1}${qtds.length > 1 ? ` (${l})` : ''}`, no('input', { name: 'participante', maxLength: 100, autocomplete: 'off', value: antes[i] || '', placeholder: 'Nome completo' }))));
      passos.hidden = !novos.length; calcular();
    }
    qtds.forEach(q => q.addEventListener('change', mudar));
    if (qtds.length === 1 && !+qtds[0].value) { qtds[0].value = '1'; } mudar();
    f.querySelector('.usar-cupom')?.addEventListener('click', async () => { const novo = f.elements.cupom.value.trim(); cupom = novo; if (!await calcular() && novo) { const msg = aviso.textContent; cupom = ''; await calcular(); dizer(msg, true); } });
    f.addEventListener('submit', async ev => {
      ev.preventDefault(); if (bt.disabled) return; bt.disabled = true; dizer('Só um instante...');
      const v = n => f.elements[n]?.value || '';
      try { location.href = (await mandar('/comprar', { evento: f.dataset.evento, itens: itens(), cupom, participantes: [...nomes.querySelectorAll('input')].map(i => i.value), nome: v('nome'), email: v('email'), telefone: v('telefone'), documento: v('documento'), forma: f.querySelector('[name=forma]:checked')?.value || 'pix', aceite: f.elements.aceite.checked })).url; }
      catch (e) { dizer(e.message, true); bt.disabled = false; }
    });
    addEventListener('pageshow', () => { bt.disabled = false; });
  }

  const pd = document.querySelector('.pedido[data-chave]');
  if (pd) {
    const rota = '/pedido/' + pd.dataset.chave, semCodigo = !pd.querySelector('#pix, .pagar a.botao');
    if (['aguardando', 'expirado'].includes(pd.dataset.status)) { const ver = async () => { try { const r = await mandar(rota + '/estado'); if (r.status !== pd.dataset.status || (r.pronto && semCodigo && r.status === 'aguardando')) return location.reload(); } catch {} setTimeout(ver, document.hidden ? 15000 : 5000); }; setTimeout(ver, 3000); }
    pd.querySelector('.simular')?.addEventListener('click', async () => { await mandar(rota + '/simular', {}); location.reload(); });
    pd.querySelector('[data-copiar]')?.addEventListener('click', async ev => { const b = ev.currentTarget, t = document.getElementById(b.dataset.copiar); try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); } b.textContent = 'Código copiado'; });
  }
  document.querySelectorAll('.imprimir').forEach(b => b.addEventListener('click', () => print()));

  // quem está logado no painel vê aqui o botão de confirmar a entrada
  const porta = document.querySelector('.porta-ev');
  if (porta) mandar('/api/estado').then(e => {
    if (!e.logado) return; porta.hidden = false;
    const bt = no('button', { className: 'botao', textContent: 'Confirmar entrada', onclick: async () => {
      bt.disabled = true;
      try { const r = await mandar('/api/ingressos/entrada', { codigo: porta.dataset.codigo }); porta.className = 'porta-ev ' + (r.ok ? 'sim' : 'nao'); porta.replaceChildren(no('strong', { textContent: r.ok ? 'Pode entrar' : 'Não liberar' }), no('p', { textContent: `${r.nome}. ${r.lote}.${r.meia ? ' Confira o documento.' : ''}` }), r.ok ? '' : no('p', { textContent: r.motivo })); }
      catch (er) { porta.append(no('p', { textContent: er.message })); bt.disabled = false; }
    } });
    porta.replaceChildren(no('strong', { textContent: 'Equipe Salus' }), bt);
  }).catch(() => {});
})();
