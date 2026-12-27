// Le mode Raisonnement, joué comme un élève, du pari au Défi Feynman. window.__route ne sert qu'à lire les bonnes réponses.
import { test, expect, ouvrir, demarrer, lieu, modale, lue, CLE } from './aides.mjs';

const BROUILLON = 'route-du-brevet:raisonnement';
async function clic(page, ...ids) { for (const id of ids) await page.locator('#' + id).click(); }
const regler = (page, id, v) => page.locator('#' + id).fill(String(v));
const N = (n, id) => Array(n).fill(id);
/* Le dernier retour affiché : 1 juste, 0 à revoir, 2 neutre. */
const retour = (page, ton, ou = '#ra-etape') => expect(page.locator(`${ou} .ra-retour`).last()).toHaveClass(new RegExp(`\\bt${ton}\\b`));
/* Touche le croisement de deux lignes du quadrillage de la bougie : x heures, y centimètres. */
async function toucher(page, x, y) {
  const position = await page.evaluate(([x, y]) => {
    const s = document.querySelector('#at-dessin'), l = s.querySelectorAll('.ra-g'), o = s.getBoundingClientRect(), v = l[x].getBoundingClientRect(), h = l[11 + y / 3].getBoundingClientRect();
    return { x: v.left + v.width / 2 - o.left, y: h.top + h.height / 2 - o.top };
  }, [x, y]);
  await page.locator('#at-dessin').click({ position }); await clic(page, 'at-ok');
}
/* L'écran courant tient en largeur, ici puis sur un téléphone de 320 px. */
async function tient(page) {
  const trop = () => page.evaluate(() => {
    const r = document.querySelector('#raison'), bord = r.getBoundingClientRect().left + r.clientWidth + 1;
    const l = [...r.querySelectorAll('.ra-travail *, .ra-sit *')].filter(e => !e.closest('svg, .sr, .katex-mathml')).map(e => [e, e.getBoundingClientRect()]).filter(([, b]) => b.width && b.right > bord);
    return [...(r.scrollWidth > r.clientWidth + 1 ? [`page : ${r.scrollWidth} > ${r.clientWidth}`] : []), ...l.map(([e, b]) => `${e.tagName} ${e.id || e.className} : ${Math.round(b.right)}`)].slice(0, 4);
  });
  const taille = page.viewportSize();
  await expect.poll(trop).toEqual([]);
  await page.setViewportSize({ width: 320, height: 640 }); await expect.poll(trop, '320 px').toEqual([]);
  await page.setViewportSize(taille);
}
const contenu = (page, id) => page.evaluate(i => {
  const s = window.__route.RAISONNEMENTS.find(x => x.id === i), q = x => ({ id: x.id, juste: x.o.findIndex(o => o[2]), faux: x.o.findIndex(o => !o[2]) }), d = ok => s.demarches.find(x => !!x.ok === ok).id;
  return { comprendre: s.comprendre.map(q), lecture: q(s.lecture), chemin: { juste: d(true), faux: d(false) }, copies: s.copies.map(c => ({ err: c.err, n: c.l.length })), mot: s.feynman.interdits[0][0], exemple: s.feynman.exemple };
}, id);

