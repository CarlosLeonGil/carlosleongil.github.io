/* ===================== Collections : outils de dessin =====================
   Fonctions pures, communes aux collections. Elles restent enfermées ici pour ne pas gêner les noms du moteur.
   Ne pas déstructurer leur résultat au premier niveau : l'outil de Hugo qui réduit le code déplace ces déclarations et casse l'ordre. */
const DESSIN = (() => {
let nDessin = 0; // les découpes (clipPath) ont besoin d'un identifiant unique dans la page
const teinte = (hex, k) => { // k < 0 : vers le noir ; k > 0 : vers le blanc
  const c = parseInt(hex.slice(1), 16), v = k < 0 ? 0 : 255, a = Math.abs(k);
  return '#' + [16, 8, 0].map(s => Math.round(((c >> s) & 255) * (1 - a) + v * a).toString(16).padStart(2, '0')).join('');
};
const n2 = x => String(Math.round(x * 100) / 100);
const trace = P => 'M' + P.map(p => n2(p[0]) + ' ' + n2(p[1])).join('L') + 'Z';
const face = (P, c, plus = '') => `<path d="${trace(P)}" fill="${c}"${plus}/>`;
const polygone = (n, r, a0 = 0, kx = 1, ky = 1) => Array.from({ length: n }, (_, i) => { const a = a0 + i * 2 * Math.PI / n; return [r * kx * Math.cos(a), r * ky * Math.sin(a)]; });
const decoupe = (forme, contenu) => { const id = 'dc' + (++nDessin); return `<clipPath id="${id}">${forme}</clipPath><g clip-path="url(#${id})">${contenu}</g>`; };
/* Pierre taillée vue de dessus : une table et une couronne de facettes, chacune éclairée selon son orientation (lumière en haut à gauche). */
function taille(P, couleur, k = .56) {
  const c = typeof couleur === 'function' ? couleur : () => couleur, n = P.length, Q = P.map(([x, y]) => [x * k, y * k]);
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], a2 = Q[i], b2 = Q[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(mx, my) || 1;
    const lum = (-mx * .6 - my * .8) / l, milieu = [(a2[0] + b2[0]) / 2 * 1.32, (a2[1] + b2[1]) / 2 * 1.32], t = c(mx, my);
    s += face([a, b, milieu], teinte(t, lum * .34 - .06)) + face([a, a2, b2, b, milieu], teinte(t, lum * .3 + (i % 2 ? .1 : -.08)));
  }
  return s + face(Q, teinte(c(0, 0), .2)) + face([Q[0], ...Q.slice(Math.floor(n / 2))], teinte(c(0, 0), .36), ' opacity=".7"');
}
const signe = (t, x, y, c = '#fff', r = 13) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Atkinson Hyperlegible Next', sans-serif" font-weight="700" font-size="${r}" fill="${c}">${t}</text>`;
const arete = 'fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"';
return { teinte, n2, trace, face, polygone, decoupe, taille, signe, arete };
})();
