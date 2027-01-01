// Garder et reprendre sa partie : code court, QR code, lien, et les deux parties d'un même appareil.
import jsQR from 'jsqr';
import { test, expect, ouvrir, demarrer, partie, repondre, modale, lue, avancee, JEU } from './aides.mjs';

const auj = page => page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
const JOUEUR = plus => avancee({ nom: 'Emmy', tiers: true, comp: { 'frac.somme': { b: 3, due: Date.now() + 5 * 864e5, n: 4, ok: 4, der: Date.now(), dr: 1, ew: 1 } }, blancs: [{ t: Date.now() - 864e5, bonnes: 7, n: 9, tiers: true }], ...plus });
const PETIT = { nom: 'Ada', etapes: { thales: { etoiles: 3, meilleur: 5, essais: 1, faite: true } } };
const code = page => page.locator('#modale-boite .p-boite .p-code').innerText();
async function garder(page) { await page.locator('#b-reglages').click(); await page.locator('#modale-boite [data-partie="garder"]').click(); await expect(page.locator('#modale-titre')).toHaveText('Garder ma partie'); }
async function saisirCode(page, texte) { await page.locator('#b-reprise').click(); await page.locator('#p-saisie').fill(texte); await page.keyboard.press('Enter'); }
async function lireQR(page) {
  await page.locator('.p-qr-bloc summary').click();
  const { w, px } = await page.locator('.p-qr').evaluate(async svg => {
    const c = svg.cloneNode(true), w = svg.viewBox.baseVal.width * 4; c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w); c.setAttribute('height', w);
    const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(c.outerHTML); await i.decode();
    const t = Object.assign(document.createElement('canvas'), { width: w, height: w }).getContext('2d'); t.drawImage(i, 0, 0, w, w); return { w, px: [...t.getImageData(0, 0, w, w).data] };
  });
  const r = jsQR(Uint8ClampedArray.from(px), w, w); expect(r, 'QR code lisible').not.toBeNull(); return r.data;
}
/* Un second appareil : autre contexte, donc autre stockage. */
async function autreAppareil(page, info, sauvegarde) { const c = await page.context().browser().newContext(info.project.use); const p = await c.newPage(); await ouvrir(p, { sauvegarde }); return p; }

test('le code noté sur un appareil rend la partie sur un autre', async ({ page }, info) => {
  await ouvrir(page, { sauvegarde: JOUEUR({ serie: { n: 6, dernier: '2026-12-01' } }) }); await demarrer(page); const etoiles = await page.locator('#hud-etoiles').textContent();
  await garder(page); const c = await code(page); expect(c.replace(/\s/g, '')).toMatch(/^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){1,4}$/);
  const p = await autreAppareil(page, info); await saisirCode(p, c.toLowerCase());
  await expect(p.locator('.p-parties')).toContainText('5 reliques, série de 6 jours'); await modale(p, 'reunir').click();
  await expect(p.locator('#hud-etoiles')).toHaveText(etoiles); await expect(p.locator('#acc-progres')).toContainText('Reliques : 5 sur 5');
  expect(await lue(p)).toMatchObject({ nom: '', tiers: false, serie: { n: 6, dernier: '2026-12-01' }, etapes: { thales: { etoiles: 2, faite: true } } });
  await p.reload(); await expect(p.locator('#hud-etoiles')).toHaveText(etoiles); await p.context().close();
});

test('le QR code transmet aussi les révisions, sans nom ni tiers-temps, et disparaît de l’adresse', async ({ page }, info) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await garder(page); const lien = await lireQR(page); expect(lien).toContain(JEU + '#partie=');
  const p = await autreAppareil(page, info); await p.goto('about:blank'); await p.goto(lien);
  await modale(p, 'reunir').click(); expect(p.url()).not.toContain('#');
  const s = await lue(p); expect(s).toMatchObject({ nom: '', tiers: false, comp: { 'frac.somme': { b: 3, n: 4, dr: 1, ew: 1 } }, blancs: [{ bonnes: 7, n: 9, tiers: false }] });
  expect(Math.abs(s.comp['frac.somme'].due - Date.now() - 5 * 864e5)).toBeLessThan(864e5); await p.context().close();
});

test('un lien ouvert dans un onglet où le jeu tourne déjà attend la fin de la partie', async ({ page }, info) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await garder(page); const lien = await lireQR(page);
  const p = await autreAppareil(page, info); await demarrer(p); await partie(p, ['frac.somme']);
  await p.evaluate(l => { location.href = l; }, lien); await expect(p).toHaveURL(/route-du-brevet\/$/);
  await expect(p.locator('#ecran-quiz')).toHaveClass(/actif/); await expect(p.locator('#modale')).toBeHidden();
  await repondre(p); await p.locator('#b-suivant').click(); await modale(p, 'carte').click();
  await expect(p.locator('#modale-titre')).toHaveText('Reprendre cette partie ?'); await p.context().close();
});

