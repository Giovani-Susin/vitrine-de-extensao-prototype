/*
 * layout.js — monta o cabeçalho e o rodapé comuns a todas as páginas.
 * O rodapé inclui as ferramentas de demonstração (data simulada e restaurar dados).
 */
window.App = window.App || {};

App.layout = (function () {
  'use strict';

  var u = App.util;

  /* Emblema original: brasão com a fachada clássica de um prédio universitário. */
  var ICONE_LOGO =
    '<svg class="logo-icone" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    '<path class="logo-brasao" d="M20 1.5 36.5 6.5V19c0 9.6-6.8 16.3-16.5 19.5C10.3 35.3 3.5 28.6 3.5 19V6.5Z"></path>' +
    '<g class="logo-predio">' +
    '<path d="M20 8.5 30 14H10Z"></path>' +
    '<rect x="10.5" y="15" width="19" height="2"></rect>' +
    '<rect x="12" y="18" width="2.4" height="8"></rect>' +
    '<rect x="16.5" y="18" width="2.4" height="8"></rect>' +
    '<rect x="21.1" y="18" width="2.4" height="8"></rect>' +
    '<rect x="25.6" y="18" width="2.4" height="8"></rect>' +
    '<rect x="10" y="27" width="20" height="2"></rect>' +
    '</g>' +
    '<rect class="logo-detalhe" x="14" y="31" width="12" height="1.6" rx="0.8"></rect>' +
    '</svg>';

  function linkNav(href, rotulo, paginas, contador) {
    var atual = paginas.split(' ').indexOf(document.body.getAttribute('data-pagina')) !== -1;
    return '<a href="' + href + '" class="nav-link' + (atual ? ' ativo' : '') + '"' +
      (atual ? ' aria-current="page"' : '') + '>' + rotulo +
      (contador ? ' <span class="nav-contador" title="Atualizações não lidas">' + contador +
        '<span class="sr-only"> atualizações não lidas</span></span>' : '') + '</a>';
  }

  function montarCabecalho() {
    var topo = u.$('#topo');
    if (!topo) { return; }
    var usuario = App.sessao.usuarioAtual();
    var professor = usuario && usuario.perfil === 'professor';

    var nav = linkNav('index.html', 'Oportunidades', 'index oportunidade');
    if (professor) {
      nav += linkNav('painel.html', 'Minhas oportunidades', 'painel candidatos');
    } else if (usuario) {
      /* O aluno vê aqui as respostas dos responsáveis, sem depender do e-mail. */
      nav += linkNav('candidaturas.html', 'Minhas candidaturas', 'candidaturas', App.repositorio.contarNaoLidas(usuario.id));
    }

    var areaUsuario;
    if (usuario) {
      areaUsuario =
        (professor ? '<a href="publicar.html" class="botao botao-primario botao-pequeno">Publicar oportunidade</a>' : '') +
        '<div class="usuario">' +
        '<span class="avatar" aria-hidden="true">' + u.escaparHtml(u.iniciais(usuario.nome)) + '</span>' +
        '<span class="usuario-texto"><strong>' + u.escaparHtml(usuario.nome) + '</strong>' +
        '<small>' + (professor ? 'Professor(a) / pesquisador(a)' : 'Estudante') + '</small></span>' +
        '<button type="button" class="botao-texto" id="botao-sair">Sair</button>' +
        '</div>';
    } else {
      areaUsuario = '<a href="login.html?retorno=' + encodeURIComponent(App.sessao.paginaAtual()) +
        '" class="botao botao-secundario botao-pequeno">Entrar</a>';
    }

    topo.innerHTML =
      '<a class="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>' +
      '<div class="faixa-institucional"><div class="container faixa-interna">' +
      '<span>Universidade Federal do Rio Grande do Sul</span>' +
      '<span class="faixa-prototipo">Protótipo acadêmico · INF01127</span></div></div>' +
      '<div class="container topo-interno">' +
      '<a href="index.html" class="logo">' + ICONE_LOGO +
      '<span class="logo-texto"><strong>Vitrine de Extensão</strong><small>Extensão universitária</small></span></a>' +
      '<button type="button" class="menu-alternar" id="menu-alternar" aria-expanded="false" aria-controls="menu-principal">' +
      '<span class="sr-only">Abrir menu</span><span class="menu-barras" aria-hidden="true"></span></button>' +
      '<div class="menu" id="menu-principal">' +
      '<nav class="nav" aria-label="Principal">' + nav + '</nav>' +
      '<div class="topo-acoes">' + areaUsuario + '</div>' +
      '</div></div>';

    var alternar = u.$('#menu-alternar');
    alternar.addEventListener('click', function () {
      var aberto = topo.classList.toggle('menu-aberto');
      alternar.setAttribute('aria-expanded', String(aberto));
    });

    var sair = u.$('#botao-sair');
    if (sair) {
      sair.addEventListener('click', function () {
        App.sessao.sair();
        u.definirFlash('Você saiu da sua conta.', 'info');
        window.location.href = 'index.html';
      });
    }
  }

  function montarRodape() {
    var rodape = u.$('#rodape');
    if (!rodape) { return; }
    var simulada = u.usandoDataSimulada();
    rodape.innerHTML =
      '<div class="container rodape-interno">' +
      '<p><strong>Vitrine de Extensão</strong> · protótipo de alta fidelidade · INF01127 Engenharia de Software · UFRGS 2026</p>' +
      '<details class="demo"' + (simulada ? ' open' : '') + '>' +
      '<summary>Ferramentas de demonstração</summary>' +
      '<form class="demo-form" id="form-demo">' +
      '<label for="data-referencia">Data de referência</label>' +
      '<input type="date" id="data-referencia" value="' + u.hojeISO() + '">' +
      '<button type="submit" class="botao botao-secundario botao-pequeno">Aplicar</button>' +
      '<button type="button" class="botao-texto" id="usar-data-real">Usar data real</button>' +
      '<button type="button" class="botao-texto" id="restaurar-dados">Restaurar dados de exemplo</button>' +
      '</form>' +
      '<p class="demo-ajuda">Simule outro dia para ver as inscrições abrirem e encerrarem automaticamente.' +
      (simulada ? ' <strong>Data simulada ativa: ' + u.formatarData(u.hojeISO()) + '.</strong>' : '') + '</p>' +
      '</details></div>';

    u.$('#form-demo').addEventListener('submit', function (evento) {
      evento.preventDefault();
      var valor = u.$('#data-referencia').value;
      if (!u.dataValida(valor)) { u.toast('Escolha uma data válida.', 'erro'); return; }
      u.definirDataReferencia(valor === u.hojeReal() ? null : valor);
      u.definirFlash('Data de referência: ' + u.formatarData(valor) + '.', 'info');
      window.location.reload();
    });
    u.$('#usar-data-real').addEventListener('click', function () {
      u.definirDataReferencia(null);
      u.definirFlash('Voltando a usar a data real.', 'info');
      window.location.reload();
    });
    u.$('#restaurar-dados').addEventListener('click', function () {
      u.confirmar({
        titulo: 'Restaurar dados de exemplo?',
        texto: 'As oportunidades e candidaturas criadas durante a demonstração serão apagadas.',
        confirmar: 'Restaurar',
        perigo: true
      }).then(function (sim) {
        if (!sim) { return; }
        App.repositorio.resetar();
        u.definirFlash('Dados de exemplo restaurados.', 'sucesso');
        window.location.reload();
      });
    });
  }

  montarCabecalho();
  montarRodape();
  u.exibirFlash();

  return { montarCabecalho: montarCabecalho };
})();
