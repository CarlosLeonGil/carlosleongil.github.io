// Gestes communs aux tests : tout passe par l'interface, comme un élève ; window.__route ne sert qu'à lire la
// solution et à choisir les questions.
import { test as base, expect } from '@playwright/test';
export { expect };
export const JEU = '/fr/jeux/route-du-brevet/', CLE = 'route-du-brevet:v1';

/* Chaque test échoue aussi sur une erreur de console, une exception ou une requête hors du site. */
export const test = base.extend({
  surveillance: [async ({ page, baseURL }, use) => {
    const ennuis = [];
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) ennuis.push(`console ${m.type()} : ${m.text()}`); });
    page.on('pageerror', e => ennuis.push(`exception : ${e.message}`));
    page.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(baseURL + '/')) ennuis.push(`requête externe : ${r.url()}`); });
    await use();
    expect(ennuis).toEqual([]);
  }, { auto: true }]
});

/* sauvegarde : objet, ou texte brut pour une sauvegarde illisible ; posée une seule fois, pour que les rechargements gardent la suite. */
export async function ouvrir(page, { sauvegarde, query = '' } = {}) {
  if (sauvegarde !== undefined) await page.addInitScript(([cle, v]) => {
    if (!sessionStorage.getItem('posee')) { sessionStorage.setItem('posee', '1'); localStorage.setItem(cle, v); }
  }, [CLE, typeof sauvegarde === 'string' ? sauvegarde : JSON.stringify(sauvegarde)]);
  await page.goto(JEU + query);
  await expect(page.locator('#hud-etoiles')).toHaveText(/^\d+\/\d+$/);
}
/* L'élève revient à un onglet resté ouvert : le navigateur le prévient par cet événement. */
export const revenir = page => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
export const demarrer = page => page.locator('#b-demarrer').click();
export const lue = page => page.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE);
export const modale = (page, act) => page.locator(`#modale-boite [data-act="${act}"]`);
export const partie = (page, gens, mode) => page.evaluate(([g, m]) => window.__route.essai(g, m), [gens, mode]);
const solution = page => page.evaluate(() => window.__route.solution());
/* Un lieu de la carte, au clavier : son centre peut être recouvert par une étiquette voisine. */
export async function lieu(page, id, action) {
  const l = page.locator(`#carte .lieu[data-id="${id}"]`);
  // Après un changement de carte, le jeu place lui-même le focus (60 ms plus tard) : il peut passer entre le
  // ciblage et la touche Entrée. On recommence alors, comme le ferait un élève.
  await expect(async () => { await l.press('Enter'); await expect(l).toHaveClass(/choisi/, { timeout: 500 }); }).toPass();
  await page.locator(`#fiche [data-act="${action}"]`).click();
}

const TOUCHE = { '-': '−', '*': '×' };
/* La touche décimale du clavier est une virgule, ou un point dans l'édition des États-Unis. */
const cle = c => (c === '.' || c === ',' ? '#q-zone .touche:is([data-cle=","], [data-cle="."])' : `#q-zone .touche[data-cle="${TOUCHE[c] || c}"]`);
export async function taper(page, texte) { for (const c of texte.replace(/ /g, '')) await page.locator(cle(c)).click(); }
export async function saisir(page, juste = true) {
  const s = await solution(page), z = page.locator('#q-zone');
  if (s.type === 'qcm') await z.locator(`.opt[data-k="${juste ? s.k : (s.k + 1) % 4}"]`).click();
  else if (s.type === 'vf') await z.locator(`.opt[data-v="${juste ? s.v : !s.v}"]`).click();
  else if (s.type === 'ordre') for (const i of juste ? s.ordre : s.ordre.reverse()) await z.locator(`.o-reserve .o-puce[data-i="${i}"]`).click();
  else if (s.type === 'gabarit') for (const [i, v] of s.t.entries()) { await z.locator(`.g-champ[data-i="${i}"]`).click(); await taper(page, juste ? v : v + '1'); }
  else { await page.locator('#s-champ').click(); await taper(page, juste ? s.t : '7/3'); }
  return s.type;
}
/* Répond à la question affichée et contrôle le verdict. */
export async function repondre(page, juste = true) {
  const type = await saisir(page, juste);
  if (!['qcm', 'vf'].includes(type)) await page.locator('#b-valider').click();
  // Réponse écrite et fausse : le jeu propose un second essai, que l'élève refuse ici.
  if (!juste && !['qcm', 'vf'].includes(type)) await page.locator('#s-essai [data-act="voir"]').click();
  await expect(page.locator('#q-retour')).toHaveClass(juste ? /\bbon\b/ : /\bfaux\b/);
}
/* verdicts : une réponse par question, juste (true) ou fausse (false). */
export async function jouer(page, verdicts) {
  await expect(page.locator('#ecran-quiz')).toHaveClass(/actif/);
  for (const v of verdicts) { await repondre(page, v); await page.locator('#b-suivant').click(); }
}
export async function epreuve(page, verdicts) {
  await expect(page.locator('#minuterie')).toBeVisible();
  for (const [i, v] of verdicts.entries()) {
    if (v !== null) await saisir(page, v);
    if (i < verdicts.length - 1) await page.locator('#ep-suiv').click();
  }
  await page.locator('#ep-rendre').click(); await modale(page, 'rendre').click();
  await expect(page.locator('#ecran-copie')).toHaveClass(/actif/);
}
const ETAPES = ['relatifs', 'fractions', 'puissances', 'arithmetique', 'expressions', 'programmes', 'scratch', 'pourcentages', 'fonctions', 'graphiques', 'statistiques', 'probabilites', 'droites', 'pythagore', 'thales', 'agrandissements', 'transformations', 'trigonometrie'];
export const avancee = (plus = {}) => ({
  etapes: Object.fromEntries(ETAPES.map(e => [e, { etoiles: 2, meilleur: 4, essais: 1, faite: true }])),
  mondes: Object.fromEntries(['nombres', 'litteral', 'proportions', 'hasard', 'geometrie'].map(m => [m, { etoiles: 2, meilleur: 5, essais: 1, relique: true }])), ...plus
});
export const N = (n, k = n) => Array.from({ length: n }, (_, i) => i < k);
