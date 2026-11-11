/*
 * oportunidade.js — detalhes de uma oportunidade (RF-B5) e candidatura.
 * Oportunidades encerradas continuam visíveis, mas a candidatura fica bloqueada.
 */
(function () {
  'use strict';

  var u = App.util;
  var d = App.dominio;
  var repo = App.repositorio;
  var comp = App.componentes;

  var id = u.parametro('id');
  var dialogo = u.$('#dialogo-candidatura');

  function configurarVoltar() {
    var ultima = u.lerSessao('vitrine.ultimaBusca');
    if (ultima && /^index\.html(\?.*)?$/.test(ultima)) {
      u.$('#link-voltar').setAttribute('href', ultima);
      u.$('#link-voltar').innerHTML = '&larr; Voltar aos resultados da busca';
    }
  }

  function aviso(status, op) {
    var el = u.$('#aviso-situacao');
    el.className = 'aviso';
    if (status === d.STATUS.ENCERRADA) {
      el.classList.add('aviso-erro');
      el.innerHTML = '<strong>Inscrições encerradas.</strong> O prazo terminou em ' +
        u.formatarData(d.dataEncerramento(op)) + '. A oportunidade fica disponível apenas para consulta.';
      el.hidden = false;
    } else if (status === d.STATUS.EM_BREVE) {
      el.classList.add('aviso-info');
      el.innerHTML = '<strong>Inscrições ainda não abertas.</strong> Volte a partir de ' +
        u.formatarData(op.inicioInscricoes) + ' para se candidatar.';
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  function botaoDesabilitado(texto, ajuda) {
    return '<button type="button" class="botao botao-primario bloco" disabled>' + texto + '</button>' +
      (ajuda ? '<p class="acoes-ajuda">' + ajuda + '</p>' : '');
  }

  function renderizarAcoes(op, status) {
    var usuario = App.sessao.usuarioAtual();
    var acoes = u.$('#acoes');
    var html = '';
    var candidatura = usuario && usuario.perfil === 'aluno' ? repo.obterCandidaturaDoAluno(op.id, usuario.id) : null;

    if (usuario && usuario.perfil === 'professor' && usuario.id === op.responsavelId) {
      var total = repo.contarCandidaturas(op.id);
      html += '<p class="acoes-ajuda">Você é o responsável. <strong>' + total + '</strong> candidatura' + (total === 1 ? '' : 's') + ' recebida' + (total === 1 ? '' : 's') + '.</p>' +
        '<a class="botao botao-primario bloco" href="candidatos.html?id=' + op.id + '">Ver candidatos</a>' +
        '<a class="botao botao-secundario bloco" href="publicar.html?id=' + op.id + '">Editar oportunidade</a>';
    } else if (candidatura) {
      /* O aluno acompanha a candidatura pela plataforma, sem depender do e-mail. */
      html += '<div class="minha-candidatura">' +
        '<p class="minha-candidatura-rotulo">Sua candidatura</p>' +
        comp.seloCandidatura(candidatura.situacao) +
        '<p class="acoes-ajuda">Enviada em ' + u.formatarData(candidatura.criadaEm) +
        '. As respostas do responsável aparecem em Minhas candidaturas.</p></div>' +
        '<a class="botao botao-primario bloco" href="candidaturas.html#candidatura-' + candidatura.id + '">Acompanhar candidatura</a>';
    } else if (status === d.STATUS.ENCERRADA) {
      html += botaoDesabilitado('Inscrições encerradas', 'Não é mais possível se candidatar.');
    } else if (status === d.STATUS.EM_BREVE) {
      html += botaoDesabilitado('Inscrições em breve', 'Abrem em ' + u.formatarData(op.inicioInscricoes) + '.');
    } else if (!usuario) {
      html += '<a class="botao botao-primario bloco" href="login.html?retorno=' +
        encodeURIComponent('oportunidade.html?id=' + op.id) + '">Entrar para se candidatar</a>' +
        '<p class="acoes-ajuda">Você pode consultar sem login, mas precisa entrar para se candidatar.</p>';
    } else if (usuario.perfil !== 'aluno') {
      html += botaoDesabilitado('Candidatar-se', 'Apenas estudantes podem se candidatar.');
    } else {
      html += '<button type="button" class="botao botao-primario bloco" id="botao-candidatar">Candidatar-se</button>';
    }
    acoes.innerHTML = html;

    var botao = u.$('#botao-candidatar');
    if (botao) {
      botao.addEventListener('click', function () {
        u.$('#dlg-oportunidade').textContent = op.titulo;
        u.$('#mensagem-candidatura').value = '';
        dialogo.showModal();
      });
    }
  }

  function renderizar() {
    var op = repo.obterPublicada(id);
    if (!op) {
      u.$('#nao-encontrada').hidden = false;
      u.$('#detalhe').hidden = true;
      document.title = 'Oportunidade não encontrada · Vitrine de Extensão';
      return null;
    }
    var status = d.statusDe(op);
    var prazo = d.textoPrazo(op);
    var responsavel = repo.obterUsuario(op.responsavelId) || { nome: 'Responsável', unidade: '' };

    document.title = op.titulo + ' · Vitrine de Extensão';
    u.$('#detalhe-etiquetas').innerHTML = comp.tagArea(op.area) + comp.seloStatus(status);
    u.$('#det-titulo').textContent = op.titulo;
    u.$('#det-avatar').textContent = u.iniciais(responsavel.nome);
    u.$('#det-responsavel').textContent = responsavel.nome;
    u.$('#det-unidade').textContent = responsavel.unidade;
    u.$('#det-descricao').textContent = op.descricao;
    u.$('#det-requisitos').textContent = op.requisitos;
    u.$('#det-periodo').textContent = u.formatarData(op.inicioInscricoes) + ' a ' + u.formatarData(op.fimInscricoes);
    u.$('#det-turno').textContent = d.textoTurnos(op);
    u.$('#det-modalidade').textContent = op.modalidade;
    u.$('#det-carga').textContent = d.textoCarga(op);
    u.$('#det-remuneracao').textContent = d.textoRemuneracao(op);
    u.$('#det-vagas').textContent = op.vagas;

    var prazoEl = u.$('#det-prazo');
    prazoEl.textContent = prazo.texto;
    prazoEl.className = 'prazo-destaque prazo-' + status + (prazo.urgente ? ' prazo-urgente' : '');

    aviso(status, op);
    renderizarAcoes(op, status);
    u.$('#detalhe').hidden = false;
    return op;
  }

  u.$('#form-candidatura').addEventListener('submit', function (evento) {
    if (!evento.submitter || evento.submitter.value !== 'enviar') { return; }
    var usuario = App.sessao.usuarioAtual();
    if (!usuario) { return; }
    /* O repositório revalida o prazo no momento do envio (situação-limite). */
    var resultado = repo.candidatar(id, usuario.id, u.$('#mensagem-candidatura').value);
    if (resultado.ok) {
      u.toast('Candidatura enviada! Acompanhe o andamento em Minhas candidaturas.', 'sucesso');
    } else {
      u.toast(resultado.erro, 'erro');
    }
    renderizar();
  });

  configurarVoltar();
  renderizar();
})();
