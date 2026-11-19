/*
 * sessao.js — autenticação simulada.
 * No sistema real o login seria feito pela conta institucional (SSO);
 * aqui apenas guardamos qual perfil de exemplo está usando o protótipo.
 */
window.App = window.App || {};

App.sessao = (function () {
  'use strict';

  var u = App.util;
  var CHAVE = 'vitrine.usuario';
  var PAGINAS_RETORNO = /^(index|oportunidade|publicar|painel|candidaturas|candidatos)\.html(\?[\w=&%.+-]*)?$/;

  function usuarioAtual() {
    var id = u.lerLocal(CHAVE);
    return id ? App.repositorio.obterUsuario(id) : null;
  }

  function entrar(id) { u.gravarLocal(CHAVE, id); }

  function sair() { u.gravarLocal(CHAVE, null); }

  function paginaAtual() {
    var nome = window.location.pathname.split('/').pop() || 'index.html';
    return nome + window.location.search;
  }

  /* Aceita só páginas do próprio protótipo, para evitar redirecionamento aberto. */
  function retornoSeguro(valor) {
    return valor && PAGINAS_RETORNO.test(valor) ? valor : null;
  }

  /* Garante o perfil exigido; senão envia ao login e volta para cá depois. */
  function exigirPerfil(perfil) {
    var usuario = usuarioAtual();
    if (usuario && usuario.perfil === perfil) { return usuario; }
    if (usuario) {
      u.definirFlash(perfil === 'aluno'
        ? 'Esta área é exclusiva para estudantes.'
        : 'Esta área é exclusiva para professores e pesquisadores.', 'erro');
      window.location.replace('index.html');
      return null;
    }
    window.location.replace('login.html?retorno=' + encodeURIComponent(paginaAtual()));
    return null;
  }

  return {
    usuarioAtual: usuarioAtual,
    entrar: entrar,
    sair: sair,
    paginaAtual: paginaAtual,
    retornoSeguro: retornoSeguro,
    exigirPerfil: exigirPerfil
  };
})();
