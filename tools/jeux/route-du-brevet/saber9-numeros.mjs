// « Números y variación » (Saber 9) : chaque réponse est retrouvée à partir du seul énoncé (texte, tableau, figure), par une autre
// méthode que celle du générateur : résolution numérique, essais successifs, simulation pas à pas, points lus sur la figure.
// Aucune fonction du jeu n'est employée ici, pas même son calculateur. Utilisé par t_saber9.mjs.

/* ---------- Petit calculateur LaTeX ---------- */
export function valeur(tex, vars = {}) {
  const s = tex.replace(/\{,\}/g, '.').replace(/(\d+\.\d*?)(\d+?)\2+\\ldots/g, (_, a, p) => (a + p.repeat(20)).slice(0, 20)).replace(/(\d+\.\d*)\\overline\{(\d+)\}/g, (_, a, p) => (a + p.repeat(20)).slice(0, 20)).replace(/\\left|\\right|\\[,;! ]|\s/g, '').replace(/\\times/g, '*').replace(/\\div/g, '/').replace(/\\d?frac/g, '#').replace(/\\sqrt/g, '~').replace(/\\pm/g, '±');
  let i = 0; const c = () => s[i], prends = x => { if (s[i] !== x) throw Error(`« ${x} » attendu dans ${tex}`); i++; };
  const groupe = () => { prends('{'); const v = somme(); prends('}'); return v; };
  function atome() {
    let v;
    if (c() === '#') { i++; const a = groupe(); v = a / groupe(); }
    else if (c() === '~') { i++; let n = 2; if (c() === '[') { i++; n = somme(); prends(']'); } v = groupe() ** (1 / n); }
    else if (c() === '(') { i++; v = somme(); prends(')'); }
    else if (c() === '{') v = groupe();   // accolades autour d'une parenthèse : KaTeX ne la coupe pas en deux
    else if (/[a-zA-Z]/.test(c() || '')) { const x = s[i++]; if (!(x in vars)) throw Error(`lettre ${x}`); v = vars[x]; if (typeof v === 'function') { prends('('); v = v(somme()); prends(')'); } }
    else { const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw Error(`illisible : ${s.slice(i) || 'fin'} dans ${tex}`); i += m[0].length; v = +m[0]; }
    while (c() === '^') { i++; v **= c() === '{' ? groupe() : /[a-z]/.test(c()) ? vars[s[i++]] : +s[i++]; }
    return v;
  }
  const signe = () => (c() === '-' ? (i++, -signe()) : c() === '+' ? (i++, signe()) : atome());
  function produit() { let v = signe(); while (i < s.length && !/[+\-)}\]]/.test(c())) { if (c() === '*') { i++; v *= signe(); } else if (c() === '/') { i++; v /= signe(); } else v *= atome(); } return v; }
  function somme() { let v = produit(); while (c() === '+' || c() === '-') { const o = s[i++], w = produit(); v = o === '+' ? v + w : v - w; } return v; }
  const v = somme(); if (i < s.length) throw Error(`reste ${s.slice(i)} dans ${tex}`); return v;
}
export const formules = s => [...s.matchAll(/\$([^$]+)\$/g)].map(m => m[1]);
const plat = s => s.replace(/\{,\}/g, '.').replace(/\\,/g, '').replace(/\$/g, '');
const nombres = s => (plat(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const lignes = s => [...plat(s).matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td>(.*?)<\/td>/g)].map(x => x[1]));
export const pres = (a, b) => Math.abs(a - b) <= 1e-11 + 1e-9 * Math.max(Math.abs(a), Math.abs(b)); // vaut aussi pour 2,5 × 10⁻⁸
const busca = (a, b, ok, pas = 1) => { const t = []; for (let i = 0; a + i * pas <= b + 1e-9; i++) { const x = a + i * pas; if (ok(x)) t.push(x); } return t.length === 1 ? t[0] : NaN; }; // une seule solution, sinon NaN

