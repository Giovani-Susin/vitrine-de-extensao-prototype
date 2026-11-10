/*
 * util.js — funções utilitárias reutilizadas por todas as páginas.
 * Datas, formatação, texto, acesso seguro ao armazenamento, toasts e diálogos.
 */
window.App = window.App || {};

App.util = (function () {
  'use strict';

  var CHAVE_DATA_REF = 'vitrine.dataReferencia';
  var CHAVE_FLASH = 'vitrine.flash';
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  /* ---------- Armazenamento (pode falhar em janela anônima) ---------- */
  var memoria = {};

  function ler(store, chave) {
    try {
      var valor = store.getItem(chave);
      return valor === null && chave in memoria ? memoria[chave] : valor;
    } catch (e) {
      return chave in memoria ? memoria[chave] : null;
    }
  }

  function gravar(store, chave, valor) {
    if (valor === null) {
      delete memoria[chave];
    } else {
      memoria[chave] = valor;
    }
    try {
      if (valor === null) {
        store.removeItem(chave);
      } else {
        store.setItem(chave, valor);
      }
    } catch (e) {
      /* Sem armazenamento: o valor fica só em memória nesta página. */
    }
  }

  function lerLocal(chave) { return ler(window.localStorage, chave); }
  function gravarLocal(chave, valor) { gravar(window.localStorage, chave, valor); }
  function lerSessao(chave) { return ler(window.sessionStorage, chave); }
  function gravarSessao(chave, valor) { gravar(window.sessionStorage, chave, valor); }

  /* ---------- Datas (sempre ISO aaaa-mm-dd, sem fuso) ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }

  function paraISO(data) {
    return data.getFullYear() + '-' + pad(data.getMonth() + 1) + '-' + pad(data.getDate());
  }

  function deISO(iso) {
    var p = String(iso).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function hojeReal() { return paraISO(new Date()); }

  /* Data usada pelas regras. Pode ser simulada pelo rodapé para demonstrações. */
  function hojeISO() { return lerLocal(CHAVE_DATA_REF) || hojeReal(); }

  function definirDataReferencia(iso) { gravarLocal(CHAVE_DATA_REF, iso || null); }

  function usandoDataSimulada() { return Boolean(lerLocal(CHAVE_DATA_REF)); }

  function somarDias(iso, dias) {
    var d = deISO(iso);
    d.setDate(d.getDate() + dias);
    return paraISO(d);
  }

  function diasEntre(isoA, isoB) {
    return Math.round((deISO(isoB) - deISO(isoA)) / 86400000);
  }

  function dataValida(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) { return false; }
    return paraISO(deISO(iso)) === iso;
  }

  function formatarData(iso) {
    if (!iso) { return ''; }
    var p = iso.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function formatarDataCurta(iso) {
    var d = deISO(iso);
    return d.getDate() + ' ' + MESES[d.getMonth()];
  }

  /* ---------- Texto ---------- */
  function formatarMoeda(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function normalizar(texto) {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim();
  }

  function separarTermos(texto) {
    return normalizar(texto).split(/\s+/).filter(Boolean);
  }

  function escaparHtml(texto) {
    var mapa = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(texto === null || texto === undefined ? '' : texto).replace(/[&<>"']/g, function (c) {
      return mapa[c];
    });
  }

  /* Destaca os termos buscados com <mark>, ignorando acentos e maiúsculas. */
  function destacar(texto, termos) {
    var original = Array.from(String(texto || ''));
    if (!termos || !termos.length) { return escaparHtml(texto); }
    var normal = original.map(function (c) { return normalizar(c) || c; });
    if (normal.some(function (c) { return c.length !== 1; })) { return escaparHtml(texto); }
    var alvo = normal.join('');
    var marcado = new Array(original.length).fill(false);
    termos.forEach(function (termo) {
      var inicio = alvo.indexOf(termo);
      while (termo && inicio !== -1) {
        for (var i = inicio; i < inicio + termo.length; i++) { marcado[i] = true; }
        inicio = alvo.indexOf(termo, inicio + termo.length);
      }
    });
    var html = '';
    var aberto = false;
    original.forEach(function (c, i) {
      if (marcado[i] && !aberto) { html += '<mark>'; aberto = true; }
      if (!marcado[i] && aberto) { html += '</mark>'; aberto = false; }
      html += escaparHtml(c);
    });
    return aberto ? html + '</mark>' : html;
  }

  function iniciais(nome) {
    return String(nome || '')
      .replace(/^(Profa?\.)\s+/i, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (p) { return p.charAt(0).toUpperCase(); })
      .join('');
  }

  /* ---------- DOM ---------- */
  function $(seletor, raiz) { return (raiz || document).querySelector(seletor); }

  function $$(seletor, raiz) {
    return Array.prototype.slice.call((raiz || document).querySelectorAll(seletor));
  }

  function parametro(nome) { return new URLSearchParams(window.location.search).get(nome); }

  /* ---------- Avisos rápidos (toasts) ---------- */
  function toast(mensagem, tipo) {
    var area = $('#area-toasts');
    if (!area) {
      area = document.createElement('div');
      area.id = 'area-toasts';
      area.className = 'area-toasts';
      area.setAttribute('role', 'status');
      area.setAttribute('aria-live', 'polite');
      document.body.appendChild(area);
    }
    var item = document.createElement('div');
    item.className = 'toast toast-' + (tipo || 'info');
    item.textContent = mensagem;
    area.appendChild(item);
    window.setTimeout(function () { item.classList.add('saindo'); }, 4200);
    window.setTimeout(function () { item.remove(); }, 4600);
  }

  /* Mensagem que sobrevive a um redirecionamento e aparece na próxima página. */
  function definirFlash(mensagem, tipo) {
    gravarSessao(CHAVE_FLASH, JSON.stringify({ mensagem: mensagem, tipo: tipo || 'sucesso' }));
  }

  function exibirFlash() {
    var bruto = lerSessao(CHAVE_FLASH);
    if (!bruto) { return; }
    gravarSessao(CHAVE_FLASH, null);
    try {
      var flash = JSON.parse(bruto);
      toast(flash.mensagem, flash.tipo);
    } catch (e) { /* ignora flash corrompido */ }
  }

  /* ---------- Diálogo de confirmação reutilizável ---------- */
  var dialogo = null;

  function criarDialogo() {
    dialogo = document.createElement('dialog');
    dialogo.className = 'dialogo';
    dialogo.innerHTML =
      '<form method="dialog" class="dialogo-conteudo">' +
      '<h2 class="dialogo-titulo"></h2>' +
      '<p class="dialogo-texto"></p>' +
      '<div class="dialogo-acoes">' +
      '<button type="submit" value="nao" class="botao botao-secundario" data-papel="cancelar"></button>' +
      '<button type="submit" value="sim" class="botao" data-papel="confirmar"></button>' +
      '</div></form>';
    document.body.appendChild(dialogo);
  }

  function confirmar(opcoes) {
    if (!dialogo) { criarDialogo(); }
    $('.dialogo-titulo', dialogo).textContent = opcoes.titulo;
    $('.dialogo-texto', dialogo).textContent = opcoes.texto;
    $('[data-papel="cancelar"]', dialogo).textContent = opcoes.cancelar || 'Cancelar';
    var botaoConfirmar = $('[data-papel="confirmar"]', dialogo);
    botaoConfirmar.textContent = opcoes.confirmar || 'Confirmar';
    botaoConfirmar.className = 'botao ' + (opcoes.perigo ? 'botao-perigo' : 'botao-primario');
    /* Usa "submit" e "cancel" (síncronos) em vez de "close", que alguns navegadores atrasam. */
    return new Promise(function (resolver) {
      var form = $('form', dialogo);
      function finalizar(valor) {
        form.removeEventListener('submit', aoEnviar);
        dialogo.removeEventListener('cancel', aoCancelar);
        resolver(valor);
      }
      function aoEnviar(evento) { finalizar(Boolean(evento.submitter) && evento.submitter.value === 'sim'); }
      function aoCancelar() { finalizar(false); }
      form.addEventListener('submit', aoEnviar);
      dialogo.addEventListener('cancel', aoCancelar);
      dialogo.showModal();
    });
  }

  return {
    lerLocal: lerLocal,
    gravarLocal: gravarLocal,
    lerSessao: lerSessao,
    gravarSessao: gravarSessao,
    paraISO: paraISO,
    deISO: deISO,
    hojeReal: hojeReal,
    hojeISO: hojeISO,
    definirDataReferencia: definirDataReferencia,
    usandoDataSimulada: usandoDataSimulada,
    somarDias: somarDias,
    diasEntre: diasEntre,
    dataValida: dataValida,
    formatarData: formatarData,
    formatarDataCurta: formatarDataCurta,
    formatarMoeda: formatarMoeda,
    normalizar: normalizar,
    separarTermos: separarTermos,
    escaparHtml: escaparHtml,
    destacar: destacar,
    iniciais: iniciais,
    $: $,
    $$: $$,
    parametro: parametro,
    toast: toast,
    definirFlash: definirFlash,
    exibirFlash: exibirFlash,
    confirmar: confirmar
  };
})();
