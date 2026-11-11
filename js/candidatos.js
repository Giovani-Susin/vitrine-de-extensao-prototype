/*
 * candidatos.js — o responsável analisa os candidatos de uma oportunidade,
 * muda a situação de cada candidatura e deixa uma mensagem para o estudante.
 */
(function () {
  'use strict';

  var u = App.util;
  var d = App.dominio;
  var repo = App.repositorio;
  var comp = App.componentes;
  var C = d.CANDIDATURA;

  var usuario = App.sessao.exigirPerfil('professor');
  if (!usuario) { return; }

  var id = u.parametro('id');
  var dialogo = u.$('#dialogo-atualizar');
  var dados = null;
  var emEdicao = null;

  var FILTROS = [
    { valor: 'todas', rotulo: 'Todas' },
    { valor: 'ativas', rotulo: 'Em andamento' },
    { valor: C.ENVIADA, rotulo: 'Sem resposta' },
    { valor: C.SELECIONADA, rotulo: 'Selecionadas' },
    { valor: 'finalizadas', rotulo: 'Finalizadas' }
  ];

  /* Texto sugerido para a mensagem, conforme a nova situação. */
  var SUGESTOES = {
    'em-analise': 'Recebemos sua candidatura e estamos analisando os inscritos.',
    entrevista: 'Data, horário e local (ou link) da entrevista.',
    selecionada: 'Próximos passos: documentos, data e local de início.',
    'nao-selecionada': 'Agradecemos o interesse. (opcional: retorno sobre a seleção)'
  };

  function filtroAtual() { return u.$('#filtro-situacao').value; }

  function passaFiltro(c) {
    var f = filtroAtual();
    if (f === 'todas') { return true; }
    if (f === 'ativas') { return !d.candidaturaFinalizada(c.situacao); }
    if (f === 'finalizadas') { return d.candidaturaFinalizada(c.situacao); }
    return c.situacao === f;
  }

  function itemCandidato(c) {
    var aluno = c.aluno || { nome: 'Estudante', unidade: '' };
    var ultima = c.historico[c.historico.length - 1];
    return '<li class="candidato situacao-' + c.situacao + '">' +
      '<div class="candidato-cabecalho">' +
      '<span class="avatar" aria-hidden="true">' + u.escaparHtml(u.iniciais(aluno.nome)) + '</span>' +
      '<div class="candidato-dados"><strong>' + u.escaparHtml(aluno.nome) + '</strong>' +
      '<span>' + u.escaparHtml(aluno.unidade) + ' · candidatou-se em ' + u.formatarData(c.criadaEm) + '</span></div>' +
      comp.seloCandidatura(c.situacao) +
      '</div>' +
      (c.mensagem
        ? '<blockquote class="candidato-mensagem">' + u.escaparHtml(c.mensagem) + '</blockquote>'
        : '<p class="candidato-sem-mensagem">Sem mensagem na candidatura.</p>') +
      (ultima.nota && ultima.situacao !== C.ENVIADA
        ? '<p class="candidato-ultima"><strong>' + (ultima.autor === 'aluno' ? 'Motivo da desistência' : 'Sua última mensagem') +
          ' (' + u.formatarData(ultima.data) + '):</strong> ' + u.escaparHtml(ultima.nota) + '</p>'
        : '') +
      '<div class="candidato-rodape">' +
      '<details><summary>Histórico</summary>' + comp.historicoCandidatura(c, { visaoResponsavel: true }) + '</details>' +
      (d.candidaturaFinalizada(c.situacao)
        ? ''
        : '<button type="button" class="botao botao-primario botao-pequeno" data-atualizar="' + c.id + '">Atualizar situação</button>') +
      '</div></li>';
  }

  function renderizar() {
    dados = repo.listarCandidatos(id, usuario.id);
    if (!dados.ok) {
      u.$('#nao-encontrada').hidden = false;
      u.$('#nao-encontrada-texto').textContent = dados.erro;
      return;
    }
    var op = dados.oportunidade;
    var lista = dados.candidaturas;
    var selecionadas = lista.filter(function (c) { return c.situacao === C.SELECIONADA; }).length;
    var pendentes = lista.filter(function (c) { return c.situacao === C.ENVIADA; }).length;

    document.title = 'Candidatos · ' + op.titulo + ' · Vitrine de Extensão';
    u.$('#titulo-oportunidade').textContent = op.titulo;
    u.$('#link-oportunidade').href = 'oportunidade.html?id=' + op.id;
    u.$('#resumo-oportunidade').innerHTML = comp.seloStatus(d.statusDe(op)) +
      '<span>' + lista.length + (lista.length === 1 ? ' candidatura' : ' candidaturas') + '</span>' +
      '<span>' + selecionadas + ' de ' + op.vagas + (op.vagas === 1 ? ' vaga preenchida' : ' vagas preenchidas') + '</span>' +
      (pendentes ? '<span class="pendentes">' + pendentes + ' sem resposta</span>' : '');

    var visiveis = lista.filter(passaFiltro);
    u.$('#lista-candidatos').innerHTML = visiveis.map(itemCandidato).join('');
    u.$('#sem-candidatos').hidden = visiveis.length > 0;
    u.$('#sem-candidatos-titulo').textContent = lista.length ? 'Nenhum candidato neste filtro' : 'Nenhuma candidatura ainda';
    u.$('#conteudo-candidatos').hidden = false;
  }

  function atualizarObrigatoriedade() {
    var marcada = u.$('input[name="nova-situacao"]:checked');
    var valor = marcada ? marcada.value : '';
    var obrigatoria = valor === C.ENTREVISTA || valor === C.SELECIONADA;
    u.$('#nota-obrigatoria').hidden = !obrigatoria;
    u.$('#nota').placeholder = SUGESTOES[valor] || '';
  }

  function abrirAtualizacao(candidaturaId) {
    emEdicao = dados.candidaturas.find(function (c) { return c.id === candidaturaId; });
    var opcoes = d.CANDIDATURA;
    var possiveis = [opcoes.EM_ANALISE, opcoes.ENTREVISTA, opcoes.SELECIONADA, opcoes.NAO_SELECIONADA]
      .filter(function (s) { return d.podeTransitar(emEdicao.situacao, s); });
    u.$('#atualizar-nome').textContent = emEdicao.aluno ? emEdicao.aluno.nome : '';
    u.$('#atualizar-atual').innerHTML = comp.seloCandidatura(emEdicao.situacao);
    u.$('#opcoes-situacao').innerHTML = possiveis.map(function (s, i) {
      return '<label class="opcao-situacao" for="sit-' + i + '"><input type="radio" name="nova-situacao" id="sit-' + i +
        '" value="' + s + '"' + (i === 0 ? ' checked' : '') + '><span>' + d.ROTULO_CANDIDATURA[s] + '</span></label>';
    }).join('');
    u.$('#nota').value = '';
    u.$('#erro-atualizar').textContent = '';
    u.$('#nota').removeAttribute('aria-invalid');
    atualizarObrigatoriedade();
    dialogo.showModal();
  }

  u.$('#filtro-situacao').innerHTML = FILTROS.map(function (f) {
    return '<option value="' + f.valor + '">' + f.rotulo + '</option>';
  }).join('');
  u.$('#filtro-situacao').addEventListener('change', renderizar);

  u.$('#lista-candidatos').addEventListener('click', function (evento) {
    var botao = evento.target.closest('[data-atualizar]');
    if (botao) { abrirAtualizacao(Number(botao.getAttribute('data-atualizar'))); }
  });

  u.$('#opcoes-situacao').addEventListener('change', atualizarObrigatoriedade);
  u.$('#cancelar-atualizar').addEventListener('click', function () { dialogo.close(); });

  u.$('#form-atualizar').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var marcada = u.$('input[name="nova-situacao"]:checked');
    var resultado = repo.atualizarCandidatura(emEdicao.id, usuario.id, marcada ? marcada.value : '', u.$('#nota').value);
    if (!resultado.ok) {
      u.$('#erro-atualizar').textContent = resultado.erro;
      u.$('#nota').setAttribute('aria-invalid', 'true');
      u.$('#nota').focus();
      return;
    }
    dialogo.close();
    u.toast('Situação atualizada. O estudante verá a mensagem em Minhas candidaturas.', 'sucesso');
    renderizar();
  });

  renderizar();
})();
