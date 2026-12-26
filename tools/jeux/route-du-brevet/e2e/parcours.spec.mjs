import { test, expect, ouvrir, demarrer, lieu, jouer, repondre, epreuve, modale, lue, avancee, N } from './aides.mjs';

test('une étape réussie, enregistrée et retrouvée au rechargement', async ({ page }) => {
  await ouvrir(page); await demarrer(page);
  await lieu(page, 'nombres', 'explorer'); await lieu(page, 'fractions', 'etape');
  await jouer(page, [true, false, true, true, true]);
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

test('brevet blanc : Thalès à chaque fois, une suite d’instructions de temps en temps, jamais de question en plus', async ({ page }) => {
  await ouvrir(page); await demarrer(page);
  const { thales, suites, plus, tailles } = await page.evaluate(() => {
    const r = { thales: 0, suites: 0, plus: 0, tailles: new Set() };
    for (let i = 0; i < 200; i++) { const qs = window.__route.epreuve(); r.tailles.add(qs.length); r.thales += qs.some(q => q.etape === 'thales'); r.suites += qs.some(q => /^scr\.|^pc\.valeur/.test(q.comp)); r.plus += qs.filter(q => q.plus).length; }
    return { ...r, tailles: [...r.tailles] };
  });
  expect(tailles).toEqual([9]); expect(thales).toBe(200); expect(plus).toBe(0);
  expect(suites).toBeGreaterThan(10); expect(suites).toBeLessThan(80);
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
  await jouer(page, [false, true, true, true, true]);
  await expect(page.locator('#modale-boite .res-liste li')).toHaveCount(1);
  await modale(page, 'journal').click();
  await expect(page.locator('.j-serie')).toContainText('1 jour');
});
