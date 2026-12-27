import { test, expect, ouvrir, demarrer, revenir, lieu, partie, saisir, repondre, modale, lue, avancee, CLE } from './aides.mjs';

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

/* Le jeu ouvert dans deux onglets : chacun enregistre l'état entier, et l'ancien effaçait ce que le nouveau avait enregistré. */
async function deuxOnglets(page, context, options) {
  await ouvrir(page, options); await demarrer(page);
  const autre = await context.newPage(); await ouvrir(autre); await demarrer(autre);
  return autre;
}
test('deux onglets : l’ancien reprend ce que l’autre a enregistré, sans rien effacer', async ({ page, context }) => {
  const autre = await deuxOnglets(page, context);
  await partie(autre, ['frac.somme']); await repondre(autre);
  await expect(page.locator('#hud-etoiles')).toHaveText(/^3\//);
  await page.locator('#b-son').click();
  expect(await lue(page)).toMatchObject({ son: false, etapes: { fractions: { etoiles: 3 } } });
  // Le réglage changé ici arrive dans l'autre onglet, qui garde sa partie en cours.
  await expect(autre.locator('#b-son')).toHaveAttribute('aria-pressed', 'true'); await expect(autre.locator('#q-retour')).toBeVisible();
});

/* Sans l'événement « storage » : sur un téléphone, les anciens onglets dorment, et rien ne les prévient. */
const endormir = page => page.addInitScript(() => addEventListener('storage', e => e.stopImmediatePropagation(), true));
test('deux onglets : l’onglet endormi se met à jour quand on y revient', async ({ page, context }) => {
  await endormir(page); const autre = await deuxOnglets(page, context);
  await partie(autre, ['frac.somme']); await repondre(autre); await expect(autre.locator('#hud-etoiles')).toHaveText(/^3\//);
  await expect(page.locator('#hud-etoiles')).toHaveText(/^0\//);
  await revenir(page); await expect(page.locator('#hud-etoiles')).toHaveText(/^3\//);
});

/* Un résultat obtenu dans cet onglet avant qu'il n'ait rien su de l'autre. */
const DERNIERE_ETAPE = { bougie: { e: 5, max: 5, pari: 1, dem: 'brule', vue: 'brule', texte: 'Elle perd 3 cm par heure.', voix: true } };
const ENDORMIS = {
  'étape': [page => partie(page, ['ari.premier']), page => repondre(page), { etapes: { arithmetique: { faite: true } } }],
  'brevet blanc': [page => partie(page, ['ari.premier'], 'blanc'), async page => { await saisir(page); await page.locator('#ep-rendre').click(); await modale(page, 'rendre').click(); }, { blancs: [{ bonnes: 1, n: 1 }] }],
  'problème rédigé': [page => page.evaluate(b => { sessionStorage.setItem('route-du-brevet:raisonnement', JSON.stringify(b)); window.__route.ouvrirRaison('bougie'); }, DERNIERE_ETAPE), page => page.locator('#ra-dit').click(), { raison: { bougie: { faite: true } } }]
};
for (const [nom, [commencer, finir, resultat]] of Object.entries(ENDORMIS)) test(`deux onglets : finir dans un onglet endormi (${nom}) n’efface pas la partie de l’autre`, async ({ page, context }) => {
  await endormir(page); const autre = await deuxOnglets(page, context);
  await commencer(page);
  await partie(autre, ['frac.somme']); await repondre(autre);
  await finir(page);
  const etat = await lue(page); expect(etat).toMatchObject(resultat); expect(etat).toMatchObject({ etapes: { fractions: { etoiles: 3 } } });
});

test('deux onglets : tout effacer dans l’un vide aussi l’autre', async ({ page, context }) => {
  const autre = await deuxOnglets(page, context, { sauvegarde: JOUEUR() });
  await lieu(page, 'finale', 'tresor'); await expect(page.locator('#diplome')).toContainText('Emmy');
  await recommencer(autre, 'tout');
  await expect(page.locator('#accueil')).toBeVisible(); await expect(page.locator('#acc-nom')).toHaveValue('');
  expect((await page.content()).replace(/data:image[^)"']*/g, '')).not.toContain('Emmy');
  await demarrer(page); expect(await lue(page)).toMatchObject({ nom: '', etapes: {}, finale: { faite: false } });
});

test('renoncer à effacer ne change rien', async ({ page }) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await demarrer(page);
  const avant = await lue(page);
  await recommencer(page, 'non');
  await page.locator('#b-reglages').click(); await modale(page, 'raz').click(); await page.keyboard.press('Escape');
  await expect(page.locator('#modale')).toBeHidden();
  expect(await lue(page)).toEqual(avant);
});
