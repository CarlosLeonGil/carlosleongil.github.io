import { test, expect, ouvrir, demarrer, partie, repondre, modale, lue } from './aides.mjs';

const CINQ = Array(5).fill('rel.somme');
const allumees = page => page.locator('#quiz-fond .lampe.allumee');

/* Mouvement réduit : le réglage de toute la campagne. Rien ne bouge, et rien ne manque. */
test('animations réduites : décor immobile, lampes et objet présents', async ({ page }) => {
  await ouvrir(page); await demarrer(page);
  await expect(page.locator('body')).not.toHaveClass(/anime/); await expect(page.locator('#carte-vivante')).toBeHidden();
  await partie(page, CINQ); await expect(page.locator('#quiz-fond .lampe')).toHaveCount(5); await expect(allumees(page)).toHaveCount(0);
  for (let i = 0; i < 5; i++) { await repondre(page, i !== 1); await expect(allumees(page)).toHaveCount(i < 1 ? 1 : i); await page.locator('#b-suivant').click(); }
  await expect(page.locator('.res-medaille .objet')).toHaveCount(1); await expect(page.locator('.gain')).toHaveCount(0);
});

test('épreuve : le décor ne dit rien des réponses', async ({ page }) => {
  await ouvrir(page); await partie(page, CINQ, 'blanc');
  await expect(page.locator('#carte-question')).toBeVisible(); await expect(page.locator('#quiz-fond .lampe, #quiz-fond .cap')).toHaveCount(0);
});

test.describe('avec les animations', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  for (const univers of ['archipel', 'galaxie']) test(`gain d'un objet : les états se succèdent, puis seul le dernier reste (${univers})`, async ({ page }) => {
    await ouvrir(page, { query: `?univers=${univers}` }); await partie(page, CINQ);
    for (let i = 0; i < 5; i++) { await repondre(page, true); await page.locator('#b-suivant').click(); }
    await expect(page.locator('.gain .gain-etat')).toHaveCount(3);
    await expect(page.locator('.gain .e1 > svg')).toHaveCSS('opacity', '0'); await expect(page.locator('.gain .e3')).toHaveCSS('opacity', '1');
    await expect(modale(page, 'carte')).toBeFocused();
  });

  test('étape rejouée avec le même résultat : l\'objet ne change pas, donc rien ne se rejoue', async ({ page }) => {
    await ouvrir(page, { sauvegarde: { univers: 'archipel', vu: true, etapes: { relatifs: { etoiles: 3, meilleur: 5, essais: 1, faite: true } } } }); await partie(page, CINQ);
    for (let i = 0; i < 5; i++) { await repondre(page, true); await page.locator('#b-suivant').click(); }
    await expect(page.locator('.res-medaille .objet')).toHaveCount(1); await expect(page.locator('.gain')).toHaveCount(0);
  });

  test('réglage « Décor animé » : tout s’arrête, et le choix est gardé', async ({ page }) => {
    await ouvrir(page); await demarrer(page);
    await expect(page.locator('#carte-vivante')).toBeVisible();
    // La fenêtre place le focus sur « Fermer » 40 ms après son ouverture : sans cette attente, Espace pouvait la fermer.
    await page.locator('#b-reglages').click(); await expect(modale(page, 'fermer')).toBeFocused();
    await page.getByRole('switch', { name: /Décor animé/ }).focus(); await page.keyboard.press('Space');
    await expect(page.locator('#carte-vivante')).toBeHidden(); expect((await lue(page)).anime).toBe(false);
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).length)).toBe(0);
    await page.reload(); await expect(page.locator('body')).toHaveClass(/fige/);
  });

  test('la carte vivante ne gêne ni le toucher ni la largeur de la page', async ({ page }) => {
    await ouvrir(page); await demarrer(page); await expect(page.locator('#carte-vivante')).toHaveCSS('pointer-events', 'none');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
