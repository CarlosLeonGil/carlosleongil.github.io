// Second essai et écriture à revoir ; copie de brevet blanc retrouvée après un rechargement ; touche Retour ; révision espacée.
import { test, expect, ouvrir, demarrer, partie, saisir, repondre, jouer, modale, lue, avancee, JEU, N } from './aides.mjs';

const valider = async (page, texte) => { await page.locator('#s-champ').fill(texte); await page.locator('#b-valider').click(); };
/* L'élève efface sa première réponse, puis écrit la bonne. */
const corriger = async page => { for (const c of await page.locator('#q-zone .s-champ, #q-zone .g-champ').all()) await c.fill(''); await repondre(page); };
const essai = page => page.locator('#s-essai'), retour = page => page.locator('#q-retour');
const reponse = page => page.evaluate(() => { const s = window.__route.solution(); return s.t; });

test('second essai : l’erreur est expliquée sans la réponse, puis la torche est sauvée', async ({ page }) => {
  await ouvrir(page); await partie(page, ['frac.somme', 'frac.somme', 'frac.somme', 'frac.somme', 'frac.somme']);
  await valider(page, '7/300');
  await expect(essai(page)).toContainText('Tu as un second essai'); await expect(retour(page)).toBeHidden(); await expect(page.locator('#s-champ')).toBeFocused();
  // Valider deux fois la même réponse ne consomme pas le second essai.
  await page.locator('#b-valider').click(); await expect(page.locator('#s-aide')).toContainText('même réponse'); await expect(retour(page)).toBeHidden();
  await valider(page, await reponse(page));
  await expect(retour(page)).toHaveClass(/\bbon\b/); await expect(retour(page)).toContainText('second essai');
  expect(await page.evaluate(() => window.__route.partie.vies)).toBe(3);
  const suivi = (await lue(page)).comp['frac.somme']; expect(suivi).toMatchObject({ b: 1, dr: 1, ew: .5 }); expect(suivi.due - Date.now()).toBeLessThan(21 * 3600e3);
  // Cinq réponses justes, dont une au second essai : deux étoiles.
  await page.locator('#b-suivant').click(); await jouer(page, N(4));
  await expect(page.locator('#modale-boite .res-score')).toContainText('5 bonnes réponses sur 5, dont 1 au second essai');
  expect((await lue(page)).etapes.fractions).toMatchObject({ etoiles: 2, meilleur: 5 });
});

test('second essai manqué ou refusé : une seule torche perdue, la correction s’affiche', async ({ page }) => {
  await ouvrir(page); await partie(page, ['frac.somme', 'frac.somme', 'ari.premier']);
  await valider(page, '7/300'); await valider(page, '7/301');
  await expect(retour(page)).toHaveClass(/\bfaux\b/); await expect(retour(page)).toContainText('Bonne réponse'); await expect(essai(page)).toHaveCount(0);
  expect(await page.evaluate(() => window.__route.partie.vies)).toBe(2);
  await page.locator('#b-suivant').click(); await expect(essai(page)).toBeHidden();
  await valider(page, '7/300'); await essai(page).getByRole('button', { name: 'Voir la correction' }).click();
  await expect(retour(page)).toHaveClass(/\bfaux\b/); expect(await page.evaluate(() => window.__route.partie.vies)).toBe(1);
  // Question à choix : pas de second essai.
  await page.locator('#b-suivant').click(); await repondre(page, false);
});

test('écriture à revoir : autant d’essais qu’il faut, sans pénalité', async ({ page }) => {
  await ouvrir(page); await partie(page, ['frac.somme', 'pui.sci', 'ari.decomp']);
  const { n, d } = await page.evaluate(() => { const { rep } = window.__route.partie.qs[0]; return { n: Number(rep.n), d: Number(rep.d) }; });
  for (const k of [6, 2]) { await valider(page, `${n * k}/${d * k}`); await expect(essai(page)).toContainText('n’est pas irréductible'); await expect(essai(page)).toHaveClass(/presque/); }
  await corriger(page); expect((await lue(page)).comp['frac.somme']).toMatchObject({ dr: 1, ew: 1, ok: 1 });
  // Écriture scientifique : une valeur fausse n'est jamais dite juste.
  await page.locator('#b-suivant').click();
  await page.locator('.g-champ[data-i="0"]').fill('2×3'); await page.locator('.g-champ[data-i="1"]').fill('40'); await page.locator('#b-valider').click();
  await expect(essai(page)).toContainText('second essai'); await expect(essai(page)).not.toContainText('juste');
  await corriger(page); await page.locator('#b-suivant').click();
  // Un produit exact dont les facteurs ne sont pas tous premiers.
  await valider(page, `1×${await page.evaluate(() => String(window.__route.partie.qs[2].rep.n))}`); await expect(essai(page)).toContainText('ne sont pas des nombres premiers');
  await corriger(page); expect(await page.evaluate(() => [window.__route.partie.bonnes, window.__route.partie.vies, window.__route.partie.rattrapees.length])).toEqual([3, 3, 1]);
});

