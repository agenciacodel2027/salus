const app = document.getElementById('app'), recado = document.getElementById('recado');
let D, aba = 'inicio', sujo = false, tempo;
// Na internet, o painel conversa com a nuvem (endereço em data-api). Neste computador, com o server.js.
const NUVEM = document.documentElement.dataset.api || '', ondeFoto = f => NUVEM && f.startsWith('/fotos/') ? NUVEM + f.replace('/fotos/', '/foto/') : f;
const sessao = v => { if (v !== undefined) v ? sessionStorage.setItem('salus', v) : sessionStorage.removeItem('salus'); return sessionStorage.getItem('salus'); };
const linkDe = (tela, x) => !NUVEM ? { pedido: `/pedido/${x}`, recibo: `/pedido/${x}/recibo`, certificado: `/certificado/${x}`, evento: `/evento/${x}` }[tela] : tela === 'evento' ? `/${x}.html` : `/${tela}.html#${x}`;
// cria elementos sempre com texto puro, nunca HTML vindo de fora
function el(tag, at = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  e.append(...filhos.flat().filter(f => f != null && f !== false)); return e;
}
function avisar(t, ruim) { recado.textContent = t; recado.className = ruim ? 'ruim' : ''; clearTimeout(tempo); tempo = setTimeout(() => recado.textContent = '', ruim ? 7000 : 3000); }
async function api(rota, metodo = 'GET', corpo) {
  const cru = corpo instanceof Blob;
  let r; try { r = await fetch((NUVEM || '/api') + '/' + rota, { method: metodo, headers: { ...(corpo && !cru && { 'Content-Type': 'application/json' }), ...(NUVEM && sessao() && { Authorization: 'Bearer ' + sessao() }) }, body: corpo ? (cru ? corpo : JSON.stringify(corpo)) : undefined }); } catch { throw new Error('Sem conexão com o servidor.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401) { sujo = false; sessao(''); porta(true); } throw new Error(j.erro || 'Algo deu errado.'); }
  if (NUVEM && j.sessao) sessao(j.sessao);
  return j;
}
const tentar = f => async ev => { const b = ev?.currentTarget; if (b?.tagName === 'BUTTON') b.disabled = true; try { await f(ev); } catch (e) { avisar(e.message, true); } if (b?.tagName === 'BUTTON') b.disabled = false; };
const entrada = (rot, at, ajuda) => el('label', {}, rot, el('input', at), ajuda && el('small', {}, ajuda));

function porta(configurado) {
  const erro = el('p', { className: 'erro', role: 'alert' });
  const f = el('form', { onsubmit: async ev => {
    ev.preventDefault(); erro.textContent = ''; const d = Object.fromEntries(new FormData(f));
    try { if (!configurado && d.senha !== d.repete) throw new Error('As duas senhas estão diferentes.'); await api(configurado ? 'entrar' : 'ativar', 'POST', d); await carregar(); } catch (e) { erro.textContent = e.message; }
  } }, el('h1', {}, configurado ? 'Painel da Salus' : 'Ativar o painel'),
  !configurado && entrada('Código de ativação', { name: 'codigo', id: 'codigo', required: true, autocomplete: 'off' }, NUVEM ? 'É o código que você recebeu para o primeiro acesso.' : 'Aparece na janela preta que abriu junto com o site.'),
  entrada(configurado ? 'Senha' : 'Crie uma senha', { name: 'senha', id: 'senha', type: 'password', required: true, autocomplete: configurado ? 'current-password' : 'new-password' }, !configurado && 'Pelo menos 10 caracteres.'),
  !configurado && entrada('Repita a senha', { name: 'repete', id: 'repete', type: 'password', required: true, autocomplete: 'new-password' }),
  erro, el('button', { className: 'p' }, configurado ? 'Entrar' : 'Ativar e entrar'));
  app.replaceChildren(el('div', { className: 'porta' }, f));
}

function ir(nova) { if (sujo && !confirm('Há alterações sem salvar. Sair mesmo assim?')) return; sujo = false; if (NUVEM) fecharGaveta(true); aba = nova; desenhar(); scrollTo(0, 0); }
const MENU = [['', [['inicio', 'Resumo'], ['agenda', 'Agenda'], ['mensagens', 'Mensagens']]], ['Clientes', [['atendimentos', 'Atendimentos'], ['clientes', 'Clientes'], ['propostas', 'Propostas'], ['contratos', 'Contratos'], ['projetos', 'Projetos']]],
  ['Dinheiro', [['financeiro', 'Financeiro'], ['cobranca', 'Cobrança'], ['relatorios', 'Relatórios'], ['pagamentos', 'Pagamentos (Pingou)']]], ['Eventos', [['vendas', 'Vendas de ingressos'], ['entrada', 'Entrada do evento'], ['lotes', 'Lotes e cupons'], ['eventos', 'Cadastro de eventos']]],
  ['Site', [['site', 'O que falta'], ['capas'], ['textos'], ['servicos'], ['cursos'], ['desafios'], ['equipe'], ['trabalhos'], ['midia'], ['redes', 'Redes sociais'], ['empresa'], ['parceiras'], ['agencia']]], ['Sistema', [['arquivo', 'Arquivo'], ['ajustes', 'Ajustes'], ['senha', 'Senha']]]];
const sair = () => tentar(async () => { if (sujo && !confirm('Há alterações sem salvar. Sair mesmo assim?')) return; sujo = false; await api('sair', 'POST', {}); sessao(''); D = null; aba = 'inicio'; porta(true); });
function desenhar() {
  const novas = D.mensagens.filter(m => m.status === 'nova').length, cobrar = NUVEM ? aCobrar().length : 0, conta = { mensagens: novas, cobranca: cobrar };
  const existe = ([k]) => (TELAS[k] || D.esquema[k]) && (!NUVEM || !['mensagens', 'pagamentos'].includes(k)), nome = ([k, r]) => r || D.esquema[k].titulo;
  const grupos = MENU.map(([g, l]) => [g, l.filter(existe)]).filter(([, l]) => l.length), atual = grupos.flatMap(([, l]) => l).find(([k]) => k === aba);
  const nav = el('nav', { 'aria-label': 'Painel', id: 'menu' }, grupos.map(([g, l]) => { const bs = l.map(it => el('button', { type: 'button', 'aria-current': it[0] === aba ? 'page' : null, onclick: () => ir(it[0]) }, nome(it), conta[it[0]] > 0 && el('span', { className: 'n' }, String(conta[it[0]]))));
    return !g ? el('div', { className: 'grupo' }, bs) : el('details', { className: 'grupo', open: g !== 'Site' || l.some(([k]) => k === aba) }, el('summary', {}, g), bs); }));
  const lado = el('aside', {}, el('div', { className: 'marca' }, el('img', { src: '/img/icone.svg', alt: '' }), el('strong', {}, 'Salus')), el('button', { type: 'button', className: 'abre', 'aria-expanded': 'false', 'aria-controls': 'menu', onclick: ev => { const a = lado.classList.toggle('aberto'); ev.currentTarget.setAttribute('aria-expanded', String(a)); } }, atual ? nome(atual) : 'Menu'), nav, el('div', { className: 'rodape' }, el('a', { href: '/', target: '_blank' }, 'Ver o site'), el('button', { type: 'button', onclick: sair() }, 'Sair')));
  const rolagem = document.querySelector('aside')?.scrollTop || 0;
  app.replaceChildren(el('div', { className: 'tela' }, lado, el('main', {}, (TELAS[aba] || (() => editor(aba)))()))); lado.scrollTop = rolagem;
}
const cab = (t, ...b) => el('div', { className: 'cab' }, el('h1', {}, t), ...b);

const TELAS = {
  inicio() {
    const dias = Object.entries(D.visitas).sort().slice(-30).reduce((s, [, n]) => s + n, 0), c = D.conteudo, e = c.empresa;
    const faltas = [[!e.whatsapp, 'WhatsApp da empresa, para o botão aparecer no site', 'empresa'], [!e.email, 'E-mail de contato', 'empresa'], [!NUVEM && !D.instagram.conectado, 'Autorizar o Instagram, para os posts aparecerem no site', 'redes'],
      [c.eventos.some(v => v.visivel && (!v.hora || !v.local)), 'Horário e local do próximo evento', 'eventos'], [c.equipe.some(p => !p.foto), 'Fotos da equipe', 'equipe'], [!c.agencia.instagram && !c.agencia.whatsapp && !c.agencia.site && !c.agencia.facebook, 'Links da agência no rodapé', 'agencia'], [!c.agencia.logo, 'Logo da agência no rodapé', 'agencia'], [!c.textos.video, 'Vídeo "O que é a Salus"', 'textos']].filter(f => f[0]);
    const num = (n, r) => el('div', {}, el('b', {}, String(n)), r);
    return [cab('Resumo', el('a', { className: 'bt', href: '/', target: '_blank' }, 'Ver o site')),
      D.erroVendas && el('p', { className: 'erro' }, 'Vendas de ingressos: ' + D.erroVendas), !NUVEM && el('div', { className: 'numeros' }, num(D.mensagens.filter(m => m.status === 'nova').length, 'mensagens novas'), num(D.mensagens.filter(m => m.tipo === 'inscricao').length, 'inscrições em eventos'), num(dias, 'aberturas do site em 30 dias')),
      el('h2', {}, faltas.length ? 'Falta preencher' : 'Tudo preenchido'), el('ul', { className: 'falta' }, faltas.map(([, t, k]) => el('li', {}, el('span', {}, t), el('button', { onclick: () => ir(k) }, 'Preencher'))))].filter(Boolean);
  },
  mensagens() {
    const lista = el('div'), filtro = el('select', { id: 'filtro', 'aria-label': 'Filtrar', onchange: mostrar }, [['', 'Todas'], ['nova', 'Novas'], ['contato', 'Contatos'], ['inscricao', 'Inscrições']].map(([v, r]) => el('option', { value: v }, r)));
    filtro.style.width = 'auto'; filtro.style.marginTop = 0;
    function mostrar() {
      const f = filtro.value, ms = D.mensagens.filter(m => !f || m.status === f || m.tipo === f);
      lista.replaceChildren(...(ms.length ? ms.map(m => el('article', { className: 'msg ' + (m.status === 'nova' ? 'nova' : '') },
        el('header', {}, el('h3', {}, m.nome), m.empresa && el('span', {}, m.empresa), el('span', {}, new Date(m.quando).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }))),
        m.evento && el('p', {}, 'Inscrição: ' + m.evento), m.texto && el('p', { className: 'texto' }, m.texto),
        el('div', { className: 'acoes' }, m.telefone.replace(/\D/g, '').length >= 10 && el('a', { className: 'bt', target: '_blank', rel: 'noopener', href: 'https://wa.me/' + (n => n.length > 11 ? n : '55' + n)(m.telefone.replace(/\D/g, '')) }, 'WhatsApp ' + m.telefone), m.email && el('a', { className: 'bt', href: 'mailto:' + encodeURIComponent(m.email) }, m.email),
          el('select', { 'aria-label': 'Situação', onchange: tentar(async ev => { const s = ev.target.value; await api('mensagens/' + m.id, 'PUT', { status: s }); m.status = s; desenhar(); }) }, ['nova', 'em andamento', 'respondida'].map(s => el('option', { value: s, selected: s === m.status }, s[0].toUpperCase() + s.slice(1)))),
          el('button', { className: 'x', onclick: tentar(async () => { if (!confirm(`Apagar a mensagem de ${m.nome}? Não dá para desfazer.`)) return; await api('mensagens/' + m.id, 'DELETE'); D.mensagens = D.mensagens.filter(o => o !== m); desenhar(); }) }, 'Apagar')))) : [el('p', {}, 'Nenhuma mensagem aqui. Os contatos e as inscrições do site chegam nesta tela.')]));
    }
    mostrar(); return [cab('Mensagens', filtro, el('a', { className: 'bt', href: '/api/planilha' }, 'Baixar planilha')), lista];
  },
  redes() { return [cab('Redes sociais'), ...(NUVEM ? [] : [instagram()]), ...editor('redes', true)]; },
  senha() {
    const f = el('form', { onsubmit: async ev => { ev.preventDefault(); const d = Object.fromEntries(new FormData(f)); try { if (d.nova !== d.repete) throw new Error('As duas senhas novas estão diferentes.'); await api('senha', 'POST', d); f.reset(); avisar('Senha trocada.'); } catch (e) { avisar(e.message, true); } } },
      entrada('Senha atual', { name: 'atual', type: 'password', required: true, autocomplete: 'current-password' }), entrada('Senha nova', { name: 'nova', type: 'password', required: true, autocomplete: 'new-password' }, 'Pelo menos 10 caracteres.'), entrada('Repita a senha nova', { name: 'repete', type: 'password', required: true, autocomplete: 'new-password' }), el('button', { className: 'p' }, 'Trocar senha'));
    Object.assign(f.style, { display: 'grid', gap: '18px', maxWidth: '430px' }); return [cab('Senha'), f];
  },
};

