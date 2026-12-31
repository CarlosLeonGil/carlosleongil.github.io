// Édition colombienne (Ruta Saber 9) : parcours complet, simulacro, écrans sans reste de français, tableaux et figures sur téléphone.
import { test, expect, demarrer, lieu, jouer, repondre, epreuve, modale, N } from './aides.mjs';
const PAGE = '/es/juegos/saber-9/', CLE = 'ruta-saber:9:v1';
const FRANCAIS = /[èêëàâçùûîïôœ]|(?<![\p{L}-])(une|est|dans|pour|avec|ou|et|du|sur|pas|réponse|question|partie|étape|carte|jour|sans|tes)(?![\p{L}-])/iu;
const ouvrirCo = async (page, etapes) => {
  if (etapes) await page.addInitScript(([cle, v]) => { if (!localStorage.getItem(cle)) localStorage.setItem(cle, v); }, [CLE, JSON.stringify({ etapes })]);
  await page.goto(PAGE); await expect(page.locator('#hud-etoiles')).toHaveText(/^\d+\/42$/);
};
const ETAPES = ['tablas', 'medidas', 'conteo', 'probabilidad'], ANDES = ['reales', 'proporcion', 'lineal', 'cientifica', 'ecuaciones', 'sistemas', 'exponencial', 'cuadratica'], faite = etoiles => ({ etoiles, meilleur: 2 + etoiles, essais: 1, faite: true });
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

/* Le panneau d'accueil est écrit à la construction (layouts/jeux/ruta-saber.html), depuis les textes de l'édition : ajouté par le script, il
   ferait tout bouger pendant le chargement. */
test('Ruta Saber 9 : l’accueil est déjà écrit dans la page, et rien ne bouge au chargement', async ({ page }) => {
  const html = await (await page.request.get(PAGE)).text(); await ouvrirCo(page);
  const [avant, apres] = await page.evaluate(h => [new DOMParser().parseFromString(h, 'text/html'), document].map(d => [
    ...[...d.querySelectorAll('#acc-accroche, #acc-histoire, #acc-nom-label, #b-demarrer, #acc-progres, .univers-opt span[class^="u-"]')].map(e => e.textContent),
    d.querySelector('input[name="univers"]:checked')?.value, !!d.querySelector('.cartouche > .acc-paisaje:first-child')]), html);
  expect(apres).toEqual(avant); expect(avant).toHaveLength(13); expect(avant[0]).toContain('Saber 9'); expect(avant.slice(-2)).toEqual(['colombia', true]);
  // Seul Chromium mesure ce décalage. Ailleurs, on ne le demande pas : Firefox le signalerait dans la console.
  const decalage = await page.evaluate(() => new Promise(r => { let s = 0; if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return r(0); new PerformanceObserver(l => { for (const e of l.getEntries()) s += e.value; }).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => r(s), 300); }));
  expect(decalage).toBeLessThan(0.03);
});

/* Une partie par test : dans WebKit, une réponse tapée au clavier du jeu prend une à deux secondes sur GitHub. */
test('Ruta Saber 9 : une étape, son résultat et les écrans en espagnol', async ({ page }) => {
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
  expect((await lueCo(page)).etapes.tablas).toEqual(faite(2));
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([CLE]);
});

test('Ruta Saber 9 : le défi donne la relique, la bitácora la garde', async ({ page }) => {
  await ouvrirCo(page, Object.fromEntries(ETAPES.map(e => [e, faite(e === 'tablas' ? 2 : 3)])));
  await demarrer(page); await lieu(page, 'aleatorio', 'explorer');
  await lieu(page, 'defi:aleatorio', 'defi'); await jouer(page, N(6)); await page.locator('#q-zone [data-act="passer"]').click();
  await sansFrancais(page, 'relique');
  expect((await lueCo(page)).mondes.aleatorio.relique).toBe(true);
  await page.reload(); await demarrer(page);
  await expect(page.locator('#hud-etoiles')).toHaveText('14/42');
  await page.locator('#b-journal').click(); await expect(page.locator('#ecran-journal')).toHaveClass(/actif/);
  await sansFrancais(page, 'bitácora');
});

