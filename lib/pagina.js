// Monta as páginas públicas. Tudo o que vem do painel ou do Instagram é escapado por h``.
const db = require('./dados'), { REDES } = require('./esquema'), mapa = require('./mapa');
class Cru { constructor(s) { this.s = s; } }
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const por = v => v instanceof Cru ? v.s : Array.isArray(v) ? v.map(por).join('') : v == null || v === false ? '' : esc(v);
const h = (p, ...v) => new Cru(p.reduce((a, s, i) => a + por(v[i - 1]) + s));
const cru = s => new Cru(s);

const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const estatico = () => process.env.SITE_ESTATICO === '1'; // versão do GitHub: sem servidor, sem venda
const proximos = () => db.conteudo.eventos.filter(e => e.visivel && e.data >= hoje()).sort((a, b) => a.data.localeCompare(b.data));
const dataPt = (d, o) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...o }).format(new Date(d + 'T12:00:00Z'));
const zap = (n, msg) => { const d = n.replace(/\D/g, ''); return `https://wa.me/${d.length > 11 ? d : '55' + d}${msg ? '?text=' + encodeURIComponent(msg) : ''}`; };

const LAMINAS = ['M235 362C330 220 470 40 600 45C645 47 645 75 632 118C630 95 610 85 580 87C480 95 350 230 235 362Z',
  'M238 360C380 215 560 100 735 104C800 108 815 140 770 208C780 165 755 150 715 150C560 155 380 250 238 360Z',
  'M240 360C400 255 600 205 820 208C930 212 985 255 985 290C980 320 950 345 908 370C945 325 945 300 915 283C860 255 760 255 660 264C500 280 360 310 240 360Z'];
const simbolo = cru(`<svg class="simbolo" viewBox="225 35 770 340" aria-hidden="true"><path d="${LAMINAS.join('')}"/></svg>`);
const marca = h`<span class="marca">${simbolo}<b>SALUS</b></span>`;
const img = (f, larg, alt = '', extra = '') => { // fotos do banco de imagens vêm no tamanho certo para cada tela
  const u = w => f.startsWith('https:') ? `${f}?auto=format&fit=crop&q=72&w=${w}` : f;
  return h`<img src="${u(larg)}" ${f.startsWith('https:') && h`srcset="${[480, 800, 1200, 1800, 2400].filter(w => w <= larg * 1.5).map(w => `${u(w)} ${w}w`).join(', ')}" sizes="${larg > 1500 ? '(max-width:700px) 300vw, 100vw' : '(max-width:700px) 90vw, 45vw'}"`} alt="${alt}" ${cru(extra || 'loading="lazy"')}>`;
};
const videoId = l => { try { const u = new URL(l), v = u.searchParams.get('v') || u.pathname.split('/').pop(); return /^[\w-]{11}$/.test(v) ? v : ''; } catch { return ''; } };
const linhas = s => String(s || '').split('\n').map(l => l.trim()).filter(Boolean);
const mapaSvg = h`<svg class="mapa" viewBox="0 0 1000 ${mapa.altura}" role="img" aria-label="Mapa de Minas Gerais com o Alto Paranaíba, o Triângulo Mineiro e o Noroeste de Minas em destaque">
<defs><linearGradient id="brilho" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f7fd6"/><stop offset=".55" stop-color="#1a1552"/></linearGradient></defs>
<path class="resto" d="${mapa.caminhos.resto}"/><path class="reg" data-reg="noroeste" d="${mapa.caminhos.noroeste}"/><path class="reg" data-reg="triangulo" d="${mapa.caminhos.triangulo}"/><path class="reg" data-reg="paranaiba" d="${mapa.caminhos.paranaiba}"/>
<path class="cidade-luz" d="${mapa.cidade}"/>
<g transform="translate(${mapa.coromandel[0]} ${mapa.coromandel[1]})"><circle class="onda" r="16"/><g class="pino"><path class="haste" d="M0 0V-62"/><circle class="base" r="6"/><circle class="bola" cy="-88" r="33"/><text y="-73" text-anchor="middle">S</text></g><text class="cidade" x="48" y="-76">Coromandel</text></g></svg>`;

