import { test, expect, ouvrir, demarrer, partie, repondre, epreuve, taper } from './aides.mjs';

// Un générateur par type de réponse : nombre, expression, décomposition, cases, rangement, choix, vrai ou faux ; puis deux figures calculées.
const TYPES = ['thales.longueur', 'lit.double', 'ari.decomp', 'pui.sci', 'frac.ordre', 'ari.premier', 'pyth.reciproque', 'tra.image', 'tra.rotation'];
for (const univers of ['archipel', 'galaxie']) test(`chaque type de réponse, juste puis fausse (${univers})`, async ({ page }) => {
  await ouvrir(page, { query: `?univers=${univers}` });
  for (const g of TYPES) for (const juste of [true, false]) { await partie(page, [g, g]); await repondre(page, juste); }
});

test('copie corrigée : justes, fausses et sans réponse', async ({ page }) => {
  await ouvrir(page); await partie(page, TYPES, 'blanc');
  await epreuve(page, [true, false, true, false, true, false, null, true, false]);
  await expect(page.locator('#copie .c-marque')).toHaveText(['Juste', 'Faux', 'Juste', 'Faux', 'Juste', 'Faux', 'Sans réponse', 'Juste', 'Faux']);
});

test('droite graduée et tableau : affichés dans la question et dans la copie', async ({ page }) => {
  await ouvrir(page);
  await partie(page, ['nom.droite', 'sta.effectifs']);
  await expect(page.getByRole('img', { name: /^Droite graduée/ })).toBeVisible();
  await repondre(page); await page.locator('#b-suivant').click();
  await expect(page.locator('#q-texte table.donnees td')).toHaveCount(8);
  await expect(page.locator('#q-fig')).toBeEmpty();
  await repondre(page);
  await partie(page, ['nom.droite', 'sta.effectifs'], 'blanc');
  await epreuve(page, [true, false]);
  await expect(page.locator('#copie .c-fig svg')).toHaveCount(1);
  await expect(page.locator('#copie table.donnees')).toHaveCount(1);
});

test('valeur juste mais forme refusée, avec son explication', async ({ page }) => {
  await ouvrir(page);
  const motif = page.locator('#q-retour .r-motif');
  await partie(page, ['frac.simplifier']);
  const [a, b] = await page.evaluate(() => window.__route.partie.qs[0].q.match(/dfrac\{(\d+)\}\{(\d+)\}/).slice(1));
  await page.locator('#s-champ').click(); await taper(page, `${a}/${b}`); await page.locator('#b-valider').click();
  await expect(motif).toContainText(/simplifi|irréductible/i);
  await partie(page, ['pui.sci.produit']);
  const cases = await page.evaluate(() => { const { partie: p, Q, txtQ } = window.__route, c = p.qs[0].champs; return [txtQ(c[0].rep.fois(new Q(10)), 'dec'), String(Number(c[1].rep.n) - 1)]; });
  for (const i of [0, 1]) { await page.locator(`.g-champ[data-i="${i}"]`).click(); await taper(page, cases[i]); }
  await page.locator('#b-valider').click();
  await expect(motif).toContainText('10');
});

test('une saisie vide ou illisible ne coûte pas de vie', async ({ page }) => {
  await ouvrir(page); await partie(page, ['frac.somme']);
  await page.locator('#b-valider').click();
  await expect(page.locator('#s-aide')).toContainText('Écris ta réponse');
  await page.locator('#s-champ').click(); await taper(page, '3/'); await page.locator('#b-valider').click();
  await expect(page.locator('#s-aide')).toContainText('Vérifie les parenthèses');
  expect(await page.evaluate(() => [window.__route.partie.vies, window.__route.partie.res.length])).toEqual([3, 0]);
});

test('au clavier physique : lettre, saisie, Entrée', async ({ page }) => {
  // Comme un élève : un clic sur « Démarrer », puis le clavier.
  await ouvrir(page); await demarrer(page); await expect(page.locator('#carte .lieu').first()).toBeFocused();
  await partie(page, ['ari.premier', 'lit.reduire']);
  await page.keyboard.press('abcd'[await page.evaluate(() => window.__route.solution().k)]);
  await expect(page.locator('#q-retour')).toHaveClass(/bon/);
  await expect.poll(() => page.evaluate(() => [document.hasFocus(), document.activeElement.id])).toEqual([true, 'b-suivant']);
  await page.keyboard.press('Enter');
  await expect(page.locator('#q-num')).toContainText('2 sur 2');
  await page.locator('#s-champ').focus();
  await page.keyboard.type(await page.evaluate(() => window.__route.solution().t)); await page.keyboard.press('Enter');
  await expect(page.locator('#q-retour')).toHaveClass(/bon/);
});
