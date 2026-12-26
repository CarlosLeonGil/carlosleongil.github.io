// Étape Trigonométrie : chaque réponse est retrouvée en plaçant vraiment le triangle dans un repère, avec le vrai angle,
// puis en mesurant distances et angles à partir des coordonnées. Utilisé par t_gen.mjs et t_mondes.mjs.
const net = s => s.replace(/\{,\}/g, '.');
const proche = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1e-12, Math.abs(b));
const rad = Math.PI / 180, seg = (a, b) => [a, b].sort().join('');

/* « cos(40°) ≈ 0,77 » : l'arrondi doit être juste, à la dernière décimale écrite ; « = » est réservé aux valeurs exactes. */
export function verifieValeurs(textes, err) {
  let n = 0;
  for (const s of textes) for (const [tout, f, a, signe, v] of net(s || '').matchAll(/(?<!\\times )\\(cos|sin|tan)\((\d+)°\) (\\approx|=) (\d+(?:\.\d+)?)(?![\d.]| \\times)/g)) {
    const vrai = Math[f](a * rad), k = (v.split('.')[1] || '').length; n++;
    if (signe === '=' ? !proche(+v, vrai) : proche(+v, vrai) || +vrai.toFixed(k) !== +v) err(`valeur fausse ou signe à revoir : ${tout} (vaut ${vrai})`);
  }
  return n;
}
/* Le triangle rectangle de l'énoncé, placé dans un repère : sommets, longueurs écrites et vraies longueurs. */
function lire(q, dessin) {
  const s = net(q), X = s.match(/rectangle en \$([A-Z])\$/)[1], noms = [...s.match(/triangle \$([A-Z]{3})\$/)[1]], w = s.match(/widehat\{([A-Z])([A-Z])([A-Z])\}/);
  const ecrites = Object.fromEntries([...s.matchAll(/\$([A-Z]{2}) = ([\d.]+)\$ cm/g)].map(m => [m[1], +m[2]])), t = { X, noms, ecrites };
  if (!w) return t;
  const Y = w[2], Z = noms.find(c => c !== X && c !== Y), a = s.match(/widehat\{[A-Z]{3}\} = (\d+)°/); Object.assign(t, { Y, Z });
  if (Y === X || !noms.includes(Y) || [w[1], w[3]].sort().join() !== [X, Z].sort().join()) return { ...t, faux: 'angle mal nommé' };
  let { [seg(X, Y)]: adj, [seg(X, Z)]: opp, [seg(Y, Z)]: hyp } = ecrites;
  if (a) { const v = a[1] * rad; hyp ??= adj !== undefined ? adj / Math.cos(v) : opp !== undefined ? opp / Math.sin(v) : 1; adj = hyp * Math.cos(v); opp = hyp * Math.sin(v); }
  else if (adj !== undefined && opp !== undefined) { if (hyp !== undefined && !proche(hyp, Math.hypot(adj, opp))) t.faux = 'longueurs impossibles'; }
  else if (hyp !== undefined && adj !== undefined) opp = Math.sqrt(hyp * hyp - adj * adj); else if (hyp !== undefined && opp !== undefined) adj = Math.sqrt(hyp * hyp - opp * opp); else [adj, opp] = [Math.cos(dessin * rad), Math.sin(dessin * rad)]; // ni angle ni longueur : le triangle dessiné
  const P = { [X]: [0, 0], [Y]: [adj, 0], [Z]: [0, opp] }, long = c => Math.hypot(P[c[0]][0] - P[c[1]][0], P[c[0]][1] - P[c[1]][1]);
  const u = [P[X][0] - P[Y][0], P[X][1] - P[Y][1]], v = [P[Z][0] - P[Y][0], P[Z][1] - P[Y][1]], c = u[0] * v[0] + u[1] * v[1], d = Math.abs(u[0] * v[1] - u[1] * v[0]);
  return { ...t, long, mesure: Math.atan2(d, c) };
}
/* Valeur d'une proposition : quotient de deux côtés, nombre, ou calcul avec un cosinus. */
function valeur(o, t) {
  let s = net(o).replace(/\$/g, '').replace(/\\cos\((\d+)°\)/g, (_, a) => String(Math.cos(a * rad))).replace(/\b[A-Z]{2}\b/g, c => String(t.long(c)));
  for (let m; (m = s.match(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/));) s = s.replace(m[0], String(m[1] / m[2]));
  return s.split('\\times').reduce((p, x) => p * Number(x), 1);
}
const GEO = 'tri.cotes tri.cosinus tri.rapport tri.choisir tri.diviser tri.angle tri.pythagore'.split(' ');
export function verifieTrigo(nom, o, { Q }, err) {
  const e = (m, x) => err(nom, m, { q: o.q, rep: o.rep instanceof Q ? o.rep.v : o.o, ...x }), q = net(o.q), rep = o.rep instanceof Q ? o.rep.v : null, f = o.fig;
  verifieValeurs([o.q, o.e, ...(o.pieges || []).flat().filter(x => typeof x === 'string')], m => e(m));
  if (GEO.includes(nom) || /rectangle en \$[A-Z]\$/.test(q) && nom === 'tri.longueur') {
    const t = lire(o.q, f.a); if (t.faux) return e(t.faux);
    /* La figure dit la même chose que l'énoncé : angle droit, angle marqué, longueurs écrites. */
    if (f.s[0] !== t.X || f.s.slice().sort().join('') !== t.noms.join('') || (t.Y ? f.s[1] !== t.Y || f.angle === undefined : f.angle !== undefined)) e('figure et énoncé différents', { fig: f });
    if (/^\d/.test(f.angle || '') && !proche(parseInt(f.angle) * rad, t.mesure)) e('angle écrit sur la figure', { fig: f });
    if (JSON.stringify(Object.entries(f.cotes).map(([c, v]) => [c, parseFloat(v.replace(',', '.'))]).sort()) !== JSON.stringify(Object.entries(t.ecrites).sort())) e('longueurs de la figure', { fig: f, ecrites: t.ecrites });
    if (t.mesure && Math.abs(f.a * rad - t.mesure) > .02) e('angle dessiné', { fig: f });
    const cote = { adjacent: t.Y && seg(t.X, t.Y), opposé: t.Y && seg(t.X, t.Z), hypoténuse: t.noms.filter(c => c !== t.X).join('') };
    if (nom === 'tri.cotes') { const c = q.match(/côté (adjacent|opposé)|(hypoténuse) \?/); if (o.o[0] !== `$[${cote[c[1] || c[2]]}]$`) e('mauvais côté'); return; }
    if (nom === 'tri.choisir') {
      const [, connu, cherche] = q.match(/longueur \$(..)\$\. On cherche \$(..)\$/), k = t.long(cherche) / t.long(connu);
      const utile = g => proche(Math[g](t.mesure), k) || proche(1 / Math[g](t.mesure), k), bons = ['cos', 'sin', 'tan'].filter(utile), dit = { 'Le c': 'cos', 'Le s': 'sin', 'La t': 'tan' }[o.o[0].slice(0, 4)];
      if (bons.length !== 1 || bons[0] !== dit) e('mauvais outil', { bons }); return;
    }
    if (nom === 'tri.cosinus') {
      const m = q.match(/donne la longueur \$(..)\$/), vrai = m ? t.long(m[1]) : Math.cos(t.mesure), v = o.o.map(x => valeur(x, t));
      if (!proche(v[0], vrai) || v.slice(1).some(x => !Number.isFinite(x) || proche(x, vrai, 1e-6))) e('proposition contredite par le calcul', { v, vrai }); return;
    }
    if (nom === 'tri.rapport' || nom === 'tri.pythagore') { const g = q.match(/exacte de \$\\(cos|sin|tan)/)[1]; if (!proche(rep, Math[g](t.mesure))) e('quotient faux', { vrai: Math[g](t.mesure) }); return; }
    if (nom === 'tri.angle') { if (Math.abs(rep * rad - t.mesure) > .6 * rad) e('angle faux', { vrai: t.mesure / rad }); return; }
    const c = q.match(/Calcule \$(..)\$/)[1], vrai = t.long(c); if (!proche(rep, vrai, .03)) e('longueur loin de la vraie valeur', { vrai }); return;
  }
  if (nom === 'tri.longueur') {
    const b = q.match(/angle de \$(\d+)\$/)[1] * rad, l = +q.match(/(?:de|sur) \$(\d+)\$ m/)[1];
    const vrai = /échelle|funiculaire/.test(q) ? l * Math.sin(b) : /tyrolienne/.test(q) ? l * Math.cos(b) : /ombre/.test(q) ? l * Math.tan(b) : NaN;
    if (!proche(rep, vrai, .03)) e('longueur loin de la vraie valeur', { vrai }); return;
  }
  if (nom === 'tri.complementaire') { const [, g, b] = q.match(/approchée de \$\\(cos|sin)\((\d+)°\)/); if (Math.abs(rep - Math[g](b * rad)) > .00501) e('valeur loin de la vraie'); return; }
  if (nom === 'tri.ordre') { for (const x of o.items) { const m = x.tex.match(/\\(cos|sin)\((\d+)°\)/); if (Math.abs(x.val.v - (m ? Math[m[1]](m[2] * rad) : +x.tex)) > 1e-5) e('valeur de rangement', { x: x.tex }); } return; }
  if (nom === 'tri.hauteur') { const [d, b, h] = [...q.matchAll(/\$([\d.]+)\$ ?(?:m|°)/g)].map(m => +m[1]); if (!proche(rep, h + d * Math.tan(b * rad), .03)) e('hauteur loin de la vraie'); if (f.a !== b || parseFloat(f.d) !== d || parseFloat(f.h.replace(',', '.')) !== h) e('figure et énoncé différents', { fig: f }); return; }
  if (nom === 'tri.pente') {
    if (f) { const [[x0, y0], [x1, y1]] = f.courbes[0].p, [, [X, Y]] = f.courbes[0].n; if (!f.norme || !proche(rep, (y1 - y0) / (x1 - x0)) || !proche(rep, Y / X) || Y > 5 || X > 6) e('pente de la droite dessinée', { fig: f }); return; }
    const m = q.match(/s'élève de \$([\d.]+)\$ m pour \$(\d+)\$ m/); if (m) { if (!proche(rep / 100, m[1] / m[2])) e('pente'); return; }
    const [, p, d] = q.match(/pente de \$(\d+)\$ %.*pour \$(\d+)\$ m/); if (!proche(Math.atan2(rep, +d), Math.atan(p / 100))) e('montée');
  }
}
