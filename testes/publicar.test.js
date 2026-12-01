/*
 * Casos de teste da funcionalidade "Publicar e gerenciar uma oportunidade"
 * (CT-P01 a CT-P11 do relatório). O CT-P12 (cancelar com confirmação) depende
 * da tela e é verificado manualmente no protótipo.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { criarAmbiente } = require('./ambiente');

test('CT-P01 publicação válida fica Aberta e aparece na vitrine pública', () => {
  const { r, d, prof, formulario, filtro } = criarAmbiente();
  const resultado = r.salvar(formulario(), prof.id);
  assert.ok(resultado.ok);
  const op = r.obterPublicada(resultado.id);
  assert.equal(d.statusDe(op), 'aberta');
  assert.ok(r.buscarPublicadas(filtro()).some((o) => o.id === resultado.id));
});

test('CT-P02 formulário vazio: nada é salvo e cada campo obrigatório tem erro', () => {
  const { d } = criarAmbiente();
  const erros = d.validar({ turnos: [] });
  assert.deepEqual(Object.keys(erros).sort(), [
    'area', 'cargaHoraria', 'descricao', 'fimInscricoes', 'inicioInscricoes', 'modalidade',
    'requisitos', 'tipoRemuneracao', 'titulo', 'turnos', 'vagas'
  ]);
});

test('CT-P03 valores fora dos limites são recusados', () => {
  const { d, formulario } = criarAmbiente();
  const erros = d.validar(formulario({ tipoRemuneracao: 'bolsa', remuneracao: '', vagas: '0', cargaHoraria: '41' }));
  assert.ok(erros.remuneracao);
  assert.ok(erros.vagas);
  assert.ok(erros.cargaHoraria);
});

test('CT-P04 término anterior ao início exibe a mensagem da US1', () => {
  const { d, formulario, dia } = criarAmbiente();
  const erros = d.validar(formulario({ inicioInscricoes: dia(5), fimInscricoes: dia(2) }));
  assert.equal(erros.fimInscricoes, 'A data de término das inscrições não pode ser anterior à data de início');
});

test('CT-P05 início igual ao término é aceito (um dia de inscrições)', () => {
  const { d, formulario, dia } = criarAmbiente();
  /* O objeto vem de outro contexto (vm), então comparamos as chaves, não o protótipo. */
  assert.deepEqual(Object.keys(d.validar(formulario({ inicioInscricoes: dia(3), fimInscricoes: dia(3) }))), []);
});

test('CT-P06 nova oportunidade com término no passado é recusada', () => {
  const { d, formulario, dia } = criarAmbiente();
  const erros = d.validar(formulario({ inicioInscricoes: dia(-5), fimInscricoes: dia(-1) }));
  assert.equal(erros.fimInscricoes, 'A data de término não pode estar no passado.');
});

test('CT-P07 professor que não é o autor não consegue editar', () => {
  const { r, outroProf, formulario, publicar } = criarAmbiente();
  const id = publicar();
  const resultado = r.salvar(formulario({ id, titulo: 'Título alterado por outro' }), outroProf.id);
  assert.equal(resultado.ok, false);
  assert.notEqual(r.obterPublicada(id).titulo, 'Título alterado por outro');
});

test('CT-P08 encerrar uma oportunidade Em breve registra a data e preserva o prazo', () => {
  const { r, d, prof, publicar, dia, hoje } = criarAmbiente();
  const id = publicar({ inicioInscricoes: dia(5), fimInscricoes: dia(15) });
  assert.ok(r.encerrar(id, prof.id).ok);
  const op = r.obterPublicada(id);
  assert.equal(d.statusDe(op), 'encerrada');
  assert.equal(op.dataEncerramento, hoje);
  assert.equal(op.fimInscricoes, dia(15));
  assert.equal(d.aceitaCandidaturas(op), false);
});

test('CT-P09 reativar com término no passado é recusado', () => {
  const { r, prof, publicar, dia } = criarAmbiente();
  const id = publicar();
  r.encerrar(id, prof.id);
  const resultado = r.reativar(id, prof.id, dia(-1));
  assert.equal(resultado.ok, false);
  assert.equal(resultado.erro, 'A nova data de término não pode estar no passado.');
});

test('CT-P10 reativar com término anterior ao início original ajusta o início para hoje', () => {
  const { r, d, prof, publicar, dia, hoje } = criarAmbiente();
  const id = publicar({ inicioInscricoes: dia(5), fimInscricoes: dia(15) });
  r.encerrar(id, prof.id);
  assert.ok(r.reativar(id, prof.id, dia(2)).ok);
  const op = r.obterPublicada(id);
  assert.equal(op.inicioInscricoes, hoje);
  assert.equal(op.fimInscricoes, dia(2));
  assert.equal(d.statusDe(op), 'aberta');
});

test('CT-P11 a situação muda sozinha: aberta no último dia, encerrada no dia seguinte', () => {
  const { d, dia } = criarAmbiente();
  const op = { inicioInscricoes: dia(-10), fimInscricoes: dia(0), encerradaManualmente: false };
  assert.equal(d.statusDe(op, dia(0)), 'aberta');
  assert.equal(d.statusDe(op, dia(1)), 'encerrada');
});

test('Edição de oportunidade vencida: aceita sem mudar o término, recusa se ele mudar para o passado', () => {
  const { r, prof, formulario, publicar, dia, u } = criarAmbiente();
  const id = publicar({ inicioInscricoes: dia(-20), fimInscricoes: dia(5) });
  /* Avança a data de referência em 10 dias: o término (daqui a 5 dias) fica no passado. */
  u.definirDataReferencia(dia(10));
  const op = r.obterPublicada(id);
  assert.ok(r.salvar(formulario({ id, titulo: 'Título corrigido', inicioInscricoes: op.inicioInscricoes, fimInscricoes: op.fimInscricoes }), prof.id).ok);
  const recusa = r.salvar(formulario({ id, inicioInscricoes: op.inicioInscricoes, fimInscricoes: dia(6) }), prof.id);
  assert.equal(recusa.ok, false);
  assert.ok(recusa.erros.fimInscricoes);
});
