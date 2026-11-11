/*
 * candidaturas.js — Minhas candidaturas: o estudante acompanha a seleção pela plataforma.
 * Mostra a etapa atual, a última mensagem do responsável e o histórico completo.
 */
(function () {
  'use strict';

  var u = App.util;
  var d = App.dominio;
  var repo = App.repositorio;
  var comp = App.componentes;
  var C = d.CANDIDATURA;

  var usuario = App.sessao.exigirPerfil('aluno');
  if (!usuario) { return; }

  var CHAVE_ABA = 'vitrine.abaCandidaturas';
  var dialogo = u.$('#dialogo-desistir');
  var aba = u.lerSessao(CHAVE_ABA) || 'todas';
  var idDesistindo = null;
  var lista = [];

  function finalizada(c) { return d.candidaturaFinalizada(c.situacao); }

  /* Indicador de etapas: Enviada → Em análise → Entrevista → Resultado. */
  function etapas(c) {
    var atual = d.etapaDe(c);
    var passou = c.historico.map(function (h) { return h.situacao; });
    return '<ol class="etapas" aria-label="Etapas da seleção">' + d.ETAPAS_CANDIDATURA.map(function (e, i) {
      var rotulo = e.rotulo;
      var classe = 'etapa';
      if (i < atual) {
        /* Etapa que o responsável não usou (ex.: sem entrevista) aparece como pulada. */
        classe += passou.indexOf(e.chave) === -1 && i > 0 ? ' etapa-pulada' : ' etapa-feita';
      } else if (i === atual) {
        classe += ' etapa-atual';
        if (i === 3) {
          rotulo = d.ROTULO_CANDIDATURA[c.situacao];
          classe += ' etapa-' + c.situacao;
        }
      }
      return '<li class="' + classe + '"' + (i === atual ? ' aria-current="step"' : '') + '><span class="etapa-marca" aria-hidden="true"></span>' +
        '<span class="etapa-rotulo">' + rotulo + '</span></li>';
    }).join('') + '</ol>';
  }

  function ultimaNotaDoResponsavel(c) {
    for (var i = c.historico.length - 1; i >= 0; i -= 1) {
      if (c.historico[i].autor === 'responsavel' && c.historico[i].nota) { return c.historico[i]; }
    }
    return null;
  }

  function textoAguardando(c) {
    if (c.situacao === C.ENVIADA) { return 'Aguardando a análise do responsável. Você será avisado aqui quando houver novidades.'; }
    if (c.situacao === C.EM_ANALISE) { return 'O responsável está analisando os candidatos.'; }
    return '';
  }

  function cartao(c) {
    var op = c.oportunidade || { titulo: 'Oportunidade removida', id: 0 };
    var resp = c.responsavel;
    var nota = ultimaNotaDoResponsavel(c);
    var aguardando = textoAguardando(c);
    var mensagem = '';
    if (nota) {
      mensagem = '<div class="mensagem-responsavel">' +
        '<p class="mensagem-cabecalho"><strong>Mensagem de ' + u.escaparHtml(resp ? resp.nome : 'responsável') + '</strong>' +
        '<span>' + u.formatarData(nota.data) + '</span></p>' +
        '<p class="mensagem-texto">' + u.escaparHtml(nota.nota) + '</p></div>';
    } else if (aguardando) {
      mensagem = '<p class="aguardando">' + aguardando + '</p>';
    }

    return '<article class="cartao-candidatura situacao-' + c.situacao + (c.naoLida ? ' nao-lida' : '') + '" id="candidatura-' + c.id + '">' +
      '<header class="cartao-cabecalho">' +
      '<div><h2 class="cartao-titulo"><a href="oportunidade.html?id=' + op.id + '">' + u.escaparHtml(op.titulo) + '</a></h2>' +
      '<p class="cartao-sub">' + u.escaparHtml(resp ? resp.nome + ' · ' + resp.unidade : '') + '</p></div>' +
      '<div class="cartao-selos">' + (c.naoLida ? '<span class="selo-novo">Nova atualização</span>' : '') +
      comp.seloCandidatura(c.situacao) + '</div>' +
      '</header>' +
      etapas(c) +
      mensagem +
      '<details class="detalhes-historico"><summary>Histórico completo</summary>' +
      comp.historicoCandidatura(c) +
      (c.mensagem ? '<p class="minha-mensagem"><strong>Sua mensagem na candidatura:</strong> ' + u.escaparHtml(c.mensagem) + '</p>' : '') +
      '</details>' +
      '<footer class="cartao-rodape">' +
      '<span class="cartao-datas">Enviada em ' + u.formatarData(c.criadaEm) + ' · atualizada em ' + u.formatarData(c.atualizadaEm) + '</span>' +
      '<span class="cartao-acoes">' +
      '<a class="botao botao-secundario botao-pequeno" href="oportunidade.html?id=' + op.id + '">Ver oportunidade</a>' +
      (finalizada(c) ? '' : '<button type="button" class="botao botao-perigo-contorno botao-pequeno" data-desistir="' + c.id + '">Desistir</button>') +
      '</span></footer>' +
      '</article>';
  }

  function renderizarIndicadores() {
    var cont = { andamento: 0, selecionada: 0, finalizadas: 0 };
    lista.forEach(function (c) {
      if (!finalizada(c)) { cont.andamento += 1; } else { cont.finalizadas += 1; }
      if (c.situacao === C.SELECIONADA) { cont.selecionada += 1; }
    });
    var naoLidas = lista.filter(function (c) { return c.naoLida; }).length;
    var itens = [
      { valor: lista.length, rotulo: 'candidaturas enviadas' },
      { valor: cont.andamento, rotulo: 'em andamento' },
      { valor: cont.selecionada, rotulo: 'seleções confirmadas' },
      { valor: naoLidas, rotulo: naoLidas === 1 ? 'atualização nova' : 'atualizações novas', alerta: naoLidas > 0 }
    ];
    u.$('#indicadores').innerHTML = itens.map(function (i) {
      return '<li class="indicador' + (i.alerta ? ' indicador-alerta' : '') + '"><strong>' + i.valor + '</strong><span>' + i.rotulo + '</span></li>';
    }).join('');
    u.$('#num-andamento').textContent = cont.andamento;
    u.$('#num-finalizadas').textContent = cont.finalizadas;
    u.$('#num-todas').textContent = lista.length;
  }

  function renderizarLista() {
    var visiveis = lista.filter(function (c) {
      if (aba === 'andamento') { return !finalizada(c); }
      if (aba === 'finalizadas') { return finalizada(c); }
      return true;
    });
    u.$$('.aba').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-aba') === aba)); });
    u.$('#lista-candidaturas').innerHTML = visiveis.map(cartao).join('');

    var vazio = u.$('#sem-candidaturas');
    vazio.hidden = visiveis.length > 0;
    if (!lista.length) {
      u.$('#sem-candidaturas-titulo').textContent = 'Você ainda não se candidatou';
      u.$('#sem-candidaturas-texto').textContent = 'Quando você se candidatar, o andamento e as respostas dos responsáveis aparecem aqui.';
    } else {
      u.$('#sem-candidaturas-titulo').textContent = aba === 'finalizadas' ? 'Nenhuma candidatura finalizada' : 'Nenhuma candidatura em andamento';
      u.$('#sem-candidaturas-texto').textContent = 'Veja as outras abas ou busque novas oportunidades.';
    }
  }

  function carregar() {
    lista = repo.listarCandidaturasDoAluno(usuario.id);
    renderizarIndicadores();
    renderizarLista();
  }

  /* Ao abrir a página pelo link "Acompanhar candidatura", rola até ela. */
  function focarAncora() {
    var alvo = window.location.hash.replace('#', '');
    if (!/^candidatura-\d+$/.test(alvo)) { return; }
    var c = lista.find(function (x) { return 'candidatura-' + x.id === alvo; });
    if (c && aba !== 'todas') { aba = 'todas'; renderizarLista(); }
    var el = document.getElementById(alvo);
    if (el) {
      el.classList.add('destacada');
      el.scrollIntoView({ block: 'center' });
    }
  }

  u.$('.barra-abas').addEventListener('click', function (evento) {
    var botao = evento.target.closest('.aba');
    if (!botao) { return; }
    aba = botao.getAttribute('data-aba');
    u.gravarSessao(CHAVE_ABA, aba);
    renderizarLista();
  });

  u.$('#lista-candidaturas').addEventListener('click', function (evento) {
    var botao = evento.target.closest('[data-desistir]');
    if (!botao) { return; }
    idDesistindo = Number(botao.getAttribute('data-desistir'));
    var c = lista.find(function (x) { return x.id === idDesistindo; });
    u.$('#desistir-nome').textContent = c.oportunidade ? c.oportunidade.titulo : '';
    u.$('#motivo-desistencia').value = '';
    dialogo.showModal();
  });

  u.$('#form-desistir').addEventListener('submit', function (evento) {
    if (!evento.submitter || evento.submitter.value !== 'desistir') { return; }
    var resultado = repo.desistir(idDesistindo, usuario.id, u.$('#motivo-desistencia').value);
    u.toast(resultado.ok ? 'Você desistiu da candidatura. O responsável será avisado.' : resultado.erro, resultado.ok ? 'sucesso' : 'erro');
    carregar();
  });

  carregar();
  focarAncora();
  /* As novidades foram vistas: some o contador do menu (os destaques continuam até sair da página). */
  repo.marcarComoLidas(usuario.id);
  App.layout.montarCabecalho();
})();
