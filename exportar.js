// Gera a versão para o GitHub Pages na pasta "publicar-github". Uso: node exportar.js
// Sem servidor não existe painel nem lista de inscrições: os formulários abrem o WhatsApp da Salus.
process.env.SITE_ESTATICO = '1';
const fs = require('fs'), path = require('path');
const db = require('./lib/dados'), pagina = require('./lib/pagina');
const PREVIA = !process.argv.includes('--final'); // na prévia, o Google não mostra o site
const { SITE, API } = require('./lib/nuvem'); db.conteudo.empresa.dominio = SITE; // só nesta exportação: não grava nos dados
const saida = process.env.SAIDA || path.join(__dirname, 'publicar-github'), num = db.conteudo.empresa.whatsapp.replace(/\D/g, '');
if (!num) throw new Error('Preencha o WhatsApp em Dados da empresa.');
fs.mkdirSync(saida, { recursive: true }); fs.cpSync(path.join(__dirname, 'public'), saida, { recursive: true });
for (const f of fs.readdirSync(saida)) if (f.endsWith('.html')) fs.rmSync(path.join(saida, f)); // evento retirado não deixa página para trás
const usadas = new Set();
const ajustar = s => String(s)
  .replace(/(www\.somossalus\.com\.br)\/evento\/([\w-]+)/g, '$1/$2.html').replace(/(www\.somossalus\.com\.br\/privacidade)(?=")/g, '$1.html')
  .replace('<html lang="pt-BR">', `<html lang="pt-BR" data-zap="https://wa.me/${num}" data-vendas="${API}">`)
  .replace('<title>', (PREVIA ? '<meta name="robots" content="noindex">' : '') + '<title>')
  .replace(/(href|src)="\/(fotos|instagram)\/([\w.-]+)"/g, (_, a, p, f) => { usadas.add(p + '/' + f); return `${a}="./${p}/${f}"`; })
  .replace(/href="\/evento\/([\w-]+)/g, 'href="./$1.html')
  .replace(/href="\/privacidade"/g, 'href="./privacidade.html"').replace(/(href|src|poster)="\//g, '$1="./')
  .replace(/>Enviar (inscrição|mensagem)<\/button>/g, '>Enviar pelo WhatsApp</button>')
  .replace(/<label class="aceite largo"[\s\S]*?<\/label>/g, '<p class="largo miudo">Seus dados vão direto para o WhatsApp da Salus. <a href="./privacidade.html">Como cuidamos deles</a></p>');
// ---------- loja: as telas de compra rodam no navegador e conversam com a Pingou ----------
const comLoja = (s, tela, id) => s.replace('<script src="./ingressos.js" defer></script>', '<script src="./loja.js" defer></script>').replace('<main id="conteudo">', `<main id="conteudo" data-loja="${tela}"${id ? ` data-evento-loja="${id}"` : ''}>`);
{
  const e = db.conteudo.empresa, publico = Object.fromEntries(['nome', 'cnpj', 'endereco', 'cidade', 'whatsapp', 'dominio'].map(k => [k, e[k] || '']));
  const fonte = n => `'./${n}': (module, require) => {${fs.readFileSync(path.join(__dirname, 'lib', n + '.js'), 'utf8')}\n}`;
  fs.writeFileSync(path.join(saida, 'loja.js'), `// Gerado por exportar.js. Não edite aqui.
const LOJA_BASE = (() => {
  const process = { env: { SITE_ESTATICO: '1' } }, estado = { evento: null, lotes: [], aberto: false }, prontos = {
    './dados': { conteudo: { empresa: ${JSON.stringify(publico)}, eventos: [], redes: {} } }, './esquema': { REDES: [] }, './mapa': { caminhos: {}, coromandel: [0, 0] }, './pingou': { teste: () => false },
    './ingressos': { hoje: () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()), evento: id => estado.evento?.id === id ? estado.evento : null, lotes: () => estado.lotes, aberto: () => estado.aberto, config: () => ({ cupons: estado.cupom ? [1] : [] }) } };
  const fontes = {${['qr', 'pagina', 'paginas-ingressos'].map(fonte).join(',\n')}};
  const exigir = n => { if (!prontos[n]) { const m = { exports: {} }; fontes[n](m, exigir); prontos[n] = n === './pagina' ? { ...m.exports, base: p => p.corpo } : m.exports; } return prontos[n]; };
  return { API: ${JSON.stringify(API)}, exigir, estado };
})();
${fs.readFileSync(path.join(__dirname, 'lib', 'loja-navegador.js'), 'utf8')}`);
  const T = { comprar: 'Comprar ingresso', pedido: 'Pedido', recibo: 'Recibo', ingresso: 'Ingresso', certificado: 'Certificado', entrada: 'Entrada do evento' };
  for (const [tela, titulo] of Object.entries(T)) fs.writeFileSync(path.join(saida, tela + '.html'), comLoja(ajustar(pagina.base({ titulo: `${titulo} | ${e.nome}`, descricao: titulo, caminho: `/${tela}.html`,
    dados: pagina.h`<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><link rel="stylesheet" href="/ingressos.css"><script src="/ingressos.js" defer></script>`,
    corpo: pagina.h`<section class="faixa bloco pedido"><h1>${titulo}</h1><p>Carregando...</p><noscript><p>Ligue o JavaScript do navegador para continuar, ou fale com a Salus pelo WhatsApp.</p></noscript></section>` })), tela));
}
const trocar = (s, a, b) => { if (!s.includes(a)) throw new Error('Texto da privacidade mudou: ' + a); return s.replace(a, b); };
let priv = ajustar(pagina.privacidade());
priv = trocar(priv, 'Quando você envia um formulário, recebemos nome, empresa, telefone, e-mail e a mensagem que escreveu.', 'O formulário monta uma mensagem no WhatsApp com o que você escreveu. A Salus só recebe se você tocar em enviar. Este site não guarda o que você escreve nele.');
priv = trocar(priv, 'Contamos quantas vezes o site é aberto por dia, sem identificar ninguém. O site não usa', 'O site fica hospedado no GitHub, que registra o endereço de internet do seu aparelho por segurança. O site não usa');
for (const ev of pagina.proximos()) fs.writeFileSync(path.join(saida, ev.id + '.html'), comLoja(ajustar(require('./lib/paginas-ingressos').evento(ev, pagina.formEvento(ev))), 'evento', ev.id)
  .replace('A venda pelo site ainda não abriu. Deixe seus dados e a Salus avisa.', 'Preencha e reserve a sua vaga pelo WhatsApp da Salus.'));
fs.writeFileSync(path.join(saida, 'index.html'), ajustar(pagina.inicio())); fs.writeFileSync(path.join(saida, 'privacidade.html'), priv); fs.writeFileSync(path.join(saida, '.nojekyll'), '');
fs.writeFileSync(path.join(saida, 'CNAME'), new URL(SITE).host + '\n');
fs.writeFileSync(path.join(saida, 'robots.txt'), PREVIA ? 'User-agent: *\n' : `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(saida, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...pagina.proximos().map(e => e.id + '.html'), 'privacidade.html'].map(p => `<url><loc>${SITE}/${p}</loc></url>`).join('')}</urlset>`);
for (const u of usadas) { fs.mkdirSync(path.join(saida, path.dirname(u)), { recursive: true }); fs.copyFileSync(path.join(db.PASTA || process.env.DADOS || path.join(__dirname, 'dados'), u), path.join(saida, u)); }
{ // painel online: mesmas telas do computador, ligadas à nuvem
  const nuvem = process.env.API_PAINEL || new URL(API).origin + '/functions/v1/painel-salus', v = f => require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname, 'painel', f))).digest('hex').slice(0, 10);
  fs.cpSync(path.join(__dirname, 'painel'), path.join(saida, 'painel'), { recursive: true });
  const csp = `default-src 'self'; connect-src ${new URL(nuvem).origin}; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' blob: data: https://images.unsplash.com ${new URL(nuvem).origin}; object-src 'none'; base-uri 'none'; form-action 'self'`;
  fs.writeFileSync(path.join(saida, 'painel', 'index.html'), fs.readFileSync(path.join(__dirname, 'painel', 'index.html'), 'utf8').replace('<html lang="pt-BR">', `<html lang="pt-BR" data-api="${nuvem}">`)
    .replace('<title>', `<meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer"><title>`).replace(/\/painel\/([\w-]+\.(?:js|css))/g, (_, f) => `/painel/${f}?v=${v(f)}`));
}
console.log(`Pronto em publicar-github${PREVIA ? ' (prévia, escondida do Google)' : ''}.`);
// Versão no nome dos arquivos de estilo e script: quem já visitou o site recebe o novo na hora, sem misturar com o antigo guardado.
{
  const versao = f => require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(saida, f))).digest('hex').slice(0, 10), loja = path.join(saida, 'loja.js');
  fs.writeFileSync(loja, fs.readFileSync(loja, 'utf8').replace("src: './ingressos.js'", `src: './ingressos.js?v=${versao('ingressos.js')}'`));
  for (const f of fs.readdirSync(saida).filter(f => f.endsWith('.html'))) { const p = path.join(saida, f); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/(href|src)="\.\/((?:site|ingressos|loja)\.(?:css|js))"/g, (_, a, n) => `${a}="./${n}?v=${versao(n)}"`)); }
}
