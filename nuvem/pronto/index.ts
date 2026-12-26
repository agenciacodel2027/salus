// @ts-nocheck
// Painel online do site da Salus (somossalus.com.br/painel). Gerado por nuvem/montar.js: edite nuvem/funcao.ts, não o arquivo pronto.
// Segredos: SALUS_CHAVE (chave do aplicativo "salus" na função apps) e SALUS_GITHUB_TOKEN (só Actions, só no repositório do site).
// Publicar com "Verify JWT" desligado: o painel tem senha e sessão próprias.
import cripto from "node:crypto";
const criptoNode = cripto;
const INICIAL = {"capas":[{"id":"gestao","titulo":"Sua empresa cresceu. A gestão acompanhou?","texto":"Aqui você encontra cursos, mentorias, workshops e palestras em gestão para empresas, câmaras municipais e prefeituras.","botao":"Descobrir por onde começar","destino":"diagnostico","foto":"https://images.unsplash.com/photo-1758518730178-6e237bc8b87d"},{"id":"publico","titulo":"Câmaras e prefeituras com equipes mais preparadas","texto":"Treinamentos para vereadores, servidores e gestores públicos, montados para a realidade do município.","botao":"Ver treinamentos","destino":"publico","foto":"https://images.unsplash.com/photo-1632835223280-8ef429ec3eba"}],"desafios":[{"id":"d1","titulo":"O projeto nunca termina","publico":"empresa","tema":"Produtividade e organização do trabalho","texto":"Prazo, responsável e acompanhamento, para a entrega acontecer."},{"id":"d2","titulo":"Tudo depende de mim","publico":"empresa","tema":"Liderança e comunicação","texto":"Para formar quem decide junto com você e tirar o peso das suas costas."},{"id":"d3","titulo":"Vendo, mas não sobra dinheiro","publico":"empresa","tema":"Gestão financeira para empreendedores","texto":"Para enxergar custo, preço e caixa antes de decidir."},{"id":"d4","titulo":"Preciso vender mais","publico":"empresa","tema":"Atendimento e vendas","texto":"Para a equipe atender melhor e não perder cliente na porta."},{"id":"d5","titulo":"Minha empresa não aparece na internet","publico":"empresa","tema":"Marketing digital","texto":"Para ser encontrado e lembrado por quem compra na sua região."},{"id":"d6","titulo":"Quero usar inteligência artificial","publico":"empresa","tema":"Inteligência artificial aplicada aos negócios","texto":"Para ganhar tempo com ferramentas que já existem, com segurança."},{"id":"d7","titulo":"Capacitar vereadores e assessores","publico":"publico","tema":"Capacitação para câmaras municipais","texto":"Treinamento para a câmara, montado a partir da rotina da casa."},{"id":"d8","titulo":"Falar melhor em público e na tribuna","publico":"publico","tema":"Oratória e comunicação profissional","texto":"Para defender ideias com clareza e segurança."},{"id":"d9","titulo":"Melhorar o atendimento ao cidadão","publico":"publico","tema":"Atendimento e vendas","texto":"Com foco em acolhimento e resposta a quem procura o serviço público."},{"id":"d10","titulo":"Organizar equipes e servidores","publico":"publico","tema":"Gestão de pessoas","texto":"Para distribuir funções, orientar e acompanhar o trabalho."},{"id":"d15","titulo":"Formar professores e diretores","publico":"publico","tema":"Liderança e gestão escolar","texto":"Formação para a rede municipal de ensino, da direção à sala de aula."},{"id":"d11","titulo":"Quero abrir meu negócio","publico":"pessoa","tema":"Administração e gestão empresarial","texto":"O básico bem feito, antes de investir."},{"id":"d12","titulo":"Sou mulher e quero empreender","publico":"pessoa","tema":"Empreendedorismo feminino","texto":"Desenvolvimento profissional e pessoal, com foco no seu negócio."},{"id":"d13","titulo":"Travo na hora de falar","publico":"pessoa","tema":"Oratória e comunicação profissional","texto":"Para se apresentar bem em reunião, entrevista e palco."},{"id":"d14","titulo":"Quero crescer na carreira","publico":"pessoa","tema":"Planejamento de carreira","texto":"Para definir o próximo passo e se preparar para ele."}],"textos":{"video":"","videoTexto":"Conheça a Salus, o que ela faz e quem ela atende.","servicosTitulo":"Do aprendizado à prática, do jeito que a sua equipe precisa","cursosTitulo":"Encontre o seu treinamento","cursosTexto":"Cursos próprios e com profissionais parceiros, abertos ao público ou montados só para a sua equipe.","parceiros":"É profissional da área e quer dar cursos com a Salus?","publicoTitulo":"Treinamento para quem serve ao cidadão","publicoTexto":"A Salus também atende o setor público. Montamos capacitações para vereadores, servidores, diretores de escola e professores, com temas como gestão pública, oratória, atendimento e gestão escolar.","publicoFoto":"https://images.unsplash.com/photo-1758691736483-5f600b509962","sobreTitulo":"Salus quer dizer saúde, proteção e prosperidade","sobreTexto":"O nome vem do latim e diz o que buscamos: empresas saudáveis e pessoas seguras para crescer. Trabalhamos com gestão estratégica e desenvolvimento humano, sempre perto de quem toca o dia a dia.","proposito":"Conectar pessoas, conhecimento e organizações para desenvolver potencialidades, fortalecer negócios e transformar oportunidades em resultados.","missao":"Desenvolver pessoas e organizações com conhecimento prático em gestão, aplicado à realidade de cada empresa e instituição.","visao":"Ser referência em capacitação e gestão no Alto Paranaíba, no Triângulo Mineiro e no Noroeste de Minas.","valores":"Integridade\nCuidado com as pessoas\nConhecimento que se aplica\nCompromisso com o resultado","trabalhosTitulo":"Cases e entrevistas","chamada":"O próximo passo da sua equipe começa com uma conversa.","contatoTitulo":"Conte o que você precisa","contatoTexto":"Escreva em poucas linhas o que está acontecendo. A Salus lê a mensagem e responde."},"servicos":[{"id":"cursos","titulo":"Cursos e treinamentos","texto":"Capacitação em gestão empresarial e desenvolvimento organizacional, para empresas e profissionais.","foto":"https://images.unsplash.com/photo-1758873269013-d914addd5d3b"},{"id":"mentorias","titulo":"Mentorias","texto":"Acompanhamento próximo para quem precisa decidir, liderar ou tirar um plano do papel.","foto":"https://images.unsplash.com/photo-1581091877018-dac6a371d50f"},{"id":"workshops","titulo":"Workshops","texto":"Mão na massa: a equipe sai com o assunto entendido e pronto para usar no trabalho.","foto":"https://images.unsplash.com/photo-1681949287382-052ea3954a51"},{"id":"palestras","titulo":"Palestras e seminários","texto":"Encontros para empresas, instituições e eventos, com temas atuais e linguagem direta.","foto":"https://images.unsplash.com/photo-1758691736545-5c33b6255dca"},{"id":"mulheres","titulo":"Desenvolvimento para mulheres","texto":"Crescimento profissional e pessoal, do empreendedorismo feminino ao planejamento de carreira.","foto":"https://images.unsplash.com/photo-1681949215173-fe0d15c790c1"},{"id":"estrategia","titulo":"Gestão estratégica","texto":"Projetos, metas e pessoas na mesma direção, com apoio de quem conhece a rotina da empresa.","foto":"https://images.unsplash.com/photo-1758518730151-cf64fddb4f0a"}],"cursos":[{"id":"tema-1","titulo":"Administração e gestão empresarial","area":"Gestão"},{"id":"tema-2","titulo":"Gestão financeira para empreendedores","area":"Gestão"},{"id":"tema-3","titulo":"Produtividade e organização do trabalho","area":"Gestão"},{"id":"tema-4","titulo":"Gestão de pessoas","area":"Pessoas"},{"id":"tema-5","titulo":"Liderança e comunicação","area":"Pessoas"},{"id":"tema-6","titulo":"Atendimento e vendas","area":"Vendas e digital"},{"id":"tema-7","titulo":"Marketing digital","area":"Vendas e digital"},{"id":"tema-8","titulo":"Inteligência artificial aplicada aos negócios","area":"Vendas e digital"},{"id":"tema-9","titulo":"Informática aplicada ao trabalho","area":"Vendas e digital"},{"id":"tema-10","titulo":"Oratória e comunicação profissional","area":"Carreira"},{"id":"tema-11","titulo":"Planejamento de carreira","area":"Carreira"},{"id":"tema-12","titulo":"Empreendedorismo feminino","area":"Carreira"},{"id":"tema-13","titulo":"Gestão pública","area":"Setor público"},{"id":"tema-14","titulo":"Capacitação para câmaras municipais","area":"Setor público"},{"id":"tema-15","titulo":"Liderança e gestão escolar","area":"Educação"},{"id":"tema-16","titulo":"Formação de professores e equipes escolares","area":"Educação"},{"id":"tema-17","titulo":"Saúde emocional no trabalho escolar","area":"Educação"},{"id":"tema-18","titulo":"Palestras para semana pedagógica","area":"Educação"}],"eventos":[{"id":"escala-5x2","titulo":"O que muda com a escala 5x2?","tema":"1º Seminário EC 141/2026","data":"2027-01-13","hora":"19h","local":"Casa da Cultura de Coromandel","foto":"/img/5x2-abertura.webp","chamada":"A semana tem 7 dias. A sua equipe, 5.","semana":true,"capa":"Quem abre a sua porta no sábado?","gancho":"Dois advogados explicam o que a lei permite na escala 5x2. Uma noite só, para donos e gestores.","fotoCapa":"/img/5x2-porta.webp","lote":"1º lote","loteQtd":25,"descricao":"Para empresários, donos de supermercados, advogados, profissionais da saúde e gestores que serão impactados pela mudança.","topicos":"O que muda na jornada e os reflexos na CLT\nPossibilidades e limites legais das escalas\nQuando ajustar contrato, acordo ou convenção coletiva\nPossíveis impactos trabalhistas e financeiros\nAlternativas jurídicas para empresas que funcionam todos os dias","aviso":"O seminário explica as regras, com exemplos práticos. A solução para cada empresa depende de uma análise individual.","filme":"/img/seminario-escala-5x2.mp4","filmeCapa":"/img/seminario-capa.jpg","apoio":"Agência TecBR Gestão e Tecnologia","apoioLogo":"/img/agencia.svg","apoioSite":"https://agenciacoro.com.br","inscricoes":true,"palestrantes":"João Machado Gomes Júnior, OAB/MG 83.606. Advogado, pós-graduado em Direito do Trabalho e Processo do Trabalho e em Direito Empresarial pela Universidade Federal de Uberlândia (UFU). Tem larga experiência na condução de processos trabalhistas perante a Justiça do Trabalho.\nRodrigo Resende Cerqueira, OAB/MG 93.213. Advogado, pós-graduado em Direito Empresarial pela Universidade Federal de Uberlândia (UFU). Atua na elaboração e revisão de contratos e na condução de demandas cíveis e empresariais.","vagas":55,"vendas":true,"devolucao":"Você pode desistir e receber todo o valor de volta em até 7 dias depois da compra.\nSe o evento for cancelado ou mudar de data, você também pode pedir todo o valor de volta.\nPara pedir a devolução, fale com a Salus pelo WhatsApp.","visivel":true}],"equipe":[{"id":"willian","nome":"Willian Osires Diniz","cargo":"Consultor empresarial","texto":"","foto":""},{"id":"izabel","nome":"Izabel Luciana dos Reis","cargo":"Consultora empresarial","texto":"Administradora, Especialista em Gestão Estratégica de Pessoas, com mais de 33 anos de experiência em gestão empresarial, administração, desenvolvimento de pessoas, gestão da qualidade e relacionamento institucional.\nPerfil multidisciplinar, com capacidade de integrar gestão, pessoas, processos e resultados, aproximando o conhecimento acadêmico da realidade organizacional.","foto":""}],"trabalhos":[{"id":"santa-casa","titulo":"Prestação de contas da Santa Casa","texto":"As contas de 2021 da Santa Casa de Misericórdia Dr. Sebastião Machado foram apresentadas à população na Casa da Cultura, em Coromandel.","foto":"/img/prestacao-de-contas.webp"},{"id":"humanizacao","titulo":"Humanização Solidária","texto":"Evento com a professora Luzmarina para colaboradores da Santa Casa e da Secretaria de Saúde de Coromandel.","foto":"/img/palestra-humanizacao.webp"}],"midia":[{"id":"giro-1","titulo":"Inovação e gestão empresarial em Coromandel, parte 1","veiculo":"Super Giro Podcast, Rádio Super 95 FM","video":"https://www.youtube.com/watch?v=f_uXniA1Zv8","instagram":"https://www.instagram.com/reel/Dfr6grqv9PG/"},{"id":"giro-2","titulo":"Inovação e gestão empresarial em Coromandel, parte 2","veiculo":"Super Giro Podcast, Rádio Super 95 FM","video":"https://www.youtube.com/watch?v=OndlFrZ-9g4","instagram":"https://www.instagram.com/reel/Dfr7giVPEir/"}],"redes":{"instagram":"https://www.instagram.com/salusconsultoria/","instagramAtivo":true,"facebook":"","facebookAtivo":false,"linkedin":"","linkedinAtivo":false,"youtube":"","youtubeAtivo":false,"tiktok":"","tiktokAtivo":false},"empresa":{"nome":"Salus","frase":"Gestão estratégica, desenvolvimento humano e conexões que transformam","whatsapp":"+55 34 99120-3526","telefone":"","email":"","endereco":"Rua Egídio Machado, 982, Centro","cidade":"Coromandel, MG","horario":"","cnpj":"36.673.495/0001-67","dominio":""},"parceiras":[{"id":"espaco-desenvolver","nome":"Espaço Desenvolver","logo":"/img/espaco-desenvolver.webp","texto":"Gestão de pessoas, liderança e desenvolvimento organizacional","endereco":"Rua Jataí, 1011, Uberlândia, MG","site":"https://www.espacodesenvolver.com.br"},{"id":"pingou","nome":"Pingou","logo":"/img/pingou.webp","texto":"Sistema de gestão de pagamentos","endereco":"","site":"https://www.pingougestaodepagamentos.com.br"}],"agencia":{"nome":"Agência Gestão e Tecnologia","logo":"/img/agencia.svg","instagram":"https://www.instagram.com/agenciatecbr","facebook":"","whatsapp":"","site":"https://agenciacoro.com.br"}};
function moduloEsquema() { const module = { exports: {} };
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

return module.exports; }
function moduloGestao() { const module = { exports: {} };
// Cadastros da gestão (clientes, propostas, contratos, dinheiro, projetos e agenda).
// Só campos desta lista são guardados. Valores em centavos. Os dados ficam só no banco, nunca no site.
const erro = m => Object.assign(new Error(m), { status: 400 });
const T = (max = 200, rot) => ({ k: 't', max, rot }), N = (max = 1e11) => ({ k: 'n', max }), DT = rot => ({ k: 'd', rot }), H = { k: 'h' }, B = { k: 'b' }, O = (...o) => ({ k: 'o', o }), ID = rot => ({ k: 'id', rot }), L = (campos, max) => ({ k: 'l', campos, max });
const ANEXOS = L({ id: ID('o arquivo'), nome: T(160), em: DT() }, 40);
const NOTAS = L({ em: T(30), texto: T(3000) }, 300);
const ITENS = L({ servico: T(160, 'o serviço'), desc: T(1000), qtd: N(9999), valor: N() }, 40);
const PARCELAS = L({ desc: T(160), venc: DT('o vencimento da parcela'), valor: N() }, 60);
const TIPOS = {
  cliente: { nome: T(160, 'o nome'), tipo: O('empresa', 'prefeitura', 'camara', 'entidade', 'pessoa'), contato: T(160), cargo: T(120), telefone: T(30), telefone2: T(30), email: T(160), doc: T(30), razao: T(200), endereco: T(300), cidade: T(120), origem: T(60), obs: T(4000), anexos: ANEXOS },
  atendimento: { clienteId: ID('o cliente'), titulo: T(200), servico: T(160), etapa: O('novo', 'conversa', 'proposta', 'fechado', 'perdido'), valor: N(), proximo: DT(), fechadoEm: DT(), notas: NOTAS },
  proposta: { clienteId: ID('o cliente'), atendimentoId: ID(), titulo: T(200, 'o título'), data: DT(), validade: DT(), status: O('rascunho', 'enviada', 'aprovada', 'recusada'), itens: ITENS, parcelas: PARCELAS, obs: T(4000) },
  contrato: { clienteId: ID('o cliente'), propostaId: ID(), titulo: T(200, 'o título'), data: DT(), inicio: DT(), fim: DT(), valor: N(), etapa: O('assinar', 'mandar', 'esperando', 'assinado', 'encerrado'), texto: T(60000), anexos: ANEXOS },
  conta: { lado: O('receber', 'pagar'), clienteId: ID(), propostaId: ID(), quem: T(200), desc: T(300, 'a descrição'), categoria: T(80), venc: DT('o vencimento'), valor: N(), paga: DT(), forma: T(40), nota: T(60), semNota: B, cancelada: B, avisos: L({ etapa: T(10), em: DT() }, 60) },
  projeto: { clienteId: ID('o cliente'), propostaId: ID(), titulo: T(200, 'o nome do projeto'), servico: T(160), status: O('andamento', 'pausado', 'concluido'), responsavel: T(120), inicio: DT(), prazo: DT(), tarefas: L({ texto: T(300), quem: T(120), prazo: DT(), feita: B }, 150), notas: NOTAS, obs: T(4000) },
  compromisso: { titulo: T(200, 'o compromisso'), tipo: O('reuniao', 'visita', 'curso', 'evento', 'outro'), clienteId: ID(), data: DT('a data'), hora: H, local: T(200), obs: T(2000), feito: B },
  config: { razao: T(200), fantasia: T(160), cnpj: T(30), endereco: T(300), telefone: T(40), representante: T(160), cargo: T(120), pix: T(160), banco: T(300), municipio: T(120), foro: T(160), servicos: L({ nome: T(160, 'o nome do serviço'), desc: T(1000), valor: N() }, 80), avisoAntes: T(1000), avisoDia: T(1000), avisoDepois: T(1000), modelo: T(40000), modeloRevisado: B },
};
const NUMERADOS = ['proposta', 'contrato', 'conta'];
const idBom = v => typeof v === 'string' && /^[\w-]{5,80}$/.test(v);
const dataBoa = v => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
function campo(c, v, nome) {
  const falta = () => { if (c.rot) throw erro(`Preencha ${c.rot}.`); };
  if (c.k === 'b') return v === true;
  if (c.k === 'o') { if (v == null || v === '') return c.o[0]; if (!c.o.includes(v)) throw erro('Opção inválida em ' + nome + '.'); return v; }
  if (c.k === 'n') { if (v == null || v === '') return 0; const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > c.max) throw erro('Confira os números: há um valor inválido.'); return n; }
  if (c.k === 'l') { if (v == null) return []; if (!Array.isArray(v) || v.length > c.max) throw erro('Lista grande demais.'); return v.map(x => objeto(c.campos, x)); }
  if (v != null && typeof v !== 'string') throw erro('Dados inválidos.');
  const s = (v || '').replace(/\u0000/g, '').trim(); if (!s) { falta(); return ''; }
  if (c.k === 'd') { if (!dataBoa(s)) throw erro('Há uma data inválida.'); return s; }
  if (c.k === 'h') { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) throw erro('Horário inválido.'); return s; }
  if (c.k === 'id') { if (!idBom(s)) throw erro('Dados inválidos.'); return s; }
  if (s.length > c.max) throw erro(`Texto grande demais (máximo de ${c.max} letras).`); return s;
}
function objeto(campos, v) { if (!v || typeof v !== 'object' || Array.isArray(v)) throw erro('Dados inválidos.'); return Object.fromEntries(Object.entries(campos).map(([n, c]) => [n, campo(c, v[n], n)])); }
function limpar(tipo, v) {
  if (!Object.hasOwn(TIPOS, tipo)) throw erro('Cadastro desconhecido.');
  const r = objeto(TIPOS[tipo], v);
  if (tipo === 'conta' && !r.valor) throw erro('Preencha o valor.');
  if (tipo === 'conta' && r.lado === 'receber' && !r.clienteId) throw erro('Escolha o cliente.');
  return r;
}
module.exports = { TIPOS, NUMERADOS, limpar, idBom };