/* ---------- Équations, polynômes, systèmes, figures : tout passe par des valeurs numériques ---------- */
const de = (expr, v = 'x') => x => valeur(expr, { [v]: x });
const egalite = eq => { const [A, B] = eq.split(' = '); return vars => valeur(A, vars) - valeur(B, vars); };
const racine = f => -f(0) / (f(1) - f(0)); // fonction affine
const abc = f => { const c = f(0), a = (f(1) + f(-1)) / 2 - c; return [a, f(1) - a - c, c]; };
const racines2 = f => { const [a, b, c] = abc(f), D = b * b - 4 * a * c; return D < -1e-9 ? [] : Math.abs(D) < 1e-9 ? [-b / 2 / a] : [(-b - Math.sqrt(D)) / 2 / a, (-b + Math.sqrt(D)) / 2 / a].sort((x, y) => x - y); };
const systeme = tex => tex.match(/\\begin\{cases\}(.*?)\\end\{cases\}/)[1].split('\\\\').map(e => egalite(e.trim()));
function croisement([f, g]) {
  const c = h => { const k = h({ x: 0, y: 0 }); return [h({ x: 1, y: 0 }) - k, h({ x: 0, y: 1 }) - k, -k]; }, [a, b, r] = c(f), [p, q, s] = c(g), D = a * q - b * p;
  return Math.abs(D) < 1e-9 ? { D: 0, meme: Math.abs(a * s - p * r) < 1e-9 && Math.abs(b * s - q * r) < 1e-9 } : { D, x: (r * q - b * s) / D, y: (a * s - p * r) / D };
}
const scientifique = v => Number(v.toPrecision(10)).toExponential().split('e').map(Number);
const parabole = ({ p }) => { const [A, B, C] = [p[0], p[p.length >> 1], p[p.length - 1]], l = ([a], [b], [c], x) => (x - b) * (x - c) / (a - b) / (a - c); return x => A[1] * l(A, B, C, x) + B[1] * l(B, A, C, x) + C[1] * l(C, A, B, x); };
const paire = o => formules(o)[0].match(/\((-?\d+), (-?\d+)\)/).slice(1).map(Number);
const memes = (s, t) => s.length === t.length && s.slice().sort((a, b) => a - b).every((x, i) => pres(x, t.slice().sort((a, b) => a - b)[i]));

/* Problèmes à une inconnue : la situation est rejouée avec chaque valeur possible. */
function probleme(q) {
  const n = nombres(q), k = { doble: 2, triple: 3, 'cuádruple': 4 }[(q.match(/doble|triple|cuádruple/) || [])[0]];
  if (/enteros consecutivos/.test(q)) return busca(1, 99, x => x + (x + 1) + (x + 2) === n[0]);
  if (/doble de la edad/.test(q)) return busca(1, 60, x => { let [a, b] = [2 * x, x]; for (let i = 0; i < n[0]; i++) { a++; b++; } return a + b === n[1]; });
  if (/se le restan/.test(q)) return busca(1, 99, x => x * k - n[0] === n[1]);
  if (/zócalo/.test(q)) return busca(1, 99, x => [x, x + n[0], x, x + n[0]].reduce((a, b) => a + b) === n[1]);
  if (/billete/.test(q)) return busca(500, 50000, x => n[0] - n[1] * x === n[2], 100);
  if (/mulas/.test(q)) return busca(1, 300, x => x + (x + n[1]) + (x + n[2]) === n[0]);
  return NaN;
}

