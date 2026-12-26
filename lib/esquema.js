// Define tudo o que pode ser editado. O painel monta os formulários a partir daqui
// e o servidor usa as mesmas regras para validar o que é salvo.
const t = (nome, rotulo, extra = {}) => ({ nome, rotulo, tipo: 'texto', max: 160, ...extra });
const longo = (nome, rotulo, extra = {}) => t(nome, rotulo, { tipo: 'longo', max: 2000, ...extra });
const sim = (nome, rotulo) => ({ nome, rotulo, tipo: 'sim' });
const foto = (nome, rotulo) => ({ nome, rotulo, tipo: 'foto' });
const numero = (nome, rotulo, teto) => ({ nome, rotulo, tipo: 'numero', teto });
const opcao = (nome, rotulo, opcoes) => ({ nome, rotulo, tipo: 'opcao', opcoes });

const REDES = [
  { id: 'instagram', nome: 'Instagram', hosts: ['instagram.com'], exemplo: 'https://www.instagram.com/usuario/' },
  { id: 'facebook', nome: 'Facebook', hosts: ['facebook.com', 'fb.com'], exemplo: 'https://www.facebook.com/pagina' },
  { id: 'linkedin', nome: 'LinkedIn', hosts: ['linkedin.com'], exemplo: 'https://www.linkedin.com/company/empresa' },
  { id: 'youtube', nome: 'YouTube', hosts: ['youtube.com', 'youtu.be'], exemplo: 'https://www.youtube.com/@canal' },
  { id: 'tiktok', nome: 'TikTok', hosts: ['tiktok.com'], exemplo: 'https://www.tiktok.com/@usuario' },
];