return module.exports; }
function moduloIngressos(dados) { const module = { exports: {} }, require = (n) => n === "node:crypto" ? criptoNode : n === "./dados" ? dados : { pronta: () => true };
// Regras de venda: lotes, cupons, pedidos, ingressos, entrada e certificados. Valores sempre em centavos.
const cripto = require('node:crypto'), db = require('./dados'), pingou = require('./pingou');
const falha = (msg, status = 400) => Object.assign(new Error(msg), { status });
const RESERVA = 30 * 6e4, VIGIA = 3 * 864e5; // vaga guardada por 30 minutos; pagamento atrasado é procurado por 3 dias
const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const txt = (v, m) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, m);
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const novoCodigo = () => { let c; do c = [...cripto.randomBytes(12)].map(b => ALFABETO[b & 31]).join(''); while (acharIngresso(c)); return c; };
const evento = id => db.conteudo.eventos.find(e => e.id === id);
const config = id => (Object.hasOwn(db.lotes, id) && db.lotes[id]) || { lotes: [], cupons: [] };

// ---------- taxa da Pingou embutida ----------
// Tabela do site da Pingou (23/12/2026), cartão à vista. Se ela mudar, troque aqui.
const TAXAS = { pixFixo: 199, cartaoFixo: 49, cartaoPct: 3.49 };
/** Preço único para quem compra: cobre a maior taxa (Pix ou cartão) e sobe até o real inteiro. */
const comTaxa = base => base ? Math.ceil(Math.max(base + TAXAS.pixFixo, (base + TAXAS.cartaoFixo) / (1 - TAXAS.cartaoPct / 100)) / 100 - 1e-9) * 100 : 0;

