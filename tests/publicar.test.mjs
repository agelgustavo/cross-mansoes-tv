import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// "GitHub" de mentira numa pasta temporária: nenhum teste toca na produção.
const dir = mkdtempSync(join(tmpdir(), 'publicar-'));
const bare = join(dir, 'remoto.git'), seed = join(dir, 'seed'), branch = 'workout-content-production';
Object.assign(process.env, { MANSOES_REMOTE: bare, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' });
const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const image = { date: '2026-11-02', mode: 'crossfit', title: 'Arte', revision: 'r1', approvedBy: 'x', pages: [{ id: 'a', title: 'WOD', path: `media/${'a'.repeat(64)}.png` }] };
git(dir, 'init', '-q', '--bare', bare);
git(dir, 'init', '-q', '-b', branch, seed);
writeFileSync(join(seed, 'catalog.json'), JSON.stringify({ version: 1, environment: 'production', workouts: { '2026-11-02/crossfit': image } }));
writeFileSync(join(seed, 'outro.txt'), 'fica');
git(seed, 'add', '.'); git(seed, 'commit', '-qm', 'inicio'); git(seed, 'push', '-q', bare, branch);

const { readWorkout, readBranch, codeOf, publish, undo } = await import('../scripts/publicar/treino.mjs');
const text = readFileSync(new URL('../prototipo/treinos/momo.txt', import.meta.url), 'utf8');
const entry = (key) => readBranch(branch).json('catalog.json').workouts[key];

test('modalidade e título saem do texto; data inválida e modalidade trocada são recusadas', () => {
  const w = readWorkout({ date: '2026-12-31', text });
  assert.equal(w.mode, 'hybrid');
  assert.match(w.title, /momo/i);
  assert.throws(() => readWorkout({ date: '2026-02-30', text }), /inválida/);
  assert.throws(() => readWorkout({ date: '2026-12-31', mode: 'crossfit', text }), /Hybrid/);
  assert.throws(() => readWorkout({ date: '2026-12-31', text: ' ' }), /vazio/);
});
test('publica só o que foi conferido, preserva os outros treinos e desfaz', () => {
  const w = readWorkout({ date: '2026-12-31', text }), key = '2026-12-31/hybrid', code = codeOf(w, null);
  assert.throws(() => publish({ ...w, text: w.text + ' x' }, code, branch, 'coach'), /mudou/);
  assert.equal(entry(key), undefined);
  const { revision } = publish(w, code, branch, 'coach');
  assert.deepEqual([entry(key).text, entry(key).format, entry(key).revision, entry(key).approvedBy], [w.text, 'text', revision, 'coach']);
  assert.deepEqual(entry('2026-11-02/crossfit'), image);
  assert.equal(git(dir, '--git-dir', bare, 'show', `${branch}:outro.txt`), 'fica');
  const draft = readBranch(branch).json('drafts/2026-12-31-hybrid.json');
  assert.deepEqual([draft.script, draft.publishedRevision], [w.text, revision]);
  // O mesmo código não serve duas vezes: o dia já mudou.
  assert.throws(() => publish(w, code, branch, 'coach'), /mudou/);
  undo('2026-12-31', 'hybrid', branch);
  assert.equal(entry(key), undefined);
});
test('substituir uma arte e desfazer devolve a arte; o que não veio daqui não é desfeito', () => {
  assert.throws(() => undo('2026-11-02', 'crossfit', branch), /não foi publicada por aqui/);
  const w = readWorkout({ date: '2026-11-02', text: 'WOD\nFOR TIME\n10 Air Squats' });
  assert.throws(() => publish(w, codeOf(w, null), branch, 'coach'), /mudou/);
  publish(w, codeOf(w, image), branch, 'coach');
  assert.equal(entry('2026-11-02/crossfit').format, 'text');
  undo('2026-11-02', 'crossfit', branch);
  assert.deepEqual(entry('2026-11-02/crossfit'), image);
});
