import { test, expect, ouvrir, demarrer, partie, modale, taper } from './aides.mjs';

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
    await page.locator('#carte .lieu[data-id="litteral"]').press('Enter'); await page.locator('#fiche [data-act="explorer"]').click();
    await expect(page.locator('#carte')).toHaveAttribute('data-vue', 'litteral');
    await page.locator('#carte .lieu[data-id="expressions"]').press('Enter'); await page.locator('#fiche [data-act="etape"]').click();
    await expect(page.locator('#ecran-quiz')).toHaveClass(/actif/);
  });
});
