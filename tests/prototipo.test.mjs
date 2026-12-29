import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
await import('../tela/leitor.js');
const { parse } = globalThis.LeitorTreino;
const source = readFileSync(new URL('../prototipo/treinos/duplas-clean-jerk.txt', import.meta.url), 'utf8');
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
  assert.deepEqual(by(w, 'wod').groups[0].items[0], { qty: '400 m', name: 'Run', detail: '', sub: ['Linha livre qualquer'] });
  assert.deepEqual(by(w, 'wod').groups[0].items[0].sub, ['Linha livre qualquer']);
  assert.deepEqual(by(w, 'adaptations').movements[0].values, { RX: '400 m', INT: '400 m', SC: '200 m' });
});
const file = (id) => parse(readFileSync(new URL(`../prototipo/treinos/${id}.txt`, import.meta.url), 'utf8'));
test('sequência decrescente vira a etiqueta do movimento, ou título quando há vários', () => {
  const one = by(file('snatch-double-unders'), 'wod');
  assert.deepEqual(one.groups.flatMap((g) => g.items.map((i) => [i.qty, i.name])),
    [['50-40-30-20-10', 'Double Unders'], ['5-4-3-2-1', 'Power Snatch']]);
  const many = by(parse('WOD\nFOR TIME\n21-15-9\nThrusters (43/30 kg)\nPull-Ups\nTime Cap: 8\''), 'wod');
  assert.deepEqual(many.groups.map((g) => [g.title, g.items.map((i) => [i.name, i.detail])]),
    [['21-15-9', [['Thrusters', '43/30 kg'], ['Pull-Ups', '']]]]);
});
test('técnica com descanso e score entre parênteses, aquecimento em sequência', () => {
  const w = file('snatch-double-unders');
  assert.deepEqual(by(w, 'skill').kpis, [{ title: 'Rest', value: '1:00 b/t Sets' }, { title: 'Score', value: 'Heaviest Set' }]);
  assert.deepEqual(by(w, 'warmup').groups.map((g) => [g.title, g.notes, g.items.length]),
    [['', [], 1], ['Then into... 2 ROUNDS', ['With Empty Barbell'], 7]]);
  assert.equal(by(w, 'accessory').groups[0].items.length, 4);
});
test('linha em branco separa blocos; "A CADA 5 MINUTOS: ..." abre um bloco', () => {
  assert.deepEqual(by(file('appa'), 'wod').groups.map((g) => g.items.length), [3, 3]);
  const g = by(file('trick-or-treat'), 'wod').groups;
  assert.deepEqual([g.length, g[1].title, g[1].items[0].qty], [2, 'A CADA 5 MINUTOS', '100 m']);
});
test('Hyrox: azul, quatro blocos e frases fora dos movimentos', () => {
  const w = file('hyrox-8-sets'), wod = by(w, 'wod');
  assert.equal(w.mode, 'hybrid');
  assert.deepEqual(wod.formats, ['8 SETS', 'EVERY 5:00']);
  assert.deepEqual(wod.intro, ['4 minutos de execução + 1 minuto de descanso.']);
  assert.deepEqual(wod.groups.map((g) => [g.title, g.items.length]), [['BLOCO 1', 2], ['BLOCO 2', 2], ['BLOCO 3', 2], ['BLOCO 4', 1]]);
  assert.deepEqual(wod.notes, ['Completar 2 passagens pelos 4 blocos, respeitando a ordem dos exercícios.']);
  assert.deepEqual(by(w, 'adaptations').categories, ['RX', 'INT', 'SC']);
  assert.equal(by(w, 'adaptations').movements.length, 6);
});

test('"CROSSFIT | ..." depois da técnica abre o WOD mesmo sem a linha Wod', () => {
  const w = parse('Aquecimento\n10 Air Squats\n\ntecnica\n"Heavy Clean"\n\n"CROSSFIT | WOD PRINCIPAL\nAMRAP 10\'\n- 5 Burpees"');
  assert.deepEqual(w.sections.map((s) => s.kind), ['warmup', 'skill', 'wod']);
  assert.equal(by(w, 'skill').title, 'Heavy Clean');
  assert.deepEqual([by(w, 'wod').title, by(w, 'wod').formats], ['WOD PRINCIPAL', ["AMRAP 10'"]]);
});
