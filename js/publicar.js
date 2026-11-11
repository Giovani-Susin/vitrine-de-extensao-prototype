/*
 * publicar.js — Publicar ou editar oportunidade (TelaPublicacao + ControladorPublicacao).
 * Valida no envio, mostra um resumo de erros no topo e a mensagem ao lado de cada campo.
 */
(function () {
  'use strict';

  var u = App.util;
  var d = App.dominio;
  var repo = App.repositorio;
  var comp = App.componentes;

  var usuario = App.sessao.exigirPerfil('professor');
  if (!usuario) { return; }

  var form = u.$('#form-oportunidade');
  var CAMPOS = ['titulo', 'descricao', 'requisitos', 'area', 'turnos', 'modalidade', 'cargaHoraria', 'vagas',
    'tipoRemuneracao', 'remuneracao', 'inicioInscricoes', 'fimInscricoes'];
  var ROTULOS = {
    titulo: 'Título', descricao: 'Descrição', requisitos: 'Requisitos', area: 'Área temática',
    turnos: 'Turnos', modalidade: 'Modalidade', cargaHoraria: 'Carga horária', vagas: 'Vagas',
    tipoRemuneracao: 'Remuneração', remuneracao: 'Valor da bolsa',
    inicioInscricoes: 'Início das inscrições', fimInscricoes: 'Término das inscrições'
  };

  var idEdicao = u.parametro('id');
  var original = null;
  var alterado = false;

  /* ---------- Preparação ---------- */
  function preencherSelect(id, opcoes, rotuloVazio) {
    u.$('#' + id).innerHTML = '<option value="">' + rotuloVazio + '</option>' +
      opcoes.map(function (o) { return '<option value="' + u.escaparHtml(o) + '">' + u.escaparHtml(o) + '</option>'; }).join('');
  }

  function carregarEdicao() {
    var lista = repo.listarPorResponsavel(usuario.id);
    original = lista.find(function (op) { return op.id === Number(idEdicao); }) || null;
    if (!original) {
      u.definirFlash('Oportunidade não encontrada entre as suas publicações.', 'erro');
      window.location.replace('painel.html');
      return false;
    }
    document.title = 'Editar oportunidade · Vitrine de Extensão';
    u.$('#titulo-pagina').textContent = 'Editar oportunidade';
    u.$('#subtitulo-pagina').textContent = 'As alterações aparecem para os estudantes assim que forem salvas.';
    u.$('#botao-publicar').textContent = 'Salvar alterações';

    ['titulo', 'descricao', 'requisitos', 'area', 'modalidade', 'cargaHoraria', 'vagas',
      'inicioInscricoes', 'fimInscricoes'].forEach(function (campo) {
      u.$('#' + campo).value = original[campo];
    });
    u.$$('input[name="turnos"]').forEach(function (el) { el.checked = original.turnos.indexOf(el.value) !== -1; });
    var bolsa = original.remuneracao > 0;
    u.$(bolsa ? '#rem-bolsa' : '#rem-voluntaria').checked = true;
    if (bolsa) { u.$('#remuneracao').value = original.remuneracao; }
    return true;
  }

  function sugerirDatas() {
    var hoje = u.hojeISO();
    u.$('#inicioInscricoes').value = hoje;
    u.$('#fimInscricoes').value = u.somarDias(hoje, 14);
  }

  /* ---------- Leitura do formulário ---------- */
  function coletar() {
    var tipo = u.$('input[name="tipoRemuneracao"]:checked');
    return {
      id: original ? original.id : null,
      titulo: u.$('#titulo').value,
      descricao: u.$('#descricao').value,
      requisitos: u.$('#requisitos').value,
      area: u.$('#area').value,
      turnos: u.$$('input[name="turnos"]:checked').map(function (el) { return el.value; }),
      modalidade: u.$('#modalidade').value,
      cargaHoraria: u.$('#cargaHoraria').value,
      vagas: u.$('#vagas').value,
      tipoRemuneracao: tipo ? tipo.value : '',
      remuneracao: u.$('#remuneracao').value,
      inicioInscricoes: u.$('#inicioInscricoes').value,
      fimInscricoes: u.$('#fimInscricoes').value
    };
  }

  /* ---------- Feedback visual ---------- */
  function elementoDoCampo(campo) {
    if (campo === 'tipoRemuneracao') { return u.$('#rem-voluntaria'); }
    if (campo === 'turnos') { return u.$('#turno-0'); }
    return u.$('#' + campo);
  }

  function marcarErro(campo, mensagem) {
    var erro = u.$('#erro-' + campo);
    if (erro) { erro.textContent = mensagem || ''; }
    var alvo = u.$('#' + campo);
    if (alvo) {
      alvo.classList.toggle('invalido', Boolean(mensagem));
      if (mensagem) { alvo.setAttribute('aria-invalid', 'true'); } else { alvo.removeAttribute('aria-invalid'); }
    }
  }

  function limparErros() {
    CAMPOS.forEach(function (c) { marcarErro(c, ''); });
    u.$('#resumo-erros').hidden = true;
  }

  function mostrarErros(erros) {
    limparErros();
    var itens = CAMPOS.filter(function (c) { return erros[c]; });
    itens.forEach(function (c) { marcarErro(c, erros[c]); });
    u.$('#lista-erros').innerHTML = itens.map(function (c) {
      return '<li><a href="#' + elementoDoCampo(c).id + '" data-campo="' + c + '"><strong>' + ROTULOS[c] + ':</strong> ' +
        u.escaparHtml(erros[c]) + '</a></li>';
    }).join('');
    var resumo = u.$('#resumo-erros');
    resumo.hidden = false;
    resumo.focus();
    resumo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function atualizarContadores() {
    u.$('#contador-titulo').textContent = u.$('#titulo').value.length + '/' + d.LIMITES.titulo;
    u.$('#contador-titulo').classList.toggle('excedido', u.$('#titulo').value.length > d.LIMITES.titulo);
    u.$('#contador-descricao').textContent = u.$('#descricao').value.length + '/' + d.LIMITES.descricaoMax;
  }

  function atualizarBolsa() {
    var bolsa = u.$('#rem-bolsa').checked;
    u.$('#campo-bolsa').hidden = !bolsa;
    if (!bolsa) { marcarErro('remuneracao', ''); }
  }

  function atualizarDuracao() {
    var inicio = u.$('#inicioInscricoes').value;
    var fim = u.$('#fimInscricoes').value;
    var el = u.$('#duracao');
    if (!u.dataValida(inicio) || !u.dataValida(fim) || inicio > fim) {
      el.textContent = '';
      return;
    }
    var dias = u.diasEntre(inicio, fim) + 1;
    el.textContent = 'Inscrições abertas por ' + dias + (dias === 1 ? ' dia' : ' dias') +
      ' (' + u.formatarData(inicio) + ' a ' + u.formatarData(fim) + ').';
  }

  function atualizarPrevia() {
    var dados = coletar();
    var previa = {
      id: 0,
      titulo: dados.titulo.trim(),
      descricao: dados.descricao.trim(),
      area: dados.area,
      turnos: dados.turnos,
      modalidade: dados.modalidade,
      cargaHoraria: Number(dados.cargaHoraria) || 0,
      remuneracao: dados.tipoRemuneracao === 'bolsa' ? Number(dados.remuneracao) || 0 : 0,
      inicioInscricoes: u.dataValida(dados.inicioInscricoes) ? dados.inicioInscricoes : u.hojeISO(),
      fimInscricoes: u.dataValida(dados.fimInscricoes) ? dados.fimInscricoes : u.hojeISO(),
      responsavelId: usuario.id,
      encerradaManualmente: original ? original.encerradaManualmente : false,
      dataEncerramento: original ? original.dataEncerramento : null
    };
    u.$('#previa-card').innerHTML = comp.cardOportunidade(previa, { semLink: true });
  }

  function aoAlterar(evento) {
    alterado = true;
    var campo = evento.target.name;
    if (campo) {
      marcarErro(campo, '');
      if (campo === 'inicioInscricoes' || campo === 'fimInscricoes') {
        marcarErro('inicioInscricoes', '');
        marcarErro('fimInscricoes', '');
      }
    }
    atualizarContadores();
    atualizarBolsa();
    atualizarDuracao();
    atualizarPrevia();
  }

  /* ---------- Ações ---------- */
  function publicar(evento) {
    evento.preventDefault();
    var dados = coletar();
    var erros = d.validar(dados, { fimOriginal: original ? original.fimInscricoes : null });
    if (Object.keys(erros).length) {
      mostrarErros(erros);
      return;
    }
    var resultado = repo.salvar(dados, usuario.id);
    if (!resultado.ok) {
      if (resultado.erros) { mostrarErros(resultado.erros); } else { u.toast(resultado.erro, 'erro'); }
      return;
    }
    alterado = false;
    u.definirFlash(resultado.criada ? 'Oportunidade publicada! Ela já aparece na busca.' : 'Alterações salvas.', 'sucesso');
    window.location.href = 'oportunidade.html?id=' + resultado.id;
  }

  function cancelar() {
    var destino = original ? 'oportunidade.html?id=' + original.id : 'painel.html';
    if (!alterado) {
      window.location.href = destino;
      return;
    }
    u.confirmar({
      titulo: original ? 'Descartar alterações?' : 'Cancelar publicação?',
      texto: original
        ? 'As alterações feitas não serão salvas.'
        : 'Os dados preenchidos serão descartados e a oportunidade não será publicada.',
      cancelar: 'Continuar editando',
      confirmar: 'Descartar',
      perigo: true
    }).then(function (sim) {
      if (sim) {
        alterado = false;
        window.location.href = destino;
      }
    });
  }

  /* ---------- Início ---------- */
  preencherSelect('area', d.AREAS, 'Selecione a área');
  u.$('#opcoes-turno').innerHTML = d.TURNOS.map(function (t, i) {
    return '<label class="opcao-turno" for="turno-' + i + '"><input type="checkbox" id="turno-' + i +
      '" name="turnos" value="' + t + '"><span>' + t + '</span></label>';
  }).join('');
  preencherSelect('modalidade', d.MODALIDADES, 'Selecione a modalidade');

  if (idEdicao) {
    if (!carregarEdicao()) { return; }
  } else {
    sugerirDatas();
  }

  form.addEventListener('input', aoAlterar);
  form.addEventListener('change', aoAlterar);
  form.addEventListener('submit', publicar);
  u.$('#botao-cancelar').addEventListener('click', cancelar);
  u.$('#lista-erros').addEventListener('click', function (evento) {
    var link = evento.target.closest('a');
    if (!link) { return; }
    evento.preventDefault();
    var alvo = elementoDoCampo(link.getAttribute('data-campo'));
    alvo.focus();
    alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  window.addEventListener('beforeunload', function (evento) {
    if (alterado) { evento.preventDefault(); evento.returnValue = ''; }
  });

  atualizarContadores();
  atualizarBolsa();
  atualizarDuracao();
  atualizarPrevia();
})();