function instagram() {
  const g = D.instagram, caixa = el('section', { className: 'ig' }), pronto = m => r => { D.instagram = r; avisar(m); caixa.replaceWith(instagram()); };
  if (g.conectado) caixa.append(el('h2', {}, `Instagram conectado: @${g.usuario}`), el('p', {}, `${g.posts.length} publicações no site. Última atualização: ${g.atualizado ? new Date(g.atualizado).toLocaleString('pt-BR') : 'ainda não'}.`), g.erro && el('p', { className: 'erro' }, g.erro),
    el('div', { className: 'acoes' }, el('button', { className: 'p', onclick: tentar(async () => pronto('Publicações atualizadas.')(await api('instagram', 'POST', {}))) }, 'Atualizar agora'), el('button', { className: 'x', onclick: tentar(async () => { if (confirm('Desconectar o Instagram e tirar as publicações do site?')) pronto('Instagram desconectado.')(await api('instagram', 'DELETE')); }) }, 'Desconectar')));
  else {
    const campo = el('input', { id: 'token', type: 'password', autocomplete: 'off' });
    caixa.append(el('h2', {}, 'Mostrar as publicações do Instagram no site'), el('ol', {}, el('li', {}, 'A conta da Salus precisa ser profissional (Empresa ou Criador de conteúdo).'), el('li', {}, 'Entre em ', el('a', { href: 'https://developers.facebook.com/apps/', target: '_blank', rel: 'noopener' }, 'developers.facebook.com'), ', crie um aplicativo e adicione o produto Instagram.'), el('li', {}, 'Na configuração com login do Instagram, adicione a conta da Salus e clique em gerar token.'), el('li', {}, 'Cole o código aqui. Ele fica guardado só no servidor e se renova sozinho.')),
      el('label', {}, 'Código de acesso (token)', campo), el('div', {}, el('button', { className: 'p', onclick: tentar(async () => { if (!campo.value.trim()) throw new Error('Cole o código de acesso.'); pronto('Instagram conectado.')(await api('instagram', 'POST', { token: campo.value })); }) }, 'Conectar Instagram')));
  }
  return caixa;
}

