import fs from 'node:fs';
import { test, expect, ouvrir, demarrer, revenir, lieu, partie, jouer, repondre, epreuve, modale, lue, avancee, N } from './aides.mjs';

test('une étape réussie, enregistrée et retrouvée au rechargement', async ({ page }) => {
  await ouvrir(page); await demarrer(page);
  await lieu(page, 'nombres', 'explorer'); await lieu(page, 'fractions', 'etape');
  await jouer(page, [true, false, true, true, true]);
  await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('#modale-boite .res-ok')).toContainText('4 bonnes réponses sur 5');
  await modale(page, 'carte').click();
  await expect(page.locator('#hud-etoiles')).toHaveText(/^2\//);
  expect((await lue(page)).etapes.fractions).toEqual({ etoiles: 2, meilleur: 4, essais: 1, faite: true });
  await page.reload();
  await expect(page.locator('#hud-etoiles')).toHaveText(/^2\//);
});

test('trois erreurs arrêtent l’étape, sans la valider', async ({ page }) => {
  await ouvrir(page, { query: '?etape=thales' });
  await page.locator('#fiche [data-act="etape"]').click();
  await jouer(page, [false, false, false]);
  await expect(page.locator('#modale-boite .res-ko')).toBeVisible();
  expect((await lue(page)).etapes.thales).toEqual({ etoiles: 0, meilleur: 0, essais: 1, faite: false });
});

test('le défi d’un monde donne sa relique', async ({ page }) => {
  await ouvrir(page, { sauvegarde: avancee({ mondes: {} }) }); await demarrer(page);
  await expect(page.locator('#hud-reliques')).toHaveAttribute('aria-label', 'Reliques : 0 sur 5');
  await lieu(page, 'geometrie', 'explorer'); await lieu(page, 'defi:geometrie', 'defi');
  await jouer(page, N(6));
  await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('#modale-boite .res-ok')).toContainText('6 bonnes réponses sur 6');
  await expect(page.locator('#modale-boite .res-plus')).toHaveCount(0);
  await expect(page.locator('#hud-reliques')).toHaveAttribute('aria-label', 'Reliques : 1 sur 5');
});

test('« Pour aller plus loin » : une question de plus, après un score déjà acquis', async ({ page }) => {
  const plus = '#q-num .q-plus', bilan = { etoiles: 3, meilleur: 5, essais: 1, faite: true };
  await ouvrir(page, { query: '?etape=graphiques' });
  await expect(page.locator('#fiche .q-plus')).toHaveText('Pour aller plus loin');
  await page.locator('#fiche [data-act="etape"]').click();
  await expect(page.locator('#q-num')).toContainText('1 sur 5');
  await expect(page.locator('#quiz-pips .pip')).toHaveCount(6);
  await expect(page.locator(plus)).toHaveCount(0);
  await jouer(page, N(5));
  await expect(page.locator(plus)).toBeVisible();
  expect(await page.evaluate(() => ['lec.droite', 'lec.croisement'].includes(window.__route.partie.qs[5].comp))).toBe(true);
  expect((await lue(page)).etapes.graphiques).toEqual(bilan);
  // Une erreur ne coûte ni torche, ni étoile, ni score.
  await repondre(page, false);
  expect(await page.evaluate(() => window.__route.partie.vies)).toBe(3);
  await page.locator('#b-suivant').click();
  await expect(page.locator('#modale-boite .res-ok')).toContainText('5 bonnes réponses sur 5');
  await expect(page.locator('#modale-boite .res-plus')).toContainText('à revoir');
  expect((await lue(page)).etapes.graphiques).toEqual(bilan);
  // Réussie, elle est saluée sans changer le score ; quitter pendant cette question mène au résultat.
  await modale(page, 'rejouer').click(); await jouer(page, [true, true, false, true, true, true]);
  await expect(page.locator('#modale-boite .res-ok')).toContainText('4 bonnes réponses sur 5');
  await expect(page.locator('#modale-boite .res-plus')).toContainText('question réussie');
  await modale(page, 'rejouer').click(); await jouer(page, N(5)); await page.locator('#b-retour').click();
  await expect(page.locator('#modale-boite .res-ok')).toContainText('5 bonnes réponses sur 5');
});

