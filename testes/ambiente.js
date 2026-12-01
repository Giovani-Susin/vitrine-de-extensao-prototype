/*
 * ambiente.js — carrega as regras do protótipo (util.js, dominio.js e repositorio.js)
 * fora do navegador, com um localStorage em memória. Cada chamada cria um ambiente
 * novo e isolado, com os dados de exemplo do protótipo.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PASTA_JS = path.join(__dirname, '..', 'js', 'shared');

function armazenamento() {
  const dados = {};
  return {
    getItem: (k) => (k in dados ? dados[k] : null),
    setItem: (k, v) => { dados[k] = String(v); },
    removeItem: (k) => { delete dados[k]; }
  };
}

function criarAmbiente() {
  const contexto = { console, URLSearchParams, Date, JSON, Math, setTimeout };
  contexto.window = {
    localStorage: armazenamento(),
    sessionStorage: armazenamento(),
    location: { search: '' },
    setTimeout
  };
  vm.createContext(contexto);
  vm.runInContext('var window = this.window; window.App = {}; var App = window.App;', contexto);
  for (const arquivo of ['util.js', 'dominio.js', 'repositorio.js']) {
    vm.runInContext(fs.readFileSync(path.join(PASTA_JS, arquivo), 'utf8'), contexto, { filename: arquivo });
  }

  const { util: u, dominio: d, repositorio: r } = contexto.window.App;
  const hoje = u.hojeISO();
  const dia = (n) => u.somarDias(hoje, n);
  const usuarios = r.listarUsuarios();
  const prof = usuarios.find((x) => x.perfil === 'professor');
  const outroProf = usuarios.find((x) => x.perfil === 'professor' && x.id !== prof.id);
  const aluno = usuarios.find((x) => x.perfil === 'aluno');

  /* Formulário válido: início hoje, término em 10 dias. */
  const formulario = (extra) => Object.assign({
    titulo: 'Oficina de lógica nas escolas',
    descricao: 'Visitas semanais a escolas públicas com atividades de lógica para crianças.',
    requisitos: 'Nenhum requisito específico',
    area: d.AREAS[0],
    turnos: ['Tarde'],
    modalidade: 'Presencial',
    cargaHoraria: '8',
    vagas: '4',
    tipoRemuneracao: 'voluntaria',
    remuneracao: '',
    inicioInscricoes: dia(0),
    fimInscricoes: dia(10)
  }, extra || {});

  const publicar = (extra) => {
    const resultado = r.salvar(formulario(extra), prof.id);
    if (!resultado.ok) { throw new Error('Falha ao publicar: ' + JSON.stringify(resultado)); }
    return resultado.id;
  };

  const filtro = (extra) => Object.assign(d.filtroPadrao(), extra || {});
  const ids = (lista) => lista.map((o) => o.id).sort((a, b) => a - b);

  return { u, d, r, hoje, dia, prof, outroProf, aluno, formulario, publicar, filtro, ids };
}

module.exports = { criarAmbiente };
