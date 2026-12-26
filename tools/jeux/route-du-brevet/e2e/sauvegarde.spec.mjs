import { test, expect, ouvrir, demarrer, lieu, partie, modale, lue, avancee, CLE } from './aides.mjs';

const ABIMEES = {
  'texte illisible': '{"etapes":', 'null': 'null', 'tableau': '[1,2]',
  'champs nuls': { etapes: null, mondes: null, comp: null, blancs: null, finale: null, jour: null, serie: null, positions: null },
  'types faux': { univers: 'enfer', nom: { a: 1 }, etapes: 'x', mondes: 3, comp: [1], blancs: 'abc', vue: 'ailleurs', position: 7 },
  'dates et notes impossibles': avancee({ finale: { essais: 1, meilleure: 1e9, faite: true, annoncee: true, date: 1e300 }, blancs: [{ t: 1e300, bonnes: 5, n: 9 }, { t: 1, bonnes: 2, n: 0 }], jour: { date: 'x' } }),
  'balises glissées dans les nombres': { blancs: [{ t: 1, bonnes: '<img src=x>', n: 9 }], serie: { n: '<img src=x>', dernier: '2026-12-25' } }
};
for (const [nom, sauvegarde] of Object.entries(ABIMEES)) test(`sauvegarde abîmée (${nom}) : le jeu reste jouable`, async ({ page }) => {
  await ouvrir(page, { sauvegarde }); await demarrer(page);
  await page.locator('#b-journal').click();
  await expect(page.locator('#journal .j-estim')).toBeVisible();
  await expect(page.locator('#journal img')).toHaveCount(0);
  await expect(page.locator('#journal')).not.toContainText(/NaN|undefined|Infinity|Invalid/);
});

test('stockage interdit par le navigateur : le jeu fonctionne sans sauvegarde', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('refusé', 'SecurityError'); } }));
  await ouvrir(page); await demarrer(page);
  await expect(page.locator('#carte .lieu[data-id="nombres"]')).toBeVisible();
});

const JOUEUR = () => avancee({ nom: 'Emmy', univers: 'galaxie', tiers: true, confort: true, finale: { essais: 1, meilleure: 17.8, faite: true, annoncee: true, date: 1766500000000 } });
async function recommencer(page, act) { await page.locator('#b-reglages').click(); await modale(page, 'raz').click(); await modale(page, act).click(); }

test('effacer la progression garde le nom et les réglages', async ({ page }) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await demarrer(page);
  await recommencer(page, 'progression');
  await expect(page.locator('#hud-etoiles')).toHaveText(/^0\//);
  expect(await lue(page)).toMatchObject({ nom: 'Emmy', univers: 'galaxie', tiers: true, etapes: {}, mondes: {}, finale: { faite: false } });
});

test('tout effacer retire aussi le nom, les réglages et le diplôme affiché', async ({ page }) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await demarrer(page);
  await lieu(page, 'finale', 'tresor');
  await expect(page.locator('#diplome')).toContainText('Emmy');
  await recommencer(page, 'tout');
  await expect(page.locator('#accueil')).toBeVisible();
  await expect(page.locator('#acc-nom')).toHaveValue('');
  await expect(page.locator('body')).toHaveClass(/theme-archipel/);
  // Le grain du papier, image tirée au hasard et codée en base64, peut contenir n'importe quelle suite de lettres.
  expect((await page.content()).replace(/data:image[^)"']*/g, '')).not.toContain('Emmy');
  expect(await page.evaluate(c => localStorage.getItem(c), CLE)).toBeNull();
  await page.reload();
  await expect(page.locator('#acc-nom')).toHaveValue('');
  await expect(page.locator('#hud-etoiles')).toHaveText(/^0\//);
});

test('tout effacer au milieu d’une épreuve l’arrête', async ({ page }) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await partie(page, ['frac.somme', 'lit.double'], 'blanc');
  await recommencer(page, 'tout');
  await expect(page.locator('#accueil')).toBeVisible();
  expect(await page.evaluate(() => window.__route.partie)).toBeNull();
});

test('renoncer à effacer ne change rien', async ({ page }) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await demarrer(page);
  const avant = await lue(page);
  await recommencer(page, 'non');
  await page.locator('#b-reglages').click(); await modale(page, 'raz').click(); await page.keyboard.press('Escape');
  await expect(page.locator('#modale')).toBeHidden();
  expect(await lue(page)).toEqual(avant);
});
