// QA — retours d'interface du 2026-11-17 (Playwright, Chromium). Exécuté à part, pas par `npm test`.
// Prérequis : npm run build && npx vite preview --port 4173 --strictPort
// Usage    : node tests/qa/e2e/retours-ui.cjs [url] [dossier-captures]
const { chromium, devices } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const URL = process.argv[2] || 'http://localhost:4173/';
const OUT = process.argv[3] || path.join(__dirname, 'captures');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const log = (k, ok, info = '') => { results.push({ k, ok }); console.log(`${ok ? 'OK  ' : 'FAIL'} ${k}${info ? ' — ' + info : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const st = (page, expr) => page.evaluate(`(() => { const s = window.krazy.state; return ${expr}; })()`);

async function ceremony(page) {
  await page.goto(URL);
  await page.waitForSelector('.intro-s1 .intro-next');
  await page.click('.intro-s1 .intro-next');
  await page.waitForSelector('.intro-s2');
  await page.fill('.intro-input', 'Testeval');
  await page.click('.intro-s2 .intro-next');
  await page.waitForSelector('.intro-s3');
  await page.click('.intro-s3 .intro-next');
  await page.waitForSelector('.intro-screen', { state: 'detached' });
  // TUTO-1 : la première vie attend le premier choix d'activité.
  await page.click('#panel-life .act[data-act="cultiver"]');
}

/** Affiche une notification (clic sur un trait du héros). */
async function showToast(page) {
  await page.locator('.panel-life .trait').first().click();
  await page.waitForSelector('#toasts .toast.show');
  await sleep(300);
}

async function toasts(page, name) {
  await showToast(page);
  const top = await page.locator('.topbar').boundingBox();
  const t = await page.locator('#toasts .toast').first().boundingBox();
  log(`${name} : la notification ne recouvre pas la barre du haut`, t.y >= top.y + top.height - 1, `toast y=${t.y.toFixed(0)}, barre bas=${(top.y + top.height).toFixed(0)}`);
  await page.screenshot({ path: path.join(OUT, `retours-${name}-toast.png`) });
  for (let i = 0; i < 5; i++) await page.locator('.panel-life .trait').first().click();
  log(`${name} : trois notifications au plus`, (await page.locator('#toasts .toast').count()) <= 3);
  await page.locator('#toasts .toast').last().click();
  await sleep(400);
  log(`${name} : un toucher ferme la notification`, (await page.locator('#toasts .toast').count()) <= 2);
}

/** Fin de la première vie et succession : un premier Écho. */
async function toGen2(page) {
  await st(page, '(s.life.t = s.life.dur - 0.5, 1)');
  await page.waitForFunction(() => !!window.krazy.state.succession, null, { timeout: 5000 });
  if (await page.locator('.succession').count() === 0) await page.locator('.life-pill').click();
  await page.waitForSelector('.succession');
  await page.click('text=Perpétuer la lignée');
  await page.waitForFunction(() => window.krazy.state.hero.gen === 2 && !!window.krazy.state.life, null, { timeout: 3000 });
}

/** Va à un onglet, puis à un sous-onglet s'il est affiché (en 3 colonnes, les Échos n'en sont pas un). */
async function gotoTab(page, label, sub) {
  const tab = page.locator('nav.tabbar .tab', { hasText: label });
  if (await tab.count()) { await tab.click(); await sleep(250); }
  if (!sub) return;
  const st = page.locator('.subtab', { hasText: sub });
  if (await st.count()) { await st.click(); await sleep(250); }
}

async function lock(page, name) {
  await gotoTab(page, 'Mémoire', 'Échos');
  const card = page.locator('.echo-card').first();
  const btn = card.locator('.lock-btn');
  const off = await btn.evaluate((el) => ({ txt: el.textContent, op: getComputedStyle(el).opacity, bg: getComputedStyle(el).backgroundImage }));
  await btn.click();
  await sleep(200);
  const on = await page.locator('.echo-card').first().evaluate((el) => {
    const b = el.querySelector('.lock-btn');
    return { txt: b.textContent, pressed: b.getAttribute('aria-pressed'), op: getComputedStyle(b).opacity, bg: getComputedStyle(b).backgroundImage, badge: !!el.querySelector('.badge-lock'), border: getComputedStyle(el).borderTopColor };
  });
  log(`${name} : Écho protégé → 🔒 doré plein, libre → 🔓 estompé`, off.txt === '🔓' && on.txt === '🔒' && on.pressed === 'true' && Number(off.op) < 0.7 && Number(on.op) === 1 && off.bg === 'none' && on.bg.includes('gradient'));
  log(`${name} : étiquette « Protégé » et cadre doré vif`, on.badge && on.border === 'rgb(242, 196, 90)', on.border);
  log(`${name} : la protection est enregistrée`, await st(page, 's.echoes[0].pinned') === true);
  await page.locator('.echo-card').first().screenshot({ path: path.join(OUT, `retours-${name}-echo-protege.png`) });
}

async function legacyUnlock(page, name) {
  await gotoTab(page, 'Améliorer', 'Héritage');
  const cards = page.locator('.card.build', { has: page.locator('.badge-new') });
  const n = await cards.count();
  const txt = n ? await cards.first().innerText() : '';
  log(`${name} : déblocages signalés « Nouvelle fonctionnalité »`, n >= 2, `${n} cartes`);
  log(`${name} : ni jauge d'épargne ni montant possédé dans la carte`, !/épargne|Tu peux le débloquer|\//.test(txt), txt.replace(/\s+/g, ' '));
  await cards.first().screenshot({ path: path.join(OUT, `retours-${name}-deblocage.png`) });
}

async function topLife(page, name, mobile) {
  await gotoTab(page, mobile ? 'Mémoire' : 'Maison');
  await sleep(300);
  const strip = page.locator('.top-life');
  if (!mobile) { log(`${name} : pas de frise dans la barre (la Vie est déjà en colonne)`, !(await strip.isVisible())); return; }
  log(`${name} : frise de la vie visible hors de l'onglet Vie`, await strip.isVisible());
  const bg = await page.locator('.top-life-fill').evaluate((el) => el.style.background);
  log(`${name} : la frise reprend les activités de la vie`, bg.includes('gradient'), bg.slice(0, 60));
  const top = await page.locator('.topbar').boundingBox();
  const f = await page.locator('.top-life-fill').boundingBox();
  log(`${name} : la frise ne grandit pas la barre`, f.y + f.height <= top.y + top.height + 1, `frise bas=${(f.y + f.height).toFixed(0)}, barre bas=${(top.y + top.height).toFixed(0)}`);
  await page.screenshot({ path: path.join(OUT, `retours-${name}-frise-haut.png`), clip: { x: 0, y: 0, width: top.width, height: top.height + 20 } });
  await strip.click();
  await sleep(300);
  log(`${name} : un toucher sur la frise ramène à la Vie`, (await page.locator('#panel-life').isVisible()) && !(await strip.isVisible()));
}

/** Destin (0.6) : une seule page, sans Commande du comté, calendrier compris. */
async function destinPage(page, name) {
  await page.locator('.tab[data-tab="destin"]').click();
  await sleep(300);
  log(`${name} : Destin sans Commande du comté`, (await page.locator('.daily-card').count()) === 0);
  log(`${name} : calendrier sur la page Événements`, (await page.locator('.ev-list li').count()) > 0);
}

/** (En réserve) Destin du jour, Commande du comté : lignes de la commande, repères des médailles, fantôme du record (injecté). */
// oxlint-disable-next-line no-unused-vars -- gardé pour une reprise éventuelle du Destin du jour (0.6)
async function dailyGhost(page, name, withRecord) {
  await page.evaluate((withRecord) => {
    const s = window.krazy.state;
    const date = new Date().toISOString().slice(0, 10);
    // Record : Récolter toute la vie (code « EL4|date|00|résultat » ; le fantôme rejoue les actions, pas le résultat).
    if (withRecord) s.daily[date] = { best: 100, code: btoa(`EL4|${date}|00|100`).replace(/=+$/, ''), rewarded: 0, v: 2 };
    else delete s.daily[date];
  }, withRecord);
  await gotoTab(page, 'Destin', 'Aujourd');
  const card = await page.locator('.daily-card').innerText();
  log(`${name} : carte du Destin = Commande du comté, paliers en âges`, /Commande du comté/.test(card) && /🥇 \d+ ans/.test(card.replace(/\n/g, ' ')), card.split('\n').slice(0, 3).join(' · '));
  await page.locator('button', { hasText: /Jouer|Rejouer/ }).first().click();
  const intro = await page.locator('.daily').innerText();
  log(`${name} : l'introduction montre la commande et les âges des médailles`, /🥉 livrée avant 90 ans/.test(intro) && /📜/.test(intro));
  await page.locator('button', { hasText: 'Commencer' }).click();
  await page.waitForSelector('.daily-order');
  await sleep(2000);
  const wait = await page.evaluate(() => ({
    tick: document.querySelector('.daily-timebar .bar-fill')?.style.width,
    idle: document.querySelector('.daily-idle')?.textContent || '',
  }));
  log(`${name} : le chrono attend la première activité`, (wait.tick === '0%' || wait.tick === '0') && /démarre à ta première activité/.test(wait.idle), `barre=${wait.tick}`);
  await page.keyboard.press('1');
  await sleep(3500);
  const info = await page.evaluate(() => ({
    lines: document.querySelectorAll('.daily-line').length,
    ghosts: document.querySelectorAll('.daily-line-ghost').length,
    marks: document.querySelectorAll('.daily-tier-mark').length,
    pct: document.querySelector('.daily-head .score')?.textContent || '',
    next: document.querySelector('.daily-next')?.textContent || '',
    age: document.querySelector('.daily-timebar .bar-fill')?.style.width || '',
  }));
  log(`${name} : trois lignes de commande au moins, repères 🥈 et 🥇 sur la barre du temps`, info.lines >= 3 && info.marks === 2, `${info.lines} lignes`);
  log(`${name} : avancement de la commande et prochaine médaille affichés`, /\d+ %/.test(info.pct) && /🥇 si livrée avant \d+ ans/.test(info.next), `${info.pct} · ${info.next}`);
  log(`${name} : le temps avance après la première activité`, parseFloat(info.age) > 2, info.age);
  log(`${name} : fantôme ${withRecord ? 'du record sur chaque ligne' : 'absent sans record'}`, withRecord ? info.ghosts === info.lines : info.ghosts === 0, `${info.ghosts} repères`);
  log(`${name} : pas de défilement horizontal dans le défi`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.evaluate(() => document.querySelectorAll('#toasts .toast').forEach((el) => el.remove()));
  await page.locator('.modal').first().screenshot({ path: path.join(OUT, `retours-${name}-destin.png`) });
  await page.locator('button', { hasText: 'Abandonner' }).click();
}

/** UX-NAV 2 : sur téléphone, la Vie montre ses activités sans défiler (avant : sous le pli, à 616 px sur 664). */
async function lifeAboveFold(page, name) {
  await gotoTab(page, 'Vie');
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(200);
  const r = await page.evaluate(() => {
    const act = document.querySelector('#panel-life .act');
    const nav = document.querySelector('nav.tabbar');
    const bottom = nav ? nav.getBoundingClientRect().top : innerHeight;
    return { actBottom: act.getBoundingClientRect().bottom, bottom: Math.round(bottom), desc: document.querySelector('.act-now')?.textContent || '' };
  });
  log(`${name} : première activité entière au-dessus de la barre d'onglets`, r.actBottom <= r.bottom, `activité bas=${Math.round(r.actBottom)}, barre=${r.bottom}`);
  log(`${name} : description de l'activité en cours sous la liste`, /:/.test(r.desc), r.desc);
}

/** UX-NAV 3 : Alliances et Codex, une fois débloqués, ont leur sous-onglet ; ni l'un ni l'autre n'élargit l'écran. */
async function maisonSubs(page, name) {
  await page.evaluate(() => { const s = window.krazy.state; s.upgrades.alliances = 1; s.upgrades.chroniques = 1; s.epithets.laboureur = 2; });
  await gotoTab(page, 'Maison', 'Alliances');
  await sleep(300);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  log(`${name} : Maison › Alliances sans défilement horizontal (carrousel du comté contenu)`, wide);
  await gotoTab(page, 'Maison', 'Codex');
  const tiles = await page.locator('.codex-tile').count();
  await page.locator('.codex-tile:not(.locked)').first().click();
  const fiche = await page.locator('.codex-detail').innerText();
  log(`${name} : Codex en grille, fiche au toucher`, tiles >= 30 && /Laboureur|Laboureuse/.test(fiche), `${tiles} tuiles · ${fiche.split('\n')[0]}`);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CLAUDE_CODE_REMOTE === 'true' ? '/opt/pw-browsers/chromium' : undefined });
  for (const [name, opts] of [['mobile', devices['Pixel 7']], ['ordinateur', { viewport: { width: 1440, height: 900 } }]]) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await ceremony(page);
    await toasts(page, name);
    await toGen2(page);
    if (name === 'mobile') await lifeAboveFold(page, name);
    await lock(page, name);
    await legacyUnlock(page, name);
    await maisonSubs(page, name);
    await topLife(page, name, name === 'mobile');
    // Destin du jour en réserve depuis la 0.6 (DESTIN-0) : `dailyGhost` n'est plus lancé.
    await destinPage(page, name);
    log(`${name} : aucune erreur JavaScript`, errors.length === 0, errors.join(' | '));
    await ctx.close();
  }
  await browser.close();
  const ko = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - ko}/${results.length} vérifications passées`);
  process.exit(ko ? 1 : 0);
})();