/* Par situation : l'atelier, avec une erreur à expliquer en route ; les résultats ; la variation. */
const SITUATIONS = {
  milliard: {
    lien: '?univers=archipel',
    async atelier(p) { await regler(p, 'at-c', 500); await clic(p, 'at-ok', 'at-d-100'); await retour(p, 0); await clic(p, 'at-d-60', 'at-d-60', 'at-d-24', 'at-d-365'); },
    async resultats(p) { await regler(p, 'r-duree', '31,7'); await clic(p, 'ra-suite'); await expect(p.locator('#ra-msg')).toContainText('unité'); await p.locator('#r-duree_u').selectOption('années'); },
    variation: p => clic(p, ...N(3, 'rg-r-p'), 'rg-h-m')
  },
  euler: {
    lien: '?univers=galaxie', confort: true,
    async atelier(p) { await clic(p, 'at-ok'); await retour(p, 0); await regler(p, 'at-c', 40); await clic(p, 'at-ok'); },
    async resultats(p) { await clic(p, 'r-rep-1'); await regler(p, 'r-n', '40'); },
    variation: p => clic(p, 'rg-c-p', ...N(9, 'rg-c-m'))
  },
  bougie: {
    lien: '?univers=galaxie',
    async atelier(p) { await toucher(p, 9, 24); await retour(p, 0); await toucher(p, 0, 24); await toucher(p, 2, 18); await toucher(p, 4, 9); await retour(p, 0); await toucher(p, 4, 12); await clic(p, 'at-ok'); },
    async resultats(p) { await p.locator('#r-heure').selectOption('3'); await clic(p, 'r-eclaire-1'); },
    variation: p => clic(p, ...N(3, 'rg-h-p'), ...N(3, 'rg-h-m'), 'rg-d-p')
  },
  leibniz: {
    lien: '?univers=archipel', confort: true,
    async atelier(p) { await clic(p, 'at-56', 'at-ok'); await retour(p, 0); await clic(p, 'at-65', 'at-ok', 'at-66', 'at-ok'); },
    async resultats(p) { await regler(p, 'r-p11', '2/36'); await regler(p, 'r-p12', '2,8 %'); await clic(p, 'r-rep-1'); },
    variation: p => clic(p, 'si-100', 'si-10000')
  },
  phare: {
    lien: '?univers=archipel',
    async atelier(p) { await regler(p, 'at-c', 17); await clic(p, 'at-ok'); await retour(p, 0); await regler(p, 'at-c', 12); await clic(p, 'at-ok', 'at-d-O'); await retour(p, 0); await clic(p, 'at-d-M'); },
    async resultats(p) { await regler(p, 'r-d', '25,2'); await p.locator('#r-d_u').selectOption('km'); },
    async variation(p) { await regler(p, 'si-c', 200); await clic(p, 'si-r-0'); await retour(p, 0, '#ra-si'); await clic(p, 'si-r-2'); }
  }
};

