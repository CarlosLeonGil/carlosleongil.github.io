// Lecture graphique : chaque réponse est relue sur le dessin seul (courbe tracée point par point, barres, angles),
// sans passer par les calculs du générateur. Utilisé par t_gen.mjs.
const EPS = 1e-6, proche = (a, b, e = EPS) => Math.abs(a - b) <= e, n = s => Number(String(s).replace(/\{,\}|,/g, '.'));
const duree = s => { const m = s.match(/^(\d+)\s*h(?:\s*(\d+))?$/); return m ? +m[1] + (m[2] ? +m[2] / 60 : 0) : parseFloat(s); };

/* Points de la courbe telle qu'elle est tracée : segments, ou arcs de Bézier évalués ici. */
function trace(c, bezier, N = 60) {
  const arcs = c.droit ? c.p.slice(1).map((b, i) => { const a = c.p[i], m = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return [a, m(1 / 3), m(2 / 3), b]; }) : bezier(c.p, c.repos);
  const pts = [arcs[0][0]];
  for (const [a, b, d, e] of arcs) for (let i = 1; i <= N; i++) { const t = i / N, u = 1 - t; pts.push(i === N ? e : [0, 1].map(j => u ** 3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * d[j] + t ** 3 * e[j])); }
  return pts;
}
const lit = (pts, x) => { for (let i = 1; i < pts.length; i++) if (pts[i - 1][0] <= x + EPS && x <= pts[i][0] + EPS) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return NaN; };
/* Abscisses des points de la courbe à la hauteur k. */
function croise(pts, k) {
  const r = []; const ajoute = x => { if (!r.some(z => proche(z, x, .05))) r.push(x); };
  pts.forEach(([x, y], i) => { if (proche(y, k)) return ajoute(x); if (i && !proche(pts[i - 1][1], k) && (pts[i - 1][1] - k) * (y - k) < 0) { const [u, v] = pts[i - 1]; ajoute(u + (k - v) * (x - u) / (y - v)); } });
  return r;
}
const memes = (a, b) => a.length === b.length && a.slice().sort((x, y) => x - y).every((x, i) => proche(x, b.slice().sort((u, v) => u - v)[i], 1e-3));
const nombres = s => [...s.matchAll(/-?\d+(?:\{,\}\d+)?/g)].map(m => n(m[0]));
const couple = s => { const m = s.match(/\((-?\d+)\\,;\\,(-?\d+)\)/); return m && [+m[1], +m[2]]; };
/* « b est l'image de a », « a est un antécédent de b », « f(a) = b », « a est une solution de f(x) = b » : le couple (a, b). */
function relation(s) {
  let m; if ((m = s.match(/f\((-?\d+)\) = (-?\d+)/))) return [+m[1], +m[2]];
  if ((m = s.match(/\$(-?\d+)\$ est l'image de \$(-?\d+)\$/))) return [+m[2], +m[1]];
  if ((m = s.match(/\$(-?\d+)\$ est un antécédent de \$(-?\d+)\$/))) return [+m[1], +m[2]];
  if ((m = s.match(/\$(-?\d+)\$ est une solution de l'équation \$f\(x\) = (-?\d+)\$/))) return [+m[1], +m[2]];
  return null;
}
const sens = p => p.slice(1).map((b, i) => Math.sign(+(b[1] - p[i][1]).toFixed(9))).filter((s, i, t) => !i || s !== t[i - 1]).join('');
const pentes = p => p.slice(1).map((b, i) => (b[1] - p[i][1]) / (b[0] - p[i][0]));
/* Ce que chaque récit impose à la courbe. */
const HISTOIRES = [
  [/monte une côte/, a => sens(a.p) === '-11'], [/skieur/, a => sens(a.p) === '1'], [/fait le tour d’un phare/, a => !a.rond && a.p.every(p => p[1] === a.p[0][1])],
  [/passe devant/, a => sens(a.p) === '-11'], [/en forme de cylindre/, a => proche(a.p[0][1], 0) && pentes(a.p).every(m => m > 0 && Number.isFinite(m) && proche(m, pentes(a.p)[0]))],
  [/étroit en bas/, a => proche(a.p[0][1], 0) && pentes(a.p).every((m, i, t) => m > 0 && (!i || m < t[i - 1])) && a.p.length > 2], [/deux tours complets/, a => sens(a.p) === '1-11-1'],
  [/arrêt, attend/, a => { const m = pentes(a.p); return m.length === 3 && m[1] === 0 && m[0] > 0 && m[2] > 2 * m[0]; }], [/refroidit/, a => a.p[a.p.length - 1][1] > 1 && pentes(a.p).every((m, i, t) => m < 0 && (!i || m > t[i - 1])) && a.p.length > 2]
];

export function verifieLecture(nom, o, { bezier, ALLURES, evaluer, analyser, Q }, err) {
  const f = o.fig, q = o.q.replace(/\u00a0/g, ' '), rep = o.rep && Number(o.rep.n) / Number(o.rep.d), dit = (v, quoi = 'réponse contredite par le dessin') => { if (!proche(v, rep, 1e-3)) err(nom, quoi, { lu: v, rep, q: o.q }); };
  const bonne = (ok, quoi = 'proposition contredite par le dessin') => { const b = o.o.filter(ok); if (b.length !== 1 || b[0] !== o.o[0]) err(nom, quoi, { b, o: o.o, q: o.q }); };
  let C = [];
  if (f && f.nom === 'repere') {
    for (const A of [f.x, f.y]) if (!proche((A.max - A.min) / A.pas % 1, 0) || (A.max - A.min) / A.pas > 20) err(nom, 'axe irrégulier', A);
    C = (f.courbes || []).map(c => {
      const t = trace(c, bezier), nœuds = c.n || c.p;
      for (const [x, y] of t) if (x < f.x.min - EPS || x > f.x.max + EPS || y < f.y.min - EPS || y > f.y.max + EPS) { err(nom, 'courbe hors du cadre', [x, y]); break; }
      for (let i = 1; i < t.length; i++) if (t[i][0] <= t[i - 1][0]) { err(nom, 'la courbe revient en arrière'); break; }
      if (!c.droit) c.p.forEach((b, i) => { if (i) { const a = c.p[i - 1], [bas, haut] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])]; if (t.some(([x, y]) => x > a[0] && x < b[0] && (y < bas - EPS || y > haut + EPS))) err(nom, 'dépassement entre deux nœuds', [a, b]); } });
      for (const [x, y] of nœuds) if (!proche(lit(t, x), y, 1e-3)) err(nom, 'la courbe ne passe pas par un nœud annoncé', [x, y]);
      return t;
    });
  }
  switch (nom) {
    case 'lec.coordonnees': { const p = Object.values(f.points)[0]; if (Math.abs(p[0]) === Math.abs(p[1])) err(nom, 'échange des coordonnées indétectable', o.repTex); o.champs.forEach((c, i) => { if (!proche(Number(c.rep.n) / Number(c.rep.d), p[i])) err(nom, 'coordonnées fausses', o.repTex); if (!proche(p[i] / [f.x, f.y][i].pas % 1, 0)) err(nom, 'point hors du quadrillage'); }); break; }
    case 'lec.placer': { const [x, y] = couple(q); bonne(s => { const p = f.points[s.replace(/\$/g, '')]; return p[0] === x && p[1] === y; }); if (new Set(Object.values(f.points).map(String)).size !== 4) err(nom, 'points confondus'); break; }
    case 'lec.image': { const a = n(q.replace(/Voici la courbe[^.]*\. /, '').match(/-?\d+/)[0]); dit(lit(C[0], a)); break; }
    case 'lec.antecedent': {
      const s = q.replace(/^.*?\$\. /, ''), k = n(s.match(/-?\d+/)[0]), xs = croise(C[0], k);
      if (/Combien/.test(s)) bonne(t => n(t.replace(/\$/g, '')) === xs.length); else if (o.type === 'num') { if (xs.length !== 1) err(nom, 'antécédent non unique', xs); dit(xs[0]); } else bonne(t => memes(nombres(t), xs));
      const [a, b] = q.match(/entre \$(-?\d+)\$ et \$(-?\d+)\$/).slice(1).map(Number); if (a !== C[0][0][0] || b !== C[0][C[0].length - 1][0]) err(nom, 'bornes fausses');
      break;
    }
    case 'lec.traduire': {
      const [a, b] = couple(q) || relation(q), ok = r => r && r[0] === a && r[1] === b;
      bonne(s => ok(couple(s) || relation(s))); break;
    }
    case 'lec.appartenir': {
      const e = analyser(q.match(/f\(x\) = ([^$]+)\$/)[1].replace(/\^\{(\d)\}/g, '^$1').replace(/\s/g, '')), g = x => { const v = evaluer(e, new Q(x)); return Number(v.n) / Number(v.d); };
      bonne(s => { const [x, y] = couple(s); return proche(g(x), y); }); break;
    }
    case 'lec.droite': {
      const e = s => analyser(s.match(/f\(x\) = ([^$]+)\$/)[1].replace(/\\dfrac\{(\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/\s/g, ''));
      bonne(s => { const t = e(s); return C[0].filter((_, i) => i % 20 === 0).length > 2 && f.courbes[0].n.every(([x, y]) => { const v = evaluer(t, new Q(x)); return proche(Number(v.n) / Number(v.d), y) && proche(lit(C[0], x), y, 1e-6); }); });
      if (f.courbes[0].n.length < 2) err(nom, 'droite illisible'); break;
    }
    case 'lec.croisement': {
      const [u, v] = [Math.max(C[0][0][0], C[1][0][0]), Math.min(C[0][C[0].length - 1][0], C[1][C[1].length - 1][0])], ecart = C[1].filter(([x]) => x >= u - EPS && x <= v + EPS).map(([x, y]) => [x, +(y - lit(C[0], x)).toFixed(7)]), xs = croise(ecart, 0);
      if (xs.length !== 2) err(nom, 'il faut deux points communs', xs); bonne(s => memes(nombres(s), xs)); break;
    }
    case 'lec.tarifs': {
      const [T1, T2] = C, k = (q.match(/\$(\d+)\$ h/) || [])[1], P = (q.match(/\$(\d+)\$ €/) || [])[1];
      if (/Au-delà/.test(q)) { const g = T2.map(([x, y]) => [x, y]).filter(([x]) => x <= T1[T1.length - 1][0]).map(([x, y]) => [x, +(y - lit(T1, x)).toFixed(7)]), xs = croise(g, 0); if (xs.length !== 1 || g[0][1] <= 0 || g[g.length - 1][1] >= 0) err(nom, 'croisement douteux', xs); dit(xs[0]); }
      else if (/le moins cher/.test(q)) dit(Math.min(lit(T1, +k), lit(T2, +k))); else if (/somme fixe/.test(q)) dit(T2[0][1]); else if (/écart/.test(q)) dit(Math.abs(lit(T1, +k) - lit(T2, +k))); else dit(croise(T2, +P)[0]);
      break;
    }
    case 'lec.trajet': {
      const p = f.courbes[0].p, t = [...q.matchAll(/\d+ h(?: \d+)?/g)].map(m => duree(m[0])), v = p.slice(1).map((b, i) => Math.abs(b[1] - p[i][1]) / (b[0] - p[i][0]));
      if (/pause \?/.test(q)) { const i = v.indexOf(0); dit((p[i + 1][0] - p[i][0]) * 60); } else if (/distance totale/.test(q)) dit(p.slice(1).reduce((s, b, i) => s + Math.abs(b[1] - p[i][1]), 0));
      else if (/vitesse moyenne/.test(q)) dit(Math.abs(lit(C[0], t[1]) - lit(C[0], t[0])) / (t[1] - t[0])); else if (/À quelle distance/.test(q)) dit(lit(C[0], t[0]));
      else bonne(s => { const [a, b] = [...s.replace(/\u00a0/g, ' ').matchAll(/\d+ h(?: \d+)?/g)].map(m => duree(m[0])), i = p.findIndex(z => proche(z[0], a)); return proche(p[i + 1][0], b) && v.every((w, j) => j === i || w < v[i]); });
      if (Math.max(...v) > (/voiture/.test(q) ? 120 : /vélo/.test(q) ? 30 : 6)) err(nom, 'vitesse invraisemblable', v);
      break;
    }
    case 'lec.grandeur': {
      const p = f.courbes[0].p, M = Math.max(...C[0].map(z => z[1])), quand = s => [...s.replace(/\u00a0/g, ' ').matchAll(/(\d+)(?: h| min)/g)].map(m => +m[1]);
      if (/le plus vite/.test(q)) bonne(s => { const [a, b] = quand(s), g = lit(C[0], b) - lit(C[0], a); return p.slice(1).every((z, i) => p[i][0] === a || z[1] - p[i][1] < g); });
      else if (/plus grande valeur/.test(q)) dit(M); else if (/la plus élevée/.test(q)) { const xs = croise(C[0], M); if (xs.length !== 1) err(nom, 'maximum atteint deux fois'); dit(xs[0]); }
      else if (/dépasse/.test(q)) { const k = n(q.match(/dépasse-t-elle \$([\d{},]+)\$/)[1]), xs = croise(C[0], k); if (xs.length !== 2 || lit(C[0], (xs[0] + xs[1]) / 2) <= k) err(nom, 'période mal définie', xs); dit(xs[1] - xs[0]); }
      else { const [a, b] = quand(q.match(/entre (.*)$/)[0]); dit(lit(C[0], b) - lit(C[0], a)); }
      break;
    }
    case 'lec.recit': { const h = HISTOIRES.filter(([r]) => r.test(q)); if (h.length !== 1) err(nom, 'récit sans vérification', q); else bonne(s => h[0][1](ALLURES[f.v[+s.slice(-1) - 1]])); if (new Set(f.v).size !== 4) err(nom, 'allures répétées', f.v); break; }
    case 'lec.barres': {
      const { v, cats } = f, k = +(q.match(/(?:exactement|au moins) (\d)/) || [])[1], T = v.reduce((a, b) => a + b, 0);
      if (v.some(x => x % f.pas)) err(nom, 'barre hors du quadrillage', v);
      dit(/exactement/.test(q) ? v[cats.indexOf(String(k))] : /au moins/.test(q) ? v.filter((_, i) => +cats[i] >= k).reduce((a, b) => a + b, 0) : /en tout|additionne/.test(q) ? v.reduce((a, x, i) => a + x * +cats[i], 0) : T); break;
    }
    case 'lec.secteurs': { const g = f.parts.find(([t]) => q.includes(`« ${t} »`))[1]; if (f.parts.reduce((s, x) => s + x[1], 0) !== 360) err(nom, 'le disque ne fait pas 360°'); dit(/pourcentage/.test(q) ? g / 3.6 : +q.match(/compte (\d+) réponses/)[1] * g / 360); break; }
    default: err(nom, 'générateur de lecture sans vérification');
  }
}