const SECOES = {
  capas: { titulo: 'Abertura (fotos)', lista: 'tela', maxItens: 5, ajuda: 'As telas grandes que se revezam no topo. O próximo evento entra sozinho como mais uma tela.', campos: [
    t('titulo', 'Frase', { obrigatorio: true, max: 90 }), longo('texto', 'Texto', { max: 240 }), t('botao', 'Botão', { max: 40 }),
    opcao('destino', 'O botão leva para', [['diagnostico', 'Diagnóstico'], ['cursos', 'Cursos'], ['publico', 'Setor público'], ['contato', 'Contato']]), foto('foto', 'Foto deitada, no mínimo 1920 de largura'),
  ] },
  desafios: { titulo: 'Diagnóstico', lista: 'desafio', maxItens: 24, ajuda: 'A pessoa escolhe o desafio e o site indica o tema certo.', campos: [
    t('titulo', 'O que a pessoa sente', { obrigatorio: true }), opcao('publico', 'Aparece para', [['empresa', 'Empresas'], ['publico', 'Setor público'], ['pessoa', 'Pessoas']]),
    t('tema', 'Tema indicado', { obrigatorio: true }), longo('texto', 'Explicação da indicação', { max: 300 }),
  ] },
  textos: { titulo: 'Textos do site', campos: [
    { nome: 'video', rotulo: 'Vídeo "O que é a Salus" (link do YouTube, vazio esconde)', tipo: 'rede', hosts: ['youtube.com', 'youtu.be'], max: 200 }, longo('videoTexto', 'Texto ao lado do vídeo', { max: 300 }),
    t('servicosTitulo', 'Título de "Como trabalhamos"'), t('cursosTitulo', 'Título dos cursos'), longo('cursosTexto', 'Texto dos cursos', { max: 400 }),
    t('parceiros', 'Convite para parceiros (vazio esconde)', { max: 200 }),
    t('publicoTitulo', 'Título do setor público'), longo('publicoTexto', 'Texto do setor público', { max: 500 }), foto('publicoFoto', 'Foto do setor público'),
    t('sobreTitulo', 'Título de "Quem somos"'), longo('sobreTexto', 'Texto de "Quem somos"'),
    longo('proposito', 'Propósito', { max: 400 }), longo('missao', 'Missão', { max: 400 }), longo('visao', 'Visão', { max: 400 }), longo('valores', 'Valores (um por linha)', { max: 500 }),
    t('trabalhosTitulo', 'Título de "Trabalhos"'), t('chamada', 'Frase da faixa antes do contato'), t('contatoTitulo', 'Título do contato'), longo('contatoTexto', 'Texto do contato', { max: 400 }),
  ] },
  servicos: { titulo: 'Serviços', lista: 'serviço', maxItens: 12, campos: [
    t('titulo', 'Nome do serviço', { obrigatorio: true }), longo('texto', 'Descrição', { max: 500 }), foto('foto', 'Foto'),
  ] },
  cursos: { titulo: 'Temas de cursos', lista: 'tema', maxItens: 40, campos: [
    t('titulo', 'Tema', { obrigatorio: true }), t('area', 'Área (vira filtro)', { max: 40, obrigatorio: true }),
  ] },
  eventos: { titulo: 'Eventos', lista: 'evento', maxItens: 40, ajuda: 'O próximo evento visível aparece em destaque no site. Depois da data, ele sai do ar sozinho.', campos: [
    t('titulo', 'Título', { obrigatorio: true }), t('tema', 'Tipo ou tema'),
    { nome: 'data', rotulo: 'Data', tipo: 'data', obrigatorio: true }, t('hora', 'Horário', { max: 40 }), t('local', 'Local'),
    t('endereco', 'Endereço (liga o mapa)'), foto('foto', 'Foto do evento, deitada'), t('chamada', 'Frase de abertura da página do evento', { max: 120 }), t('capa', 'Pergunta da capa do site', { max: 80 }), t('gancho', 'Frase de apoio da capa', { max: 160 }), foto('fotoCapa', 'Foto da capa do site'), t('lote', 'Nome do lote à venda (ex.: 1º lote)', { max: 30 }), numero('loteQtd', 'Quantos ingressos tem esse lote', 100000), sim('semana', 'Página no tema da escala 5x2 (abertura com os 7 dias da semana)'), { nome: 'video', rotulo: 'Vídeo do evento (link do YouTube)', tipo: 'rede', hosts: ['youtube.com', 'youtu.be'], max: 200 },
    longo('descricao', 'Descrição', { max: 800 }), longo('topicos', 'O que será tratado (um por linha)', { max: 800 }), longo('aviso', 'Aviso abaixo dos temas (opcional)', { max: 300 }),
    longo('programacao', 'Programação (uma por linha: 19h Abertura)', { max: 1500 }), longo('palestrantes', 'Quem fala (um por linha: Nome, cargo)', { max: 1000 }), t('apoio', 'Apoio'), t('filme', 'Vídeo do evento guardado no site (arquivo .mp4)'), foto('filmeCapa', 'Capa desse vídeo'), foto('apoioLogo', 'Logo de quem apoia'), t('apoioSite', 'Site de quem apoia'), sim('inscricoes', 'Receber inscrições pelo site (sem cobrar)'),
    numero('vagas', 'Número de vagas (vazio = sem limite)', 100000), numero('limite', 'Máximo de ingressos por compra (vazio = 10)', 50), longo('devolucao', 'Regra de cancelamento e devolução', { max: 1000 }),
    t('cargaHoraria', 'Carga horária do certificado', { max: 40 }), t('assina', 'Quem assina o certificado (nome, cargo)'), sim('certificados', 'Liberar certificado para quem entrou'),
    sim('vendas', 'Vender ingressos (os preços ficam em Lotes e cupons)'), sim('visivel', 'Mostrar no site'),
  ] },
  equipe: { titulo: 'Equipe', lista: 'pessoa', maxItens: 20, campos: [
    t('nome', 'Nome', { obrigatorio: true }), t('cargo', 'Cargo'), longo('texto', 'Apresentação', { max: 600 }), foto('foto', 'Foto'),
  ] },
  trabalhos: { titulo: 'Trabalhos', lista: 'trabalho', maxItens: 24, campos: [
    t('titulo', 'Título', { obrigatorio: true }), longo('texto', 'Descrição', { max: 500 }), foto('foto', 'Foto'),
  ] },
  midia: { titulo: 'Salus na mídia', lista: 'vídeo', maxItens: 12, campos: [
    t('titulo', 'Título', { obrigatorio: true }), t('veiculo', 'Veículo'), { nome: 'video', rotulo: 'Link do YouTube', tipo: 'rede', hosts: ['youtube.com', 'youtu.be'], max: 200, obrigatorio: true },
    { nome: 'instagram', rotulo: 'Link da publicação no Instagram (opcional)', tipo: 'rede', hosts: ['instagram.com'], max: 200 },
  ] },
  redes: { titulo: 'Redes sociais', campos: REDES.flatMap(r => [
    { nome: r.id, rotulo: r.nome, tipo: 'rede', hosts: r.hosts, exemplo: r.exemplo, max: 200 },
    sim(r.id + 'Ativo', `Mostrar ${r.nome} no site`),
  ]) },
  empresa: { titulo: 'Dados da empresa', campos: [
    t('nome', 'Nome da empresa', { obrigatorio: true }),
    t('frase', 'Frase da marca'),
    t('whatsapp', 'WhatsApp com DDD', { tipo: 'fone', max: 20, ajuda: 'Só números, por exemplo 34 99999-9999. Liga o botão de WhatsApp no site.' }),
    t('telefone', 'Telefone fixo', { tipo: 'fone', max: 20 }), t('email', 'E-mail', { tipo: 'email' }),
    t('endereco', 'Endereço'), t('cidade', 'Cidade'), t('horario', 'Horário de atendimento'), t('cnpj', 'CNPJ', { max: 20 }),
    t('dominio', 'Endereço do site', { tipo: 'url', ajuda: 'Por exemplo https://www.suaempresa.com.br. Ajuda o Google a encontrar o site.' }),
  ] },
  parceiras: { titulo: 'Empresas parceiras', lista: 'empresa', maxItens: 12, ajuda: 'Aparecem no rodapé do site, acima da agência. O fundo é escuro: prefira logo clara ou colorida.', campos: [
    t('nome', 'Nome da empresa', { obrigatorio: true }), foto('logo', 'Logo'), t('texto', 'O que ela faz'), t('endereco', 'Endereço'), t('site', 'Site', { tipo: 'url' }),
  ] },
  agencia: { titulo: 'Empresa parceira (agência)', ajuda: 'Aparece no rodapé como "Empresa parceira" e "Desenvolvido por". O que estiver vazio não aparece.', campos: [
    foto('logo', 'Logo da agência'),
    t('nome', 'Nome da agência'),
    { nome: 'instagram', rotulo: 'Instagram da agência', tipo: 'rede', hosts: ['instagram.com'], max: 200 },
    { nome: 'facebook', rotulo: 'Facebook da agência', tipo: 'rede', hosts: ['facebook.com', 'fb.com'], max: 200 },
    t('whatsapp', 'WhatsApp da agência', { tipo: 'fone', max: 20 }), t('site', 'Site da agência', { tipo: 'url' }),
  ] },
};