for (const [id, S] of Object.entries(SITUATIONS)) test(`${id} : du pari au Défi Feynman`, async ({ page }) => {
  await ouvrir(page, { sauvegarde: { confort: !!S.confort }, query: `${S.lien}&raison=${id}` });
  const s = await contenu(page, id), titre = page.locator('#ra-titre');

  // 1. Comprendre : le pari n'est pas jugé ; une erreur explique et laisse recommencer.
  await expect(titre).toHaveText('Comprendre la situation'); await expect(page.locator('#ra-e-1')).toBeDisabled();
  await clic(page, 'pari-0'); await expect(page.locator('#ra-etape .ra-retour')).toHaveCount(0);
  for (const q of s.comprendre) { await clic(page, `q-${q.id}-${q.faux}`); await retour(page, 0); await clic(page, `q-${q.id}-${q.juste}`); await retour(page, 1); }
  await tient(page); await clic(page, 'ra-suite');

  // 2. Représenter, puis faire parler le dessin.
  await expect(titre).toHaveText('Représenter la situation'); await tient(page);
  await S.atelier(page);
  await clic(page, `q-lecture-${s.lecture.faux}`); await retour(page, 0); await clic(page, `q-lecture-${s.lecture.juste}`); await retour(page, 1);
  await tient(page); await clic(page, 'ra-suite');

  // 3. Choisir : une impasse est expliquée, un chemin qui aboutit ouvre la suite.
  await clic(page, `d-${s.chemin.faux}`); await retour(page, 0); await expect(page.locator('#ra-suite')).toHaveCount(0);
  await clic(page, `d-${s.chemin.juste}`); await retour(page, 1); await tient(page); await clic(page, 'ra-suite');

  // 4. Rédiger : ni copie vide, ni résultat oublié. Une propriété hors programme est donnée, comme dans un sujet ; une hypothèse permise est rappelée.
  await expect(page.locator('#ra-etape .ra-retour.t2')).toHaveCount(id === 'phare' ? 1 : 0);
  await expect(page.locator('#ra-etape > .ra-note', { hasText: 'Tu peux supposer' })).toHaveCount(id === 'bougie' ? 1 : 0);
  await clic(page, 'ra-suite'); await expect(page.locator('#ra-msg')).toContainText('trop courte');
  await page.locator('#t1').fill("Je pars des données de l'énoncé. Je calcule ensuite étape par étape, en gardant les unités. Donc voici ma conclusion.");
  await clic(page, 'ra-suite'); await expect(page.locator('#ra-msg')).toContainText('manque un résultat');
  await S.resultats(page); await clic(page, 'ra-aide'); await expect(page.locator('.ra-aides li')).toHaveCount(1);
  await tient(page); await clic(page, 'ra-suite');

  // 5. Comparer : le résultat, les erreurs des autres, Lina, la réécriture, et seulement alors une correction.
  await expect(titre).toHaveText('Comparer et corriger');
  await expect(page.locator('#ra-etape .ra-bloc').first().locator('.ra-retour.t1')).not.toHaveCount(0);
  await expect(page.locator('#ra-etape .ra-bloc').first().locator('.ra-retour.t0')).toHaveCount(0);
  await expect(page.locator('#ra-lina')).toHaveCount(0); await clic(page, 'ra-cop-trois');
  for (const [i, c] of s.copies.entries()) { await clic(page, `c-${i}-${(c.err + 1) % c.n}`, `c-${i}-${c.err}`); await expect(page.locator(`#c-${i}-${c.err}`)).toHaveClass(/fausse/); }
  await tient(page);
  for (let k = 0; k < 5; k++) { if (k % 2) await clic(page, 'ph-non', 'ph-suite'); else await clic(page, 'ph-1', 'ph-oui'); }
  await expect(page.locator('#ra-lina .ra-points .oui')).toHaveCount(3); await expect(page.locator('#ra-reecrire li')).toHaveCount(2);
  await page.locator('#t2').fill("Je pars des données de l'énoncé. Je calcule ensuite étape par étape. Voici la phrase qui manquait à Lina. Donc voici ma conclusion.");
  await clic(page, 'ra-relit', 'ph-2', 'ph-oui', 'ph-2', 'ph-oui');
  await expect(page.locator('#ra-lina .ra-points .oui')).toHaveCount(5); await expect(page.locator('#ra-corr')).toHaveCount(0);
  await clic(page, 'ra-voircorr'); await expect(page.locator('#ra-corr .ra-moi')).toContainText('la phrase qui manquait à Lina');
  await tient(page); await clic(page, 'ra-suite');

  // Défi Feynman : un mot savant est repéré, un texte trop long aussi ; le reste n'est pas jugé.
  await page.locator('#t3').fill(`J'emploie un mot savant, ${s.mot.toUpperCase()}, et je crois avoir tout expliqué.`);
  await expect(page.locator(`#ra-interdits .vu[data-mot="${s.mot}"]`)).toHaveCount(1);
  await clic(page, 'ra-envoyer'); await expect(page.locator('#ra-msg')).toContainText('Lina ne connaît pas');
  await page.locator('#t3').fill('Voici une idée. En voici une autre. Et encore une. Cela fait beaucoup pour elle.');
  await clic(page, 'ra-envoyer'); await expect(page.locator('#ra-msg')).toContainText('quatre phrases');
  await page.locator('#t3').fill(s.exemple.replace(/\$/g, '')); await expect(page.locator('#ra-interdits .vu')).toHaveCount(0);
  await clic(page, 'ra-envoyer'); await expect(page.locator('#ra-e-5')).toHaveAttribute('aria-current', 'step');
  expect((await lue(page)).raison).toEqual({ [id]: { faite: true, date: expect.any(Number) } });

  // Et si l'on changeait quelque chose ? Puis la carte et le journal gardent la trace.
  await S.variation(page); await retour(page, 1, '#ra-si'); await tient(page);
  await clic(page, 'ra-carte'); await expect(page.locator(`#carte .lieu[data-id="raison:${id}"]`)).toHaveClass(/\bfait\b/);
  await clic(page, 'b-journal'); await expect(page.locator(`#journal [data-raison="${id}"]`)).toContainText('terminé');
});

test('de la carte à la question, puis retour sans rien perdre', async ({ page }) => {
  await ouvrir(page); await demarrer(page);
  await lieu(page, 'proportions', 'explorer'); await lieu(page, 'raison:bougie', 'raison');
  await expect(page.locator('#ra-sit h2')).toHaveText('La bougie du phare');
  await clic(page, 'pari-1', 'b-retour');
  await expect(page.locator('#ecran-carte')).toHaveClass(/actif/);
  await lieu(page, 'raison:bougie', 'raison');
  await expect(page.locator('#pari-1')).toHaveAttribute('aria-pressed', 'true');
});

