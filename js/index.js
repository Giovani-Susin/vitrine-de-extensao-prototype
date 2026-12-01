/*
 * index.js — Buscar e filtrar oportunidades (TelaBusca + ControladorBusca).
 * O estado da busca fica na URL: pode ser compartilhado, sobrevive ao "voltar"
 * e nunca deixa a tela num estado quebrado ao trocar filtros (RNF-3).
 * A lista é atualizada a cada alteração (RF-B4) e paginada em 20 resultados (RNF-1),
 * para não repetir a lentidão do Mural de Bolsas, que carrega todas as vagas de uma vez.
 */
(function () {
  'use strict';

  var u = App.util;
  var d = App.dominio;
  var repo = App.repositorio;
  var comp = App.componentes;

  var CHAVE_ULTIMA_BUSCA = 'vitrine.ultimaBusca';
  var estado = lerDaUrl();

  /* ---------- Estado <-> URL ---------- */
  function lista(valor, permitidos) {
    return (valor || '').split(',').filter(function (x) { return permitidos.indexOf(x) !== -1; });
  }

  function valorPermitido(valor, opcoes, padrao) {
    return opcoes.some(function (o) { return o.valor === valor; }) ? valor : padrao;
  }

  function lerDaUrl() {
    var p = new URLSearchParams(window.location.search);
    var padrao = d.filtroPadrao();
    var remuneracao = valorPermitido(p.get('remuneracao'), d.REMUNERACOES, padrao.remuneracao);
    return {
      termo: (p.get('q') || '').slice(0, 100),
      situacao: valorPermitido(p.get('situacao'), d.SITUACOES, padrao.situacao),
      /* Área repete o parâmetro na URL, porque alguns nomes têm vírgula. */
      areas: p.getAll('area').filter(function (a) { return d.AREAS.indexOf(a) !== -1; }),
      turnos: lista(p.get('turno'), d.TURNOS),
      modalidades: lista(p.get('modalidade'), d.MODALIDADES),
      remuneracao: remuneracao,
      bolsaMinima: remuneracao === 'bolsa' ? d.numeroDeFiltro(p.get('bolsaMin'), d.LIMITES.bolsaFiltroMax) : 0,
      cargaMaxima: d.numeroDeFiltro(p.get('cargaMax'), d.LIMITES.cargaMax),
      ordem: valorPermitido(p.get('ordem'), d.ORDENACOES, padrao.ordem),
      pagina: Math.max(1, parseInt(p.get('pagina'), 10) || 1)
    };
  }

  function escreverNaUrl() {
    var padrao = d.filtroPadrao();
    var p = new URLSearchParams();
    if (estado.termo) { p.set('q', estado.termo); }
    if (estado.situacao !== padrao.situacao) { p.set('situacao', estado.situacao); }
    estado.areas.forEach(function (a) { p.append('area', a); });
    if (estado.turnos.length) { p.set('turno', estado.turnos.join(',')); }
    if (estado.modalidades.length) { p.set('modalidade', estado.modalidades.join(',')); }
    if (estado.remuneracao !== padrao.remuneracao) { p.set('remuneracao', estado.remuneracao); }
    if (estado.bolsaMinima) { p.set('bolsaMin', estado.bolsaMinima); }
    if (estado.cargaMaxima) { p.set('cargaMax', estado.cargaMaxima); }
    if (estado.ordem !== padrao.ordem) { p.set('ordem', estado.ordem); }
    if (estado.pagina > 1) { p.set('pagina', estado.pagina); }
    var consulta = p.toString();
    var url = 'index.html' + (consulta ? '?' + consulta : '');
    try {
      window.history.replaceState(null, '', url);
    } catch (e) {
      /* Alguns navegadores bloqueiam replaceState em file://; a busca continua funcionando. */
    }
    u.gravarSessao(CHAVE_ULTIMA_BUSCA, url);
  }

  /* ---------- Montagem dos controles ---------- */
  function opcao(tipo, nome, valor, rotulo, id) {
    return '<label class="opcao" for="' + id + '">' +
      '<input type="' + tipo + '" id="' + id + '" name="' + nome + '" value="' + u.escaparHtml(valor) + '">' +
      '<span>' + u.escaparHtml(rotulo) + '</span></label>';
  }

  function montarOpcoes() {
    u.$('#filtro-situacao').innerHTML = d.SITUACOES.map(function (s, i) {
      return opcao('radio', 'situacao', s.valor, s.rotulo, 'situacao-' + i);
    }).join('');
    u.$('#filtro-area').innerHTML = d.AREAS.map(function (a, i) {
      return opcao('checkbox', 'area', a, a, 'area-' + i);
    }).join('');
    u.$('#filtro-turno').innerHTML = d.TURNOS.map(function (t, i) {
      return opcao('checkbox', 'turno', t, t, 'turno-' + i);
    }).join('');
    u.$('#filtro-modalidade').innerHTML = d.MODALIDADES.map(function (m, i) {
      return opcao('checkbox', 'modalidade', m, m, 'modalidade-' + i);
    }).join('');
    u.$('#filtro-remuneracao').innerHTML = d.REMUNERACOES.map(function (r, i) {
      return opcao('radio', 'remuneracao', r.valor, r.rotulo, 'remuneracao-' + i);
    }).join('');
    u.$('#ordenacao').innerHTML = d.ORDENACOES.map(function (o) {
      return '<option value="' + o.valor + '">' + o.rotulo + '</option>';
    }).join('');
  }

  function sincronizarControles() {
    u.$('#campo-busca').value = estado.termo;
    u.$$('input[name="situacao"]').forEach(function (el) { el.checked = el.value === estado.situacao; });
    u.$$('input[name="remuneracao"]').forEach(function (el) { el.checked = el.value === estado.remuneracao; });
    u.$$('input[name="area"]').forEach(function (el) { el.checked = estado.areas.indexOf(el.value) !== -1; });
    u.$$('input[name="turno"]').forEach(function (el) { el.checked = estado.turnos.indexOf(el.value) !== -1; });
    u.$$('input[name="modalidade"]').forEach(function (el) { el.checked = estado.modalidades.indexOf(el.value) !== -1; });
    u.$('#campo-bolsa-minima').hidden = estado.remuneracao !== 'bolsa';
    u.$('#bolsa-minima').value = estado.bolsaMinima || '';
    u.$('#carga-maxima').value = estado.cargaMaxima || '';
    u.$('#ordenacao').value = estado.ordem;
  }

  /* ---------- Chips de filtros ativos (RF-B4) ---------- */
  function rotuloDe(opcoes, valor) {
    var achado = opcoes.find(function (o) { return o.valor === valor; });
    return achado ? achado.rotulo : valor;
  }

  function chipsAtivos() {
    var padrao = d.filtroPadrao();
    var chips = [];
    if (estado.termo) { chips.push({ tipo: 'termo', rotulo: '“' + estado.termo + '”' }); }
    if (estado.situacao !== padrao.situacao) {
      chips.push({ tipo: 'situacao', rotulo: rotuloDe(d.SITUACOES, estado.situacao) });
    }
    estado.areas.forEach(function (a) { chips.push({ tipo: 'areas', valor: a, rotulo: a }); });
    estado.turnos.forEach(function (t) { chips.push({ tipo: 'turnos', valor: t, rotulo: t }); });
    estado.modalidades.forEach(function (m) { chips.push({ tipo: 'modalidades', valor: m, rotulo: m }); });
    if (estado.remuneracao !== padrao.remuneracao) {
      chips.push({ tipo: 'remuneracao', rotulo: rotuloDe(d.REMUNERACOES, estado.remuneracao) });
    }
    if (estado.bolsaMinima) {
      chips.push({ tipo: 'bolsaMinima', rotulo: 'Bolsa a partir de ' + u.formatarMoeda(estado.bolsaMinima) });
    }
    if (estado.cargaMaxima) {
      chips.push({ tipo: 'cargaMaxima', rotulo: 'Até ' + estado.cargaMaxima + 'h semanais' });
    }
    return chips;
  }

  function removerChip(tipo, valor) {
    var padrao = d.filtroPadrao();
    if (Array.isArray(estado[tipo])) {
      estado[tipo] = estado[tipo].filter(function (x) { return x !== valor; });
    } else {
      estado[tipo] = padrao[tipo];
      if (tipo === 'remuneracao') { estado.bolsaMinima = padrao.bolsaMinima; }
    }
  }

  function renderizarChips(chips) {
    var area = u.$('#filtros-ativos');
    area.hidden = chips.length === 0;
    u.$('#lista-chips').innerHTML = chips.map(function (c) {
      return '<li><button type="button" class="chip" data-tipo="' + c.tipo + '" data-valor="' +
        u.escaparHtml(c.valor || '') + '" aria-label="Remover filtro ' + u.escaparHtml(c.rotulo) + '">' +
        u.escaparHtml(c.rotulo) + '<span aria-hidden="true">&times;</span></button></li>';
    }).join('');
    var contador = u.$('#contador-filtros');
    contador.hidden = chips.length === 0;
    contador.textContent = chips.length;
  }

  /* ---------- Resultados ---------- */
  function renderizarNumeros() {
    var total = repo.contarPorSituacao();
    u.$('#hero-numeros').innerHTML =
      '<li><strong>' + total.aberta + '</strong> com inscrições abertas</li>' +
      '<li><strong>' + total['em-breve'] + '</strong> abrem em breve</li>' +
      '<li><strong>' + d.AREAS.length + '</strong> áreas temáticas</li>';
  }

  /* ---------- Paginação (RNF-1) ---------- */
  function renderizarPaginacao(totalPaginas) {
    var nav = u.$('#paginacao');
    nav.hidden = totalPaginas <= 1;
    if (totalPaginas <= 1) { nav.innerHTML = ''; return; }
    var atual = estado.pagina;
    nav.innerHTML =
      '<button type="button" class="botao botao-secundario botao-pequeno" data-pagina="' + (atual - 1) + '"' +
        (atual === 1 ? ' disabled' : '') + '>&larr; Anterior</button>' +
      '<span class="paginacao-texto">Página ' + atual + ' de ' + totalPaginas + '</span>' +
      '<button type="button" class="botao botao-secundario botao-pequeno" data-pagina="' + (atual + 1) + '"' +
        (atual === totalPaginas ? ' disabled' : '') + '>Próxima &rarr;</button>';
  }

  /* Toda mudança de critério volta para a primeira página; só a navegação mantém a página. */
  function renderizar(manterPagina) {
    var inicio = window.performance.now();
    var resultados = repo.buscarPublicadas(estado);
    var termos = u.separarTermos(estado.termo);
    var chips = chipsAtivos();

    var quantidade = resultados.length;
    var porPagina = d.LIMITES.porPagina;
    var totalPaginas = Math.max(1, Math.ceil(quantidade / porPagina));
    estado.pagina = manterPagina ? Math.min(Math.max(1, estado.pagina || 1), totalPaginas) : 1;
    var pagina = resultados.slice((estado.pagina - 1) * porPagina, estado.pagina * porPagina);

    u.$('#lista-oportunidades').innerHTML = pagina.map(function (op) {
      return comp.cardOportunidade(op, { termos: termos });
    }).join('');

    u.$('#contagem-resultados').textContent = (quantidade === 1
      ? '1 oportunidade encontrada'
      : quantidade + ' oportunidades encontradas') +
      (totalPaginas > 1 ? ' · página ' + estado.pagina + ' de ' + totalPaginas : '');
    renderizarPaginacao(totalPaginas);

    var vazio = u.$('#estado-vazio');
    vazio.hidden = quantidade > 0;
    if (quantidade === 0) {
      u.$('#estado-vazio-texto').textContent = estado.termo
        ? 'Não há oportunidades com “' + estado.termo + '” para os filtros escolhidos. Tente outras palavras-chave ou remova filtros.'
        : 'Nenhuma oportunidade atende a esses filtros. Remova alguns filtros para ver mais resultados.';
    }

    renderizarChips(chips);
    escreverNaUrl();
    document.body.setAttribute('data-tempo-busca-ms', String(Math.round(window.performance.now() - inicio)));
  }

  function limparTudo() {
    estado = d.filtroPadrao();
    sincronizarControles();
    renderizar();
  }

  /* ---------- Painel de filtros no celular ---------- */
  function abrirFiltros(abrir) {
    u.$('#painel-filtros').classList.toggle('aberto', abrir);
    u.$('#fundo-filtros').hidden = !abrir;
    document.body.classList.toggle('sem-rolagem', abrir);
    if (abrir) { u.$('#fechar-filtros').focus(); } else { u.$('#abrir-filtros').focus(); }
  }

  function lerFiltrosNumericos() {
    estado.bolsaMinima = d.numeroDeFiltro(u.$('#bolsa-minima').value, d.LIMITES.bolsaFiltroMax);
    estado.cargaMaxima = d.numeroDeFiltro(u.$('#carga-maxima').value, d.LIMITES.cargaMax);
  }

  /* ---------- Eventos ---------- */
  function ligarEventos() {
    u.$('#form-busca').addEventListener('submit', function (evento) {
      evento.preventDefault();
      estado.termo = u.$('#campo-busca').value.trim();
      renderizar();
    });
    /* O "x" do campo de busca limpa o termo imediatamente. */
    u.$('#campo-busca').addEventListener('search', function () {
      if (this.value === '' && estado.termo) {
        estado.termo = '';
        renderizar();
      }
    });

    /* Os campos numéricos filtram enquanto o estudante digita. */
    u.$('#painel-filtros').addEventListener('input', function (evento) {
      if (evento.target.id === 'bolsa-minima' || evento.target.id === 'carga-maxima') {
        lerFiltrosNumericos();
        renderizar();
      }
    });

    /* Filtros são aplicados assim que mudam. */
    u.$('#painel-filtros').addEventListener('change', function (evento) {
      var el = evento.target;
      if (el.name === 'situacao' || el.name === 'remuneracao') {
        estado[el.name] = el.value;
        if (el.name === 'remuneracao' && el.value !== 'bolsa') { estado.bolsaMinima = 0; }
        sincronizarControles();
      } else if (el.id === 'bolsa-minima' || el.id === 'carga-maxima') {
        lerFiltrosNumericos();
        sincronizarControles();
      } else if (el.name === 'area' || el.name === 'turno' || el.name === 'modalidade') {
        var chave = { area: 'areas', turno: 'turnos', modalidade: 'modalidades' }[el.name];
        estado[chave] = u.$$('input[name="' + el.name + '"]:checked').map(function (x) { return x.value; });
      }
      renderizar();
    });

    u.$('#ordenacao').addEventListener('change', function () {
      estado.ordem = this.value;
      renderizar();
    });

    u.$('#lista-chips').addEventListener('click', function (evento) {
      var chip = evento.target.closest('.chip');
      if (!chip) { return; }
      removerChip(chip.getAttribute('data-tipo'), chip.getAttribute('data-valor'));
      sincronizarControles();
      renderizar();
      var proximo = u.$('#lista-chips .chip') || u.$('#campo-busca');
      proximo.focus();
    });

    u.$('#paginacao').addEventListener('click', function (evento) {
      var botao = evento.target.closest('button[data-pagina]');
      if (!botao || botao.disabled) { return; }
      estado.pagina = Number(botao.getAttribute('data-pagina'));
      renderizar(true);
      u.$('#contagem-resultados').scrollIntoView({ block: 'start' });
    });

    u.$('#limpar-todos').addEventListener('click', limparTudo);
    u.$('#limpar-vazio').addEventListener('click', limparTudo);
    u.$('#limpar-filtros-mobile').addEventListener('click', limparTudo);

    u.$('#abrir-filtros').addEventListener('click', function () { abrirFiltros(true); });
    u.$('#fechar-filtros').addEventListener('click', function () { abrirFiltros(false); });
    u.$('#ver-resultados').addEventListener('click', function () { abrirFiltros(false); });
    u.$('#fundo-filtros').addEventListener('click', function () { abrirFiltros(false); });
    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && u.$('#painel-filtros').classList.contains('aberto')) { abrirFiltros(false); }
    });
  }

  montarOpcoes();
  sincronizarControles();
  ligarEventos();
  renderizarNumeros();
  renderizar(true);
})();
