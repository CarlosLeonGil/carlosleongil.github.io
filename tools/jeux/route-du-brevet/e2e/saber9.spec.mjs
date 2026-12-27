// Édition colombienne (Ruta Saber 9) : parcours complet, simulacro, écrans sans reste de français, tableaux et figures sur téléphone.
import { test, expect, demarrer, lieu, jouer, repondre, epreuve, modale, N } from './aides.mjs';
const PAGE = '/es/juegos/saber-9/', CLE = 'ruta-saber:9:v1';
const FRANCAIS = /[èêëàâçùûîïôœ]|(?<![\p{L}-])(une|est|dans|pour|avec|ou|et|du|sur|pas|réponse|question|partie|étape|carte|jour|sans|tes)(?![\p{L}-])/iu;
const ouvrirCo = async (page, query = '') => { await page.goto(PAGE + query); await expect(page.locator('#hud-etoiles')).toHaveText(/^\d+\/15$/); };
const lueCo = page => page.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE);

/* Tout ce qu'un élève lit ou entend sur l'écran affiché, formules et mots écrits par la feuille de style compris. */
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
  expect(textes.filter(t => FRANCAIS.test(t)), ou).toEqual([]);
}

test('Ruta Saber 9 : une étape, le défi, la bitácora et les écrans en espagnol', async ({ page }) => {
  await ouvrirCo(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-CO');
  await sansFrancais(page, 'accueil');
  await demarrer(page); await sansFrancais(page, 'route');
  await lieu(page, 'aleatorio', 'explorer'); await lieu(page, 'tablas', 'etape');
  await sansFrancais(page, 'question');
  await jouer(page, [true, false, true, true, true]);
  await sansFrancais(page, 'pour aller plus loin');
  await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('#modale-boite .res-ok')).toContainText('4');
  await sansFrancais(page, 'résultat');
  expect((await lueCo(page)).etapes.tablas).toEqual({ etoiles: 2, meilleur: 4, essais: 1, faite: true });
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([CLE]);
  await modale(page, 'carte').click();
  for (const e of ['medidas', 'conteo', 'probabilidad']) {
    await lieu(page, e, 'etape'); await jouer(page, N(5)); await page.locator('#q-zone [data-act="passer"]').click(); await modale(page, 'carte').click();
  }
  await lieu(page, 'defi:aleatorio', 'defi'); await jouer(page, N(6)); await page.locator('#q-zone [data-act="passer"]').click();
  await sansFrancais(page, 'relique');
  expect((await lueCo(page)).mondes.aleatorio.relique).toBe(true);
  await page.reload(); await demarrer(page);
  await expect(page.locator('#hud-etoiles')).toHaveText('14/15');
  await page.locator('#b-journal').click(); await expect(page.locator('#ecran-journal')).toHaveClass(/actif/);
  await sansFrancais(page, 'bitácora');
});

test('Ruta Saber 9 : simulacro de neuf questions à choix, interrompu, repris et corrigé', async ({ page }) => {
  await ouvrirCo(page); await demarrer(page);
  await page.locator('#b-journal').click(); await page.locator('#journal [data-act="blanc"]').click();
  await sansFrancais(page, 'annonce du simulacro'); await modale(page, 'go').click();
  await expect(page.locator('#minuterie')).toBeVisible();
  const qs = () => page.evaluate(() => window.__route.partie.qs.map(q => [q.type, q.q, q.ordre, q.o]));
  const avant = await qs(); expect(avant).toHaveLength(9); expect(avant.every(q => q[0] === 'qcm' && q[3].length === 4)).toBe(true);
  await page.locator('#q-zone .opt').nth(1).click(); await sansFrancais(page, 'question du simulacro');
  await page.reload(); await sansFrancais(page, 'reprise');
  await modale(page, 'reprendre').click();
  await expect(page.locator('#minuterie')).toBeVisible(); expect(await qs()).toEqual(avant);
  await epreuve(page, [true, true, false, true, true, true, null, true, true]);
  await expect(page.locator('#copie .c-note')).toHaveText('7'); await sansFrancais(page, 'copie corrigée');
  expect(await page.evaluate(() => localStorage.getItem('ruta-saber:9:simulacro'))).toBeNull();
});

test('Ruta Saber 9 : mondes fermés, aide, options, univers Galaxia', async ({ page }) => {
  await ouvrirCo(page); await page.locator('input[name="univers"][value="galaxie"]').check({ force: true });
  await page.locator('#b-aide').click(); await expect(page.locator('#modale-boite')).toContainText('Cómo jugar'); await sansFrancais(page, 'aide'); await modale(page, 'ok').click();
  await demarrer(page);
  await sansFrancais(page, 'galaxie');
  const l = page.locator('#carte .lieu[data-id="numerico"]');
  await expect(async () => { await l.press('Enter'); await expect(l).toHaveClass(/choisi/, { timeout: 500 }); }).toPass();
  await expect(page.locator('#fiche')).toContainText('en construcción'); await expect(page.locator('#fiche [data-act="explorer"]')).toHaveCount(0);
  await sansFrancais(page, 'monde fermé'); await page.keyboard.press('Escape');
  await page.locator('#b-reglages').click(); await expect(page.locator('#modale-boite')).toBeVisible(); await sansFrancais(page, 'réglages');
});

test('Ruta Saber 9 : chaque question tient dans l’écran, avant et après la réponse', async ({ page }) => {
  await ouvrirCo(page); await demarrer(page);
  const gens = await page.evaluate(() => ['tablas', 'medidas', 'conteo', 'probabilidad'].flatMap(e => Array.from({ length: 40 }, (_, i) => `${e}#${i}`)).filter(g => { try { window.__route.essai([g]); return true; } catch { return false; } }));
  expect(gens.length).toBeGreaterThan(50);
  for (const g of gens) {
    await page.evaluate(g => window.__route.essai([g]), g);
    const deborde = () => page.evaluate(() => { const z = document.querySelector('#ecran-quiz'), L = innerWidth; return [...z.querySelectorAll('*')].filter(e => !e.closest('.katex-mathml') && e.checkVisibility() && e.getBoundingClientRect().right > L + 1).map(e => e.className || e.tagName).slice(0, 3); });
    expect(await deborde(), g).toEqual([]);
    await repondre(page, false); expect(await deborde(), `${g}, corrigée`).toEqual([]); await sansFrancais(page, g);
  }
});