const PLUS = ['rel.enquete', 'frac.reste', 'pui.chiffres', 'ari.partage', 'eq.carre', 'pc.egalite', 'prop.retour', 'fon.points', 'sta.groupes', 'pro.aumoins', 'dro.aires', 'pyth.espace', 'thales.equation', 'agr.cone', 'tri.identite', 'tri.roue', 'tri.aire', 'tri.visees', 'trigonometrie#27', 'trigonometrie#28', 'trigonometrie#29'];
for (let lot = 0; lot < 3; lot++) test(`« Pour aller plus loin » : un coup de pouce à ouvrir, une réponse acceptée, rien qui dépasse (${lot + 1}/3)`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await ouvrir(page); await demarrer(page);
  const aide = page.locator('#q-aide details'), texte = aide.locator('p');
  for (const g of PLUS.filter((_, i) => i % 3 === lot)) {
    await partie(page, ['frac.somme', '+' + g]);
    await expect(aide).toHaveCount(0);
    await jouer(page, [true]);
    await expect(page.locator('#q-num')).toContainText('hors score, sans risque pour tes');
    await expect(aide.locator('summary')).toHaveText(/^Un coup de pouce\s\?$/);
    await expect(texte).toBeHidden(); await aide.locator('summary').click(); await expect(texte).toBeVisible();
    expect(await page.evaluate(() => { const c = document.querySelector('#carte-question'); return [document.documentElement.scrollWidth <= innerWidth, c.scrollWidth <= c.clientWidth]; }), g).toEqual([true, true]);
    await repondre(page, true);
    await expect(aide).toHaveCount(0);
  }
});

test('petit téléphone : formules, figures et tableaux restent dans la carte, avant et après la réponse', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await ouvrir(page); await demarrer(page);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load()))); // les largeurs dépendent des polices de KaTeX, chargées à la première formule
  const source = fs.readFileSync(new URL('../../../../assets/jeux/route-du-brevet/generateurs.js', import.meta.url), 'utf8');
  const familles = [...source.match(/^const NOMS_GEN = \{[\s\S]*?^\};/m)[0].matchAll(/'([a-z]+\.[a-z.]+)':/g)].map(m => m[1]);
  expect(familles.length).toBeGreaterThan(130);
  const dehors = await page.evaluate(gens => gens.flatMap(g => {
    window.__route.essai([g]);
    const c = document.querySelector('#carte-question'), opt = c.querySelector('.opt'), champ = c.querySelector('#s-champ');
    const sort = quand => [...c.querySelectorAll('.katex-html, table, svg.fig')].filter(e => e.getBoundingClientRect().right > c.getBoundingClientRect().right).map(e => `${g}, ${quand} : ${e.textContent.slice(0, 60)}`);
    const avant = sort('avant');
    if (opt) opt.click(); else if (champ) { champ.value = '7/3'; champ.dispatchEvent(new Event('input', { bubbles: true })); c.querySelector('#b-valider').click(); }
    else if (c.querySelector('.o-reserve')) { for (let k = 0; k < 6; k++) c.querySelector('.o-reserve .o-puce:not([disabled])')?.click(); c.querySelector('#b-valider').click(); }
    return [...avant, ...sort('après')];
  }), familles);
  expect(dehors).toEqual([]);
});

test('brevet blanc : 6 bonnes réponses sur 9 font 4 points sur 6', async ({ page }) => {
  await ouvrir(page, { query: '?vue=journal' });
  await page.locator('#journal [data-act="blanc"]').click();
  await expect(page.locator('#regle-duree')).toContainText('20 min');
  await modale(page, 'go').click();
  await epreuve(page, N(9, 6));
  await expect(page.locator('#copie .c-score')).toHaveText('4/6');
  await expect(page.locator('#copie .c-item.c-ok')).toHaveCount(6);
  await page.locator('#copie .c-tete [data-act="journal"]').click();
  await expect(page.locator('.j-dernier')).toContainText('4 sur 6');
});

