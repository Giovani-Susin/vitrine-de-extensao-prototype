/*
 * Casos de teste da funcionalidade "Buscar e filtrar oportunidades"
 * (CT-B01 a CT-B11 do relatório).
 *
 * Massa de teste: cinco oportunidades com o termo "Robótica zebralab" no título.
 *   A: tarde, presencial, 8 h, voluntária, Aberta
 *   B: manhã, presencial, 12 h, voluntária, Aberta
 *   C: tarde, remota, 6 h, bolsa de R$ 800, Aberta
 *   D: tarde, presencial, bolsa de R$ 500, Em breve
 *   E: tarde, presencial, Encerrada manualmente
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { criarAmbiente } = require('./ambiente');

const MARCA = 'zebralab';

function cenario() {
  const amb = criarAmbiente();
  const { publicar, r, prof, dia } = amb;
  const A = publicar({ titulo: 'Robótica ' + MARCA, turnos: ['Tarde'], modalidade: 'Presencial', cargaHoraria: '8' });
  const B = publicar({ titulo: 'Robótica ' + MARCA, turnos: ['Manhã'], modalidade: 'Presencial', cargaHoraria: '12' });
  const C = publicar({ titulo: 'Robótica ' + MARCA, turnos: ['Tarde'], modalidade: 'Remota', tipoRemuneracao: 'bolsa', remuneracao: '800', cargaHoraria: '6' });
  const D = publicar({ titulo: 'Robótica ' + MARCA, turnos: ['Tarde'], modalidade: 'Presencial', tipoRemuneracao: 'bolsa', remuneracao: '500', inicioInscricoes: dia(4), fimInscricoes: dia(20) });
  const E = publicar({ titulo: 'Robótica ' + MARCA, turnos: ['Tarde'], modalidade: 'Presencial' });
  r.encerrar(E, prof.id);
  return Object.assign(amb, { A, B, C, D, E });
}

test('CT-B01 busca combinada: termo sem acento e em maiúsculas + turno + modalidade', () => {
  const { r, filtro, ids, A } = cenario();
  const resultado = r.buscarPublicadas(filtro({ termo: 'ROBOTICA ' + MARCA, turnos: ['Tarde'], modalidades: ['Presencial'] }));
  assert.deepEqual(ids(resultado), [A]);
});

test('CT-B02 remover um filtro mantém os demais', () => {
  const { r, filtro, ids, A, C } = cenario();
  assert.deepEqual(ids(r.buscarPublicadas(filtro({ termo: MARCA, turnos: ['Tarde'] }))), [A, C]);
});

test('CT-B03 limpar todos volta à listagem padrão (só Abertas)', () => {
  const { r, d, ids } = cenario();
  const padrao = r.buscarPublicadas(d.filtroPadrao());
  assert.ok(padrao.length > 0);
  assert.ok(padrao.every((o) => d.statusDe(o) === 'aberta'));
});

test('CT-B04 termo inexistente não retorna resultados', () => {
  const { r, filtro } = cenario();
  assert.equal(r.buscarPublicadas(filtro({ termo: 'termoquenaoexiste123' })).length, 0);
});

test('CT-B05 Em breve e Encerradas só aparecem pelo filtro de situação', () => {
  const { r, filtro, ids, A, B, C, D, E } = cenario();
  const padrao = ids(r.buscarPublicadas(filtro({ termo: MARCA })));
  assert.deepEqual(padrao, [A, B, C]);
  assert.deepEqual(ids(r.buscarPublicadas(filtro({ termo: MARCA, situacao: 'todas' }))), [A, B, C, D, E]);
});

test('CT-B06 bolsa com valor mínimo', () => {
  const { r, filtro, ids, C } = cenario();
  const resultado = r.buscarPublicadas(filtro({ termo: MARCA, situacao: 'todas', remuneracao: 'bolsa', bolsaMinima: 700 }));
  assert.deepEqual(ids(resultado), [C]);
});

test('CT-B07 limite de carga horária inclui o valor exato', () => {
  const { r, filtro, ids, A, C } = cenario();
  assert.deepEqual(ids(r.buscarPublicadas(filtro({ termo: MARCA, cargaMaxima: 8 }))), [A, C]);
});

test('CT-B08 trocar a ordenação não muda o conjunto de resultados', () => {
  const { r, filtro, ids } = cenario();
  const conjuntos = ['prazo', 'recentes', 'carga', 'titulo']
    .map((ordem) => ids(r.buscarPublicadas(filtro({ termo: MARCA, situacao: 'todas', ordem }))));
  conjuntos.forEach((c) => assert.deepEqual(c, conjuntos[0]));
});

test('CT-B09 oportunidade encerrada continua visível, sem candidatura', () => {
  const { r, d, filtro, E } = cenario();
  const op = r.obterPublicada(E);
  assert.ok(op);
  assert.equal(d.statusDe(op), 'encerrada');
  assert.equal(d.aceitaCandidaturas(op), false);
  assert.ok(r.buscarPublicadas(filtro({ termo: MARCA, situacao: 'encerradas' })).some((o) => o.id === E));
});

test('CT-B10 candidatura a uma oportunidade encerrada é recusada', () => {
  const { r, aluno, E } = cenario();
  const resultado = r.candidatar(E, aluno.id, 'Tenho interesse.');
  assert.equal(resultado.ok, false);
  assert.equal(resultado.erro, 'O prazo de inscrição desta oportunidade terminou. Sua candidatura não foi enviada.');
});

test('CT-B11 prazo termina com a página aberta: candidatura recusada e oportunidade continua visível', () => {
  const { r, d, u, aluno, publicar, dia } = cenario();
  const F = publicar({ titulo: 'Robótica ' + MARCA + ' último dia', inicioInscricoes: dia(-3), fimInscricoes: dia(0) });
  assert.equal(d.statusDe(r.obterPublicada(F)), 'aberta');
  u.definirDataReferencia(dia(1)); /* o dia vira */
  const resultado = r.candidatar(F, aluno.id, 'Tenho interesse.');
  assert.equal(resultado.ok, false);
  const op = r.obterPublicada(F);
  assert.ok(op);
  assert.equal(d.statusDe(op), 'encerrada');
});