test('rangement : second essai, le classement reste à corriger', async ({ page }) => {
  await ouvrir(page); await partie(page, ['frac.ordre', 'frac.ordre']);
  await page.locator('#b-valider').click(); await expect(page.locator('#s-aide')).toContainText('Range tous les nombres');
  await saisir(page, false); await page.locator('#b-valider').click();
  await expect(essai(page)).toContainText('Tu as un second essai'); await expect(page.locator('.o-rangee .o-puce')).toHaveCount(4);
  await page.locator('[data-act="raz-ordre"]').click(); await repondre(page);
});

test('factorisation incomplète : acceptée, avec une remarque', async ({ page }) => {
  await ouvrir(page);
  await page.evaluate(() => { const r = window.__route; do r.essai(['lit.factoriser']); while (!/^\d\*x/.test(r.partie.qs[0].rep)); });
  const [k, a, b] = await page.evaluate(() => window.__route.partie.qs[0].rep.match(/-?\d+/g).map(Number));
  await valider(page, `x(${k * a}x${b < 0 ? '−' : '+'}${Math.abs(k * b)})`);
  await expect(retour(page)).toHaveClass(/\bbon\b/); await expect(retour(page).locator('.r-motif')).toContainText('tu peux encore factoriser');
});

const lancerBlanc = async page => { await ouvrir(page, { query: '?vue=journal' }); await page.locator('#journal [data-act="blanc"]').click(); await modale(page, 'go').click(); await expect(page.locator('#minuterie')).toBeVisible(); };
const enonces = page => page.evaluate(() => window.__route.partie.qs.map(q => [q.q, q.slot, q.o, q.ordre, q.items && q.items.map(x => x.tex)]));

test('brevet blanc : la copie survit à un rechargement, avec ses questions, ses réponses et son heure de fin', async ({ page }) => {
  await lancerBlanc(page);
  for (let i = 0; i < 4; i++) { await saisir(page); await page.locator('#ep-suiv').click(); }
  const avant = { qs: await enonces(page), ...(await page.evaluate(() => { const p = window.__route.partie; return { reponses: p.reponses, fin: p.fin, i: p.i }; })) };
  await page.reload();
  await expect(page.locator('#modale-boite')).toContainText('4 réponses sur 9'); await modale(page, 'reprendre').click();
  await expect(page.locator('#ep-etat')).toHaveText('4 réponses sur 9');
  expect({ qs: await enonces(page), ...(await page.evaluate(() => { const p = window.__route.partie; return { reponses: p.reponses, fin: p.fin, i: p.i }; })) }).toEqual(avant);
  for (let i = 4; i < 9; i++) { await saisir(page); if (i < 8) await page.locator('#ep-suiv').click(); }
  await page.locator('#ep-rendre').click(); await modale(page, 'rendre').click();
  await expect(page.locator('#copie .c-score')).toHaveText('6/6'); expect((await lue(page)).blancs).toHaveLength(1);
  await page.reload(); await expect(page.locator('#modale')).toBeHidden();
});

test('brevet blanc interrompu : proposé avant tout nouveau départ, puis abandonné', async ({ page }) => {
  await lancerBlanc(page); await page.goto(JEU + '?vue=journal');
  await expect(page.locator('#modale-boite')).toContainText('aucune réponse'); await page.keyboard.press('Escape'); await demarrer(page);
  await page.locator('#b-journal').click(); await page.locator('#journal [data-act="blanc"]').click();
  await expect(modale(page, 'reprendre')).toBeVisible(); await modale(page, 'abandonner').click();
  await expect(modale(page, 'go')).toBeVisible(); await modale(page, 'non').click();
  await page.reload(); await expect(page.locator('#modale')).toBeHidden(); expect((await lue(page)).blancs).toEqual([]);
});

test('brevet blanc interrompu : temps écoulé pendant l’absence, la copie est corrigée telle quelle', async ({ page }) => {
  await lancerBlanc(page); await saisir(page);
  await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('route-du-brevet:epreuve')); c.debut -= 3600e3; localStorage.setItem('route-du-brevet:epreuve', JSON.stringify(c)); });
  await page.reload(); await expect(page.locator('#modale-titre')).toContainText('temps écoulé'); await modale(page, 'reprendre').click();
  await expect(page.locator('#copie .c-auto')).toBeVisible(); await expect(page.locator('#copie .c-item.c-ok')).toHaveCount(1);
  expect((await lue(page)).blancs).toMatchObject([{ bonnes: 1, n: 9 }]);
});

