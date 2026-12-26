document.documentElement.classList.add('js');
// dias que faltam para o evento, contados na hora; depois da data, o evento some
const conta = document.querySelector('[data-dia]');
if (conta) {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()), d = Math.round((Date.parse(conta.dataset.dia) - Date.parse(hoje)) / 864e5);
  if (d < 0) { document.getElementById('evento').remove(); const t = document.querySelector('.tela-ev'); if (t) { document.querySelectorAll('.passo')[[...document.querySelectorAll('.tela')].indexOf(t)]?.remove(); t.remove(); } }
  else conta.textContent = d > 1 ? `Faltam ${d} dias` : d === 1 ? 'É amanhã' : 'É hoje';
}
const ZAP = document.documentElement.dataset.zap; // só na versão sem servidor (GitHub): os formulários abrem o WhatsApp
const olho = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('sim'); olho.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.surge').forEach(e => olho.observe(e));
const barra = document.querySelector('.barra-cel');
if (barra) { // aparece depois da abertura e some no formulário
  const visto = new Map(), ver = new IntersectionObserver(es => { es.forEach(e => visto.set(e.target, e.isIntersecting)); barra.classList.toggle('sim', ![...visto.values()].some(Boolean)); });
  document.querySelectorAll('.telas, .diagnostico, .contato').forEach(e => ver.observe(e));
}
for (const f of document.querySelectorAll('.form:not(.busca-ing)')) f.addEventListener('submit', async ev => {
  ev.preventDefault();
  const b = f.querySelector('button'), a = f.querySelector('.aviso'), d = Object.fromEntries(new FormData(f));
  if (ZAP) {
    const falta = !d.nome.trim() ? 'Escreva seu nome.' : !d.evento && !d.texto.trim() ? 'Escreva sua mensagem.' : '';
    if (falta) { a.className = 'aviso erro'; a.textContent = falta; return; }
    const msg = [d.evento ? `Olá! Quero garantir minha vaga: ${(document.querySelector('#evento h2') || document.querySelector('.sem-sub') || document.querySelector('h1')).textContent}` : d.texto.trim(), `Nome: ${d.nome.trim()}`, d.empresa && `Empresa: ${d.empresa}`, d.telefone && `Telefone: ${d.telefone}`, d.email && `E-mail: ${d.email}`].filter(Boolean).join('\n');
    window.open(`${ZAP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    a.className = 'aviso ok'; a.textContent = 'O WhatsApp abriu com a sua mensagem pronta. Toque em enviar por lá.'; return;
  }
  d.aceite = f.elements.aceite.checked; b.disabled = true; a.className = 'aviso'; a.textContent = 'Enviando...';
  try {
    const r = await fetch('/contato', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro || 'Não foi possível enviar agora. Tente de novo.');
    f.reset(); a.className = 'aviso ok'; a.textContent = d.evento ? 'Inscrição recebida. A Salus vai entrar em contato com você.' : 'Mensagem recebida. A Salus vai responder para você.';
  } catch (e) { a.className = 'aviso erro'; a.textContent = e instanceof TypeError ? 'Sem conexão. Confira a internet e tente de novo.' : e.message; }
  b.disabled = false;
});
// clicar num tema já começa a mensagem do formulário
const texto = document.getElementById('c-texto'); let pronto = '';
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, at, ...f) => { const e = Object.assign(document.createElement(tag), at); e.append(...f.filter(Boolean)); return e; };
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-assunto]');
  if (!a || (texto.value.trim() && texto.value !== pronto)) return;
  texto.value = pronto = `Olá! Quero saber mais sobre: ${a.dataset.assunto}.`;
});

// abertura: troca de foto a cada 7 segundos, com pausa
const telas = document.querySelector('.telas'), lista = telas ? [...telas.querySelectorAll('.tela')] : [];
if (lista.length > 1) {
  const passos = [...telas.querySelectorAll('.passo')], pausa = telas.querySelector('.pausa'); let n = 0, tempo, quer = !parado;
  const agendar = () => { clearTimeout(tempo); telas.classList.toggle('gira', quer); pausa.classList.toggle('parada', !quer); pausa.setAttribute('aria-label', quer ? 'Pausar a troca de fotos' : 'Voltar a trocar as fotos'); if (quer) tempo = setTimeout(() => ir(n + 1), 7000); };
  const ir = i => { n = (i + lista.length) % lista.length; lista.forEach((t, k) => { t.classList.toggle('viva', k === n); t.inert = k !== n; }); passos.forEach((p, k) => { p.classList.toggle('viva', k === n); p.setAttribute('aria-current', k === n); }); agendar(); };
  telas.querySelector('.controles').hidden = false; passos.forEach((p, k) => p.addEventListener('click', () => ir(k))); pausa.addEventListener('click', () => { quer = !quer; agendar(); });
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(tempo) : agendar());
  let x0; telas.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); telas.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) ir(n + (d < 0 ? 1 : -1)); }, { passive: true });
  ir(0);
}

// diagnóstico: para quem, qual desafio, indicação e WhatsApp com a mensagem pronta
const guia = document.querySelector('.guia');
if (guia) {
  const dados = JSON.parse(document.getElementById('guia-dados').textContent), QUEM = { empresa: 'Minha empresa', publico: 'Câmara, prefeitura ou instituição', pessoa: 'Para mim' };
  const mostrar = (foco, ...f) => { guia.replaceChildren(...f.filter(Boolean)); if (foco) guia.querySelector('h3').focus({ preventScroll: true }); };
  const titulo = t => el('h3', { textContent: t, tabIndex: -1 }), voltar = f => el('button', { type: 'button', className: 'voltar', textContent: 'Voltar', onclick: f });
  const botoes = l => el('div', { className: 'opcoes' }, ...l.map(([t, f]) => el('button', { type: 'button', textContent: t, onclick: f })));
  const um = foco => mostrar(foco, el('p', { className: 'etapa', textContent: 'Pergunta 1 de 2' }), titulo('O treinamento é para quem?'), botoes(Object.entries(QUEM).filter(([k]) => dados.desafios.some(d => d.publico === k)).map(([k, t]) => [t, () => dois(k)])));
  const dois = k => mostrar(true, el('p', { className: 'etapa', textContent: 'Pergunta 2 de 2' }), titulo('O que mais pesa hoje?'), botoes(dados.desafios.filter(d => d.publico === k).map(d => [d.titulo, () => fim(k, d)])), voltar(() => um(true)));
  const fim = (k, d) => {
    const msg = `Olá! Fiz o diagnóstico no site da Salus. É para: ${QUEM[k].toLowerCase()}. Meu desafio: ${d.titulo.toLowerCase()}. O site indicou: ${d.tema}. Quero saber mais.`;
    mostrar(true, el('p', { className: 'etapa', textContent: 'Comece por aqui' }), titulo(`Seu desafio: ${d.titulo}`), el('p', { className: 'indicado', textContent: d.tema }), el('p', { textContent: d.texto }),
      el('div', { className: 'acoes' }, dados.zap && el('a', { className: 'botao verde', href: `${dados.zap}?text=${encodeURIComponent(msg)}`, target: '_blank', rel: 'noopener', textContent: 'Falar no WhatsApp' }), el('a', { className: 'botao linha', href: '#contato', textContent: 'Prefiro o formulário', onclick: () => { if (!texto.value.trim() || texto.value === pronto) texto.value = pronto = msg; } })), voltar(() => dois(k)));
  };
  um(false);
}

// busca e filtro de cursos
const filtros = document.querySelector('.filtros');
if (filtros) {
  const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), busca = document.getElementById('busca'), bs = [...filtros.querySelectorAll('button')], itens = [...document.querySelectorAll('.temas li:not(.fixo)')]; let area = '';
  const SIGLAS = { ia: 'inteligencia artificial', rh: 'pessoas', camara: 'camaras', prefeitura: 'publica', mulher: 'feminino', mulheres: 'feminino', dinheiro: 'financeira', financas: 'financeira' };
  const filtrar = () => { const q = limpo(busca.value.trim()), alvo = SIGLAS[q] || q; itens.forEach(i => { i.hidden = (area && i.dataset.area !== area) || !limpo(i.textContent).includes(alvo); }); };
  filtros.hidden = false; busca.addEventListener('input', filtrar);
  bs.forEach(b => b.addEventListener('click', () => { area = b.dataset.area; bs.forEach(o => o.setAttribute('aria-pressed', o === b)); filtrar(); }));
}

// vídeo só carrega do YouTube depois do clique
document.querySelectorAll('.tocar').forEach(b => b.addEventListener('click', () => b.replaceWith(el('iframe', { src: `https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1`, title: b.getAttribute('aria-label'), allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' }))));

// mapa: região acende junto com o nome
const regs = [...document.querySelectorAll('[data-reg]')], acender = r => regs.forEach(e => e.classList.toggle('sim', e.dataset.reg === r));
regs.forEach(e => { for (const t of ['pointerenter', 'focus', 'click']) e.addEventListener(t, () => acender(e.dataset.reg)); });
// apresentação: o pino cai e as três regiões acendem uma a uma, quando o mapa aparece na tela
const mapa = document.querySelector('.mapa');
if (mapa) {
  const ordem = ['paranaiba', 'triangulo', 'noroeste'], ligar = r => regs.filter(e => e.dataset.reg === r).forEach(e => e.classList.add('acesa'));
  let mexeu = false; regs.forEach(e => ['pointerenter', 'focus', 'click'].forEach(t => e.addEventListener(t, () => { mexeu = true; })));
  if (parado) { mapa.classList.add('chegou'); ordem.forEach(ligar); acender(ordem[0]); }
  else { const vm = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; vm.disconnect(); mapa.classList.add('chegou'); [...ordem, ordem[0]].forEach((r, i) => setTimeout(() => { ligar(r); if (!mexeu) acender(r); }, 900 + i * 900)); }, { threshold: .35 }); vm.observe(mapa); }
}

// menu do celular e do tablet
const abre = document.querySelector('.abre-menu'), menu = document.getElementById('menu');
if (abre) {
  const mudar = v => { abre.setAttribute('aria-expanded', v); menu.classList.toggle('aberto', v); };
  abre.addEventListener('click', () => mudar(abre.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) mudar(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.topo')) mudar(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { mudar(false); abre.focus(); } });
}

// Ingressos do lote: mostra quantos restam de verdade e avisa quando acaba.
const bils = [...document.querySelectorAll('[data-lote-de]')], apiLote = document.documentElement.dataset.vendas;
if (bils.length && apiLote) fetch(apiLote + '/evento', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ evento: bils[0].dataset.loteDe }) }).then(r => r.ok ? r.json() : null).then(r => {
  if (!r?.lotes?.length) return;
  const l = r.lotes.find(x => !x.motivo), acabou = !l || !r.aberto;
  for (const b of bils) {
    const n = b.querySelector('.bil-n'); if (l) b.querySelector('.bil-lote').textContent = l.nome;
    if (n) { const [antes, num, depois] = n.children; if (acabou) { antes.textContent = ''; num.textContent = '0'; depois.textContent = 'esgotado'; } else if (l.restam < (l.quantidade || l.restam)) { antes.textContent = l.restam === 1 ? 'resta' : 'restam'; num.textContent = l.restam; depois.textContent = l.restam === 1 ? 'ingresso' : 'ingressos'; } else num.textContent = l.restam; }
  }
  if (acabou) for (const a of document.querySelectorAll('[data-compra]')) { a.textContent = 'Ver detalhes'; a.href = `./${bils[0].dataset.loteDe}.html`; }
}).catch(() => {});
