/*
 * dominio.js — regras de negócio da Oportunidade e do FiltroOportunidade.
 * Corresponde ao pacote "dominio" do diagrama de pacotes. Não acessa o DOM nem o armazenamento.
 */
window.App = window.App || {};

App.dominio = (function () {
  'use strict';

  var u = App.util;

  /* Áreas temáticas da extensão universitária. */
  var AREAS = [
    'Informática',
    'Humanas e sociais',
    'Artes',
    'Biológicas, naturais e agrárias',
    'Economia, gestão e negócios',
    'Engenharia e arquitetura',
    'Matemática e física',
    'Comunicação e informação',
    'Educação',
    'Saúde'
  ];
  /* Como no mural de bolsas, a vaga pode combinar turnos (ex.: manhã/tarde). */
  var TURNOS = ['Manhã', 'Tarde', 'Noite'];
  var MODALIDADES = ['Presencial', 'Remota', 'Híbrida'];

  var STATUS = { EM_BREVE: 'em-breve', ABERTA: 'aberta', ENCERRADA: 'encerrada' };
  var ROTULO_STATUS = { 'em-breve': 'Em breve', aberta: 'Inscrições abertas', encerrada: 'Encerrada' };

  var SITUACOES = [
    { valor: 'abertas', rotulo: 'Inscrições abertas' },
    { valor: 'em-breve', rotulo: 'Abrem em breve' },
    { valor: 'encerradas', rotulo: 'Encerradas' },
    { valor: 'todas', rotulo: 'Todas' }
  ];
  var REMUNERACOES = [
    { valor: 'todas', rotulo: 'Qualquer' },
    { valor: 'bolsa', rotulo: 'Com bolsa' },
    { valor: 'voluntaria', rotulo: 'Voluntária' }
  ];
  var ORDENACOES = [
    { valor: 'prazo', rotulo: 'Prazo mais próximo' },
    { valor: 'recentes', rotulo: 'Publicadas recentemente' },
    { valor: 'carga', rotulo: 'Maior carga horária' },
    { valor: 'titulo', rotulo: 'Título (A–Z)' }
  ];

  /* cargaHoraria = horas semanais, como no mural de bolsas (bolsas de extensão costumam ser de 20 h). */
  var LIMITES = { titulo: 120, descricaoMin: 30, descricaoMax: 2000, requisitosMax: 1000, cargaMax: 40, vagasMax: 100, notaMax: 600, bolsaFiltroMax: 100000, porPagina: 20 };

  /* ---------- Acompanhamento da candidatura ---------- */
  var CANDIDATURA = {
    ENVIADA: 'enviada',
    EM_ANALISE: 'em-analise',
    ENTREVISTA: 'entrevista',
    SELECIONADA: 'selecionada',
    NAO_SELECIONADA: 'nao-selecionada',
    DESISTENCIA: 'desistencia'
  };
  var ROTULO_CANDIDATURA = {
    enviada: 'Enviada',
    'em-analise': 'Em análise',
    entrevista: 'Entrevista agendada',
    selecionada: 'Selecionada',
    'nao-selecionada': 'Não selecionada',
    desistencia: 'Desistência'
  };
  /* Etapas exibidas no indicador de progresso do aluno. */
  var ETAPAS_CANDIDATURA = [
    { chave: 'enviada', rotulo: 'Enviada' },
    { chave: 'em-analise', rotulo: 'Em análise' },
    { chave: 'entrevista', rotulo: 'Entrevista' },
    { chave: 'resultado', rotulo: 'Resultado' }
  ];
  /* Transições que o responsável pode fazer. Situações finais não mudam mais. */
  var TRANSICOES = {
    enviada: ['em-analise', 'entrevista', 'selecionada', 'nao-selecionada'],
    'em-analise': ['entrevista', 'selecionada', 'nao-selecionada'],
    entrevista: ['selecionada', 'nao-selecionada'],
    selecionada: [],
    'nao-selecionada': [],
    desistencia: []
  };

  function candidaturaFinalizada(situacao) {
    return TRANSICOES[situacao] !== undefined && TRANSICOES[situacao].length === 0;
  }

  function podeTransitar(de, para) {
    return (TRANSICOES[de] || []).indexOf(para) !== -1;
  }

  /* Índice da etapa atual no indicador de progresso (0 a 3). */
  function etapaDe(candidatura) {
    var s = candidatura.situacao;
    if (s === CANDIDATURA.ENVIADA) { return 0; }
    if (s === CANDIDATURA.EM_ANALISE) { return 1; }
    if (s === CANDIDATURA.ENTREVISTA) { return 2; }
    return 3;
  }

  /* Valida a atualização feita pelo responsável. Retorna mensagem de erro ou ''. */
  function validarAtualizacao(atual, nova, nota, ocupadas, vagas) {
    if (!podeTransitar(atual, nova)) { return 'Esta mudança de situação não é permitida.'; }
    var texto = String(nota || '').trim();
    if (texto.length > LIMITES.notaMax) { return 'A mensagem deve ter no máximo ' + LIMITES.notaMax + ' caracteres.'; }
    if ((nova === CANDIDATURA.ENTREVISTA || nova === CANDIDATURA.SELECIONADA) && !texto) {
      return nova === CANDIDATURA.ENTREVISTA
        ? 'Informe data, horário e local (ou link) da entrevista.'
        : 'Informe os próximos passos para o estudante (ex.: documentos e data de início).';
    }
    if (nova === CANDIDATURA.SELECIONADA && ocupadas >= vagas) {
      return 'Todas as ' + vagas + ' vagas já foram preenchidas.';
    }
    return '';
  }
  var DIAS_URGENTE = 3;

  /* ---------- Situação das inscrições (RF-P7): calculada pelas datas, o último dia conta como aberto ---------- */
  function statusDe(op, hoje) {
    hoje = hoje || u.hojeISO();
    if (op.encerradaManualmente) { return STATUS.ENCERRADA; }
    if (hoje < op.inicioInscricoes) { return STATUS.EM_BREVE; }
    if (hoje > op.fimInscricoes) { return STATUS.ENCERRADA; }
    return STATUS.ABERTA;
  }

  function aceitaCandidaturas(op, hoje) {
    return statusDe(op, hoje) === STATUS.ABERTA;
  }

  function dataEncerramento(op) {
    return op.encerradaManualmente ? op.dataEncerramento : op.fimInscricoes;
  }

  function textoPrazo(op, hoje) {
    hoje = hoje || u.hojeISO();
    var status = statusDe(op, hoje);
    if (status === STATUS.EM_BREVE) {
      return { texto: 'Inscrições abrem em ' + u.formatarData(op.inicioInscricoes), urgente: false };
    }
    if (status === STATUS.ENCERRADA) {
      return { texto: 'Inscrições encerradas em ' + u.formatarData(dataEncerramento(op)), urgente: false };
    }
    var dias = u.diasEntre(hoje, op.fimInscricoes);
    if (dias === 0) { return { texto: 'Último dia de inscrições', urgente: true }; }
    if (dias === 1) { return { texto: 'Inscrições encerram amanhã', urgente: true }; }
    if (dias <= DIAS_URGENTE) { return { texto: 'Inscrições encerram em ' + dias + ' dias', urgente: true }; }
    return { texto: 'Inscrições até ' + u.formatarData(op.fimInscricoes), urgente: false };
  }

  function textoRemuneracao(op) {
    return Number(op.remuneracao) > 0 ? u.formatarMoeda(op.remuneracao) + '/mês' : 'Voluntária';
  }

  /* "manhã/tarde", no formato do mural de bolsas. */
  function textoTurnos(op) {
    var lista = (op.turnos || []).slice().sort(function (a, b) { return TURNOS.indexOf(a) - TURNOS.indexOf(b); });
    return lista.length ? lista.join('/').toLowerCase() : '';
  }

  function textoCarga(op) {
    return op.cargaHoraria ? op.cargaHoraria + 'h semanais' : '';
  }

  /* ---------- Validação da publicação e da edição (RF-P1, RF-P3, RF-P4) ---------- */
  function vazio(valor) {
    return valor === undefined || valor === null || String(valor).trim() === '';
  }

  function inteiroEntre(valor, minimo, maximo) {
    var n = Number(valor);
    return Number.isInteger(n) && n >= minimo && n <= maximo;
  }

  /*
   * Retorna um objeto { campo: mensagem }. Vazio = dados válidos.
   * opcoes.fimOriginal: em edição, a regra "término no passado" só vale se a data mudou.
   */
  function validar(dados, opcoes) {
    opcoes = opcoes || {};
    var hoje = opcoes.hoje || u.hojeISO();
    var erros = {};

    if (vazio(dados.titulo)) {
      erros.titulo = 'Informe o título da oportunidade.';
    } else if (dados.titulo.trim().length > LIMITES.titulo) {
      erros.titulo = 'O título deve ter no máximo ' + LIMITES.titulo + ' caracteres.';
    }

    if (vazio(dados.descricao)) {
      erros.descricao = 'Informe a descrição da atividade.';
    } else if (dados.descricao.trim().length < LIMITES.descricaoMin) {
      erros.descricao = 'Descreva a atividade com pelo menos ' + LIMITES.descricaoMin + ' caracteres.';
    } else if (dados.descricao.trim().length > LIMITES.descricaoMax) {
      erros.descricao = 'A descrição deve ter no máximo ' + LIMITES.descricaoMax + ' caracteres.';
    }

    if (vazio(dados.requisitos)) {
      erros.requisitos = 'Informe os requisitos (ou escreva "Nenhum requisito específico").';
    } else if (dados.requisitos.trim().length > LIMITES.requisitosMax) {
      erros.requisitos = 'Os requisitos devem ter no máximo ' + LIMITES.requisitosMax + ' caracteres.';
    }

    if (AREAS.indexOf(dados.area) === -1) { erros.area = 'Selecione a área temática.'; }
    var turnos = Array.isArray(dados.turnos) ? dados.turnos : [];
    if (!turnos.length || turnos.some(function (t) { return TURNOS.indexOf(t) === -1; })) {
      erros.turnos = 'Selecione pelo menos um turno.';
    }
    if (MODALIDADES.indexOf(dados.modalidade) === -1) { erros.modalidade = 'Selecione a modalidade.'; }

    if (vazio(dados.cargaHoraria)) {
      erros.cargaHoraria = 'Informe a carga horária semanal.';
    } else if (!inteiroEntre(dados.cargaHoraria, 1, LIMITES.cargaMax)) {
      erros.cargaHoraria = 'Informe um número inteiro de horas semanais entre 1 e ' + LIMITES.cargaMax + '.';
    }

    if (vazio(dados.vagas)) {
      erros.vagas = 'Informe o número de vagas.';
    } else if (!inteiroEntre(dados.vagas, 1, LIMITES.vagasMax)) {
      erros.vagas = 'Informe um número inteiro de vagas entre 1 e ' + LIMITES.vagasMax + '.';
    }

    if (dados.tipoRemuneracao !== 'bolsa' && dados.tipoRemuneracao !== 'voluntaria') {
      erros.tipoRemuneracao = 'Indique se a atividade tem bolsa ou é voluntária.';
    } else if (dados.tipoRemuneracao === 'bolsa' && !(Number(dados.remuneracao) > 0)) {
      erros.remuneracao = 'Informe o valor mensal da bolsa.';
    }

    var inicioOk = !vazio(dados.inicioInscricoes) && u.dataValida(dados.inicioInscricoes);
    var fimOk = !vazio(dados.fimInscricoes) && u.dataValida(dados.fimInscricoes);
    if (!inicioOk) { erros.inicioInscricoes = 'Informe a data de início das inscrições.'; }
    if (!fimOk) { erros.fimInscricoes = 'Informe a data de término das inscrições.'; }

    if (inicioOk && fimOk) {
      if (dados.inicioInscricoes > dados.fimInscricoes) {
        /* Mensagem definida no cenário 1.3 da US1. */
        erros.fimInscricoes = 'A data de término das inscrições não pode ser anterior à data de início';
      } else if (dados.fimInscricoes < hoje && dados.fimInscricoes !== opcoes.fimOriginal) {
        erros.fimInscricoes = 'A data de término não pode estar no passado.';
      }
    }

    return erros;
  }

  /* ---------- Busca e filtro (RF-B1 a RF-B4) ---------- */
  function filtroPadrao() {
    return {
      termo: '',
      situacao: 'abertas',
      areas: [],
      turnos: [],
      modalidades: [],
      remuneracao: 'todas',
      bolsaMinima: 0,
      cargaMaxima: 0,
      ordem: 'prazo'
    };
  }

  /* Valor numérico de um filtro: 0 significa "sem limite". */
  function numeroDeFiltro(valor, maximo) {
    var n = Math.floor(Number(valor));
    return n >= 1 ? Math.min(n, maximo) : 0;
  }

  function correspondeSituacao(status, situacao) {
    if (situacao === 'todas') { return true; }
    if (situacao === 'abertas') { return status === STATUS.ABERTA; }
    if (situacao === 'em-breve') { return status === STATUS.EM_BREVE; }
    if (situacao === 'encerradas') { return status === STATUS.ENCERRADA; }
    return true;
  }

  function corresponde(op, filtro, hoje) {
    var termos = u.separarTermos(filtro.termo);
    if (termos.length) {
      var alvo = u.normalizar(op.titulo + ' ' + op.descricao);
      var todos = termos.every(function (t) { return alvo.indexOf(t) !== -1; });
      if (!todos) { return false; }
    }
    if (!correspondeSituacao(statusDe(op, hoje), filtro.situacao)) { return false; }
    if (filtro.areas.length && filtro.areas.indexOf(op.area) === -1) { return false; }
    if (filtro.turnos.length && !(op.turnos || []).some(function (t) { return filtro.turnos.indexOf(t) !== -1; })) { return false; }
    if (filtro.modalidades.length && filtro.modalidades.indexOf(op.modalidade) === -1) { return false; }
    if (filtro.remuneracao === 'bolsa' && !(op.remuneracao > 0)) { return false; }
    if (filtro.remuneracao === 'bolsa' && filtro.bolsaMinima && op.remuneracao < filtro.bolsaMinima) { return false; }
    if (filtro.remuneracao === 'voluntaria' && op.remuneracao > 0) { return false; }
    if (filtro.cargaMaxima && op.cargaHoraria > filtro.cargaMaxima) { return false; }
    return true;
  }

  function ordenar(lista, ordem, hoje) {
    var copia = lista.slice();
    var peso = { aberta: 0, 'em-breve': 1, encerrada: 2 };
    copia.sort(function (a, b) {
      if (ordem === 'titulo') { return a.titulo.localeCompare(b.titulo, 'pt-BR'); }
      if (ordem === 'recentes') { return b.criadaEm.localeCompare(a.criadaEm); }
      if (ordem === 'carga') { return b.cargaHoraria - a.cargaHoraria; }
      /* prazo: abertas primeiro, pelo término mais próximo; encerradas por último. */
      var sa = statusDe(a, hoje);
      var sb = statusDe(b, hoje);
      if (sa !== sb) { return peso[sa] - peso[sb]; }
      if (sa === STATUS.ENCERRADA) { return dataEncerramento(b).localeCompare(dataEncerramento(a)); }
      return a.fimInscricoes.localeCompare(b.fimInscricoes);
    });
    return copia;
  }

  return {
    AREAS: AREAS,
    TURNOS: TURNOS,
    MODALIDADES: MODALIDADES,
    STATUS: STATUS,
    ROTULO_STATUS: ROTULO_STATUS,
    SITUACOES: SITUACOES,
    REMUNERACOES: REMUNERACOES,
    ORDENACOES: ORDENACOES,
    LIMITES: LIMITES,
    CANDIDATURA: CANDIDATURA,
    ROTULO_CANDIDATURA: ROTULO_CANDIDATURA,
    ETAPAS_CANDIDATURA: ETAPAS_CANDIDATURA,
    candidaturaFinalizada: candidaturaFinalizada,
    podeTransitar: podeTransitar,
    etapaDe: etapaDe,
    validarAtualizacao: validarAtualizacao,
    textoTurnos: textoTurnos,
    textoCarga: textoCarga,
    statusDe: statusDe,
    aceitaCandidaturas: aceitaCandidaturas,
    dataEncerramento: dataEncerramento,
    textoPrazo: textoPrazo,
    textoRemuneracao: textoRemuneracao,
    validar: validar,
    filtroPadrao: filtroPadrao,
    numeroDeFiltro: numeroDeFiltro,
    corresponde: corresponde,
    ordenar: ordenar
  };
})();
