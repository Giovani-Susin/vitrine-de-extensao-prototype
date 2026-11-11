/*
 * componentes.js — trechos de interface usados em mais de uma página
 * (card de oportunidade, selos, etiqueta de área e histórico da candidatura).
 */
window.App = window.App || {};

App.componentes = (function () {
  'use strict';

  var u = App.util;
  var d = App.dominio;

  function classeArea(area) {
    var indice = d.AREAS.indexOf(area);
    return 'area-' + (indice === -1 ? 'nenhuma' : indice);
  }

  function tagArea(area) {
    return '<span class="tag-area ' + classeArea(area) + '">' + u.escaparHtml(area || 'Área temática') + '</span>';
  }

  function seloStatus(status) {
    return '<span class="selo selo-' + status + '">' + d.ROTULO_STATUS[status] + '</span>';
  }

  function seloCandidatura(situacao) {
    return '<span class="selo selo-cand-' + situacao + '">' + d.ROTULO_CANDIDATURA[situacao] + '</span>';
  }

  /*
   * Card resumido de oportunidade (RF-B1), no formato do mural de bolsas:
   * título, responsável, descrição e, no rodapé, horas semanais, turnos e valor da bolsa.
   * opcoes.termos: termos a destacar; opcoes.semLink: para a pré-visualização.
   */
  function cardOportunidade(op, opcoes) {
    opcoes = opcoes || {};
    var termos = opcoes.termos || [];
    var status = d.statusDe(op);
    var prazo = d.textoPrazo(op);
    var responsavel = App.repositorio.obterUsuario(op.responsavelId);
    var titulo = op.titulo ? u.destacar(op.titulo, termos) : '<span class="texto-placeholder">Título da oportunidade</span>';
    var descricao = op.descricao ? u.destacar(op.descricao, termos) : '<span class="texto-placeholder">A descrição aparece aqui.</span>';
    var tituloHtml = opcoes.semLink
      ? titulo
      : '<a class="card-link" href="oportunidade.html?id=' + op.id + '">' + titulo + '</a>';
    var bolsa = Number(op.remuneracao) > 0;

    return '' +
      '<article class="card-oportunidade estado-' + status + '">' +
      '<div class="card-topo">' + tagArea(op.area) + seloStatus(status) + '</div>' +
      '<h3 class="card-titulo">' + tituloHtml + '</h3>' +
      '<p class="card-responsavel">' + u.escaparHtml(responsavel ? responsavel.nome + ' · ' + responsavel.unidade : '') + '</p>' +
      '<p class="card-descricao">' + descricao + '</p>' +
      '<div class="card-rodape">' +
      '<p class="card-carga"><strong>' + (op.cargaHoraria ? op.cargaHoraria + 'h' : '–') + '</strong>' +
      '<span>' + u.escaparHtml(d.textoTurnos(op) || 'turnos') + ' · ' + u.escaparHtml((op.modalidade || 'modalidade').toLowerCase()) + '</span></p>' +
      '<p class="card-valor' + (bolsa ? ' tem-bolsa' : '') + '">' +
      (bolsa ? '<small>Bolsa mensal</small>' + u.escaparHtml(u.formatarMoeda(op.remuneracao)) : 'Voluntária') + '</p>' +
      '</div>' +
      '<p class="card-prazo' + (prazo.urgente ? ' prazo-urgente' : '') + '">' + u.escaparHtml(prazo.texto) + '</p>' +
      '</article>';
  }

  /* Linha do tempo da candidatura, com as mensagens do responsável. */
  function historicoCandidatura(candidatura, opcoes) {
    opcoes = opcoes || {};
    var itens = candidatura.historico.slice().reverse();
    return '<ol class="historico">' + itens.map(function (h, i) {
      var autor = h.autor === 'aluno'
        ? (opcoes.visaoResponsavel ? 'Estudante' : 'Você')
        : (opcoes.visaoResponsavel ? 'Você' : 'Responsável');
      return '<li class="historico-item historico-' + h.situacao + (i === 0 ? ' historico-atual' : '') + '">' +
        '<div class="historico-cabecalho"><strong>' + d.ROTULO_CANDIDATURA[h.situacao] + '</strong>' +
        '<span>' + u.formatarData(h.data) + ' · ' + autor + '</span></div>' +
        (h.nota ? '<p class="historico-nota">' + u.escaparHtml(h.nota) + '</p>' : '') +
        '</li>';
    }).join('') + '</ol>';
  }

  return {
    classeArea: classeArea,
    tagArea: tagArea,
    seloStatus: seloStatus,
    seloCandidatura: seloCandidatura,
    cardOportunidade: cardOportunidade,
    historicoCandidatura: historicoCandidatura
  };
})();