function campoDe(c, obj) {
  const mudar = v => { obj[c.nome] = v; sujo = true; }, v = obj[c.nome];
  if (c.tipo === 'sim') return el('label', { className: 'sim' }, el('input', { type: 'checkbox', checked: v === true, onchange: ev => mudar(ev.target.checked) }), c.rotulo);
  if (c.tipo === 'opcao') return el('label', {}, c.rotulo, el('select', { onchange: ev => mudar(ev.target.value) }, c.opcoes.map(([k, r]) => el('option', { value: k, selected: k === v }, r))));
  if (c.tipo === 'foto') {
    const caixa = el('div', { className: 'foto' }), ver = () => caixa.replaceChildren(...[obj[c.nome] && el('img', { src: ondeFoto(obj[c.nome]) + (obj[c.nome].startsWith('https:') ? '?w=200&q=60' : ''), alt: '' }), el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', 'aria-label': 'Escolher foto', onchange: tentar(async ev => { const a = ev.target.files[0]; if (!a) return; mudar((await api('foto', 'POST', a)).foto); ver(); avisar('Foto carregada. Falta salvar.'); }) }), obj[c.nome] && el('button', { type: 'button', onclick: () => { mudar(''); ver(); } }, 'Tirar foto')].filter(Boolean));
    ver(); return el('div', { className: 'largo' }, el('strong', {}, c.rotulo), caixa);
  }
  const at = { value: v || '', maxLength: c.max || 300, oninput: ev => mudar(ev.target.value) };
  if (c.tipo === 'numero') { delete at.maxLength; at.type = 'number'; at.min = 1; at.max = c.teto; }
  if (c.tipo === 'data') { delete at.maxLength; at.type = 'date'; }
  if (c.exemplo) at.placeholder = c.exemplo;
  return el('label', { className: c.tipo === 'longo' ? 'largo' : '' }, c.rotulo, el(c.tipo === 'longo' ? 'textarea' : 'input', at), c.ajuda && el('small', {}, c.ajuda));
}

function editor(k, semCab) {
  const e = D.esquema[k], v = structuredClone(D.conteudo[k]), corpo = el('div');
  const mostrar = aberto => {
    if (!e.lista) return corpo.replaceChildren(el('div', { className: 'campos' }, e.campos.map(c => campoDe(c, v))));
    corpo.replaceChildren(...v.map((o, i) => {
      const mover = d => () => { [v[i], v[i + d]] = [v[i + d], v[i]]; sujo = true; mostrar(o); };
      return el('details', { className: 'item', open: o === aberto }, el('summary', {}, o[e.campos[0].nome] || `Novo ${e.lista}`), el('div', {}, el('div', { className: 'campos' }, e.campos.map(c => campoDe(c, o))),
        el('div', { className: 'acoes' }, el('button', { type: 'button', disabled: !i, onclick: mover(-1) }, 'Subir'), el('button', { type: 'button', disabled: i === v.length - 1, onclick: mover(1) }, 'Descer'), k === 'eventos' && el('button', { type: 'button', onclick: () => { const n = { ...structuredClone(o), titulo: o.titulo + ' (cópia)', visivel: false, vendas: false }; delete n.id; v.splice(i, 0, n); sujo = true; mostrar(n); } }, 'Copiar evento'), el('button', { type: 'button', className: 'x', onclick: () => { v.splice(i, 1); sujo = true; mostrar(); } }, 'Remover'))));
    }));
  };
  mostrar();
  return [!semCab && cab(e.titulo, e.lista && el('button', { onclick: () => { if (v.length >= e.maxItens) return avisar('Limite de itens atingido.', true); const o = Object.fromEntries(e.campos.map(c => [c.nome, c.tipo === 'sim' ? c.nome === 'visivel' : c.tipo === 'opcao' ? c.opcoes[0][0] : ''])); v.unshift(o); sujo = true; mostrar(o); } }, 'Adicionar ' + e.lista)), e.ajuda && el('p', { className: 'ajuda' }, e.ajuda), corpo,
    el('div', { className: 'barra' }, el('button', { className: 'p', onclick: tentar(async () => { const r = await api('conteudo/' + k, 'PUT', v); D.conteudo[k] = NUVEM ? r.valor : r; sujo = false; desenhar(); avisar(!NUVEM ? 'Salvo. O site já está atualizado.' : r.publicando ? 'Salvo. O site muda em cerca de 3 minutos.' : 'Salvo. O site muda sozinho em até 2 horas.'); }) }, 'Salvar'), el('a', { href: '/', target: '_blank' }, 'Ver o site'))].filter(Boolean);
}
async function carregar() { D = await api('tudo'); sujo = false; desenhar(); }
addEventListener('beforeunload', ev => { if (sujo) ev.preventDefault(); });
(async () => { try { const e = await api('estado'); if (e.logado) await carregar(); else porta(e.configurado); } catch (e) { app.replaceChildren(el('p', { className: 'carregando' }, e.message)); } })();
