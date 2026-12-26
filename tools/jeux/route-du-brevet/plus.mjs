// Questions « Pour aller plus loin » : la réponse est retrouvée à partir des seuls nombres de l'énoncé, par une autre
// méthode que celle du générateur (essai de tous les cas, simulation, coordonnées, dichotomie…). Utilisé par t_gen.mjs.
import { nombres } from './erreurs.mjs';

const proche = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
/* La seule valeur d'une liste qui convient (NaN s'il y en a zéro ou plusieurs). */
const seule = (liste, convient) => { const t = liste.filter(convient); return t.length === 1 ? t[0] : NaN; };
const suite = (a, b, pas = 1) => Array.from({ length: Math.round((b - a) / pas) + 1 }, (_, i) => a + i * pas);
const aire = (A, B, C) => Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;
const zero = (f, a, b) => { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

/* (nombres de l'énoncé, énoncé) → bonne réponse. */
const BONNES = {
  'rel.enquete': ([P, S]) => seule(suite(-150, 150), a => a <= S - a && a * (S - a) === P),
  'frac.reste': ([a, b, c, d, reste]) => seule(suite(1, 1000), N => { const samedi = N - N * a / b; return proche(samedi - samedi * c / d, reste); }),
  'pui.chiffres': ([, a, , b]) => String(2n ** BigInt(a) * 5n ** BigInt(b)).length,
  'ari.partage': ([x, y], q) => (/bouquets/.test(q) ? suite(1, x).filter(k => x % k === 0 && y % k === 0).pop() : suite(1, x * y).find(t => t % x === 0 && t % y === 0)),
  'eq.carre': ([a, A]) => seule(suite(.5, 60, .5), x => (x + a) ** 2 - x ** 2 === A),
  'pc.egalite': ([a, b, c, d], q) => seule(suite(-60, 60, .5), x => x * a + (/Ajouter \d+ au/.test(q) ? b : -b) === (x + (/Lui ajouter/.test(q) ? c : -c)) * d),
  'prop.retour': ([p], q) => { const s = /augmente/.test(q) ? 1 : -1, prix = 80 * (1 + s * p / 100); return zero(t => prix * (1 - s * t / 100) - 80, 0, 1000); },
  'sta.groupes': (n, q) => {
    const moyenne = t => t.reduce((x, y) => x + y, 0) / t.length, notes = (k, m) => Array(k).fill(m);
    if (/classe A/.test(q)) return moyenne([...notes(n[0], n[1]), ...notes(n[2], n[3])]);
    const [T, M, n1, m1] = n; return zero(m => moyenne([...notes(n1, m1), ...notes(T - n1, m)]) - M, -100, 100);
  },
  'pro.aumoins': ([T, r]) => { const urne = suite(1, T), couples = urne.flatMap(i => urne.map(j => [i, j])); return couples.filter(c => c.some(i => i <= r)).length / couples.length; },
  'dro.aires': ([S, p, k]) => { const A = [1, 7], B = [-3, 0], C = [8, 2], M = [2.5, 1], N = [0, 1].map(i => A[i] + (M[i] - A[i]) * p / k); return S * aire(A, B, N) / aire(A, B, C); },
  'pyth.espace': d => { const s = suite(0, 7).map(i => d.map((x, j) => (i >> j & 1) * x)); return Math.max(...s.flatMap(u => s.map(v => Math.hypot(...u.map((x, i) => x - v[i]))))); },
  'thales.equation': ([MB, MN, BC]) => zero(AM => BC * AM / (AM + MB) - MN, 1e-9, 1e4),
  'tri.identite': (n, q) => { const [, f, a, b, v] = q.replace('{,}', '.').match(/\\(cos|sin|tan)\(\\widehat\{A\}\) = (?:\\dfrac\{(\d+)\}\{(\d+)\}|([\d.]+))/), angle = Math['a' + f](v ? +v : a / b); return Math[q.match(/exacte de \$\\(cos|sin)/)[1]](angle); },
  'tri.roue': ([r, H, T, t]) => H - r * Math.cos(2 * Math.PI * t / T),
  'tri.aire': ([c, b], q) => { const s = +q.replace(/\{,\}/g, '.').match(/\\sin\(\d+°\) (?:=|\\approx) ([\d.]+)/)[1]; return aire([0, 0], [b, 0], [c * Math.sqrt(1 - s * s), c * s]); },
  'tri.visees': ([, d], q) => { const t = +q.replace('{,}', '.').match(/\\approx ([\d.]+)/)[1]; return zero(h => h - t * (h + d), 0, 1e4); },
  /* Volume par tranches horizontales : l'aire d'une tranche à la hauteur z est proportionnelle à z² (point milieu, puis correction exacte de Simpson). */
  'agr.cone': ([V, p, q]) => { const v = h => h / 6 * (0 + 4 * (h / 2) ** 2 + h ** 2); return V * v(p) / v(q); }
};
export const plusVus = new Set();
export const plusPrevus = Object.keys(BONNES).concat('fon.points');
export function verifiePlus(nom, o, { analyser, evaluer, Q }, err) {
  const n = nombres(o.q);
  if (nom === 'fon.points') {
    const f = x => evaluer(analyser(o.rep), new Q(x)).v, [p, m, q, r] = n;
    if (!proche(f(p), m) || !proche(f(q), r) || !proche(f(0) + f(2), 2 * f(1))) err(nom, 'expression qui ne donne pas les images de l’énoncé', { q: o.q, rep: o.rep });
  } else if (BONNES[nom]) { const v = BONNES[nom](n, o.q); if (!proche(o.rep.v, v)) err(nom, 'réponse contredite par le calcul indépendant', { q: o.q, attendu: v, rep: o.rep.v }); }
  else return;
  plusVus.add(nom);
}
