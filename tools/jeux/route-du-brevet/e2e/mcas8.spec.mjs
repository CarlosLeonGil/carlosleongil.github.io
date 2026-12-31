// Édition du Massachusetts (The MCAS Trail) : parcours complet, entraînement, nombres à l'anglaise, écrans sans reste de français, affichage sur téléphone.
import { test, expect, demarrer, lieu, jouer, repondre, epreuve, modale, partie, taper, N } from './aides.mjs';
const PAGE = '/games/mcas-8/', CLE = 'mcas-trail:8:v1';
const FRANCAIS = /[éèêëàâçùûîïôœ«»]|(?<![\p{L}-])(une|est|dans|pour|avec|ou|et|du|le|la|les|des|sur|pas|partie|étape|carte|jour|sans|tes)(?![\p{L}-])/iu;
const ouvrirUs = async (page, etapes) => {
  if (etapes) await page.addInitScript(([cle, v]) => { if (!localStorage.getItem(cle)) localStorage.setItem(cle, v); }, [CLE, JSON.stringify({ etapes })]);
  await page.goto(PAGE); await expect(page.locator('#hud-etoiles')).toHaveText(/^\d+\/15$/);
};
const ETAPES = ['relation', 'rate', 'models', 'stories'], faite = etoiles => ({ etoiles, meilleur: 2 + etoiles, essais: 1, faite: true });
const lueUs = page => page.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE);

