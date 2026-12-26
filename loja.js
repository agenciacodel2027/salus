// Gerado por exportar.js. Não edite aqui.
const LOJA_BASE = (() => {
  const process = { env: { SITE_ESTATICO: '1' } }, estado = { evento: null, lotes: [], aberto: false }, prontos = {
    './dados': { conteudo: { empresa: {"nome":"Salus","cnpj":"36.673.495/0001-67","endereco":"Rua Egídio Machado, 982, Centro","cidade":"Coromandel, MG","whatsapp":"+55 34 99120-3526","dominio":"https://www.somossalus.com.br"}, eventos: [], redes: {} } }, './esquema': { REDES: [] }, './mapa': { caminhos: {}, coromandel: [0, 0] }, './pingou': { teste: () => false },
    './ingressos': { hoje: () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()), evento: id => estado.evento?.id === id ? estado.evento : null, lotes: () => estado.lotes, aberto: () => estado.aberto, config: () => ({ cupons: estado.cupom ? [1] : [] }) } };
  const fontes = {'./qr': (module, require) => {// QR Code sem dependências: modo byte, correção M, versões 1 a 10 (até 213 letras).
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCOS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const brutos = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return Math.floor(n / 8); };
const mult = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
function divisor(grau) { const r = Array(grau).fill(0); r[grau - 1] = 1; let raiz = 1; for (let i = 0; i < grau; i++) { for (let j = 0; j < grau; j++) { r[j] = mult(r[j], raiz); if (j + 1 < grau) r[j] ^= r[j + 1]; } raiz = mult(raiz, 2); } return r; }
function resto(dados, div) { const r = Array(div.length).fill(0); for (const b of dados) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mult(c, f); }); } return r; }

function matriz(texto) {
  const bytes = [...new TextEncoder().encode(texto)];
  let v = 1; const cabe = x => brutos(x) - ECC[x] * BLOCOS[x];
  while (v <= 10 && bytes.length + (v < 10 ? 2 : 3) > cabe(v)) v++;
  if (v > 10) throw new Error('Texto grande demais para o QR.');
  const bits = [], por = (n, q) => { for (let i = q - 1; i >= 0; i--) bits.push((n >>> i) & 1); };
  por(4, 4); por(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => por(b, 8));
  const total = cabe(v) * 8; por(0, Math.min(4, total - bits.length)); por(0, (8 - bits.length % 8) % 8);
  for (let p = 0xec; bits.length < total; p ^= 0xec ^ 0x11) por(p, 8);
  const dados = []; for (let i = 0; i < bits.length; i += 8) dados.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // blocos com correção de erro, intercalados
  const nb = BLOCOS[v], curtos = nb - brutos(v) % nb, tam = Math.floor(brutos(v) / nb), div = divisor(ECC[v]), blocos = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = dados.slice(k, k + tam - ECC[v] + (i < curtos ? 0 : 1)); k += d.length; const e = resto(d, div); if (i < curtos) d.push(null); blocos.push(d.concat(e)); }
  const fim = []; for (let i = 0; i < blocos[0].length; i++) for (const b of blocos) if (b[i] !== null) fim.push(b[i]);

  const n = v * 4 + 17, m = Array.from({ length: n }, () => Array(n).fill(false)), fixo = Array.from({ length: n }, () => Array(n).fill(false));
  const f = (x, y, c) => { m[y][x] = !!c; fixo[y][x] = true; };
  for (let i = 0; i < n; i++) { f(6, i, i % 2 === 0); f(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) f(x, y, d !== 2 && d !== 4); }
  if (v > 1) {
    const q = Math.floor(v / 7) + 2, passo = Math.floor((v * 8 + q * 3 + 5) / (q * 4 - 4)) * 2, pos = [6];
    for (let p = n - 7; pos.length < q; p -= passo) pos.splice(1, 0, p);
    pos.forEach((x, i) => pos.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === q - 1) || (i === q - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) f(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  }
  const formato = masc => {
    const d = masc; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); // nível M = 00
    const b = ((d << 10) | r) ^ 0x5412, bit = i => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) f(8, i, bit(i)); f(8, 7, bit(6)); f(8, 8, bit(7)); f(7, 8, bit(8)); for (let i = 9; i < 15; i++) f(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) f(n - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) f(8, n - 15 + i, bit(i)); f(8, n - 8, true);
  };
  formato(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3); f(a, c, (b >>> i) & 1); f(c, a, (b >>> i) & 1); } }
  let i = 0;
  for (let dir = n - 1; dir >= 1; dir -= 2) { if (dir === 6) dir = 5; for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const x = dir - j, y = ((dir + 1) & 2) === 0 ? n - 1 - vert : vert; if (!fixo[y][x] && i < fim.length * 8) { m[y][x] = !!((fim[i >>> 3] >>> (7 - (i & 7))) & 1); i++; } } }

  const MASC = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const mascarar = k => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixo[y][x] && MASC[k](x, y) === 0) m[y][x] = !m[y][x]; };
  const nota = () => {
    let p = 0, escuros = 0; const linhas = [...m, ...m.map((_, x) => m.map(l => l[x]))];
    for (const l of linhas) { let c = 1; for (let x = 1; x <= n; x++) { if (x < n && l[x] === l[x - 1]) c++; else { if (c >= 5) p += c - 2; c = 1; } } const s = l.map(Number).join(''); for (const alvo of ['10111010000', '00001011101']) for (let a = s.indexOf(alvo); a >= 0; a = s.indexOf(alvo, a + 1)) p += 40; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) escuros++; if (y && x && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(escuros * 20 - n * n * 10) / (n * n)) * 10;
  };
  let melhor = 0, menor = Infinity;
  for (let k = 0; k < 8; k++) { formato(k); mascarar(k); const p = nota(); if (p < menor) { menor = p; melhor = k; } mascarar(k); }
  formato(melhor); mascarar(melhor); return m;
}
function svg(texto) {
  const m = matriz(texto), n = m.length + 8; let d = '';
  m.forEach((l, y) => l.forEach((c, x) => { if (c) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="Código QR do ingresso" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#000" d="${d}"/></svg>`;
}
module.exports = { matriz, svg };

},
'./pagina': (module, require) => {// Monta as páginas públicas. Tudo o que vem do painel ou do Instagram é escapado por h``.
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

},
'./paginas-ingressos': (module, require) => {// Páginas públicas dos eventos: agenda, evento, compra, pedido, ingresso e certificado.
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

}};
  const exigir = n => { if (!prontos[n]) { const m = { exports: {} }; fontes[n](m, exigir); prontos[n] = n === './pagina' ? { ...m.exports, base: p => p.corpo } : m.exports; } return prontos[n]; };
  return { API: "https://isvsjccvhjbqobswcrhs.supabase.co/functions/v1/apps/ingressos/salus", exigir, estado };
})();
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
  const carregar = () => document.body.append(Object.assign(document.createElement('script'), { src: './ingressos.js?v=c9f392c6b5' }));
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
