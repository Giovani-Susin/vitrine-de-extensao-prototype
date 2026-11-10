/*
 * login.js — escolha de perfil de exemplo (autenticação simulada).
 */
(function () {
  'use strict';

  var u = App.util;
  var repo = App.repositorio;
  var sessao = App.sessao;

  var retorno = sessao.retornoSeguro(u.parametro('retorno'));

  function itemPerfil(usuario) {
    return '<li><button type="button" class="perfil" data-id="' + usuario.id + '">' +
      '<span class="avatar avatar-grande" aria-hidden="true">' + u.escaparHtml(u.iniciais(usuario.nome)) + '</span>' +
      '<span class="perfil-texto"><strong>' + u.escaparHtml(usuario.nome) + '</strong>' +
      '<small>' + u.escaparHtml(usuario.unidade) + '</small></span>' +
      '<span class="perfil-seta" aria-hidden="true">&rarr;</span></button></li>';
  }

  function destinoPadrao(usuario) {
    return usuario.perfil === 'professor' ? 'painel.html' : 'index.html';
  }

  var usuarios = repo.listarUsuarios();
  u.$('#lista-alunos').innerHTML = usuarios.filter(function (x) { return x.perfil === 'aluno'; }).map(itemPerfil).join('');
  u.$('#lista-professores').innerHTML = usuarios.filter(function (x) { return x.perfil === 'professor'; }).map(itemPerfil).join('');

  if (retorno) {
    var aviso = u.$('#aviso-retorno');
    aviso.textContent = /^(publicar|painel)/.test(retorno)
      ? 'Entre como professor(a) para publicar e gerenciar oportunidades.'
      : 'Entre para continuar de onde parou.';
    aviso.hidden = false;
  }

  u.$('#conteudo').addEventListener('click', function (evento) {
    var botao = evento.target.closest('.perfil');
    if (!botao) { return; }
    var usuario = repo.obterUsuario(botao.getAttribute('data-id'));
    sessao.entrar(usuario.id);
    u.definirFlash('Olá, ' + usuario.nome + '!', 'sucesso');
    window.location.href = retorno || destinoPadrao(usuario);
  });
})();