/* Tout ce qu'un élève lit ou entend sur l'écran affiché, formules mises à part. */
async function sansFrancais(page, ou) {
  const textes = await page.evaluate(() => {
    const r = [document.title], vu = e => e.checkVisibility({ visibilityProperty: true });
    for (const e of document.body.querySelectorAll('*')) {
      if (e.closest('.katex, script, style') || !vu(e)) continue;
      for (const a of ['aria-label', 'title', 'placeholder', 'alt', 'aria-roledescription']) if (e.getAttribute(a)) r.push(e.getAttribute(a));
      for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) r.push(n.data);
      for (const p of ['::before', '::after']) r.push(getComputedStyle(e, p).content.replace(/^"|"$/g, ''));
    }
    return r;
  });
  expect(textes.filter(t => FRANCAIS.test(t) || /&#36;|undefined/.test(t)), ou).toEqual([]);
}

test('MCAS Trail : une étape, son résultat et les écrans en anglais', async ({ page }) => {
  await ouvrirUs(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await sansFrancais(page, 'accueil');
  await demarrer(page); await sansFrancais(page, 'route'); await expect(page.locator('.rose-lettre')).toHaveText(['N', 'E', 'S', 'W']);
  await lieu(page, 'functions', 'explorer'); await sansFrancais(page, 'monde'); await lieu(page, 'relation', 'etape');
  await sansFrancais(page, 'question');
  await jouer(page, [true, false, true, true, true]);
  await sansFrancais(page, 'pour aller plus loin');
  await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('#modale-boite .res-ok')).toContainText('4');
  await sansFrancais(page, 'résultat');
  expect((await lueUs(page)).etapes.relation).toEqual(faite(2));
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([CLE]);
});

test('MCAS Trail : le défi donne la relique, le logbook la garde', async ({ page }) => {
  await ouvrirUs(page, Object.fromEntries(ETAPES.map(e => [e, faite(e === 'rate' ? 2 : 3)])));
  await demarrer(page); await lieu(page, 'functions', 'explorer');
  await lieu(page, 'defi:functions', 'defi'); await jouer(page, N(6)); await page.locator('#q-zone [data-act="passer"]').click();
  await sansFrancais(page, 'relique');
  expect((await lueUs(page)).mondes.functions.relique).toBe(true);
  await page.reload(); await demarrer(page);
  await expect(page.locator('#hud-etoiles')).toHaveText('14/15');
  await page.locator('#b-journal').click(); await expect(page.locator('#ecran-journal')).toHaveClass(/actif/);
  await sansFrancais(page, 'logbook');
});

test('MCAS Trail : entraînement de huit questions, interrompu, repris et corrigé', async ({ page }) => {
  await ouvrirUs(page); await demarrer(page);
  await page.locator('#b-journal').click(); await page.locator('#journal [data-act="blanc"]').click();
  await sansFrancais(page, 'annonce'); await modale(page, 'go').click();
  await expect(page.locator('#minuterie')).toBeVisible();
  const qs = () => page.evaluate(() => window.__route.partie.qs.map(q => [q.type, q.q, q.ordre, q.o]));
  const avant = await qs(); expect(avant).toHaveLength(8); expect(avant.some(q => q[0] === 'qcm') && avant.some(q => q[0] !== 'qcm')).toBe(true);
  await sansFrancais(page, 'question de l’entraînement');
  await page.locator('#ep-suiv').click();
  await page.reload(); await sansFrancais(page, 'reprise');
  await modale(page, 'reprendre').click();
  await expect(page.locator('#minuterie')).toBeVisible(); expect(await qs()).toEqual(avant);
  await page.locator('#quiz-pips .n-q').first().click();
  await epreuve(page, [true, true, false, true, true, true, null, true]);
  await expect(page.locator('#copie .c-note')).toHaveText('6'); await sansFrancais(page, 'copie corrigée');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([CLE]);
});

test('MCAS Trail : point décimal, virgule des milliers, touches T et F', async ({ page }) => {
  await ouvrirUs(page); await demarrer(page);
  await partie(page, ['stories#10']); // réponse : 4.5
  await expect(page.locator('#q-texte')).toContainText('twelfths');
  await page.locator('#s-champ').click(); await taper(page, '4.5'); await expect(page.locator('#s-champ')).toHaveValue('4.5');
  await expect(page.locator('#s-apercu')).toContainText('4.5');
  await page.locator('#s-champ').fill('4,5'); await page.locator('#b-valider').click();
  await expect(page.locator('#s-aide')).toContainText('Write decimals with a point'); await expect(page.locator('#s-essai')).toBeHidden(); // rien n'est compté
  await page.locator('#s-champ').fill('4.5'); await page.locator('#b-valider').click(); await expect(page.locator('#q-retour')).toHaveClass(/\bbon\b/);
  await partie(page, ['rate#6']); await expect(page.locator('#q-zone .opt')).toHaveCount(2);
  await page.locator('#q-texte').click(); await page.keyboard.press('t'); await expect(page.locator('#q-retour')).toHaveClass(/\bfaux\b/); // une table de carrés n'est pas linéaire
});

for (const univers of ['archipel', 'galaxie']) test(`MCAS Trail : mondes fermés, aide, réglages, univers ${univers}`, async ({ page }) => {
  await ouvrirUs(page); await page.locator(`input[name="univers"][value="${univers}"]`).check({ force: true });
  await expect(page.locator('body')).toHaveClass(new RegExp(`theme-${univers}`)); await sansFrancais(page, 'accueil');
  await page.locator('#b-aide').click(); await expect(page.locator('#modale-boite')).toContainText('How to play'); await sansFrancais(page, 'aide'); await modale(page, 'ok').click();
  await demarrer(page); await sansFrancais(page, 'route');
  const l = page.locator('#carte .lieu[data-id="geometry"]');
  await expect(async () => { await l.press('Enter'); await expect(l).toHaveClass(/choisi/, { timeout: 500 }); }).toPass();
  await expect(page.locator('#fiche')).toContainText('not open yet'); await expect(page.locator('#fiche [data-act="explorer"]')).toHaveCount(0);
  await sansFrancais(page, 'monde fermé'); await page.keyboard.press('Escape');
  await page.locator('#b-reglages').click(); await expect(page.locator('#modale-boite')).toBeVisible(); await sansFrancais(page, 'réglages');
  expect((await lueUs(page)).univers).toBe(univers);
});

for (const etape of ETAPES) test(`MCAS Trail : chaque question tient dans l’écran, avant et après la réponse (${etape})`, async ({ page }) => {
  await ouvrirUs(page); await demarrer(page);
  const gens = await page.evaluate(e => Array.from({ length: 40 }, (_, i) => `${e}#${i}`).filter(g => { try { window.__route.essai([g]); return true; } catch { return false; } }), etape);
  expect(gens.length).toBeGreaterThan(10);
  for (const g of gens) {
    await page.evaluate(g => window.__route.essai([g]), g);
    const deborde = () => page.evaluate(() => { const z = document.querySelector('#ecran-quiz'), L = innerWidth; return [...z.querySelectorAll('*')].filter(e => !e.closest('.katex-mathml') && e.checkVisibility() && e.getBoundingClientRect().right > L + 1).map(e => e.className || e.tagName); });
    expect(await deborde(), g).toEqual([]); await sansFrancais(page, g);
    await repondre(page, false); await expect(page.locator('#annonce')).toHaveText(/\S/); // le texte lu à voix haute arrive un peu après l'écran
    expect(await deborde(), `${g}, corrigée`).toEqual([]); await sansFrancais(page, `${g}, corrigée`);
  }
});

test('MCAS Trail : un prix est lu « $9 » par une synthèse vocale, jamais « &#36;9 »', async ({ page }) => {
  await ouvrirUs(page); await demarrer(page);
  // Une erreur reconnue dont l'explication cite un prix : tirée jusqu'à la trouver, puis donnée deux fois.
  const faux = await page.evaluate(() => { for (let i = 0; i < 200; i++) { window.__route.essai(['models#1']); const e = (window.__route.partie.qs[0].pieges || []).find(([v, t]) => /&#36;/.test(t) && (typeof v === 'number' || String(v.d) === '1')); if (e) return String(e[0].n ?? e[0]); } return null; });
  expect(faux).not.toBeNull();
  await page.locator('#s-champ').fill(faux); await page.locator('#b-valider').click();
  await expect(page.locator('#annonce')).toHaveText(/\S/); await page.locator('#s-essai [data-act="voir"]').click();
  await expect(page.locator('#annonce')).toContainText('Correct answer'); await expect(page.locator('#annonce')).toContainText('$'); await expect(page.locator('#annonce')).not.toContainText('&#36;');
});

test('MCAS Trail : l’accueil ne bouge pas au chargement', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'mesure propre à Chromium');
  await page.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  await ouvrirUs(page); await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => window.__cls)).toBeLessThan(.05);
});