/* Réponse attendue : nombre ; liste, pour une réponse à cases ou un rangement ; fonction de x, pour une expression. */
export const CHERCHER = {
  'rea.raiz'(q) { const f = formules(q.q)[0], p = /\[3\]|volumen/.test(f + q.q) ? 3 : 2, N = +(f.match(/\{(\d+)\}/) || [, f])[1]; let k = 0; while ((k + 1) ** p < N) k++; return k; },
  'rea.distancia'(q) { const [a, b] = nombres(q.q); return /subió/.test(q.q) ? b - a : Math.max(a, b) - Math.min(a, b); },
  'rea.finca'(q) { const [a, b, c, d] = formules(q.q).join(' ').match(/\d+/g).map(Number), T = b * d * d, resto = T - a * d * d, platano = resto / d * c; return (/sin sembrar/.test(q.q) ? resto - platano : platano) / T; },
  'rea.recta': q => +q.fig.reperes[0] + q.fig.k / q.fig.n,
  'rea.orden': q => q.items.map(x => valeur(x.tex)).sort((a, b) => a - b),
  'rea.generatriz'(q) { const [, fijo, p] = formules(q.q)[0].match(/^0\{,\}(\d*)\\overline\{(\d+)\}$/); return +`0.${fijo}${p.repeat(16)}`.slice(0, 17); },
  'prp.sombra'(q) { const [h, s, d] = nombres(q.q); return /altura de la palma/.test(q.q) ? h / s * d : s / h * d; },
  'prp.directa'(q) { const [a, y, b] = nombres(q.q); return y / a * b; },
  'prp.inversa'(q) { const [w, d, v] = nombres(q.q); let r = w * d, t = 0; while (r > 0) { r -= v; t++; } return r ? NaN : t; },
  'prp.tabla'(q) { const [x, y] = lignes(q.q).map(l => l.slice(0, 3).map(Number)), inv = /inversamente/.test(q.q), c = i => (inv ? x[i] * y[i] : y[i] / x[i]); return pres(c(0), c(1)) ? (inv ? c(1) / x[2] : c(1) * x[2]) : NaN; },
  'prp.descuento'(q) { const [P, p] = nombres(q.q); return /sube/.test(q.q) ? P + P / 100 * p : P - P / 100 * p; },
  'prp.aleacion'(q) { const [M, oro] = nombres(q.q); return 100 - 100 * oro / M; },
  'prp.escala'(q) { const [, E, d] = nombres(q.q); return d * E / 100 / 1000; },
  'prp.reparto'(q) { const [a, b, c, S, h] = nombres(q.q); return S * (h / (a + b + c)); },
  'prp.sucesivos'(q) { const [P, p, r] = nombres(q.q), alto = P + P * p / 100; return alto - alto * r / 100; },
  'cie.exponente'(q) { const [e, b] = formules(q.q), v = valeur(e), r = Math.round(Math.log(v) / Math.log(+b)); return pres((+b) ** r, v) ? [r] : NaN; },
  'cie.negativa': q => valeur(formules(q.q)[0]), 'cie.desarrollar': q => valeur(formules(q.q)[0]),
  'cie.escribir': q => scientifique(valeur(formules(q.q)[0])), 'cie.producto': q => scientifique(valeur(formules(q.q)[0])), 'cie.suma': q => scientifique(valeur(formules(q.q)[0])),
  'cie.comparar': q => q.items.map(x => valeur(x.tex)).sort((a, b) => a - b), 'cie.veces'(q) { const [a, b] = formules(q.q).map(f => valeur(f)); return a / b; },
  'ecu.lineal': q => racine(x => egalite(formules(q.q)[0])({ x })), 'ecu.parentesis': q => racine(x => egalite(formules(q.q)[0])({ x })), 'ecu.fraccion': q => racine(x => egalite(formules(q.q)[0])({ x })),
  'ecu.problema': q => probleme(q.q),
  'ecu.caida'(q) { const n = +plat(q.q).match(/(?:mide|tarda) (\d+)/)[1]; return /cuánto tarda/.test(q.q) ? busca(0, 60, t => 5 * t * t === n) : 5 * n * n; },
  'ecu.trinomio': q => Math.max(...racines2(x => egalite(formules(q.q)[0])({ x }))),
  'ecu.factorizar': q => de(formules(q.q)[0]),
  'ecu.discriminante'(q) { const [a, b, c] = abc(x => egalite(formules(q.q)[0])({ x })); return b * b - 4 * a * c; },
  'ecu.lote'(q) { const [k, A] = nombres(q.q); return busca(1, 200, x => x * (x + k) === A); },
  'ecu.cuadrado'(q) { const f = de(formules(q.q)[0]); return -Math.min(...Array.from({ length: 81 }, (_, i) => f(i / 2 - 20))); }, // le minimum de x² + bx est l'opposé du nombre cherché
  'sis.resolver'(q) { const s = croisement(systeme(q.q)); return [s.x, s.y]; },
  'sis.problema'(q) {
    const [, A, B] = q.q.match(/\$\d+\$ (\S+) y \$\d+\$ (\S+) cuestan/), [a, b, r, c, d, s] = nombres(q.q), pide = q.q.match(/cuesta una? (\S+)\?/)[1].slice(0, 4), t = [];
    for (let u = 500; u <= 10000; u += 500) for (let v = 500; v <= 10000; v += 500) if (a * u + b * v === r && c * u + d * v === s) t.push([u, v]);
    return t.length === 1 ? t[0][A.startsWith(pide) ? 0 : B.startsWith(pide) ? 1 : 2] : NaN;
  },
  'sis.tejo'(q) { const [m3, m6, n, T] = nombres(q.q), m = busca(0, n, x => m3 * x + m6 * (n - x) === T); return /Cuántas mechas/.test(q.q) ? m : n - m; },
  'sis.determinante'(q) { const [a, b, c, d] = formules(q.q)[0].match(/-?\d+/g).map(Number); return a * d - b * c; },
  'sis.suma'(q) { const { x, y } = croisement(systeme(q.q)); return formules(q.q).pop() === 'x + y' ? x + y : x - y; },
  'lin.valor': q => evaluee(q), 'exp.valor': q => evaluee(q), 'cua.valor': q => evaluee(q),
  'lin.pendiente'(q) { const [[x, y], [u, v]] = q.fig.courbes[0].p, { A, B } = q.fig.points; return pres((B[1] - A[1]) / (B[0] - A[0]), (v - y) / (u - x)) ? (v - y) / (u - x) : NaN; },
  'lin.corte': q => racine(de(formules(q.q)[1].split(' = ')[1])),
  'lin.caldas'(q) { const n = nombres(q.q), d = n[3]; let T = 100, h = 0; if (/A qué altitud/.test(q.q)) { while (T > d) { T--; h += 300; } return h; } while (h < d) { h += 300; T--; } return h === d ? T : NaN; },
  'lin.subida'(q) { const [[x, y], [u, v]] = q.fig.courbes[0].p; return (v - y) / (u - x); },
  'lin.dospuntos'(q) { const [A, B] = [...q.q.matchAll(/\((-?\d+), (-?\d+)\)/g)].map(m => m.slice(1).map(Number)); return x => A[1] + (B[1] - A[1]) * (x - A[0]) / (B[0] - A[0]); },
  'lin.tarifas'(q) { const [b, a, d, c] = nombres(q.q); return busca(0, 100, x => b + a * x === d + c * x); },
  'exp.duplica'(q) { let [c, T, t] = nombres(q.q); for (; t > 0; t -= T) c *= 2; return c; },
  'exp.factor'(q) { const p = nombres(q.q)[0]; return /disminuye/.test(q.q) ? 1 - p / 100 : 1 + p / 100; },
  'exp.dia'(q) { const N = nombres(q.q)[0], f = /mitad/.test(q.q) ? 1 / 2 : /cuarta/.test(q.q) ? 1 / 4 : 1 / 8; let s = 1, d = N; while (s > f) { s /= 2; d--; } return s === f ? d : NaN; },
  'exp.mitad'(q) { let [M, T, t] = nombres(q.q); for (; t > 0; t -= T) M /= 2; return M; },
  'exp.tiempo'(q) { let [c, M] = nombres(q.q), h = 0; while (c < M) { c *= /duplica/.test(q.q) ? 2 : 3; h++; } return c === M ? h : NaN; },
  'cua.eje'(q) { const f = formules(q.q); if (f.length > 2 && /^x = /.test(f[1])) return (+f[1].slice(4) + +f[2].slice(4)) / 2; const [a, b] = abc(de(f.pop().split(' = ')[1])); return -b / 2 / a; },
  'cua.vertice'(q) { const f = de(formules(q.q)[0].split(' = ')[1]), [a, b] = abc(f), h = -b / 2 / a; return [h, f(h)]; },
  'cua.leer'(q) { const f = parabole(q.fig.courbes[0]), [a, b] = abc(f), m = formules(q.q).pop().match(/^f\((-?\d+)\)$/); return m ? f(+m[1]) : (/mínimo/.test(q.q) ? a > 0 : a < 0) ? f(-b / 2 / a) : NaN; },
  'cua.altura'(q) { const f = de(formules(q.q)[1].split(' = ')[1], 't'), t = Array.from({ length: 201 }, (_, i) => i / 10); return /vuelve al suelo/.test(q.q) ? busca(.1, 20, x => Math.abs(f(x)) < 1e-9, .1) : Math.max(...t.map(f)); },
  'cua.cerca'(q) { const P = nombres(q.q)[0], muro = /pared/.test(q.q); return Math.max(...Array.from({ length: 2 * P }, (_, i) => i / 2).map(x => (muro ? x * (P - 2 * x) : x * (P / 2 - x)))); },
  'cua.minimo'(q) { const f = de(formules(q.q)[0]); return Math.min(...Array.from({ length: 161 }, (_, i) => f(i / 4 - 20))); }
};
/* f(x) = … puis f(k) */
function evaluee(q) { const f = formules(q.q); return valeur(f[0].split(' = ')[1], { x: +f[1].match(/\((-?\d+)\)/)[1] }); }