test('Ruta Saber 9 : simulacro de vingt questions à choix, interrompu, repris et corrigé', async ({ page }) => {
  await ouvrirCo(page); await demarrer(page);
  await page.locator('#b-journal').click(); await page.locator('#journal [data-act="blanc"]').click();
  await expect(page.locator('#modale-boite')).toContainText('Veinte preguntas de selección múltiple con única respuesta: once de números y variación y nueve de datos y azar');
  await sansFrancais(page, 'annonce du simulacro'); await modale(page, 'go').click();
  await expect(page.locator('#minuterie')).toBeVisible();
  const qs = () => page.evaluate(() => window.__route.partie.qs.map(q => [q.type, q.q, q.ordre, q.o, q.slot]));
  const avant = await qs(); expect(avant).toHaveLength(20); expect(avant.every(q => q[0] === 'qcm' && q[3].length === 4)).toBe(true); expect(new Set(avant.map(q => q[4])).size).toBe(20);
  await page.locator('#q-zone .opt').nth(1).click(); await sansFrancais(page, 'question du simulacro');
  await page.reload(); await sansFrancais(page, 'reprise');
  await modale(page, 'reprendre').click();
  await expect(page.locator('#minuterie')).toBeVisible(); expect(await qs()).toEqual(avant);
  await page.locator('#quiz-pips .n-q').nth(19).click(); await expect(page.locator('#ecran-quiz')).toContainText('Eventos sucesivos'); await page.locator('#quiz-pips .n-q').first().click();
  // Huit questions sur vingt : le reste est rendu sans réponse, comme un élève pris par le temps.
  await epreuve(page, [true, true, false, true, true, true, null, true]);
  await expect(page.locator('#copie .c-note')).toHaveText('6'); await expect(page.locator('#copie .c-item')).toHaveCount(20); await sansFrancais(page, 'copie corrigée');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([CLE]);
});

for (const univers of ['colombia', 'archipel', 'galaxie']) test(`Ruta Saber 9 : mondes fermés, aide, options, univers ${univers}`, async ({ page }) => {
  await ouvrirCo(page); await page.locator(`input[name="univers"][value="${univers}"]`).check({ force: true });
  await expect(page.locator('body')).toHaveClass(new RegExp(`theme-${univers}`)); await sansFrancais(page, 'accueil');
  await page.locator('#b-aide').click(); await expect(page.locator('#modale-boite')).toContainText('Cómo jugar'); await sansFrancais(page, 'aide'); await modale(page, 'ok').click();
  await demarrer(page);
  await sansFrancais(page, 'route'); await expect(page.locator('.relieve')).toHaveCount(univers === 'colombia' ? 1 : 0);
  const l = page.locator('#carte .lieu[data-id="espacial"]');
  await expect(async () => { await l.press('Enter'); await expect(l).toHaveClass(/choisi/, { timeout: 500 }); }).toPass();
  await expect(page.locator('#fiche')).toContainText('en construcción'); await expect(page.locator('#fiche [data-act="explorer"]')).toHaveCount(0);
  await sansFrancais(page, 'monde fermé'); await page.keyboard.press('Escape');
  await page.locator('#b-reglages').click(); await expect(page.locator('#modale-boite')).toBeVisible(); await expect(page.locator('#modale-boite')).toContainText('60 min en lugar de 45 min'); await sansFrancais(page, 'réglages');
  expect((await lueCo(page)).univers).toBe(univers);
});

/* Les huit étapes des Andes ne passent que dans Chromium, sur ordinateur et sur téléphone : la mise en page est la même ailleurs, et le contrôle est long. */
for (const etape of [...ETAPES, ...ANDES]) test(`Ruta Saber 9 : chaque question tient dans sa carte, avant et après la réponse (${etape})`, async ({ page, browserName }) => {
  test.skip(ANDES.includes(etape) && browserName !== 'chromium', 'Chromium suffit pour les étapes des Andes');
  await ouvrirCo(page); await demarrer(page);
  // .hide-tail : KaTeX trace le trait d'une racine très long, puis le coupe à la bonne largeur.
  const gens = await page.evaluate(e => Array.from({ length: 40 }, (_, i) => `${e}#${i}`).filter(g => { try { window.__route.essai([g]); return true; } catch { return false; } }), etape);
  expect(gens.length).toBeGreaterThan(11);
  for (const g of gens) {
    await page.evaluate(g => window.__route.essai([g]), g);
    const deborde = () => page.evaluate(() => { const z = document.querySelector('#ecran-quiz'), carte = z.querySelector('#carte-question'), bord = carte.getBoundingClientRect().right; return [...z.querySelectorAll('*')].filter(e => !e.closest('.katex-mathml, .paisaje, .hide-tail') && e.checkVisibility() && e.getBoundingClientRect().right > (carte.contains(e) ? bord : innerWidth) + 1).map(e => e.className || e.tagName).slice(0, 3); });
    expect(await deborde(), g).toEqual([]);
    await repondre(page, false); expect(await deborde(), `${g}, corrigée`).toEqual([]); await sansFrancais(page, g); await expect(page.locator('.katex-error')).toHaveCount(0);
  }
});