// ---------- vagas ----------
const ocupa = p => p.status === 'pago' || p.status === 'devolvendo' || (p.status === 'aguardando' && Date.parse(p.vence) > Date.now());
const pedidosDe = id => db.pedidos.filter(p => p.evento.id === id);
const contar = (id, lote) => pedidosDe(id).filter(ocupa).reduce((n, p) => n + p.ingressos.filter(i => !lote || i.lote === lote).length, 0);
function vagas(ev) { return ev.vagas ? Math.max(0, ev.vagas - contar(ev.id)) : Infinity; }
function lotes(ev) {
  const livre = vagas(ev);
  return config(ev.id).lotes.map(l => {
    const restam = Math.min(livre, l.quantidade ? Math.max(0, l.quantidade - contar(ev.id, l.id)) : Infinity);
    const motivo = l.inicio && hoje() < l.inicio ? 'em breve' : l.ate && hoje() > l.ate ? 'encerrado' : restam <= 0 ? 'esgotado' : '';
    return { ...l, base: l.preco, preco: l.taxa ? comTaxa(l.preco) : l.preco, restam, motivo };
  });
}
const aberto = ev => !!(ev && ev.visivel && ev.vendas && ev.data >= hoje() && config(ev.id).lotes.length && (pingou.pronta() || config(ev.id).lotes.every(l => !l.preco)));

