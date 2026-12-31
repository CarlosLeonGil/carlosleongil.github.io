// Collections : l'objet d'une étape apparaît à sa réussite, change avec les étoiles, et se retrouve dans la fiche et le journal.
import { test, expect, ouvrir, jouer, modale, N } from './aides.mjs';
const etape = etoiles => ({ etoiles, meilleur: 2 + etoiles, essais: 1, faite: true });
const SAUVEGARDE = univers => ({ univers, vu: true, etapes: { relatifs: etape(1), fractions: etape(2), thales: etape(3) } });

for (const [univers, titre, noms, etats] of [['archipel', 'couronne', ['Tourmaline', 'Amétrine', 'Ambre'], ['dans sa roche', 'polie', 'sertie']], ['galaxie', 'miroir', ['Mercure', 'Le ballet des lunes', 'Éclipse totale'], ['brut', 'poli', 'doré']]]) {
  test(`${univers} : une progression déjà enregistrée donne ses objets, sans rien ajouter à la sauvegarde`, async ({ page }) => {
    await ouvrir(page, { sauvegarde: SAUVEGARDE(univers), query: '?vue=journal' });
    const s = page.locator('.j-collection');
    await expect(s.locator('h3')).toContainText(titre); await expect(s.locator('.collection-compte')).toContainText('3 sur 18, dont 1');
    await expect(s.locator('.objet-carte')).toHaveCount(18); await expect(s.locator('.objet-carte.cachee')).toHaveCount(15);
    for (const [i, nom] of noms.entries()) { const c = s.locator('.objet-carte', { hasText: nom }); await expect(c.locator('.objet-etat')).toContainText(etats[i]); }
    const premiere = s.locator('details').first(); await premiere.locator('summary').click(); await expect(premiere.locator('.objet-source')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#journal').scrollWidth <= document.querySelector('#journal').clientWidth)).toBe(true);
  });
}
test('une étape réussie donne sa pierre, et la rejouer sans faute la sertit', async ({ page }) => {
  await ouvrir(page, { sauvegarde: { univers: 'archipel', vu: true, etapes: { relatifs: etape(1) } }, query: '?etape=relatifs' });
  await expect(page.locator('.fiche-objet')).toContainText('Tourmaline (pierre dans sa roche)'); await expect(page.locator('.fiche-sceau .objet')).toBeVisible();
  await page.locator('#fiche [data-act="etape"]').click();
  await jouer(page, N(5)); await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('.res-objet')).toContainText('Tourmaline : pierre sertie !'); await expect(modale(page, 'carte')).toBeVisible();
});
