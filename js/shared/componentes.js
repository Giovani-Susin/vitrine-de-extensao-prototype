/*
 * componentes.js — trechos de interface usados em mais de uma página
 * (card de oportunidade, selo de situação, etiqueta de área).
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

  /*
   * Card resumido de oportunidade (RF-B1).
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
    var meta = [
      op.turno || 'Turno',
      op.modalidade || 'Modalidade',
      (op.cargaHoraria ? op.cargaHoraria : '–') + ' h',
      d.textoRemuneracao(op)
    ];

    return '' +
      '<article class="card-oportunidade estado-' + status + '">' +
      '<div class="card-topo">' + tagArea(op.area) + seloStatus(status) + '</div>' +
      '<h3 class="card-titulo">' + tituloHtml + '</h3>' +
      '<p class="card-responsavel">' + u.escaparHtml(responsavel ? responsavel.nome + ' · ' + responsavel.unidade : '') + '</p>' +
      '<p class="card-descricao">' + descricao + '</p>' +
      '<ul class="card-meta">' + meta.map(function (m, i) {
        return '<li class="meta-' + ['turno', 'modalidade', 'carga', 'remuneracao'][i] + '">' + u.escaparHtml(m) + '</li>';
      }).join('') + '</ul>' +
      '<p class="card-prazo' + (prazo.urgente ? ' prazo-urgente' : '') + '">' + u.escaparHtml(prazo.texto) + '</p>' +
      '</article>';
  }

  return {
    classeArea: classeArea,
    tagArea: tagArea,
    seloStatus: seloStatus,
    cardOportunidade: cardOportunidade
  };
})();