/* Questions à choix : la proposition convient-elle ? Exactement une doit convenir, la première. */
export const JUGER = {
  'rea.mayor'(q, o) { const r = Math.sqrt(+q.q.match(/\\sqrt\{(\d+)\}/)[1]), v = valeur(formules(o)[0]); return /es mayor/.test(q.q) ? v > r : v < r; },
  'rea.irracional'(q, o) { const f = formules(o)[0], carre = n => Number.isInteger(Math.sqrt(n)); if (/\\ldots/.test(f)) return true; if (/overline/.test(f)) return false; const m = f.match(/^\\sqrt\{(?:\\dfrac\{(\d+)\}\{(\d+)\}|(\d+))\}$/); return m ? (m[3] ? !carre(+m[3]) : !(carre(+m[1]) && carre(+m[2]))) : false; },
  'ecu.plantear': (q, o) => pres(egalite(formules(o)[0])({ x: probleme(q.q) }), 0),
  'ecu.factores'(q, o) { const f = x => egalite(formules(q.q)[0])({ x }); return memes(formules(o).map(s => valeur(s.split(' = ')[1])), racines2(f)); },
  'ecu.soluciones'(q, o) { const f = x => egalite(formules(o)[0])({ x }), r = racines2(f); return /no tiene/.test(q.q) ? !r.length : /una sola/.test(q.q) ? r.length === 1 : /opuestas/.test(q.q) ? r.length === 2 && pres(r[0], -r[1]) : r.some(x => pres(x, 0)); },
  'sis.pareja'(q, o) { const [x, y] = paire(o); return systeme(q.q).every(f => pres(f({ x, y }), 0)); },
  'sis.plantear'(q, o) {
    const n = nombres(q.q.split(' Sea ')[0]), [p, r, N, T] = /gallinas/.test(q.q) ? [2, 4, ...n] : /esmeraldas/.test(q.q) ? [n[1], n[2], n[0], n[3]] : [n[1], n[2], n[0], n[3]], x = busca(0, N, k => p * k + r * (N - k) === T), y = N - x;
    if (/esmeraldas/.test(q.q) && !new RegExp(`Sea \\$x\\$ el número de esmeraldas de \\$${p}\\$`).test(q.q)) return null; // x est bien le premier groupe nommé
    return systeme(o).every(f => pres(f({ x, y }), 0));
  },
  'sis.grafico'(q, o) { const [a, b] = q.fig.courbes.map(({ p: [[x, y], [u, v]] }) => { const m = (v - y) / (u - x); return [m, y - m * x]; }), x = (b[1] - a[1]) / (a[0] - b[0]), [u, v] = paire(o); return pres(u, x) && pres(v, a[0] * x + a[1]); },
  'sis.sustituir'(q, o) { const [d, e] = q.q.match(/\\begin\{cases\}(.*?)\\end\{cases\}/)[1].split('\\\\').map(s => s.trim()), D = de(d.split(' = ')[1]), f = egalite(e), g = egalite(formules(o)[0]); return !/y/.test(formules(o)[0]) && [-2, .5, 3].every(x => pres(g({ x }), f({ x, y: D(x) }))); },
  'sis.cuantas'(q, o) { const { D, meme } = croisement(systeme(q.q)); return o === (D ? 'Una sola' : meme ? 'Infinitas' : 'Ninguna'); },
  'lin.recta': (q, o) => q.fig.courbes[0].p.every(([x, y]) => pres(de(formules(o)[0].split(' = ')[1])(x), y)),
  'lin.tabla'(q, o) { const [x, y] = lignes(q.q).map(l => l.map(Number)), f = de(formules(o)[0].split(' = ')[1]); return x.every((v, i) => pres(f(v), y[i])); },
  'lin.modelo'(q, o) { const [b, a] = nombres(q.q), s = /pierde/.test(q.q) ? -a : a, f = de(formules(o)[0].split(' = ')[1]); let y = b; for (let x = 0; x < 6; x++, y += s) if (!pres(f(x), y)) return false; return true; },
  'exp.modelo'(q, o) { let c = nombres(q.q)[0]; const k = /duplica/.test(q.q) && !/cuadruplica/.test(q.q) ? 2 : /triplica/.test(q.q) ? 3 : 4, f = de(formules(o)[0].split(' = ')[1]); for (let x = 0; x < 5; x++, c *= k) if (!pres(f(x), c)) return false; return true; },
  'exp.tabla'(q, o) { const t = plat(o).split(/;\\ /).map(Number); return t.length === 4 && t.every((v, i) => !i || pres(v / t[i - 1], t[1] / t[0])); },
  'exp.grafica': (q, o) => surLaCourbe(q, o), 'cua.grafica': (q, o) => surLaCourbe(q, o),
  'cua.ceros': (q, o) => memes(formules(o).map(s => +s.split(' = ')[1]), racines2(parabole(q.fig.courbes[0]))),
  'cua.cortes'(q, o) { const f = de(formules(q.q)[1].split(' = ')[1]); return o === ['No lo corta', 'En un solo punto', 'En dos puntos'][racines2(f).length]; }
};
const surLaCourbe = (q, o) => { const f = de(formules(o)[0].split(' = ')[1]); return q.fig.courbes[0].p.every(([x, y]) => Math.abs(f(x) - y) < 1e-6); };

