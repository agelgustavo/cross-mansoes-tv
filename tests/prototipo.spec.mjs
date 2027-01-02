import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL(`../prototipo/treinos/${f}`, import.meta.url), 'utf8');
const list = JSON.parse(read('index.json'));
const source = read('duplas-clean-jerk.txt');
// Sem acento e sem traço solto: "tecnica" e "-Rest ... Sets-" valem como na tela.
const words = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(^|\s)-+|-+(?=\s|$)/g, ' ').match(/[\p{L}\p{N}+/'&-]+/gu).filter((w) => /[\p{L}\p{N}]/u.test(w));

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.goto('/prototipo/#duplas-clean-jerk');
  await expect(page.locator('body')).toHaveClass(/ready/);
});
test.afterEach(({ page }) => expect(page.errors).toEqual([]));

for (const [id] of list) test(`${id}: todas as palavras aparecem, nada é cortado e a letra é grande`, async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/prototipo/#' + id);
  await expect(page.locator('body')).toHaveClass(/ready/);
  await expect(page.locator('#warning')).toHaveText('');
  const total = +(await page.locator('#count').textContent()).split('/')[1];
  let shown = '';
  const scale = page.viewportSize().height / 1080;
  for (let i = 0; i < total; i++) {
    shown += ' ' + (await page.locator('#area').innerText()) + ' ' + (await page.locator('#label').textContent()) + ' ' + (await page.locator('#mode').textContent());
    const bad = await page.locator('#area').evaluate((area, min) => {
      const box = area.getBoundingClientRect();
      const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
      const out = [];
      while (walker.nextNode()) {
        if (!walker.currentNode.data.trim()) continue; // espaço entre blocos
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        const r = range.getBoundingClientRect();
        const size = parseFloat(getComputedStyle(walker.currentNode.parentElement).fontSize);
        // 8 px: a caixa da fonte é maior que a letra desenhada
        if (r.bottom > box.bottom + 8 || r.right > box.right + 1 || r.top < box.top - 8 || size < min) out.push(walker.currentNode.data);
      }
      return out;
    }, 33 * scale);
    expect(bad).toEqual([]);
    await page.keyboard.press('ArrowRight');
  }
  const seen = new Set(words(shown));
  // A numeração "1. Run" das adaptações não vai para a tela. "Score is Weight" vira o quadro SCORE / Weight.
  expect(words(read(id + '.txt').replace(/^SKILL$/m, 'Técnica').replace(/^\d+\. (?=\D)/gm, '')).filter((w) => w !== 'is' && !seen.has(w))).toEqual([]);
});
for (const [id] of list) test(`${id}: adaptações em uma tela só`, async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/prototipo/#' + id);
  await expect(page.locator('body')).toHaveClass(/ready/);
  const total = +(await page.locator('#count').textContent()).split('/')[1];
  let screens = 0;
  for (let i = 0; i < total; i++) {
    if ((await page.locator('#label').textContent()).startsWith('Adapta')) screens++;
    await page.keyboard.press('ArrowRight');
  }
  expect(screens).toBe(1);
});
test('três blocos e buy-out ficam em uma tela, e sete adaptações viram tabela', async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/prototipo/#the-final-countdown');
  await expect(page.locator('body')).toHaveClass(/ready/);
  await expect(page.locator('#count')).toHaveText('1 / 2');
  await expect(page.locator('#area .group')).toHaveCount(4);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#area tbody tr')).toHaveCount(7);
  await expect(page.locator('#area thead .cat')).toHaveText(['RX+', 'RX', 'INT', 'SC', 'INI']);
});
test('três atletas lado a lado: WOD, regras e adaptações, uma tela cada', async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/prototipo/#quarteto-chipper-db');
  await expect(page.locator('body')).toHaveClass(/ready/);
  await expect(page.locator('#count')).toHaveText('1 / 3');
  const tops = await page.locator('#area .group').evaluateAll((g) => g.map((x) => Math.round(x.getBoundingClientRect().top)));
  expect(tops).toEqual([tops[0], tops[0], tops[0]]);
});
test('controle remoto antigo e limites', async ({ page }) => {
  const press = (keyCode) => page.evaluate((k) => {
    const e = new Event('keydown', { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'keyCode', { value: k });
    document.dispatchEvent(e);
  }, keyCode);
  await press(37);
  await expect(page.locator('#count')).toHaveText('1 / 5');
  await press(39);
  await expect(page.locator('#count')).toHaveText('2 / 5');
  await page.locator('#next').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#label')).toHaveText('WOD');
});
test('editar uma carga muda a tela na hora', async ({ page }) => {
  await page.locator('#edit').click();
  await page.locator('#source').fill(source.replace('RX: 50/35 kg', 'RX: 55/38 kg'));
  await expect.poll(async () => { for (let i = 0; i < 5; i++) await page.locator('#next').click({ force: true, timeout: 500 }).catch(() => {}); return page.locator('#area').innerText(); }).toContain('55/38 kg');
  await page.locator('#restore').click();
  await expect(page.locator('#area')).toContainText('50/35 kg');
});
test('treino longo divide em telas em vez de encolher', async ({ page }) => {
  await page.locator('#edit').click();
  const moves = Array.from({ length: 23 }, (_, i) => `23 Kettlebell Movement ${i + 1}`).join('\n');
  await page.locator('#source').fill(`WOD:\nFOR TIME\n${moves}\nTime Cap: 65'`);
  await expect(page.locator('#label')).toContainText(/WOD 1\/[2-9]/);
  await expect(page.locator('#warning')).toHaveText('');
});
test('marca cargas, Sync e trechos entre asteriscos, sem executar HTML', async ({ page }) => {
  await page.locator('#edit').click();
  await page.locator('#source').fill('REGRAS\n- Barra em 60/43 kg.\n- *Sem* soltar a barra.\n- <img src=x onerror=alert(1)> Sync 2');
  await expect(page.locator('#area mark')).toHaveText(['60/43 kg', 'Sem', 'Sync 2']);
  await expect(page.locator('#area img')).toHaveCount(0);
});
test('setas para cima e para baixo trocam de treino', async ({ page }) => {
  await page.goto('/prototipo/');
  await expect(page.locator('body')).toHaveClass(/ready/);
  await expect(page.locator('#workout')).toHaveText(list[0][1]);
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#workout')).toHaveText(list[1][1]);
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#workout')).toHaveText(list[0][1]);
  await expect(page.locator('#count')).toContainText('1 /');
});