test('brevet blanc : Thalès une fois sur deux, trois questions de proportions, fonctions et données, jamais de vrai ou faux ni de question en plus', async ({ page }) => {
  await ouvrir(page); await demarrer(page);
  const { thales, donnees, vf, suites, cosinus, trigo, plus, tailles } = await page.evaluate(() => {
    const DONNEES = ['pourcentages', 'fonctions', 'graphiques', 'statistiques', 'probabilites'], r = { thales: 0, donnees: new Set(), vf: 0, suites: 0, cosinus: 0, trigo: 0, plus: 0, tailles: new Set() };
    for (let i = 0; i < 200; i++) { const qs = window.__route.epreuve(); r.tailles.add(qs.length); r.thales += qs.some(q => q.etape === 'thales'); r.donnees.add(qs.filter(q => DONNEES.includes(q.etape)).length); r.vf += qs.filter(q => q.type === 'vf').length; r.suites += qs.some(q => /^scr\.|^pc\.valeur/.test(q.comp)); r.cosinus += qs.some(q => q.comp === 'tri.cosinus'); r.trigo += qs.some(q => q.etape === 'trigonometrie' && q.comp !== 'tri.cosinus'); r.plus += qs.filter(q => q.plus).length; }
    return { ...r, tailles: [...r.tailles], donnees: [...r.donnees] };
  });
  expect(tailles).toEqual([9]); expect(plus).toBe(0); expect(vf).toBe(0); expect(donnees).toEqual([3]);
  expect(thales).toBeGreaterThan(65); expect(thales).toBeLessThan(135);
  expect(suites).toBeGreaterThan(10); expect(suites).toBeLessThan(80);
  expect(cosinus).toBeGreaterThan(10); expect(cosinus).toBeLessThan(80); expect(trigo).toBe(0);
});

test('temps écoulé : la copie est ramassée', async ({ page }) => {
  await ouvrir(page, { query: '?vue=journal' });
  await page.locator('#journal [data-act="blanc"]').click(); await modale(page, 'go').click();
  await page.evaluate(() => { window.__route.partie.fin = Date.now() + 500; });
  await expect(page.locator('#copie .c-auto')).toBeVisible();
  await expect(page.locator('#copie .c-score')).toHaveText('0/6');
});

test('épreuve finale réussie : diplôme au nom du joueur, sans interpréter son contenu', async ({ page }) => {
  await ouvrir(page, { sauvegarde: avancee({ nom: 'Zoé <b>Noether</b>' }) }); await demarrer(page);
  await lieu(page, 'finale', 'finale'); await modale(page, 'go').click();
  await epreuve(page, N(9));
  await expect(page.locator('#copie .c-score')).toHaveText('20/20');
  await page.locator('#copie .c-tete [data-act="tresor"]').click();
  await expect(page.locator('#diplome .d-nom strong')).toHaveText('Zoé <b>Noether</b>');
  await expect(page.locator('#diplome .d-mention')).toContainText('Très bien');
});

test('épreuve finale manquée, avec tiers-temps', async ({ page }) => {
  await ouvrir(page, { sauvegarde: avancee() }); await demarrer(page);
  await lieu(page, 'finale', 'finale');
  await page.locator('#modale-boite label.interrupteur').click();
  await expect(page.locator('#regle-duree')).toContainText('26 min 40 s');
  await modale(page, 'go').click();
  await expect(page.locator('#minuterie')).toContainText(/26:\d\d/);
  await epreuve(page, N(9, 4));
  await expect(page.locator('#copie .c-score')).toHaveText('8,9/20');
  await expect(page.locator('#copie [data-act="tresor"]')).toHaveCount(0);
  expect((await lue(page)).finale.faite).toBe(false);
});