test('au clavier seul, la bougie se joue sans perdre le focus', async ({ page }) => {
  await ouvrir(page, { query: '?raison=bougie' });
  const s = await contenu(page, 'bougie');
  const entree = async id => {
    await page.locator('#' + id).focus(); await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => !!document.activeElement.closest('#ra-etape')), id).toBe(true);
  };
  await expect(page.locator('#ra-titre')).toBeFocused();
  await entree('pari-0'); for (const q of s.comprendre) await entree(`q-${q.id}-${q.juste}`);
  await entree('ra-suite'); await expect(page.locator('#ra-titre')).toBeFocused();
  let [x, y] = [5, 15];
  for (const [a, b] of [[0, 24], [2, 18], [4, 12]]) {
    await page.locator('#at-dessin').focus();
    for (; x !== a; x += Math.sign(a - x)) await page.keyboard.press(a > x ? 'ArrowRight' : 'ArrowLeft');
    for (; y !== b; y += 3 * Math.sign(b - y)) await page.keyboard.press(b > y ? 'ArrowUp' : 'ArrowDown');
    await expect(page.locator('#at-lu')).toHaveText(new RegExp(`^${a}\\sh .*\\s${b}\\scm$`));
    await page.keyboard.press('Enter');
  }
  await entree('at-ok'); await entree(`q-lecture-${s.lecture.juste}`); await entree('ra-suite');
  await entree(`d-${s.chemin.juste}`); await entree('ra-suite');
  await page.locator('#am-0').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#t1')).toBeFocused(); await page.keyboard.type('elle brûle toujours à la même vitesse.');
  await expect(page.locator('#t1')).toHaveValue(/^\p{Lu}.* elle brûle toujours à la même vitesse\.$/u);
});

test('à l’ouverture d’une étape, le titre prend le focus, mais jamais à un champ déjà touché', async ({ page }) => {
  await ouvrir(page, { query: '?raison=phare' }); await expect(page.locator('#ra-titre')).toBeFocused();
  await page.evaluate(k => sessionStorage.setItem(k, JSON.stringify({ phare: { e: 3, max: 3, pari: 1, dem: 'pythagore', vue: 'pythagore' } })), BROUILLON);
  await page.addInitScript(() => {
    const guet = new MutationObserver(() => { const c = document.querySelector('#t1'); if (c) { guet.disconnect(); c.focus(); setTimeout(() => { window.passe = true; }, 200); } });
    guet.observe(document, { childList: true, subtree: true });
  });
  await page.reload(); await page.waitForFunction(() => window.passe);
  await expect(page.locator('#t1')).toBeFocused();
});

test('le texte de l’élève reste dans l’onglet : retrouvé au rechargement, absent ailleurs', async ({ page, context }) => {
  await ouvrir(page, { query: '?raison=phare' });
  await page.evaluate(k => sessionStorage.setItem(k, JSON.stringify({ phare: { e: 3, max: 3, pari: 1, dem: 'pythagore', vue: 'pythagore' } })), BROUILLON);
  await page.reload();
  await page.locator('#t1').fill('Zanzibar : je trace le triangle, puis je calcule. <b>Voilà</b>'); await regler(page, 'r-d', '25,2');
  await page.reload();
  await expect(page.locator('#t1')).toHaveValue('Zanzibar : je trace le triangle, puis je calcule. <b>Voilà</b>'); await expect(page.locator('#r-d')).toHaveValue('25,2');
  expect(await page.evaluate(() => Object.values({ ...localStorage }).join())).not.toContain('Zanzibar');
  const autre = await context.newPage(); await ouvrir(autre, { query: '?raison=phare' });
  await expect(autre.locator('#ra-titre')).toHaveText('Comprendre la situation'); await expect(autre.locator('#raison')).not.toContainText('Zanzibar');
});

