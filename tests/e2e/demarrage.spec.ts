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

test('la page garde la même largeur en jeu, en pause et dans chaque onglet', async ({ page }) => {
  await fonder(page);
  const verifier = async (etat: string) => {
    const { gauche, largeur, ecran } = await page.evaluate(() => {
      const r = document.querySelector('.layout')!.getBoundingClientRect();
      return { gauche: r.left, largeur: r.width, ecran: document.documentElement.clientWidth };
    });
    expect({ gauche, largeur }, etat).toEqual({ gauche: 0, largeur: ecran });
  };
  await verifier('vie pas commencée');
  await page.click('#panel-life .act[data-act="cultiver"]');
  await expect(page.locator('.timer.paused')).toHaveCount(0);
  await verifier('vie en cours');
  await page.click('.btn-pause');
  await expect(page.locator('.timer.paused')).toHaveCount(1);
  await verifier('vie en pause');
  // Avec le bouton « +30 s », les deux boutons écrasaient l'âge sur trois lignes.
  await page.evaluate(() => { (window as unknown as { krazy: { state: { eclats: number } } }).krazy.state.eclats = 5; });
  await expect(page.locator('.timer-btns .btn')).toHaveCount(2);
  const lignes = await page.locator('.timer-v').evaluate((el) => {
    const texte = document.createRange();
    texte.selectNodeContents(el);
    return new Set([...texte.getClientRects()].map((r) => r.top)).size;
  });
  expect(lignes, "lignes de l'âge").toBe(1);
  for (const onglet of await page.locator('.tab').all()) {
    await onglet.click();
    await verifier(`onglet ${await onglet.getAttribute('data-tab')}`);
  }
});

test('la bulle du tutoriel ne couvre jamais le bouton qu\'elle désigne, même sur un écran bas', async ({ page }) => {
  // Safari avec ses barres : 659 px de haut sur iPhone 15, où Récolter était entièrement caché.
  const { width } = page.viewportSize()!;
  await page.setViewportSize({ width, height: Math.min(page.viewportSize()!.height, 600) });
  await fonder(page);
  const degage = (cible: string) => expect.poll(() => page.evaluate((c) => {
    const r = document.querySelector(c)!.getBoundingClientRect(), b = document.querySelector('.hint')!.getBoundingClientRect();
    const devant = [0.05, 0.5, 0.95].flatMap((y) => [0.1, 0.5, 0.9].map((x) => document.elementFromPoint(r.x + r.width * x, r.y + r.height * y))).filter((e) => !e?.closest(c));
    // Le détail n'apparaît qu'en cas d'échec : de quoi comprendre sans pouvoir rejouer la CI.
    return devant.length ? { devant: devant.map((e) => e?.className ?? 'hors écran'), cible: [r.top, r.bottom], bulle: [b.top, b.bottom], y: scrollY, hauteurs: [innerHeight, document.documentElement.clientHeight, document.documentElement.scrollHeight] } : 'dégagé';
  }, cible), cible).toBe('dégagé');
  await expect(page.locator('.hint')).toContainText('Touche Récolter');
  await degage('.act[data-act="cultiver"]');
  await page.click('.act[data-act="cultiver"]');
  await page.evaluate(() => {
    const s = (window as unknown as { krazy: { state: { flags: Record<string, boolean>; unlocked: string[] } } }).krazy.state;
    s.flags.hint_build = true;
    s.unlocked.push('commercer');
    window.scrollTo(0, 0);
  });
  await expect(page.locator('.hint')).toContainText('Commercer rapporte');
  await degage('.act[data-act="commercer"]');
});