function valor(c, v) {
  const erro = m => { throw Object.assign(new Error(`${c.rotulo}: ${m}`), { status: 400 }); };
  if (c.tipo === 'sim') return v === true;
  let s = String(v ?? '').replace(/\r\n?/g, '\n').trim();
  if (c.tipo !== 'longo') s = s.replace(/\s+/g, ' ');
  if (!s) return c.obrigatorio ? erro('preencha este campo.') : '';
  if (c.tipo === 'numero') { const n = Number(s); if (!Number.isInteger(n) || n < 1 || n > c.teto) erro(`use um número de 1 a ${c.teto}.`); return n; }
  if (s.length > (c.max || 300)) erro(`use no máximo ${c.max || 300} caracteres.`);
  if (c.tipo === 'data' && (!/^\d{4}-\d\d-\d\d$/.test(s) || Number.isNaN(Date.parse(s)))) erro('data inválida.');
  if (c.tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) erro('e-mail inválido.');
  if (c.tipo === 'opcao' && !c.opcoes.some(o => o[0] === s)) erro('escolha uma opção.');
  if (c.tipo === 'foto' && !/^\/img\/[\w-]+\.svg$/.test(s) && !/^https:\/\/images\.unsplash\.com\/photo-[\w-]+$/.test(s) && !/^\/(img|fotos)\/[\w-]+\.(webp|png|jpg)$/.test(s)) erro('foto inválida.');
  if (c.tipo === 'fone') { const d = s.replace(/\D/g, ''); if (d.length < 10 || d.length > 13) erro('coloque o número com DDD.'); }
  if (c.tipo === 'url' || c.tipo === 'rede') {
    if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
    let u; try { u = new URL(s); } catch { erro('endereço inválido.'); }
    if (c.tipo === 'url') return u.origin;
    const h = u.hostname.toLowerCase();
    if (!c.hosts.some(x => h === x || h.endsWith('.' + x))) erro(`o link precisa ser de ${c.hosts[0]}.`);
    u.protocol = 'https:'; s = u.href;
  }
  return s;
}

function validar(secao, corpo) {
  const e = SECOES[secao];
  const um = o => Object.fromEntries(e.campos.map(c => [c.nome, valor(c, o?.[c.nome])]));
  if (!e.lista) return um(corpo);
  if (!Array.isArray(corpo) || corpo.length > e.maxItens) throw Object.assign(new Error('Lista inválida ou grande demais.'), { status: 400 });
  return corpo.map(o => ({ id: typeof o?.id === 'string' && /^[\w-]{1,40}$/.test(o.id) ? o.id : crypto.randomUUID(), ...um(o) }));
}
module.exports = { SECOES, REDES, validar };
