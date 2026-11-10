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
  var CHAVE = 'vitrine.dados.v1';

  var USUARIOS = [
    { id: 'a1', nome: 'Ana Souza', perfil: 'aluno', unidade: 'Ciência da Computação · 6º semestre' },
    { id: 'p1', nome: 'Profa. Marina Costa', perfil: 'professor', unidade: 'Instituto de Informática' },
    { id: 'p2', nome: 'Prof. Ricardo Lima', perfil: 'professor', unidade: 'Faculdade de Educação' },
    { id: 'p3', nome: 'Profa. Helena Duarte', perfil: 'professor', unidade: 'Escola de Enfermagem' }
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
        titulo: 'Oficinas de programação para escolas públicas',
        descricao: 'Planejar e conduzir oficinas semanais de lógica de programação com Scratch e Python para turmas do ensino fundamental de escolas públicas de Porto Alegre. A equipe prepara o material, acompanha os alunos e registra a evolução das turmas.',
        requisitos: 'Ter cursado Algoritmos e Programação. Disponibilidade nas tardes de terça ou quinta. Gostar de ensinar.',
        area: 'Tecnologia e Produção', turno: 'Tarde', modalidade: 'Presencial',
        cargaHoraria: 60, vagas: 4, remuneracao: 700,
        inicioInscricoes: dia(-6), fimInscricoes: dia(10), responsavelId: 'p1', criadaEm: dia(-6)
      }),
      op(2, {
        titulo: 'Inclusão digital para pessoas idosas',
        descricao: 'Encontros no campus para ensinar pessoas idosas a usar celular, aplicativos de banco, mensagens e serviços públicos digitais com segurança, com foco em prevenção de golpes.',
        requisitos: 'Paciência e boa comunicação. Não é necessário conhecimento técnico avançado.',
        area: 'Tecnologia e Produção', turno: 'Manhã', modalidade: 'Presencial',
        cargaHoraria: 40, vagas: 8, remuneracao: 0,
        inicioInscricoes: dia(-4), fimInscricoes: dia(2), responsavelId: 'p1', criadaEm: dia(-4)
      }),
      op(3, {
        titulo: 'Cursinho popular: monitoria de matemática',
        descricao: 'Monitoria de matemática para estudantes de cursinho popular pré-vestibular. Inclui plantões de dúvidas, correção de listas e aulas de revisão antes das provas.',
        requisitos: 'Estar matriculado em qualquer curso de graduação. Domínio de matemática do ensino médio.',
        area: 'Educação', turno: 'Noite', modalidade: 'Presencial',
        cargaHoraria: 80, vagas: 5, remuneracao: 500,
        inicioInscricoes: dia(-2), fimInscricoes: dia(15), responsavelId: 'p2', criadaEm: dia(-2)
      }),
      op(4, {
        titulo: 'Rádio comunitária: produção de podcasts',
        descricao: 'Produção de podcasts com moradores de bairros da periferia, contando histórias locais. Os participantes aprendem roteiro, gravação e edição e apresentam os episódios na rádio comunitária parceira.',
        requisitos: 'Interesse em comunicação e áudio. Desejável notebook próprio para edição.',
        area: 'Comunicação', turno: 'Tarde', modalidade: 'Híbrida',
        cargaHoraria: 45, vagas: 6, remuneracao: 0,
        inicioInscricoes: dia(-10), fimInscricoes: dia(20), responsavelId: 'p2', criadaEm: dia(-10)
      }),
      op(5, {
        titulo: 'Educação em saúde nas unidades básicas',
        descricao: 'Ações de educação em saúde em unidades básicas da região: rodas de conversa sobre vacinação, alimentação e saúde mental, além de apoio a campanhas da rede pública.',
        requisitos: 'Estudantes da área da saúde a partir do 3º semestre.',
        area: 'Saúde', turno: 'Manhã', modalidade: 'Presencial',
        cargaHoraria: 90, vagas: 3, remuneracao: 700,
        inicioInscricoes: dia(-1), fimInscricoes: dia(7), responsavelId: 'p3', criadaEm: dia(-1)
      }),
      op(6, {
        titulo: 'Horta comunitária e compostagem no campus',
        descricao: 'Manutenção da horta comunitária do campus e oficinas de compostagem abertas à comunidade, com distribuição dos alimentos para restaurantes populares parceiros.',
        requisitos: 'Disponibilidade para atividades ao ar livre nas manhãs de sábado.',
        area: 'Meio Ambiente', turno: 'Manhã', modalidade: 'Presencial',
        cargaHoraria: 30, vagas: 10, remuneracao: 0,
        inicioInscricoes: dia(-25), fimInscricoes: dia(-3), responsavelId: 'p3', criadaEm: dia(-25)
      }),
      op(7, {
        titulo: 'Assessoria jurídica popular',
        descricao: 'Atendimento e orientação jurídica gratuita a comunidades em situação de vulnerabilidade, sob supervisão de professores e advogados voluntários.',
        requisitos: 'Estudantes de Direito a partir do 5º semestre.',
        area: 'Direitos Humanos e Justiça', turno: 'Noite', modalidade: 'Híbrida',
        cargaHoraria: 120, vagas: 4, remuneracao: 0,
        inicioInscricoes: dia(-40), fimInscricoes: dia(-12), responsavelId: 'p2', criadaEm: dia(-40)
      }),
      op(8, {
        titulo: 'Mostra de cinema nos bairros',
        descricao: 'Organização de sessões de cinema gratuitas em centros comunitários, com curadoria de filmes nacionais e debates após as exibições.',
        requisitos: 'Interesse por cinema e produção cultural. Disponibilidade em algumas noites de fim de semana.',
        area: 'Cultura', turno: 'Noite', modalidade: 'Presencial',
        cargaHoraria: 50, vagas: 6, remuneracao: 400,
        inicioInscricoes: dia(5), fimInscricoes: dia(25), responsavelId: 'p1', criadaEm: dia(-1)
      }),
      op(9, {
        titulo: 'Apoio a cooperativas de reciclagem',
        descricao: 'Apoio à gestão de cooperativas de catadores: organização de planilhas de produção, cálculo de rateio e formação em economia solidária.',
        requisitos: 'Noções de planilhas eletrônicas. Cursos de Administração, Economia ou Engenharias são bem-vindos.',
        area: 'Trabalho', turno: 'Tarde', modalidade: 'Presencial',
        cargaHoraria: 70, vagas: 3, remuneracao: 700,
        inicioInscricoes: dia(-3), fimInscricoes: dia(30), responsavelId: 'p3', criadaEm: dia(-3)
      }),
      op(10, {
        titulo: 'Tutoria remota de leitura para crianças',
        descricao: 'Encontros on-line semanais de leitura com crianças de 7 a 10 anos de escolas parceiras, para estimular o hábito de leitura e a interpretação de textos.',
        requisitos: 'Computador com câmera e microfone. Disponibilidade de 2 horas semanais.',
        area: 'Educação', turno: 'Flexível', modalidade: 'Remota',
        cargaHoraria: 40, vagas: 12, remuneracao: 0,
        inicioInscricoes: dia(-5), fimInscricoes: dia(12), responsavelId: 'p2', criadaEm: dia(-5)
      }),
      op(11, {
        titulo: 'Laboratório de acessibilidade web para ONGs',
        descricao: 'Avaliação e correção da acessibilidade de sites de ONGs parceiras, seguindo as diretrizes WCAG, com testes usando leitores de tela.',
        requisitos: 'Conhecimento básico de HTML e CSS.',
        area: 'Tecnologia e Produção', turno: 'Flexível', modalidade: 'Remota',
        cargaHoraria: 60, vagas: 2, remuneracao: 700,
        inicioInscricoes: dia(-14), fimInscricoes: dia(0), responsavelId: 'p1', criadaEm: dia(-14)
      })
    ];
    var candidaturas = [
      { oportunidadeId: 1, alunoId: 'x1', mensagem: '', criadaEm: dia(-5) },
      { oportunidadeId: 1, alunoId: 'x2', mensagem: '', criadaEm: dia(-3) },
      { oportunidadeId: 2, alunoId: 'x3', mensagem: '', criadaEm: dia(-2) },
      { oportunidadeId: 6, alunoId: 'x1', mensagem: '', criadaEm: dia(-10) },
      { oportunidadeId: 11, alunoId: 'x4', mensagem: '', criadaEm: dia(-7) },
      { oportunidadeId: 11, alunoId: 'x5', mensagem: '', criadaEm: dia(-6) },
      { oportunidadeId: 11, alunoId: 'x6', mensagem: '', criadaEm: dia(-1) }
    ];
    return { proximoId: 12, oportunidades: oportunidades, candidaturas: candidaturas };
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
      turno: campos.turno,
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

  /* ---------- Candidaturas (funcionalidade de referência da aula) ---------- */
  function jaCandidatou(oportunidadeId, alunoId) {
    return carregar().candidaturas.some(function (c) {
      return c.oportunidadeId === Number(oportunidadeId) && c.alunoId === alunoId;
    });
  }

  function contarCandidaturas(oportunidadeId) {
    return carregar().candidaturas.filter(function (c) { return c.oportunidadeId === Number(oportunidadeId); }).length;
  }

  function candidatar(oportunidadeId, alunoId, mensagem) {
    var dados = carregar();
    var op = dados.oportunidades.find(function (x) { return x.id === Number(oportunidadeId); });
    if (!op || !op.publicada) { return { ok: false, erro: 'Oportunidade não encontrada.' }; }
    /* Situação-limite: o prazo pode ter acabado enquanto o aluno lia a página. */
    if (!d.aceitaCandidaturas(op)) {
      return { ok: false, erro: 'O prazo de inscrição desta oportunidade terminou. Sua candidatura não foi enviada.' };
    }
    if (jaCandidatou(oportunidadeId, alunoId)) { return { ok: false, erro: 'Você já se candidatou a esta oportunidade.' }; }
    dados.candidaturas.push({
      oportunidadeId: op.id,
      alunoId: alunoId,
      mensagem: String(mensagem || '').trim(),
      criadaEm: u.hojeISO()
    });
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
    contarCandidaturas: contarCandidaturas,
    candidatar: candidatar,
    resetar: resetar
  };
})();
