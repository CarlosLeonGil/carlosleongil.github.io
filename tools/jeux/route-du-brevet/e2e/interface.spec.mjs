import { test, expect, ouvrir, demarrer, lieu, partie, modale, taper } from './aides.mjs';

test('liens directs', async ({ page }) => {
  await ouvrir(page, { query: '?etape=thales&univers=galaxie' });
  await expect(page.locator('#fiche h2')).toBeVisible();
  await expect(page.locator('body')).toHaveClass(/theme-galaxie/);
  expect(await page.evaluate(() => window.__route.vue)).toBe('geometrie');
});

test('quitter une partie demande confirmation', async ({ page }) => {
  await ouvrir(page); await partie(page, ['frac.somme', 'rel.somme']);
  await page.locator('#b-retour').click(); await modale(page, 'rester').click();
  await expect(page.locator('#ecran-quiz')).toHaveClass(/actif/);
  await page.locator('#b-retour').click(); await modale(page, 'quitter').click();
  await expect(page.locator('#ecran-carte')).toHaveClass(/actif/);
});

test('changer d’univers en pleine question garde la saisie', async ({ page }) => {
  await ouvrir(page); await partie(page, ['lit.double']);
  await page.locator('#s-champ').click(); await taper(page, 'x^2');
  await page.locator('#b-reglages').click();
  await page.locator('#modale-boite [data-val="galaxie"]').click(); await modale(page, 'fermer').click();
  await expect(page.locator('body')).toHaveClass(/theme-galaxie/);
  await expect(page.locator('#s-champ')).toHaveValue('x^2');
});

test('changer d’univers depuis les réglages, journal affiché : le focus reste dans la fenêtre', async ({ page }) => {
  await ouvrir(page, { query: '?vue=journal' });
  await expect(page.locator('#journal h2')).toBeFocused();
  await page.locator('#b-reglages').click(); await expect(modale(page, 'fermer')).toBeFocused();
  await page.locator('#modale-boite [data-val="galaxie"]').press('Enter');
  await expect(page.locator('#journal h2')).toHaveText('Console de mission');
  await page.waitForTimeout(150); // le journal redessiné reprenait le focus 60 ms plus tard
  await expect(page.locator('#modale-boite [data-val="galaxie"]')).toBeFocused();
});

test('un lieu ou les réglages ouverts dès le départ gardent le focus', async ({ page }) => {
  await ouvrir(page); await demarrer(page); await page.locator('#carte .lieu[data-id="litteral"]').press('Enter');
  await expect(page.locator('#fiche .btn.primaire')).toBeFocused();
  await page.waitForTimeout(600); // la carte prenait le focus 520 ms après « Commencer », même si une fiche était déjà ouverte
  await expect(page.locator('#fiche .btn.primaire')).toBeFocused();
  await page.reload(); await demarrer(page); await page.locator('#b-reglages').click(); await expect(modale(page, 'fermer')).toBeFocused();
  await page.waitForTimeout(600); await expect(modale(page, 'fermer')).toBeFocused();
});

test('nom et réglages retrouvés au rechargement', async ({ page }) => {
  await ouvrir(page); await page.locator('#acc-nom').fill('Sophie'); await demarrer(page);
  await page.locator('#b-reglages').click();
  await page.locator('#modale-boite label.interrupteur', { hasText: 'Lecture confortable' }).click();
  await modale(page, 'fermer').click(); await page.reload();
  await expect(page.locator('#acc-nom')).toHaveValue('Sophie');
  await expect(page.locator('body')).toHaveClass(/confort/);
});

test('la page ne déborde pas en largeur', async ({ page }) => {
  await ouvrir(page); await demarrer(page);
  const deborde = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await deborde()).toBeLessThanOrEqual(0);
  await page.locator('#b-reglages').click(); await modale(page, 'raz').click();
  expect(await page.locator('#modale-boite').evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
});

test.describe('avec les animations', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  test('le trajet sur la carte mène à la question', async ({ page }) => {
    await ouvrir(page); await demarrer(page);
    await lieu(page, 'litteral', 'explorer');
    await expect(page.locator('#carte')).toHaveAttribute('data-vue', 'litteral');
    await lieu(page, 'expressions', 'etape');
    await expect(page.locator('#ecran-quiz')).toHaveClass(/actif/);
  });
});

test('une fiche ouverte aussitôt après le départ garde le focus sur son bouton', async ({ page }) => {
  await ouvrir(page);
  // Départ et ouverture dans le même souffle : le focus différé de la carte ne doit pas quitter la fiche.
  await page.evaluate(() => { document.querySelector('#b-demarrer').click(); document.querySelector('#carte .lieu').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
  await page.waitForTimeout(900);
  await expect(page.locator('#fiche .btn.primaire')).toBeFocused();
});