for (const [act, attendu] of [['reunir', { nom: 'Ada', etapes: { thales: { etoiles: 3 }, fractions: { etoiles: 2 } } }], ['remplacer', { nom: '', etapes: { thales: { etoiles: 2 }, fractions: { etoiles: 2 } } }], ['non', PETIT]])
  test(`appareil déjà utilisé : ${act}`, async ({ page }, info) => {
    await ouvrir(page, { sauvegarde: JOUEUR() }); await garder(page); const c = await code(page);
    const p = await autreAppareil(page, info, { ...PETIT, anime: false }); await saisirCode(p, c);
    await expect(p.locator('.p-parties li')).toHaveCount(2); await modale(p, act).click(); expect(await lue(p)).toMatchObject({ ...attendu, anime: false }); await p.context().close();
  });

test('son propre code : rien à reprendre', async ({ page }) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await garder(page); const c = await code(page); await modale(page, 'fermer').click();
  await saisirCode(page, c); await expect(page.locator('#modale-titre')).toHaveText('Tu as déjà tout'); await expect(modale(page, 'remplacer')).toHaveCount(0);
});

test('le champ du code reçoit le focus d’emblée et ne le perd pas : la touche Entrée arrive toujours au bon endroit', async ({ page }) => {
  await ouvrir(page); await page.evaluate(() => { window.focus_ = []; document.addEventListener('focusin', e => window.focus_.push(e.target.id || e.target.dataset.act)); });
  await page.locator('#b-reprise').click(); await expect(page.locator('#p-saisie')).toBeFocused(); await page.waitForTimeout(150);
  expect((await page.evaluate(() => window.focus_)).filter(x => x !== 'b-reprise')).toEqual(['p-saisie']);
});

test('codes mal recopiés : le jeu dit ce qui ne va pas et garde la saisie', async ({ page }) => {
  await ouvrir(page, { sauvegarde: JOUEUR() }); await garder(page); const c = (await code(page)).replace(/[^A-Z2-9]/g, ''); await modale(page, 'fermer').click();
  await saisirCode(page, 'O' + c.slice(1)); await expect(page.locator('#p-erreur')).toContainText('ni 0, ni 1');
  await page.locator('#p-saisie').fill(c.slice(1)); await modale(page, 'lire').click(); await expect(page.locator('#p-erreur')).toContainText('groupes de quatre');
  const faux = c.slice(0, 5) + (c[5] === 'A' ? 'C' : 'A') + c.slice(6); await page.locator('#p-saisie').fill(faux); await modale(page, 'lire').click();
  await expect(page.locator('#p-erreur')).toContainText('contient une erreur'); await expect(page.locator('#p-saisie')).toHaveValue(faux);
  await page.goto(JEU + '?chrono=0#partie=ABCD'); await expect(page.locator('#p-erreur')).toContainText('lien est incomplet');
});

test('le nouveau code s’affiche après une étape réussie, puis dans le journal', async ({ page }) => {
  await ouvrir(page); await demarrer(page); await page.locator('#b-journal').click();
  await expect(page.locator('.j-partie')).toContainText('après ta première étape'); await page.locator('#b-retour').click();
  await partie(page, ['frac.somme']); await repondre(page); await page.locator('#b-suivant').click();
  const c = await page.locator('.res-code .p-code').innerText(); await modale(page, 'carte').click();
  await partie(page, ['frac.somme']); await repondre(page); await page.locator('#b-suivant').click();
  await expect(page.locator('#modale-boite .res')).toBeVisible(); await expect(page.locator('.res-code')).toHaveCount(0); await modale(page, 'carte').click();
  await page.locator('#b-journal').click(); expect(await page.locator('.j-partie .p-code').innerText()).toBe(c);
});

test('énigmes du jour déjà faites : la série continue sur l’autre appareil', async ({ page }, info) => {
  await ouvrir(page); const j = await auj(page); await page.evaluate(([k, v]) => localStorage.setItem(k, v), ['route-du-brevet:v1', JSON.stringify(JOUEUR({ serie: { n: 4, dernier: j }, jour: { date: j, bonnes: 3, n: 5 } }))]); await page.reload();
  await garder(page); const p = await autreAppareil(page, info); await saisirCode(p, await code(page)); await modale(p, 'reunir').click();
  await demarrer(p); await p.locator('#b-journal').click(); await expect(p.locator('.j-jour')).toContainText('Fait aujourd’hui : 3 sur 5'); await expect(p.locator('.j-serie')).toContainText('4 jours'); await p.context().close();
});
