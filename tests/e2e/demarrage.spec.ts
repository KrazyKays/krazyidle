import { type Page, expect, test } from '@playwright/test';

// Smoke test joué en CI ; les parcours détaillés restent dans tests/qa/e2e/ (lancés à la main).

function ecouterErreurs(page: Page): string[] {
  const erreurs: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('pageerror', (e) => erreurs.push(e.message));
  return erreurs;
}

async function fonder(page: Page, adresse = './') {
  await page.goto(adresse);
  await page.click('.intro-s1 .intro-next');
  await page.fill('.intro-input', 'Testeval');
  await page.click('.intro-s2 .intro-next');
  await page.click('.intro-s3 .intro-next');
  await expect(page.locator('.intro-screen')).toHaveCount(0);
}

test('le jeu se charge, la première vie démarre et la partie est sauvegardée, sans erreur console', async ({ page }, info) => {
  const erreurs = ecouterErreurs(page);
  await fonder(page);
  await expect(page.locator('#debug')).toHaveCount(0);
  await page.click('#panel-life .act[data-act="cultiver"]');
  await expect(page.locator('.top-res, header').first()).toContainText('/s');
  await page.screenshot({ path: `test-results/captures/${info.project.name}-vie.png` });

  await page.click('[aria-label="Paramètres"]');
  await expect(page.locator('.settings')).toContainText(/Échos de Lignée v\d+\.\d+\.\d+ · [0-9a-f]{7}/);
  await page.getByText('Code source').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `test-results/captures/${info.project.name}-parametres.png` });

  await page.reload();
  await expect(page.locator('header').first()).toContainText('Testeval');
  expect(erreurs).toEqual([]);
});

test('?debug=1 affiche la version, les FPS et les erreurs, et copie le rapport', async ({ page, context }, info) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await fonder(page, './?debug=1');
  await expect(page.locator('#debug pre')).toContainText(/v\d+\.\d+\.\d+ · [0-9a-f]{7} · \d+ FPS/);
  await page.evaluate(() => { setTimeout(() => { throw new Error('panne de test'); }); });
  await expect(page.locator('#debug pre')).toContainText('panne de test');
  await page.screenshot({ path: `test-results/captures/${info.project.name}-debug.png` });
  await page.click('#debug button');
  await expect(page.locator('#debug button')).toHaveText('Copié !');
  const rapport = await page.evaluate(() => navigator.clipboard.readText());
  expect(rapport).toMatch(/^Échos de Lignée \d+\.\d+\.\d+ · [0-9a-f]{7}\nAppareil : .+\nÉcran : \d+×\d+ @[\d.]+x\nErreurs \(1\) :\n- .*panne de test/);
});
