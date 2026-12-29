import { expect, test } from '@playwright/test';
import { menu, tapPattern } from './menu';

/**
 * Live tuning (qc-kit's tuning): switched on in the grown-ups' menu, then changed by a slider and from
 * away. The site's endpoint is mocked: a test never asks a real one.
 */
test('live tuning: off till switched on, then by slider and from away', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const sent: { n: number; what: string; value: number | null; ago: number }[] = [];
  let asked = 0;
  await page.route('**/api/tuning*', async (route) => {
    asked++;
    const after = Number(new URL(route.request().url()).searchParams.get('after'));
    await route.fulfill({ json: { sent: sent.filter((s) => s.n > after) } });
  });
  await page.goto('/');
  const body = page.locator('body');
  const sign = page.getByRole('button', { name: /^Tuning, / });
  const panel = page.getByRole('dialog', { name: 'Live tuning' });
  const spin = panel.getByRole('listitem').filter({ hasText: 'Spin speed' });
  await expect(body).toHaveAttribute('data-view', 'ready');
  await expect(body).toHaveAttribute('data-tuning', 'off');
  await expect(sign).toBeHidden();
  expect(asked).toBe(0);

  await tapPattern(page);
  await menu(page).getByRole('button', { name: 'Open the sliders' }).tap();
  await expect(menu(page)).toBeHidden();
  await expect(panel).toBeVisible();
  await expect(body).toHaveAttribute('data-tuning', 'listening');
  await expect(spin.locator('output')).toHaveText('52\u00b0/s');
  await spin.getByRole('slider').fill('90');
  await expect(spin.locator('output')).toHaveText('90\u00b0/s');
  // It's all on the screen, with some of the game still in sight.
  const box = await panel.boundingBox();
  const view = page.viewportSize();
  if (!box || !view) throw new Error('No panel, or no screen');
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(view.width);
  expect(box.y + box.height).toBeLessThanOrEqual(view.height);
  expect(box.y).toBeGreaterThan(view.height * 0.3);
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(panel.getByRole('button', { name: 'Done' })).toBeInViewport({ ratio: 1 });
  await test.info().attach('sliders', { body: await page.screenshot(), contentType: 'image/png' });
  await panel.getByRole('button', { name: 'Done' }).tap();

  // From away, within its five seconds, with a note of what changed.
  sent.push({ n: 1, what: 'cube.spinRadPerS', value: 200, ago: 1 });
  await expect(page.locator('.qc-tune-news')).toContainText(
    'Spin speed: 200\u00b0/s, was 90\u00b0/s',
    { timeout: 15_000 },
  );
  await test.info().attach('a change', { body: await page.screenshot(), contentType: 'image/png' });

  // It carries on after a reload, and switched off it's gone.
  await page.reload();
  await expect(body).toHaveAttribute('data-tuning', 'listening');
  await sign.tap();
  await expect(spin.locator('output')).toHaveText('200\u00b0/s');
  await panel.getByRole('button', { name: 'Done' }).tap();
  await tapPattern(page);
  await menu(page).getByRole('button', { name: 'Switch on or off' }).tap();
  await expect(menu(page).getByRole('status')).toHaveText('Live tuning is off');
  await expect(body).toHaveAttribute('data-tuning', 'off');
  await expect(sign).toBeHidden();
  expect(errors).toEqual([]);
});
