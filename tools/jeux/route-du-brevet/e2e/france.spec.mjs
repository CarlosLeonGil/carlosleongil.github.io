import { test, expect, ouvrir, demarrer, lieu, partie, jouer, repondre, modale, lue, avancee } from './aides.mjs';
const FR = { query: '?univers=france' };

test('France : choisie à l’accueil, une escale franchie ouvre sa page du carnet', async ({ page }) => {
  await ouvrir(page); await page.locator('.opt-france').click();
  await expect(page.locator('body')).toHaveClass(/theme-france/); await expect(page.locator('#b-demarrer')).toHaveText('Déplier la frise');
  await demarrer(page); await expect(page.locator('#carte .lieu')).toHaveCount(6);
  await lieu(page, 'nombres', 'explorer'); await expect(page.locator('#carte .lieu .plaque').first()).toContainText('507');
  await lieu(page, 'fractions', 'etape');
  await expect(page.locator('#quiz-fond .paysage-fr .ballon')).toHaveCount(1); await expect(page.locator('#quiz-vies .vie')).toHaveCount(3);
  await jouer(page, [true, true, true, true, true]); await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('.res-page')).toContainText('Trois frères, un empire'); await page.locator('.res-page').click();
  await expect(page.locator('.double-page')).toContainText('843'); await expect(page.locator('.f-figure')).toBeVisible();
  await expect(page.locator('.c-index [aria-current]')).toBeFocused();
  expect((await lue(page)).univers).toBe('france');
  // La sauvegarde ne contient rien de plus que dans les autres univers.
  expect(Object.keys(await lue(page))).not.toContain('carnet');
});

test('France : les escales de 1914 et de 1943 restent sobres', async ({ page }) => {
  await ouvrir(page, { query: '?univers=france&etape=thales' });
  await page.locator('#fiche [data-act="etape"]').click();
  await expect(page.locator('#quiz-vies')).toHaveAttribute('aria-label', /essais/i); await expect(page.locator('#quiz-fond .ballon')).toHaveCount(0);
  await jouer(page, [false, false, false]);
  await expect(page.locator('#modale-boite')).toContainText('À reprendre'); await expect(page.locator('#modale-boite')).not.toContainText(/lanterne|ballon/i);
  await modale(page, 'carte').click(); await lieu(page, 'agrandissements', 'etape');
  await expect(page.locator('#quiz-vies')).toHaveAttribute('aria-label', /lanternes/i);
});

test('France : le ballon voyage et l’année défile', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ baseURL, reducedMotion: 'no-preference' }), page = await c.newPage();
  await ouvrir(page, { query: '?univers=france&monde=nombres' });
  await page.locator('#carte .lieu[data-id="arithmetique"]').press('Enter'); await page.locator('#fiche [data-act="etape"]').click();
  await expect(page.locator('#navire')).toHaveClass(/voyage/);
  await expect(page.locator('#ecran-quiz')).toHaveClass(/actif/); expect((await lue(page)).positions.nombres).toBe('arithmetique');
  await c.close();
});

for (const confort of [false, true]) test(`France : une frise lisible dans chaque chapitre, sans étiquette hors de la carte${confort ? ' (lecture confortable)' : ''}`, async ({ page }) => {
  await ouvrir(page, { sauvegarde: avancee({ vu: true, confort }), ...FR }); await demarrer(page);
  for (const id of ['nombres', 'litteral', 'proportions', 'hasard', 'geometrie']) {
    await lieu(page, id, 'explorer'); await expect(page.locator('#carte')).toHaveAttribute('data-vue', id);
    const dehors = await page.evaluate(() => { const l = innerWidth; return [...document.querySelectorAll('#carte .etiquette, #carte .plaque')].filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > l + 1; }).map(e => e.textContent); });
    expect(dehors).toEqual([]);
    // Deux textes de la carte ne se recouvrent pas (getBBox : Firefox compte le liseré blanc dans getBoundingClientRect).
    const chocs = await page.evaluate(() => { const cadre = e => { const b = e.getBBox(), m = e.getScreenCTM(); return { left: b.x * m.a + m.e, right: (b.x + b.width) * m.a + m.e, top: b.y * m.d + m.f, bottom: (b.y + b.height) * m.d + m.f }; }, B = [...document.querySelectorAll('#carte .etiquette text, #carte .plaque')].map(e => [e.textContent, cadre(e)]); const s = []; B.forEach(([a, p], i) => B.slice(i + 1).forEach(([b, q]) => { if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 3 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 6) s.push(`${a} / ${b}`); })); return s; });
    expect(chocs).toEqual([]);
    await page.locator('#b-retour').click();
  }
});

test('France : les 24 doubles pages, leur figure, et aucun débordement', async ({ page }) => {
  await ouvrir(page, { sauvegarde: avancee({ vu: true, finale: { essais: 1, meilleure: 15, faite: true, annoncee: true, date: 1766500000000 } }), query: '?univers=france&vue=journal' });
  const b = page.locator('.c-index button'); await expect(b).toHaveCount(24); await expect(page.locator('.c-index .close')).toHaveCount(0);
  for (let i = 0; i < 24; i++) {
    await b.nth(i).click(); await expect(b.nth(i)).toHaveAttribute('aria-current', 'true');
    const r = await page.evaluate(() => { const f = document.querySelector('.f-figure'), v = f.getBoundingClientRect(), d = document.querySelector('.journal'); return { hors: [...f.querySelectorAll('text')].filter(t => { const q = t.getBoundingClientRect(); return q.left < v.left - 1 || q.right > v.right + 1 || q.bottom > v.bottom + 1; }).map(t => t.textContent), large: d.scrollWidth - d.clientWidth }; });
    expect(r).toEqual({ hors: [], large: 0 });
  }
  await expect(page.locator('.c-suiv')).toBeDisabled(); await page.locator('.c-prec').click(); await expect(page.locator('.c-num-page')).toHaveText('23 sur 24');
});

test('France : changer d’univers pendant une question, et une page fermée ne dévoile rien', async ({ page }) => {
  await ouvrir(page, FR); await partie(page, ['rel.somme', 'rel.produit']); await repondre(page, true);
  for (const [u, vu] of [['galaxie', '.astre'], ['france', '.paysage-fr'], ['archipel', '.gravure']]) {
    await page.locator('#b-reglages').click(); await page.locator(`#modale-boite [data-val="${u}"]`).click(); await modale(page, 'fermer').click();
    await expect(page.locator(`#quiz-fond ${vu}`)).toHaveCount(1); await expect(page.locator('#q-retour')).toBeVisible();
  }
  await page.goto('/fr/jeux/route-du-brevet/?univers=france&vue=journal');
  await expect(page.locator('.double-page')).toContainText('Page encore fermée'); await expect(page.locator('.f-figure')).toHaveCount(0);
});

test('France : l’épreuve réussie ouvre le Panthéon, avec un diplôme imprimable', async ({ page }) => {
  await ouvrir(page, { sauvegarde: avancee({ vu: true, nom: 'Emmy', finale: { essais: 1, meilleure: 17, faite: true, annoncee: true, date: 1766500000000 } }), ...FR }); await demarrer(page);
  await lieu(page, 'finale', 'tresor'); await expect(page.locator('.pendule')).toBeVisible(); await expect(page.locator('#diplome')).toContainText('DNB des Siècles');
});