// ---------- lotes e cupons (painel) ----------
const data = (v, nome) => { const s = txt(v, 10); if (s && (!/^\d{4}-\d\d-\d\d$/.test(s) || Number.isNaN(Date.parse(s)))) throw falha(`${nome}: data inválida.`); return s; };
const inteiro = (v, nome, min, max) => { if (v === '' || v == null) return null; const n = Number(v); if (!Number.isInteger(n) || n < min || n > max) throw falha(`${nome}: número inválido.`); return n; };
function salvarLotes(id, b) {
  if (!evento(id)) throw falha('Evento não encontrado.', 404);
  if (!Array.isArray(b.lotes) || !Array.isArray(b.cupons) || b.lotes.length > 20 || b.cupons.length > 100) throw falha('Lista inválida ou grande demais.');
  const lotes = b.lotes.map(l => {
    const nome = txt(l.nome, 60); if (!nome) throw falha('Dê um nome para cada lote.');
    const preco = inteiro(l.preco, `Preço de "${nome}"`, 0, 1e7); if (preco === null) throw falha(`Preencha o preço de "${nome}". Use 0 para gratuito.`);
    const r = { id: typeof l.id === 'string' && /^[\w-]{1,40}$/.test(l.id) ? l.id : cripto.randomUUID(), nome, preco, quantidade: inteiro(l.quantidade, `Quantidade de "${nome}"`, 1, 1e5), inicio: data(l.inicio, nome), ate: data(l.ate, nome), meia: l.meia === true, taxa: l.taxa === true };
    if (r.inicio && r.ate && r.inicio > r.ate) throw falha(`"${nome}": o fim da venda está antes do começo.`);
    return r;
  });
  const cupons = b.cupons.map(c => {
    const codigo = txt(c.codigo, 30).toUpperCase(); if (!/^[A-Z0-9-]{3,30}$/.test(codigo)) throw falha('Cupom: use de 3 a 30 letras e números, sem espaço.');
    const tipo = c.tipo === 'valor' ? 'valor' : 'porcento', valor = inteiro(c.valor, `Desconto de ${codigo}`, 1, tipo === 'valor' ? 1e7 : 100);
    if (valor === null) throw falha(`Preencha o desconto do cupom ${codigo}.`);
    return { codigo, tipo, valor, usos: inteiro(c.usos, `Usos de ${codigo}`, 1, 1e5), ate: data(c.ate, codigo) };
  });
  if (new Set(cupons.map(c => c.codigo)).size !== cupons.length) throw falha('Há dois cupons com o mesmo código.');
  db.lotes[id] = { lotes, cupons }; db.salvar('lotes'); return db.lotes[id];
}

// ---------- preço ----------
function cupomDe(ev, codigo) {
  const c = config(ev.id).cupons.find(x => x.codigo === txt(codigo, 30).toUpperCase());
  if (!c) throw falha('Este cupom não existe.');
  if (c.ate && hoje() > c.ate) throw falha('Este cupom venceu.');
  if (c.usos && pedidosDe(ev.id).filter(p => p.cupom === c.codigo && ocupa(p)).length >= c.usos) throw falha('Este cupom já foi todo usado.');
  return c;
}
function calcular(ev, itens, codigo) {
  const lista = lotes(ev), linhas = []; let qtd = 0;
  for (const l of lista) {
    const n = Number(itens?.[l.id] || 0); if (!n) continue;
    if (!Number.isInteger(n) || n < 0) throw falha('Quantidade inválida.');
    if (l.motivo) throw falha(`${l.nome}: ${l.motivo}.`, 409);
    if (n > l.restam) throw falha(`${l.nome}: restam só ${l.restam}.`, 409);
    linhas.push({ lote: l, n }); qtd += n;
  }
  if (!qtd) throw falha('Escolha pelo menos um ingresso.');
  const max = ev.limite || 10;
  if (qtd > max) throw falha(`São no máximo ${max} ingressos por compra.`);
  if (qtd > vagas(ev)) throw falha(`Restam só ${vagas(ev)} vagas.`, 409);
  const soma = linhas.reduce((s, x) => s + x.n * x.lote.preco, 0), c = txt(codigo, 30) ? cupomDe(ev, codigo) : null;
  const desconto = c ? Math.min(soma, c.tipo === 'valor' ? c.valor : Math.round(soma * c.valor / 100)) : 0;
  return { linhas, qtd, soma, desconto, total: soma - desconto, cupom: c?.codigo || '' };
}
function documento(v) {
  const d = String(v ?? '').replace(/\D/g, ''), ig = /^(\d)\1+$/.test(d);
  const dv = (n, pesos) => { const r = pesos.reduce((s, p, i) => s + p * +n[i], 0) % 11; return r < 2 ? 0 : 11 - r; };
  if (d.length === 11 && !ig && dv(d, [10, 9, 8, 7, 6, 5, 4, 3, 2]) === +d[9] && dv(d, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]) === +d[10]) return d;
  const p = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  if (d.length === 14 && !ig && dv(d, p) === +d[12] && dv(d, [6, ...p]) === +d[13]) return d;
  throw falha('Confira o CPF ou CNPJ de quem paga.');
}

// ---------- pedidos ----------
const foto = ev => ({ id: ev.id, titulo: ev.titulo, data: ev.data });
function criar(ev, linhas, nomes, resto) {
  let k = 0; const agora = new Date();
  const p = { id: cripto.randomUUID(), chave: cripto.randomBytes(20).toString('hex'), evento: foto(ev), criado: agora.toISOString(), vence: new Date(+agora + RESERVA).toISOString(), status: 'aguardando', pagoEm: '', aviso: '', ...resto,
    ingressos: linhas.flatMap(({ lote, n }) => Array.from({ length: n }, () => ({ codigo: novoCodigo(), nome: nomes[k++], lote: lote.id, loteNome: lote.nome, meia: lote.meia, preco: lote.preco, entrou: '' }))) };
  db.pedidos.unshift(p); db.salvar('pedidos'); return p;
}
const pagar = p => { p.status = 'pago'; p.pagoEm = new Date().toISOString(); };

