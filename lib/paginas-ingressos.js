// Páginas públicas dos eventos: agenda, evento, compra, pedido, ingresso e certificado.
const db = require('./dados'), ing = require('./ingressos'), pingou = require('./pingou'), qr = require('./qr');
const { h, cru, base, img, linhas, dataPt, videoId, ext, proximos, simbolo, apoioEv, bilheteOferta, filmeEv, precoEv } = require('./pagina');
const real = c => c ? (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Gratuito';
const extra = h`<link rel="stylesheet" href="/ingressos.css"><script src="/ingressos.js" defer></script>`;
const privada = h`<meta name="robots" content="noindex">${extra}`;
const dia = (d, o = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => dataPt(d, o);
const onde = ev => [ev.local, ev.endereco].filter(Boolean).join(', ');
const quando = ev => `${dia(ev.data)}${ev.hora ? `, ${ev.hora}` : ''}`;
const menor = ev => { const l = ing.lotes(ev).filter(x => !x.motivo); return l.length ? Math.min(...l.map(x => x.preco)) : null; };
const seguro = v => cru(JSON.stringify(v).replace(/</g, '\\u003c'));
const teste = () => pingou.teste() && h`<p class="modo-teste">Modo de teste: nenhum pagamento é de verdade.</p>`;
// Endereços: com servidor são rotas; no site do GitHub são páginas prontas, com a chave depois do #.
const U = process.env.SITE_ESTATICO === '1'
  ? { comprar: e => `/comprar.html?evento=${e}`, pedido: k => `/pedido.html#${k}`, recibo: k => `/recibo.html#${k}`, ingresso: c => `/ingresso.html#${c}`, certificado: c => `/certificado.html#${c}`, evento: e => `/${e}.html` }
  : { comprar: e => `/evento/${e}/comprar`, pedido: k => `/pedido/${k}`, recibo: k => `/pedido/${k}/recibo`, ingresso: c => `/ingresso/${c}`, certificado: c => `/certificado/${c}`, evento: e => `/evento/${e}` };
const zapCompartilha = t => 'https://wa.me/?text=' + encodeURIComponent(t);

function agenda() {
  const evs = proximos();
  return base({ titulo: `Eventos | ${db.conteudo.empresa.nome}`, descricao: 'Próximos eventos, cursos e seminários da Salus.', caminho: '/agenda', dados: extra, corpo: h`<section class="faixa bloco agenda"><h1>Próximos eventos</h1>
${evs.length ? h`<ul class="lista-ev">${evs.map(ev => { const p = menor(ev); return h`<li><a href="/evento/${ev.id}"><span class="dataev"><b>${dia(ev.data, { day: '2-digit' })}</b>${dia(ev.data, { month: 'short' }).replace('.', '')}</span><span class="txtev"><strong>${ev.titulo}</strong><span>${[quando(ev), ev.local].filter(Boolean).join('. ')}</span></span><span class="precoev">${ing.aberto(ev) ? (p === null ? 'Esgotado' : p ? `A partir de ${real(p)}` : 'Gratuito') : ev.inscricoes ? 'Inscrições abertas' : 'Em breve'}</span></a></li>`; })}</ul>` : h`<p>Nenhum evento marcado agora. Acompanhe a Salus no Instagram para saber dos próximos.</p>`}
<p class="ja"><a href="/meus-ingressos">Já comprei e quero ver meu ingresso</a></p></section>` });
}

// Tema da escala 5x2: a semana em sete colunas, com sábado e domingo apagados. Liga no painel, no cadastro do evento.
const SEMANA = [['Seg', 'segunda'], ['Ter', 'terça'], ['Qua', 'quarta'], ['Qui', 'quinta'], ['Sex', 'sexta'], ['Sáb', 'sábado'], ['Dom', 'domingo']];
const FOTOS_5X2 = ['turno', 'equipe', 'contrato', 'folha', 'atendimento'];
const cadeira = cru('<svg viewBox="0 0 60 80"><path d="M12 0h36a6 6 0 0 1 6 6v34H6V6a6 6 0 0 1 6-6zM3 45h54v11H3zM8 58h8v22H8zM44 58h8v22h-8z"/></svg>');
const cadeiras = ev => ev.semana && ev.vagas > 0 && ev.vagas <= 80 && h`<div class="cadeiras" aria-hidden="true">${Array.from({ length: ev.vagas }, () => cadeira)}</div><p class="cad-txt">São ${ev.vagas} cadeiras. Uma pode ser sua.</p>`;
const frase = t => { const i = t.indexOf('. '); return i > 0 ? h`<span>${t.slice(0, i + 1)}</span> <span>${t.slice(i + 2)}</span>` : t; };
const topoSemana = (ev, botao) => h`<section class="sem-topo"><div class="sem-foto">${ev.foto && img(ev.foto, 1400, '', 'fetchpriority="high"')}<div class="sem-dias" aria-hidden="true">${SEMANA.map(([c], i) => h`<i class="${i > 4 && 'folga'}"><b>${c}</b></i>`)}</div></div>
<div class="sem-txt"><p class="ev-tema">${ev.tema}</p><h1>${frase(ev.chamada || ev.titulo)}</h1>${ev.chamada && h`<p class="sem-sub">${ev.titulo}</p>`}${ev.lote ? bilheteOferta(ev, precoEv(ev)) : h`<p class="sem-data"><b>${dia(ev.data, { day: '2-digit' })}</b><span><strong>de ${dia(ev.data, { month: 'long' })}, ${dia(ev.data, { weekday: 'long' })}${ev.hora && `, às ${ev.hora}`}</strong>${ev.local || 'O local será confirmado'}</span></p>`}${botao}</div></section>
<section class="sem-horas" aria-label="O que mudou na jornada semanal"><div class="faixa"><h2>Mesmo salário, menos horas de trabalho</h2><ol><li><b>44h</b><span>por semana, como era antes</span></li><li><b>42h</b><span>por semana é o limite agora</span></li><li><b>40h</b><span>por semana a partir de dezembro de 2027</span></li></ol></div></section>`;

function evento(ev, formulario) {
  const aberto = ing.aberto(ev), ls = ing.lotes(ev), livre = ls.some(l => !l.motivo), lugar = onde(ev), v = videoId(ev.video || '');
  const mapa = lugar && 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([lugar, db.conteudo.empresa.cidade].filter(Boolean).join(', '));
  const d = db.conteudo.empresa.dominio, ld = { '@context': 'https://schema.org', '@type': 'Event', name: ev.titulo, startDate: ev.data, description: ev.descricao || undefined, eventStatus: 'https://schema.org/EventScheduled', ...(lugar && { location: { '@type': 'Place', name: ev.local, address: [ev.endereco, db.conteudo.empresa.cidade].filter(Boolean).join(', ') } }), organizer: { '@type': 'Organization', name: db.conteudo.empresa.nome, url: d || undefined } };
  const passado = ev.data < ing.hoje();
  const botao = !passado && (aberto || ev.inscricoes) && h`<a class="botao" href="${aberto && livre ? U.comprar(ev.id) : '#ingressos'}">${aberto ? (livre ? 'Comprar ingresso' : 'Ver ingressos') : 'Garantir minha vaga'}</a>`;
  return base({ titulo: `${ev.titulo} | ${db.conteudo.empresa.nome}`, descricao: ev.descricao || ev.tema || ev.titulo, caminho: '/evento/' + ev.id, dados: h`${extra}<script type="application/ld+json">${seguro(ld)}</script>`, corpo: h`${teste()}
${ev.semana ? topoSemana(ev, botao) : h`<section class="ev-topo">${ev.foto && img(ev.foto, 2000, '', 'fetchpriority="high"')}<div class="faixa"><div>${ev.tema && h`<p class="ev-tema">${ev.tema}</p>`}<h1>${ev.titulo}</h1><p class="ev-quando">${quando(ev)}</p>${ev.local ? h`<p>${ev.local}</p>` : h`<p>O local será confirmado.</p>`}
${botao}</div></div></section>`}
<div class="faixa ev-corpo"><div class="ev-texto">
${ev.filme && h`<section><h2>Veja em 1 minuto</h2>${filmeEv(ev)}</section>`}
${ev.descricao && h`<section><h2>Para quem é</h2><p>${ev.descricao}</p></section>`}
${linhas(ev.topicos).length > 0 && h`<section><h2>O que será tratado</h2><ul class="${ev.semana ? 'decisoes' : 'marcas'}">${linhas(ev.topicos).map((l, i) => h`<li>${ev.semana && FOTOS_5X2[i] && h`<img src="/img/5x2-${FOTOS_5X2[i]}.webp" alt="" loading="lazy" width="900" height="384">`}${ev.semana ? h`<span>${l}</span>` : l}</li>`)}</ul>${ev.aviso && h`<p>${ev.aviso}</p>`}</section>`}
${v && h`<section><h2>Assista</h2><button type="button" class="tocar" data-video="${v}" aria-label="Assistir: ${ev.titulo}"><img src="https://i.ytimg.com/vi/${v}/hqdefault.jpg" alt="" loading="lazy"><i></i></button></section>`}
${linhas(ev.programacao).length > 0 && h`<section><h2>Programação</h2><ul class="prog">${linhas(ev.programacao).map(l => { const m = /^(\d{1,2}[h:]\d{0,2})\s*[-–]?\s*(.+)$/.exec(l); return m ? h`<li><b>${m[1]}</b><span>${m[2]}</span></li>` : h`<li><b></b><span>${l}</span></li>`; })}</ul></section>`}
${linhas(ev.palestrantes).length > 0 && h`<section><h2>Quem fala</h2><ul class="quem">${linhas(ev.palestrantes).map(l => { const [n, ...c] = l.split(','); return h`<li><strong>${n}</strong>${c.length > 0 && h`<span>${c.join(',').trim()}</span>`}</li>`; })}</ul></section>`}
<section><h2>Quando e onde</h2><p class="maiusc">${quando(ev)}${!ev.hora && '. O horário será confirmado'}.</p>${lugar ? h`<p>${lugar}. ${ext(mapa, 'Abrir no mapa')}</p>` : h`<p>O local será confirmado aos inscritos.</p>`}</section>${ev.apoio && h`<section>${apoioEv(ev)}</section>`}
${ev.devolucao && h`<section><h2>Cancelamento e devolução</h2>${linhas(ev.devolucao).map(l => h`<p>${l}</p>`)}</section>`}</div>
<aside class="ev-compra" id="ingressos">${!passado && cadeiras(ev)}${passado ? h`<h2>Evento encerrado</h2><p>Este evento já aconteceu.</p>` : aberto ? chamada(ev, ls, livre) : h`<h2>${ls.length ? 'Ingresso' : 'Inscrição'}</h2>${ls.length > 0 && h`<ul class="lotes">${ls.map(l => h`<li><span><strong>${l.nome}</strong>${l.meia && h`<small>Apresente documento na entrada</small>`}</span><b>${real(l.preco)}</b></li>`)}</ul><p>A venda pelo site ainda não abriu. ${ev.inscricoes && 'Deixe seus dados e a Salus avisa.'}</p>`}${ev.inscricoes ? formulario : !ls.length && h`<p>As inscrições ainda não abriram.</p>`}`}</aside></div>` });
}

const motivo = l => l.motivo === 'em breve' ? `Abre em ${dia(l.inicio, { day: '2-digit', month: '2-digit' })}` : l.motivo;
/** Na página do evento: preço e botão. A compra tem página própria. */
const chamada = (ev, ls, livre) => h`<h2>${ls.length > 1 ? 'Ingressos' : 'Ingresso'}</h2><ul class="lotes">${ls.map(l => h`<li><span><strong>${l.nome}</strong>${l.meia && h`<small>Apresente documento na entrada</small>`}${!l.motivo && l.restam <= 20 && h`<small>${l.restam === 1 ? 'Resta 1' : `Restam ${l.restam}`}</small>`}</span><b>${real(l.preco)}</b>${l.motivo && h`<em>${motivo(l)}</em>`}</li>`)}</ul>
${livre ? h`<a class="botao ir-comprar" href="${U.comprar(ev.id)}">Comprar ingresso</a>${ls.some(l => l.preco) && h`<p class="via"><img src="/img/pingou.webp" alt="Pingou"> Pix, crédito ou débito, pela Pingou</p>`}` : h`<p>Não há ingressos à venda neste momento.</p>`}`;
const podeComprar = ev => ev.data >= ing.hoje() && ing.aberto(ev) && ing.lotes(ev).some(l => !l.motivo);
function comprar(ev) {
  return base({ titulo: `Comprar ingresso | ${ev.titulo}`, descricao: `Ingresso para ${ev.titulo}`, caminho: `/evento/${ev.id}/comprar`, dados: privada, corpo: h`${teste()}<div class="faixa ev-corpo pg-compra"><section class="resumo-ev">${ev.foto && img(ev.foto, 1000, '', '')}<div><h1>${ev.titulo}</h1><p class="maiusc">${quando(ev)}</p><p>${onde(ev) || 'O local será confirmado'}</p><p><a href="${U.evento(ev.id)}">Ver detalhes do evento</a></p></div></section>
<div class="ev-compra">${compra(ev, ing.lotes(ev), true)}</div></div>` });
}

const cx = (id, rot, nome, at, larga) => h`<label for="${id}" class="${larga && 'largo'}">${rot}<input id="${id}" name="${nome}" ${cru(at)}></label>`;
function compra(ev, ls, livre) {
  const max = ev.limite || 10, pago = ls.some(l => l.preco), temCupom = ing.config(ev.id).cupons.length > 0;
  return h`<h2>Ingressos</h2><form class="form-compra" data-evento="${ev.id}" novalidate><ul class="lotes">${ls.map(l => h`<li><span><strong>${l.nome}</strong>${l.meia && h`<small>Apresente documento na entrada</small>`}${!l.motivo && l.ate && h`<small>Até ${dia(l.ate, { day: '2-digit', month: '2-digit' })}</small>`}${!l.motivo && l.restam <= 20 && h`<small>${l.restam === 1 ? 'Resta 1' : `Restam ${l.restam}`}</small>`}</span><b>${real(l.preco)}</b>${l.motivo ? h`<em>${motivo(l)}</em>` : h`<label class="qtd"><span class="oculto">Quantidade de ${l.nome}</span><select name="qtd" data-lote="${l.id}" data-nome="${l.nome}">${Array.from({ length: Math.min(max, l.restam) + 1 }, (_, i) => h`<option value="${i}">${i}</option>`)}</select></label>`}</li>`)}</ul>
${livre ? h`<noscript><p>Ligue o JavaScript do navegador para comprar, ou fale com a Salus pelo WhatsApp.</p></noscript><div class="passos" hidden><fieldset class="nomes"><legend>Quem vai participar</legend><div></div></fieldset>
<fieldset><legend>Quem está comprando</legend>${cx('k-nome', 'Nome completo', 'nome', 'maxlength="100" autocomplete="name"')}${cx('k-email', 'E-mail', 'email', 'type="email" maxlength="160" autocomplete="email"')}${cx('k-tel', 'Telefone com DDD', 'telefone', 'type="tel" maxlength="30" autocomplete="tel"')}${pago && cx('k-doc', 'CPF ou CNPJ de quem paga', 'documento', 'inputmode="numeric" maxlength="20" autocomplete="off"')}</fieldset>
${temCupom && h`<fieldset class="cupom"><legend>Cupom de desconto</legend><div class="junto"><input name="cupom" aria-label="Cupom de desconto" maxlength="30" autocomplete="off"><button type="button" class="botao linha usar-cupom">Aplicar</button></div></fieldset>`}
${pago && h`<fieldset class="formas"><legend>Como quer pagar</legend><label><input type="radio" name="forma" value="pix" checked> Pix</label><label><input type="radio" name="forma" value="cartao"> Cartão de crédito ou débito</label></fieldset><p class="miudo largo">No Pix, o recebedor aparece como Willian Osires. É o responsável pela Salus Consultoria, CNPJ 36.673.495/0001-67.</p>`}
${ev.devolucao && h`<fieldset class="regra-compra"><legend>Cancelamento e devolução</legend>${linhas(ev.devolucao).map(l => h`<p>${l}</p>`)}</fieldset>`}
<p class="total" aria-live="polite"></p><label class="aceite"><input type="checkbox" name="aceite"><span>${ev.devolucao ? 'Li e aceito a regra de cancelamento e devolução acima. Autorizo' : 'Autorizo'} o uso destes dados para a compra e a entrada no evento. <a href="/privacidade" target="_blank">Como cuidamos deles</a></span></label>
<button class="botao concluir">Continuar</button><p class="aviso" role="status"></p>${pago && h`<p class="via"><img src="/img/pingou.webp" alt="Pingou"> Pagamento pela Pingou</p>`}</div>` : h`<p>Não há ingressos à venda neste momento.</p>`}</form>`;
}

const STATUS = { aguardando: 'Aguardando o pagamento', expirado: 'O prazo para pagar terminou', cancelado: 'Pedido cancelado', devolvendo: 'Devolução em andamento', devolvido: 'Valor devolvido', pago: 'Ingresso confirmado' };
const situacao = i => i.entrou ? h`<p class="selo-ok">Entrada registrada</p>` : '';
function pedido(p, origem) {
  const ev = ing.evento(p.evento.id) || p.evento, c = p.cobranca || {}, link = origem + U.pedido(p.chave), varios = p.ingressos.length > 1;
  const pg = h`<section class="faixa bloco pedido" data-chave="${p.chave}" data-status="${p.status}"><h1>${STATUS[p.status]}</h1><p class="maiusc"><strong>${ev.titulo}</strong></p><p class="maiusc">${quando(ev)}${ev.local && `, ${ev.local}`}.</p>
${p.status === 'aguardando' && h`<div class="pagar"><p class="valor">${real(p.total)}</p>${p.forma === 'cartao' ? (c.link ? h`<p>Abra a página segura, escolha crédito ou débito, pague e volte aqui. Seu ingresso aparece sozinho.</p>${ext(c.link, 'Pagar com cartão', 'botao')}` : h`<p>Preparando o pagamento. A página atualiza sozinha.</p>`)
    : c.pix ? h`${c.qr && h`<img class="pix" src="data:image/png;base64,${c.qr}" alt="Código QR do Pix">`}<div><p>Abra o aplicativo do seu banco, escolha Pix e leia o código, ou copie e cole:</p><p class="miudo largo">No Pix, o recebedor aparece como Willian Osires. É o responsável pela Salus Consultoria, CNPJ 36.673.495/0001-67.</p><textarea id="pix" readonly rows="4" aria-label="Código do Pix">${c.pix}</textarea><button type="button" class="botao" data-copiar="pix">Copiar o código do Pix</button></div>` : h`<p>Preparando o Pix. A página atualiza sozinha.</p>`}
<p class="prazo">A vaga fica guardada até ${new Date(p.vence).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' })}. Assim que o pagamento cair, o ingresso aparece nesta página.</p>${pingou.teste() && h`<button type="button" class="botao linha simular">Simular pagamento (teste)</button>`}<p class="aviso" role="status"></p></div>`}
${['expirado', 'cancelado'].includes(p.status) && h`<p>${p.total ? 'Se você já pagou, espere alguns minutos e atualize a página. Se não apareceu, fale com a Salus.' : ''}</p><p><a class="botao" href="${U.evento(p.evento.id)}">Voltar ao evento</a></p>`}
${p.status === 'pago' && h`<div class="acoes nao-imprime"><a class="botao" href="${zapCompartilha(`Meu ingresso para ${ev.titulo}: ${link}`)}" target="_blank" rel="noopener">Mandar para o WhatsApp</a><a class="botao linha" href="mailto:${p.comprador.email}?subject=${encodeURIComponent('Ingresso: ' + ev.titulo)}&body=${encodeURIComponent(link)}">Mandar por e-mail</a><button type="button" class="botao linha imprimir">Imprimir ou salvar em PDF</button></div><p class="nao-imprime">Guarde este endereço: ele abre ${varios ? 'os seus ingressos' : 'o seu ingresso'} quando você precisar.</p>${temRecibo(p) && h`<p class="nao-imprime ver-recibo"><a class="botao" href="${U.recibo(p.chave)}">Abrir o recibo</a> <span>Recibo de ${real(p.total)} no nome de ${p.comprador.nome}</span></p>`}<div class="bilhetes">${p.ingressos.map(i => bilhete(i, ev, origem, p))}</div>`}</section>`;
  return base({ titulo: `Pedido | ${db.conteudo.empresa.nome}`, descricao: 'Seu pedido', dados: privada, corpo: h`${teste()}${pg}` });
}
const numero = p => p.id.slice(0, 8).toUpperCase();
const FORMAS = { pix: 'Pix', cartao: 'Cartão', direto: 'Pago direto à Salus', cortesia: 'Cortesia', gratis: 'Gratuito' };
const quemSomos = () => { const e = db.conteudo.empresa; return [e.nome, e.cnpj && `CNPJ ${e.cnpj}`].filter(Boolean).join(', '); };
/** Valor em centavos escrito por extenso, para o recibo. */
function extenso(c) {
  const U = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'], C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  const ate999 = n => n === 100 ? 'cem' : [C[Math.floor(n / 100)], n % 100 < 20 ? U[n % 100] : [D[Math.floor(n % 100 / 10)], U[n % 10]].filter(Boolean).join(' e ')].filter(Boolean).join(' e ');
  const r = Math.floor(c / 100), ct = c % 100, mil = Math.floor(r / 1000), resto = r % 1000;
  const inteiro = [mil && (mil === 1 ? 'mil' : ate999(mil) + ' mil'), resto && ate999(resto)].filter(Boolean).join(resto && (resto <= 100 || resto % 100 === 0) ? ' e ' : ' ');
  return [r && `${inteiro} ${r === 1 ? 'real' : 'reais'}`, ct && `${ate999(ct)} ${ct === 1 ? 'centavo' : 'centavos'}`].filter(Boolean).join(' e ');
}
const docBr = d => d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d\d)/, '$1.$2.$3-$4') : d.replace(/(\d\d)(\d{3})(\d{3})(\d{4})(\d\d)/, '$1.$2.$3/$4-$5');
const temRecibo = p => p.status === 'pago' && p.total > 0;
function recibo(p, origem) {
  const ev = ing.evento(p.evento.id) || p.evento, e = db.conteudo.empresa, c = p.comprador, grupos = new Map();
  for (const i of p.ingressos) { const k = i.lote + ':' + i.preco, g = grupos.get(k) || { nome: i.loteNome, preco: i.preco, n: 0 }; g.n++; grupos.set(k, g); }
  const linha = (r, v) => v && h`<div><dt>${r}</dt><dd>${v}</dd></div>`;
  return base({ titulo: `Recibo ${numero(p)} | ${e.nome}`, descricao: 'Recibo de pagamento', dados: privada, corpo: h`${teste()}<section class="faixa bloco pedido"><div class="acoes nao-imprime"><button type="button" class="botao imprimir">Imprimir ou salvar em PDF</button><a class="botao linha" href="${zapCompartilha(`Recibo do pagamento de ${ev.titulo}: ${origem}${U.recibo(p.chave)}`)}" target="_blank" rel="noopener">Mandar para o WhatsApp</a><a class="botao linha" href="${U.pedido(p.chave)}">Ver ${p.ingressos.length > 1 ? 'os ingressos' : 'o ingresso'}</a></div>
<article class="recibo"><header><div><p class="b-marca">${simbolo} SALUS</p><p>${quemSomos()}</p><p>${[e.endereco, e.cidade].filter(Boolean).join(', ')}</p>${e.whatsapp && h`<p>WhatsApp ${e.whatsapp}</p>`}</div><div class="r-num"><h1>Recibo</h1><p>Nº ${numero(p)}</p></div></header>
<p class="r-texto">Recebemos de <strong>${c.nome}</strong>${c.documento && `, ${c.documento.length === 11 ? 'CPF' : 'CNPJ'} ${docBr(c.documento)}`}, a quantia de <strong>${real(p.total)}</strong> (${extenso(p.total)}), referente a ${p.ingressos.length} ingresso${p.ingressos.length > 1 && 's'} para <strong>${ev.titulo}</strong>${ev.tema && `, ${ev.tema}`}.</p>
<table><thead><tr><th>Ingresso</th><th>Qtd.</th><th>Valor</th><th>Total</th></tr></thead><tbody>${[...grupos.values()].map(g => h`<tr><td>${g.nome}</td><td>${g.n}</td><td>${real(g.preco)}</td><td>${real(g.preco * g.n)}</td></tr>`)}</tbody><tfoot>${p.desconto > 0 && h`<tr><td colspan="3">Desconto${p.cupom && ` (cupom ${p.cupom})`}</td><td>- ${real(p.desconto)}</td></tr>`}<tr><td colspan="3">Total pago</td><td>${real(p.total)}</td></tr></tfoot></table>
<dl>${linha('Pago em', new Date(p.pagoEm).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'long', timeStyle: 'short' }))}${linha('Forma de pagamento', FORMAS[p.forma])}${linha('Evento', quando(ev))}${linha('Local', onde(ev))}${linha('Participantes', p.ingressos.map(i => i.nome).join(', '))}</dl>
${ev.devolucao && h`<p class="r-regra"><strong>Cancelamento e devolução.</strong> ${linhas(ev.devolucao).join(' ')}</p>`}<p class="r-regra">Este recibo comprova o pagamento e não substitui a nota fiscal. Confira em ${origem}${U.recibo(p.chave)}</p></article></section>` });
}
const partido = c => c.match(/.{4}/g).join('-');
const bilhete = (i, ev, origem, p, soUm) => h`<article class="bilhete"><div><p class="b-marca">${simbolo} SALUS</p><h2>${ev.titulo}</h2><p class="maiusc">${quando(ev)}</p><p>${ev.local || 'Local a confirmar'}</p><p class="b-nome">${i.nome}</p><p>${i.loteNome}${i.preco > 0 && `, ${real(i.preco)}`}${i.meia && '. Apresente documento na entrada'}</p><p class="b-pe">Pedido ${numero(p)}. ${FORMAS[p.forma] || ''}<br>${quemSomos()}</p>${situacao(i)}${i.entrou && ev.certificados && h`<p><a href="${U.certificado(i.codigo)}">Abrir certificado</a></p>`}</div><div class="b-qr">${cru(qr.svg(`${origem}${U.ingresso(i.codigo)}`))}<b>${partido(i.codigo)}</b>${!soUm && h`<a class="nao-imprime" href="${U.ingresso(i.codigo)}">Abrir só este</a>`}</div></article>`;
function ingresso({ p, i }, origem) {
  const ev = ing.evento(p.evento.id) || p.evento, vale = p.status === 'pago';
  return base({ titulo: `Ingresso | ${db.conteudo.empresa.nome}`, descricao: 'Ingresso', dados: privada, corpo: h`<section class="faixa bloco pedido"><div class="porta-ev" data-codigo="${i.codigo}" hidden></div><h1>${vale ? 'Ingresso' : 'Ingresso sem validade'}</h1>${vale ? h`<div class="bilhetes">${bilhete(i, ev, origem, p, true)}</div>` : h`<p>${STATUS[p.status]}.</p>`}</section>` });
}
function meus(lista, buscou) {
  return base({ titulo: `Meus ingressos | ${db.conteudo.empresa.nome}`, descricao: 'Encontre o seu ingresso.', dados: privada, corpo: h`<section class="faixa bloco pedido"><h1>Meus ingressos</h1>${lista?.length > 0 && h`<ul class="lista-ev">${lista.map(p => h`<li><a href="/pedido/${p.chave}"><span class="txtev"><strong>${p.evento.titulo}</strong><span>${dia(p.evento.data)}. ${p.ingressos.length} ingresso${p.ingressos.length > 1 && 's'}</span></span><span class="precoev">${STATUS[p.status]}</span></a></li>`)}</ul>`}${buscou && !lista.length && h`<p>Não achamos compra com esses dados. Confira se são os mesmos usados na hora de comprar.</p>`}
<form class="form busca-ing" method="post" action="/meus-ingressos">${cx('m-email', 'E-mail da compra', 'email', 'type="email" required maxlength="160" autocomplete="email"')}${cx('m-doc', 'CPF, CNPJ ou telefone da compra', 'documento', 'required inputmode="numeric" maxlength="20" autocomplete="off"')}<button class="botao">Procurar</button></form></section>` });
}
function certificado({ p, i }, origem) {
  const ev = ing.evento(p.evento.id), e = db.conteudo.empresa, [quem, ...cargo] = (ev.assina || '').split(',');
  return base({ titulo: `Certificado de ${i.nome}`, descricao: 'Certificado de participação', dados: privada, corpo: h`<section class="faixa bloco pedido"><div class="acoes nao-imprime"><button type="button" class="botao imprimir">Imprimir ou salvar em PDF</button></div><article class="certificado"><p class="b-marca">${simbolo} SALUS</p><h1>Certificado</h1><p>Certificamos que</p><p class="c-nome">${i.nome}</p><p>participou de <strong>${ev.titulo}</strong>${ev.tema && `, ${ev.tema}`}, em ${dia(ev.data, { day: 'numeric', month: 'long', year: 'numeric' })}${ev.local && `, ${ev.local}`}${ev.cargaHoraria && `, com carga horária de ${ev.cargaHoraria}`}.</p>${quem && h`<p class="assina"><strong>${quem}</strong>${cargo.join(',').trim()}</p>`}<p class="confere">${e.nome}${e.cnpj && `, CNPJ ${e.cnpj}`}. Confira em ${origem}${U.certificado(i.codigo)}</p></article></section>` });
}
module.exports = { recibo, temRecibo, extenso, agenda, evento, chamada, comprar, podeComprar, pedido, ingresso, meus, certificado, real, menor };
