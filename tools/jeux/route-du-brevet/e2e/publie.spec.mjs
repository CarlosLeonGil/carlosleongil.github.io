// Sur la version publiée, sans aucun accès réservé aux tests.
import { test, expect, ouvrir, JEU } from './aides.mjs';

test('aucun accès de test ni donnée du jeu accessible depuis la page', async ({ page, request }) => {
  await ouvrir(page);
  for (const nom of ['__route', 'GEN', 'MONDES', 'corrigerNombre', 'solution', 'S', 'validerEtat', 'partie']) expect(await page.evaluate(`typeof ${nom}`), nom).toBe('undefined');
  const src = await page.locator('script[src*="/jeux/route-du-brevet/"]').getAttribute('src');
  expect(await (await request.get(src)).text()).not.toContain('__route');
});

test('l’adresse courte et la fiche mènent au jeu, et une étape se joue jusqu’au résultat', async ({ page }) => {
  await page.goto('/fr/brevet/'); await page.waitForURL('**' + JEU);
  await page.goto('/fr/ressources/route-du-brevet/'); await page.locator('.play-link, .play a').first().click(); await page.waitForURL('**' + JEU);
  await page.goto(JEU + '?etape=fractions'); await page.locator('#fiche [data-act="etape"]').click();
  const resultat = page.locator('#modale-boite .res'), suivant = page.locator('#b-suivant');
  for (let i = 0; i < 5 && !(await resultat.isVisible()); i++) {
    await expect(page.locator('#q-texte')).not.toBeEmpty();
    if (await page.locator('#q-zone .opt').count()) await page.locator('#q-zone .opt').first().click();
    else {
      while (await page.locator('#q-zone .o-reserve .o-puce').count()) await page.locator('#q-zone .o-reserve .o-puce').first().click();
      for (const c of await page.locator('#q-zone .s-champ, #q-zone .g-champ').all()) await c.fill('1');
      await page.locator('#b-valider').click();
    }
    await expect(suivant).toBeVisible();
    await expect(page.locator('.tex-repli')).toHaveCount(0);   // KaTeX chargé : aucune formule en repli
    await suivant.click();
  }
  await expect(resultat).toBeVisible();
});