async function comprar(b) {
  const ev = evento(b.evento); if (!aberto(ev)) throw falha('As vendas deste evento estão fechadas.', 409);
  const c = calcular(ev, b.itens, b.cupom);
  const comprador = { nome: txt(b.nome, 100), email: txt(b.email, 160).toLowerCase(), telefone: txt(b.telefone, 30), documento: c.total ? documento(b.documento) : '' };
  if (comprador.nome.length < 3) throw falha('Escreva o nome de quem está comprando.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(comprador.email)) throw falha('Confira o e-mail.');
  const tel = comprador.telefone.replace(/\D/g, ''); if (tel.length < 10 || tel.length > 13) throw falha('Coloque o telefone com DDD.');
  const nomes = (Array.isArray(b.participantes) ? b.participantes : []).slice(0, c.qtd).map(n => txt(n, 100));
  if (nomes.length < c.qtd || nomes.some(n => n.length < 3)) throw falha('Escreva o nome completo de cada participante.');
  if (b.aceite !== true) throw falha('Marque que você leu as regras da compra.');
  const p = criar(ev, c.linhas, nomes, { origem: 'site', comprador, soma: c.soma, desconto: c.desconto, total: c.total, cupom: c.cupom, forma: c.total ? (b.forma === 'cartao' ? 'cartao' : 'pix') : 'gratis' });
  if (!c.total) { pagar(p); db.salvar('pedidos'); return p; }
  try { await cobrar(p); }
  catch (e) { // recusa certa: libera a vaga. Queda de rede: o pedido fica e a página tenta de novo com a mesma referência
    if (e.recusado || (e.http >= 400 && e.http < 500 && e.http !== 409)) { p.status = 'cancelado'; p.aviso = e.message.slice(0, 300); db.salvar('pedidos'); throw falha(e.message, 400); }
  }
  return p;
}
async function cobrar(p) {
  const r = await pingou.receber({ referencia: 'ingresso:' + p.id, forma: p.forma, valor: p.total / 100, descricao: `${p.evento.titulo} (${p.ingressos.length} ingresso${p.ingressos.length > 1 ? 's' : ''})`, pagador: { nome: p.comprador.nome, cpf: p.comprador.documento } });
  p.cobranca = { link: /^https:\/\//.test(r.link || '') ? r.link : '', pix: r.pix_copia || '', qr: /^[A-Za-z0-9+/=]+$/.test(r.pix_qr || '') ? r.pix_qr : '' };
  aplicar(p, r); db.salvar('pedidos');
}
function aplicar(p, r) {
  if (r.referencia !== 'ingresso:' + p.id || Math.round(Number(r.valor) * 100) !== p.total) throw falha('A resposta da Pingou não bate com o pedido.', 502);
  if (r.situacao === 'pago' && ['aguardando', 'expirado', 'cancelado'].includes(p.status)) {
    const ev = evento(p.evento.id);
    if (p.status !== 'aguardando' || Date.parse(p.vence) < Date.now()) { p.aviso = 'Pago depois do prazo da reserva.'; if (ev && vagas(ev) < p.ingressos.length) p.aviso += ' Passou do número de vagas: confira.'; }
    pagar(p);
  } else if ((r.situacao === 'devolvendo' || r.situacao === 'devolvido') && p.status !== r.situacao) p.status = r.situacao;
  else if ((r.situacao === 'cancelado' || r.situacao === 'recusado') && p.status === 'aguardando') p.status = 'cancelado';
}
const vistos = new Map(), indo = new Map();
/** Pergunta à Pingou como está o pagamento. Várias telas abertas viram uma pergunta só. */
function conferir(p, forcar) {
  if (!p.total || p.origem !== 'site') return Promise.resolve(p);
  if (indo.has(p.id)) return indo.get(p.id);
  if (!forcar && Date.now() - (vistos.get(p.id) || 0) < 4000) return Promise.resolve(p);
  vistos.set(p.id, Date.now());
  const f = (async () => {
    if (!p.cobranca && p.status === 'aguardando') { await cobrar(p); return p; }
    const antes = p.status + p.aviso; aplicar(p, await pingou.consultar('ingresso:' + p.id));
    if (p.status + p.aviso !== antes) db.salvar('pedidos');
    return p;
  })().finally(() => indo.delete(p.id));
  indo.set(p.id, f); return f;
}
function vencer() { let m = false; for (const p of db.pedidos) if (p.status === 'aguardando' && Date.parse(p.vence) <= Date.now()) { p.status = 'expirado'; m = true; } if (m) db.salvar('pedidos'); }
let volta = 0;
async function vigiar() {
  volta++;
  if (pingou.pronta()) for (const p of db.pedidos) {
    const novo = Date.now() - Date.parse(p.criado) < VIGIA;
    if (p.origem === 'site' && p.total && (p.status === 'aguardando' || p.status === 'devolvendo' || (novo && volta % 10 === 1 && ['expirado', 'cancelado'].includes(p.status) && p.cobranca))) await conferir(p).catch(e => console.error('Pingou:', e.message));
  }
  vencer();
}

const porChave = c => /^[a-f0-9]{40}$/.test(c) && db.pedidos.find(p => p.chave === c);
const limpar = c => String(c ?? '').toUpperCase().split(/[?/#]/).filter(Boolean).pop()?.replace(/[^A-Z0-9]/g, '') || '';
function acharIngresso(codigo) { const c = limpar(codigo); if (c.length !== 12) return null; for (const p of db.pedidos) { const i = p.ingressos.find(x => x.codigo === c); if (i) return { p, i }; } return null; }
const meus = (email, doc) => { const e = txt(email, 160).toLowerCase(), d = String(doc ?? '').replace(/\D/g, ''); return d.length < 8 ? [] : db.pedidos.filter(p => p.comprador.email === e && (p.comprador.documento === d || p.comprador.telefone.replace(/\D/g, '') === d) && ['pago', 'aguardando'].includes(p.status)); };

// ---------- painel ----------
function avulso(b) { // cortesia ou venda paga direto à Salus
  const ev = evento(b.evento); if (!ev) throw falha('Evento não encontrado.', 404);
  const nomes = String(b.nomes || '').split('\n').map(n => txt(n, 100)).filter(Boolean);
  if (!nomes.length || nomes.length > 200 || nomes.some(n => n.length < 3)) throw falha('Escreva um nome completo por linha.');
  if (nomes.length > vagas(ev)) throw falha(`Restam só ${vagas(ev)} vagas.`, 409);
  const cortesia = b.tipo !== 'direto', l = cortesia ? { id: 'cortesia', nome: 'Cortesia', preco: 0, meia: false } : lotes(ev).find(x => x.id === b.lote);
  if (!l) throw falha('Escolha o lote.');
  if (!cortesia) l.preco = l.base; // pago direto à Salus não tem taxa
  if (!cortesia && nomes.length > l.restam) throw falha(`${l.nome}: restam só ${l.restam}.`, 409);
  const soma = l.preco * nomes.length;
  const p = criar(ev, [{ lote: l, n: nomes.length }], nomes, { origem: cortesia ? 'cortesia' : 'direto', comprador: { nome: nomes[0], email: '', telefone: txt(b.telefone, 30), documento: '' }, soma, desconto: 0, total: soma, cupom: '', forma: cortesia ? 'cortesia' : 'direto' });
  pagar(p); db.salvar('pedidos'); return p;
}
async function cancelar(p) {
  if (p.origem === 'site' && p.total && p.status === 'aguardando') { await conferir(p, true).catch(() => {}); if (p.status !== 'aguardando') return p; }
  else if (p.status === 'pago' && p.origem === 'site' && p.total) throw falha('Este pedido foi pago pela Pingou: use Devolver.', 409);
  if (!['pago', 'aguardando'].includes(p.status)) throw falha('Este pedido não pode ser cancelado.', 409);
  p.status = 'cancelado'; db.salvar('pedidos'); return p;
}
async function devolver(p) {
  if (p.status !== 'pago' || p.origem !== 'site' || !p.total) throw falha('Só dá para devolver um pedido pago pela Pingou.', 409);
  aplicar(p, await pingou.devolver('ingresso:' + p.id)); db.salvar('pedidos'); return p;
}
function entrada({ codigo, evento: id, desfazer }) {
  const a = acharIngresso(codigo); if (!a) throw falha('Ingresso não encontrado.', 404);
  const { p, i } = a, quem = { nome: i.nome, lote: i.loteNome, meia: i.meia, codigo: i.codigo, evento: p.evento.titulo };
  if (id && p.evento.id !== id) return { ok: false, motivo: `Este ingresso é de outro evento: ${p.evento.titulo}.`, ...quem };
  if (p.status !== 'pago') return { ok: false, motivo: 'Este ingresso não vale: o pedido não está pago.', ...quem };
  if (desfazer) { i.entrou = ''; db.salvar('pedidos'); return { ok: true, desfeito: true, ...quem }; }
  if (i.entrou) return { ok: false, repetido: true, motivo: 'Este ingresso já entrou às ' + new Date(i.entrou).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }) + '.', ...quem };
  i.entrou = new Date().toISOString(); db.salvar('pedidos'); return { ok: true, ...quem };
}
/** Pedidos para o painel, sem os dados internos da cobrança. */
const lista = () => { vencer(); return db.pedidos.map(({ cobranca, ...p }) => p); };
module.exports = { TAXAS, comTaxa, evento, config, lotes, vagas, aberto, salvarLotes, calcular, comprar, conferir, vigiar, vencer, porChave, acharIngresso, meus, avulso, cancelar, devolver, entrada, lista, hoje, falha,
  porId: id => db.pedidos.find(p => p.id === id) };

return module.exports; }
const env = (n) => Deno.env.get(n) || "";
const SITE = "https://www.somossalus.com.br", ORIGENS = [SITE, "https://somossalus.com.br"], REPO = "agenciacodel2027/salus";
const { SECOES, validar } = moduloEsquema(), GESTAO = moduloGestao();
const falha = (status, msg) => Object.assign(new Error(msg), { status });
const chaveBanco = () => { try { const n = JSON.parse(env("SUPABASE_SECRET_KEYS")).default; if (n) return n; } catch { /* sem a nova */ } return env("SUPABASE_SECRET_KEY") || env("SUPABASE_SERVICE_ROLE_KEY"); };
const raiz = () => env("SUPABASE_URL").replace(/\/+$/, ""), cab = () => ({ apikey: chaveBanco(), Authorization: `Bearer ${chaveBanco()}` });
async function db(caminho, metodo = "GET", corpo) {
  const r = await fetch(`${raiz()}/rest/v1/${caminho}`, { method: metodo, headers: { ...cab(), "Content-Type": "application/json", Prefer: "return=representation" }, ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }) });
  const t = await r.text(); if (!r.ok) throw Object.assign(new Error(`banco ${r.status}`), { banco: r.status }); return t ? JSON.parse(t) : [];
}
const rpc = (n, c) => db("rpc/" + n, "POST", c);
const ler = async (nome) => (await db(`salus_painel?nome=eq.${encodeURIComponent(nome)}&select=*`))[0]?.valor;
const guardar = (nome, valor) => rpc("salus_guardar", { p_nome: nome, p_valor: valor });
const sha = (v) => cripto.createHash("sha256").update(v).digest("hex");
const iguais = (a, b) => cripto.timingSafeEqual(cripto.createHash("sha256").update(a).digest(), cripto.createHash("sha256").update(b).digest());