test('Univers Colombia : le jour avance avec les questions, l’étape réussie ouvre deux pages du cuaderno', async ({ page }) => {
  await ouvrirCo(page);
  await expect(page.locator('body')).toHaveClass(/theme-colombia/); await expect(page.locator('.acc-paisaje .paisaje')).toBeVisible();
  await demarrer(page); await lieu(page, 'aleatorio', 'explorer');
  await expect(page.locator('.relieve')).toHaveAttribute('data-vista', 'aleatorio');
  await expect(async () => { await page.locator('#carte .lieu[data-id="conteo"]').press('Enter'); await expect(page.locator('.fiche-coord')).toHaveText('8,08° N, 76,92° O', { timeout: 500 }); }).toPass();
  // Le jeu met le focus sur « Entrar » 80 ms après l'ouverture : sans cette attente, la touche Entrée suivante pouvait lancer cette étape-ci.
  await expect(page.locator('#fiche .btn.primaire')).toBeFocused();
  await lieu(page, 'tablas', 'etape');
  const hora = () => page.locator('#quiz-fond .paisaje').getAttribute('data-hora');
  for (let i = 0; i < 5; i++) { expect(await hora()).toBe(String(i)); await repondre(page, true); await page.locator('#b-suivant').click(); }
  expect(await hora()).toBe('5'); await expect(page.locator('.mariposas')).toHaveCount(0); // question facultative, de nuit ; aucun mouvement ici (mouvement réduit)
  await page.locator('#q-zone [data-act="passer"]').click();
  await expect(page.locator('.res-paginas')).toHaveText('Dos páginas nuevas en tu cuaderno: Ballena jorobada y Marimba de chonta.');
  await expect(page.locator('#modale-boite')).toContainText('Faltan 3 lugares para llegar al desafío.');
  await page.locator('.res-paginas').click(); await expect(page.locator('#ecran-journal')).toHaveClass(/actif/);
  await expect(page.locator('.libro h3')).toHaveText('Páginas descubiertas: 1 de 15'); await expect(page.locator('.indice .cerrada')).toHaveCount(14);
  await expect(page.locator('.hoja.lamina')).toContainText('Megaptera novaeangliae'); await expect(page.locator('.hoja.huella')).toContainText('Litoral Pacífico');
});

test('Univers Colombia : le cuaderno se feuillette, au bouton et par l’index', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await ouvrirCo(page, { tablas: faite(2), reales: faite(3) }); await demarrer(page); await page.locator('#b-journal').click();
  const lam = page.locator('.pliego > .lamina:not(.queda) h4'), hue = page.locator('.pliego > .huella:not(.queda) h4'), sig = page.getByRole('button', { name: 'Páginas siguientes' });
  await expect(page.locator('.libro h3')).toHaveText('Páginas descubiertas: 2 de 15');
  await expect(lam).toHaveText('Barranquero'); await expect(hue).toHaveText('Zócalos de Guatapé'); // la dernière page découverte
  await page.locator('[data-pagina="0"]').click(); await expect(lam).toHaveText('Ballena jorobada'); await expect(hue).toHaveText('Marimba de chonta');
  await expect(page.getByRole('button', { name: 'Páginas anteriores' })).toBeDisabled();
  await sig.click(); await expect(page.locator('.libro-lugar')).toContainText('Supera la etapa «Medidas estadísticas» para abrir estas dos páginas.');
  await expect(page.locator('.pliego > .hoja.oculta')).toHaveCount(2); await expect(page.locator('.gira, .queda')).toHaveCount(0); // la feuille tournée est retirée
  await expect(sig).toBeFocused(); await sansFrancais(page, 'cuaderno');
});