/* Trois brouillons arrivés à l'étape « Comparer » : l'erreur de la copie B, une réponse juste, et une recherche commencée avant que le choix n'existe. */
const ARRIVES = {
  bougie: { e: 4, max: 4, pari: 0, dem: 'brule', vue: 'brule', texte: 'Elle perd 6 cm en 2 h. Il reste 18 cm.', res: { heure: '0', eclaire: 'Non' } },
  phare: { e: 4, max: 4, pari: 1, dem: 'pythagore', vue: 'pythagore', texte: 'Le triangle est rectangle.', res: { d: '25,2', d_u: 'km' } },
  milliard: { e: 4, max: 4, pari: 1, texte: 'Je divise par 60.', sansRes: true, cop: { 0: 3 } }
};
test('avant de relire sa copie, l’élève cherche l’erreur dans trois copies, ou en lit une déjà repérée', async ({ page }) => {
  await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem(k)) sessionStorage.setItem(k, v); }, [BROUILLON, JSON.stringify(ARRIVES)]);
  const copies = page.locator('#ra-copies .ra-copie'), bloc = page.locator('#ra-copies');

  // Il peut essayer, renoncer, et lire à la place la copie qui se trompe comme lui.
  await ouvrir(page, { query: '?raison=bougie' });
  await expect(page.locator('#ra-etape .ra-retour.t0')).toContainText('La copie B fait la même erreur.');
  await expect(copies).toHaveCount(0); await expect(page.locator('#ra-lina')).toHaveCount(0);
  await clic(page, 'ra-cop-trois'); await expect(copies).toHaveCount(3); await clic(page, 'c-0-0'); await tient(page);
  await clic(page, 'ra-cop-une'); await expect(bloc.locator('h3')).toBeFocused();
  await expect(copies).toHaveCount(1); await expect(copies).toContainText('Copie B'); await expect(bloc).toContainText('sans doute aussi la tienne');
  await expect(page.locator('#c-1-2')).toHaveClass(/fausse/); await expect(page.locator('#c-1-2')).toHaveAccessibleName(/^Première erreur : /); await expect(copies.locator('.ra-retour')).toContainText('périodes de 2 h');
  await tient(page);
  await clic(page, 'ra-copfin'); await expect(page.locator('#ra-lina h3')).toBeFocused();
  // Le choix survit au rechargement ; les deux autres copies restent ouvertes à qui veut chercher.
  await page.reload(); await expect(copies).toHaveCount(1); await expect(page.locator('#ra-lina')).toBeVisible();
  await clic(page, 'ra-cop-trois'); await expect(copies).toHaveCount(3); await expect(page.locator('#c-1-2')).toHaveClass(/fausse/); await expect(page.locator('#c-0-3')).toBeEnabled();

  // Réponse juste : l'erreur la plus courante. Un brouillon plus ancien retrouve ses trois copies.
  await ouvrir(page, { query: '?raison=phare' }); await clic(page, 'ra-cop-une'); await expect(copies).toHaveCount(1); await expect(bloc).toContainText('On la rencontre souvent');
  await ouvrir(page, { query: '?raison=milliard' }); await expect(copies).toHaveCount(3); await expect(page.locator('#c-0-3')).toHaveClass(/fausse/); await expect(page.locator('#ra-copfin')).toBeVisible();
});

const FINI = { e: 5, max: 5, pari: 0, dem: 'brule', vue: 'brule', texte: 'Elle perd <b>3 cm</b> par heure.\nDonc elle tient 8 h.', lina: { 0: { p: 'x', ok: 1 }, 2: { p: '', ok: 0 } }, feyn: 'Zanzibar, toutes les deux heures, une tranche disparaît.', fait: true };
/* Une situation terminée, telle que l'élève la retrouve dans son onglet. */
async function terminee(page) {
  await page.addInitScript(([k, v]) => {
    window.print = () => { window.imprimee = true; };
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.copie = t; return Promise.resolve(); } } });
    if (!sessionStorage.getItem('brouillon')) { sessionStorage.setItem('brouillon', '1'); sessionStorage.setItem(k, v); }
  }, [BROUILLON, JSON.stringify({ bougie: FINI })]);
  await ouvrir(page, { sauvegarde: { nom: 'Emmy', raison: { bougie: { faite: true, date: 1766500000000 } } }, query: '?raison=bougie' });
}

test('l’élève imprime ou copie son travail, avec les questions de Lina', async ({ page }) => {
  await terminee(page);
  await clic(page, 'ra-copier'); await expect(page.locator('#ra-copie-ok')).toHaveText('Texte copié.');
  const copie = await page.evaluate(() => window.copie);
  for (const t of ['La bougie du phare', 'Elle perd <b>3 cm</b> par heure.', 'Ma copie répond.', 'Je dois compléter ma copie.', 'Zanzibar']) expect(copie).toContain(t);
  expect(copie).not.toMatch(/\$|undefined|katex/);
  await clic(page, 'ra-imprimer'); expect(await page.evaluate(() => window.imprimee)).toBe(true);
  await page.emulateMedia({ media: 'print' });
  const feuille = page.locator('#ra-impression');
  await expect(feuille).toBeVisible(); await expect(page.locator('#ra-etape')).toBeHidden(); await expect(page.locator('#hud-etoiles')).toBeHidden();
  for (const t of ['Emmy', 'Elle perd <b>3 cm</b> par heure.', 'Je dois compléter ma copie.', 'Zanzibar']) await expect(feuille).toContainText(t);
  await expect(feuille.locator('b')).toHaveCount(0);
});

