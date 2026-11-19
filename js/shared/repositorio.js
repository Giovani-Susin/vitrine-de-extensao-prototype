/*
 * repositorio.js — persistência simulada (pacote "persistencia").
 * No protótipo os dados ficam no localStorage do navegador. A interface pública
 * (buscarPublicadas, obterPublicada, salvar...) é a mesma que a API REST teria,
 * então trocar por chamadas HTTP não muda as páginas.
 */
window.App = window.App || {};

App.repositorio = (function () {
  'use strict';

  var u = App.util;
  var d = App.dominio;
  var C = d.CANDIDATURA;
  var CHAVE = 'vitrine.dados.v4';

  /*
   * Pessoas fictícias. As unidades são da UFRGS, para os exemplos lembrarem o mural de bolsas.
   * "login: true" = aparece na tela de login simulado.
   */
  var USUARIOS = [
    { id: 'a1', nome: 'Ana Souza', perfil: 'aluno', unidade: 'Ciência da Computação · 6º semestre', login: true },
    { id: 'a2', nome: 'Bruno Almeida', perfil: 'aluno', unidade: 'Pedagogia · 4º semestre' },
    { id: 'a3', nome: 'Carla Mendes', perfil: 'aluno', unidade: 'Enfermagem · 5º semestre' },
    { id: 'a4', nome: 'Diego Ramos', perfil: 'aluno', unidade: 'Engenharia de Computação · 3º semestre' },
    { id: 'a5', nome: 'Elisa Prado', perfil: 'aluno', unidade: 'Letras · 2º semestre' },
    { id: 'a6', nome: 'Felipe Ventura', perfil: 'aluno', unidade: 'Administração · 7º semestre' },
    { id: 'a7', nome: 'Gabriela Lopes', perfil: 'aluno', unidade: 'Biomedicina · 4º semestre' },
    { id: 'a8', nome: 'Henrique Dias', perfil: 'aluno', unidade: 'Matemática · 5º semestre' },
    { id: 'p1', nome: 'Profa. Marina Costa', perfil: 'professor', unidade: 'Instituto de Informática', login: true },
    { id: 'p2', nome: 'Prof. Ricardo Lima', perfil: 'professor', unidade: 'Faculdade de Educação', login: true },
    { id: 'p3', nome: 'Profa. Helena Duarte', perfil: 'professor', unidade: 'Escola de Enfermagem', login: true },
    { id: 'p4', nome: 'Prof. Paulo Mendes', perfil: 'professor', unidade: 'Instituto de Biociências' },
    { id: 'p5', nome: 'Profa. Juliana Rocha', perfil: 'professor', unidade: 'Museu da UFRGS' },
    { id: 'p6', nome: 'Prof. André Teixeira', perfil: 'professor', unidade: 'Faculdade de Direito' },
    { id: 'p7', nome: 'Profa. Beatriz Nunes', perfil: 'professor', unidade: 'Escola de Administração' },
    { id: 'p8', nome: 'Prof. Carlos Freitas', perfil: 'professor', unidade: 'Faculdade de Biblioteconomia e Comunicação' },
    { id: 'p9', nome: 'Profa. Lúcia Martins', perfil: 'professor', unidade: 'Faculdade de Agronomia' },
    { id: 'p10', nome: 'Profa. Sílvia Rangel', perfil: 'professor', unidade: 'Faculdade de Arquitetura' }
  ];

  /* Dados de exemplo com datas relativas a "hoje", para o protótipo nunca envelhecer. */
  function semente() {
    var h = u.hojeISO();
    function dia(n) { return u.somarDias(h, n); }
    function op(id, campos) {
      return Object.assign({
        id: id,
        encerradaManualmente: false,
        dataEncerramento: null,
        publicada: true
      }, campos);
    }
    var oportunidades = [
      op(1, {
        titulo: 'Comunicação digital e divulgação científica | Projeto Recifes do Sul — vaga voluntária',
        descricao: 'O Projeto Recifes do Sul, dedicado à pesquisa e à conservação dos ambientes marinhos do litoral gaúcho, busca estudante voluntário(a) para integrar a equipe de comunicação. Com mais de 10 mil seguidores nas redes sociais, oferecemos a oportunidade de produzir conteúdos de divulgação científica para um público amplo e engajado: roteiros de vídeos curtos, carrosséis, textos para o site e apoio na cobertura de saídas de campo.',
        requisitos: 'Estudantes de qualquer curso. Desejável experiência com Canva ou edição de vídeo e boa escrita. Na mensagem da candidatura, envie o link de um portfólio ou perfil com conteúdos que você produziu.',
        area: 'Comunicação e informação', turnos: ['Manhã', 'Tarde', 'Noite'], modalidade: 'Híbrida',
        cargaHoraria: 15, vagas: 2, remuneracao: 0,
        inicioInscricoes: dia(-8), fimInscricoes: dia(12), responsavelId: 'p4', criadaEm: dia(-8)
      }),
      op(2, {
        titulo: 'Bolsa de extensão | Cursinho Popular — monitoria de matemática',
        descricao: 'Monitoria de matemática no cursinho popular pré-vestibular ligado à Faculdade de Educação. O(a) bolsista conduz plantões de dúvidas, corrige listas de exercícios, prepara aulas de revisão antes do ENEM e participa das reuniões pedagógicas quinzenais da equipe.',
        requisitos: 'Estar regularmente matriculado(a) em curso de graduação da UFRGS, sem vínculo empregatício. Domínio de matemática do ensino médio. Disponibilidade nas noites de segunda a quinta.',
        area: 'Matemática e física', turnos: ['Noite'], modalidade: 'Presencial',
        cargaHoraria: 20, vagas: 3, remuneracao: 700,
        inicioInscricoes: dia(-3), fimInscricoes: dia(15), responsavelId: 'p2', criadaEm: dia(-3)
      }),
      op(3, {
        titulo: 'Bolsa de extensão | Museu da UFRGS — mediação de visitas escolares',
        descricao: 'Mediação de visitas de escolas públicas às exposições do Museu da UFRGS. O(a) bolsista recebe os grupos, conduz atividades educativas, ajuda a montar materiais de apoio e registra as visitas no relatório mensal do programa educativo.',
        requisitos: 'Estudantes de licenciaturas, História, Museologia ou áreas afins. Facilidade para falar em público. Disponibilidade de 4 horas por dia, nas manhãs ou tardes.',
        area: 'Artes', turnos: ['Manhã', 'Tarde'], modalidade: 'Presencial',
        cargaHoraria: 20, vagas: 2, remuneracao: 700,
        inicioInscricoes: dia(-10), fimInscricoes: dia(4), responsavelId: 'p5', criadaEm: dia(-10)
      }),
      op(4, {
        titulo: 'Vaga voluntária | Assessoria jurídica popular — atendimento comunitário',
        descricao: 'Atendimento e orientação jurídica gratuita a comunidades em situação de vulnerabilidade, em plantões semanais na sede do projeto, sob supervisão de professores e advogados voluntários.',
        requisitos: 'Estudantes de Direito a partir do 5º semestre.',
        area: 'Humanas e sociais', turnos: ['Noite'], modalidade: 'Presencial',
        cargaHoraria: 8, vagas: 4, remuneracao: 0,
        inicioInscricoes: dia(-40), fimInscricoes: dia(-12), responsavelId: 'p6', criadaEm: dia(-40)
      }),
      op(5, {
        titulo: 'Vaga voluntária | Inclusão digital para pessoas idosas',
        descricao: 'Encontros semanais no Campus do Vale para ensinar pessoas idosas a usar o celular, aplicativos de banco, mensagens e serviços públicos digitais com segurança, com foco na prevenção de golpes.',
        requisitos: 'Paciência e boa comunicação. Não é necessário conhecimento técnico avançado.',
        area: 'Informática', turnos: ['Manhã'], modalidade: 'Presencial',
        cargaHoraria: 6, vagas: 8, remuneracao: 0,
        inicioInscricoes: dia(-12), fimInscricoes: dia(2), responsavelId: 'p1', criadaEm: dia(-12)
      }),
      op(6, {
        titulo: 'Bolsa de extensão | Oficinas de programação em escolas públicas',
        descricao: 'Planejar e conduzir oficinas semanais de lógica de programação com Scratch e Python para turmas do ensino fundamental de escolas públicas de Porto Alegre. A equipe prepara o material, acompanha os alunos e registra a evolução das turmas.',
        requisitos: 'Ter cursado Algoritmos e Programação. Disponibilidade nas tardes de terça e quinta. Não possuir outra bolsa.',
        area: 'Informática', turnos: ['Tarde'], modalidade: 'Presencial',
        cargaHoraria: 20, vagas: 2, remuneracao: 700,
        inicioInscricoes: dia(-9), fimInscricoes: dia(8), responsavelId: 'p1', criadaEm: dia(-9)
      }),
      op(7, {
        titulo: 'Bolsa de extensão | Educação em saúde nas unidades básicas',
        descricao: 'Ações de educação em saúde em unidades básicas da zona sul de Porto Alegre: rodas de conversa sobre vacinação, alimentação e saúde mental, além de apoio a campanhas da rede pública.',
        requisitos: 'Estudantes da área da saúde a partir do 3º semestre, com disponibilidade nas manhãs ou tardes.',
        area: 'Saúde', turnos: ['Manhã', 'Tarde'], modalidade: 'Presencial',
        cargaHoraria: 20, vagas: 3, remuneracao: 700,
        inicioInscricoes: dia(-1), fimInscricoes: dia(13), responsavelId: 'p3', criadaEm: dia(-1)
      }),
      op(8, {
        titulo: 'Vaga voluntária | Horta comunitária e compostagem no Campus do Vale',
        descricao: 'Manutenção da horta comunitária do campus e oficinas de compostagem abertas à comunidade, com distribuição dos alimentos para restaurantes populares parceiros.',
        requisitos: 'Preferência para estudantes de Agronomia, Biologia ou Engenharia Ambiental. Disponibilidade nas manhãs de sábado.',
        area: 'Biológicas, naturais e agrárias', turnos: ['Manhã'], modalidade: 'Presencial',
        cargaHoraria: 4, vagas: 6, remuneracao: 0,
        inicioInscricoes: dia(-30), fimInscricoes: dia(-6), responsavelId: 'p9', criadaEm: dia(-30)
      }),
      op(9, {
        titulo: 'Bolsa de extensão | Incubadora de cooperativas de reciclagem',
        descricao: 'Apoio à gestão de cooperativas de catadores incubadas pela universidade: organização de planilhas de produção, cálculo de rateio e oficinas de formação em economia solidária.',
        requisitos: 'Noções de planilhas eletrônicas. Cursos de Administração, Economia ou Engenharias são bem-vindos.',
        area: 'Economia, gestão e negócios', turnos: ['Tarde'], modalidade: 'Presencial',
        cargaHoraria: 20, vagas: 1, remuneracao: 700,
        inicioInscricoes: dia(-4), fimInscricoes: dia(20), responsavelId: 'p7', criadaEm: dia(-4)
      }),
      op(10, {
        titulo: 'Vaga voluntária | Tutoria remota de leitura para crianças',
        descricao: 'Encontros on-line semanais de leitura com crianças de 7 a 10 anos de escolas parceiras, para estimular o hábito de leitura e a interpretação de textos.',
        requisitos: 'Computador com câmera e microfone. Disponibilidade de 2 horas semanais em um dos turnos.',
        area: 'Educação', turnos: ['Manhã', 'Tarde', 'Noite'], modalidade: 'Remota',
        cargaHoraria: 2, vagas: 12, remuneracao: 0,
        inicioInscricoes: dia(-5), fimInscricoes: dia(18), responsavelId: 'p2', criadaEm: dia(-5)
      }),
      op(11, {
        titulo: 'Bolsa de extensão | Laboratório de acessibilidade web para ONGs',
        descricao: 'Avaliação e correção da acessibilidade de sites de ONGs parceiras, seguindo as diretrizes WCAG, com testes usando leitores de tela e relatórios entregues às instituições.',
        requisitos: 'Conhecimento básico de HTML e CSS. Não possuir outra bolsa.',
        area: 'Informática', turnos: ['Manhã', 'Tarde'], modalidade: 'Remota',
        cargaHoraria: 12, vagas: 1, remuneracao: 420,
        inicioInscricoes: dia(-14), fimInscricoes: dia(0), responsavelId: 'p1', criadaEm: dia(-14)
      }),
      op(12, {
        titulo: 'Bolsa de extensão | Cineclube nos bairros — produção cultural',
        descricao: 'Organização de sessões de cinema gratuitas em centros comunitários, com curadoria de filmes nacionais, divulgação nas comunidades e mediação de debates após as exibições.',
        requisitos: 'Interesse por cinema e produção cultural. Disponibilidade em algumas noites de fim de semana.',
        area: 'Artes', turnos: ['Tarde', 'Noite'], modalidade: 'Presencial',
        cargaHoraria: 20, vagas: 2, remuneracao: 700,
        inicioInscricoes: dia(5), fimInscricoes: dia(25), responsavelId: 'p8', criadaEm: dia(-1)
      }),
      op(13, {
        titulo: 'Vaga voluntária | Escritório modelo — reformas em moradias populares',
        descricao: 'Levantamento e projeto de pequenas reformas em moradias de famílias de baixa renda, com visitas às comunidades e acompanhamento de professores de Arquitetura e Engenharia Civil.',
        requisitos: 'Estudantes de Arquitetura ou Engenharia Civil a partir do 3º semestre.',
        area: 'Engenharia e arquitetura', turnos: ['Tarde'], modalidade: 'Híbrida',
        cargaHoraria: 5, vagas: 4, remuneracao: 0,
        inicioInscricoes: dia(-2), fimInscricoes: dia(16), responsavelId: 'p10', criadaEm: dia(-2)
      })
    ];

    var proximo = 1;
    /* passos: lista de [situação, dia relativo, mensagem] registrados depois do envio. */
    function cand(oportunidadeId, alunoId, enviadaEm, mensagem, passos, naoLida) {
      var historico = [{ situacao: C.ENVIADA, data: dia(enviadaEm), autor: 'aluno', nota: '' }];
      (passos || []).forEach(function (p) {
        historico.push({
          situacao: p[0],
          data: dia(p[1]),
          autor: p[0] === C.DESISTENCIA ? 'aluno' : 'responsavel',
          nota: p[2] || ''
        });
      });
      return {
        id: proximo++,
        oportunidadeId: oportunidadeId,
        alunoId: alunoId,
        mensagem: mensagem || '',
        criadaEm: dia(enviadaEm),
        situacao: historico[historico.length - 1].situacao,
        historico: historico,
        naoLida: Boolean(naoLida)
      };
    }
    var analise = 'Recebemos sua candidatura. Vamos analisar o histórico escolar e a disponibilidade de todos os inscritos.';
    var candidaturas = [
      /* Ana Souza (a1), a estudante do roteiro de demonstração. */
      cand(6, 'a1', -6, 'Já fui monitora de Algoritmos e gosto muito de ensinar. Tenho as tardes de terça e quinta livres.', [
        [C.EM_ANALISE, -4, analise],
        [C.ENTREVISTA, -1, 'Entrevista na próxima quinta-feira, às 14h, na sala 104 do prédio 43425 (Campus do Vale). Traga uma ideia de atividade de 15 minutos para uma turma do 6º ano.']
      ], true),
      cand(5, 'a1', -10, '', [
        [C.EM_ANALISE, -9, ''],
        [C.SELECIONADA, -7, 'Parabéns, você foi selecionada! O primeiro encontro é na segunda-feira, às 9h, no laboratório 101 do Instituto de Informática. Leve um documento com foto para assinar o termo de voluntariado.']
      ]),
      cand(3, 'a1', -4, 'Tenho interesse em educação museal e disponibilidade nas manhãs.', [
        [C.EM_ANALISE, -2, analise]
      ]),
      cand(11, 'a1', -2, ''),
      cand(8, 'a1', -20, '', [
        [C.NAO_SELECIONADA, -5, 'Agradecemos o interesse. As vagas foram preenchidas por estudantes dos cursos indicados nos requisitos. Fique de olho nas próximas chamadas do projeto!']
      ]),
      /* Demais candidaturas, para os painéis dos professores. */
      cand(6, 'a4', -5, 'Fiz Algoritmos e Programação no semestre passado e participo do grupo de robótica.', [[C.EM_ANALISE, -4, analise]]),
      cand(6, 'a8', -3, 'Sou da Matemática e já dei aulas particulares de lógica.'),
      cand(6, 'a5', -1, ''),
      cand(5, 'a2', -8, 'Trabalho com grupos de convivência de idosos no meu bairro.', [
        [C.SELECIONADA, -6, 'Bem-vindo à equipe! O primeiro encontro é na segunda-feira, às 9h, no laboratório 101 do Instituto de Informática.']
      ]),
      cand(5, 'a7', -3, ''),
      cand(11, 'a4', -7, 'Estou estudando WCAG por conta própria e uso leitor de tela para testes.', [[C.EM_ANALISE, -5, analise]]),
      cand(11, 'a6', -6, ''),
      cand(2, 'a8', -2, 'Sou da Matemática Licenciatura e tenho as noites livres.'),
      cand(2, 'a2', -1, ''),
      cand(7, 'a3', -1, 'Já atuei em campanhas de vacinação como voluntária.'),
      cand(10, 'a5', -4, 'Adoro literatura infantil.', [[C.DESISTENCIA, -2, 'Consegui uma bolsa em outro projeto no mesmo horário.']])
    ];
    return { proximoId: 14, proximaCandidaturaId: proximo, oportunidades: oportunidades, candidaturas: candidaturas };
  }

  function carregar() {
    var bruto = u.lerLocal(CHAVE);
    if (bruto) {
      try { return JSON.parse(bruto); } catch (e) { /* dados corrompidos: recria */ }
    }
    var dados = semente();
    gravar(dados);
    return dados;
  }

  function gravar(dados) { u.gravarLocal(CHAVE, JSON.stringify(dados)); }

  function copiar(obj) { return obj ? JSON.parse(JSON.stringify(obj)) : null; }

  /* ---------- Usuários ---------- */
  function listarUsuarios() { return copiar(USUARIOS); }

  function obterUsuario(id) {
    return copiar(USUARIOS.find(function (x) { return x.id === id; }) || null);
  }

  /* ---------- Oportunidades ---------- */
  function buscarPublicadas(filtro) {
    var hoje = u.hojeISO();
    var lista = carregar().oportunidades.filter(function (op) {
      return op.publicada && d.corresponde(op, filtro, hoje);
    });
    return d.ordenar(lista, filtro.ordem, hoje);
  }

  function obterPublicada(id) {
    var op = carregar().oportunidades.find(function (x) { return x.id === Number(id); });
    return op && op.publicada ? copiar(op) : null;
  }

  function contarPorSituacao() {
    var hoje = u.hojeISO();
    var total = { aberta: 0, 'em-breve': 0, encerrada: 0 };
    carregar().oportunidades.forEach(function (op) {
      if (op.publicada) { total[d.statusDe(op, hoje)] += 1; }
    });
    return total;
  }

  function listarPorResponsavel(responsavelId) {
    return copiar(carregar().oportunidades
      .filter(function (op) { return op.responsavelId === responsavelId; })
      .sort(function (a, b) { return b.criadaEm.localeCompare(a.criadaEm) || b.id - a.id; }));
  }

  /*
   * Cria (sem id) ou atualiza (com id) uma oportunidade.
   * Revalida aqui, como o servidor faria: a tela nunca é a única barreira.
   */
  function salvar(campos, responsavelId) {
    var dados = carregar();
    var existente = campos.id ? dados.oportunidades.find(function (x) { return x.id === Number(campos.id); }) : null;
    if (campos.id && !existente) { return { ok: false, erro: 'Oportunidade não encontrada.' }; }
    if (existente && existente.responsavelId !== responsavelId) {
      return { ok: false, erro: 'Apenas o responsável pode editar esta oportunidade.' };
    }
    var erros = d.validar(campos, { fimOriginal: existente ? existente.fimInscricoes : null });
    if (Object.keys(erros).length) { return { ok: false, erros: erros }; }

    var limpos = {
      titulo: campos.titulo.trim(),
      descricao: campos.descricao.trim(),
      requisitos: campos.requisitos.trim(),
      area: campos.area,
      turnos: d.TURNOS.filter(function (t) { return campos.turnos.indexOf(t) !== -1; }),
      modalidade: campos.modalidade,
      cargaHoraria: Number(campos.cargaHoraria),
      vagas: Number(campos.vagas),
      remuneracao: campos.tipoRemuneracao === 'bolsa' ? Number(campos.remuneracao) : 0,
      inicioInscricoes: campos.inicioInscricoes,
      fimInscricoes: campos.fimInscricoes
    };

    if (existente) {
      Object.assign(existente, limpos);
      gravar(dados);
      return { ok: true, id: existente.id, criada: false };
    }
    var nova = Object.assign({
      id: dados.proximoId,
      responsavelId: responsavelId,
      publicada: true,
      encerradaManualmente: false,
      dataEncerramento: null,
      criadaEm: u.hojeISO()
    }, limpos);
    dados.proximoId += 1;
    dados.oportunidades.push(nova);
    gravar(dados);
    return { ok: true, id: nova.id, criada: true };
  }

  function alterarDoResponsavel(id, responsavelId, alteracao) {
    var dados = carregar();
    var op = dados.oportunidades.find(function (x) { return x.id === Number(id); });
    if (!op) { return { ok: false, erro: 'Oportunidade não encontrada.' }; }
    if (op.responsavelId !== responsavelId) { return { ok: false, erro: 'Apenas o responsável pode alterar esta oportunidade.' }; }
    var resultado = alteracao(op);
    if (resultado.ok) { gravar(dados); }
    return resultado;
  }

  /* RF-P3: encerrar inscrições antecipadamente. */
  function encerrar(id, responsavelId) {
    return alterarDoResponsavel(id, responsavelId, function (op) {
      if (d.statusDe(op) === d.STATUS.ENCERRADA) { return { ok: false, erro: 'As inscrições já estão encerradas.' }; }
      op.encerradaManualmente = true;
      op.dataEncerramento = u.hojeISO();
      return { ok: true };
    });
  }

  /* RF-P3: reativar uma oportunidade encerrada, exigindo um novo término. */
  function reativar(id, responsavelId, novoFim) {
    return alterarDoResponsavel(id, responsavelId, function (op) {
      var hoje = u.hojeISO();
      if (d.statusDe(op) !== d.STATUS.ENCERRADA) { return { ok: false, erro: 'Só é possível reativar oportunidades encerradas.' }; }
      if (!u.dataValida(novoFim)) { return { ok: false, erro: 'Informe a nova data de término.' }; }
      if (novoFim < hoje) { return { ok: false, erro: 'A nova data de término não pode estar no passado.' }; }
      op.encerradaManualmente = false;
      op.dataEncerramento = null;
      if (op.inicioInscricoes > novoFim) { op.inicioInscricoes = hoje; }
      op.fimInscricoes = novoFim;
      return { ok: true };
    });
  }

  /* ---------- Candidaturas e acompanhamento (funcionalidade de referência da aula) ---------- */
  function candidaturaDoAluno(dados, oportunidadeId, alunoId) {
    return dados.candidaturas.find(function (c) {
      return c.oportunidadeId === Number(oportunidadeId) && c.alunoId === alunoId;
    }) || null;
  }

  function obterCandidaturaDoAluno(oportunidadeId, alunoId) {
    return copiar(candidaturaDoAluno(carregar(), oportunidadeId, alunoId));
  }

  function jaCandidatou(oportunidadeId, alunoId) {
    return Boolean(candidaturaDoAluno(carregar(), oportunidadeId, alunoId));
  }

  function contarCandidaturas(oportunidadeId) {
    return carregar().candidaturas.filter(function (c) { return c.oportunidadeId === Number(oportunidadeId); }).length;
  }

  function contarSelecionadas(dados, oportunidadeId) {
    return dados.candidaturas.filter(function (c) {
      return c.oportunidadeId === Number(oportunidadeId) && c.situacao === C.SELECIONADA;
    }).length;
  }

  /* Resumo do painel do professor: total, aguardando primeira resposta e selecionados. */
  function resumoCandidaturas(oportunidadeId) {
    var lista = carregar().candidaturas.filter(function (c) { return c.oportunidadeId === Number(oportunidadeId); });
    return {
      total: lista.length,
      pendentes: lista.filter(function (c) { return c.situacao === C.ENVIADA; }).length,
      selecionadas: lista.filter(function (c) { return c.situacao === C.SELECIONADA; }).length
    };
  }

  function candidatar(oportunidadeId, alunoId, mensagem) {
    var dados = carregar();
    var op = dados.oportunidades.find(function (x) { return x.id === Number(oportunidadeId); });
    if (!op || !op.publicada) { return { ok: false, erro: 'Oportunidade não encontrada.' }; }
    /* Situação-limite: o prazo pode ter acabado enquanto o aluno lia a página. */
    if (!d.aceitaCandidaturas(op)) {
      return { ok: false, erro: 'O prazo de inscrição desta oportunidade terminou. Sua candidatura não foi enviada.' };
    }
    if (candidaturaDoAluno(dados, oportunidadeId, alunoId)) { return { ok: false, erro: 'Você já se candidatou a esta oportunidade.' }; }
    var hoje = u.hojeISO();
    var nova = {
      id: dados.proximaCandidaturaId,
      oportunidadeId: op.id,
      alunoId: alunoId,
      mensagem: String(mensagem || '').trim(),
      criadaEm: hoje,
      situacao: C.ENVIADA,
      historico: [{ situacao: C.ENVIADA, data: hoje, autor: 'aluno', nota: '' }],
      naoLida: false
    };
    dados.proximaCandidaturaId += 1;
    dados.candidaturas.push(nova);
    gravar(dados);
    return { ok: true, id: nova.id };
  }

  /* Candidaturas do aluno, já com a oportunidade e o responsável, atualizadas recentemente primeiro. */
  function listarCandidaturasDoAluno(alunoId) {
    var dados = carregar();
    return copiar(dados.candidaturas
      .filter(function (c) { return c.alunoId === alunoId; })
      .map(function (c) {
        var op = dados.oportunidades.find(function (x) { return x.id === c.oportunidadeId; }) || null;
        return Object.assign({}, c, {
          oportunidade: op,
          responsavel: op ? obterUsuario(op.responsavelId) : null,
          atualizadaEm: c.historico[c.historico.length - 1].data
        });
      })
      .sort(function (a, b) { return b.atualizadaEm.localeCompare(a.atualizadaEm) || b.id - a.id; }));
  }

  function contarNaoLidas(alunoId) {
    return carregar().candidaturas.filter(function (c) { return c.alunoId === alunoId && c.naoLida; }).length;
  }

  function marcarComoLidas(alunoId) {
    var dados = carregar();
    var mudou = false;
    dados.candidaturas.forEach(function (c) {
      if (c.alunoId === alunoId && c.naoLida) { c.naoLida = false; mudou = true; }
    });
    if (mudou) { gravar(dados); }
  }

  /* O aluno desiste de uma candidatura que ainda não foi finalizada. */
  function desistir(candidaturaId, alunoId, motivo) {
    var dados = carregar();
    var c = dados.candidaturas.find(function (x) { return x.id === Number(candidaturaId); });
    if (!c || c.alunoId !== alunoId) { return { ok: false, erro: 'Candidatura não encontrada.' }; }
    if (d.candidaturaFinalizada(c.situacao)) { return { ok: false, erro: 'Esta candidatura já foi finalizada.' }; }
    c.situacao = C.DESISTENCIA;
    c.historico.push({ situacao: C.DESISTENCIA, data: u.hojeISO(), autor: 'aluno', nota: String(motivo || '').trim() });
    gravar(dados);
    return { ok: true };
  }

  /* Candidatos de uma oportunidade, visíveis só para o responsável por ela. */
  function listarCandidatos(oportunidadeId, responsavelId) {
    var dados = carregar();
    var op = dados.oportunidades.find(function (x) { return x.id === Number(oportunidadeId); });
    if (!op) { return { ok: false, erro: 'Oportunidade não encontrada.' }; }
    if (op.responsavelId !== responsavelId) { return { ok: false, erro: 'Apenas o responsável pode ver os candidatos.' }; }
    var lista = dados.candidaturas
      .filter(function (c) { return c.oportunidadeId === op.id; })
      .map(function (c) { return Object.assign({}, c, { aluno: obterUsuario(c.alunoId) }); })
      .sort(function (a, b) { return a.criadaEm.localeCompare(b.criadaEm) || a.id - b.id; });
    return { ok: true, oportunidade: copiar(op), candidaturas: copiar(lista) };
  }

  /*
   * O responsável muda a situação e deixa uma mensagem para o estudante.
   * A mensagem aparece em "Minhas candidaturas", sem depender do e-mail institucional.
   */
  function atualizarCandidatura(candidaturaId, responsavelId, novaSituacao, nota) {
    var dados = carregar();
    var c = dados.candidaturas.find(function (x) { return x.id === Number(candidaturaId); });
    if (!c) { return { ok: false, erro: 'Candidatura não encontrada.' }; }
    var op = dados.oportunidades.find(function (x) { return x.id === c.oportunidadeId; });
    if (!op || op.responsavelId !== responsavelId) {
      return { ok: false, erro: 'Apenas o responsável pode atualizar esta candidatura.' };
    }
    var erro = d.validarAtualizacao(c.situacao, novaSituacao, nota, contarSelecionadas(dados, op.id), op.vagas);
    if (erro) { return { ok: false, erro: erro }; }
    c.situacao = novaSituacao;
    c.historico.push({ situacao: novaSituacao, data: u.hojeISO(), autor: 'responsavel', nota: String(nota || '').trim() });
    c.naoLida = true;
    gravar(dados);
    return { ok: true };
  }

  function resetar() { gravar(semente()); }

  return {
    listarUsuarios: listarUsuarios,
    obterUsuario: obterUsuario,
    buscarPublicadas: buscarPublicadas,
    obterPublicada: obterPublicada,
    contarPorSituacao: contarPorSituacao,
    listarPorResponsavel: listarPorResponsavel,
    salvar: salvar,
    encerrar: encerrar,
    reativar: reativar,
    jaCandidatou: jaCandidatou,
    obterCandidaturaDoAluno: obterCandidaturaDoAluno,
    contarCandidaturas: contarCandidaturas,
    resumoCandidaturas: resumoCandidaturas,
    candidatar: candidatar,
    listarCandidaturasDoAluno: listarCandidaturasDoAluno,
    contarNaoLidas: contarNaoLidas,
    marcarComoLidas: marcarComoLidas,
    desistir: desistir,
    listarCandidatos: listarCandidatos,
    atualizarCandidatura: atualizarCandidatura,
    resetar: resetar
  };
})();