test('Univers Colombia : les Andes en chiva, avec l’altitude du parcours', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await ouvrirCo(page, { reales: faite(2) }); await demarrer(page); await lieu(page, 'numerico', 'explorer');
  await expect(page.locator('.relieve[data-vista="numerico"]')).toHaveCount(1); await expect(page.locator('.relieve')).toHaveCount(1);
  await expect(page.locator('#carte .lieu')).toHaveCount(9); await sansFrancais(page, 'Andes');
  const altura = page.locator('.altimetria .l-altura'); await expect(altura).not.toHaveText('3110 m');
  await lieu(page, 'sistemas', 'etape'); await expect(page.locator('#ecran-quiz')).toHaveClass(/actif/);
  await expect(altura).toHaveText('3110 m'); // la chiva est arrivée à la laguna de Guatavita
  await expect(page.locator('#quiz-fond .paisaje')).toHaveAttribute('data-clave', 'sistemas'); await expect(page.locator('.katex-error')).toHaveCount(0);
});

test('Univers Colombia : pirogue sur l’Atrato, papillons après une bonne réponse, rien ne bouge ensuite', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await ouvrirCo(page); await demarrer(page); await lieu(page, 'aleatorio', 'explorer');
  await expect(page.locator('.relieve[data-vista="aleatorio"]')).toHaveCount(1); await expect(page.locator('.relieve')).toHaveCount(1); // l'ancien relief s'en va à la fin du zoom
  const enCanoa = page.waitForFunction(() => document.querySelector('#navire')?.dataset.modo === 'rio');
  await lieu(page, 'conteo', 'etape'); await enCanoa;
  await expect(page.locator('#ecran-quiz')).toHaveClass(/actif/); await expect(page.locator('#quiz-fond .paisaje')).toHaveAttribute('data-clave', 'conteo');
  await repondre(page, false); await expect(page.locator('#quiz-vies .vie.off')).toHaveCount(1); await expect(page.locator('.mariposas')).toHaveCount(0);
  await page.locator('#b-suivant').click(); await repondre(page, true);
  await expect(page.locator('.mariposas span')).toHaveCount(7); await expect(page.locator('#quiz-fond .paisaje')).toHaveClass(/pasa/);
  await expect(page.locator('.mariposas')).toHaveCount(0);
});

test('Univers Colombia : rien ne dépasse de l’écran, de 320 à 1366 points de large', async ({ page }) => {
  const deborde = () => page.evaluate(() => { const L = innerWidth, dibujo = '.relieve, .paisaje, .curvas, .carte-fond, #carte, .mariposas, .katex-mathml'; return [...document.querySelectorAll('.ecran.actif *, #accueil *, #modale *, #fiche.ouverte *, .hud *')].filter(e => !e.closest(dibujo) && e.checkVisibility({ visibilityProperty: true }) && (e.getBoundingClientRect().right > L + 1 || e.getBoundingClientRect().left < -1)).map(e => e.className.baseVal ?? (e.className || e.tagName)).slice(0, 4); });
  await ouvrirCo(page, Object.fromEntries([...ETAPES, ...ANDES].map(e => [e, faite(3)])));
  for (const [w, h] of [[320, 640], [360, 740], [844, 390], [1366, 650]]) {
    await page.setViewportSize({ width: w, height: h }); await page.reload(); expect(await deborde(), `accueil ${w}`).toEqual([]);
    await page.locator('#b-reglages').click(); await expect(page.locator('#modale-boite')).toBeVisible(); expect(await deborde(), `réglages ${w}`).toEqual([]); await page.keyboard.press('Escape');
    await demarrer(page); expect(await deborde(), `carte ${w}`).toEqual([]);
    // L'en-tête d'un territoire est le plus chargé : bouton de retour, étoiles à deux chiffres, trois boutons.
    await lieu(page, 'numerico', 'explorer'); await expect(page.locator('#carte .lieu')).toHaveCount(9); expect(await deborde(), `territoire ${w}`).toEqual([]);
    await page.locator('#b-retour').click(); await expect(page.locator('#carte .lieu[data-id="finale"]')).toHaveCount(1);
    await page.locator('#b-journal').click(); await expect(page.locator('#ecran-journal')).toHaveClass(/actif/); expect(await deborde(), `cuaderno ${w}`).toEqual([]);
    // Une feuille écrasée (hauteur presque nulle) ne dépasse pas : on contrôle aussi que le titre se lit.
    expect((await page.locator('#journal .j-tete h2').boundingBox()).height, `titre du cuaderno ${w}`).toBeGreaterThan(24);
  }
});
