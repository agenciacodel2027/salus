// Roda no navegador do comprador, no site do GitHub. O exportar.js junta este arquivo com as telas de paginas-ingressos.js.
// As telas são as mesmas do servidor; os dados vêm da Pingou. Endereços: pedido.html#chave (o que vem depois do # não vai para o GitHub).
(() => {
  const { API, exigir, estado } = LOJA_BASE, telas = exigir('./paginas-ingressos'), { h } = exigir('./pagina');
  const q = new URLSearchParams(location.search), pagina = document.body.dataset.loja || document.querySelector('[data-loja]')?.dataset.loja, alvo = document.getElementById('conteudo');
  const guarda = { ler: (o, k) => { try { return o().getItem(k); } catch { return null; } }, por: (o, k, v) => { try { o().setItem(k, v); } catch {} } };
  const S = () => sessionStorage, L = () => localStorage;
  if (q.has('teste')) guarda.por(S, 'teste', '1');
  const teste = guarda.ler(S, 'teste') === '1', chave = () => decodeURIComponent(location.hash.slice(1));
  async function pedir(rota, corpo) {
    let r; try { r = await fetch(`${API}/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }); } catch { throw new Error('Sem conexão. Confira a internet e tente de novo.'); }
    const j = await r.json().catch(() => ({})); if (!r.ok || j.erro || !("ok" in j)) throw Object.assign(new Error(j.erro || 'Algo deu errado. Tente de novo.'), { http: r.status }); return j;
  }
  // o que ingressos.js pede ao servidor, traduzido para a Pingou
  const porta = () => { try { return JSON.parse(guarda.ler(L, 'porta')) || null; } catch { return null; } };
  window.LOJA = { async mandar(rota, corpo) {
    if (rota === '/calcular') return await pedir('calcular', corpo);
    if (rota === '/comprar') return { url: './pedido.html#' + (await pedir('comprar', { ...corpo, teste })).chave };
    if (/^\/pedido\/\w+\/estado$/.test(rota)) { const { pedido } = await pedir('pedido', { chave: rota.split('/')[2] }); return { status: pedido.status, pronto: !!pedido.cobranca }; }
    if (rota === '/api/estado') return { logado: !!porta() };
    if (rota === '/api/ingressos/entrada') return await pedir('entrada', { ...porta(), ...corpo });
    throw new Error('Algo deu errado. Tente de novo.');
  } };
  const carregar = () => document.body.append(Object.assign(document.createElement('script'), { src: './ingressos.js' }));
  const html = v => String(typeof v === 'string' ? v : v.s).replace(/(href|src)="\/(?!\/)/g, '$1="./');
  function mostrar(corpo, r) { alvo.innerHTML = html(h`${r?.teste && h`<p class="modo-teste">Modo de teste: nenhum pagamento é de verdade.</p>`}${corpo}`); carregar(); }
  const recado = (titulo, texto, botao) => mostrar(h`<section class="faixa bloco pedido"><h1>${titulo}</h1><p>${texto}</p><p>${botao || h`<a class="botao" href="/index.html">Voltar ao início</a>`}</p></section>`);
  const usar = r => { estado.evento = r.evento || r.pedido?.evento; estado.lotes = r.lotes || []; estado.aberto = r.aberto; estado.cupom = r.cupom; return estado.evento; };
  const vendendo = r => r.aberto && (!r.teste || teste);

  const TELAS = {
    async evento() { // página de vendas: se a venda estiver aberta, troca a reserva pelo WhatsApp por preço e botão de comprar
      const r = await pedir('evento', { evento: document.querySelector('[data-evento-loja]').dataset.eventoLoja }).catch(() => null); if (!r || !vendendo(r)) return;
      const ev = usar(r), livre = r.lotes.some(l => !l.motivo), caixa = document.getElementById('ingressos'), cadeiras = [...caixa.querySelectorAll('.cadeiras,.cad-txt')].map(e => e.outerHTML).join('');
      caixa.innerHTML = cadeiras + html(telas.chamada(ev, r.lotes, livre));
      document.querySelectorAll('a.botao[href="#ingressos"]').forEach(a => { a.textContent = livre ? 'Comprar ingresso' : 'Ver ingressos'; if (livre) a.href = `./comprar.html?evento=${ev.id}`; });
      if (r.teste) alvo.insertAdjacentHTML('afterbegin', '<p class="modo-teste">Modo de teste: nenhum pagamento é de verdade.</p>');
    },
    async comprar() {
      const id = q.get('evento') || '', volta = /^[a-z0-9-]+$/.test(id) && h`<a class="botao" href="/${id}.html">Voltar ao evento</a>`;
      const r = await pedir('evento', { evento: id }).catch(e => { recado('Não foi possível abrir a compra', e.message, volta); }); if (!r) return;
      const ev = usar(r); if (!vendendo(r) || !r.lotes.some(l => !l.motivo)) return recado(vendendo(r) ? 'Ingressos esgotados' : 'A venda pelo site ainda não abriu', 'Veja na página do evento como falar com a Salus.', volta);
      document.title = `Comprar ingresso | ${ev.titulo}`; mostrar(telas.comprar(ev), r);
    },
    async pedido() { const r = await achar('pedido', { chave: chave() }); if (r) mostrar(telas.pedido(r.pedido, location.origin), r); },
    async recibo() { const r = await achar('pedido', { chave: chave() }); if (!r) return; if (!telas.temRecibo(r.pedido)) return recado('Recibo indisponível', 'O recibo aparece depois que o pagamento é confirmado.'); document.title = `Recibo ${r.pedido.id.slice(0, 8).toUpperCase()} | Salus`; mostrar(telas.recibo(r.pedido, location.origin), r); },
    async ingresso() { const r = await achar('ingresso', { codigo: chave() }); if (r) mostrar(telas.ingresso({ p: r.pedido, i: r.ingresso }, location.origin), r); },
    async certificado() { const r = await achar('ingresso', { codigo: chave() }); if (!r) return; if (!r.ingresso.entrou || r.pedido.status !== 'pago' || !r.pedido.evento.certificados) return recado('Certificado indisponível', 'O certificado aparece depois da participação no evento.'); mostrar(telas.certificado({ p: r.pedido, i: r.ingresso }, location.origin), r); },
    async entrada() { // a equipe digita a senha uma vez; depois, é só ler o QR com a câmera do celular
      const p = porta(), id = q.get('evento') || p?.evento || '';
      if (p) { const ok = await pedir('entrada', p).catch(e => e); if (ok.ok) { mostrar(h`<section class="faixa bloco pedido"><h1>Entrada liberada neste aparelho</h1><p><strong>${ok.evento}</strong></p><p>Aponte a câmera do celular para o QR do ingresso e abra o link. Aparece o botão Confirmar entrada.</p><form class="form busca-ing" id="f-cod"><label for="cod" class="largo">Ou digite o código do ingresso<input id="cod" maxlength="20" autocomplete="off" required></label><button class="botao">Conferir</button></form><p class="ver-recibo"><button type="button" class="botao linha" id="sair">Sair deste aparelho</button></p></section>`);
        document.getElementById('f-cod').onsubmit = e => { e.preventDefault(); location.href = './ingresso.html#' + document.getElementById('cod').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
        document.getElementById('sair').onclick = () => { try { localStorage.removeItem('porta'); } catch {} location.reload(); }; return; } }
      mostrar(h`<section class="faixa bloco pedido"><h1>Equipe da entrada</h1><p>Digite a senha que o painel da Salus gerou para este evento.</p><form class="form busca-ing" id="f-porta"><label for="senha" class="largo">Senha da equipe<input id="senha" maxlength="20" autocomplete="off" required></label><button class="botao">Entrar</button><p class="aviso largo" role="status"></p></form></section>`);
      document.getElementById('f-porta').onsubmit = async e => { e.preventDefault(); const d = { evento: id, porta: document.getElementById('senha').value }, a = e.target.querySelector('.aviso'); try { await pedir('entrada', d); guarda.por(L, 'porta', JSON.stringify(d)); location.reload(); } catch (er) { a.textContent = er.message; a.className = 'aviso largo erro'; } };
    },
  };
  async function achar(rota, corpo) { try { const r = await pedir(rota, corpo); usar(r); return r; } catch (e) { if (e.http === 404) recado('Não encontramos este endereço', 'Confira se o link está completo ou fale com a Salus pelo WhatsApp.'); else recado('Não foi possível abrir agora', e.message, h`<a class="botao" href="">Tentar de novo</a>`); } }
  addEventListener('hashchange', () => location.reload());
  TELAS[pagina]?.();
})();
