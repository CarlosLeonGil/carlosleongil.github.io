// Dessine assets/formulas/solitons.svg : les deux solitons avant leur rencontre (image fixe, sans JavaScript ou sans animation).
// Vérifie d'abord que la formule de assets/js/solitons.js résout bien KdV (différences finies).
// Usage, depuis la racine du dépôt : node tools/formulas/solitons.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const source = readFileSync('assets/js/solitons.js', 'utf8');
const { u, trace, T } = await import(`data:text/javascript,${encodeURIComponent(source)}`);

const h = 0.01;
let pire = 0;
for (let t = -T; t <= T; t += 1.9) {
  for (let x = -25; x <= 25; x += 0.37) {
    const ut = (u(x, t + h) - u(x, t - h)) / (2 * h);
    const ux = (u(x + h, t) - u(x - h, t)) / (2 * h);
    const uxxx = (u(x + 2 * h, t) - 2 * u(x + h, t) + 2 * u(x - h, t) - u(x - 2 * h, t)) / (2 * h ** 3);
    pire = Math.max(pire, Math.abs(ut + uxxx + u(x, t) * ux));
  }
}
if (!(pire < 1e-3)) throw new Error(`La formule ne résout pas KdV : résidu ${pire}`);
console.log(`KdV vérifiée, résidu maximal ${pire.toExponential(1)}`);

writeFileSync('assets/formulas/solitons.svg', `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="${trace(-T)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>\n`);