test('copie abîmée ou d’une version précédente du site : abandonnée sans bruit', async ({ page }) => {
  await lancerBlanc(page); await saisir(page);
  const copie = await page.evaluate(() => localStorage.getItem('route-du-brevet:epreuve'));
  const change = f => { const c = JSON.parse(copie); f(c); return JSON.stringify(c); };
  for (const texte of ['{"mode":', 'null', '[]', change(c => { c.qs[2].empreinte++; }), change(c => { c.qs[0].comp = 'inconnu'; }), change(c => { c.debut = '<img src=x>'; }), change(c => { c.mode = 'finale'; })]) {
    await page.evaluate(t => localStorage.setItem('route-du-brevet:epreuve', t), texte);
    await page.reload(); await expect(page.locator('#hud-etoiles')).toHaveText(/^0\//); await expect(page.locator('#modale'), texte.slice(0, 40)).toBeHidden();
  }
  // Une réponse qui n'a pas la forme attendue est oubliée ; le reste de la copie est gardé.
  await page.evaluate(t => localStorage.setItem('route-du-brevet:epreuve', t), change(c => { c.reponses = c.reponses.map(() => ({ toString: 1 })); }));
  await page.reload(); await modale(page, 'reprendre').click(); await expect(page.locator('#ep-etat')).toHaveText('0 réponse sur 9');
});

test('la même copie dans deux onglets n’est comptée qu’une fois', async ({ page, context }) => {
  await lancerBlanc(page); await saisir(page);
  const autre = await context.newPage(); await ouvrir(autre); await modale(autre, 'reprendre').click();
  await autre.locator('#ep-suiv').click(); await autre.locator('#ep-rendre').click(); await modale(autre, 'rendre').click(); await expect(autre.locator('#copie .c-score')).toBeVisible();
  await page.locator('#ep-suiv').click(); await expect(page.locator('#ecran-carte')).toHaveClass(/actif/); await expect(page.locator('#toast')).toContainText('dans un autre onglet');
  expect((await lue(page)).blancs).toHaveLength(1);
});

test('« Tout effacer » efface aussi la copie en cours', async ({ page }) => {
  await lancerBlanc(page); await page.locator('#b-reglages').click(); await modale(page, 'raz').click(); await modale(page, 'tout').click();
  await page.reload(); await expect(page.locator('#modale')).toBeHidden(); expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k.endsWith(':epreuve')))).toEqual([]);
});

test('touche Retour : une confirmation pendant l’épreuve, un écran à la fois ailleurs', async ({ page }) => {
  await page.goto('/fr/ressources/route-du-brevet/'); await lancerBlanc(page); await saisir(page);
  await page.goBack(); await expect(page.locator('#modale-titre')).toHaveText('Quitter l’épreuve ?');
  await page.goBack(); await expect(page.locator('#modale')).toBeHidden(); await expect(page.locator('#ecran-quiz')).toHaveClass(/actif/); await expect(page.locator('#ep-etat')).toHaveText('1 réponse sur 9');
  await page.goBack(); await modale(page, 'quitter').click(); await expect(page.locator('#ecran-journal')).toHaveClass(/actif/);
  await page.goBack(); await expect(page.locator('#ecran-carte')).toHaveClass(/actif/);
  // Sur la carte, plus rien à fermer : la touche quitte le jeu.
  await page.goBack(); await expect(page).toHaveURL(/ressources\/route-du-brevet/);
});

test('énigmes du jour : toujours une question jamais vue, même avec beaucoup d’erreurs à reprendre', async ({ page }) => {
  const rate = { b: 1, due: Date.now() - 1e6, n: 3, ok: 1, der: Date.now() - 2e8, dr: 0, ew: .3 };
  const comp = Object.fromEntries(['frac.somme', 'frac.quotient', 'frac.ordre', 'rel.somme', 'rel.ordre', 'pui.valeur', 'pui.sci', 'lit.double', 'eq.lineaire', 'fixe:droites:3'].map(c => [c, rate]));
  await ouvrir(page, { sauvegarde: avancee({ comp }) });
  const series = await page.evaluate(() => Array.from({ length: 40 }, () => window.__route.jour().slice(0, 5).map(q => q.comp)));
  for (const s of series) { expect(new Set(s).size).toBe(5); expect(s.filter(c => !comp[c])).toHaveLength(1); }
});

test('une question de cours ratée est suivie seule, et une ancienne sauvegarde garde son estimation', async ({ page }) => {
  const ancien = { b: 3, due: Date.now() + 1e8, n: 6, ok: 6, der: Date.now() - 1e6, dr: 1, ew: 1 };
  await ouvrir(page, { sauvegarde: { comp: { 'fixe:droites': ancien } }, query: '?etape=droites' });
  await expect(page.locator('#fiche .barre-maitrise')).toHaveAttribute('aria-label', /1 maîtrisée/);
  await partie(page, ['droites#1', 'droites#2']); const c = await page.evaluate(() => window.__route.partie.qs[0].comp); expect(c).toMatch(/^fixe:droites:\d+$/);
  await repondre(page, false); const { comp } = await lue(page);
  expect(comp[c]).toMatchObject({ n: 1, dr: 0 }); expect(comp['fixe:droites']).toMatchObject({ n: 6, dr: 1 });
});
