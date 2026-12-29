import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
await import('../prototipo/leitor.js');
const { parse } = globalThis.LeitorTreino;
const source = readFileSync(new URL('../prototipo/treino.txt', import.meta.url), 'utf8');
const by = (w, kind) => w.sections.find((s) => s.kind === kind);

test('texto vira aquecimento, técnica, WOD, regras e adaptações', () => {
  const w = parse(source);
  assert.deepEqual(w.sections.map((s) => s.kind), ['warmup', 'skill', 'wod', 'rules', 'adaptations']);
  assert.equal(w.mode, 'crossfit');
  assert.deepEqual(by(w, 'warmup').groups.map((g) => [g.title, g.notes, g.items.length]),
    [['2 ROUNDS', [], 3], ['Then Into...', ['PVC or Empty Barbell'], 5]]);
  assert.equal(by(w, 'skill').title, 'Heavy 1-Rep Clean & Jerk');
  assert.deepEqual(by(w, 'wod').formats, ['TEAMS OF 2', "AMRAP 10'"]);
  assert.deepEqual(by(w, 'wod').groups.map((g) => [g.title, g.items]), [
    ['', [{ qty: 'Max', name: 'Power Clean & Jerks', detail: '60/43 kg' }]],
    ['A CADA QUEBRA OU TROCA DE ATLETA', [{ qty: '5', name: 'Burpees Over the Bar', detail: 'Sync 2' }]],
  ]);
  assert.deepEqual(by(w, 'wod').kpis, [{ title: 'Score', value: 'Total de Power Clean & Jerks' }]);
  assert.equal(by(w, 'rules').notes.length, 6);
});
test('adaptações preservam cargas e ordem das categorias', () => {
  const a = by(parse(source), 'adaptations');
  assert.deepEqual(a.categories, ['RX+', 'RX', 'INT', 'SC', 'INI']);
  assert.deepEqual(a.movements[0].values, { 'RX+': '60/43 kg', RX: '50/35 kg', INT: '40/28 kg', SC: '30/21 kg', INI: '20/15 kg' });
  assert.equal(a.movements[1].values.SC, '5 Burpees Over the Bar com passagem caminhando');
  assert.deepEqual(a.notes, ['Todas as categorias executam os burpees em Sync 2.']);
});
test('categorias agrupadas e linha desconhecida não se perdem', () => {
  const w = parse('WOD:\nHYBRID RUN | Terça\nFOR TIME\n400 m Run\nLinha livre qualquer\nTime Cap: 20\'\nAdaptações\nRun\nRX / INT: 400 m | SC: 200 m');
  assert.equal(w.mode, 'hybrid');
  assert.deepEqual(by(w, 'wod').groups[0].items[0], { qty: '400 m', name: 'Run', detail: '' });
  assert.deepEqual(by(w, 'wod').groups[0].notes, ['Linha livre qualquer']);
  assert.deepEqual(by(w, 'adaptations').movements[0].values, { RX: '400 m', INT: '400 m', SC: '200 m' });
});