// ---------- senha e sessão ----------
async function digerir(senha, sal) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  return [...new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sal), iterations: 300000 }, k, 256))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function definirSenha(senha, primeira) {
  if (typeof senha !== "string" || senha.length < 10 || senha.length > 200) throw falha(400, "A senha precisa ter pelo menos 10 caracteres.");
  const sal = cripto.randomBytes(16).toString("hex");
  if (await rpc("salus_definir_senha", { p_senha: { sal, hash: await digerir(senha, sal) }, p_primeira: primeira }) !== true) throw falha(409, "O painel já foi ativado.");
}
async function conferirSenha(senha) { const s = await ler("senha"); return !!s && typeof senha === "string" && senha.length <= 200 && iguais(await digerir(senha, s.sal), s.hash); }
async function entrar() { const t = cripto.randomBytes(32).toString("hex"); await db("salus_sessoes", "POST", { hash: sha(t), vence_em: new Date(Date.now() + 12 * 36e5).toISOString() }); return { ok: true, sessao: t }; }
const sessaoDe = (req) => /^Bearer ([a-f0-9]{64})$/.exec(req.headers.get("authorization") || "")?.[1];
async function logado(req) { const t = sessaoDe(req), s = t && (await db(`salus_sessoes?hash=eq.${sha(t)}&select=*`))[0]; return !!s && Date.parse(s.vence_em) > Date.now(); }
async function limitar(req, nome, max, minutos, geral) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (!await rpc("salus_limitar", { p_chave: nome + ":" + sha(ip).slice(0, 32), p_max: max, p_minutos: minutos }) || (geral && !await rpc("salus_limitar", { p_chave: nome, p_max: geral, p_minutos: minutos }))) throw falha(429, "Muitas tentativas. Espere alguns minutos e tente de novo.");
}

// ---------- conteúdo ----------
async function conteudo() {
  const c = structuredClone(INICIAL);
  for (const l of await db("salus_painel?nome=like.conteudo:*&select=*")) if (Object.hasOwn(SECOES, l.nome.slice(9))) c[l.nome.slice(9)] = l.valor;
  return c;
}
/** Avisa o GitHub para refazer o site. Se falhar, a conferência automática do GitHub pega depois. */
async function publicar() {
  await guardar("versao", new Date().toISOString());
  const t = env("SALUS_GITHUB_TOKEN"); if (!t) return false;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/publicar.yml/dispatches`, { method: "POST", signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${t}`, Accept: "application/vnd.github+json", "User-Agent": "painel-salus", "Content-Type": "application/json" }, body: JSON.stringify({ ref: "main" }) });
    if (!r.ok) console.error("GitHub respondeu", r.status); return r.ok;
  } catch (e) { console.error("GitHub:", e.message); return false; }
}