test('la copie imprimée est une feuille à carreaux, avec une marge pour le professeur', async ({ page, browserName }) => {
  const carreau = 19;
  for (const [id, dit] of [['milliard', 'Combien de temps'], ['euler', 'La formule donne-t-elle'], ['bougie', 'Tu peux supposer que'], ['leibniz', 'Leibniz a-t-il raison'], ['phare', 'Tu peux utiliser cette propriété']]) {
    await page.addInitScript(([k, i, r]) => { window.print = () => {}; sessionStorage.setItem(k, JSON.stringify({ [i]: r })); }, [BROUILLON, id, { ...FINI, dem: '', vue: '' }]);
    await page.emulateMedia({ media: 'screen' }); await ouvrir(page, { sauvegarde: { nom: 'Emmy' }, query: `?raison=${id}` });
    await clic(page, 'ra-imprimer'); await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#ra-impression .ra-imp-enonce')).toContainText(dit);
    const m = await page.evaluate(() => {
      const z = document.querySelector('#ra-impression'), b = s => z.querySelector(s).getBoundingClientRect(), f = b('.ra-imp-feuille'), e = b('.ra-imp-enonce');
      return { feuille: f.width, haut: [b('.ra-imp-enonce'), b('.ra-imp-reponse'), b('.ra-imp-bilan'), b('.ra-imp-explication')].map(r => r.top - f.top), enonce: e.height, gauche: Math.min(...[...z.querySelectorAll('h1, h2, p, div')].map(x => x.getBoundingClientRect().left)) - f.left, droite: Math.max(...[...z.querySelectorAll('h1, h2, p, div')].map(x => x.getBoundingClientRect().right)) - f.right, feuilles: z.querySelectorAll('.ra-imp-feuille').length };
    });
    const entier = x => Math.abs(x / carreau - Math.round(x / carreau)) < .06;
    expect(entier(m.enonce) && m.haut.every(entier), `${id} : l'écriture ne tombe pas sur les lignes ${JSON.stringify(m)}`).toBe(true);
    expect(m.feuille).toBeCloseTo(37 * carreau, 0); expect(m.gauche).toBeCloseTo(7 * carreau, 0); expect(m.droite).toBeLessThan(0);
    // Safari n'imprime un élément fixe qu'une fois : il a une feuille par page. Ailleurs, la même se répète.
    if (browserName === 'webkit') expect(m.feuilles).toBeGreaterThan(1); else expect(m.feuilles).toBe(1);
    if (browserName === 'chromium') expect((await page.pdf({ format: 'A4', preferCSSPageSize: false })).toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g), `${id} : une copie courte tient sur une page`).toHaveLength(1);
  }
});

for (const [acte, nom] of [['progression', 'Emmy'], ['tout', '']]) test(`effacer (${acte}) efface aussi les brouillons`, async ({ page }) => {
  await terminee(page);
  await clic(page, 'b-reglages'); await modale(page, 'raz').click(); await modale(page, acte).click();
  await expect(page.locator('#ecran-raison')).not.toHaveClass(/actif/);
  expect(await page.evaluate(k => sessionStorage.getItem(k), BROUILLON)).toBeNull();
  await expect(page.locator('#raison')).toBeEmpty();
  await expect(page.locator('#acc-nom')).toHaveValue(nom);
  expect(await page.evaluate(c => (JSON.parse(localStorage.getItem(c)) || { raison: {} }).raison, CLE)).toEqual({});
});

const ABIMES = { 'texte illisible': '{"bougie":', 'null': 'null', 'types faux': { bougie: { e: 'x', pari: null, q: 3, file: {}, texte: 7 } }, 'étape impossible': { bougie: { e: 42, max: 42 } }, 'atelier vide': { bougie: { e: 1, max: 1, pari: 0, at: {} } } };
for (const [nom, v] of Object.entries(ABIMES)) test(`brouillon abîmé (${nom}) : la situation s’ouvre quand même`, async ({ page }) => {
  await page.addInitScript(([k, t]) => sessionStorage.setItem(k, t), [BROUILLON, typeof v === 'string' ? v : JSON.stringify(v)]);
  await ouvrir(page, { query: '?raison=bougie' });
  await expect(page.locator('#ra-sit h2')).toHaveText('La bougie du phare');
  await expect(page.locator('#ra-etape')).not.toContainText(/NaN|undefined|Infinity/);
  await expect(page.locator('#ra-etape button').first()).toBeVisible();
});