const ICONES = {
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/>',
  facebook: '<path d="M14 21v-8h3l.5-3.500H14V7.300c0-1 .5-1.800 1.900-1.800H17.600V2.700C15 2.200 10.500 2.200 10.500 7v2.500H7.500V13h3v8"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.500 10.500V17M7.500 7v.1M11.500 17v-6.500M11.500 13.500c0-4 5-4 5 0V17"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
  tiktok: '<path d="M13.500 3v12.500a3.800 3.800 0 1 1-3.800-3.800M13.500 3c.3 3 2.300 5 5.500 5.200"/>',
  whatsapp: '<path d="m3 21 1.400-4.500A9 9 0 1 1 8 20z"/><path d="M8.500 8.500c0 4 3 7 7 7l.7-2-2.200-1-1 1c-1-.4-2.100-1.500-2.500-2.500l1-1-1-2.200z"/>',
  site: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
};
const icone = n => cru(`<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`);
const ext = (href, corpo, classe = '') => h`<a class="${classe}" href="${href}" target="_blank" rel="noopener">${corpo}</a>`;
const redesAtivas = () => REDES.filter(r => db.conteudo.redes[r.id] && db.conteudo.redes[r.id + 'Ativo']).map(r => ({ ...r, url: db.conteudo.redes[r.id] }));

function rodape() {
  const { empresa: e, agencia: a } = db.conteudo;
  const dela = a.site || a.instagram || a.facebook, nomeA = dela ? ext(dela, a.nome) : a.nome;
  const links = [a.instagram && ['instagram', a.instagram, 'Instagram'], a.facebook && ['facebook', a.facebook, 'Facebook'], a.whatsapp && ['whatsapp', zap(a.whatsapp), 'WhatsApp'], a.site && ['site', a.site, 'Site']].filter(Boolean);
  return h`<footer><div class="faixa rodape"><div>${marca}${e.frase && h`<p class="frase">${e.frase}</p>`}<p>${e.endereco && h`${e.endereco}<br>`}${e.cidade}${e.cnpj && h`<br>CNPJ ${e.cnpj}`}</p></div>
<nav aria-label="Rodapé"><a href="/#regioes">Onde atuamos</a><a href="/#servicos">Como trabalhamos</a><a href="/#cursos">Cursos</a><a href="/#publico">Setor público</a><a href="/#sobre">Quem somos</a>${!estatico() && h`<a href="/agenda">Eventos e ingressos</a>`}<a href="/#contato">Contato</a><a href="/privacidade">Privacidade</a></nav>${estatico() ? h`<a class="ir-painel" href="/painel/" rel="nofollow">Painel de gestão</a>` : h`<a class="ir-painel" href="/painel" rel="nofollow">Painel de gestão</a>`}
<div class="redes">${redesAtivas().map(r => ext(r.url, h`${icone(r.id)}${r.nome}`))}</div></div>
${(db.conteudo.parceiras || []).map(p => h`<div class="faixa credito aliada"><div class="parceira">${p.logo && h`<img src="${p.logo}" alt="Logo da ${p.nome}">`}<p>Empresa parceira<strong>${p.site ? ext(p.site, p.nome) : p.nome}</strong>${p.texto && h`<span>${p.texto}</span>`}${p.endereco && h`<span>${p.endereco}</span>`}</p></div>${p.site && ext(p.site, h`${icone('site')}Site`)}</div>`)}
${a.nome && h`<div class="faixa credito"><div class="parceira">${a.logo && h`<img src="${a.logo}" alt="Logo da ${a.nome}">`}<p>Empresa parceira<strong>${nomeA}</strong></p></div><p>Desenvolvido por ${nomeA}</p>${links.map(([i, u, n]) => ext(u, h`${icone(i)}${n}`))}</div>`}</footer>`;
}