// ---------- ingressos ----------
async function apps(rota, corpo = {}) {
  if (!env("SALUS_CHAVE")) throw falha(503, "Falta ligar a chave de vendas no servidor.");
  let r, d;
  try { r = await fetch(`${raiz()}/functions/v1/apps/ingressos-painel/${rota}`, { method: "POST", signal: AbortSignal.timeout(30000), headers: { "Content-Type": "application/json", "x-app": "salus", "x-chave": env("SALUS_CHAVE") }, body: JSON.stringify(corpo) }); d = await r.json(); }
  catch { throw falha(502, "O sistema de vendas não respondeu. Tente de novo em instantes."); }
  if (!r.ok || (!d.ok && rota !== "entrada")) throw falha(r.status === 401 ? 502 : r.status >= 400 && r.status < 500 ? r.status : 502, r.status === 401 ? "A chave de vendas foi recusada." : d.erro || "O sistema de vendas não aceitou o pedido.");
  return d;
}
const pedidos = async (rota = "lista", corpo) => (await apps(rota, corpo)).pedidos;
/** O que está à venda fica guardado na nuvem de ingressos: é a única fonte de preços e lotes. */
async function vendaAtual() {
  const app = (await db("pingou_apps?codigo=eq.salus&select=*"))[0]; if (!app) return { app: null, lotes: {} };
  const lotes = {};
  for (const e of await db(`ingressos_eventos?app_id=eq.${app.id}&select=*`)) lotes[e.id] = { lotes: e.lotes.map(({ base, ...l }) => ({ ...l, preco: base ?? l.preco, taxa: base != null && base !== l.preco })), cupons: e.cupons };
  return { app, lotes };
}
/** As mesmas regras do painel do computador (lib/ingressos.js), com os dados desta chamada. */
const regras = (eventos, lotes) => moduloIngressos({ conteudo: { eventos }, lotes, pedidos: [], salvar() {} });
async function mandar(ing, id, porta) {
  const ev = ing.evento(id); if (!ev) throw falha(404, "Evento não encontrado.");
  await apps("evento", { evento: ev, lotes: ing.lotes(ev).map(({ restam, motivo, taxa, ...l }) => l), cupons: ing.config(id).cupons, vendas: ev.vendas === true, ...(porta && { porta }) });
}
async function salvarEventos(novos) {
  const { app, lotes } = await vendaAtual(), ing = regras(novos, lotes), antes = (await conteudo()).eventos;
  const venda = (e) => JSON.stringify([e.titulo, e.tema, e.data, e.hora, e.local, e.endereco, e.foto, e.devolucao, e.vagas, e.limite, e.visivel, e.certificados, e.assina, e.cargaHoraria, e.vendas]);
  for (const ev of novos) { const velho = antes.find((x) => x.id === ev.id); if (!velho || !lotes[ev.id] || venda(velho) !== venda(ev)) await mandar(ing, ev.id); }
  if (app) for (const id of Object.keys(lotes)) if (!novos.some((e) => e.id === id)) await db(`ingressos_eventos?app_id=eq.${app.id}&id=eq.${encodeURIComponent(id)}`, "PATCH", { vendas: false }); // evento removido não continua à venda
}
async function apiIngressos(req, rota) {
  const M = req.method, [a, id, acao] = rota.split("/");
  if (M === "GET" && a === "lista") return await pedidos();
  if (a === "lotes" && id && M === "PUT") {
    const c = await conteudo(), { lotes } = await vendaAtual(), ing = regras(c.eventos, lotes), r = ing.salvarLotes(id, await json(req)); await mandar(ing, id); return r;
  }
  if (M !== "POST") throw falha(405, "Método inválido.");
  if (a === "porta") {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = [...cripto.randomBytes(12)].map((b) => A[b & 31]).join("").match(/.{4}/g).join("-");
    await mandar(regras((await conteudo()).eventos, (await vendaAtual()).lotes), id, s); return { senha: s };
  }
  if (a === "avulso") return await pedidos("avulso", await json(req));
  if (a === "entrada") { const { codigo, evento, desfazer } = await json(req); return await apps("entrada", { codigo, evento, desfazer }); }
  if (a === "pedido" && acao === "devolver") {
    const { sem_taxa, so_ver, confirmado } = await json(req), r = await apps("devolver", sem_taxa === true ? { id, sem_taxa, so_ver, confirmado } : { id });
    return r.pedidos || { devolver: r.devolver };
  }
  if (a === "pedido" && ["conferir", "cancelar"].includes(acao)) return await pedidos(acao, { id });
  throw falha(404, "Não encontrado.");
}

// ---------- gestão: um registro por linha, só no banco ----------
/** O banco entrega no máximo 1000 linhas por vez. */
async function linhas(prefixo) {
  const r = []; for (let i = 0; ; i += 1000) { const l = await db(`salus_painel?nome=like.${prefixo}:*&select=*&order=nome&limit=1000&offset=${i}`); r.push(...l); if (l.length < 1000) return r; }
}
const registro = (l) => { const [, tipo, id] = l.nome.split(":"); return { ...l.valor, tipoReg: tipo, id, em: l.atualizado_em }; };
/** Reserva um número que ninguém mais usa: 001/2026, 002/2026... */
async function numerar(tipo) {
  const ano = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).slice(0, 4), pre = `numero:${tipo}:${ano}`;
  let n = (await linhas(pre)).reduce((m, l) => Math.max(m, Number(l.nome.split(":")[3])), 0);
  for (let i = 0; i < 20; i++) { n++; try { await db("salus_painel", "POST", { nome: `${pre}:${n}`, valor: {} }); return String(n).padStart(3, "0") + "/" + ano; } catch (e) { if (e.banco !== 409) throw e; } }
  throw falha(409, "Não consegui numerar. Tente de novo.");
}
async function apiGestao(req, tipo, id) {
  if (!Object.hasOwn(GESTAO.TIPOS, tipo) || !GESTAO.idBom(id)) throw falha(404, "Não encontrado.");
  const nome = `gestao:${tipo}:${id}`, onde = `salus_painel?nome=eq.${encodeURIComponent(nome)}`, velho = (await db(onde + "&select=*"))[0];
  const mudou = () => falha(409, "Outra pessoa mudou este cadastro. Feche, toque em Atualizar e tente de novo.");
  if (req.method === "DELETE") {
    if (!velho) return { ok: true }; if (tipo === "config") throw falha(400, "Os ajustes não podem ser apagados.");
    const usam = (await linhas("gestao")).filter((l) => l.valor[tipo + "Id"] === id);
    if (["cliente", "proposta"].includes(tipo) && usam.length) throw falha(409, "Este cadastro está em uso (contrato, conta, projeto ou outro). Apague ou troque o que está ligado a ele antes.");
    await db(onde, "DELETE"); for (const a of velho.valor.anexos || []) await apagarArquivo(a.id); return { ok: true };
  }
  if (req.method !== "PUT") throw falha(405, "Método inválido.");
  const { em, ...dados } = await json(req), valor = GESTAO.limpar(tipo, dados), agora = new Date().toISOString();
  if (!velho) {
    if (em) throw falha(409, "Este cadastro foi apagado por outra pessoa.");
    if (GESTAO.NUMERADOS.includes(tipo) && !(tipo === "conta" && valor.lado === "pagar")) valor.numero = await numerar(tipo);
    try { return registro((await db("salus_painel", "POST", { nome, valor, atualizado_em: agora }))[0]); } catch (e) { if (e.banco === 409) throw mudou(); throw e; }
  }
  if (!em || Date.parse(em) !== Date.parse(velho.atualizado_em)) throw mudou();
  if (velho.valor.numero) valor.numero = velho.valor.numero;
  const r = await db(`${onde}&atualizado_em=eq.${encodeURIComponent(velho.atualizado_em)}`, "PATCH", { valor, atualizado_em: agora }); if (!r.length) throw mudou();
  const ficam = new Set((valor.anexos || []).map((a) => a.id)); for (const a of velho.valor.anexos || []) if (!ficam.has(a.id)) await apagarArquivo(a.id);
  return registro(r[0]);
}
/** PDFs de clientes e contratos: gaveta fechada, só com a sessão do painel. */
const arquivo = (id) => `${raiz()}/storage/v1/object/salus-fotos/doc-${id}.pdf`, UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
async function apagarArquivo(id) { if (!UUID.test(id)) return; const r = await fetch(arquivo(id), { method: "DELETE", headers: cab() }).catch(() => null); if (!r?.ok) console.error("arquivo não apagado", r?.status); }