/* ---------- Figures : tout est dans le cadre, les points décrits à voix haute sont sur la courbe ---------- */
export function figure(q, E) {
  const { x: X, y: Y, courbes = [], points = {} } = q.fig, dedans = ([x, y]) => x >= X.min - 1e-9 && x <= X.max + 1e-9 && y >= Y.min - 1e-9 && y <= Y.max + 1e-9;
  for (const c of courbes) {
    if (!c.p.every(dedans) || c.p.length < 2) E('courbe hors du cadre'); if (c.n && c.n.length < 2) E('moins de deux points décrits');
    for (const [x, y] of c.n || []) { const i = c.p.findIndex((P, k) => k && c.p[k - 1][0] <= x + 1e-9 && P[0] >= x - 1e-9), [a, b] = [c.p[i - 1], c.p[i]]; if (i < 1 || Math.abs(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1) - y) > .02) E('point décrit hors de la courbe', x, y); }
  }
  for (const [nom, p] of Object.entries(points)) if (!dedans(p) || !p.every(Number.isInteger)) E('point illisible', nom);
}

/* ---------- Explications : chaque égalité est refaite. cas = valeurs possibles des lettres (liste vide : l'équation n'a pas de solution). ---------- */
export function relire(texte, cas, E) {
  for (const f of formules(texte)) for (const t of f.includes('\\begin{cases}') ? f.match(/\\begin\{cases\}(.*?)\\end\{cases\}/)[1].split('\\\\') : f.includes('\\pm') ? ['+', '-'].map(s => f.replace('\\pm', s)) : [f]) {
    const m = t.trim().split(/ (=|<|>|\\approx) /); if (m.length < 3) continue;
    const cotes = m.filter((_, i) => i % 2 === 0), signes = m.filter((_, i) => i % 2), lettre = s => [...new Set(s.replace(/\\[a-zA-Z]+/g, '').replace(/f\(/g, '(').match(/[a-zA-Z]/g) || [])];
    const essai = vars => { const v = cotes.map(c => { try { return valeur(c, vars); } catch (e) { return null; } }); return v.filter(x => x !== null).length < 2 ? null : signes.every((s, i) => { const [a, b] = [v[i], v[i + 1]]; return a === null || b === null || (s === '=' ? pres(a, b) : s === '<' ? a < b : s === '>' ? a > b : Math.abs(a - b) <= .0061 * Math.max(1, Math.abs(a))); }) && lisibles(v); };
    const lisibles = v => { const w = v.filter(x => x !== null); return signes.some(s => s !== '=') || w.every(x => pres(x, w[0])); };
    const L = [...new Set(cotes.flatMap(lettre))], commune = cotes.length > 1 && L.find(l => cotes.every(c => lettre(c).includes(l)));
    const hasards = [[1.7, .3, -2.1], [-2.3, 1.9, .7]].map(h => Object.fromEntries(L.map((l, i) => [l, h[i % 3]])));
    if (!L.length) { const r = essai(cas?.[0] || {}); if (!r) E(r === null ? 'égalité illisible' : 'égalité fausse', t); continue; }
    if (hasards.every(h => essai(h) === true)) continue;                                                       // vraie pour toute valeur des lettres
    if (commune && /\)\(|\)\^/.test(t)) { E('identité fausse', t); continue; }                                 // forme factorisée ou carré : doit être une identité
    if (cas && !cas.length || (!cas || cas[0].f) && /^x = -?[\d.{},]+$/.test(t)) continue;                      // pas de solution ; « en x = 0 », où l'on calcule f(0)
    const r = (cas || [{}]).map(essai); if (!r.includes(true)) E(r.every(x => x === null) ? 'égalité illisible' : 'égalité fausse', t, JSON.stringify(cas));
  }
}
/* Valeurs des lettres pour relire une explication ; r : réponse retrouvée. */
export const CAS = {
  ...Object.fromEntries(['ecu.lineal', 'ecu.parentesis', 'ecu.fraccion', 'ecu.problema', 'lin.corte', 'lin.tarifas', 'exp.tiempo'].map(g => [g, (q, r) => [{ x: r }]])),
  'ecu.plantear': q => [{ x: probleme(q.q) }], 'ecu.trinomio': (q, r) => [{ x: r }], 'ecu.caida': (q, r) => [{ t: /tarda la piedra/.test(q.q) ? r : nombres(q.q).pop() }],
  'ecu.factores': q => racines2(x => egalite(formules(q.q)[0])({ x })).map(x => ({ x })), 'ecu.lote'(q, r) { const [k] = nombres(q.q); return [{ x: r }, { x: -r - k }]; },
  'ecu.cuadrado': q => [{ a: abc(de(formules(q.q)[0]))[1] / 2 }],
  ...Object.fromEntries(['sis.pareja', 'sis.resolver', 'sis.suma', 'sis.sustituir'].map(g => [g, q => { const { x, y } = croisement(systeme(q.q)); return [{ x, y }]; }])),
  'sis.problema': q => { const { x, y } = croisement(systeme(q.e)); return [{ x, y }]; }, 'sis.plantear': q => { const { x, y } = croisement(systeme(q.o[0])); return [{ x, y }]; }, 'sis.tejo': q => { const { x, y } = croisement(systeme(q.e)); return [{ x, y }]; },
  'sis.grafico'(q) { const [x, y] = paire(q.o[0]); return [{ x, y }]; }, 'lin.dospuntos': (q, f) => [0, 1].map(x => ({ b: f(0), x, y: f(x) })),
  'ecu.soluciones': q => racines2(x => egalite(formules(q.o[0])[0])({ x })).map(x => ({ x })), 'ecu.discriminante'(q) { const f = x => egalite(formules(q.q)[0])({ x }), [a, b, c] = abc(f), r = racines2(f); return (r.length ? r : [0]).map(x => ({ x, a, b, c })); },
  'cua.eje'(q) { const f = formules(q.q); if (f.length > 2 && /^x = /.test(f[1])) return [{ x: (+f[1].slice(4) + +f[2].slice(4)) / 2 }]; const [a, b] = abc(de(f.pop().split(' = ')[1])); return [{ a, b, x: -b / 2 / a }]; },
  'lin.recta': q => q.fig.courbes[0].p.map(([x, y]) => ({ x, y })), 'lin.modelo'(q) { const [b, a] = nombres(q.q); return [0, 1].map(x => ({ x, y: b + (/pierde/.test(q.q) ? -a : a) * x })); },
  'lin.tabla'(q) { const [x, y] = lignes(q.q).map(l => l.map(Number)); return [{ f: v => y[x.indexOf(v)], x: x[1] }]; },
  'lin.caldas'(q, r) { const d = nombres(q.q)[3]; return [/A qué altitud/.test(q.q) ? { T: d, h: r } : { T: r, h: d }]; },
  'exp.tabla'(q) { const t = plat(q.o[0]).split(/;\\ /).map(Number); return [{ f: x => t[x], x: 2 }]; }, 'exp.grafica': q => q.fig.courbes[0].p.filter(([x]) => Number.isInteger(x)).map(([x, y]) => ({ x, y })),
  ...Object.fromEntries(['cua.grafica', 'cua.ceros', 'cua.leer'].map(g => [g, q => { const f = parabole(q.fig.courbes[0]), [a, b] = abc(f), h = -b / 2 / a; return [h, ...racines2(f)].map(x => ({ f, x, y: f(x), a, h, k: f(h) })); }])),
  'cua.cortes': q => racines2(de(formules(q.q)[1].split(' = ')[1])).map(x => ({ x })), 'rea.generatriz': (q, r) => [{ x: r }],
  'cua.altura'(q) { const f = de(formules(q.q)[1].split(' = ')[1], 't'), [a, b] = abc(f); return [0, -b / a / 2, -b / a].map(t => ({ t, h: f(t) })); }, 'cua.vertice': (q, r) => [{ x: r[0], y: r[1] }], 'cua.minimo': q => { const [, b] = abc(de(formules(q.q)[0])); return [{ x: -b / 2 }]; }
};