test('énigmes du jour : série commencée, erreurs annoncées pour le lendemain', async ({ page }) => {
  await ouvrir(page, { query: '?vue=journal' });
  await page.locator('#journal [data-act="jour"]').click();
  await expect(page.locator('#quiz-pips .pip')).toHaveCount(6);
  await jouer(page, [false, true, true, true, true]);
  // La série du jour est acquise avant la question en plus, qui ne change pas le score.
  await expect(page.locator('#q-num')).toContainText('Pour aller plus loin'); await expect(page.locator('#q-num')).not.toContainText('sans risque');
  expect((await lue(page)).jour).toMatchObject({ bonnes: 4, n: 5 });
  await jouer(page, [false]);
  await expect(page.locator('#modale-titre')).toContainText('4 sur 5');
  await expect(page.locator('#modale-boite .res-liste li')).toHaveCount(1);
  await expect(page.locator('#modale-boite .res-plus')).toContainText('reviendra demain');
  await modale(page, 'journal').click();
  await expect(page.locator('.j-serie')).toContainText('1 jour');
});

test('énigmes du jour : un jour compte dès la cinquième réponse, et la console change de jour sans être rechargée', async ({ page }) => {
  const nous = jour => page.clock.setFixedTime(`2027-01-${jour}:00+01:00`);
  const serie = page.locator('#journal .j-serie'), lancer = page.locator('#journal [data-act="jour"]');
  await nous('12T18:00'); await ouvrir(page, { sauvegarde: { serie: { n: 3, dernier: '2027-01-11' } }, query: '?vue=journal' });
  await expect(serie).toHaveText('Série : 3 jours d’affilée. Joue aujourd’hui pour la prolonger.');
  await lancer.click(); await jouer(page, N(4)); await repondre(page);
  // L'élève ferme le jeu ici, sans toucher « Pour aller plus loin » : le jour est acquis.
  expect((await lue(page)).serie).toEqual({ n: 4, dernier: '2027-01-12' });
  await page.reload();
  await expect(serie).toHaveText('Série : 4 jours d’affilée, aujourd’hui compris.');
  // Rejouer le même jour ne change rien, et le jeu dit pourquoi.
  await lancer.click(); await jouer(page, N(5)); await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('#modale-boite .res-jour > p').first()).toHaveText('Tu avais déjà joué aujourd’hui : ta série reste à 4 jours. Reviens demain pour la prolonger.');
  await modale(page, 'journal').click(); await expect(lancer).toHaveText('Rejouer les énigmes du jour');
  // Le jeu reste ouvert jusqu'après minuit, puis pendant un jour sans jouer.
  await nous('13T00:00'); await revenir(page);
  await expect(serie).toHaveText('Série : 4 jours d’affilée. Joue aujourd’hui pour la prolonger.'); await expect(lancer).toHaveText('Lancer les énigmes du jour');
  await nous('14T08:00'); await revenir(page);
  await expect(serie).toHaveText('Dernière série : 4 jours d’affilée, jusqu’au 12 janvier.');
});

test('énigmes du jour : après un jour manqué, la série repart de 1', async ({ page }) => {
  await page.clock.setFixedTime('2027-02-03T18:00:00+01:00');
  await ouvrir(page, { sauvegarde: { serie: { n: 9, dernier: '2027-02-01' } }, query: '?vue=journal' });
  await expect(page.locator('#journal .j-serie')).toHaveText('Dernière série : 9 jours d’affilée, jusqu’au 1er février.');
  await page.locator('#journal [data-act="jour"]').click(); await jouer(page, N(5, 0)); await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('#modale-boite .res-jour > p').first()).toHaveText('Premier jour de ta série. Reviens demain pour la prolonger.');
  expect((await lue(page)).serie).toEqual({ n: 1, dernier: '2027-02-03' });
});

test('énigmes du jour : la question en plus vient d’une étape déjà travaillée, celle qui a été ratée d’abord', async ({ page }) => {
  const faite = { etoiles: 1, meilleur: 3, essais: 1, faite: true }, comp = { b: 1, due: Date.now() + 1e7, n: 1, ok: 0, der: Date.now(), dr: 0, ew: 0 };
  await ouvrir(page, { sauvegarde: { etapes: { fonctions: faite, thales: faite }, comp: { 'plus:thales:12': comp } } });
  const series = await page.evaluate(() => Array.from({ length: 40 }, () => window.__route.jour().map(q => [q.comp, q.plus])));
  for (const s of series) {
    expect(s).toHaveLength(6); expect(s.map(q => q[1])).toEqual([false, false, false, false, false, true]);
    expect(s[5][0]).toBe('plus:thales:12');
  }
});
