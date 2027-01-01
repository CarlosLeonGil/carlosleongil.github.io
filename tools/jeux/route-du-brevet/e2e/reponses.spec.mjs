import { test, expect, ouvrir, demarrer, partie, repondre, epreuve, taper, modale } from './aides.mjs';

// Un générateur par type de réponse : nombre, expression, décomposition, cases, rangement, choix, vrai ou faux ; puis deux figures calculées.
const TYPES = ['thales.longueur', 'lit.double', 'ari.decomp', 'pui.sci', 'frac.ordre', 'ari.premier', 'pyth.reciproque', 'tra.image', 'tra.rotation'];
for (const univers of ['archipel', 'galaxie', 'france']) test(`chaque type de réponse, juste puis fausse (${univers})`, async ({ page }) => {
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

/* Une question par famille de la lecture graphique, et les trois questions de cours qui ont une figure (rangs 14 à 16 de l'étape). */
const LECTURE = ['coordonnees', 'placer', 'image', 'antecedent', 'droite', 'croisement', 'tarifs', 'trajet', 'grandeur', 'recit', 'barres', 'secteurs'].map(g => 'lec.' + g).concat(['graphiques#14', 'graphiques#15', 'graphiques#16']);
for (const univers of ['archipel', 'galaxie', 'france']) test(`lecture graphique : figures complètes, dans la carte et décrites (${univers})`, async ({ page }) => {
  await ouvrir(page, { query: `?univers=${univers}` });
  for (const g of LECTURE) {
    // Vingt-cinq tirages par famille : une étiquette ne doit sortir du cadre pour aucune position des points.
    const defauts = await page.evaluate(g => {
      const vus = new Set(), carre = e => e.getBoundingClientRect();
      for (let i = 0; i < 25; i++) {
        window.__route.essai([g]);
        const svg = document.querySelector('#q-fig svg'), cadre = carre(svg), carte = carre(document.querySelector('#q-corps')), nom = svg.getAttribute('aria-label');
        for (const t of svg.querySelectorAll('text, .courbe, .axe')) { const r = carre(t); if (r.left < cadre.left - 3 || r.right > cadre.right + 3 || r.top < cadre.top - 3 || r.bottom > cadre.bottom + 3) vus.add(`hors du cadre : ${t.textContent || t.getAttribute('class')} (${nom})`); }
        if (/NaN|undefined|Infinity/.test(svg.outerHTML)) vus.add(`valeur invalide (${nom})`);
        if (document.querySelector('#carte-question [mathvariant]:not([mathvariant="normal"])')) vus.add(`attribut MathML abandonné (${nom})`);
        if (cadre.left < carte.left - 1 || cadre.right > carte.right + 1) vus.add(`plus large que la carte (${nom})`);
      }
      return [...vus];
    }, g);
    expect(defauts, g).toEqual([]);
    await expect(page.locator('#q-fig svg')).toHaveAccessibleName(/^(Graphique|Quatre graphiques|Diagramme)/);
    await repondre(page, false);
  }
});

/* Une question par famille de Scratch, et les cinq questions de cours qui ont un script. */
const SCRATCH = ['polygone', 'figure', 'deplacement', 'affectation', 'boucle', 'jusqua', 'si', 'calcul', 'hasard', 'motif', 'compteur', 'echange'].map(g => 'scr.' + g).concat(['scratch#13', 'scratch#14', 'scratch#17', 'scratch#18', 'scratch#19']);
for (const univers of ['archipel', 'galaxie', 'france']) test(`scripts : tous les blocs, dans la carte, même sur un petit écran (${univers})`, async ({ page }) => {
  await ouvrir(page, { query: `?univers=${univers}` });
  for (const large of [null, 320]) {
    if (large) { await page.setViewportSize({ width: large, height: 640 }); await page.evaluate(() => document.body.classList.add('confort')); }
    for (const g of SCRATCH) {
      const defauts = await page.evaluate(g => {
        const vus = new Set(), compter = s => s.reduce((n, [nom, a, b, c]) => n + 1 + (nom === 'repeter' || nom === 'jusqua' ? compter(b) : nom === 'si' ? compter(b) + (c ? compter(c) : 0) : 0), 0);
        for (let i = 0; i < 12; i++) {
          window.__route.essai([g]);
          const { fig } = window.__route.partie.qs[0], zone = document.querySelector('#q-corps'), planche = zone.querySelector('.sc-planche'), r = planche.getBoundingClientRect();
          if (planche.querySelectorAll('.sc').length !== compter(fig.s) + (fig.def ? 1 + compter(fig.def[1]) : 0)) vus.add('bloc manquant');
          if (/undefined|NaN|\[object/.test(zone.innerHTML)) vus.add('valeur invalide');
          if (planche.scrollWidth > planche.clientWidth || r.right > zone.getBoundingClientRect().right + 1) vus.add('plus large que la carte');
          for (const b of planche.querySelectorAll('.sc, .sc-val, .sc-rond, .sc-test')) { const c = b.getBoundingClientRect(), p = b.parentElement.closest('.sc, .sc-planche').getBoundingClientRect(); if (c.right > p.right + 1 || c.width < 8) vus.add(`déborde : ${b.textContent}`); }
          for (const b of document.querySelectorAll('#q-zone button, #q-zone input')) if (b.getBoundingClientRect().right > document.querySelector('#carte-question').getBoundingClientRect().right) vus.add(`hors de la carte : ${b.textContent || b.id}`);
          if (!!fig.dessins !== !!zone.querySelector('svg.sc-traces')) vus.add('tracé manquant');
        }
        return [...vus];
      }, g);
      expect(defauts, `${g}, ${large || 'taille normale'}`).toEqual([]);
    }
  }
});

test('scripts : lisibles à voix haute, repris dans la copie, erreur sur l’angle expliquée', async ({ page }) => {
  await ouvrir(page);
  await partie(page, ['scr.figure']);
  await expect(page.getByRole('group', { name: 'Script' }).getByRole('listitem').first()).toContainText('quand le drapeau vert est cliqué');
  await expect(page.locator('#q-fig svg.sc-traces')).toHaveAccessibleName(/^Figure 1 : .+ Figure 2 : .+ Figure 3 : .+ Figure 4 : /);
  // Angle entre deux côtés à la place de l'angle dont le lutin tourne.
  await page.evaluate(() => { const r = window.__route; do r.essai(['scr.polygone']); while (!r.partie.qs[0].q.includes('octogone régulier, en un seul tour')); });
  await expect(page.locator('.sc-trou')).toContainText('nombre à compléter');
  await page.locator('#s-champ').click(); await taper(page, '135'); await page.locator('#b-valider').click();
  await expect(page.locator('#q-retour .r-motif, #s-essai:not([hidden])')).toContainText('est l’angle de la figure, entre deux côtés');
  await partie(page, ['scr.figure', 'scr.motif'], 'blanc'); await epreuve(page, [false, null]);
  await expect(page.locator('#copie .sc-planche')).toHaveCount(2);
  await expect(page.locator('#copie .c-motif')).not.toBeEmpty();
});

test('erreur reconnue : son explication s’affiche, à l’écran et dans la copie', async ({ page }) => {
  await ouvrir(page);
  const motif = page.locator('#q-retour .r-motif, #s-essai:not([hidden])'), echange = async () => {
    const [x, y] = await page.evaluate(() => { const { partie: p, txtQ } = window.__route; return p.qs[p.i].champs.map(c => txtQ(c.rep, 'dec')); });
    for (const [i, v] of [y, x].entries()) { await page.locator(`.g-champ[data-i="${i}"]`).click(); await taper(page, v); }
  };
  await partie(page, ['lec.coordonnees']);
  await expect(page.getByLabel('Abscisse')).toBeVisible(); await expect(page.getByLabel('Ordonnée')).toBeVisible();
  await echange(); await page.locator('#b-valider').click();
  await expect(motif).toContainText('Tu as échangé les deux coordonnées');
  await partie(page, ['lec.recit']); await repondre(page, false);
  await expect(motif).not.toBeEmpty();
  await partie(page, ['lec.recit']); await repondre(page);
  await expect(motif).toHaveCount(0);
  await partie(page, ['lec.coordonnees'], 'blanc'); await echange();
  await page.locator('#ep-rendre').click(); await modale(page, 'rendre').click();
  await expect(page.locator('#copie .c-motif')).toContainText('Tu as échangé les deux coordonnées');
  await expect(page.locator('#copie .c-fig svg')).toHaveCount(1);
});

test('erreur reconnue : nombres, expressions, rangements et questions à choix', async ({ page }) => {
  await ouvrir(page);
  const motif = page.locator('#q-retour .r-motif, #s-essai:not([hidden])'), champ = async t => { await page.locator('#s-champ').click(); await taper(page, t); await page.locator('#b-valider').click(); };
  const lire = f => page.evaluate(`(${f})(window.__route.partie.qs[0], window.__route)`);
  await partie(page, ['frac.quotient']);
  await champ(await lire((q, { txtQ }) => txtQ(q.pieges[0][0]))); await expect(motif).toContainText('produit des deux fractions');
  await partie(page, ['lit.identite']);
  const [faux, texte] = await lire(q => q.pieges[0]); await champ(faux);
  await expect(motif).toContainText(texte.split('$')[0].trim().replaceAll("'", '’'));
  // 99x et 987 : hors de portée des erreurs prévues (x en est une pour 4(−3x − 4)), donc toujours le constat général.
  await partie(page, ['lit.developper']); await champ('99x'); await expect(motif).toContainText('Teste avec un nombre');
  await partie(page, ['ari.decomp']); await champ('2*3'); await expect(motif).toContainText('Ce calcul donne');
  await partie(page, ['eq.lineaire']); await champ('987'); await expect(motif).toContainText('le membre de gauche vaut');
  await partie(page, ['rel.ordre']); await repondre(page, false); await expect(motif).toContainText('ordre décroissant');
  await partie(page, ['thales#2']); await repondre(page, false); await expect(motif).not.toBeEmpty();
});

test('valeur juste mais forme refusée, avec son explication', async ({ page }) => {
  await ouvrir(page);
  const motif = page.locator('#q-retour .r-motif, #s-essai:not([hidden])');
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

test('lecteurs d’écran : après une erreur, chaque formule est dite une seule fois', async ({ page }) => {
  await ouvrir(page); await partie(page, ['frac.somme', 'pui.sci']);
  const dites = page.locator('#annonce');
  for (let i = 0; i < 2; i++) {
    await repondre(page, false); await expect(dites).not.toHaveText('');
    const { dit, vues } = await page.evaluate(() => ({ dit: document.querySelector('#annonce').textContent, vues: document.querySelectorAll('#q-retour .r-motif .katex-mathml, #q-retour .r-bonne .katex-mathml').length }));
    expect(vues).toBeGreaterThan(0);
    expect(dit).not.toMatch(/\\|[{}$]/);                       // aucun code LaTeX
    expect(dit).not.toMatch(/(\S*\d\S*) \1( |$)/);            // aucune valeur répétée à la suite
    if (i === 0) await page.locator('#b-suivant').click();
  }
});
