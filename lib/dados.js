// Guarda tudo em arquivos JSON na pasta "dados". Fazer backup do site = copiar essa pasta.
const fs = require('node:fs'), path = require('node:path');
const PASTA = path.resolve(process.env.DADOS || path.join(__dirname, '..', 'dados'));
for (const p of ['fotos', 'instagram']) fs.mkdirSync(path.join(PASTA, p), { recursive: true });

const INICIAL = {
  capas: [
    { id: 'gestao', titulo: 'Sua empresa cresceu. A gestão acompanhou?', texto: 'Aqui você encontra cursos, mentorias, workshops e palestras em gestão para empresas, câmaras municipais e prefeituras.', botao: 'Descobrir por onde começar', destino: 'diagnostico', foto: 'https://images.unsplash.com/photo-1758518730178-6e237bc8b87d' },
    { id: 'publico', titulo: 'Câmaras e prefeituras com equipes mais preparadas', texto: 'Treinamentos para vereadores, servidores e gestores públicos, montados para a realidade do município.', botao: 'Ver treinamentos', destino: 'publico', foto: 'https://images.unsplash.com/photo-1632835223280-8ef429ec3eba' },
  ],
  desafios: [
    { id: 'd1', titulo: 'O projeto nunca termina', publico: 'empresa', tema: 'Produtividade e organização do trabalho', texto: 'Prazo, responsável e acompanhamento, para a entrega acontecer.' },
    { id: 'd2', titulo: 'Tudo depende de mim', publico: 'empresa', tema: 'Liderança e comunicação', texto: 'Para formar quem decide junto com você e tirar o peso das suas costas.' },
    { id: 'd3', titulo: 'Vendo, mas não sobra dinheiro', publico: 'empresa', tema: 'Gestão financeira para empreendedores', texto: 'Para enxergar custo, preço e caixa antes de decidir.' },
    { id: 'd4', titulo: 'Preciso vender mais', publico: 'empresa', tema: 'Atendimento e vendas', texto: 'Para a equipe atender melhor e não perder cliente na porta.' },
    { id: 'd5', titulo: 'Minha empresa não aparece na internet', publico: 'empresa', tema: 'Marketing digital', texto: 'Para ser encontrado e lembrado por quem compra na sua região.' },
    { id: 'd6', titulo: 'Quero usar inteligência artificial', publico: 'empresa', tema: 'Inteligência artificial aplicada aos negócios', texto: 'Para ganhar tempo com ferramentas que já existem, com segurança.' },
    { id: 'd7', titulo: 'Capacitar vereadores e assessores', publico: 'publico', tema: 'Capacitação para câmaras municipais', texto: 'Treinamento para a câmara, montado a partir da rotina da casa.' },
    { id: 'd8', titulo: 'Falar melhor em público e na tribuna', publico: 'publico', tema: 'Oratória e comunicação profissional', texto: 'Para defender ideias com clareza e segurança.' },
    { id: 'd9', titulo: 'Melhorar o atendimento ao cidadão', publico: 'publico', tema: 'Atendimento e vendas', texto: 'Com foco em acolhimento e resposta a quem procura o serviço público.' },
    { id: 'd10', titulo: 'Organizar equipes e servidores', publico: 'publico', tema: 'Gestão de pessoas', texto: 'Para distribuir funções, orientar e acompanhar o trabalho.' },
    { id: 'd15', titulo: 'Formar professores e diretores', publico: 'publico', tema: 'Liderança e gestão escolar', texto: 'Formação para a rede municipal de ensino, da direção à sala de aula.' },
    { id: 'd11', titulo: 'Quero abrir meu negócio', publico: 'pessoa', tema: 'Administração e gestão empresarial', texto: 'O básico bem feito, antes de investir.' },
    { id: 'd12', titulo: 'Sou mulher e quero empreender', publico: 'pessoa', tema: 'Empreendedorismo feminino', texto: 'Desenvolvimento profissional e pessoal, com foco no seu negócio.' },
    { id: 'd13', titulo: 'Travo na hora de falar', publico: 'pessoa', tema: 'Oratória e comunicação profissional', texto: 'Para se apresentar bem em reunião, entrevista e palco.' },
    { id: 'd14', titulo: 'Quero crescer na carreira', publico: 'pessoa', tema: 'Planejamento de carreira', texto: 'Para definir o próximo passo e se preparar para ele.' },
  ],
  textos: {
    video: '',
    videoTexto: 'Conheça a Salus, o que ela faz e quem ela atende.',
    servicosTitulo: 'Do aprendizado à prática, do jeito que a sua equipe precisa',
    cursosTitulo: 'Encontre o seu treinamento',
    cursosTexto: 'Cursos próprios e com profissionais parceiros, abertos ao público ou montados só para a sua equipe.',
    parceiros: 'É profissional da área e quer dar cursos com a Salus?',
    publicoTitulo: 'Treinamento para quem serve ao cidadão',
    publicoTexto: 'A Salus também atende o setor público. Montamos capacitações para vereadores, servidores, diretores de escola e professores, com temas como gestão pública, oratória, atendimento e gestão escolar.',
    publicoFoto: 'https://images.unsplash.com/photo-1758691736483-5f600b509962',
    sobreTitulo: 'Salus quer dizer saúde, proteção e prosperidade',
    sobreTexto: 'O nome vem do latim e diz o que buscamos: empresas saudáveis e pessoas seguras para crescer. Trabalhamos com gestão estratégica e desenvolvimento humano, sempre perto de quem toca o dia a dia.',
    proposito: 'Conectar pessoas, conhecimento e organizações para desenvolver potencialidades, fortalecer negócios e transformar oportunidades em resultados.',
    missao: 'Desenvolver pessoas e organizações com conhecimento prático em gestão, aplicado à realidade de cada empresa e instituição.',
    visao: 'Ser referência em capacitação e gestão no Alto Paranaíba, no Triângulo Mineiro e no Noroeste de Minas.',
    valores: 'Integridade\nCuidado com as pessoas\nConhecimento que se aplica\nCompromisso com o resultado',
    trabalhosTitulo: 'Cases e entrevistas',
    chamada: 'O próximo passo da sua equipe começa com uma conversa.',
    contatoTitulo: 'Conte o que você precisa',
    contatoTexto: 'Escreva em poucas linhas o que está acontecendo. A Salus lê a mensagem e responde.',
  },
  servicos: [
    { id: 'cursos', titulo: 'Cursos e treinamentos', texto: 'Capacitação em gestão empresarial e desenvolvimento organizacional, para empresas e profissionais.', foto: 'https://images.unsplash.com/photo-1758873269013-d914addd5d3b' },
    { id: 'mentorias', titulo: 'Mentorias', texto: 'Acompanhamento próximo para quem precisa decidir, liderar ou tirar um plano do papel.', foto: 'https://images.unsplash.com/photo-1581091877018-dac6a371d50f' },
    { id: 'workshops', titulo: 'Workshops', texto: 'Mão na massa: a equipe sai com o assunto entendido e pronto para usar no trabalho.', foto: 'https://images.unsplash.com/photo-1681949287382-052ea3954a51' },
    { id: 'palestras', titulo: 'Palestras e seminários', texto: 'Encontros para empresas, instituições e eventos, com temas atuais e linguagem direta.', foto: 'https://images.unsplash.com/photo-1758691736545-5c33b6255dca' },
    { id: 'mulheres', titulo: 'Desenvolvimento para mulheres', texto: 'Crescimento profissional e pessoal, do empreendedorismo feminino ao planejamento de carreira.', foto: 'https://images.unsplash.com/photo-1681949215173-fe0d15c790c1' },
    { id: 'estrategia', titulo: 'Gestão estratégica', texto: 'Projetos, metas e pessoas na mesma direção, com apoio de quem conhece a rotina da empresa.', foto: 'https://images.unsplash.com/photo-1758518730151-cf64fddb4f0a' },
  ],
  cursos: [
    ['Gestão', 'Administração e gestão empresarial'], ['Gestão', 'Gestão financeira para empreendedores'], ['Gestão', 'Produtividade e organização do trabalho'],
    ['Pessoas', 'Gestão de pessoas'], ['Pessoas', 'Liderança e comunicação'], ['Vendas e digital', 'Atendimento e vendas'], ['Vendas e digital', 'Marketing digital'],
    ['Vendas e digital', 'Inteligência artificial aplicada aos negócios'], ['Vendas e digital', 'Informática aplicada ao trabalho'], ['Carreira', 'Oratória e comunicação profissional'],
    ['Carreira', 'Planejamento de carreira'], ['Carreira', 'Empreendedorismo feminino'], ['Setor público', 'Gestão pública'], ['Setor público', 'Capacitação para câmaras municipais'],
    ['Educação', 'Liderança e gestão escolar'], ['Educação', 'Formação de professores e equipes escolares'], ['Educação', 'Saúde emocional no trabalho escolar'], ['Educação', 'Palestras para semana pedagógica'],
  ].map(([area, titulo], i) => ({ id: 'tema-' + (i + 1), titulo, area })),
  eventos: [{ id: 'escala-5x2', titulo: 'O que muda com a escala 5x2?', tema: '1º Seminário EC 141/2026', data: '2027-01-13', hora: '19h', local: 'Casa da Cultura de Coromandel', foto: '/img/5x2-abertura.webp', chamada: 'A semana tem 7 dias. A sua equipe, 5.', semana: true,
    capa: 'Quem abre a sua porta no sábado?', gancho: 'Dois advogados explicam o que a lei permite na escala 5x2. Uma noite só, para donos e gestores.', fotoCapa: '/img/5x2-porta.webp', lote: '1º lote', loteQtd: 25,
    descricao: 'Para empresários, donos de supermercados, advogados, profissionais da saúde e gestores que serão impactados pela mudança.',
    topicos: 'O que muda na jornada e os reflexos na CLT\nPossibilidades e limites legais das escalas\nQuando ajustar contrato, acordo ou convenção coletiva\nPossíveis impactos trabalhistas e financeiros\nAlternativas jurídicas para empresas que funcionam todos os dias',
    aviso: 'O seminário explica as regras, com exemplos práticos. A solução para cada empresa depende de uma análise individual.',
    filme: '/img/seminario-escala-5x2.mp4', filmeCapa: '/img/seminario-capa.jpg',
    apoio: 'Agência TecBR Gestão e Tecnologia', apoioLogo: '/img/agencia.svg', apoioSite: 'https://agenciacoro.com.br', inscricoes: true,
    palestrantes: 'João Machado Gomes Júnior, OAB/MG 83.606. Advogado, pós-graduado em Direito do Trabalho e Processo do Trabalho e em Direito Empresarial pela Universidade Federal de Uberlândia (UFU). Tem larga experiência na condução de processos trabalhistas perante a Justiça do Trabalho.\nRodrigo Resende Cerqueira, OAB/MG 93.213. Advogado, pós-graduado em Direito Empresarial pela Universidade Federal de Uberlândia (UFU). Atua na elaboração e revisão de contratos e na condução de demandas cíveis e empresariais.',
    vagas: 55, vendas: true, devolucao: 'Você pode desistir e receber todo o valor de volta em até 7 dias depois da compra.\nSe o evento for cancelado ou mudar de data, você também pode pedir todo o valor de volta.\nPara pedir a devolução, fale com a Salus pelo WhatsApp.', visivel: true }],
  equipe: [
    { id: 'willian', nome: 'Willian Osires Diniz', cargo: 'Consultor empresarial', texto: '', foto: '' },
    { id: 'izabel', nome: 'Izabel Luciana dos Reis', cargo: 'Consultora empresarial', texto: 'Administradora, Especialista em Gestão Estratégica de Pessoas, com mais de 33 anos de experiência em gestão empresarial, administração, desenvolvimento de pessoas, gestão da qualidade e relacionamento institucional.\nPerfil multidisciplinar, com capacidade de integrar gestão, pessoas, processos e resultados, aproximando o conhecimento acadêmico da realidade organizacional.', foto: '' },
  ],
  trabalhos: [
    { id: 'santa-casa', titulo: 'Prestação de contas da Santa Casa', texto: 'As contas de 2021 da Santa Casa de Misericórdia Dr. Sebastião Machado foram apresentadas à população na Casa da Cultura, em Coromandel.', foto: '/img/prestacao-de-contas.webp' },
    { id: 'humanizacao', titulo: 'Humanização Solidária', texto: 'Evento com a professora Luzmarina para colaboradores da Santa Casa e da Secretaria de Saúde de Coromandel.', foto: '/img/palestra-humanizacao.webp' },
  ],
  midia: [
    { id: 'giro-1', titulo: 'Inovação e gestão empresarial em Coromandel, parte 1', veiculo: 'Super Giro Podcast, Rádio Super 95 FM', video: 'https://www.youtube.com/watch?v=f_uXniA1Zv8', instagram: 'https://www.instagram.com/reel/Dfr6grqv9PG/' },
    { id: 'giro-2', titulo: 'Inovação e gestão empresarial em Coromandel, parte 2', veiculo: 'Super Giro Podcast, Rádio Super 95 FM', video: 'https://www.youtube.com/watch?v=OndlFrZ-9g4', instagram: 'https://www.instagram.com/reel/Dfr7giVPEir/' },
  ],
  redes: { instagram: 'https://www.instagram.com/salusconsultoria/', instagramAtivo: true, facebook: '', facebookAtivo: false, linkedin: '', linkedinAtivo: false, youtube: '', youtubeAtivo: false, tiktok: '', tiktokAtivo: false },
  empresa: { nome: 'Salus', frase: 'Gestão estratégica, desenvolvimento humano e conexões que transformam', whatsapp: '+55 34 99120-3526', telefone: '', email: '', endereco: 'Rua Egídio Machado, 982, Centro', cidade: 'Coromandel, MG', horario: '', cnpj: '36.673.495/0001-67', dominio: '' },
  parceiras: [
    { id: 'espaco-desenvolver', nome: 'Espaço Desenvolver', logo: '/img/espaco-desenvolver.webp', texto: 'Gestão de pessoas, liderança e desenvolvimento organizacional', endereco: 'Rua Jataí, 1011, Uberlândia, MG', site: 'https://www.espacodesenvolver.com.br' },
    { id: 'pingou', nome: 'Pingou', logo: '/img/pingou.webp', texto: 'Sistema de gestão de pagamentos', endereco: '', site: 'https://www.pingougestaodepagamentos.com.br' },
  ],
  agencia: { nome: 'Agência Gestão e Tecnologia', logo: '/img/agencia.svg', instagram: 'https://www.instagram.com/agenciatecbr', facebook: '', whatsapp: '', site: 'https://agenciacoro.com.br' },
};

const arq = n => path.join(PASTA, n + '.json');
function ler(nome, padrao) {
  try { return JSON.parse(fs.readFileSync(arq(nome), 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return structuredClone(padrao); throw e; } // arquivo corrompido não é sobrescrito
}
function gravar(nome, v) {
  const tmp = arq(nome) + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(v, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, arq(nome));
}
const db = {
  PASTA,
  conteudo: { ...structuredClone(INICIAL), ...ler('conteudo', {}) },
  mensagens: ler('mensagens', []),
  visitas: ler('visitas', {}),
  lotes: ler('lotes', { 'escala-5x2': { lotes: [{ id: 'ingresso', nome: 'Ingresso', preco: 7500, quantidade: null, inicio: '', ate: '', meia: false, taxa: true }], cupons: [] } }), // preços por evento, em centavos
  pedidos: ler('pedidos', []),
  segredos: ler('segredos', {}),
  instagram: ler('instagram', { usuario: '', posts: [], atualizado: null, erro: '' }),
  salvar(nome) { gravar(nome, db[nome]); },
};
module.exports = db;
