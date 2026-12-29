import { test, expect } from '@playwright/test';

// Mês de seis semanas com as duas modalidades em todos os dias.
const days = {};
for (let d = 1; d <= 30; d++) days[`2026-11-${String(d).padStart(2, '0')}`] = ['crossfit', 'hybrid'];

for (const viewport of [null, { width: 960, height: 540 }, { width: 1280, height: 620 }]) {
  const name = viewport ? `${viewport.width}x${viewport.height}` : 'viewport do projeto';
  test(`as duas modalidades cabem na célula (${name})`, async ({ page }) => {
    if (viewport) await page.setViewportSize(viewport);
    await page.clock.setFixedTime(new Date('2026-11-10T12:00:00-03:00'));
    await page.route('**/index.json*', (route) => route.fulfill({ json: { days } }));
    await page.goto('/');
    await expect(page.locator('.day .chip').first()).toBeVisible();
    const cortados = await page.locator('.day').evaluateAll((cells) =>
      cells.filter((cell) => {
        const box = cell.getBoundingClientRect();
        return [...cell.querySelectorAll('.chip')].some(
          (chip) => chip.getBoundingClientRect().bottom > box.bottom - 1,
        );
      }).map((cell) => cell.dataset.date),
    );
    expect(cortados).toEqual([]);
  });
}