// ---------- entrada ----------
async function corpo(req, max) {
  if (Number(req.headers.get("content-length") || 0) > max) throw falha(413, "Arquivo grande demais.");
  const b = new Uint8Array(await req.arrayBuffer()); if (b.length > max) throw falha(413, "Arquivo grande demais."); return b;
}
async function json(req) {
  let v; const b = await corpo(req, 3e5); try { v = JSON.parse(new TextDecoder().decode(b)); } catch { throw falha(400, "Dados inválidos."); }
  if (!v || typeof v !== "object") throw falha(400, "Dados inválidos."); return v;
}
const TIPOS = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
function tipoFoto(b) {
  const t = String.fromCharCode(...b.subarray(0, 12));
  return b[0] === 255 && b[1] === 216 && b[2] === 255 ? "jpg" : t.startsWith("\x89PNG\r\n\x1a\n") ? "png" : t.startsWith("RIFF") && t.slice(8) === "WEBP" ? "webp" : "";
}
async function responder(req, rota) {
  const M = req.method;
  if (rota === "publico" && M === "GET") { // o que o site mostra: o GitHub lê daqui para montar as páginas
    const c = await conteudo(); return { versao: await ler("versao") || "", conteudo: { ...c, eventos: c.eventos.filter((e) => e.visivel) } };
  }
  if (rota === "estado" && M === "GET") return { logado: await logado(req), configurado: !!await ler("senha") };
  if (rota === "ativar" && M === "POST") {
    await limitar(req, "ativar", 8, 15, 60); const d = await json(req), h = await ler("ativacao");
    if (!h) throw falha(409, "O painel já foi ativado.");
    if (!iguais(sha(String(d.codigo || "").trim().toLowerCase()), String(h))) throw falha(403, "Código de ativação incorreto.");
    await definirSenha(d.senha, true); return await entrar();
  }
  if (rota === "entrar" && M === "POST") { await limitar(req, "entrar", 8, 15, 100); if (!await conferirSenha((await json(req)).senha)) throw falha(403, "Senha incorreta."); return await entrar(); }
  if (!await logado(req)) throw falha(401, "Entre de novo para continuar.");
  if (rota === "sair" && M === "POST") { await rpc("salus_sair", { p_hash: sha(sessaoDe(req)) }); return { ok: true }; }
  if (rota === "tudo" && M === "GET") {
    const [c, v, g] = await Promise.all([conteudo(), vendaAtual(), linhas("gestao")]); let erroVendas = ""; const ps = await pedidos().catch((e) => { erroVendas = e.message; return []; });
    return { esquema: SECOES, conteudo: c, mensagens: [], visitas: {}, instagram: { conectado: false, posts: [] }, gestao: g.map(registro), lotes: v.lotes, taxas: regras([], {}).TAXAS, pedidos: ps, erroVendas, pingou: { ligada: !erroVendas, teste: false, app: "salus", url: "", nuvem: true, site: SITE } };
  }
  if (rota.startsWith("ingressos/")) return await apiIngressos(req, rota.slice(10));
  if (rota === "senha" && M === "POST") {
    await limitar(req, "senha", 8, 15); const d = await json(req); if (!await conferirSenha(d.atual)) throw falha(403, "A senha atual está incorreta.");
    await definirSenha(d.nova, false); return await entrar();
  }
  if (rota === "foto" && M === "POST") {
    const b = await corpo(req, 6e6), ext = tipoFoto(b); if (!ext) throw falha(400, "Use uma foto JPG, PNG ou WebP.");
    const nome = `${crypto.randomUUID()}.${ext}`, r = await fetch(`${raiz()}/storage/v1/object/salus-fotos/${nome}`, { method: "POST", headers: { ...cab(), "Content-Type": TIPOS[ext] }, body: b });
    if (!r.ok) throw new Error(`fotos ${r.status}`); return { foto: "/fotos/" + nome };
  }
  const [tipo, id, reg] = rota.split("/");
  if (tipo === "gestao" && !id && M === "GET") return { gestao: (await linhas("gestao")).map(registro) };
  if (tipo === "gestao" && id) return await apiGestao(req, id, reg);
  if (rota === "documento" && M === "POST") {
    const b = await corpo(req, 6e6); if (new TextDecoder().decode(b.subarray(0, 5)) !== "%PDF-") throw falha(400, "Escolha um arquivo PDF.");
    const novo = crypto.randomUUID(), r = await fetch(arquivo(novo), { method: "POST", headers: { ...cab(), "Content-Type": "application/pdf" }, body: b }); if (!r.ok) throw new Error(`arquivos ${r.status}`); return { id: novo };
  }
  if (tipo === "conteudo" && Object.hasOwn(SECOES, id) && M === "PUT") {
    const v = validar(id, await json(req));
    if (id === "empresa" && !v.whatsapp) throw falha(400, "WhatsApp com DDD: preencha este campo. O site usa esse número nos formulários.");
    if (id === "eventos") await salvarEventos(v);
    await guardar("conteudo:" + id, v); return { valor: v, publicando: await publicar() };
  }
  throw falha(404, "Não encontrado.");
}
export async function rota(req) {
  const origem = req.headers.get("origin") || "", local = env("SALUS_TESTE_LOCAL") === "1" && /^http:\/\/localhost:\d+$/.test(origem);
  const cors = { Vary: "Origin", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...(ORIGENS.includes(origem) || local ? { "Access-Control-Allow-Origin": origem, "Access-Control-Allow-Headers": "authorization, content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE", "Access-Control-Max-Age": "3600" } : {}) };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const enviar = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
  try {
    const p = decodeURIComponent(new URL(req.url).pathname).replace(/^.*?\/painel-salus\//, "/").slice(1), f = /^foto\/([\w-]+)\.(jpg|png|webp)$/.exec(p);
    if (f && req.method === "GET") {
      const r = await fetch(`${raiz()}/storage/v1/object/salus-fotos/${f[1]}.${f[2]}`, { headers: cab() }); if (!r.ok) throw falha(404, "Foto não encontrada.");
      return new Response(r.body, { headers: { ...cors, "Content-Type": TIPOS[f[2]], "Cache-Control": "public, max-age=31536000, immutable" } });
    }
    const doc = /^documento\/([0-9a-f-]{36})$/.exec(p);
    if (doc && req.method === "GET") {
      if (!await logado(req)) throw falha(401, "Entre de novo para continuar."); if (!UUID.test(doc[1])) throw falha(404, "Arquivo não encontrado.");
      const r = await fetch(arquivo(doc[1]), { headers: cab() }); if (!r.ok) throw falha(404, "Arquivo não encontrado.");
      return new Response(r.body, { headers: { ...cors, "Content-Type": "application/pdf", "Content-Disposition": "attachment" } });
    }
    return enviar(await responder(req, p));
  } catch (e) { if (!e.status) console.error("painel-salus:", e.message); return enviar({ erro: e.status ? e.message : "Algo deu errado no servidor. Tente de novo." }, e.status || 500); }
}
if (import.meta.main) Deno.serve(rota);