const apoioEv = ev => ev.apoio && h`<p class="apoio apoio-ev">${ev.apoioLogo && h`<img src="${ev.apoioLogo}" alt="">`}<span>Apoio: <strong>${ev.apoioSite ? ext(ev.apoioSite, ev.apoio) : ev.apoio}</strong></span></p>`;
// Ingresso com preço e quantidade do lote: capa, seção do evento e topo da página do evento. O site.js atualiza com o que resta de verdade.
const irComprar = id => estatico() ? `/comprar.html?evento=${id}` : `/evento/${id}/comprar`;
const precoEv = ev => { const l = require('./ingressos').lotes(ev).filter(x => !x.motivo).map(x => x.preco); return l.length ? Math.min(...l) : 0; };
const filmeEv = ev => ev.filme && h`<video class="filme" controls playsinline preload="none" width="1920" height="1080" poster="${ev.filmeCapa}" src="${ev.filme}" aria-label="Vídeo do seminário: ${ev.titulo}"></video>`;
function bilheteOferta(ev, preco) {
  const c = preco % 100;
  return h`<div class="bil" data-lote-de="${ev.id}"><div class="bil-e"><span class="bil-lote">${ev.lote || 'Ingresso'}</span>${preco > 0 && h`<p class="bil-preco"><small>R$</small>${Math.floor(preco / 100)}${c > 0 && `,${String(c).padStart(2, '0')}`}</p>`}<p class="bil-dia"><strong>${dataPt(ev.data, { day: 'numeric', month: 'long' })}, ${dataPt(ev.data, { weekday: 'long' }).split('-')[0]}${ev.hora && `, às ${ev.hora}`}</strong><span>${ev.local || 'O local será confirmado'}</span></p></div>${ev.loteQtd > 0 && h`<p class="bil-n"><span>só</span><b>${ev.loteQtd}</b><span>ingressos</span></p>`}</div>`;
}
function base({ titulo, descricao, corpo, caminho = '/', dados = '', classe = 'interna' }) {
  const e = db.conteudo.empresa, d = e.dominio;
  return por(h`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title>
<meta name="description" content="${descricao}"><meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${titulo}"><meta property="og:description" content="${descricao}">${d && h`<meta property="og:image" content="${d}/img/compartilhar.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`}
${d && h`<link rel="canonical" href="${d + caminho}"><meta property="og:url" content="${d + caminho}">`}
<link rel="icon" href="/img/icone.svg" type="image/svg+xml"><meta name="theme-color" content="#0d0b2b"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@108,600..900&family=Cinzel:wght@700&family=Figtree:wght@400;500;600;700&display=swap"><link rel="stylesheet" href="/site.css">${dados}</head><body class="${classe}">
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<header class="faixa topo"><a href="/" aria-label="${e.nome}, início">${marca}</a><nav id="menu" aria-label="Principal"><a href="/#regioes">Onde atuamos</a><a href="/#servicos">Como trabalhamos</a><a href="/#cursos">Cursos</a><a href="/#publico">Setor público</a><a href="/#sobre">Quem somos</a><a href="/#trabalhos">Cases</a></nav><a class="botao" href="/#contato">Contato</a><button type="button" class="abre-menu" aria-expanded="false" aria-controls="menu"><i></i>Menu</button></header>
<main id="conteudo">${corpo}</main>${rodape()}
${e.whatsapp && ext(zap(e.whatsapp, 'Olá! Vim pelo site da Salus.'), h`${icone('whatsapp')}<span>WhatsApp</span>`, 'zap')}
<script src="/site.js" defer></script></body></html>`);
}

const campo = (id, rotulo, extra, nome) => h`<label for="${id}">${rotulo}<input id="${id}" name="${nome}" ${cru(extra)}></label>`;
const formulario = (p, botao, evento) => h`<form class="form" novalidate>${evento && h`<input type="hidden" name="evento" value="${evento}">`}
${campo(p + 'nome', 'Nome', 'required maxlength="120" autocomplete="name"', 'nome')}${campo(p + 'empresa', 'Empresa (opcional)', 'maxlength="120" autocomplete="organization"', 'empresa')}
${campo(p + 'tel', 'Telefone com DDD', 'type="tel" maxlength="30" autocomplete="tel"', 'telefone')}${campo(p + 'email', 'E-mail', 'type="email" maxlength="160" autocomplete="email"', 'email')}
${!evento && h`<label class="largo" for="${p}texto">Mensagem<textarea id="${p}texto" name="texto" rows="4" maxlength="3000" required></textarea></label>`}
<label class="mel" aria-hidden="true">Site<input name="site" tabindex="-1" autocomplete="off"></label>
<label class="aceite largo" for="${p}aceite"><input id="${p}aceite" type="checkbox" name="aceite"><span>Autorizo o uso destes dados para a Salus me responder. <a href="/privacidade">Como cuidamos deles</a></span></label>
<button class="botao">${botao}</button><p class="aviso" role="status"></p></form>`;

const formEvento = ev => formulario('e-', 'Enviar inscrição', ev.id);
function inicio() {
  const ing = require('./ingressos');
  const c = db.conteudo, { textos: x, empresa: e, desafios, servicos, cursos, equipe, trabalhos, midia } = c;
  const eventos = proximos(), ev = eventos[0], ig = db.instagram, redes = redesAtivas(), insta = redes.find(r => r.id === 'instagram');
  const faltam = ev ? Math.round((Date.parse(ev.data) - Date.parse(hoje())) / 864e5) : 0;
  const telas = c.capas.map(k => ({ ...k, link: '#' + k.destino }));
  if (ev) telas.unshift({ ev, titulo: ev.capa || ev.chamada || ev.titulo }); // o próximo evento abre o carrossel, com arte própria
  const telaEvento = (k, i) => {
    const e = k.ev, ing = require('./ingressos'), ps = ing.lotes(e).filter(l => !l.motivo).map(l => l.preco), p = ps.length ? Math.min(...ps) : 0, d = k.titulo.indexOf('. ') + 1;
    const m = k.titulo.indexOf('. ') + 1 || k.titulo.indexOf(' no '), vende = !!e.vendas && p > 0;
    return h`<div class="tela tela-ev ${i === 0 && 'viva'}">${(e.fotoCapa || e.foto) && img(e.fotoCapa || e.foto, 1400, '', i ? 'loading="lazy"' : 'fetchpriority="high"')}<div class="faixa"><p class="ev-selo">${e.tema || 'Próximo evento'}</p>${cru(i ? '<p class="h1">' : '<h1>')}${m > 0 ? h`${k.titulo.slice(0, m)} <em>${k.titulo.slice(m + 1)}</em>` : k.titulo}${cru(i ? '</p>' : '</h1>')}${e.gancho && h`<p class="ev-gancho">${e.gancho}</p>`}
${bilheteOferta(e, p)}<div class="ev-linha"><a class="botao" data-compra href="${vende ? irComprar(e.id) : '/evento/' + e.id}">${vende ? 'Comprar ingresso' : 'Garantir minha vaga'}</a><a class="ev-mais" href="/evento/${e.id}">Ver detalhes</a></div></div></div>`; };
  const areas = [...new Set(cursos.map(k => k.area))], videos = midia.map(m => ({ ...m, id: videoId(m.video) })).filter(m => m.id);
  const ld = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: e.nome, description: e.frase, areaServed: ['Alto Paranaíba', 'Triângulo Mineiro', 'Noroeste de Minas'], ...(e.cidade && { address: { '@type': 'PostalAddress', addressLocality: e.cidade, streetAddress: e.endereco || undefined } }), ...(e.whatsapp && { telephone: e.whatsapp }), ...(e.dominio && { url: e.dominio }), sameAs: redes.map(r => r.url) };
  const contatos = [e.whatsapp && ext(zap(e.whatsapp), h`${icone('whatsapp')}${e.whatsapp}`), e.telefone && h`<a href="tel:${e.telefone.replace(/[^\d+]/g, '')}">${e.telefone}</a>`, e.email && h`<a href="mailto:${e.email}">${e.email}</a>`, (e.endereco || e.cidade) && ext('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([e.endereco, e.cidade].filter(Boolean).join(', ')), [e.endereco, e.cidade].filter(Boolean).join(', ')), e.horario && h`<span>${e.horario}</span>`].filter(Boolean);
  const guia = { zap: e.whatsapp ? zap(e.whatsapp) : '', desafios: desafios.map(({ titulo, publico, tema, texto }) => ({ titulo, publico, tema, texto })) };
  const seguro = v => cru(JSON.stringify(v).replace(/</g, '\\u003c'));
  return base({ classe: 'casa', titulo: `${e.nome} | ${e.frase || 'Cursos, mentorias e palestras'}`, descricao: 'Cursos, treinamentos, mentorias e palestras em gestão para empresas, câmaras municipais e prefeituras de Minas Gerais.', dados: h`<link rel="preconnect" href="https://images.unsplash.com"><script type="application/ld+json">${seguro(ld)}</script>`, corpo: h`
<section class="telas" aria-roledescription="carrossel" aria-label="Destaques">${telas.map((k, i) => k.ev ? telaEvento(k, i) : h`<div class="tela ${i === 0 && 'viva'}">${k.foto && img(k.foto, 2000, '', i ? 'loading="lazy"' : 'fetchpriority="high"')}<div class="faixa">${cru(i ? '<p class="h1">' : '<h1>')}${k.titulo}${cru(i ? '</p>' : '</h1>')}<p>${k.texto}</p>${k.botao && h`<a class="botao" href="${k.link}">${k.botao}</a>`}</div></div>`)}
${telas.length > 1 && h`<div class="faixa controles" hidden>${telas.map((k, i) => h`<button type="button" class="passo" aria-label="Ver destaque ${i + 1}"><span></span><b>${k.titulo}</b></button>`)}<button type="button" class="pausa" aria-label="Pausar a troca de fotos"></button></div>`}</section>
<section class="regioes" id="regioes"><div class="faixa"><div><h2 class="surge">Onde a Salus atua</h2><p>Com base em Coromandel, atendemos empresas e órgãos públicos de três regiões de Minas.</p><ul><li><button type="button" data-reg="paranaiba">Alto Paranaíba</button></li><li><button type="button" data-reg="triangulo">Triângulo Mineiro</button></li><li><button type="button" data-reg="noroeste">Noroeste de Minas</button></li></ul>
<a class="botao" href="#contato" data-assunto="atendimento na minha cidade">Levar a Salus para minha cidade</a></div>${mapaSvg}</div></section>
${videoId(x.video) && h`<section class="oque" id="o-que-e"><div class="faixa"><div><h2 class="surge">O que é a Salus</h2>${x.videoTexto && h`<p>${x.videoTexto}</p>`}</div><button type="button" class="tocar surge" data-video="${videoId(x.video)}" aria-label="Assistir: O que é a Salus"><img src="https://i.ytimg.com/vi/${videoId(x.video)}/hqdefault.jpg" alt="" loading="lazy"><i></i></button></div></section>`}
<section class="diagnostico" id="diagnostico"><div class="faixa"><div class="intro"><h2>Qual é o seu desafio?</h2><p>Responda duas perguntas e veja por onde começar.</p></div>
<div class="guia" aria-live="polite"><noscript><p>Fale com a gente pelo <a href="#contato">formulário de contato</a>.</p></noscript></div></div><script type="application/json" id="guia-dados">${seguro(guia)}</script></section>
${ev && (() => { const p = precoEv(ev), vende = !!ev.vendas && p > 0, volta = linhas(ev.devolucao)[0]; return h`<section class="evento" id="evento"><div class="faixa"><div class="sobre-evento"><p class="dia"><em data-dia="${ev.data}">${faltam > 1 ? `Faltam ${faltam} dias` : faltam === 1 ? 'É amanhã' : 'É hoje'}</em> ${ev.tema}</p><h2>${ev.titulo}</h2><p>${ev.descricao}</p>${linhas(ev.topicos).length > 0 && h`<ul>${linhas(ev.topicos).map(l => h`<li>${l}</li>`)}</ul>`}${apoioEv(ev)}</div>
<div class="ev-oferta">${bilheteOferta(ev, p)}${vende ? h`<a class="botao" data-compra href="${irComprar(ev.id)}">Comprar ingresso</a><p>Pix, crédito ou débito. ${volta}</p><p><a href="/evento/${ev.id}">Ver todos os detalhes</a></p>` : ev.inscricoes && h`<details><summary class="botao">Garantir minha vaga</summary>${formulario('e-', 'Enviar inscrição', ev.id)}</details>`}</div></div>
${ev.filme && h`<div class="faixa ev-filme">${filmeEv(ev)}</div>`}
${eventos.length > 1 && h`<ul class="faixa outros">${eventos.slice(1, 5).map(o => h`<li><b>${dataPt(o.data, { day: '2-digit', month: '2-digit' })}</b> ${estatico() ? o.titulo : h`<a href="/evento/${o.id}">${o.titulo}</a>`}</li>`)}</ul>`}</section>`; })()}
${servicos.length > 0 && h`<section class="faixa bloco" id="servicos"><h2 class="surge">${x.servicosTitulo}</h2><div class="vitrine">${servicos.map(s => h`<a class="cartao surge" href="#contato" data-assunto="${s.titulo}">${s.foto && img(s.foto, 800)}<div><h3>${s.titulo}</h3><p>${s.texto}</p><span>Pedir informações</span></div></a>`)}</div></section>`}
${cursos.length > 0 && h`<section class="cursos" id="cursos"><div class="faixa"><div class="cab-cursos"><h2 class="surge">${x.cursosTitulo}</h2><p>${x.cursosTexto}</p></div>
<div class="filtros" hidden><label for="busca">Buscar tema<input id="busca" type="search" placeholder="Ex.: vendas, liderança, IA" autocomplete="off"></label><div role="group" aria-label="Filtrar por área"><button type="button" aria-pressed="true" data-area="">Todos</button>${areas.map(a => h`<button type="button" aria-pressed="false" data-area="${a}">${a}</button>`)}</div></div>
<ul class="temas">${cursos.map(k => h`<li data-area="${k.area}"><a href="#contato" data-assunto="${k.titulo}"><small>${k.area}</small>${k.titulo}</a></li>`)}<li class="fixo"><a href="#contato" data-assunto="outro tema"><small>Sob medida</small>Preciso de outro tema</a></li></ul>
${x.parceiros && h`<p class="parceiros">${x.parceiros} <a href="#contato" data-assunto="ser parceiro da Salus">Fale com a gente</a></p>`}</div></section>`}
<section class="publico" id="publico">${x.publicoFoto && img(x.publicoFoto, 1400)}<div class="texto"><h2 class="surge">${x.publicoTitulo}</h2><p>${x.publicoTexto}</p><ul><li>Câmaras municipais</li><li>Prefeituras</li><li>Secretarias de Educação e escolas</li><li>Instituições</li></ul><a class="botao" href="#contato" data-assunto="treinamento para o setor público">Pedir uma proposta</a></div></section>
<section class="faixa bloco sobre" id="sobre"><div class="dupla"><h2 class="surge">${x.sobreTitulo}</h2><div>${x.sobreTexto.split(/\n+/).map(p => h`<p>${p}</p>`)}${x.proposito && h`<p class="proposito">${x.proposito}</p>`}</div></div>
<div class="mvv">${x.missao && h`<article class="surge"><h3>Missão</h3><p>${x.missao}</p></article>`}${x.visao && h`<article class="surge"><h3>Visão</h3><p>${x.visao}</p></article>`}${x.valores && h`<article class="surge"><h3>Valores</h3><ul>${linhas(x.valores).map(v => h`<li>${v}</li>`)}</ul></article>`}</div>
${equipe.length > 0 && h`<ul class="equipe">${equipe.map(p => { const topo = h`${p.foto ? img(p.foto, 400) : h`<span class="inicial" aria-hidden="true">${p.nome.split(' ').slice(0, 2).map(n => n[0]).join('')}</span>`}<span class="quem"><strong>${p.nome}</strong><span>${p.cargo}</span></span>`; return h`<li>${p.texto ? h`<details name="equipe"><summary>${topo}<span class="mais" aria-hidden="true"></span></summary><div class="bio">${linhas(p.texto).map(l => h`<p>${l}</p>`)}</div></details>` : h`<div class="ficha">${topo}</div>`}</li>`; })}</ul>`}</section>
${(trabalhos.length > 0 || videos.length > 0) && h`<section class="casos" id="trabalhos"><div class="faixa"><h2 class="surge">${x.trabalhosTitulo}</h2>
${videos.length > 0 && h`<div class="videos">${videos.map(v => h`<article class="surge"><button type="button" class="tocar" data-video="${v.id}" aria-label="Assistir: ${v.titulo}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><i></i></button><h3>${v.titulo}</h3><p>${v.veiculo}</p>${v.instagram && h`<p class="no-insta">${ext(v.instagram, h`${icone('instagram')}Ver no Instagram`)}</p>`}</article>`)}</div>`}
<div class="trabalhos">${trabalhos.map(w => h`<figure class="surge">${w.foto && img(w.foto, 600, `Foto: ${w.titulo}`)}<figcaption><h3>${w.titulo}</h3><p>${w.texto}</p></figcaption></figure>`)}</div></div></section>`}
${redes.length > 0 && insta && ig.posts.length > 0 && h`<section class="faixa bloco"><h2>No Instagram</h2><div class="posts">${ig.posts.map(p => ext(p.link, h`<img src="${p.foto}" alt="${p.legenda || 'Publicação no Instagram'}" loading="lazy">${p.video && h`<span>Vídeo</span>`}`))}</div></section>`}
<section class="contato" id="contato"><div class="faixa"><div>${x.chamada && h`<p class="chamada">${x.chamada}</p>`}<h2>${x.contatoTitulo}</h2><p>${x.contatoTexto}</p><div class="dados">${contatos}</div><div class="redes">${redes.map(r => ext(r.url, h`${icone(r.id)}${r.nome}`))}</div></div>${formulario('c-', 'Enviar mensagem', '')}</div></section>
<div class="barra-cel"><a class="botao" href="#diagnostico">Por onde começar?</a></div>` });
}

function privacidade() {
  const e = db.conteudo.empresa, canal = e.email || e.whatsapp || e.telefone;
  return base({ titulo: `Privacidade | ${e.nome}`, descricao: `Como a ${e.nome} cuida dos seus dados.`, caminho: '/privacidade', corpo: h`<article class="faixa bloco leitura"><h1>Privacidade</h1>
<h2>O que recebemos</h2><p>Quando você envia um formulário, recebemos nome, empresa, telefone, e-mail e a mensagem que escreveu.</p>
<h2>Para que usamos</h2><p>Para responder ao seu contato e organizar a participação nos eventos em que você se inscreveu. Não vendemos esses dados.</p>${h`<h2>Compra de ingressos</h2><p>Na compra, guardamos também o CPF ou CNPJ de quem paga, o nome de cada participante e o horário da entrada no evento. O nome e o CPF ou CNPJ de quem paga vão para a Pingou, que processa o pagamento.${estatico() && ' A Pingou também guarda, para a Salus, os dados da compra e os ingressos.'} O site não recebe o número do seu cartão.</p>`}
<h2>Visitas e cookies</h2><p>Contamos quantas vezes o site é aberto por dia, sem identificar ninguém. O site não usa cookies de propaganda. As letras são carregadas do Google Fonts, que recebe o endereço de internet do seu aparelho. O mesmo acontece com algumas fotos, que vêm do Unsplash, e com as capas dos vídeos, que vêm do YouTube. O vídeo em si só é carregado quando você clica para assistir.</p>
<h2>Seus direitos</h2><p>Pela Lei Geral de Proteção de Dados, você pode pedir para ver, corrigir ou apagar seus dados. ${canal ? `Fale com a gente: ${canal}.` : h`Use o <a href="/#contato">formulário de contato</a>.`}</p></article>` });
}
const naoAchou = () => base({ titulo: 'Página não encontrada', descricao: 'Página não encontrada', corpo: h`<section class="faixa bloco leitura"><h1>Esta página não existe</h1><p>O endereço pode ter mudado.</p><p><a class="botao" href="/">Voltar ao início</a></p></section>` });
const robots = () => `User-agent: *\nDisallow: /painel\nDisallow: /api/\n${db.conteudo.empresa.dominio ? `Sitemap: ${db.conteudo.empresa.dominio}/sitemap.xml\n` : ''}`;
const sitemap = () => { const d = esc(db.conteudo.empresa.dominio || 'http://localhost:3000'); return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${d}/</loc></url><url><loc>${d}/agenda</loc></url>${proximos().map(e => `<url><loc>${d}/evento/${esc(e.id)}</loc></url>`).join('')}<url><loc>${d}/privacidade</loc></url></urlset>`; };
module.exports = { filmeEv, apoioEv, bilheteOferta, precoEv, h, cru, base, img, linhas, dataPt, videoId, ext, simbolo, formEvento, inicio, privacidade, naoAchou, robots, mapa: sitemap, proximos, hoje };
