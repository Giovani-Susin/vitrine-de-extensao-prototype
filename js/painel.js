/*
 * painel.js — Minhas oportunidades: acompanhar, editar (RF-P4), encerrar (RF-P5) e reativar (RF-P6).
 */
(function () {
  'use strict';

  var u = App.util;
  var d = App.dominio;
  var repo = App.repositorio;
  var comp = App.componentes;

  var usuario = App.sessao.exigirPerfil('professor');
  if (!usuario) { return; }

  var dialogo = u.$('#dialogo-reativar');
  var idReativando = null;

  function renderizarIndicadores(lista) {
    var cont = { aberta: 0, 'em-breve': 0, encerrada: 0 };
    var candidaturas = 0;
    var pendentes = 0;
    lista.forEach(function (op) {
      var resumo = repo.resumoCandidaturas(op.id);
      cont[d.statusDe(op)] += 1;
      candidaturas += resumo.total;
      pendentes += resumo.pendentes;
    });
    var itens = [
      { valor: lista.length, rotulo: 'oportunidades publicadas' },
      { valor: cont.aberta, rotulo: 'com inscrições abertas' },
      { valor: candidaturas, rotulo: 'candidaturas recebidas' },
      { valor: pendentes, rotulo: 'aguardando sua resposta', alerta: pendentes > 0 }
    ];
    u.$('#indicadores').innerHTML = itens.map(function (i) {
      return '<li class="indicador' + (i.alerta ? ' indicador-alerta' : '') + '"><strong>' + i.valor + '</strong><span>' + i.rotulo + '</span></li>';
    }).join('');
  }

  function acoesDe(op, status) {
    var html = '<a class="botao botao-secundario botao-pequeno" href="candidatos.html?id=' + op.id + '">Candidatos</a>' +
      '<a class="botao botao-secundario botao-pequeno" href="publicar.html?id=' + op.id + '">Editar</a>';
    if (status === d.STATUS.ENCERRADA) {
      html += '<button type="button" class="botao botao-primario botao-pequeno" data-acao="reativar" data-id="' + op.id + '">Reativar</button>';
    } else {
      html += '<button type="button" class="botao botao-perigo-contorno botao-pequeno" data-acao="encerrar" data-id="' + op.id + '">Encerrar</button>';
    }
    return html;
  }

  function renderizar() {
    var lista = repo.listarPorResponsavel(usuario.id);
    renderizarIndicadores(lista);
    u.$('#tabela').hidden = lista.length === 0;
    u.$('#painel-vazio').hidden = lista.length > 0;

    u.$('#corpo-tabela').innerHTML = lista.map(function (op) {
      var status = d.statusDe(op);
      var prazo = d.textoPrazo(op);
      var resumo = repo.resumoCandidaturas(op.id);
      return '<tr>' +
        '<td data-rotulo="Oportunidade"><a class="tabela-titulo" href="oportunidade.html?id=' + op.id + '">' +
        u.escaparHtml(op.titulo) + '</a><span class="tabela-sub">' + comp.tagArea(op.area) + '</span></td>' +
        '<td data-rotulo="Situação">' + comp.seloStatus(status) + '</td>' +
        '<td data-rotulo="Inscrições">' + u.formatarData(op.inicioInscricoes) + ' a ' + u.formatarData(op.fimInscricoes) +
        '<span class="tabela-sub' + (prazo.urgente ? ' prazo-urgente' : '') + '">' + u.escaparHtml(prazo.texto) + '</span></td>' +
        '<td data-rotulo="Candidaturas"><a class="numero-candidaturas" href="candidatos.html?id=' + op.id + '">' + resumo.total + '</a>' +
        (resumo.pendentes ? '<span class="pendentes">' + resumo.pendentes + ' sem resposta</span>' : '') +
        '<span class="tabela-sub">' + resumo.selecionadas + ' de ' + op.vagas + (op.vagas === 1 ? ' vaga preenchida' : ' vagas preenchidas') + '</span></td>' +
        '<td class="tabela-acoes">' + acoesDe(op, status) + '</td>' +
        '</tr>';
    }).join('');
  }

  function encerrar(id) {
    var op = repo.listarPorResponsavel(usuario.id).find(function (x) { return x.id === id; });
    u.confirmar({
      titulo: 'Encerrar inscrições agora?',
      texto: '“' + op.titulo + '” deixará de aceitar candidaturas hoje. Você poderá reativá-la depois.',
      confirmar: 'Encerrar inscrições',
      perigo: true
    }).then(function (sim) {
      if (!sim) { return; }
      var resultado = repo.encerrar(id, usuario.id);
      u.toast(resultado.ok ? 'Inscrições encerradas.' : resultado.erro, resultado.ok ? 'sucesso' : 'erro');
      renderizar();
    });
  }

  function abrirReativar(id) {
    var op = repo.listarPorResponsavel(usuario.id).find(function (x) { return x.id === id; });
    var hoje = u.hojeISO();
    idReativando = id;
    u.$('#reativar-nome').textContent = op.titulo;
    u.$('#novo-fim').min = hoje;
    u.$('#novo-fim').value = u.somarDias(hoje, 14);
    u.$('#erro-novo-fim').textContent = '';
    u.$('#novo-fim').removeAttribute('aria-invalid');
    dialogo.showModal();
  }

  u.$('#form-reativar').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var resultado = repo.reativar(idReativando, usuario.id, u.$('#novo-fim').value);
    if (!resultado.ok) {
      u.$('#erro-novo-fim').textContent = resultado.erro;
      u.$('#novo-fim').setAttribute('aria-invalid', 'true');
      u.$('#novo-fim').focus();
      return;
    }
    dialogo.close();
    u.toast('Inscrições reativadas até ' + u.formatarData(u.$('#novo-fim').value) + '.', 'sucesso');
    renderizar();
  });
  u.$('#cancelar-reativar').addEventListener('click', function () { dialogo.close(); });

  u.$('#corpo-tabela').addEventListener('click', function (evento) {
    var botao = evento.target.closest('[data-acao]');
    if (!botao) { return; }
    var id = Number(botao.getAttribute('data-id'));
    if (botao.getAttribute('data-acao') === 'encerrar') { encerrar(id); } else { abrirReativar(id); }
  });

  u.$('#saudacao').textContent = 'Olá, ' + usuario.nome;
  renderizar();
})();
