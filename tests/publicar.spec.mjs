import { test, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { readWorkout, render } from '../scripts/publicar/treino.mjs';

test('prévia do agente usa a tela da TV e acusa linha que não cabe', async ({}, info) => {
  const text = readFileSync(new URL('../prototipo/treinos/snatch-double-unders.txt', import.meta.url), 'utf8');
  const out = info.outputPath('previa');
  const ok = await render(readWorkout({ date: '2026-12-31', text }), out);
  expect(ok.labels.slice(0, 4)).toEqual(['Aquecimento', 'Técnica', 'WOD', 'Adaptações']);
  expect([ok.tight, ok.missing]).toEqual([[], []]);
  expect(existsSync(out + '/previa.png')).toBe(true);
  const long = await render(readWorkout({ date: '2026-12-31', text: 'WOD\nFOR TIME\n10 ' + 'Burpee'.repeat(60) }), out);
  expect(long.tight).toEqual(['WOD']);
});
