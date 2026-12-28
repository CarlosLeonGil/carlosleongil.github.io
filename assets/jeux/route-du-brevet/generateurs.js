/* =====================================================================
   GÉNÉRATEURS DE QUESTIONS PARAMÉTRÉES
   ---------------------------------------------------------------------
   Chaque générateur renvoie une question neuve à chaque appel :
     type  : 'num' (nombre), 'expr' (expression en x), 'qcm', 'vf',
             'ordre' (classement), 'decomp' (facteurs premiers),
             'gabarit' (cases à remplir, ex. écriture scientifique)
     q     : énoncé (LaTeX entre $…$)      e : explication
     rep   : réponse attendue               forme : forme exigée
     fig   : (facultatif) figure, par son nom ou { nom, …données } (FIGURES, m1-base.js)
     trier : (facultatif) propositions d'un QCM dans l'ordre alphabétique, sans mélange
     pieges : erreurs reconnues, expliquées à l'élève (voir diagnostic, noyau.js) ; obligatoire pour un QCM
     essai : (facultatif) valeur fausse non prévue → texte qui montre pourquoi elle ne convient pas
     tester : (facultatif, 'expr') nombres de l'énoncé avec lesquels vérifier d'abord une expression fausse non prévue
     controle : (facultatif) calcul ASCII recalculé par les tests
   Les nombres sont choisis pour que tout se fasse sans calculatrice.
   ===================================================================== */
const R = {
  alea: () => Math.random(),
  ent(a, b) { return a + Math.floor(R.alea() * (b - a + 1)); },
  nz(a, b) { let x; do { x = R.ent(a, b); } while (x === 0); return x; },
  choix(t) { return t[Math.floor(R.alea() * t.length)]; },
  melange(t) { const u = t.slice(); for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(R.alea() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } return u; },
  vrai(p = 0.5) { return R.alea() < p; }
};
/* Générateurs de questions « vrai ou faux » : les brevets blancs les laissent de côté, l'épreuve n'en pose pas (t_gen.mjs vérifie cette liste). */
const GENS_VF = ['ari.divisible', 'prop.reconnaitre', 'pyth.reciproque'];
/* Hasard rejouable : pendant f, tous les tirages viennent de la graine g (entier sur 32 bits, algorithme mulberry32). La même graine
   refait la même question, ce qui permet de retrouver un brevet blanc interrompu sans enregistrer d'énoncé. */
function avecGraine(g, f) {
  const hasardDuNavigateur = Math.random;
  Math.random = () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return f(); } finally { Math.random = hasardDuNavigateur; }
}
const tq = (x, m) => texQ(Q.de(x), m);
const Pa = x => (Q.de(x).negatif ? `(${tq(x)})` : tq(x));
const Fr = x => tq(x, 'frac');
const pl = (n, s, p) => (Math.abs(n) > 1 ? p || s + 's' : s);
function mono(k, v = 'x') { k = Q.de(k); if (!v) return tq(k); if (k.egal(1)) return v; if (k.egal(-1)) return '-' + v; return tq(k, 'frac') + v; }
function lin(a, b, v = 'x') {
  a = Q.de(a); b = Q.de(b); let s = a.nul ? '' : mono(a, v);
  if (!b.nul) s += s ? (b.negatif ? ` - ${tq(b.abs())}` : ` + ${tq(b)}`) : tq(b);
  return s || '0';
}
function polyTex(c) {
  let s = '';
  for (let d = c.length - 1; d >= 0; d--) {
    const k = Q.de(c[d] || 0); if (k.nul) continue;
    const v = d === 0 ? '' : d === 1 ? 'x' : `x^{${d}}`, a = k.abs(), corps = d === 0 ? tq(a) : a.egal(1) ? v : tq(a, 'frac') + v;
    s += s ? (k.negatif ? ` - ${corps}` : ` + ${corps}`) : (k.negatif ? '-' + corps : corps);
  }
  return s || '0';
}
function polyTxt(c) {
  let s = '';
  for (let d = c.length - 1; d >= 0; d--) {
    const k = Q.de(c[d] || 0); if (k.nul) continue;
    const v = d === 0 ? '' : d === 1 ? 'x' : `x^${d}`, a = k.abs(), corps = d === 0 ? txtQ(a) : a.egal(1) ? v : `${txtQ(a)}*${v}`;
    s += s ? (k.negatif ? `-${corps}` : `+${corps}`) : (k.negatif ? '-' + corps : corps);
  }
  return s || '0';
}
/** Suite de termes « a + b - c » (coefficients entiers, monômes en x ou constantes). */
function suiteTermes(liste) {
  return liste.map(([k, v], i) => {
    const q = Q.de(k), corps = v ? (q.abs().egal(1) ? v : tq(q.abs()) + v) : tq(q.abs());
    return i === 0 ? (q.negatif ? '-' + corps : corps) : (q.negatif ? ` - ${corps}` : ` + ${corps}`);
  }).join('');
}
const premierAvec = b => { let a; do { a = R.ent(1, b - 1); } while (pgcdN(a, b) !== 1); return a; };
const facteursPremiers = n => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
/* Numérateur au moins égal à 2, pour « les 3/4 de » (jamais « les 1/4 de »). */
const plusieurs = b => { let a; do { a = premierAvec(b); } while (a === 1); return a; };
/* Erreurs reconnues d'une question : des couples [réponse fausse, texte]. Écarte celles qui tombent par hasard sur la bonne
   réponse, et ne garde que la première quand deux démarches donnent la même. Le texte dit d'où vient la réponse
   (« c'est le résultat de… »), sans prêter à l'élève une démarche qu'on ne voit pas. */
const fautes = (rep, ...liste) => liste.filter(Boolean).filter(([v], i, t) => !memeReponse(v, rep) && t.findIndex(([w]) => memeReponse(w, v)) === i);
/* Réponse fausse non prévue, dans une équation : on la remplace dans les deux membres pour montrer qu'elle ne convient pas. */
const essayer = (gauche, droite) => v => L`Remplace $x$ par $${tq(v)}$ dans l'équation : le membre de gauche vaut $${tq(gauche(v))}$ et celui de droite $${tq(droite(v))}$. Ils ne sont pas égaux.`;
const ORDINAUX = { 2: 'demis', 3: 'tiers', 4: 'quarts', 5: 'cinquièmes', 6: 'sixièmes', 8: 'huitièmes', 9: 'neuvièmes', 10: 'dixièmes', 12: 'douzièmes' };
const NOMS = [['A', 'B', 'C'], ['E', 'F', 'G'], ['R', 'S', 'T'], ['K', 'L', 'M']];
/* ---------- Figures sur quadrillage (transformations) ----------
   Une forme est une liste de sommets à coordonnées entières (y vers le bas) et un point c où écrire son
   repère. Aucune n'a de symétrie : ses images par les différentes transformations ne se confondent jamais. */
const FORMES = [
  { p: [[0, 0], [1, 0], [1, 2], [2, 2], [2, 3], [0, 3]], c: [.5, 1.5] },
  { p: [[0, 0], [2, 0], [2, 2], [1, 2], [1, 3], [0, 3]], c: [1, 1] },
  { p: [[0, 0], [1, 0], [2, 3], [0, 3]], c: [.75, 1.9] }
];
const QUAD = { w: 15, h: 11 };
const appliquer = (f, t) => ({ p: f.p.map(t), c: t(f.c) });
const glisser = (f, dx, dy) => appliquer(f, ([x, y]) => [x + dx, y + dy]);
const cadre = f => { const x = f.p.map(s => s[0]), y = f.p.map(s => s[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const dansQuad = f => { const [a, b, c, d] = cadre(f); return a >= 0 && b >= 0 && c <= QUAD.w && d <= QUAD.h; };
/* Au moins m carreaux d'écart entre deux cadres [x1, y1, x2, y2]. */
const separes = (a, b, m = 1) => a[2] + m <= b[0] || b[2] + m <= a[0] || a[3] + m <= b[1] || b[3] + m <= a[1];
const poser = f => { const [a, b, c, d] = cadre(f); return glisser(f, R.ent(0, QUAD.w - (c - a)) - a, R.ent(0, QUAD.h - (d - b)) - b); };
const RETOURNER = { v: ([x, y]) => [-x, y], h: ([x, y]) => [x, -y], demi: ([x, y]) => [-x, -y], quart: ([x, y]) => [-y, x], rien: s => s };
/* Une transformation au hasard : t (sur les points), ce qu'on en dessine, et la place prise par ce dessin. */
function transfo(type) {
  if (type === 'axiale') {
    const v = R.vrai(.6), m = v ? R.ent(5, 10) : R.ent(4, 7);
    return { type, dessin: { axe: v ? { x: m } : { y: m } }, zones: [v ? [m, 0, m, QUAD.h] : [0, m, QUAD.w, m]], sens: v ? 'v' : 'h', t: v ? ([x, y]) => [2 * m - x, y] : ([x, y]) => [x, 2 * m - y] };
  }
  if (type === 'centrale') {
    const x0 = R.ent(4, 11), y0 = R.ent(3, 8);
    return { type, dessin: { points: { O: [x0, y0] } }, zones: [[x0, y0 - 1, x0, y0]], sens: 'demi', t: ([x, y]) => [2 * x0 - x, 2 * y0 - y] };
  }
  if (type === 'quart') {
    const x0 = R.ent(4, 11), y0 = R.ent(3, 8);
    return { type, dessin: {}, zones: [], sens: 'quart', t: ([x, y]) => [x0 - (y - y0), y0 + (x - x0)] };
  }
  const dx = R.nz(-8, 8), dy = R.nz(-5, 5), a = [R.ent(0, QUAD.w), R.ent(1, QUAD.h)], b = [a[0] + dx, a[1] + dy];
  return { type: 'translation', dx, dy, dessin: { points: { A: a, B: b } }, zones: [a, b].map(([x, y]) => [x, y - 1, x, y]), sens: 'rien', t: ([x, y]) => [x + dx, y + dy], ok: b[0] >= 0 && b[0] <= QUAD.w && b[1] >= 1 && b[1] <= QUAD.h };
}
/* Place une forme, son image et n leurres (copies à la même taille), sans chevauchement. */
function scene(type, n) {
  for (;;) {
    let f = R.choix(FORMES); for (const k of ['v', 'h', 'quart']) if (R.vrai()) f = appliquer(f, RETOURNER[k]);
    const T = transfo(type); if (T.ok === false) continue;
    const depart = poser(f), image = appliquer(depart, T.t), prises = T.zones.concat([cadre(depart)]);
    const libre = g => dansQuad(g) && prises.every(z => separes(z, cadre(g)));
    if (!T.zones.every(z => separes(z, cadre(depart))) || !libre(image)) continue;
    prises.push(cadre(image));
    /* Premier leurre : bien orienté, mais au mauvais endroit. Les autres : une autre orientation. */
    const autres = R.melange(['v', 'h', 'demi', 'rien'].filter(k => k !== T.sens)), leurres = [];
    for (const k of [T.sens, ...autres].slice(0, n)) for (let e = 0; e < 40; e++) {
      const g = poser(appliquer(f, RETOURNER[k])); if (!libre(g)) continue;
      leurres.push(g); prises.push(cadre(g)); break;
    }
    if (leurres.length === n) return { T, depart, image, leurres, tours: autres };
  }
}
const carreaux = (n, s) => `${Math.abs(n)} carreau${Math.abs(n) > 1 ? 'x' : ''} ${s}`;
const trajet = (dx, dy) => `${carreaux(dx, dx > 0 ? 'vers la droite' : 'vers la gauche')} et ${carreaux(dy, dy > 0 ? 'vers le bas' : 'vers le haut')}`;

/* ---------- Graphiques (lecture graphique) ----------
   Une courbe est une liste de nœuds [x, y], pris sur le quadrillage. Entre deux nœuds voisins, elle est
   monotone (tangentes de Fritsch et Carlson) : ses maximums et ses minimums sont des nœuds, et tout ce
   qu'on demande de lire se retrouve à partir des nœuds seuls. */
function pentes(p) {
  const d = p.slice(1).map(([x, y], i) => (y - p[i][1]) / (x - p[i][0])), n = d.length;
  if (n === 1) return [d[0], d[0]];
  const m = p.map((_, i) => { if (!i || i === n) return 0; const a = d[i - 1], b = d[i]; return a * b <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.abs(a), 3 * Math.abs(b)); });
  const bout = (a, b) => (a * (3 * a - b) <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(3 * a - b) / 2, 3 * Math.abs(a)));
  m[0] = bout(d[0], m[1]); m[n] = bout(d[n - 1], m[n - 1]);
  return m;
}
/* Arcs de Bézier de la courbe : [départ, contrôle, contrôle, arrivée] entre deux nœuds voisins (repos : tangentes horizontales aux deux bouts). */
const bezier = (p, repos) => { const m = pentes(p); if (repos) m[0] = m[m.length - 1] = 0; return p.slice(1).map((b, i) => { const a = p[i], h = (b[0] - a[0]) / 3; return [a, [a[0] + h, a[1] + h * m[i]], [b[0] - h, b[1] - h * m[i + 1]], b]; }); };
/* Combien de fois la courbe atteint la hauteur k, et en quelles abscisses (null si l'une d'elles n'est pas un nœud). */
const coupe = (p, k) => p.some(([, y], i) => i && (p[i - 1][1] - k) * (y - k) < 0);
const passages = (p, k) => p.filter(([, y]) => y === k).length + p.filter(([, y], i) => i && (p[i - 1][1] - k) * (y - k) < 0).length;
const atteint = (p, k) => (coupe(p, k) ? null : p.filter(([, y]) => y === k).map(([x]) => x));
const hauteur = (p, x) => { const s = p.find(n => n[0] === x); return s ? s[1] : null; };
/* Hauteurs en des abscisses qui se suivent ; aucune n'a de palier, et l'on peut les retourner. */
const PROFILS = [[-2, 1, 3, 2, 0, -1, 0, 2, 3], [3, 1, 0, 1, 3, 4, 3, 1, -2], [2, 0, -1, 0, 2, 3, 2, 0, -2], [1, 3, 4, 3, 1, -1, -2, -1, 1], [-1, 1, 2, 1, -1, -2, -1, 1, 2], [3, 1, -1, -2, -1, 1, 3, 4, 3], [-3, -2, 0, 2, 3, 2, 0, -2, -3]];
const CADRE = { x: { min: -5, max: 5, pas: 1, ecrit: 1 }, y: { min: -4, max: 4, pas: 1, ecrit: 1 } };
/* Une courbe au hasard dans ce cadre, avec sa figure. */
function courbe() {
  let ys = R.choix(PROFILS).slice(); if (R.vrai()) ys.reverse(); if (R.vrai()) ys = ys.map(y => -y);
  const dy = R.ent(-4 - Math.min(...ys), 4 - Math.max(...ys)), x0 = R.ent(-5, -3), p = ys.map((y, i) => [x0 + i, y + dy]);
  return { p, a: p[0][0], b: p[p.length - 1][0], fig: { nom: 'repere', ...CADRE, courbes: [{ p, bouts: true }] } };
}
/* La droite y = ax + b, coupée au bord du cadre, et ses nœuds du quadrillage (pour la décrire). */
function droite(a, b) {
  const [u, v] = [CADRE.y.min, CADRE.y.max].map(y => (y - b) / a).concat(CADRE.x.min, CADRE.x.max).sort((s, t) => s - t).slice(1, 3);
  const n = []; for (let x = CADRE.x.min; x <= CADRE.x.max; x++) if (x >= u && x <= v && (a * x + b) % 1 === 0) n.push([x, a * x + b]);
  return { p: [[u, a * u + b], [v, a * v + b]], droit: true, n };
}
const Pt = (x, y) => L`(${tq(x)}\,;\,${tq(y)})`;
const heure = h => `${Math.floor(h)}\u00A0h${h % 1 ? '\u00A0' + Math.round(h % 1 * 60) : ''}`;
/* Allures des vignettes « quel graphique raconte cette histoire ? », dans un cadre de 10 sur 10 (echange : nœuds donnés par [ordonnée, abscisse]). */
const ALLURES = {
  monte: { p: [[0, 1], [10, 9]], dit: 'une droite qui monte' },
  proportion: { p: [[0, 0], [9.5, 9]], dit: 'une droite qui monte à partir de l’origine' },
  descend: { p: [[0, 9], [10, 1]], dit: 'une droite qui descend' },
  constante: { p: [[0, 5], [10, 5]], dit: 'un segment horizontal' },
  bosse: { p: [[0, 1.5], [5, 8.5], [10, 1.5]], dit: 'une courbe qui monte, puis redescend' },
  creux: { p: [[0, 8.5], [5, 1.5], [10, 8.5]], dit: 'une courbe qui descend, puis remonte' },
  vagues: { repos: true, p: [[0, 1], [2.5, 8.5], [5, 1], [7.5, 8.5], [10, 1]], dit: 'une courbe qui monte et redescend deux fois' },
  freine: { p: [[0, 0], [1.2, 4], [3.6, 7], [7, 8.4], [10, 9]], dit: 'une courbe qui part de l’origine et monte de moins en moins vite' },
  accelere: { p: [[0, 0], [3, .6], [6.4, 2], [8.8, 5], [10, 9]], dit: 'une courbe qui part de l’origine et monte de plus en plus vite' },
  tiedit: { p: [[0, 9], [1.4, 5.8], [3.6, 3.7], [6.6, 2.7], [10, 2.4]], dit: 'une courbe qui descend de moins en moins vite, sans atteindre l’axe horizontal' },
  epuise: { p: [[0, 9], [10, 0]], dit: 'une droite qui descend jusqu’à l’axe horizontal' },
  tombe: { p: [[0, 9], [3.4, 8.4], [6.4, 7], [8.8, 4], [10, 0]], dit: 'une courbe qui descend de plus en plus vite jusqu’à l’axe horizontal' },
  lentRapide: { p: [[0, 0], [4, 1.8], [6, 1.8], [9.5, 9]], droit: true, dit: 'un segment peu pentu, un palier, puis un segment très pentu' },
  rapideLent: { p: [[0, 0], [3.5, 7.2], [5.5, 7.2], [9.5, 9]], droit: true, dit: 'un segment très pentu, un palier, puis un segment peu pentu' },
  retour: { p: [[0, 0], [4, 1.8], [6, 1.8], [9.5, 0]], droit: true, dit: 'un segment qui monte, un palier, puis un segment qui redescend jusqu’à l’axe horizontal' },
  verticale: { p: [[5, 0], [5, 9]], droit: true, dit: 'un trait vertical' },
  couchee: { echange: true, p: [[1, 10], [3, 3], [5, 1], [7, 3], [9, 10]], dit: 'une parabole couchée, ouverte vers la droite' },
  cercle: { rond: true, p: [[5, 5]], dit: 'un cercle' }
};
/* [récit, grandeur en ordonnée, allure juste, explication, { allure fausse: ce qu'elle révèle }] */
const RECITS = [
  ['À vélo, Noé monte une côte, puis descend de l’autre côté, sans changer son effort.', 'vitesse', 'creux', 'La vitesse baisse dans la montée et augmente dans la descente : la courbe descend, puis remonte. Un graphique ne dessine pas le paysage, il montre comment une grandeur évolue.',
    { bosse: 'Ce graphique a la forme de la colline. Or on lit ici la vitesse, pas le relief.', constante: 'Ce graphique dit que la vitesse ne change jamais, même dans la côte.', monte: 'Ce graphique dit que la vitesse augmente sans arrêt, même dans la montée.' }],
  ['Un skieur se lance tout droit dans une pente et va de plus en plus vite.', 'vitesse', 'monte', 'Le skieur descend, mais sa vitesse augmente : la courbe de la vitesse monte. Un graphique ne dessine pas la piste.',
    { descend: 'Ce graphique a la forme de la piste. Or on lit ici la vitesse, et elle augmente.', constante: 'Ce graphique dit que la vitesse ne change pas.', bosse: 'Ce graphique dit que la vitesse finit par diminuer.' }],
  ['Un bateau fait le tour d’un phare en suivant un cercle dont le phare est le centre.', 'distance au phare', 'constante', 'Sur un cercle, on reste toujours à la même distance du centre : la distance au phare ne change pas, et la courbe est horizontale.',
    { cercle: 'C’est la route du bateau vue du ciel, pas un graphique : à un même instant, il donnerait deux distances différentes.', bosse: 'Ce graphique dit que le bateau s’éloigne du phare, puis s’en rapproche.', monte: 'Ce graphique dit que le bateau s’éloigne sans cesse du phare.' }],
  ['Un bateau avance en ligne droite. Il s’approche d’un phare, passe devant, puis s’en éloigne.', 'distance au phare', 'creux', 'La distance au phare diminue tant que le bateau s’approche, puis augmente quand il s’éloigne : la courbe descend, puis remonte.',
    { constante: 'La route du bateau est droite, mais sa distance au phare, elle, change.', bosse: 'Ce graphique dit que le bateau commence par s’éloigner du phare.', descend: 'Ce graphique dit que le bateau se rapproche du phare sans jamais s’en éloigner.' }],
  ['Un robinet au débit constant remplit un seau vide, en forme de cylindre.', 'hauteur d’eau', 'proportion', 'Le seau a partout la même largeur : chaque seconde, l’eau monte de la même hauteur. La hauteur est proportionnelle au temps, et le graphique est une droite qui part de l’origine.',
    { verticale: 'Ce trait dessine le bord du seau. Sur un graphique, il donnerait toutes les hauteurs au même instant.', constante: 'Ce graphique dit que le niveau de l’eau ne monte pas.', freine: 'Ce graphique dit que l’eau monte de moins en moins vite : ce serait un vase qui s’élargit vers le haut.' }],
  ['Un robinet au débit constant remplit un verre vide, étroit en bas et large en haut.', 'hauteur d’eau', 'freine', 'En bas, le verre est étroit et l’eau monte vite. Plus haut, il faut plus d’eau pour gagner un centimètre : la hauteur augmente de moins en moins vite.',
    { proportion: 'Ce graphique convient à un verre cylindrique, partout de la même largeur.', accelere: 'Ce graphique dit que l’eau monte de plus en plus vite : ce serait un verre large en bas et étroit en haut.', constante: 'Ce graphique dit que le niveau de l’eau ne monte pas.' }],
  ['Une nacelle de grande roue part du bas et fait deux tours complets, à vitesse constante.', 'hauteur de la nacelle', 'vagues', 'À chaque tour, la nacelle monte puis redescend au point le plus bas. En deux tours, la courbe a deux sommets.',
    { cercle: 'Ce dessin est celui de la roue, pas un graphique : à un même instant, il donnerait deux hauteurs différentes.', bosse: 'Ce graphique ne raconte qu’un seul tour.', constante: 'La vitesse est constante, mais la hauteur de la nacelle, elle, change.' }],
  ['Inès marche jusqu’à l’arrêt, attend le bus, puis le bus l’emmène au collège.', 'distance parcourue', 'lentRapide', 'Inès avance lentement à pied, reste sur place à l’arrêt, puis avance vite en bus : un segment peu pentu, un palier, puis un segment très pentu.',
    { rapideLent: 'Ce graphique dit qu’Inès va plus vite à pied qu’en bus : plus le segment est pentu, plus on va vite.', retour: 'Une distance parcourue ne diminue jamais : même en revenant sur ses pas, on ajoute du chemin.', proportion: 'Ce graphique dit qu’Inès avance toujours à la même vitesse, sans jamais s’arrêter.' }],
  ['Un thé brûlant refroidit sur la table, dans une pièce à 20 °C.', 'température du thé', 'tiedit', 'Le thé refroidit vite au début, puis de plus en plus lentement, en se rapprochant de la température de la pièce sans descendre plus bas.',
    { epuise: 'Ce graphique dit que le thé atteint 0 °C. Il ne peut pas devenir plus froid que la pièce.', tombe: 'Ce graphique dit que le thé refroidit de plus en plus vite, jusqu’à 0 °C.', monte: 'Ce graphique dit que le thé se réchauffe.' }]
];

const TRIPLETS = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [5, 12, 13], [8, 15, 17], [12, 16, 20], [7, 24, 25], [10, 24, 26]];

/* ---------- Trigonométrie ----------
   Trois côtés, vus depuis l'angle aigu étudié : adj (adjacent), opp (opposé), hyp (hypoténuse). */
const RAPPORT = { cos: ['adj', 'hyp'], sin: ['opp', 'hyp'], tan: ['opp', 'adj'] };
const NOM_RAPPORT = { cos: 'cosinus', sin: 'sinus', tan: 'tangente' }, LE_RAPPORT = { cos: 'le cosinus', sin: 'le sinus', tan: 'la tangente' };
const DEF_RAPPORT = { cos: "le côté adjacent divisé par l'hypoténuse", sin: "le côté opposé divisé par l'hypoténuse", tan: 'le côté opposé divisé par le côté adjacent' };
const COTES_RAPPORT = { cos: "le côté adjacent et l'hypoténuse", sin: "le côté opposé et l'hypoténuse", tan: 'le côté opposé et le côté adjacent' };
const NOM_COTE = { adj: 'le côté adjacent', opp: 'le côté opposé', hyp: "l'hypoténuse" };
const cmd = f => '\\' + f; // \cos, \sin ou \tan
const maj = s => s[0].toUpperCase() + s.slice(1);
const degre = (opp, adj) => Math.atan2(opp, adj) * 180 / Math.PI;
/* Valeur d'une ligne trigonométrique, arrondie à k décimales : le jeu se joue sans calculatrice, l'énoncé la donne. */
const trigo = (f, a, k = 2) => new Q(Math.round(Math[f](a * Math.PI / 180) * 10 ** k), 10 ** k);
const ANGLES = [25, 30, 35, 40, 50, 55, 60, 65]; // sans 45° : le sinus et le cosinus y sont égaux
const exacte = (f, a) => (f === 'cos' && a === 60) || (f === 'sin' && a === 30) || (f === 'tan' && a === 45);
const signeTrigo = (f, a) => (exacte(f, a) ? '=' : L`\approx`);
const vaut = (f, a) => L`${cmd(f)}(${a}°) ${signeTrigo(f, a)} ${tq(trigo(f, a), 'dec')}`;
const valeurs = a => `On donne $${vaut('cos', a)}$, $${vaut('sin', a)}$ et $${vaut('tan', a)}$.`;
const nbTxt = x => txtQ(Q.de(x), 'dec');
/* Triangle rectangle au hasard. X : sommet de l'angle droit ; Y : sommet de l'angle étudié, de a degrés. Le nom des côtés et
   la position du dessin changent à chaque tirage : c'est le rôle des côtés qui compte, pas leur place sur la feuille. */
function rectangle(a) {
  const [X, Y, Z] = R.melange(R.choix(NOMS)), seg = (u, v) => [u, v].sort().join(''), [u, v] = [X, Z].sort();
  const t = { X, Y, Z, nom: [X, Y, Z].sort().join(''), angle: L`\widehat{${u}${Y}${v}}`, adj: seg(X, Y), opp: seg(X, Z), hyp: seg(Y, Z) }, r = R.choix([0, 90, 180, 270, 20, 145, 215, 325]), miroir = R.vrai();
  t.fig = ({ angle, cotes = {} } = {}) => ({ nom: 'rectangle', s: [X, Y, Z], a, r, miroir, ...(angle === undefined ? {} : { angle }), cotes: Object.fromEntries(Object.entries(cotes).map(([k, c]) => [t[k], c])) });
  return t;
}
/* Longueurs à trouver par une division qui se fait de tête : rapport connu, angle, réponses possibles. */
const DIVISIONS = [['cos', 60, [6, 8, 10, 14, 18]], ['cos', 37, [5, 10, 15, 20, 25]], ['cos', 53, [5, 10, 15, 20]], ['cos', 41, [4, 8, 12, 20]], ['cos', 26, [10, 20, 30]],
  ['sin', 30, [6, 8, 10, 14, 18]], ['sin', 53, [5, 10, 15, 20, 25]], ['sin', 37, [5, 10, 15, 20]], ['sin', 49, [4, 8, 12, 20]], ['sin', 64, [10, 20, 30]],
  ['tan', 22, [5, 10, 15, 20]], ['tan', 31, [5, 10, 15, 20]], ['tan', 35, [10, 20, 30]], ['tan', 37, [4, 8, 12, 20]], ['tan', 58, [5, 10, 15]]];
/* Situations concrètes où l'on multiplie : f, le rapport utile ; angles et longueurs possibles ; q(k, a), l'énoncé ; e(k, a), le triangle à dessiner ; fautes : pourquoi les autres rapports ne conviennent pas. */
const SITUATIONS = [
  { f: 'sin', angles: [65, 70, 75], longueurs: [4, 5, 10], q: (k, a) => L`Une échelle de $${k}$ m est appuyée contre un mur vertical. Elle forme un angle de $${a}$° avec le sol horizontal. À quelle hauteur, environ, touche-t-elle le mur ?`,
    e: () => "L'échelle, le mur et le sol forment un triangle rectangle. L'échelle est l'hypoténuse, et la hauteur est le côté opposé à l'angle connu.",
    fautes: { cos: "Le cosinus donnerait la distance entre le mur et le pied de l'échelle, au sol.", tan: "La tangente ne fait pas intervenir l'hypoténuse. Or l'échelle est l'hypoténuse." } },
  { f: 'sin', angles: [10, 15, 20, 25], longueurs: [100, 200, 300], q: (k, a) => L`Un funiculaire monte en ligne droite sur $${k}$ m. Sa voie fait un angle de $${a}$° avec l'horizontale. De quelle hauteur, environ, s'élève-t-il ?`,
    e: () => "La voie est l'hypoténuse d'un triangle rectangle. La hauteur gagnée est le côté opposé à l'angle connu.",
    fautes: { cos: "Le cosinus donnerait la distance parcourue à l'horizontale.", tan: "La tangente ne fait pas intervenir l'hypoténuse. Or la voie est l'hypoténuse." } },
  { f: 'cos', angles: [10, 15, 20, 25], longueurs: [50, 100, 200], q: (k, a) => L`Le câble d'une tyrolienne est tendu en ligne droite sur $${k}$ m. Il fait un angle de $${a}$° avec l'horizontale. Quelle distance horizontale sépare, environ, ses deux extrémités ?`,
    e: () => "Le câble est l'hypoténuse d'un triangle rectangle. La distance horizontale est le côté adjacent à l'angle connu.",
    fautes: { sin: "Le sinus donnerait la différence de hauteur entre les deux extrémités.", tan: "La tangente ne fait pas intervenir l'hypoténuse. Or le câble est l'hypoténuse." } },
  { f: 'tan', angles: [25, 35, 40, 50, 55], longueurs: [10, 20, 30], q: (k, a) => L`Les rayons du soleil font un angle de $${a}$° avec le sol horizontal. Un arbre vertical a une ombre de $${k}$ m. Quelle est, environ, la hauteur de l'arbre ?`,
    e: () => "L'arbre et son ombre forment l'angle droit d'un triangle rectangle. L'arbre est le côté opposé à l'angle connu, et l'ombre est le côté adjacent.",
    fautes: { cos: "Le cosinus fait intervenir l'hypoténuse : ici, le rayon de soleil qui passe par le sommet de l'arbre.", sin: "Le sinus fait intervenir l'hypoténuse : ici, le rayon de soleil qui passe par le sommet de l'arbre." } }
];

/* ---------- Scripts (algorithmique et Scratch) ----------
   Un script est une liste d'instructions, dans l'ordre d'exécution :
     ['drapeau'], ['stylo'], ['avancer', n], ['droite', degrés], ['gauche', degrés], ['orienter', degrés], ['aller', x, y],
     ['ajouterX', n], ['ajouterY', n], ['mettre', variable, e], ['ajouter', variable, e], ['dire', e], ['demander', texte],
     ['repeter', n, [instructions]], ['jusqua', condition, [instructions]], ['si', condition, [alors], [sinon]], ['bloc', nom]
   Une expression e est un nombre, le nom d'une variable, 'réponse', TROU, { t: texte }, ['+' | '-' | '*', e, e] ou ['alea', e, e] ;
   une condition est ['<' | '>' | '=', e, e]. Dessin : figScript (m1-base.js). */
const TROU = '…';
/* Chemin du lutin, parti de (0 ; 0) vers la droite ; y vers le bas, comme à l'écran, donc « droite » augmente l'angle. */
function tortue(s, def, L = { p: [[0, 0]], a: 0 }) {
  for (const [nom, u, v] of s) {
    if (nom === 'avancer') { const [x, y] = L.p[L.p.length - 1], t = L.a * Math.PI / 180; L.p.push([x + u * Math.cos(t), y + u * Math.sin(t)]); }
    else if (nom === 'droite') L.a += u; else if (nom === 'gauche') L.a -= u;
    else if (nom === 'repeter') for (let k = 0; k < u; k++) tortue(v, def, L);
    else if (nom === 'bloc') tortue(def[1], def, L);
  }
  return L;
}
const POLYGONES = { 3: 'un triangle équilatéral', 4: 'un carré', 5: 'un pentagone régulier', 6: 'un hexagone régulier', 8: 'un octogone régulier', 9: 'un polygone régulier à 9 côtés', 10: 'un décagone régulier', 12: 'un polygone régulier à 12 côtés' };
const tracerPoly = (n, a, c = 40) => [['repeter', n, [['avancer', c], ['droite', a]]]];
/* « Quelle figure ce script trace-t-il ? » : [script, ce qu'il trace, explication, trois autres tracés : [script, ce qu'il trace, texte de l'erreur]]. */
const TRACES = [
  () => [tracerPoly(3, 120), 'un triangle équilatéral', L`Le lutin trace trois côtés de même longueur. Il tourne de $120$° à chaque fois, donc de $3 \times 120 = 360$ degrés en tout : la figure se ferme. L'angle entre deux côtés mesure $180 - 120 = 60$ degrés.`, [
    [tracerPoly(3, 60), 'trois côtés d’un hexagone, une ligne ouverte', L`Pour ce tracé, le lutin tournerait de $60$° seulement. Avec $120$°, il fait presque demi-tour après chaque côté.`],
    [tracerPoly(6, 60), 'un hexagone régulier', 'Cette figure a six côtés. La boucle fait avancer le lutin trois fois.'],
    [tracerPoly(3, 90), 'trois côtés d’un carré, une ligne ouverte', L`Pour ces angles droits, le lutin tournerait de $90$°. Ici, il tourne de $120$°.`]]],
  () => [tracerPoly(3, 60), 'trois côtés d’un hexagone, une ligne ouverte', L`Le lutin trace trois côtés, mais il ne tourne que de $3 \times 60 = 180$ degrés en tout. Pour refermer une figure, il lui faudrait un tour complet, $360$°.`, [
    [tracerPoly(3, 120), 'un triangle équilatéral', L`L'angle d'un triangle équilatéral mesure bien $60$°, mais c'est l'angle entre deux côtés. Pour le tracer, le lutin doit tourner de $180 - 60 = 120$ degrés.`],
    [tracerPoly(6, 60), 'un hexagone régulier', 'L’angle convient, mais un hexagone demande six passages. La boucle n’en fait que trois.'],
    [tracerPoly(3, 90), 'trois côtés d’un carré, une ligne ouverte', L`Pour ces angles droits, le lutin tournerait de $90$°. Ici, il tourne de $60$°.`]]],
  () => [tracerPoly(3, 90), 'trois côtés d’un carré, une ligne ouverte', L`Le lutin trace trois côtés, avec un angle droit entre deux côtés voisins. Il manque un passage pour fermer le carré.`, [
    [tracerPoly(4, 90), 'un carré', 'Un carré demande quatre passages. La boucle n’en fait que trois.'],
    [tracerPoly(3, 120), 'un triangle équilatéral', L`Trois côtés ne font pas toujours un triangle. Avec $90$°, les côtés forment des angles droits.`],
    [tracerPoly(2, 90), 'deux côtés d’un carré, une ligne ouverte', 'Ce tracé n’a que deux côtés. La boucle fait avancer le lutin trois fois.']]],
  () => [tracerPoly(6, 60), 'un hexagone régulier', L`Le lutin trace six côtés de même longueur et tourne de $6 \times 60 = 360$ degrés en tout : la figure se ferme.`, [
    [tracerPoly(3, 120), 'un triangle équilatéral', L`L'angle de $60$° fait penser au triangle équilatéral. Mais le lutin avance six fois : la figure a six côtés.`],
    [tracerPoly(5, 60), 'cinq côtés d’un hexagone, une ligne ouverte', 'Il manque un côté. La boucle fait avancer le lutin six fois, dernier passage compris.'],
    [tracerPoly(4, 90), 'un carré', L`Un carré a quatre côtés et des angles droits. Ici, le lutin avance six fois et tourne de $60$°.`]]],
  () => { const b = [['avancer', 70], ['droite', 90], ['avancer', 40], ['droite', 90]]; return [[['repeter', 2, b]], 'un rectangle', L`À chaque passage, le lutin trace un grand côté puis un petit, avec un angle droit après chacun. Deux passages donnent les quatre côtés d'un rectangle.`, [
    [b, 'deux côtés d’un rectangle, une ligne ouverte', 'C’est le tracé d’un seul passage. La boucle en fait deux.'],
    [tracerPoly(4, 90, 55), 'un carré', L`Le lutin avance de $70$, puis de $40$ : les côtés n'ont pas tous la même longueur.`],
    [[['repeter', 2, [['avancer', 70], ['droite', 90], ['avancer', 40], ['gauche', 90]]]], 'un escalier de deux marches', 'Pour un escalier, il faudrait tourner une fois à droite, puis une fois à gauche. Ici, le lutin tourne toujours à droite.']]]; },
  () => { const b = [['avancer', 75], ['droite', 60], ['avancer', 40], ['droite', 120]]; return [[['repeter', 2, b]], 'un parallélogramme', L`À chaque passage, le lutin trace un grand côté, puis un petit, et tourne de $60 + 120 = 180$ degrés : il repart dans l'autre sens. Au second passage, il trace des côtés parallèles aux deux premiers et de même longueur.`, [
    [[['repeter', 2, [['avancer', 75], ['droite', 90], ['avancer', 40], ['droite', 90]]]], 'un rectangle', L`Un rectangle a des angles droits : le lutin tournerait de $90$° à chaque fois. Ici, il tourne de $60$°, puis de $120$°.`],
    [b, 'deux côtés d’un parallélogramme, une ligne ouverte', 'C’est le tracé d’un seul passage. La boucle en fait deux.'],
    [tracerPoly(3, 120, 75), 'un triangle équilatéral', 'Un triangle a trois côtés. Ici, le lutin avance deux fois par passage, et il y a deux passages : cela fait quatre côtés.']]]; },
  () => { const b = [['avancer', 30], ['droite', 90], ['avancer', 30], ['gauche', 90]]; return [[['repeter', 3, b]], 'un escalier de trois marches qui descend', L`À chaque passage, le lutin avance vers la droite, tourne à droite donc descend, puis tourne à gauche pour repartir vers la droite. Trois passages donnent trois marches qui descendent.`, [
    [[['repeter', 3, [['avancer', 30], ['gauche', 90], ['avancer', 30], ['droite', 90]]]], 'un escalier de trois marches qui monte', 'Le premier virage est vers la droite du lutin. Comme il avance vers la droite de l’écran, il se retrouve tourné vers le bas.'],
    [b, 'une seule marche', 'C’est le tracé d’un seul passage. La boucle en fait trois.'],
    [tracerPoly(4, 90, 30), 'un carré', 'Pour un carré, le lutin tournerait toujours du même côté. Ici, il tourne à droite, puis à gauche.']]]; },
  () => { const c = tracerPoly(4, 90, 40); return [[...c, ['avancer', 50]], 'un petit carré dont le côté du haut est prolongé vers la droite', L`La boucle trace un carré et ramène le lutin au départ, tourné vers la droite. L'instruction « avancer de 50 pas », placée après la boucle, est exécutée une seule fois, à la fin.`, [
    [[['repeter', 4, [['avancer', 40], ['droite', 90], ['avancer', 50]]]], 'un grand carré', 'L’instruction « avancer de 50 pas » est placée après la boucle, pas dedans : elle n’est exécutée qu’une fois, à la fin.'],
    [c, 'un petit carré', 'Il reste une instruction à exécuter après la boucle : « avancer de 50 pas ».'],
    [[['avancer', 50], ...c], 'un segment, puis un petit carré au bout', 'Ici, le lutin commencerait par le segment. Dans le script, la boucle vient d’abord : le carré est tracé en premier.']]]; }
];
/* Suite de valeurs d'une variable : « 3 → 8 → 13 ». */
const suivre = t => `$${t.map(x => tq(x)).join(L` \to `)}$`;
const evaluerPoly = (c, x) => c.reduce((s, k, i) => s + k * x ** i, 0);
const GEN = {
  /* =================== MONDE 1 : NOMBRES ET CALCULS =================== */
  'rel.somme'() {
    const a = R.nz(-15, 15), b = R.nz(-15, 15), c = R.nz(-12, 12), op = R.choix(['+', '-']), s1 = a + b, rep = op === '+' ? s1 + c : s1 - c;
    const e = op === '+'
      ? L`De gauche à droite : $${a} + ${Pa(b)} = ${s1}$, puis $${s1} + ${Pa(c)} = ${rep}$.`
      : L`D'abord $${a} + ${Pa(b)} = ${s1}$. Soustraire un nombre, c'est ajouter son opposé : $${s1} - ${Pa(c)} = ${s1} + ${Pa(-c)} = ${rep}$.`;
    const pieges = fautes(rep,
      [op === '+' ? s1 - c : s1 + c, op === '+' ? L`Le début est juste, mais $${Pa(c)}$ a été soustrait au lieu d'être ajouté.` : L`Le début est juste, mais $${Pa(c)}$ a été ajouté. Soustraire $${Pa(c)}$, c'est ajouter son opposé, $${Pa(-c)}$.`],
      [-rep, "C'est l'opposé du résultat attendu : la distance à zéro est juste, mais pas le signe."],
      [op === '+' ? a - b + c : a - b - c, L`C'est le résultat obtenu avec $${Pa(-b)}$ à la place de $${Pa(b)}$ : revois le signe du deuxième nombre.`]);
    return { type: 'num', pieges, q: L`Calcule $${a} + ${Pa(b)} ${op} ${Pa(c)}$.`, rep: new Q(rep), forme: 'entier', e, controle: `${a}+(${b})${op}(${c})` };
  },
  'rel.produit'() {
    let f, p;
    do { f = Array.from({ length: R.choix([3, 4]) }, () => R.choix([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6])); p = f.reduce((s, x) => s * x, 1); } while (!f.some(x => x < 0) || Math.abs(p) > 360 || f.filter(x => Math.abs(x) === 1).length > 1);
    const neg = f.filter(x => x < 0).length, abs = Math.abs(p);
    const e = L`Il y a ${neg} facteur${neg > 1 ? 's' : ''} négatif${neg > 1 ? 's' : ''} : c'est un nombre ${neg % 2 ? 'impair' : 'pair'}, donc le produit est ${neg % 2 ? 'négatif' : 'positif'}. Ensuite $${f.map(x => Math.abs(x)).join(' \\times ')} = ${abs}$, d'où $${p}$.`;
    const pieges = fautes(p, [-p, 'La distance à zéro est juste, mais pas le signe. Compte les facteurs négatifs : deux par deux, leurs signes se compensent.'], [f.reduce((s, x) => s + x, 0), "C'est la somme de ces nombres. On demande leur produit."]);
    return { type: 'num', pieges, q: L`Calcule $${f.map(Pa).join(' \\times ')}$.`, rep: new Q(p), forme: 'entier', e, controle: f.map(x => `(${x})`).join('*') };
  },
  'rel.priorites'() {
    const forme = R.ent(1, 4); let q, e, rep, controle, pieges;
    if (forme === 1) {
      const a = R.nz(-10, 10), b = R.nz(-7, 7), c = R.nz(-7, 7), p = b * c; rep = a - p;
      q = L`Calcule $${a} - ${Pa(b)} \times ${Pa(c)}$.`;
      e = L`La multiplication est prioritaire : $${Pa(b)} \times ${Pa(c)} = ${p}$, puis $${a} - ${Pa(p)} = ${rep}$.` + ((a - b) * c !== rep ? L` Calculer d'abord $${a} - ${Pa(b)}$ donnerait $${(a - b) * c}$ : c'est le piège.` : '');
      controle = `${a}-(${b})*(${c})`;
      pieges = fautes(rep, [(a - b) * c, L`C'est le résultat du calcul mené de gauche à droite. La multiplication passe avant la soustraction.`], [a + p, L`Le produit vaut bien $${p}$, mais il a été ajouté : il faut le soustraire.`]);
    } else if (forme === 2) {
      const a = R.nz(-9, 9), b = R.nz(-6, 6), c = R.nz(-8, 8), d = R.nz(-8, 8), par = c - d, p = b * par; rep = a + p;
      q = L`Calcule $${a} + ${Pa(b)} \times (${c} - ${Pa(d)})$.`;
      e = L`D'abord la parenthèse : $${c} - ${Pa(d)} = ${par}$. Puis la multiplication : $${Pa(b)} \times ${Pa(par)} = ${p}$. Enfin $${a} + ${Pa(p)} = ${rep}$.`;
      controle = `${a}+(${b})*((${c})-(${d}))`;
      pieges = fautes(rep, [(a + b) * par, L`La parenthèse est juste, mais l'addition a été faite avant la multiplication.`], [a + b * c - d, L`Sans les parenthèses, on obtiendrait ce nombre. Ici, $${b}$ multiplie toute la parenthèse, donc aussi $${Pa(-d)}$.`], [a + b * (c + d), L`Dans la parenthèse, $${Pa(d)}$ a été ajouté au lieu d'être soustrait.`], [a - p, L`Le produit vaut bien $${p}$, mais il faut l'ajouter, pas le soustraire.`]);
    } else if (forme === 3) {
      const a = R.nz(-9, 9), b = R.nz(-9, 9), c = R.nz(-5, 5), d = R.nz(-9, 9), par = a - b, p = par * c; rep = p - d;
      q = L`Calcule $(${a} - ${Pa(b)}) \times ${Pa(c)} - ${Pa(d)}$.`;
      e = L`La parenthèse d'abord : $${a} - ${Pa(b)} = ${par}$. Puis $${Pa(par)} \times ${Pa(c)} = ${p}$, et enfin $${p} - ${Pa(d)} = ${rep}$.`;
      controle = `((${a})-(${b}))*(${c})-(${d})`;
      pieges = fautes(rep, [a - b * c - d, L`Sans les parenthèses, on obtiendrait ce nombre. Elles imposent de calculer d'abord $${a} - ${Pa(b)}$.`], [p + d, L`Le produit vaut bien $${p}$, mais $${Pa(d)}$ a été ajouté au lieu d'être soustrait.`], [(a + b) * c - d, L`Dans la parenthèse, $${Pa(b)}$ a été ajouté au lieu d'être soustrait.`], [par * (c - d), L`La soustraction de la fin a été faite avant la multiplication, qui est pourtant prioritaire.`]);
    } else {
      const c = R.choix([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), k = R.nz(-6, 6), b = c * k, a = R.nz(-10, 10); rep = a - k;
      q = L`Calcule $${a} - ${Pa(b)} \div ${Pa(c)}$.`;
      e = L`La division est prioritaire : $${Pa(b)} \div ${Pa(c)} = ${k}$, puis $${a} - ${Pa(k)} = ${rep}$.`;
      controle = `${a}-(${b})/(${c})`;
      pieges = fautes(rep, [new Q(a - b, c), L`C'est le résultat du calcul mené de gauche à droite. La division passe avant la soustraction.`], [a + k, L`Le quotient vaut bien $${k}$, mais il a été ajouté : il faut le soustraire.`]);
    }
    return { type: 'num', q, rep: new Q(rep), forme: 'entier', e, controle, pieges };
  },
  'rel.ordre'() {
    const t = R.ent(1, 4), vals = [new Q(-(10 * t + 5), 10), new Q(-(100 * t + 5), 100), new Q(-t), R.choix([new Q(3, 10), new Q(-7, 10), new Q(10 * t - 5, 10), new Q(-(100 * t - 45), 100)])];
    const tri = vals.slice().sort((x, y) => x.cmp(y));
    const eloigne = tri.slice().sort((x, y) => (x.negatif !== y.negatif ? (x.negatif ? -1 : 1) : x.abs().cmp(y.abs())));
    return {
      type: 'ordre', pieges: fautes(tri,
        [tri.slice().reverse(), "C'est l'ordre décroissant : on demande d'aller du plus petit au plus grand."],
        [eloigne, 'Les nombres négatifs sont rangés comme si leur signe ne comptait pas. Entre deux nombres négatifs, le plus petit est le plus éloigné de zéro.'],
        [vals.slice().sort((x, y) => x.abs().cmp(y.abs())), 'Ces nombres sont rangés selon leur distance à zéro. Un nombre négatif est pourtant toujours plus petit qu’un nombre positif.'],
        [tri.map(v => (v.egal(vals[0]) ? vals[1] : v.egal(vals[1]) ? vals[0] : v)), L`Compare la partie décimale de $-${t}{,}5$ et celle de $-${t}{,}05$. Cinq dixièmes, c'est cinquante centièmes, donc plus que cinq centièmes.`]), q: "Range ces nombres dans l'ordre croissant, du plus petit au plus grand.",
      items: R.melange(vals.map(v => ({ tex: tq(v, 'dec'), val: v }))),
      e: L`$${tri.map(v => tq(v, 'dec')).join(' < ')}$. Entre deux nombres négatifs, le plus petit est le plus éloigné de zéro : $-${t}{,}5 < -${t}{,}05$ car $${t}{,}5 > ${t}{,}05$.`
    };
  },
  'frac.somme'() {
    const dens = [2, 3, 4, 5, 6, 8, 9, 10, 12]; let b, d; do { b = R.choix(dens); d = R.choix(dens); } while (b === d);
    const a = premierAvec(b), c = premierAvec(d), op = R.choix(['+', '-']), rep = op === '+' ? new Q(a, b).plus(new Q(c, d)) : new Q(a, b).moins(new Q(c, d));
    const m = ppcmN(b, d), a2 = (a * m) / b, c2 = (c * m) / d, num = op === '+' ? a2 + c2 : a2 - c2;
    const etapes = m === b ? L`\dfrac{${a}}{${b}} ${op} \dfrac{${c2}}{${m}}` : m === d ? L`\dfrac{${a2}}{${m}} ${op} \dfrac{${c}}{${d}}` : L`\dfrac{${a2}}{${m}} ${op} \dfrac{${c2}}{${m}}`;
    const s = op === '+' ? 1 : -1, sommes = op === '+' ? 'ajoute' : 'soustrait';
    return {
      type: 'num', rep, pieges: fautes(rep,
        [new Q(a + s * c, b + s * d), L`C'est le résultat obtenu si l'on ${sommes} les numérateurs entre eux et les dénominateurs entre eux. Or des ${ORDINAUX[b]} et des ${ORDINAUX[d]} ne se comptent pas ensemble : il faut d'abord un même dénominateur.`],
        [new Q(a + s * c, m), L`Le dénominateur commun $${m}$ convient, mais les numérateurs n'ont pas suivi : quand on multiplie le dénominateur, on multiplie aussi le numérateur.`],
        [new Q(a + s * c, b * d), L`$${b * d}$ est bien un dénominateur commun, mais les numérateurs n'ont pas suivi : on les multiplie par le même nombre que leur dénominateur.`],
        [new Q(a2 - s * c2, m), op === '+' ? "C'est le résultat de la soustraction. On demande une addition." : "C'est le résultat de l'addition. On demande une soustraction."],
        op === '-' && [rep.neg(), 'Les deux fractions ont été soustraites dans le mauvais ordre : le signe est à revoir.'],
        [new Q(a * c, b * d), "C'est le produit des deux fractions."]), forme: 'irreductible', controle: `${a}/${b}${op}${c}/${d}`,
      q: L`Calcule $\dfrac{${a}}{${b}} ${op} \dfrac{${c}}{${d}}$. Donne le résultat sous forme de fraction irréductible.`,
      e: L`On met au même dénominateur, $${m}$. Ainsi $\dfrac{${a}}{${b}} ${op} \dfrac{${c}}{${d}} = ${etapes} = ${num < 0 ? '-' : ''}\dfrac{${Math.abs(num)}}{${m}}${pgcdN(Math.abs(num), m) > 1 ? L` = ${Fr(rep)}` : ''}$.`
    };
  },
  'frac.produit'() {
    let a, b, c, d; do { a = R.ent(1, 9); b = R.ent(2, 10); c = R.ent(1, 9); d = R.ent(2, 10); } while (a === b || c === d || (a * c) % (b * d) === 0);
    const neg = R.vrai(0.3), x = new Q(neg ? -a : a, b), rep = x.fois(new Q(c, d));
    return {
      type: 'num', rep, pieges: fautes(rep,
        [x.div(new Q(c, d)), "C'est le résultat de la division, qui utilise l'inverse de la seconde fraction. Pour un produit, on multiplie les numérateurs entre eux et les dénominateurs entre eux."],
        [x.plus(new Q(c, d)), "C'est la somme des deux fractions. Pour un produit, pas besoin de même dénominateur."],
        [rep.neg(), neg ? 'Il manque le signe : un seul facteur est négatif, donc le produit est négatif.' : 'Les deux facteurs sont positifs, donc le produit aussi.'],
        [new Q((neg ? -1 : 1) * a * c, b + d), 'Les numérateurs sont bien multipliés, mais les dénominateurs ont été ajoutés : ils se multiplient aussi.']), forme: 'irreductible', controle: `(${neg ? -a : a}/${b})*(${c}/${d})`,
      q: L`Calcule $${neg ? '-' : ''}\dfrac{${a}}{${b}} \times \dfrac{${c}}{${d}}$. Donne le résultat sous forme de fraction irréductible.`,
      e: L`On multiplie les numérateurs entre eux et les dénominateurs entre eux : $${neg ? '-' : ''}\dfrac{${a} \times ${c}}{${b} \times ${d}} = ${neg ? '-' : ''}\dfrac{${a * c}}{${b * d}}${pgcdN(a * c, b * d) > 1 ? L` = ${Fr(rep)}` : ''}$.` + (pgcdN(a * c, b * d) > 1 ? ' Simplifier avant de multiplier évite les grands nombres.' : '')
    };
  },
  'frac.quotient'() {
    let a, b, c, d; do { a = R.ent(1, 9); b = R.ent(2, 9); c = R.ent(1, 9); d = R.ent(2, 9); } while (a === b || c === d || (a * d) % (b * c) === 0);
    const rep = new Q(a, b).div(new Q(c, d));
    return {
      type: 'num', rep, pieges: fautes(rep,
        [new Q(a * c, b * d), L`C'est le produit des deux fractions. Pour diviser par $\dfrac{${c}}{${d}}$, il faut multiplier par son inverse.`],
        [new Q(b * c, a * d), "C'est l'inverse du résultat : on inverse la seconde fraction, celle par laquelle on divise, et non la première."],
        [new Q(b * d, a * c), 'Les deux fractions ont été inversées. Seule la seconde doit l’être.']), forme: 'irreductible', controle: `(${a}/${b})/(${c}/${d})`,
      q: L`Calcule $\dfrac{${a}}{${b}} \div \dfrac{${c}}{${d}}$. Donne le résultat sous forme de fraction irréductible.`,
      e: L`Diviser par $\dfrac{${c}}{${d}}$ revient à multiplier par son inverse, $\dfrac{${d}}{${c}}$. Ainsi $\dfrac{${a}}{${b}} \div \dfrac{${c}}{${d}} = \dfrac{${a}}{${b}} \times \dfrac{${d}}{${c}} = \dfrac{${a * d}}{${b * c}}${pgcdN(a * d, b * c) > 1 ? L` = ${Fr(rep)}` : ''}$.`
    };
  },
  'frac.simplifier'() {
    let p, q, k; do { q = R.ent(3, 12); p = premierAvec(q); k = R.ent(2, 12); } while (q * k > 150);
    return {
      type: 'num', rep: new Q(p, q), pieges: fautes(new Q(p, q),
        [new Q(q, p), 'Le numérateur et le dénominateur ont été échangés.'],
        [new Q(p, q * k), L`Seul le numérateur a été divisé par $${k}$. Pour garder une fraction égale, on divise aussi le dénominateur.`],
        [new Q(p * k, q), L`Seul le dénominateur a été divisé par $${k}$. Pour garder une fraction égale, on divise aussi le numérateur.`]), forme: 'irreductible', controle: `${p * k}/${q * k}`,
      q: L`Écris $\dfrac{${p * k}}{${q * k}}$ sous forme de fraction irréductible.`,
      e: L`$${p * k} = ${p} \times ${k}$ et $${q * k} = ${q} \times ${k}$ : on divise le numérateur et le dénominateur par $${k}$, d'où $\dfrac{${p}}{${q}}$.`
    };
  },
  'frac.quantite'() {
    const ctx = R.ent(1, 3); let a, b, k, N, q, u;
    if (ctx === 1) { do { b = R.choix([3, 4, 5, 6]); k = R.ent(4, 12); } while (b * k < 20 || b * k > 36); a = plusieurs(b); N = b * k; u = 'élèves'; q = L`Dans une classe de ${N} élèves, les $\dfrac{${a}}{${b}}$ sont demi-pensionnaires. Combien d'élèves sont demi-pensionnaires ?`; }
    else if (ctx === 2) { b = R.choix([3, 4, 5, 8]); a = plusieurs(b); k = R.ent(3, 15); N = b * k; u = '€'; q = L`Calcule les $\dfrac{${a}}{${b}}$ de $${N}$ €.`; }
    else { b = R.choix([3, 4, 5, 6]); a = plusieurs(b); k = R.ent(2, 6); N = b * k; u = 'km'; q = L`Une randonneuse a parcouru les $\dfrac{${a}}{${b}}$ d'un sentier de $${N}$ km. Quelle distance a-t-elle parcourue ?`; }
    const pieges = fautes(a * k,
      [k, L`C'est $\dfrac{1}{${b}}$ de $${N}$ : une seule part. Il en faut ${a}.`],
      [N - a * k, L`C'est ce qui reste quand on a enlevé les $\dfrac{${a}}{${b}}$. On demande les $\dfrac{${a}}{${b}}$ eux-mêmes.`],
      [new Q(N * b, a), L`Les rôles sont échangés : on divise par le dénominateur, $${b}$, et on multiplie par le numérateur, $${a}$.`],
      [new Q(N, a), L`$${N}$ a été divisé par le numérateur. C'est le dénominateur, $${b}$, qui dit en combien de parts on partage.`],
      [N * a, L`$${N}$ est bien multiplié par $${a}$, mais il reste à diviser par $${b}$.`]);
    return { type: 'num', pieges, rep: new Q(a * k), forme: 'libre', unite: u, q, controle: `${a}/${b}*${N}`, e: L`Pour prendre les $\dfrac{${a}}{${b}}$ de $${N}$, on divise par $${b}$, puis on multiplie par $${a}$. Ici $${N} \div ${b} = ${k}$, puis $${k} \times ${a} = ${a * k}$.` };
  },
  'frac.priorite'() {
    const paires = [[2, 3], [3, 4], [1, 2], [2, 5], [3, 5], [4, 3], [5, 6], [1, 3], [3, 2]];
    let p, a, b, c, d, prod; do { p = R.ent(1, 5); [a, b] = R.choix(paires); [c, d] = R.choix(paires); prod = new Q(a * c, b * d); } while (prod.entier || (a === c && b === d));
    const op = R.choix(['+', '-']), rep = op === '+' ? new Q(p).plus(prod) : new Q(p).moins(prod), faux = (op === '+' ? new Q(p).plus(new Q(a, b)) : new Q(p).moins(new Q(a, b))).fois(new Q(c, d));
    return {
      type: 'num', rep, pieges: fautes(rep,
        [faux, "C'est le résultat du calcul mené de gauche à droite. La multiplication est prioritaire."],
        [new Q(op === '+' ? p + a * c : p - a * c, b * d), L`Le produit $\dfrac{${a * c}}{${b * d}}$ est juste, mais $${p}$ a été combiné au seul numérateur. Il faut d'abord écrire $${p}$ avec le dénominateur $${b * d}$.`],
        [op === '+' ? new Q(p).moins(prod) : new Q(p).plus(prod), L`Le produit est juste, mais il fallait ${op === '+' ? "l'ajouter à" : 'le soustraire de'} $${p}$.`],
        [prod, L`C'est seulement le produit. Il reste à ${op === '+' ? "l'ajouter à" : 'le soustraire de'} $${p}$.`]), forme: 'irreductible', controle: `${p}${op}(${a}/${b})*(${c}/${d})`,
      q: L`Calcule $${p} ${op} \dfrac{${a}}{${b}} \times \dfrac{${c}}{${d}}$. Donne le résultat sous forme de fraction irréductible.`,
      e: L`La multiplication passe en premier : $\dfrac{${a}}{${b}} \times \dfrac{${c}}{${d}} = ${Fr(prod)}$, puis $${p} ${op} ${Fr(prod)} = ${Fr(rep)}$.` + (faux.egal(rep) ? '' : L` Commencer par $${p} ${op} \dfrac{${a}}{${b}}$ donnerait $${Fr(faux)}$ : c'est le piège.`)
    };
  },
  'frac.decimale'() {
    const d = R.choix([2, 4, 5, 8, 20, 25, 50]); let a; do { a = R.ent(1, 2 * d); } while (a % d === 0 || pgcdN(a, d) !== 1);
    const rep = new Q(a, d), k = decimales(rep).dec.length, f = 10 ** k / d;
    const pieges = fautes(rep,
      [Q.lire(`${a}.${d}`), L`La barre de fraction n'est pas une virgule : $\dfrac{${a}}{${d}}$ est le quotient de $${a}$ par $${d}$.`],
      [new Q(d, a), L`C'est $${d}$ divisé par $${a}$. Le numérateur, en haut, est le nombre que l'on divise.`],
      [rep.fois(10), 'Les chiffres sont justes, mais la virgule est placée un rang trop à droite.'], [rep.div(10), 'Les chiffres sont justes, mais la virgule est placée un rang trop à gauche.']);
    return { type: 'num', pieges, rep, forme: 'decimal', controle: `${a}/${d}`, q: L`Donne l'écriture décimale de $\dfrac{${a}}{${d}}$.`, e: L`$\dfrac{${a}}{${d}} = \dfrac{${a} \times ${f}}{${d} \times ${f}} = \dfrac{${a * f}}{${10 ** k}} = ${tq(rep, 'dec')}$.` };
  },
  'frac.ordre'() {
    const dens = [2, 3, 4, 5, 6, 8, 10, 12], vals = [];
    while (vals.length < 4) { const d = R.choix(dens), n = R.ent(1, 2 * d - 1), v = new Q(n, d); if (!vals.some(w => w.egal(v))) vals.push(v); }
    const tri = vals.slice().sort((x, y) => x.cmp(y)), approx = v => (Math.round(v.v * 1000) / 1000).toString().replace('.', '{,}');
    const selon = c => (new Set(vals.map(v => v[c])).size === 4 ? vals.slice().sort((x, y) => (x[c] < y[c] ? -1 : 1)) : null), num = selon('n'), den = selon('d');
    return {
      type: 'ordre', pieges: fautes(tri,
        [tri.slice().reverse(), "C'est l'ordre décroissant : on demande d'aller de la plus petite à la plus grande."],
        num && [num, 'Dans cet ordre, ce sont les numérateurs qui sont rangés. Ils ne se comparent que si les dénominateurs sont égaux.'],
        den && [den, 'Dans cet ordre, ce sont les dénominateurs qui sont rangés. Ils indiquent la taille des parts, pas leur nombre.'],
        den && [den.slice().reverse(), 'Un plus grand dénominateur donne de plus petites parts, mais il faut aussi compter combien on en prend.']), q: "Range ces fractions dans l'ordre croissant, de la plus petite à la plus grande.",
      items: R.melange(vals.map(v => ({ tex: Fr(v), val: v }))),
      e: L`En valeurs approchées : ${tri.map(v => L`$${Fr(v)} ${v.entier || decimales(v) ? '=' : '\\approx'} ${decimales(v) ? tq(v, 'dec') : approx(v)}$`).join(' ; ')}. D'où $${tri.map(Fr).join(' < ')}$.`
    };
  },
  'pui.dix'() {
    const forme = R.ent(1, 3); let q, e, rep, pieges;
    if (forme === 1) { const a = R.nz(-6, 9), b = R.nz(-8, 8); rep = a + b; q = L`Écris $10^{${a}} \times 10^{${b}}$ sous la forme d'une puissance de 10.`; e = L`On additionne les exposants : $10^{${a}} \times 10^{${b}} = 10^{${a} + ${Pa(b)}} = 10^{${rep}}$.`; pieges = fautes([rep], [[a * b], 'Les exposants ont été multipliés. Pour un produit de puissances de 10, on les additionne : on compte tous les facteurs 10.'], [[a - b], 'Les exposants ont été soustraits : cela convient à un quotient, pas à un produit.'], [[-rep], "La distance à zéro est juste, mais le signe de l'exposant est à revoir."]); }
    else if (forme === 2) { const a = R.nz(-6, 9), b = R.nz(-6, 8); rep = a - b; q = L`Écris $\dfrac{10^{${a}}}{10^{${b}}}$ sous la forme d'une puissance de 10.`; e = L`On soustrait les exposants : $\dfrac{10^{${a}}}{10^{${b}}} = 10^{${a} - ${Pa(b)}} = 10^{${rep}}$.`; pieges = fautes([rep], [[a + b], L`Les exposants ont été additionnés. Pour un quotient, on les soustrait${b < 0 ? L`, et soustraire $${b}$ revient à ajouter $${-b}$` : ''}.`], [[b - a], "Les exposants ont été soustraits dans le mauvais ordre : on part de celui du numérateur."], [[new Q(a, b)], 'Les exposants ont été divisés. Pour un quotient de puissances de 10, on les soustrait.']); }
    else { const a = R.nz(-4, 5), b = R.ent(2, 4); rep = a * b; q = L`Écris $\left(10^{${a}}\right)^{${b}}$ sous la forme d'une puissance de 10.`; e = L`On multiplie les exposants : $\left(10^{${a}}\right)^{${b}} = 10^{${a} \times ${b}} = 10^{${rep}}$.`; pieges = fautes([rep], [[a + b], L`Les exposants ont été additionnés. Ici, $10^{${a}}$ est répété ${b} fois comme facteur : on multiplie les exposants.`], [[a ** b], L`C'est $${Pa(a)}^{${b}}$. L'exposant $${a}$ n'est pas élevé à une puissance : il est compté ${b} fois.`], [[-rep], "Le signe de l'exposant est à revoir."]); }
    return { type: 'gabarit', pieges, q, gabarit: '<span class="g-base">10</span><sup>[[0]]</sup>', champs: [{ rep: new Q(rep), forme: 'entier', court: true }], repTex: L`10^{${rep}}`, e };
  },
  'pui.sci'() {
    const m = Q.lire(R.choix(['1.2', '3.45', '7', '2.08', '9.1', '4.56', '6.3', '1.05', '8.2', '5.07'])), k = R.choix([-6, -5, -4, -3, -2, 3, 4, 5, 6, 7, 8]), N = m.fois(new Q(10).puiss(k));
    const zeros = k > 0 ? k - (decimales(m).dec.length) : k + 1;
    return {
      type: 'gabarit', sci: true, pieges: fautes([m, k],
        [[m, -k], k > 0 ? L`Un exposant négatif donnerait un nombre plus petit que $1$, or celui de l'énoncé est grand.` : L`Un exposant positif donnerait un grand nombre, or celui de l'énoncé est plus petit que $1$.`],
        [[m, zeros], k > 0 ? L`$${zeros}$ est le nombre de zéros à la fin. L'exposant compte les rangs dont la virgule se déplace, pas les zéros.` : L`Il y a bien ${-zeros} zéro${zeros < -1 ? 's' : ''} après la virgule, mais elle se déplace d'un rang de plus, pour passer derrière le premier chiffre non nul.`],
        ...[k - 1, k + 1].map(x => [[m, x], L`La virgule est bien placée, mais le nombre de rangs est faux : $10^{${x}}$ donnerait $${tq(m.fois(new Q(10).puiss(x)), 'dec')}$.`])), q: L`Donne l'écriture scientifique de $${tq(N, 'dec')}$.`,
      gabarit: '[[0]]<span class="g-op">×</span><span class="g-base">10</span><sup>[[1]]</sup>',
      champs: [{ rep: m, forme: 'libre' }, { rep: new Q(k), forme: 'entier', court: true }], valeur: N, repTex: L`${tq(m)} \times 10^{${k}}`,
      e: L`On place la virgule juste après le premier chiffre non nul : $${tq(m)}$. Elle a été déplacée de ${Math.abs(k)} rangs vers la ${k > 0 ? 'gauche' : 'droite'}, d'où $${tq(N, 'dec')} = ${tq(m)} \times 10^{${k}}$.`
    };
  },
  'pui.sci.produit'() {
    const a = R.choix([2, 3, 4, 5, 6, 8]), b = R.choix([2, 3, 4, 5, 7]), m = R.nz(-5, 7), n = R.nz(-6, 6), p = a * b, mant = p >= 10 ? new Q(p, 10) : new Q(p), ex = m + n + (p >= 10 ? 1 : 0);
    const aj = p >= 10 ? 1 : 0;
    return {
      type: 'gabarit', sci: true, pieges: fautes([mant, ex],
        aj && [[mant, m + n], L`Il manque un facteur 10 : $${p}$ vaut $${tq(mant)} \times 10$, donc l'exposant augmente de $1$.`],
        aj && [[mant, m + n - 1], L`En passant de $${p}$ à $${tq(mant)}$, on divise par 10. Pour compenser, l'exposant augmente de $1$ au lieu de diminuer.`],
        [[mant, m * n + aj], 'Les exposants ont été multipliés. Pour un produit de puissances de 10, on les additionne.'], [[p, m * n], 'Les exposants ont été multipliés. Pour un produit de puissances de 10, on les additionne.'],
        [[a + b, m + n], L`L'exposant est bien $${m} + ${Pa(n)}$, mais $${a}$ et $${b}$ ont été ajoutés : ce sont des facteurs, ils se multiplient.`]), q: L`Calcule $(${a} \times 10^{${m}}) \times (${b} \times 10^{${n}})$. Donne le résultat en écriture scientifique.`,
      gabarit: '[[0]]<span class="g-op">×</span><span class="g-base">10</span><sup>[[1]]</sup>',
      champs: [{ rep: mant, forme: 'libre' }, { rep: new Q(ex), forme: 'entier', court: true }], valeur: mant.fois(new Q(10).puiss(ex)), repTex: L`${tq(mant)} \times 10^{${ex}}`,
      e: L`On regroupe les nombres et les puissances : $(${a} \times ${b}) \times 10^{${m} + ${Pa(n)}} = ${p} \times 10^{${m + n}}$` + (p >= 10 ? L`. Or $${p} = ${tq(mant)} \times 10$, donc on obtient $${tq(mant)} \times 10^{${ex}}$.` : '.')
    };
  },
  'pui.valeur'() {
    const forme = R.ent(1, 4); let q, e, rep, controle, pieges, forme2 = 'entier';
    if (forme === 1) { const a = R.choix([2, 3]), n = R.ent(2, 4); rep = new Q(-a).puiss(n); q = L`Combien vaut $(-${a})^{${n}}$ ?`; e = L`$(-${a})^{${n}} = ${Array(n).fill(`(-${a})`).join(' \\times ')} = ${tq(rep)}$. Il y a ${n} facteurs négatifs, un nombre ${n % 2 ? 'impair' : 'pair'}, donc le résultat est ${n % 2 ? 'négatif' : 'positif'}.`; controle = `(-${a})^${n}`; pieges = fautes(rep, [rep.neg(), L`La distance à zéro est juste, mais pas le signe : il y a ${n} facteurs négatifs.`], [-a * n, L`C'est $${Pa(-a)} \times ${n}$. L'exposant compte les facteurs : on multiplie $${Pa(-a)}$ par lui-même.`], [a * n, L`C'est $${a} \times ${n}$. L'exposant compte les facteurs, il ne multiplie pas.`]); }
    else if (forme === 2) { const a = R.choix([2, 3, 4]), n = R.ent(2, 3); rep = new Q(a).puiss(n).neg(); q = L`Combien vaut $-${a}^{${n}}$ ?`; e = L`Sans parenthèses, l'exposant ne porte que sur $${a}$. Donc $-${a}^{${n}} = -(${Array(n).fill(a).join(' \\times ')}) = ${tq(rep)}$.`; controle = `-(${a}^${n})`; pieges = fautes(rep, [rep.neg(), n % 2 ? L`Il manque le signe : on calcule $${a}^{${n}}$, puis on prend l'opposé.` : L`C'est la valeur de $(-${a})^{${n}}$. Sans parenthèses, l'exposant ne porte pas sur le signe moins.`], [-a * n, L`C'est $-${a} \times ${n}$. L'exposant compte les facteurs, il ne multiplie pas.`], [a * n, L`C'est $${a} \times ${n}$. L'exposant compte les facteurs, il ne multiplie pas, et il reste le signe moins.`]); }
    else if (forme === 3) { const n = R.choix([2026, 2027, 100, 51, 64, 99]); rep = new Q(n % 2 ? -1 : 1); q = L`Combien vaut $(-1)^{${n}}$ ?`; e = L`Un produit de facteurs égaux à $-1$ vaut $1$ si leur nombre est pair, $-1$ s'il est impair. Ici $${n}$ est ${n % 2 ? 'impair' : 'pair'}, donc $(-1)^{${n}} = ${tq(rep)}$.`; controle = `(-1)^${n}`; pieges = fautes(rep, [rep.neg(), L`Le signe est à revoir : le nombre de facteurs négatifs, $${n}$, est-il pair ou impair ?`], [-n, L`C'est $-1 \times ${n}$. Ici, on multiplie $-1$ par lui-même.`], [n, L`$${n}$ est le nombre de facteurs. Chacun vaut $-1$ : leur produit ne peut être que $1$ ou $-1$.`]); }
    else { const a = R.choix([2, 4, 5, 10]), k = a === 10 ? R.ent(1, 3) : R.ent(1, 2); rep = new Q(1, a ** k); forme2 = 'libre'; q = L`Donne la valeur de $${a}^{-${k}}$ sous forme décimale ou fractionnaire.`; e = L`Un exposant négatif signifie « inverse » : $${a}^{-${k}} = \dfrac{1}{${a}^{${k}}} = ${Fr(rep)}${decimales(rep) ? L` = ${tq(rep, 'dec')}` : ''}$.`; controle = `${a}^(-${k})`; pieges = fautes(rep, [-(a ** k), L`C'est l'opposé de $${a}^{${k}}$. Un exposant négatif ne rend pas le nombre négatif : il signifie « inverse ».`], [-a * k, L`C'est $${a} \times (-${k})$. L'exposant ne multiplie pas.`], [a ** k, L`C'est $${a}^{${k}}$. Avec l'exposant négatif, on prend l'inverse.`], [rep.neg(), `L'inverse est juste, mais il est positif : l'inverse d'un nombre a le même signe que lui.`], [new Q(1, a * k), L`C'est l'inverse de $${a} \times ${k}$. Il faut l'inverse de $${a}^{${k}}$.`], a === 10 && [new Q(1, 10 ** (k + 1)), L`Il y a un rang de trop : $10^{-${k}}$, c'est $1$ divisé ${k > 1 ? `${k} fois` : 'une seule fois'} par 10.`]); }
    return { type: 'num', q, rep, forme: forme2, e, controle, pieges };
  },
  'rac.carre'() {
    const forme = R.ent(1, 4); let q, e, rep, controle, pieges;
    if (forme === 1) { const n = R.ent(2, 15); rep = n; q = L`Calcule $\sqrt{${n * n}}$.`; e = L`$${n}^2 = ${n * n}$ et $${n} \geqslant 0$, donc $\sqrt{${n * n}} = ${n}$.`; controle = `√${n * n}`; pieges = fautes(rep, [new Q(n * n, 2), L`C'est la moitié de $${n * n}$. La racine carrée est le nombre positif qui, multiplié par lui-même, donne $${n * n}$.`], [n ** 4, L`C'est le carré de $${n * n}$. On cherche au contraire le nombre dont le carré vaut $${n * n}$.`]); }
    else if (forme === 2) { const a = R.ent(2, 6), b = R.ent(2, 6); rep = a * b; q = L`Calcule $\sqrt{${a * a} \times ${b * b}}$.`; e = L`$\sqrt{${a * a} \times ${b * b}} = \sqrt{${a * a}} \times \sqrt{${b * b}} = ${a} \times ${b} = ${a * b}$.`; controle = `√(${a * a * b * b})`; pieges = fautes(rep, [a * a * b * b, L`C'est le produit sous la racine. Il reste à prendre la racine carrée.`], [a + b, L`Les racines $${a}$ et $${b}$ sont justes, mais on les multiplie : il y a un produit sous la racine.`], [a * b * b, L`La racine n'a été prise que sur le premier facteur.`], [a * a * b, L`La racine n'a été prise que sur le second facteur.`], [new Q(a * a * b * b, 2), "C'est la moitié du produit. Prendre la racine carrée, ce n'est pas diviser par 2."]); }
    else if (forme === 3) { let a; do { a = R.ent(2, 30); } while (Number.isInteger(Math.sqrt(a))); rep = a; q = L`Calcule $\left(\sqrt{${a}}\right)^2$.`; e = L`Par définition, $\sqrt{${a}}$ est le nombre positif dont le carré vaut $${a}$. Donc $\left(\sqrt{${a}}\right)^2 = ${a}$.`; controle = `${a}`; pieges = fautes(rep, [a * a, L`C'est $${a}^2$. La racine et le carré se compensent : on revient à $${a}$.`], [2 * a, L`C'est le double de $${a}$. Élever au carré, c'est multiplier un nombre par lui-même.`], [new Q(a, 2), "Prendre la racine carrée, ce n'est pas diviser par 2."]); }
    else { const [a, b, c] = R.choix(TRIPLETS.slice(0, 5)); rep = c; q = L`Calcule $\sqrt{${a}^2 + ${b}^2}$.`; e = L`On calcule d'abord sous la racine : $${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$, et $\sqrt{${c * c}} = ${c}$. Surtout pas $${a} + ${b} = ${a + b}$ : la racine d'une somme n'est pas la somme des racines.`; controle = `√(${a}^2+${b}^2)`; pieges = fautes(rep, [a + b, L`C'est $${a} + ${b}$ : la racine a été prise sur chaque terme. Or la racine d'une somme n'est pas la somme des racines.`], [c * c, L`C'est la somme sous la racine. Il reste à prendre la racine carrée.`], [new Q(c * c, 2), "C'est la moitié de la somme. Prendre la racine carrée, ce n'est pas diviser par 2."]); }
    return { type: 'num', q, rep: new Q(rep), forme: 'entier', e, controle, pieges };
  },
  'rac.identite'() {
    const a = R.ent(2, 9), b = R.ent(1, 3), c = R.choix([2, 3, 5, 6, 7]), rep = a * a - b * b * c, v = b === 1 ? L`\sqrt{${c}}` : L`${b}\sqrt{${c}}`;
    return {
      type: 'num', rep: new Q(rep), pieges: fautes(rep,
        [a * a + b * b * c, L`Les deux carrés sont justes, mais ils se soustraient : $(u + v)(u - v) = u^2 - v^2$.`],
        [a * a - b * c, L`Dans $(${v})^2$, le facteur $${b}$ est aussi élevé au carré.`],
        [a * a - b * b * c * c, L`Le carré de $\sqrt{${c}}$ est $${c}$, et non $${c}^2$.`],
        [a * a - c, L`Dans $(${v})^2$, le facteur $${b}$ a été oublié.`],
        [2 * a, L`C'est la somme des deux parenthèses. On demande leur produit.`]), forme: 'entier',
      q: L`Calcule $(${a} + ${v})(${a} - ${v})$.`,
      e: L`C'est la forme $(u + v)(u - v) = u^2 - v^2$ avec $u = ${a}$ et $v = ${v}$. Or $(${v})^2 = ${b === 1 ? c : L`${b}^2 \times ${c}`} = ${b * b * c}$, donc le produit vaut $${a * a} - ${b * b * c} = ${rep}$.`
    };
  },
  'ari.premier'() {
    const P = [31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], C = [[49, '7 \\times 7'], [51, '3 \\times 17'], [57, '3 \\times 19'], [77, '7 \\times 11'], [87, '3 \\times 29'], [91, '7 \\times 13'], [93, '3 \\times 31'], [39, '3 \\times 13'], [69, '3 \\times 23'], [119, '7 \\times 17'], [133, '7 \\times 19']];
    const p = R.choix(P), cs = R.melange(C).slice(0, 3);
    const vu = (n, d) => { const k = +d.split(' ')[0]; return L`$${n}$ est divisible par $${k}$. ` + (k === 3 ? L`La somme de ses chiffres, $${String(n).split('').join(' + ')}$, est un multiple de $3$.` : L`En effet, $${n} = ${d}$. Après $2$, $3$ et $5$, pense à essayer $7$.`); };
    return { type: 'qcm', pieges: ['', ...cs.map(([n, d]) => vu(n, d))], q: 'Lequel de ces nombres est premier ?', o: [L`$${p}$`, ...cs.map(([n]) => L`$${n}$`)], e: L`$${p}$ n'a que deux diviseurs : $1$ et lui-même. Les autres se décomposent : ${cs.map(([n, d]) => L`$${n} = ${d}$`).join(', ')}.` };
  },
  'ari.decomp'() {
    let f, N; do { f = Array.from({ length: R.ent(3, 5) }, () => R.choix([2, 2, 3, 3, 5, 7])).sort((x, y) => x - y); N = f.reduce((s, x) => s * x, 1); } while (N < 24 || N > 420);
    const g = {}; f.forEach(x => { g[x] = (g[x] || 0) + 1; }); const tex = Object.entries(g).map(([p, k]) => (k > 1 ? L`${p}^{${k}}` : p)).join(' \\times ');
    return { type: 'decomp', rep: new Q(N), repTex: tex, q: L`Décompose $${N}$ en produit de facteurs premiers.`, e: L`On divise par $2$ tant que c'est possible, puis par $3$, $5$, $7$… On obtient $${N} = ${f.join(' \\times ')}${tex === f.join(' \\times ') ? '' : ` = ${tex}`}$.` };
  },
  'ari.divisible'() {
    const d = R.choix([2, 3, 4, 5, 9, 10]); let N = R.ent(100, 9999); if (R.vrai()) N = d * R.ent(Math.ceil(100 / d), Math.floor(9999 / d));
    const vrai = N % d === 0, s = String(N).split('').reduce((t, c) => t + +c, 0), u = N % 10, deux = N % 100;
    const raison = { 2: `son chiffre des unités, ${u}, ${u % 2 === 0 ? 'est' : "n'est pas"} pair`, 5: `son chiffre des unités, ${u}, ${u === 0 || u === 5 ? 'est' : "n'est pas"} 0 ou 5`, 10: `son chiffre des unités, ${u}, ${u === 0 ? 'est' : "n'est pas"} 0`, 3: `la somme de ses chiffres vaut ${s}, qui ${s % 3 === 0 ? 'est' : "n'est pas"} un multiple de 3`, 9: `la somme de ses chiffres vaut ${s}, qui ${s % 9 === 0 ? 'est' : "n'est pas"} un multiple de 9`, 4: `le nombre formé par ses deux derniers chiffres, ${deux}, ${deux % 4 === 0 ? 'est' : "n'est pas"} un multiple de 4` }[d];
    return { type: 'vf', rep: vrai, q: L`Le nombre $${texQ(new Q(N))}$ est divisible par $${d}$.`, e: L`${vrai ? 'Vrai' : 'Faux'} : ${raison}.` };
  },
  'ari.diviseurs'() {
    const N = R.choix([12, 18, 20, 24, 28, 30, 36, 40, 45, 48, 50, 60, 72, 100]), paires = [];
    for (let a = 1; a * a <= N; a++) if (N % a === 0) paires.push([a, N / a]);
    const divs = [...new Set(paires.flat())].sort((x, y) => x - y);
    const carre = paires.find(([a, b]) => a === b), pieges = fautes(divs.length,
      carre && [divs.length + 1, L`$${carre[0]} \times ${carre[0]}$ ne donne qu'un seul diviseur, à ne pas compter deux fois.`],
      [divs.length - 2, L`Il en manque deux : as-tu compté $1$ et $${N}$ lui-même ?`], [divs.length - 1, L`Il en manque un. Cherche les diviseurs par paires, à partir de $1 \times ${N}$.`],
      [paires.length, "C'est le nombre de façons d'écrire un produit de deux facteurs. Chacune donne en général deux diviseurs."]);
    return { type: 'num', pieges, rep: new Q(divs.length), forme: 'entier', q: L`Combien le nombre $${N}$ a-t-il de diviseurs ?`, e: L`On les cherche par paires : ${paires.map(([a, b]) => L`$${a} \times ${b}$`).join(', ')}. Il y en a $${divs.length}$ en tout : ${divs.join(' ; ')}.` };
  },

  'nom.droite'() {
    const pas = R.vrai(0.75) ? new Q(1) : new Q(1, 10), n = pas.entier ? R.choix([2, 3, 4, 5, 10]) : R.choix([2, 5, 10]), unites = n === 10 ? 2 : 3;
    const debut = pas.entier ? new Q(R.ent(-4, 2)) : new Q(R.ent(-15, 25), 10); let k; do { k = R.ent(1, unites * n - 1); } while (k % n === 0);
    const g = Math.floor(k / n), r = k % n, gauche = debut.plus(pas.fois(g)), droite = gauche.plus(pas), part = pas.div(n), rep = debut.plus(part.fois(k));
    const pieges = fautes(rep,
      [gauche.moins(part.fois(r)), L`À partir de $${tq(gauche)}$, on s'est éloigné vers la gauche. Le point $A$ est à droite de $${tq(gauche)}$ : son abscisse est plus grande.`],
      n !== 10 && [gauche.plus(pas.fois(new Q(r, 10))), L`Chaque graduation a été comptée comme un dixième de l'intervalle. Or l'intervalle est partagé en ${n} parts égales, pas en dix.`],
      n > 2 && [gauche.plus(pas.fois(new Q(r, n - 1))), L`Ce sont les traits entre $${tq(gauche)}$ et $${tq(droite)}$ qui ont été comptés. Il faut compter les intervalles : il y en a ${n}.`],
      [droite.moins(part.fois(r)), L`Les graduations ont été comptées à partir de $${tq(droite)}$, vers la gauche. Compte-les à partir de $${tq(gauche)}$.`],
      [gauche.plus(r), L`Chaque graduation a été comptée comme une unité. Ici, une graduation vaut $${tq(part)}$.`]);
    return {
      type: 'num', pieges, rep, forme: 'libre', controle: `(${txtQ(gauche)})+${r}*(${txtQ(part)})`,
      fig: { nom: 'graduee', reperes: Array.from({ length: unites + 1 }, (_, i) => txtQ(debut.plus(pas.fois(i)), 'dec')), n, k },
      q: 'Quelle est l’abscisse du point $A$ sur cette droite graduée ?',
      e: L`Entre $${tq(gauche)}$ et $${tq(droite)}$, il y a ${n} intervalles égaux : chacun mesure $${tq(part)}$. Le point $A$ est ${r} graduation${r > 1 ? 's' : ''} à droite de $${tq(gauche)}$, donc son abscisse est $${tq(gauche)} + ${r > 1 ? L`${r} \times ` : ''}${tq(part)} = ${tq(rep)}$.`
    };
  },
  'frac.ecritures'() {
    const forme = R.ent(1, 4);
    if (forme === 1) {
      const p = R.choix([5, 8, 12, 15, 24, 25, 30, 35, 40, 45, 60, 64, 75, 80, 90]), rep = new Q(p, 100);
      const pieges = fautes(rep, [new Q(p, 10), L`C'est une fraction égale à $\dfrac{${p}}{10}$. « Pour cent » veut dire « sur 100 ».`], [new Q(100, p), 'La fraction est à l’envers : le dénominateur est 100.'], [p, L`Il manque la division par 100 : $${p}\,\%$ est plus petit que $1$.`]);
      return { type: 'num', pieges, rep, forme: 'irreductible', controle: `${p}/100`, q: L`Écris $${p}\,\%$ sous forme de fraction irréductible.`, e: L`$${p}\,\% = \dfrac{${p}}{100} = ${Fr(rep)}$ : on a divisé le numérateur et le dénominateur par $${pgcdN(p, 100)}$.` };
    }
    if (forme === 2) {
      const d = R.choix([2, 4, 5, 10, 20, 25, 50]), a = premierAvec(d), f = 100 / d;
      const x = new Q(a, d), pieges = fautes(a * f,
        [x, L`C'est la fraction en écriture décimale. Pour lire un pourcentage, on compte en centièmes : il reste à multiplier par 100.`],
        [a, L`C'est le numérateur. Il se lit comme un pourcentage seulement si le dénominateur est 100.`], [d, "C'est le dénominateur. Il faut une fraction égale, de dénominateur 100."],
        [x.fois(10), L`C'est le numérateur d'une fraction de dénominateur 10. Pour un pourcentage, le dénominateur est 100.`], [100 - a * f, "C'est ce qui manque pour arriver à 100 %."]);
      return { type: 'num', pieges, rep: new Q(a * f), forme: 'libre', unite: '%', controle: `${a}/${d}*100`, q: L`Écris $\dfrac{${a}}{${d}}$ sous forme de pourcentage.`, e: L`On cherche une fraction égale, de dénominateur 100 : $\dfrac{${a}}{${d}} = \dfrac{${a} \times ${f}}{${d} \times ${f}} = \dfrac{${a * f}}{100}$, soit $${a * f}\,\%$.` };
    }
    const p = Q.lire(R.choix(['3', '7', '9', '12', '4.5', '30', '80', '0.5', '150', '62', '1.2'])), rep = p.div(100);
    if (forme === 3) return { type: 'num', pieges: fautes(p, [rep, L`C'est le nombre de l'énoncé. Pour le lire en pourcentage, on compte en centièmes : on multiplie par 100.`], [p.div(10), 'On a compté en dixièmes. Un pourcentage se lit en centièmes.'], [p.fois(10), 'On a compté en millièmes. Un pourcentage se lit en centièmes.']), rep: p, forme: 'libre', unite: '%', controle: `${txtQ(rep)}*100`, q: L`Écris $${tq(rep, 'dec')}$ sous forme de pourcentage.`, e: L`$${tq(rep, 'dec')} = \dfrac{${tq(p)}}{100}$, soit $${tq(p)}\,\%$. Pour lire un pourcentage, on compte en centièmes.` };
    return { type: 'num', pieges: fautes(rep, [p.div(10), L`C'est $${tq(p)}$ divisé par 10. « Pour cent » veut dire « sur 100 ».`], [p, 'Il manque la division par 100.'], [p.div(1000), L`C'est $${tq(p)}$ divisé par 1000. « Pour cent » veut dire « sur 100 ».`], [p.fois(100), 'Le nombre a été multiplié par 100. Il faut le diviser.']), rep, forme: 'decimal', controle: `${txtQ(p)}/100`, q: L`Donne l'écriture décimale de $${tq(p)}\,\%$.`, e: L`$${tq(p)}\,\% = ${tq(p)} \div 100 = ${tq(rep, 'dec')}$.` };
  },
  'rac.encadrer'() {
    const n = R.ent(2, 11), N = R.ent(n * n + 1, (n + 1) ** 2 - 1);
    return { type: 'num', pieges: fautes(n, [n + 1, "C'est le plus grand des deux entiers. On demande le plus petit."], [new Q(N, 2), L`C'est la moitié de $${N}$. On cherche plutôt des nombres dont le carré est proche de $${N}$.`], [Math.floor(N / 2), L`C'est à peu près la moitié de $${N}$. On cherche plutôt des nombres dont le carré est proche de $${N}$.`], [n * n, L`C'est le carré qui précède $${N}$. On demande le nombre dont il est le carré.`], [n - 1, L`Avance encore : $${n}^2$ ne dépasse pas $${N}$.`]), rep: new Q(n), forme: 'entier', q: L`Le nombre $\sqrt{${N}}$ est compris entre deux entiers consécutifs. Quel est le plus petit des deux ?`, e: L`On cherche entre quels carrés se trouve $${N}$. On sait que $${n}^2 = ${n * n}$ et $${n + 1}^2 = ${(n + 1) ** 2}$. Comme $${n * n} < ${N} < ${(n + 1) ** 2}$, on a $${n} < \sqrt{${N}} < ${n + 1}$.` };
  },

  /* ============== MONDE 2 : CALCUL LITTÉRAL ET ÉQUATIONS ============== */
  'lit.reduire'() {
    if (R.vrai(0.65)) {
      let a, b, c, d; do { a = R.nz(-9, 9); b = R.nz(-12, 12); c = R.nz(-9, 9); d = R.nz(-12, 12); } while (a + c === 0);
      const res = [b + d, a + c];
      const pieges = fautes(polyTxt(res),
        [polyTxt([0, a + b + c + d]), "Les nombres seuls ont été ajoutés aux termes en $x$. Or $3x + 5$ n'est pas $8x$ : on ne regroupe que des termes de même nature."],
        [polyTxt([b + d, 0, a + c]), L`Les coefficients sont justes, mais $x + x$ vaut $2x$, pas $x^2$ : on compte des $x$, on ne les multiplie pas.`],
        [polyTxt([b - d, a + c]), L`Les termes en $x$ sont justes. Pour les nombres, revois le signe placé devant $${Math.abs(d)}$.`],
        [polyTxt([b + d, a - c]), L`Les nombres sont justes. Pour les termes en $x$, revois le signe placé devant $${mono(Math.abs(c))}$.`],
        [polyTxt([-b - d, a + c]), 'Les termes en $x$ sont justes, mais le nombre a le mauvais signe.']);
      return { type: 'expr', pieges, forme: 'reduite', rep: polyTxt(res), repTex: polyTex(res), q: L`Réduis l'expression $${suiteTermes([[a, 'x'], [b, ''], [c, 'x'], [d, '']])}$.`, e: L`On regroupe les termes en $x$ d'un côté, les nombres de l'autre : $(${a} + ${Pa(c)})x + (${b} + ${Pa(d)}) = ${polyTex(res)}$.` };
    }
    let a, b, c, d; do { a = R.nz(-5, 5); b = R.nz(-7, 7); c = R.nz(-5, 5); d = R.nz(-9, 9); } while (a + c === 0);
    const res = [d, b, a + c];
    const pieges = fautes(polyTxt(res),
      [polyTxt([d, 0, a + b + c]), L`Les termes en $x$ et en $x^2$ ont été ajoutés. Ils ne se regroupent pas : pour $x = 10$, l'un vaut 10 et l'autre 100.`],
      [polyTxt([d, b, 0, 0, a + c]), L`Ajouter des $x^2$ ne change pas l'exposant : 2 carrés et 3 carrés font 5 carrés.`],
      [polyTxt([d, b, a - c]), L`Pour les termes en $x^2$, revois le signe placé devant $${mono(Math.abs(c), 'x^2')}$.`],
      [polyTxt([d, a + b + c]), L`Tout a été compté comme des termes en $x$. Les termes en $x^2$ se regroupent à part.`]);
    return { type: 'expr', pieges, forme: 'reduite', rep: polyTxt(res), repTex: polyTex(res), q: L`Réduis l'expression $${suiteTermes([[a, 'x^2'], [b, 'x'], [c, 'x^2'], [d, '']])}$.`, e: L`Les termes en $x^2$ se regroupent entre eux : $(${a} + ${Pa(c)})x^2 = ${mono(a + c, 'x^2')}$. Les autres termes ne changent pas : $${polyTex(res)}$.` };
  },
  'lit.developper'() {
    const k = R.choix([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), a = R.nz(-5, 5), b = R.nz(-9, 9), res = [k * b, k * a];
    const pieges = fautes(polyTxt(res),
      [polyTxt([b, k * a]), L`Seul le premier terme a été multiplié par $${k}$. Il multiplie aussi $${Pa(b)}$.`],
      [polyTxt([-k * b, k * a]), L`Le premier terme est juste. Pour le second, revois la règle des signes : $${Pa(k)} \times ${Pa(b)}$.`],
      [polyTxt([k * b, -k * a]), L`Le second terme est juste. Pour le premier, revois la règle des signes : $${Pa(k)} \times ${Pa(a)}$.`],
      [polyTxt([k + b, k + a]), L`$${k}$ a été ajouté à chaque terme. Devant une parenthèse, il multiplie.`],
      [polyTxt([0, k * a + k * b]), L`Le développement est juste, mais ensuite on ne peut pas regrouper un terme en $x$ et un nombre seul.`],
      [polyTxt([k * b, a]), L`Seul le second terme a été multiplié par $${k}$. Il multiplie aussi $${mono(a)}$.`]);
    return { type: 'expr', pieges, forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q: L`Développe et réduis $${k}(${lin(a, b)})$.`, e: L`On distribue $${k}$ à chaque terme de la parenthèse : $${Pa(k)} \times ${a < 0 ? `(${mono(a)})` : mono(a)} + ${Pa(k)} \times ${Pa(b)} = ${polyTex(res)}$.` };
  },
  'lit.double'() {
    const c = R.choix([1, 1, 2, 3]), a = R.nz(-7, 7), b = R.nz(-7, 7), res = [a * b, c * b + a, c];
    const pieges = fautes(polyTxt(res),
      [polyTxt([a * b, 0, c]), 'Il manque deux produits : chaque terme de la première parenthèse multiplie chaque terme de la seconde, ce qui en fait quatre.'],
      [polyTxt([-a * b, c * b + a, c]), L`Les termes en $x$ et en $x^2$ sont justes. Pour le nombre seul, revois la règle des signes : $${Pa(a)} \times ${Pa(b)}$.`],
      [polyTxt([a + b, c * b + a, c]), L`Le dernier terme est le produit $${Pa(a)} \times ${Pa(b)}$, pas une somme.`],
      [polyTxt([a * b, -c * b - a, c]), L`Les autres termes sont justes, mais le terme en $x$ a le mauvais signe.`],
      [polyTxt([a * b, c * b - a, c]), L`Pour le terme en $x$, revois le signe du produit $${Pa(a)} \times x$.`],
      [polyTxt([a * b, a - c * b, c]), L`Pour le terme en $x$, revois le signe du produit $${mono(c)} \times ${Pa(b)}$.`],
      c > 1 && [polyTxt([a * b, b + a, c]), L`Dans le produit de $${mono(c)}$ par $${Pa(b)}$, le facteur $${c}$ a été oublié.`],
      [polyTxt([a + b, c + 1]), "C'est la somme des deux parenthèses. On demande leur produit."]);
    return { type: 'expr', pieges, forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q: L`Développe et réduis $(${lin(c, a)})(${lin(1, b)})$.`, e: L`Double distributivité : $${mono(c)} \times x + ${mono(c)} \times ${Pa(b)} + ${Pa(a)} \times x + ${Pa(a)} \times ${Pa(b)} = ${polyTex(res)}$.` };
  },
  'lit.identite'() {
    const forme = R.ent(1, 3); let q, e, res, pieges;
    if (forme === 1) { const a = R.ent(1, 9); res = [-a * a, 0, 1]; q = L`Développe $(x - ${a})(x + ${a})$.`; e = L`C'est l'identité $(u - v)(u + v) = u^2 - v^2$ avec $u = x$ et $v = ${a}$. Donc $(x - ${a})(x + ${a}) = x^2 - ${a}^2 = ${polyTex(res)}$.`; pieges = [[polyTxt([a * a, 0, 1]), L`Le dernier produit est $-${a} \times ${a}$ : il est négatif.`], [polyTxt([a * a, -2 * a, 1]), L`C'est le développement de $(x - ${a})^2$. Ici, les deux parenthèses n'ont pas le même signe : les termes en $x$ s'annulent.`], [polyTxt([a * a, 2 * a, 1]), L`C'est le développement de $(x + ${a})^2$. Ici, les deux parenthèses n'ont pas le même signe : les termes en $x$ s'annulent.`], [polyTxt([-a, 0, 1]), L`$${a}$ doit être élevé au carré : le dernier produit est $-${a} \times ${a}$.`], [polyTxt([-2 * a, 0, 1]), L`$${a}^2$, c'est $${a} \times ${a}$, et non $2 \times ${a}$.`], [polyTxt([-a * a, 2 * a, 1]), L`Les produits $x \times ${a}$ et $-${a} \times x$ sont opposés : il ne reste pas de terme en $x$.`], [polyTxt([-a * a, -2 * a, 1]), L`Les produits $x \times ${a}$ et $-${a} \times x$ sont opposés : il ne reste pas de terme en $x$.`]]; }
    else if (forme === 2) { const a = R.nz(-8, 8); res = [a * a, 2 * a, 1]; q = L`Développe $(${lin(1, a)})^2$.`; e = L`$(${lin(1, a)})^2 = (${lin(1, a)})(${lin(1, a)}) = x^2 + 2 \times ${Pa(a)} \times x + ${Pa(a)}^2 = ${polyTex(res)}$.`; const D = L`$2 \times ${Pa(a)} \times x$`; pieges = [[polyTxt([a * a, 0, 1]), L`Le carré d'une ${a > 0 ? 'somme' : 'différence'} ne se calcule pas terme à terme : il manque le double produit, ${D}.`], [polyTxt([-a * a, 0, 1]), L`Le dernier terme est $${Pa(a)} \times ${Pa(a)}$ : il est positif. Il manque aussi le double produit, ${D}.`], [polyTxt([a * a, a, 1]), L`Le terme en $x$ apparaît deux fois dans le développement : il faut le doubler.`], [polyTxt([a * a, -2 * a, 1]), L`Le double produit est ${D} : revois son signe.`], [polyTxt([-a * a, 2 * a, 1]), L`Le double produit est juste, mais $${Pa(a)} \times ${Pa(a)}$ est positif.`], [polyTxt([a, 2 * a, 1]), L`Le double produit est juste, mais le dernier terme est $${Pa(a)}^2$, pas $${a}$.`], [polyTxt([2 * a, 2]), "C'est le double de la parenthèse. Un carré, c'est un produit de deux facteurs égaux."]]; }
    else { const c = R.choix([2, 3]), a = R.ent(1, 7); res = [-a * a, 0, c * c]; q = L`Développe $(${c}x + ${a})(${c}x - ${a})$.`; e = L`Identité $(u + v)(u - v) = u^2 - v^2$ avec $u = ${c}x$ et $v = ${a}$. Donc $(${c}x)^2 - ${a}^2 = ${polyTex(res)}$.`; pieges = [[polyTxt([-a * a, 0, c]), L`Le carré de $${c}x$ est $${c}x \times ${c}x$ : le facteur $${c}$ est lui aussi élevé au carré.`], [polyTxt([a * a, 0, c * c]), L`Le dernier produit est $${a} \times (-${a})$ : il est négatif.`], [polyTxt([a * a, 2 * a * c, c * c]), L`C'est le développement de $(${c}x + ${a})^2$. Ici, les deux parenthèses n'ont pas le même signe : les termes en $x$ s'annulent.`], [polyTxt([-a, 0, c * c]), L`$${a}$ doit être élevé au carré.`], [polyTxt([-a * a, 0, 2 * c]), L`$${c}^2$, c'est $${c} \times ${c}$, et non $2 \times ${c}$.`], [polyTxt([-a * a, c * c]), L`$${c}x \times ${c}x$ donne un terme en $x^2$.`]]; }
    return { type: 'expr', pieges: fautes(polyTxt(res), ...pieges), forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q, e };
  },
  'lit.factoriser'() {
    const forme = R.ent(1, 3); let q, e, rep, repTex, pieges;
    if (forme === 1) { const a = R.ent(1, 9); rep = `(x-${a})*(x+${a})`; repTex = L`(x - ${a})(x + ${a})`; q = L`Factorise $x^2 - ${a * a}$.`; e = L`$x^2 - ${a * a} = x^2 - ${a}^2$, de la forme $u^2 - v^2 = (u - v)(u + v)$. Donc $x^2 - ${a * a} = ${repTex}$.`; pieges = [[`(x-${a})^2`, L`En développant $(x - ${a})^2$, on trouve $x^2 - ${2 * a}x + ${a * a}$. Pour une différence de deux carrés, les deux parenthèses ont des signes contraires.`], [`(x+${a})^2`, L`En développant $(x + ${a})^2$, on trouve $x^2 + ${2 * a}x + ${a * a}$. Pour une différence de deux carrés, les deux parenthèses ont des signes contraires.`], [`(x-${a * a})*(x+${a * a})`, L`Dans les parenthèses, on écrit le nombre dont le carré vaut $${a * a}$, et non $${a * a}$ lui-même.`], [`x*(x-${a * a})`, L`$x$ n'est pas un facteur commun : $${a * a}$ n'est pas un multiple de $x$.`]]; }
    else if (forme === 2) { let k, m, n; do { k = R.ent(2, 7); m = R.ent(1, 6); n = R.nz(-9, 9); } while (pgcdN(m, n) !== 1 || m === 1); rep = `${k}*(${m}*x${n < 0 ? '' : '+'}${n})`; repTex = L`${k}(${lin(m, n)})`; q = L`Factorise $${lin(k * m, k * n)}$.`; e = L`$${k}$ est un facteur commun : $${lin(k * m, k * n)} = ${k} \times ${mono(m)} ${n < 0 ? '-' : '+'} ${k} \times ${Math.abs(n)} = ${repTex}$.`; pieges = [[polyTxt([k * k * n, k * m]), L`Le premier terme est juste. Dans la parenthèse, on écrit le second terme divisé par $${k}$ : développe pour vérifier.`], [polyTxt([k * n, k * k * m]), L`Le second terme est juste. Dans la parenthèse, on écrit le premier terme divisé par $${k}$ : développe pour vérifier.`], [polyTxt([-k * n, k * m]), 'Les nombres sont justes, mais le signe dans la parenthèse est à revoir.'], [polyTxt([0, k * m + k * n]), L`Les deux termes ont été ajoutés. Or l'un est un nombre de $x$ et l'autre un nombre seul : ils ne se regroupent pas.`]]; }
    else { // x en facteur et, s'il y en a un, le facteur commun des deux coefficients : 4x² - 4x = 4x(x - 1)
      const a = R.nz(-6, 6), b = R.nz(-9, 9), k = pgcdN(a, b), kx = mono(k); rep = `${k === 1 ? '' : `${k}*`}x*(${a / k}*x${b < 0 ? '' : '+'}${b / k})`; repTex = L`${kx}(${lin(a / k, b / k)})`; q = L`Factorise $${polyTex([0, b, a])}$.`;
      e = k === 1 ? L`$x$ est un facteur commun aux deux termes : $${polyTex([0, b, a])} = ${repTex}$.` : L`$x$ est un facteur commun aux deux termes, et $${k}$ aussi. On met donc $${kx}$ en facteur : $${polyTex([0, b, a])} = ${kx} \times ${a / k === 1 ? 'x' : `${a < 0 ? '(' : ''}${mono(a / k)}${a < 0 ? ')' : ''}`} ${b < 0 ? '-' : '+'} ${kx} \times ${Math.abs(b / k)} = ${repTex}$.`; pieges = [[polyTxt([0, a + b]), L`$x$ est bien en facteur, mais $x^2 = x \times x$ : une fois $x$ sorti, il en reste un dans la parenthèse.`], [polyTxt([0, 0, a + b]), L`$x^2$ n'est pas un facteur commun : le second terme ne contient qu'un seul $x$.`], [polyTxt([0, 0, b, a]), L`On a mis $x$ en facteur sans l'enlever de la parenthèse : développe pour vérifier.`], [polyTxt([0, -b, a]), 'Les nombres sont justes, mais le signe dans la parenthèse est à revoir.']]; }
    return { type: 'expr', pieges: fautes(rep, ...pieges), forme: 'factorisee', rep, repTex, q, e };
  },
  'lit.valeur'() {
    const a = R.nz(-3, 3), b = R.nz(-5, 5), c = R.ent(-6, 6), x0 = R.vrai(0.7) ? R.nz(-4, -1) : R.ent(1, 4), rep = a * x0 * x0 + b * x0 + c;
    const x2 = x0 * x0, pieges = fautes(rep,
      x0 < 0 && [-a * x2 + b * x0 + c, L`Le carré de $${x0}$ est $${Pa(x0)} \times ${Pa(x0)}$ : il est positif.`],
      Math.abs(a) > 1 && [a * a * x2 + b * x0 + c, L`C'est tout le produit $${a} \times ${Pa(x0)}$ qui a été élevé au carré. L'exposant ne porte que sur $x$.`],
      a === -1 && [x2 + b * x0 + c, L`Dans $-x^2$, l'exposant ne porte que sur $x$ : on calcule $${Pa(x0)}^2$, puis on prend l'opposé.`],
      [a * x2 - b * x0 + c, L`Le terme en $x^2$ est juste. Pour le terme en $x$, revois le signe de $${Pa(b)} \times ${Pa(x0)}$.`],
      [2 * a * x0 + b * x0 + c, L`$${Pa(x0)}^2$ a été remplacé par le double de $${x0}$. Un carré, c'est un nombre multiplié par lui-même.`],
      Math.abs(b) > 1 && [a * x2 + b + x0 + c, L`$${mono(b)}$ signifie $${b} \times x$ : c'est un produit, pas une somme.`],
      c !== 0 && [a * x2 + b * x0, L`Le dernier terme, $${c}$, a été oublié.`]);
    return { type: 'num', pieges, rep: new Q(rep), forme: 'entier', controle: `(${a})*(${x0})^2+(${b})*(${x0})+(${c})`, q: L`Calcule $${polyTex([c, b, a])}$ pour $x = ${x0}$.`, e: L`On remplace $x$ par $${Pa(x0)}$, ce qui donne $${a} \times ${Pa(x0)}^2 + ${Pa(b)} \times ${Pa(x0)}${c ? L` + ${Pa(c)}` : ''} = ${a * x0 * x0} + ${Pa(b * x0)}${c ? L` + ${Pa(c)}` : ''} = ${rep}$. Rappel : $${Pa(x0)}^2 = ${x0 * x0}$, un carré est positif.` };
  },
  'eq.lineaire'() {
    if (R.vrai(0.55)) {
      const a = R.choix([-9, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), b = R.nz(-12, 12); let x0;
      if (R.vrai(0.7)) x0 = new Q(R.nz(-9, 9)); else { const d = Math.abs(a); x0 = new Q(R.nz(-15, 15), d); if (x0.entier) x0 = new Q(R.nz(-9, 9)); }
      const c = x0.fois(a).plus(b);
      if (!c.entier) return GEN['eq.lineaire']();
      const cm = c.moins(b), quotient = L`\dfrac{${tq(cm)}}{${a}}`, fin = quotient === tq(x0) ? '' : ` = ${tq(x0)}`;
      const pieges = fautes(x0,
        [c.plus(b).div(a), L`$${Pa(b)}$ a été ajouté à droite. Pour le faire disparaître à gauche, il faut le soustraire des deux côtés.`],
        [cm, L`C'est la valeur de $${mono(a)}$. Il reste à diviser par $${a}$ pour obtenir $x$.`],
        [cm.moins(a), L`$${Pa(a)}$ a été soustrait. Comme $${mono(a)}$ est un produit, on divise par $${a}$.`],
        [x0.neg(), "C'est l'opposé de la solution : revois les signes, en particulier dans la division."],
        !cm.nul && [new Q(a).div(cm), 'La division est faite à l’envers : on divise par le coefficient de $x$.'],
        [cm.fois(a), L`Le nombre a été multiplié par $${a}$. Pour isoler $x$, il faut diviser.`]);
      return { type: 'num', pieges, essai: essayer(x => x.fois(a).plus(b), () => c), rep: x0, forme: 'libre', q: L`Résous l'équation $${lin(a, b)} = ${tq(c)}$.`, e: L`$${lin(a, b)} = ${tq(c)}$, donc $${mono(a)} = ${tq(c)} - ${Pa(b)} = ${tq(cm)}$, puis $x = ${quotient}${fin}$.` };
    }
    let a, c; do { a = R.nz(-8, 8); c = R.nz(-8, 8); } while (a === c);
    const b = R.nz(-12, 12), x0 = R.nz(-8, 8), d = (a - c) * x0 + b;
    const pieges = fautes(x0,
      a + c !== 0 && [new Q(d - b, a + c), L`Les termes en $x$ ont été ajoutés. Pour faire disparaître $${mono(c)}$ à droite, on le soustrait des deux côtés.`],
      [new Q(d + b, a - c), L`Les termes en $x$ sont bien regroupés, mais $${Pa(b)}$ a été ajouté à droite : il faut le soustraire des deux côtés.`],
      [-x0, "C'est l'opposé de la solution : revois les signes, en particulier dans la division."],
      Math.abs(a - c) !== 1 && [d - b, L`C'est la valeur de $${mono(a - c)}$. Il reste à diviser par $${a - c}$ pour obtenir $x$.`],
      a + c !== 0 && [new Q(d + b, a + c), 'En changeant de côté, les termes ont gardé leur signe. On soustrait le même nombre des deux côtés.']);
    return { type: 'num', pieges, essai: essayer(x => x.fois(a).plus(b), x => x.fois(c).plus(d)), rep: new Q(x0), forme: 'libre', q: L`Résous l'équation $${lin(a, b)} = ${lin(c, d)}$.`, e: L`On regroupe les termes en $x$ à gauche et les nombres à droite : $(${a} - ${Pa(c)})x = ${d} - ${Pa(b)}$, soit $${mono(a - c)} = ${d - b}$, donc $x = ${x0}$.` };
  },
  'eq.produit'() {
    let a, b; do { a = R.nz(-9, 9); b = R.nz(-9, 9); } while (a === -b || a === b || a === -a);
    const paire = (u, v) => { const [p, q] = [u, v].sort((x, y) => x - y); return L`$${p}$ et $${q}$`; };
    const o = [paire(a, -b), paire(-a, b), paire(a, b), paire(-a, -b)];
    if (new Set(o).size < 4) return GEN['eq.produit']();
    const nonA = L`Pour $x = ${-a}$, le facteur $${lin(1, -a)}$ vaut $${-2 * a}$, pas $0$.`, nonB = L`pour $x = ${b}$, le facteur $${lin(1, b)}$ vaut $${2 * b}$, pas $0$.`;
    const pieges = ['', L`Les deux signes sont à revoir. ${nonA}`, L`$${a}$ convient, mais $${b}$ non : ${nonB}`, L`$${-b}$ convient, mais $${-a}$ non. ${nonA}`];
    return { type: 'qcm', pieges, q: L`Quelles sont les solutions de l'équation $(${lin(1, -a)})(${lin(1, b)}) = 0$ ?`, o, e: L`Un produit est nul si et seulement si l'un de ses facteurs est nul : $${lin(1, -a)} = 0$ ou $${lin(1, b)} = 0$, donc $x = ${a}$ ou $x = ${-b}$.` };
  },
  'pc.valeur'() {
    const t = R.ent(1, 3), x0 = R.nz(-6, 8); let etapes, rep, chaine, pieges;
    if (t === 1) { const a = R.ent(2, 5), b = R.nz(-9, 9), c = R.ent(2, 4), r1 = x0 * a, r2 = r1 + b; rep = r2 * c; etapes = [`Le multiplier par ${a}.`, b > 0 ? `Ajouter ${b} au résultat.` : `Soustraire ${-b} au résultat.`, `Multiplier le résultat par ${c}.`]; chaine = L`$${x0} \times ${a} = ${r1}$, puis $${r1} ${b > 0 ? '+' : '-'} ${Math.abs(b)} = ${r2}$, puis $${Pa(r2)} \times ${c} = ${rep}$`; pieges = [[r2, `C'est le résultat avant la dernière étape. Il reste à multiplier par ${c}.`], [r1 + b * c, L`Seul le nombre $${b}$ a été multiplié par ${c}. La dernière étape porte sur tout le résultat précédent.`], [(x0 + b) * a * c, "Les deux premières étapes ont été échangées : on multiplie avant d'ajouter ou de soustraire."], [(r1 - b) * c, b > 0 ? `À la deuxième étape, ${b} a été soustrait au lieu d'être ajouté.` : `À la deuxième étape, ${-b} a été ajouté au lieu d'être soustrait.`]]; }
    else if (t === 2) { const a = R.nz(-6, 9), b = R.ent(2, 5), r1 = x0 + a, r2 = r1 * b; rep = r2 - x0; etapes = [a > 0 ? `Lui ajouter ${a}.` : `Lui soustraire ${-a}.`, `Multiplier le résultat par ${b}.`, 'Soustraire le nombre choisi au départ.']; chaine = L`$${x0} ${a > 0 ? '+' : '-'} ${Math.abs(a)} = ${r1}$, puis $${Pa(r1)} \times ${b} = ${r2}$, puis $${r2} - ${Pa(x0)} = ${rep}$`; pieges = [[r2, "C'est le résultat avant la dernière étape. Il reste à soustraire le nombre choisi au départ."], [r2 - r1, L`On a soustrait $${r1}$, le résultat de la première étape. C'est le nombre de départ, $${x0}$, qu'il faut soustraire.`], [r2 + x0, L`Le nombre de départ, $${x0}$, a été ajouté au lieu d'être soustrait.`], [a * b, L`La multiplication par ${b} n'a porté que sur $${a}$. Elle porte sur tout le résultat précédent.`], [x0 * b + a - x0, "Les deux premières étapes ont été échangées : on ajoute ou on soustrait avant de multiplier."]]; }
    else { const a = R.nz(-9, 9), r1 = x0 * x0; rep = r1 + a; etapes = ['Calculer son carré.', a > 0 ? `Ajouter ${a} au résultat.` : `Soustraire ${-a} au résultat.`]; chaine = L`$${Pa(x0)}^2 = ${r1}$, puis $${r1} ${a > 0 ? '+' : '-'} ${Math.abs(a)} = ${rep}$`; pieges = [x0 < 0 && [a - r1, L`Le carré de $${x0}$ est $${Pa(x0)} \times ${Pa(x0)}$ : il est positif.`], [2 * x0 + a, L`C'est le double de $${x0}$ qui a été calculé. Son carré est $${Pa(x0)} \times ${Pa(x0)}$.`], [(x0 + a) ** 2, "Les étapes ont été échangées : on calcule le carré d'abord."], [r1, "C'est le carré seul. Il reste une étape."], [r1 - a, a > 0 ? `À la dernière étape, ${a} a été soustrait au lieu d'être ajouté.` : `À la dernière étape, ${-a} a été ajouté au lieu d'être soustrait.`]]; }
    return { type: 'num', pieges: fautes(rep, ...pieges), rep: new Q(rep), forme: 'entier', q: `Voici un programme de calcul :<ol class="programme"><li>Choisir un nombre.</li>${etapes.map(s => `<li>${s}</li>`).join('')}</ol>Quel résultat obtient-on en choisissant $${x0}$ ?`, e: L`On suit les étapes : ${chaine}.` };
  },
  'pc.expression'() {
    const t = R.ent(1, 2); let etapes, res, chaine, pieges;
    if (t === 1) { const a = R.ent(2, 5), b = R.nz(-9, 9), c = R.ent(2, 4); res = [b * c, a * c]; etapes = [`Le multiplier par ${a}.`, b > 0 ? `Ajouter ${b} au résultat.` : `Soustraire ${-b} au résultat.`, `Multiplier le résultat par ${c}.`]; chaine = L`$${c}(${lin(a, b)}) = ${polyTex(res)}$`; pieges = [[polyTxt([b, a * c]), L`Seul le terme en $x$ a été multiplié par ${c}. La dernière étape porte sur tout le résultat précédent : il faut des parenthèses.`], [polyTxt([b * c, a]), L`Seul $${b}$ a été multiplié par ${c}. La dernière étape porte sur tout le résultat précédent : il faut des parenthèses.`], [polyTxt([b, a]), `C'est l'expression avant la dernière étape. Il reste à multiplier par ${c}.`], [polyTxt([a * b * c, a * c]), "Les deux premières étapes ont été échangées : on multiplie avant d'ajouter ou de soustraire."], [polyTxt([0, a * c + b * c]), L`Le développement est juste, mais on ne peut pas regrouper un terme en $x$ et un nombre seul.`]]; }
    else { const a = R.nz(-6, 9), b = R.ent(2, 5); res = [a * b, b - 1]; etapes = [a > 0 ? `Lui ajouter ${a}.` : `Lui soustraire ${-a}.`, `Multiplier le résultat par ${b}.`, 'Soustraire le nombre choisi au départ.']; chaine = L`$${b}(${lin(1, a)}) - x = ${lin(b, a * b)} - x = ${polyTex(res)}$`; pieges = [[polyTxt([a * b, b]), L`Il manque la dernière étape : soustraire le nombre de départ, $x$.`], [polyTxt([a, b - 1]), L`Seul $x$ a été multiplié par ${b}. Il faut multiplier toute la somme $${lin(1, a)}$ : des parenthèses sont nécessaires.`], [polyTxt([a * b + b]), L`$${b}x - x$ n'est pas égal à $${b}$ : si l'on enlève un $x$ à $${b}x$, il reste $${mono(b - 1)}$.`], [polyTxt([a * b, b + 1]), L`Le nombre de départ, $x$, a été ajouté au lieu d'être soustrait.`], [polyTxt([a * b - a, b - 1]), L`On a soustrait $${lin(1, a)}$, le résultat de la première étape. C'est le nombre de départ, $x$, qu'il faut soustraire.`]]; }
    return { type: 'expr', pieges: fautes(polyTxt(res), ...pieges), forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q: `Voici un programme de calcul :<ol class="programme"><li>Choisir un nombre $x$.</li>${etapes.map(s => `<li>${s}</li>`).join('')}</ol>Écris le résultat en fonction de $x$, sous forme développée et réduite.`, e: L`En appliquant les étapes à $x$, on obtient ${chaine}.` };
  },

  'lit.traduire'() {
    const [mot, a] = R.choix([['double', 2], ['triple', 3], ['quadruple', 4]]), b = R.ent(2, 9), t = R.ent(1, 4);
    const somme = L`$${a}(x + ${b})$`, produit = L`$${a}x + ${b}$`, carre = L`$(x + ${b})^2$`, plus = L`$x^2 + ${b}$`;
    const seulB = L`Cette expression multiplie seulement $${b}$ par $${a}$.`, colle = L`$x + ${b}$ n'est pas égal à $${b}x$ : on ne regroupe pas un terme en $x$ et un nombre seul.`, deux = L`« Carré » veut dire « multiplié par lui-même », pas « multiplié par 2 ».`;
    if (t === 1) return { type: 'qcm', pieges: ['', L`Sans parenthèses, seul $x$ est multiplié : c'est « la somme du ${mot} de $x$ et de $${b}$ ».`, `${seulB} Il faut multiplier toute la somme.`, colle], q: L`Quelle expression traduit « le ${mot} de la somme de $x$ et de $${b}$ » ?`, o: [somme, produit, L`$x + ${a * b}$`, L`$${a + b}x$`], e: L`On calcule d'abord la somme, $x + ${b}$, puis on multiplie le tout par $${a}$ : les parenthèses sont indispensables. Sans elles, $${a}x + ${b}$ ne multiplie que $x$.` };
    if (t === 2) return { type: 'qcm', pieges: ['', L`Avec ces parenthèses, $${b}$ est multiplié lui aussi : c'est « le ${mot} de la somme de $x$ et de $${b}$ ».`, L`${seulB} C'est $x$ que l'on multiplie.`, colle], q: L`Quelle expression traduit « la somme du ${mot} de $x$ et de $${b}$ » ?`, o: [produit, somme, L`$x + ${a * b}$`, L`$${a + b}x$`], e: L`Le ${mot} ne porte que sur $x$, ce qui donne $${a}x$. On ajoute ensuite $${b}$, d'où $${a}x + ${b}$.` };
    if (t === 3) return { type: 'qcm', pieges: ['', L`C'est « la somme des carrés de $x$ et de $${b}$ ». Ici, on ajoute d'abord, et on élève au carré ensuite.`, L`Sans parenthèses, seul $x$ est au carré : c'est « la somme du carré de $x$ et de $${b}$ ».`, L`C'est « le double de la somme ». ${deux}`], q: L`Quelle expression traduit « le carré de la somme de $x$ et de $${b}$ » ?`, o: [carre, L`$x^2 + ${b}^2$`, plus, L`$2(x + ${b})$`], e: L`On calcule d'abord la somme, $x + ${b}$, puis on élève le tout au carré. L'expression $x^2 + ${b}^2$ est la somme des carrés : ce n'est pas la même chose.` };
    return { type: 'qcm', pieges: ['', L`Avec ces parenthèses, c'est toute la somme qui est au carré : « le carré de la somme de $x$ et de $${b}$ ».`, L`Seul $x$ est au carré dans la phrase : $${b}$ reste tel quel.`, L`C'est « la somme du double de $x$ et de $${b}$ ». ${deux}`], q: L`Quelle expression traduit « la somme du carré de $x$ et de $${b}$ » ?`, o: [plus, carre, L`$x^2 + ${b}^2$`, L`$2x + ${b}$`], e: L`Le carré ne porte que sur $x$, ce qui donne $x^2$. On ajoute ensuite $${b}$, d'où $x^2 + ${b}$.` };
  },
  'eq.probleme'() {
    const t = R.ent(1, 3);
    if (t === 1) { const x = R.ent(3, 15), a = R.ent(2, 9), P = 4 * x + 2 * a; return { type: 'num', pieges: fautes(x, [x + a, "C'est la longueur du rectangle. On demande sa largeur."], [new Q(P - a, 4), L`Le rectangle a deux longueurs : les $${a}$ cm en plus comptent deux fois dans le périmètre.`], [new Q(P, 4), "C'est le côté d'un carré de même périmètre. Ici, les quatre côtés ne sont pas égaux."], [new Q(P - a, 2), 'On a compté une seule longueur et une seule largeur. Le périmètre fait tout le tour : il y en a deux de chaque.'], [new Q(P + 2 * a, 4), L`Les $${2 * a}$ cm ont été ajoutés au périmètre. Il faut les enlever pour qu'il reste quatre largeurs.`], [2 * x, 'C’est le double de la largeur : deux largeurs ensemble.']), rep: new Q(x), forme: 'libre', unite: 'cm', controle: `(${P}-2*${a})/4`, q: L`La longueur d'un rectangle dépasse sa largeur de $${a}$ cm. Son périmètre est de $${P}$ cm. Quelle est sa largeur ?`, e: L`On note $x$ la largeur ; la longueur est $x + ${a}$. Le périmètre vaut $2x + 2(x + ${a}) = 4x + ${2 * a}$. On résout $4x + ${2 * a} = ${P}$, donc $4x = ${P - 2 * a}$ et $x = ${x}$.` }; }
    if (t === 2) { const x = R.ent(3, 12), p = R.ent(4, 9), F = R.choix([15, 20, 25, 30, 40]), T = F + p * x; return { type: 'num', pieges: fautes(x, [T - F, L`C'est la somme payée pour les séances, en euros. Il reste à la diviser par le prix d'une séance.`], [new Q(T, p), "La carte d'adhésion a été oubliée : elle fait partie de la dépense, mais ne donne pas de séance."], [new Q(T + F, p), "Le prix de la carte a été ajouté à la dépense. Il en fait déjà partie : il faut l'enlever."], [new Q(T, F + p), "La carte se paie une seule fois, pas à chaque séance."]), rep: new Q(x), forme: 'entier', controle: `(${T}-${F})/${p}`, q: L`Dans une salle d'escalade, on paie une carte d'adhésion à $${F}$ €, puis $${p}$ € par séance. Inès a dépensé $${T}$ € en tout. Combien de séances a-t-elle faites ?`, e: L`On note $x$ le nombre de séances : $${p}x + ${F} = ${T}$. Donc $${p}x = ${T - F}$ et $x = \dfrac{${T - F}}{${p}} = ${x}$.` }; }
    const n = R.ent(4, 40), S = 3 * n + 3;
    return { type: 'num', pieges: fautes(n, [n + 1, "C'est le nombre du milieu, le tiers de la somme. On demande le plus petit des trois."], [n + 2, "C'est le plus grand des trois. On demande le plus petit."], [new Q(S - 1, 3), L`L'écart total est de $3$ : le deuxième nombre a $1$ de plus que le premier, et le troisième a $2$ de plus.`], [new Q(S + 3, 3), L`$3$ a été ajouté à la somme. Il faut l'enlever pour qu'il reste trois fois le plus petit nombre.`]), rep: new Q(n), forme: 'entier', controle: `(${S}-3)/3`, q: L`La somme de trois entiers consécutifs est $${S}$. Quel est le plus petit de ces trois nombres ?`, e: L`On note $n$ le plus petit : $n + (n + 1) + (n + 2) = 3n + 3$. On résout $3n + 3 = ${S}$, donc $3n = ${S - 3}$ et $n = ${n}$. Vérification : $${n} + ${n + 1} + ${n + 2} = ${S}$.` };
  },

  /* =========== MONDE 3 : PROPORTIONNALITÉ ET FONCTIONS =========== */
  'prop.quatrieme'() {
    const u = Q.lire(R.choix(['0.8', '1.2', '1.5', '2.5', '0.75', '3.2', '1.25', '2.4'])), objs = R.choix([['cahiers', 'cahier'], ['stylos', 'stylo'], ['croissants', 'croissant'], ['tickets de bus', 'ticket']]);
    let n1, n2; do { n1 = R.ent(3, 8); n2 = R.ent(2, 12); } while (n1 === n2);
    const p1 = u.fois(n1), rep = u.fois(n2);
    const pieges = fautes(rep,
      [p1.plus(n2 - n1), L`Le prix a changé du même nombre que la quantité. Or un ${objs[1]} de ${n2 > n1 ? 'plus' : 'moins'} ne fait pas $1$ € de ${n2 > n1 ? 'plus' : 'moins'} : cherche le prix d'un seul.`],
      [u, `C'est le prix d'un ${objs[1]}. Il reste à le multiplier par ${n2}.`],
      [p1.fois(n1).div(n2), 'La proportion est prise à l’envers : plus on achète d’articles, plus on paie.'],
      [p1.fois(n2), L`$${tq(p1)}$ € est le prix de ${n1} ${objs[0]}, pas d'un seul : il faut d'abord le diviser par ${n1}.`],
      [p1, `C'est le prix de ${n1} ${objs[0]}. On demande celui de ${n2}.`]);
    return { type: 'num', pieges, rep, forme: 'libre', unite: '€', q: L`${n1} ${objs[0]} coûtent $${tq(p1)}$ €. Le prix est proportionnel au nombre d'articles. Combien coûtent ${n2} ${objs[0]} ?`, e: L`Prix d'un ${objs[1]} : $${tq(p1)} \div ${n1} = ${tq(u)}$ €. Donc ${n2} ${objs[0]} coûtent $${n2} \times ${tq(u)} = ${tq(rep)}$ €.` };
  },
  'prop.evolution'() {
    let P, t, delta; do { P = R.choix([12, 15, 20, 24, 30, 40, 45, 50, 60, 80, 120, 150, 200, 250]); t = R.choix([5, 10, 20, 25, 30, 50]); delta = new Q(P * t, 100); } while (!decimales(delta) || decimales(delta).dec.length > 1);
    const hausse = R.vrai(), rep = hausse ? new Q(P).plus(delta) : new Q(P).moins(delta), coef = new Q(hausse ? 100 + t : 100 - t, 100);
    const pieges = fautes(rep,
      [hausse ? P + t : P - t, L`$${t}\,\%$ a été compté comme $${t}$ €. Il faut calculer $${t}\,\%$ du prix de départ.`],
      [delta, `C'est le montant de la ${hausse ? 'hausse' : 'réduction'}. Il reste à ${hausse ? "l'ajouter au" : 'le soustraire du'} prix de départ.`],
      [hausse ? new Q(P).moins(delta) : new Q(P).plus(delta), hausse ? 'Le montant de la hausse est juste, mais il a été enlevé. Une augmentation s’ajoute.' : 'Le montant de la réduction est juste, mais il a été ajouté. Un prix soldé est plus petit que le prix de départ.']);
    return {
      type: 'num', pieges, rep, forme: 'libre', unite: '€', controle: `${P}*${hausse ? 100 + t : 100 - t}/100`,
      q: hausse ? L`Un article coûte $${P}$ €. Son prix augmente de $${t}\,\%$. Quel est son nouveau prix ?` : L`Un article coûte $${P}$ €. Il est soldé à $-${t}\,\%$. Quel est son prix soldé ?`,
      e: L`$${t}\,\%$ de $${P}$ €, c'est $${P} \times \dfrac{${t}}{100} = ${tq(delta)}$ €. ${hausse ? 'Nouveau prix' : 'Prix soldé'} : $${P} ${hausse ? '+' : '-'} ${tq(delta)} = ${tq(rep)}$ €. On peut aussi multiplier directement par $${tq(coef)}$.`
    };
  },
  'prop.coef'() {
    const t = R.choix([2, 5, 10, 15, 20, 25, 30, 40, 50, 75]), hausse = R.vrai(), rep = new Q(hausse ? 100 + t : 100 - t, 100);
    const u = new Q(t, 100), pieges = fautes(rep,
      [u, L`Multiplier par $${tq(u)}$, c'est prendre $${t}\,\%$ de la quantité. Ici, on ${hausse ? 'garde la quantité entière et on ajoute' : 'part de la quantité entière et on enlève'} $${t}\,\%$.`],
      [hausse ? new Q(100 - t, 100) : new Q(100 + t, 100), `C'est le coefficient d'une ${hausse ? 'diminution' : 'augmentation'}. Pour ${hausse ? 'augmenter, on multiplie par un nombre plus grand' : 'diminuer, on multiplie par un nombre plus petit'} que 1.`],
      t < 10 && [new Q(hausse ? 10 + t : 10 - t, 10), L`Ce coefficient correspond à $${10 * t}\,\%$. Écris $${t}\,\%$ en centièmes : $\dfrac{${t}}{100} = ${tq(u)}$.`],
      [hausse ? 100 + t : 100 - t, L`Il manque la division par 100 : $100\,\%$ de la quantité, c'est la multiplier par $1$.`],
      [u.neg(), 'Multiplier par un nombre négatif donnerait un résultat négatif. Diminuer, c’est multiplier par un nombre compris entre 0 et 1.']);
    return { type: 'num', pieges, rep, forme: 'libre', q: L`${hausse ? 'Augmenter' : 'Diminuer'} une quantité de $${t}\,\%$ revient à la multiplier par quel nombre ?`, e: L`$${hausse ? `1 + \\dfrac{${t}}{100}` : `1 - \\dfrac{${t}}{100}`} = ${tq(rep)}$ : on garde $100\,\%$ de la quantité, ${hausse ? 'plus' : 'moins'} $${t}\,\%$.` };
  },
  'prop.pourcentage'() {
    const r = R.choix([[1, 4], [1, 5], [2, 5], [3, 4], [3, 10], [1, 2], [1, 10], [3, 5], [7, 10], [1, 20], [4, 5]]); let b; do { b = R.choix([20, 40, 50, 60, 80, 120, 200, 25, 30]); } while (b % r[1] !== 0);
    const a = (b / r[1]) * r[0], pct = (100 * r[0]) / r[1];
    const pieges = fautes(pct,
      [new Q(r[0], r[1]), 'C’est la proportion en écriture décimale ou fractionnaire. Il reste à la multiplier par 100.'],
      [a, L`C'est le nombre d'adhérents concernés. Il ne se lit comme un pourcentage que si le total est 100.`],
      [100 - pct, 'C’est le pourcentage des autres adhérents, ceux qui ont 15 ans ou plus.'],
      [new Q(100 * b, a), 'La fraction est à l’envers : on divise la partie par le total.'],
      [b - a, 'C’est le nombre des autres adhérents. On demande un pourcentage.'],
      [new Q(a * b, 100), L`C'est $${a}\,\%$ de $${b}$. On cherche plutôt quel pourcentage de ${b} représentent ${a} adhérents.`]);
    return { type: 'num', pieges, rep: new Q(pct), forme: 'libre', unite: '%', q: L`Dans un club, ${a} adhérents sur ${b} ont moins de 15 ans. Quel pourcentage des adhérents cela représente-t-il ?`, e: L`$\dfrac{${a}}{${b}} = ${Fr(new Q(r[0], r[1]))} = \dfrac{${pct}}{100}$, soit $${pct}\,\%$.` };
  },
  'prop.vitesse'() {
    const durees = [['1 h 30 min', new Q(3, 2)], ['45 min', new Q(3, 4)], ['2 h 15 min', new Q(9, 4)], ['20 min', new Q(1, 3)], ['1 h 20 min', new Q(4, 3)], ['2 h 30 min', new Q(5, 2)], ['30 min', new Q(1, 2)]];
    let du, v, d; do { du = R.choix(durees); v = R.choix([40, 48, 60, 72, 80, 90, 100, 120]); d = du[1].fois(v); } while (!d.entier);
    const mn = Number(du[1].fois(60).n), h = Math.floor(mn / 60), m = mn % 60, lu = new Q(100 * h + m, 100), pieges = fautes(v,
      [d, 'C’est la distance parcourue. La vitesse moyenne est la distance parcourue en une heure.'],
      [d.div(lu), L`La durée a été lue $${tq(lu)}$ h. Or ${m} minutes ne font pas ${m} centièmes d'heure : une heure compte 60 minutes.`],
      [d.div(mn), 'C’est la distance parcourue en une minute. On demande une vitesse en kilomètres par heure.'],
      [d.fois(du[1]), 'La distance a été multipliée par la durée. Pour une vitesse, on la divise par la durée.'],
      h > 0 && [d.div(h), `Les ${m} minutes ont été oubliées : la durée est plus longue que ${h} h.`]);
    return { type: 'num', pieges, rep: new Q(v), forme: 'libre', unite: 'km/h', q: L`Un train parcourt $${tq(d)}$ km en ${du[0]}. Quelle est sa vitesse moyenne, en km/h ?`, e: L`${du[0]} $= ${Fr(du[1])}$ h, donc $v = \dfrac{${tq(d)}}{${Fr(du[1])}} = ${tq(d)} \times ${Fr(new Q(1).div(du[1]))} = ${v}$ km/h.` };
  },
  'prop.echelle'() {
    const n = R.choix([10000, 20000, 25000, 50000, 100000]), cm = R.choix([2, 3, 4, 5, 6, 8, 12]), reel = n * cm, km = reel >= 100000, rep = km ? new Q(reel, 100000) : new Q(reel, 100);
    const pieges = fautes(rep,
      [reel, `C'est la distance en centimètres. Il reste à la convertir en ${km ? 'kilomètres' : 'mètres'}.`],
      km && [new Q(reel, 100), 'C’est la distance en mètres. Il reste à la convertir en kilomètres.'],
      km && [new Q(reel, 1000), L`La conversion est à revoir : $1$ km $= 1000$ m et $1$ m $= 100$ cm, donc $1$ km vaut $100\,000$ cm, pas $1000$ cm.`],
      [rep.fois(10), L`Il y a un rang d'écart dans la conversion : $1$ ${km ? 'km' : 'm'} vaut $${km ? '100\\,000' : '100'}$ cm.`], [rep.div(10), L`Il y a un rang d'écart dans la conversion : $1$ ${km ? 'km' : 'm'} vaut $${km ? '100\\,000' : '100'}$ cm.`],
      [rep.div(cm), L`C'est ce que représente $1$ cm sur la carte. Les villages sont à $${cm}$ cm l'un de l'autre.`]);
    return { type: 'num', pieges, rep, forme: 'libre', unite: km ? 'km' : 'm', q: L`Sur une carte à l'échelle $\dfrac{1}{${texQ(new Q(n))}}$, deux villages sont à $${cm}$ cm l'un de l'autre. Quelle est la distance réelle, en ${km ? 'km' : 'm'} ?`, e: L`$1$ cm sur la carte représente $${texQ(new Q(n))}$ cm en réalité, donc $${cm}$ cm représentent $${texQ(new Q(reel))}$ cm, soit $${tq(rep)}$ ${km ? 'km' : 'm'}.` };
  },
  'fon.image'() {
    const aff = R.vrai(0.7), k = R.nz(-5, 5); let c;
    if (aff) c = [R.ent(-9, 9), R.nz(-6, 6)]; else c = [R.ent(-6, 6), 0, R.nz(-3, 3)];
    const rep = c.reduce((s, ci, d) => s + ci * k ** d, 0);
    const m = c[2] || 0, pieges = aff ? fautes(rep,
      Math.abs(c[1]) > 1 && [c[1] + k + c[0], L`$${mono(c[1])}$ signifie $${c[1]} \times x$ : c'est un produit, pas une somme.`],
      [c[0] - c[1] * k, L`Revois le signe du produit $${c[1]} \times ${Pa(k)}$.`],
      c[0] !== 0 && [c[1] * k, L`Le produit est juste. Il reste à ${c[0] < 0 ? 'soustraire' : 'ajouter'} $${Math.abs(c[0])}$.`],
      c[0] !== 0 && [c[1] * (k + c[0]), L`La multiplication par $${c[1]}$ ne porte que sur $x$ : elle passe avant ${c[0] < 0 ? 'la soustraction' : "l'addition"}.`],
      [new Q(k - c[0], c[1]), L`C'est l'antécédent de $${k}$. Pour $f(${k})$, on remplace $x$ par $${k}$ : on cherche l'image.`]) : fautes(rep,
      k < 0 && [-m * k * k + c[0], L`Le carré de $${k}$ est $${Pa(k)} \times ${Pa(k)}$ : il est positif.`],
      m === -1 && [k * k + c[0], L`Dans $-x^2$, l'exposant ne porte que sur $x$ : on calcule $${Pa(k)}^2$, puis on prend l'opposé.`],
      Math.abs(m) > 1 && [m * m * k * k + c[0], L`C'est tout le produit $${m} \times ${Pa(k)}$ qui a été élevé au carré. L'exposant ne porte que sur $x$.`],
      [2 * m * k + c[0], L`$${Pa(k)}^2$ a été remplacé par le double de $${k}$. Un carré, c'est un nombre multiplié par lui-même.`],
      c[0] !== 0 && [m * k * k, L`Il reste à ${c[0] < 0 ? 'soustraire' : 'ajouter'} $${Math.abs(c[0])}$.`]);
    return { type: 'num', pieges, rep: new Q(rep), forme: 'entier', controle: c.map((ci, d) => `(${ci})*(${k})^${d}`).join('+'), q: L`On considère la fonction $f$ définie par $f(x) = ${polyTex(c)}$. Calcule $f(${k})$.`, e: L`On remplace $x$ par $${Pa(k)}$, ce qui donne $f(${k}) = ${aff ? L`${c[1]} \times ${Pa(k)}${c[0] ? L` + ${Pa(c[0])}` : ''}` : L`${c[2]} \times ${Pa(k)}^2${c[0] ? L` + ${Pa(c[0])}` : ''}`} = ${rep}$.` };
  },
  'fon.antecedent'() {
    const a = R.choix([-5, -4, -3, -2, 2, 3, 4, 5]), b = R.nz(-9, 9); let x0 = new Q(R.nz(-8, 8)); if (R.vrai(0.25)) { x0 = new Q(R.nz(-9, 9), Math.abs(a)); }
    const m = x0.fois(a).plus(b); if (!m.entier) return GEN['fon.antecedent']();
    const pieges = fautes(x0,
      [m.fois(a).plus(b), L`C'est l'image de $${tq(m)}$. On cherche au contraire le nombre $x$ dont l'image est $${tq(m)}$ : on résout $f(x) = ${tq(m)}$.`],
      [m.plus(b).div(a), L`$${Pa(b)}$ a été ajouté à $${tq(m)}$. Pour résoudre l'équation, il faut le soustraire des deux côtés.`],
      [m.moins(b), L`C'est la valeur de $${mono(a)}$. Il reste à diviser par $${a}$ pour obtenir $x$.`],
      [x0.neg(), "C'est l'opposé de l'antécédent : revois les signes, en particulier dans la division."]);
    return { type: 'num', pieges, essai: v => L`Vérifie : l'image de $${tq(v)}$ est $f(${tq(v)}) = ${tq(v.fois(a).plus(b))}$, et non $${tq(m)}$.`, rep: x0, forme: 'libre', q: L`La fonction $f$ est définie par $f(x) = ${lin(a, b)}$. Quel est l'antécédent de $${tq(m)}$ par $f$ ?`, e: L`On résout $${lin(a, b)} = ${tq(m)}$. Cela donne $${mono(a)} = ${tq(m.moins(b))}$, donc $x = ${tq(x0)}$.` };
  },
  'fon.lineaire'() {
    const a = Q.lire(R.choix(['2', '3', '1.5', '2.5', '4', '0.5', '5', '1.2'])); let p, r; do { p = R.ent(2, 6); r = R.ent(2, 10); } while (p === r || !a.fois(p).entier && !decimales(a.fois(p)));
    const qv = a.fois(p), rep = a.fois(r);
    const pieges = fautes(rep,
      [qv.plus(r - p), L`L'image a varié du même nombre que $x$. Pour une fonction linéaire, c'est la multiplication qui se conserve : quand $x$ double, son image double.`],
      [a, L`C'est le coefficient de la fonction. Il reste à le multiplier par $${r}$.`],
      [qv.fois(r), L`$${tq(qv)}$ est l'image de $${p}$, pas celle de $1$ : il faut d'abord le diviser par $${p}$.`],
      [new Q(p * r).div(qv), L`Le coefficient a été pris à l'envers : c'est $\dfrac{f(${p})}{${p}}$.`],
      [new Q(p).div(qv).fois(r), L`Le coefficient a été pris à l'envers : c'est $\dfrac{f(${p})}{${p}}$.`]);
    return { type: 'num', pieges, rep, forme: 'libre', q: L`La fonction $f$ est linéaire et $f(${p}) = ${tq(qv)}$. Combien vaut $f(${r})$ ?`, e: L`Une fonction linéaire s'écrit $f(x) = ax$. Ici $a = \dfrac{${tq(qv)}}{${p}} = ${tq(a)}$, donc $f(${r}) = ${tq(a)} \times ${r} = ${tq(rep)}$.` };
  },

  'prop.part'() {
    const [t, astuce, d, m] = R.choix([[1, "on divise par $100$", 100, 1], [5, "on prend la moitié de $10\\,\\%$, donc on divise par $20$", 20, 1], [10, "on divise par $10$", 10, 1], [20, "on divise par $5$", 5, 1], [25, "on prend le quart", 4, 1], [50, "on prend la moitié", 2, 1], [75, "on prend le quart, puis on multiplie par $3$", 4, 3]]);
    const N = t === 1 ? R.choix([200, 350, 480, 700, 1200, 4500]) : t === 25 || t === 75 ? 4 * R.ent(3, 30) : 10 * R.ent(2, 48), rep = new Q(N * m, d);
    const pieges = fautes(rep,
      t !== 10 && t !== 1 && [new Q(N, t), L`$${N}$ a été divisé par $${t}$. Cela ne marche que pour $10\,\%$ ; $${t}\,\%$, c'est $\dfrac{${t}}{100}$, soit $${Fr(new Q(t, 100))}$.`],
      [new Q(N).moins(rep), L`C'est ce qui reste quand on enlève $${t}\,\%$. On demande la valeur de ces $${t}\,\%$.`],
      [N - t, L`$${t}\,\%$ n'est pas $${t}$ : c'est une part de $${N}$.`],
      t === 75 && [new Q(N, 4), L`C'est le quart, donc $25\,\%$. Il en faut trois fois plus.`],
      t === 20 && [new Q(N, 10), L`C'est $10\,\%$. Il en faut deux fois plus.`], t === 5 && [new Q(N, 10), L`C'est $10\,\%$. Il en faut deux fois moins.`],
      [new Q(N).plus(rep), L`Les $${t}\,\%$ ont été ajoutés à $${N}$. On demande seulement leur valeur.`],
      [rep.fois(10), 'Il y a un rang de trop : le résultat est dix fois trop grand.'], [rep.div(10), 'Il manque un rang : le résultat est dix fois trop petit.']);
    return { type: 'num', pieges, rep, forme: 'libre', controle: `${N}*${t}/100`, q: L`Combien font $${t}\,\%$ de $${N}$ ?`, e: L`Pour prendre $${t}\,\%$, ${astuce}. On obtient $${N} \div ${d}${m > 1 ? L` \times ${m}` : ''} = ${tq(rep)}$.` };
  },
  'prop.initial'() {
    const t = R.choix([10, 20, 25, 30, 40, 50]), P0 = R.choix([20, 40, 60, 80, 100, 120, 160, 200]), P = P0 * (100 - t) / 100, faux = new Q(P * (100 + t), 100), objet = R.choix(['un casque', 'un sac à dos', 'un blouson', 'un jeu de société']);
    return {
      type: 'num', rep: new Q(P0), pieges: fautes(P0,
        [faux, L`C'est le prix réduit augmenté de $${t}\,\%$. Or la réduction a été calculée sur le prix de départ, qui est plus grand.`],
        [new Q(P * (100 - t), 100), L`Une seconde réduction de $${t}\,\%$ a été appliquée. Le prix de départ était plus élevé que $${P}$ €.`],
        [P + t, L`$${t}\,\%$ a été compté comme $${t}$ €. C'est une part du prix de départ.`],
        [new Q(P * 100, t), L`Le prix réduit a été divisé par $${tq(new Q(t, 100))}$. Or $${P}$ € représente ce qui reste, soit $${100 - t}\,\%$ du prix de départ.`]), forme: 'libre', unite: '€', controle: `${P}/(1-${t}/100)`,
      q: L`Après une réduction de $${t}\,\%$, ${objet} coûte $${P}$ €. Quel était son prix avant la réduction ?`,
      e: L`Le prix réduit représente $${100 - t}\,\%$ du prix de départ : on a multiplié par $${tq(new Q(100 - t, 100))}$. Prix de départ : $${P} \div ${tq(new Q(100 - t, 100))} = ${P0}$ €. Ajouter $${t}\,\%$ à $${P}$ € donnerait $${tq(faux)}$ € : c'est le piège, car ces $${t}\,\%$ ne se rapportent pas au même prix.`
    };
  },
  'prop.successives'() {
    const evo = () => { const t = R.choix([10, 20, 50]), h = R.vrai(); return { t, h, c: new Q(h ? 100 + t : 100 - t, 100) }; }, a = evo(), b = evo(), rep = a.c.fois(b.c), dit = x => L`${x.h ? 'augmente' : 'baisse'} de $${x.t}\,\%$`;
    const ta = new Q(a.h ? a.t : -a.t, 100), tb = new Q(b.h ? b.t : -b.t, 100), pieges = fautes(rep,
      [new Q(1).plus(ta).plus(tb), 'Les deux pourcentages ont été ajoutés ou retranchés. Or le second se calcule sur un prix déjà modifié.'],
      [ta.fois(tb).abs(), 'Ce sont les taux qui ont été multipliés. Il faut multiplier les coefficients, qui tiennent compte du prix entier.'],
      [a.c.plus(b.c), 'Les deux coefficients sont justes, mais on les multiplie : le second s’applique au résultat du premier.'],
      [a.c, 'C’est le coefficient de la première évolution seulement.'], [b.c, 'C’est le coefficient de la seconde évolution seulement.'],
      [rep.fois(100), 'C’est le prix final si l’on part de 100. On demande le nombre par lequel le prix est multiplié.']);
    return { type: 'num', pieges, rep, forme: 'libre', controle: `(${txtQ(a.c)})*(${txtQ(b.c)})`, q: L`Un prix ${dit(a)}, puis ${dit(b)}. Par quel nombre a-t-il été multiplié en tout ?`, e: L`Chaque évolution multiplie le prix : d'abord par $${tq(a.c)}$, puis par $${tq(b.c)}$. En tout, $${tq(a.c)} \times ${tq(b.c)} = ${tq(rep)}$. Les pourcentages ne s'ajoutent pas, car le second s'applique au prix déjà modifié.` };
  },
  'prop.reconnaitre'() {
    const u = Q.lire(R.choix(['1.5', '2', '2.5', '3', '4', '4.5'])), produit = R.choix(['cerises', 'pommes', 'tomates', 'poires']); let a, b; do { a = R.ent(2, 4); b = R.ent(5, 9); } while (b % a === 0);
    const vrai = R.vrai(), p1 = u.fois(a), p2 = vrai ? u.fois(b) : u.fois(b).moins(R.choix([1, 2])), u2 = p2.div(b);
    return { type: 'vf', rep: vrai, q: L`Au marché, ${a} kg de ${produit} coûtent $${tq(p1)}$ € et ${b} kg coûtent $${tq(p2)}$ €. Ces prix sont proportionnels aux masses.`, e: L`${vrai ? 'Vrai' : 'Faux'} : quand on achète ${a} kg, un kilogramme revient à $${tq(u)}$ €. À ce prix, on paierait les ${b} kg $${b} \times ${tq(u)} = ${tq(u.fois(b))}$ €${vrai ? ', ce qui est bien le prix annoncé' : L`, et non $${tq(p2)}$ €`}.` };
  },
  'fon.expression'() {
    const a = R.choix([-5, -4, -3, -2, 2, 3, 4, 5]), b = R.nz(-9, 9), p = R.choix([1, 2, 3, 4, 5, -1, -2]), m = a * p + b, res = [b, a];
    const pieges = fautes(polyTxt(res),
      [polyTxt([a, b]), L`Les deux nombres sont justes, mais leurs rôles sont échangés : $f(0) = ${b}$ donne le terme sans $x$.`],
      [polyTxt([0, a]), L`Le coefficient est juste, mais cette fonction donne $f(0) = 0$. L'énoncé dit que $f(0) = ${b}$.`],
      [polyTxt([b, m]), p === 1 ? L`Le coefficient n'est pas $f(1)$ : c'est ce que l'on ajoute à $f(0)$ pour obtenir $f(1)$.` : L`$${m}$ est l'image de $${p}$, pas le coefficient de $x$.`],
      [polyTxt([b, m - b]), L`$${m - b}$ est la variation de $f(x)$ quand $x$ passe de $0$ à $${p}$. Pour trouver le coefficient, on la divise par $${p}$.`],
      [polyTxt([b, -a]), 'La distance à zéro du coefficient est juste, mais pas son signe.'],
      [polyTxt([b, new Q(m + b, p)]), L`Pour trouver le coefficient, on soustrait $f(0)$ à $f(${p})$. Ici, $${Pa(b)}$ a été ajouté.`]);
    return { type: 'expr', pieges, forme: 'reduite', rep: polyTxt(res), repTex: polyTex(res), q: L`La fonction $f$ est affine, avec $f(0) = ${b}$ et $f(${p}) = ${m}$. Exprime $f(x)$ en fonction de $x$.`, e: L`Une fonction affine s'écrit $f(x) = ax + b$. Comme $f(0) = b$, on a $b = ${b}$. Ensuite, $f(${p}) = ${m}$ donne $${mono(p, 'a')} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${m}$, donc $a = ${a}$. Ainsi $f(x) = ${polyTex(res)}$.` };
  },

  /* ----- Lecture graphique : pieges dit quelle erreur se cache derrière chaque réponse fausse attendue ----- */
  'lec.coordonnees'() {
    const sx = R.choix([1, 1, 2]), sy = R.choix(sx === 1 ? [1, 2, 5, 10, 0.5] : [1, 2, 5]), nom = R.choix(['E', 'F', 'M', 'P']); let cx, cy;
    do { cx = R.ent(-4, 4); cy = R.ent(-3, 3); } while (Math.abs(cx) === Math.abs(cy) || Math.abs(cx * sx) === Math.abs(cy * sy) || (!cx || !cy) && R.vrai(.6)); // ni (a ; a) ni (a ; −a) : l'échange des coordonnées doit se voir
    const ech = (c, s) => new Q(c * s * 2, 2), x = ech(cx, sx), y = ech(cy, sy), axe = (n, s) => ({ min: -n * s, max: n * s, pas: s, ecrit: s === 1 ? 1 : 2 });
    const un = [sx === 1 ? '' : L`sur l'axe horizontal, un carreau vaut $${tq(ech(1, sx))}$`, sy === 1 ? '' : L`sur l'axe vertical, un carreau vaut $${tq(ech(1, sy))}$`].filter(Boolean).join(' ; ');
    const pieges = [[[y, x], L`Tu as échangé les deux coordonnées : l'abscisse, lue sur l'axe horizontal, s'écrit en premier.`]];
    if (un) pieges.push([[cx, cy], `Tu as compté les carreaux sans regarder leur valeur : ${un}.`]);
    for (const [a, b] of [[-1, 1], [1, -1], [-1, -1]]) pieges.push([[x.fois(a), y.fois(b)], 'Regarde les signes : de quel côté de chaque axe le point se trouve-t-il ?']);
    return {
      type: 'gabarit', fig: { nom: 'repere', x: axe(5, sx), y: axe(4, sy), points: { [nom]: [Number(cx * sx), Number(cy * sy)] } },
      q: L`Lis les coordonnées du point $${nom}$ dans ce repère.`,
      gabarit: '<span class="g-par">(</span>[[0]]<span class="g-par">;</span>[[1]]<span class="g-par">)</span>',
      champs: [{ rep: x, forme: 'libre', court: true, nom: 'Abscisse' }, { rep: y, forme: 'libre', court: true, nom: 'Ordonnée' }], repTex: Pt(x, y),
      pieges: pieges.filter(([[u, v]]) => !(x.egal(Q.de(u)) && y.egal(Q.de(v)))),
      e: L`On commence par l'axe horizontal : l'abscisse de $${nom}$ est $${tq(x)}$. On continue avec l'axe vertical : son ordonnée est $${tq(y)}$. ${un ? `Attention à l'échelle : ${un}. ` : ''}${!cx || !cy ? `Le point est sur l'axe des ${cx ? 'abscisses' : 'ordonnées'}, donc son ${cx ? 'ordonnée' : 'abscisse'} est nulle.` : L`On note $${nom}${Pt(x, y)}$.`}`
    };
  },
  'lec.placer'() {
    let x, y; do { x = R.nz(-4, 4); y = R.nz(-4, 4); } while (Math.abs(x) === Math.abs(y));
    const noms = R.melange(R.choix([['E', 'F', 'G', 'H'], ['M', 'N', 'P', 'Q'], ['R', 'S', 'T', 'U']])), pts = [[x, y], [y, x], ...R.melange([[-x, y], [x, -y], [-x, -y]]).slice(0, 2)];
    const dit = i => L`Le point $${noms[i]}$ a pour coordonnées $${Pt(...pts[i])}$`;
    return {
      type: 'qcm', trier: true, fig: { nom: 'repere', ...CADRE, points: Object.fromEntries(noms.map((n, i) => [n, pts[i]]).sort()) },
      q: L`Quel point a pour coordonnées $${Pt(x, y)}$ ?`, o: noms.map(n => `$${n}$`),
      pieges: ['', L`${dit(1)} : tu as échangé l'abscisse et l'ordonnée.`, L`${dit(2)} : regarde bien les signes.`, L`${dit(3)} : regarde bien les signes.`],
      e: L`Le premier nombre est l'abscisse : depuis l'origine, on se déplace de ${carreaux(x, x > 0 ? 'vers la droite' : 'vers la gauche')}. Le second est l'ordonnée : on se déplace alors de ${carreaux(y, y > 0 ? 'vers le haut' : 'vers le bas')}. On arrive au point $${noms[0]}$.`
    };
  },
  'lec.image'() {
    const c = courbe(), [a, b] = R.choix(c.p.slice(1, -1).filter(([x, y]) => x !== y)), ant = passages(c.p, a) ? atteint(c.p, a) || [] : [];
    const q = R.choix([L`Quelle est l'image de $${a}$ par $f$ ?`, L`Lis sur le graphique la valeur de $f(${a})$.`, L`Quelle est l'ordonnée du point de la courbe qui a pour abscisse $${a}$ ?`]);
    const pieges = ant.filter(x => x !== b).map(x => [x, L`Tu es parti de l'axe vertical : tu as trouvé un antécédent de $${a}$, pas son image.`]);
    if (b && !ant.includes(-b)) pieges.push([-b, `Regarde le signe : le point est ${b > 0 ? 'au-dessus' : 'au-dessous'} de l'axe des abscisses.`]);
    return {
      type: 'num', rep: new Q(b), forme: 'entier', fig: c.fig, pieges, q: L`Voici la courbe d'une fonction $f$. ${q}`,
      e: L`On part de $${a}$ sur l'axe des abscisses, on rejoint la courbe verticalement, puis on lit l'ordonnée du point sur l'axe vertical. On obtient $f(${a}) = ${b}$.${passages(c.p, a) ? L` En partant de $${a}$ sur l'axe des ordonnées, on trouverait ses antécédents, pas son image.` : ''}`
    };
  },
  'lec.antecedent'() {
    const cas = R.choix(['nombre', 'deux', 'deux', 'un']), lus = L`On part de l'axe des ordonnées et on suit l'horizontale`;
    for (;;) {
      const c = courbe(), k = R.ent(-4, 4), n = passages(c.p, k), xs = atteint(c.p, k), im = hauteur(c.p, k), debut = L`Voici toute la courbe d'une fonction $f$, pour $x$ compris entre $${c.a}$ et $${c.b}$.`;
      if (cas === 'nombre') {
        if (n > 3 || R.vrai(n === 1 ? .6 : n === 2 ? .3 : 0)) continue;
        const o = [n, ...[0, 1, 2, 3].filter(i => i !== n)], ou = n && xs ? (n > 1 ? L`, d'abscisses $${xs.slice(0, -1).join('$, $')}$ et $${xs[n - 1]}$` : L`, d'abscisse $${xs[0]}$`) : '';
        return {
          type: 'qcm', trier: true, fig: c.fig, q: L`${debut} Combien d'antécédents le nombre $${k}$ a-t-il par $f$ ?`, o: o.map(i => `$${i}$`),
          pieges: o.map(i => (i === n ? '' : i === 1 && n !== 1 ? "Un nombre n'a qu'une image, mais il peut avoir zéro, un ou plusieurs antécédents." : i < n ? "Il en manque : suis l'horizontale d'un bout à l'autre de la courbe." : L`Compte seulement les points de la courbe placés exactement à la hauteur $${k}$.`)),
          e: n ? L`${lus} de hauteur $${k}$. Elle rencontre la courbe en ${['', 'un seul point', 'deux points', 'trois points'][n]}${ou}. Ainsi, $${k}$ a ${['', 'un antécédent', 'deux antécédents', 'trois antécédents'][n]}.` : L`${lus} de hauteur $${k}$. Elle ne rencontre pas la courbe, donc $${k}$ n'a aucun antécédent.`
        };
      }
      if (!xs || xs.length !== (cas === 'un' ? 1 : 2) || xs.includes(im) || im === null) continue;
      const [u, v] = xs, image = L`Tu as lu l'image de $${k}$, en partant de l'axe horizontal.`;
      if (cas === 'un') return {
        type: 'num', rep: new Q(u), forme: 'entier', fig: c.fig, pieges: [[im, image]], q: L`${debut} Le nombre $${k}$ a un seul antécédent par $f$. Lequel ?`,
        e: L`${lus} de hauteur $${k}$ jusqu'à la courbe, puis on lit l'abscisse du point sur l'axe horizontal. On obtient $${u}$, car $f(${u}) = ${k}$.`
      };
      return {
        type: 'qcm', fig: c.fig, q: L`${debut} Quels sont les antécédents de $${k}$ par $f$ ?`, o: [L`$${u}$ et $${v}$`, L`$${u}$ seulement`, L`$${v}$ seulement`, L`$${im}$ seulement`],
        pieges: ['', L`$${u}$ convient, mais l'horizontale coupe la courbe une autre fois.`, L`$${v}$ convient, mais l'horizontale coupe la courbe une autre fois.`, image],
        e: L`${lus} de hauteur $${k}$. Elle coupe la courbe en deux points, dont on lit les abscisses sur l'axe horizontal. Les antécédents de $${k}$ sont $${u}$ et $${v}$, car $f(${u}) = f(${v}) = ${k}$.`
      };
    }
  },
  'lec.traduire'() {
    let a, b; do { a = R.nz(-7, 7); b = R.nz(-9, 9); } while (Math.abs(a) === Math.abs(b));
    const dire = (x, y) => [L`$f(${x}) = ${y}$`, L`$${y}$ est l'image de $${x}$ par $f$`, L`$${x}$ est un antécédent de $${y}$ par $f$`, L`$${x}$ est une solution de l'équation $f(x) = ${y}$`];
    if (R.vrai()) {
      const [i, j] = R.melange([0, 1, 2, 3]), k = R.ent(0, 1), autre = k ? L`$f(0) = ${b}$` : L`$f(${a}) = 0$`;
      return {
        type: 'qcm', q: L`La courbe d'une fonction $f$ passe par le point $M${Pt(a, b)}$. Que peut-on affirmer ?`, o: [dire(a, b)[i], dire(b, a)[j], autre, L`$f(x) = ${lin(a, b)}$`],
        pieges: ['', "Tu as échangé les rôles : l'abscisse est le nombre de départ, l'ordonnée est son image.", k ? L`Cela voudrait dire que la courbe passe par le point $${Pt(0, b)}$, sur l'axe des ordonnées.` : L`Cela voudrait dire que la courbe passe par le point $${Pt(a, 0)}$, sur l'axe des abscisses.`, "Les coordonnées d'un seul point ne donnent pas la formule de la fonction : d'autres courbes passent par ce point."],
        e: L`Un point de la courbe a pour coordonnées un nombre et son image, dans cet ordre. Dire que $M${Pt(a, b)}$ est sur la courbe, c'est dire que $f(${a}) = ${b}$, que $${b}$ est l'image de $${a}$, ou encore que $${a}$ est un antécédent de $${b}$.`
      };
    }
    return {
      type: 'qcm', q: L`On sait que ${dire(a, b)[R.ent(0, 2)]}. Quel point est sûrement sur la courbe de $f$ ?`, o: [Pt(a, b), Pt(b, a), Pt(a, 0), Pt(0, b)].map(s => `$${s}$`),
      pieges: ['', "Tu as échangé les coordonnées : le nombre de départ est l'abscisse, son image est l'ordonnée.", L`Ce point est celui de l'axe horizontal d'où l'on part. Le point de la courbe est à la hauteur $${b}$.`, L`Ce point est celui de l'axe vertical où l'on lit l'image. Le point de la courbe a pour abscisse $${a}$.`],
      e: L`Le nombre de départ se lit sur l'axe horizontal et son image sur l'axe vertical. Comme $f(${a}) = ${b}$, le point de coordonnées $${Pt(a, b)}$ est sur la courbe.`
    };
  },
  'lec.appartenir'() {
    for (;;) {
      const carre = R.vrai(.4), a = carre ? 1 : R.choix([-3, -2, 2, 3, 4]), b = R.nz(-5, 5), f = x => (carre ? x * x : a * x) + b, expr = carre ? polyTex([b, 0, 1]) : lin(a, b);
      const x = carre ? R.ent(-4, -2) : R.nz(-3, 4), y = f(x), u = carre ? -R.ent(2, 4) : R.nz(-4, 4), v = carre ? -u * u + b : a * u, w = carre ? R.ent(2, 4) : R.nz(-4, 4), z = carre ? 2 * w + b : a * w - b;
      const pts = [[x, y], [y, x], [u, v], [w, z]], calc = t => (carre ? L`${Pa(t)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : L`${a} \times ${Pa(t)} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`);
      if (Math.abs(y) > 12 || pts.slice(1).some(([s, t]) => f(s) === t || Math.abs(t) > 14) || new Set(pts.map(p => p.join())).size < 4) continue;
      return {
        type: 'qcm', q: L`La fonction $f$ est définie par $f(x) = ${expr}$. Lequel de ces points est sur sa courbe ?`, o: pts.map(p => `$${Pt(...p)}$`),
        pieges: ['', L`Tu as échangé les coordonnées : c'est l'image qui se place en ordonnée. Ici, $f(${y}) = ${f(y)}$, et non $${x}$.`,
          carre ? L`Un carré est positif : $${Pa(u)}^2 = ${u * u}$, donc $f(${u}) = ${f(u)}$, et non $${v}$.` : L`Tu as oublié le second terme, $${b}$. En fait, $f(${u}) = ${f(u)}$, et non $${v}$.`,
          carre ? L`$${w}^2$ vaut $${w * w}$ et non $${2 * w}$, donc $f(${w}) = ${f(w)}$.` : L`Regarde le signe du second terme : $f(${w}) = ${f(w)}$, et non $${z}$.`],
        e: L`Un point est sur la courbe si son ordonnée est l'image de son abscisse. On calcule $f(${x}) = ${calc(x)} = ${y}$, donc le point $${Pt(x, y)}$ est sur la courbe.`
      };
    }
  },
  'lec.droite'() {
    for (;;) {
      const a = Q.lire(R.choix(['-3', '-2', '-1', '1', '2', '3', '0.5', '-0.5'])), b = R.nz(-3, 3), pas = a.entier ? 1 : 2, d = Number(a.fois(2).n) / 2, monte = Number(a.fois(pas).n);
      if (Math.abs(d) === Math.abs(b) || Math.abs(b + monte) > 4) continue;
      const inverse = a.entier ? [new Q(b), d] : [new Q(2).fois(a.negatif ? -1 : 1), b], o = [[a, b], inverse, [a.fois(-1), b], [a, -b]].map(([s, t]) => lin(s, t));
      return {
        type: 'qcm', fig: { nom: 'repere', ...CADRE, courbes: [droite(d, b)] }, q: L`Cette droite représente une fonction $f$. Quelle est l'expression de $f(x)$ ?`, o: o.map(s => `$f(x) = ${s}$`),
        pieges: ['', a.entier ? L`Tu as échangé les deux nombres : celui qui multiplie $x$ indique la pente, l'autre se lit sur l'axe des ordonnées.` : L`Tu as inversé la pente : quand $x$ augmente de $2$, $f(x)$ ${monte > 0 ? 'augmente' : 'diminue'} seulement de $1$.`,
          L`Cette droite-là ${a.negatif ? 'monterait' : 'descendrait'} de gauche à droite.`, L`Cette droite-là couperait l'axe des ordonnées en $${-b}$.`],
        e: L`La droite coupe l'axe des ordonnées en $${b}$, donc $f(0) = ${b}$ et l'expression est de la forme $ax ${b < 0 ? '-' : '+'} ${Math.abs(b)}$. Quand $x$ augmente de $${pas}$, $f(x)$ ${monte > 0 ? 'augmente' : 'diminue'} de $${Math.abs(monte)}$${a.entier ? '' : L`, soit de $\dfrac{1}{2}$ quand $x$ augmente de $1$`}, donc $a = ${Fr(a)}$. Ainsi $f(x) = ${o[0]}$.`
      };
    }
  },
  'lec.croisement'() {
    for (;;) {
      const m = R.choix([-1, 1]), c = R.choix([-1, 1]), t = R.ent(-2, 2), r = R.ent(-4, 2), s = r + R.choix([2, 3]), f = x => m * x + t, g = x => c * (x - r) * (x - s) + f(x);
      const p = []; for (let x = r - 2; x <= s + 2; x += .5) if (Math.abs(g(x)) <= 4 && Math.abs(x) <= 5) p.push([x, g(x)]);
      const suite = p.length > 5 && p.every((n, i) => !i || n[0] - p[i - 1][0] === .5) && p[0][0] < r && p[p.length - 1][0] > s, y = [f(r), f(s)];
      if (!suite || y.includes(r) || y.includes(s) || Math.max(...y.map(Math.abs)) > 4) continue;
      const et = (u, v) => (u < v ? L`$${u}$ et $${v}$` : L`$${v}$ et $${u}$`);
      return {
        type: 'qcm', fig: { nom: 'repere', ...CADRE, courbes: [{ ...droite(m, t), t: 'f' }, { p, t: 'g', acc: true }] },
        q: L`Voici les courbes $\mathcal{C}_f$ et $\mathcal{C}_g$ de deux fonctions $f$ et $g$. Quelles sont les solutions de l'équation $f(x) = g(x)$ ?`, o: [et(r, s), et(...y), et(r, y[0]), L`$${s}$ seulement`],
        pieges: ['', "Tu as lu les ordonnées des points communs. Or on cherche $x$, qui se lit sur l'axe horizontal.", L`Ce sont les deux coordonnées d'un seul point commun. Chaque point commun donne une seule solution, son abscisse.`, L`$${s}$ convient, mais les courbes se coupent aussi ailleurs.`],
        e: L`Résoudre $f(x) = g(x)$, c'est chercher les nombres qui ont la même image par $f$ et par $g$. Les courbes se coupent en deux points, et leurs abscisses sont les solutions : $x = ${r}$ et $x = ${s}$.`
      };
    }
  },
  'lec.tarifs'() {
    const c = R.choix([2, 3, 4]), n0 = 2 * c, u = R.choix([2, 4, 6, 8, 10]), [objet, prix] = R.choix([['un kayak', 'le prix de la location d’un kayak'], ['un vélo électrique', 'le prix de la location d’un vélo électrique'], ['un terrain de tennis', 'le prix de la location d’un terrain de tennis']]);
    const T1 = x => x * u, T2 = x => (c + x / 2) * u, fig = {
      nom: 'repere', x: { min: 0, max: 10, pas: 1, ecrit: 1, titre: 'Durée (h)' }, y: { min: 0, max: 9 * u, pas: u, ecrit: 2, titre: 'Prix (€)' },
      courbes: [{ p: [[0, 0], [9, T1(9)]], droit: true, t: 'Tarif 1' }, { p: [[0, T2(0)], [10, T2(10)]], droit: true, t: 'Tarif 2', acc: true }]
    };
    const debut = `Le graphique donne ${prix} selon la durée, avec deux tarifs.`, pairs = [2, 4, 6, 8].filter(x => x !== n0), k = R.choix(pairs), un = L`sur l'axe vertical, un carreau vaut $${u}$ €`;
    const cas = R.ent(1, 5);
    if (cas === 1) return {
      type: 'num', rep: new Q(n0), forme: 'libre', unite: 'h', fig, pieges: [[T1(n0), 'C’est le prix payé à ce moment-là, lu sur l’axe vertical. On demande la durée.']],
      q: `${debut} Au-delà de quelle durée le tarif 2 devient-il le moins cher ?`,
      e: L`Les deux droites se coupent au point d'abscisse $${n0}$ : pour $${n0}$ h, les deux tarifs coûtent $${T1(n0)}$ €. Au-delà, la droite du tarif 2 est en dessous de l'autre, donc ce tarif est le moins cher.`
    };
    if (cas === 2) {
      const [a, b, i] = T1(k) < T2(k) ? [T1(k), T2(k), 1] : [T2(k), T1(k), 2];
      return {
        type: 'num', rep: new Q(a), forme: 'libre', unite: '€', fig, pieges: [[b, L`C'est le prix du tarif ${3 - i}. Pour $${k}$ h, l'autre droite est plus basse, donc moins chère.`]],
        q: L`${debut} Combien paie-t-on pour $${k}$ h en choisissant le tarif le moins cher ?`,
        e: L`À la verticale de $${k}$ h, la droite la plus basse est celle du tarif ${i}. Son point a pour ordonnée $${a}$, donc on paie $${a}$ €. Avec l'autre tarif, on paierait $${b}$ €.`
      };
    }
    if (cas === 3) return {
      type: 'num', rep: new Q(c * u), forme: 'libre', unite: '€', fig, pieges: [[c, `Tu as compté les carreaux : ${un}.`], [T1(n0), 'C’est le prix au croisement des deux droites. Un montant payé dès le départ se lit pour une durée nulle.']],
      q: `${debut} Avec le tarif 2, on paie une somme fixe avant même de commencer. Combien vaut-elle ?`,
      e: L`La somme fixe est le prix pour une durée de $0$ h. La droite du tarif 2 coupe l'axe vertical à la hauteur $${c * u}$, donc la somme fixe est de $${c * u}$ €. La droite du tarif 1 part de l'origine : ce tarif est proportionnel à la durée.`
    };
    if (cas === 4) {
      const e = Math.abs(T1(k) - T2(k)), cher = T1(k) > T2(k) ? 1 : 2;
      return {
        type: 'num', rep: new Q(e), forme: 'libre', unite: '€', fig, pieges: [[T1(k), 'C’est le prix du tarif 1. On demande l’écart entre les deux prix.'], [T2(k), 'C’est le prix du tarif 2. On demande l’écart entre les deux prix.'], [e / u, `Tu as compté les carreaux : ${un}.`]].filter(([v]) => v !== e),
        q: L`${debut} Pour $${k}$ h, quel est l'écart de prix entre les deux tarifs ?`,
        e: L`Pour $${k}$ h, on lit $${T1(k)}$ € avec le tarif 1 et $${T2(k)}$ € avec le tarif 2. L'écart, visible à la verticale de $${k}$, est de $${Math.max(T1(k), T2(k))} - ${Math.min(T1(k), T2(k))} = ${e}$ €. Le tarif ${cher} est ici le plus cher.`
      };
    }
    const h = R.choix([4, 6, 8]), P = T2(h), autre = P / u;
    return {
      type: 'num', rep: new Q(h), forme: 'libre', unite: 'h', fig, pieges: autre === h ? [] : [[autre, 'C’est la durée obtenue avec le tarif 1.']],
      q: L`${debut} Avec le tarif 2, combien d'heures peut-on louer ${objet} pour $${P}$ € ?`,
      e: L`On part de $${P}$ sur l'axe des prix, on suit l'horizontale jusqu'à la droite du tarif 2, puis on descend lire la durée. On obtient $${h}$ h.`
    };
  },
  'lec.trajet'() {
    for (;;) {
      const [qui, il] = R.choix([['Léa', 'elle'], ['Sami', 'il'], ['Inès', 'elle'], ['Tom', 'il']]), [moyen, u] = R.choix([['à vélo', 4], ['à pied', 1], ['en voiture', 20]]), s = [R.ent(1, 3), R.ent(1, 3), R.ent(1, 3)], n = [R.ent(1, 3), R.ent(1, 3), R.ent(1, 3)];
      const h1 = s[0] * n[0], h2 = h1 + s[1] * n[2], n4 = h2 / s[2], tri = s.slice().sort((x, y) => y - x);
      if (h2 > 8 || h2 < 4 || n4 % 1 || n[0] + n[1] + n[2] + n4 > 11 || tri[0] === tri[1]) continue;
      const t0 = R.ent(8, 14), c = [0, n[0], n[0] + n[1], n[0] + n[1] + n[2], n[0] + n[1] + n[2] + n4], t = c.map(i => t0 + i / 2), km = [0, h1, h1, h2, 0].map(h => h * u);
      const fig = { nom: 'repere', x: { min: t0, max: t0 + (c[4] % 2 ? c[4] + 1 : c[4]) / 2, pas: .5, ecrit: 2, titre: 'Heure' }, y: { min: 0, max: (h2 + 1) * u, pas: u, ecrit: 2, titre: 'Distance à la maison (km)' }, courbes: [{ p: t.map((x, i) => [x, km[i]]), droit: true }] };
      const debut = `${qui} fait une sortie ${moyen}. La courbe donne la distance qui sépare ${qui} de sa maison.`, entre = i => `entre ${heure(t[i])} et ${heure(t[i + 1])}`, cas = R.ent(1, 5);
      if (cas === 1) return {
        type: 'num', rep: new Q(30 * n[1]), forme: 'libre', unite: 'min', fig, pieges: [[n[1], 'Tu as compté les carreaux : sur l’axe horizontal, chacun vaut 30 minutes.'], ...(km[1] === 30 * n[1] ? [] : [[km[1], 'C’est la distance à la maison pendant la pause. La durée se lit sur l’axe horizontal.']])],
        q: `${debut} Combien de minutes dure sa pause ?`,
        e: L`Pendant une pause, la distance à la maison ne change pas : c'est le palier horizontal, ${entre(1)}. Un carreau vaut 30 minutes, donc la pause dure ${n[1] > 1 ? L`$${n[1]} \times 30 = ${30 * n[1]}$` : '$30$'} min.`
      };
      if (cas === 2) return {
        type: 'num', rep: new Q(2 * km[3]), forme: 'libre', unite: 'km', fig, pieges: [[km[3], 'C’est la distance au point le plus éloigné. Il faut encore compter le retour.'], [0, 'À la fin, la distance à la maison est nulle, mais il y a bien eu un trajet, aller et retour.']],
        q: `${debut} Quelle distance totale ${qui} parcourt-${il} pendant cette sortie ?`,
        e: L`${qui} s'éloigne jusqu'à $${km[3]}$ km de sa maison, puis y revient. La distance totale est donc $${km[3]} + ${km[3]} = ${2 * km[3]}$ km. La courbe redescend parce que ${qui} se rapproche de sa maison.`
      };
      if (cas === 3) {
        const i = R.choix([2, 3]), d = Math.abs(km[i + 1] - km[i]), du = new Q((c[i + 1] - c[i]), 2), v = new Q(d).div(du), faux = i === 2 ? [[new Q(km[3]).div(du), 'Tu as pris la distance à la maison. Il faut la distance parcourue pendant cette seule partie du trajet.'], [new Q(km[3]).div(new Q(c[3], 2)), 'Tu as compté tout le temps écoulé depuis le départ, pause comprise.']] : [];
        return {
          type: 'num', rep: v, forme: 'libre', unite: 'km/h', fig, pieges: faux.concat([[d, 'C’est la distance parcourue pendant cette partie. Il reste à la diviser par la durée, en heures.']]).filter(([x]) => !v.egal(x)),
          q: L`${debut} Quelle est sa vitesse moyenne ${entre(i)}, en km/h ?`,
          e: L`${entre(i).replace('e', 'E')}, la distance à la maison passe de $${km[i]}$ km à $${km[i + 1]}$ km : ${qui} parcourt $${d}$ km en $${tq(du)}$ h. La vitesse moyenne est $${d} \div ${tq(du)} = ${tq(v)}$ km/h.${i === 3 ? ' La courbe descend, car la distance à la maison diminue, mais une vitesse reste positive.' : ''}`
        };
      }
      if (cas === 4) {
        const j = R.choix(Array.from({ length: c[4] - 1 }, (_, k) => k + 1).filter(k => k !== c[1] && k !== c[2])), i = [0, 1, 2, 3].find(k => c[k] <= j && j <= c[k + 1]), h = [0, h1, h1, h2, 0][i] + [s[0], 0, s[1], -s[2]][i] * (j - c[i]);
        return {
          type: 'num', rep: new Q(h * u), forme: 'libre', unite: 'km', fig, pieges: u === 1 ? [] : [[h, `Tu as compté les carreaux : sur l’axe vertical, chacun vaut ${u} km.`]],
          q: `${debut} À quelle distance de sa maison ${qui} se trouve-t-${il} à ${heure(t0 + j / 2)} ?`,
          e: L`On part de ${heure(t0 + j / 2)} sur l'axe horizontal, on monte jusqu'à la courbe, puis on lit la distance sur l'axe vertical, où un carreau vaut ${u} km. On obtient $${h * u}$ km.`
        };
      }
      const i = [0, 2, 3].find(k => s[[0, 0, 1, 2][k]] === tri[0]), autres = [0, 2, 3].filter(k => k !== i), vit = k => 2 * u * s[[0, 0, 1, 2][k]];
      return {
        type: 'qcm', fig, q: `${debut} À quel moment ${qui} se déplace-t-${il} le plus vite ?`, o: [i, ...autres, 1].map(k => entre(k).replace('e', 'E')),
        pieges: ['', ...autres.map(k => (k === 2 ? 'Ce segment monte plus haut que le premier, mais la hauteur indique la distance, pas la vitesse. La vitesse se voit à la pente.' : i === 3 ? 'Regarde aussi le retour : un segment qui descend peut être le plus pentu.' : 'Compare les pentes : en une demi-heure, quel segment parcourt le plus de kilomètres ?')), 'Le segment est horizontal : la distance ne change pas, c’est la pause.'],
        e: L`Plus un segment est pentu, plus la distance change vite. En une demi-heure, le segment ${entre(i)} fait gagner ou perdre $${vit(i) / 2}$ km, contre $${vit(autres[0]) / 2}$ km et $${vit(autres[1]) / 2}$ km pour les deux autres.${i === 3 ? ' Il descend parce que le chemin ramène à la maison.' : ''}`
      };
    }
  },
  'lec.grandeur'() {
    const S = R.choix([
      { debut: 'La courbe donne la température relevée pendant une journée de printemps.', la: 'la température', x: { min: 0, max: 24, pas: 2, ecrit: 2, titre: 'Heure' }, y: { min: 0, max: 18, pas: 2, ecrit: 2, titre: 'Température (°C)' }, u: '°C', heures: true,
        h: R.choix([[3, 2, 1, 2, 3, 6, 7, 8, 7, 5, 4, 3, 2], [3, 2, 1, 2, 5, 6, 7, 8, 6, 5, 4, 3, 2], [3, 2, 1, 2, 3, 4, 7, 8, 7, 6, 5, 4, 3]]) },
      { debut: 'La courbe donne la hauteur de l’eau dans un port, de minuit à midi.', la: 'la hauteur de l’eau', x: { min: 0, max: 12, pas: 1, ecrit: 2, titre: 'Heure' }, y: { min: 0, max: 4.5, pas: .5, ecrit: 2, titre: 'Hauteur d’eau (m)' }, u: 'm', heures: true,
        h: R.choix([[3, 2, 1, 2, 3, 4, 6, 7, 8, 7, 5, 4, 3], [4, 3, 2, 1, 2, 3, 5, 6, 7, 8, 7, 5, 4], [3, 2, 1, 2, 3, 5, 6, 7, 8, 7, 5, 4, 3]]) },
      { debut: 'La courbe donne l’altitude d’une montgolfière pendant un vol d’une heure.', la: 'l’altitude', x: { min: 0, max: 60, pas: 5, ecrit: 2, titre: 'Temps (min)' }, y: { min: 0, max: 900, pas: 100, ecrit: 2, titre: 'Altitude (m)' }, u: 'm',
        h: R.choix([[0, 1, 2, 5, 6, 7, 8, 6, 5, 4, 3, 1, 0], [0, 1, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0], [0, 1, 2, 3, 4, 7, 8, 7, 5, 4, 3, 1, 0]]) }
    ]);
    const { x: X, y: Y, h, u } = S, p = h.map((v, i) => [i * X.pas, v * Y.pas]), top = h.indexOf(Math.max(...h)), M = p[top][1], tM = p[top][0], fig = { nom: 'repere', x: X, y: Y, courbes: [{ p }] };
    const quand = v => (S.heures ? heure(v) : `${v} min`), uT = S.heures ? 'h' : 'min', d = h.slice(1).map((v, i) => v - h[i]), cas = R.ent(1, 5);
    if (cas === 1) return {
      type: 'num', rep: new Q(tM), forme: 'libre', unite: uT, fig, pieges: [[M, 'C’est la plus grande valeur, lue sur l’axe vertical. On demande à quel moment elle est atteinte.']],
      q: `${S.debut} ${S.heures ? 'À quelle heure' : 'Au bout de combien de minutes'} ${S.la} est-elle la plus élevée ?`,
      e: L`On repère le point le plus haut de la courbe, puis on lit son abscisse sur l'axe horizontal, soit $${tM}$ ${uT}. Son ordonnée, $${tq(M)}$ ${u}, est la plus grande valeur atteinte.`
    };
    if (cas === 2) return {
      type: 'num', rep: Q.de(M), forme: 'libre', unite: u, fig, pieges: [[tM, 'C’est le moment où cette valeur est atteinte, lu sur l’axe horizontal. On demande la valeur elle-même.'], [h[top], `Tu as compté les carreaux : sur l’axe vertical, chacun vaut ${txtQ(Y.pas, 'dec').replace('.', ',')} ${u}.`]].filter(([v]) => v !== M),
      q: `${S.debut} Quelle est la plus grande valeur atteinte par ${S.la} ?`,
      e: L`On repère le point le plus haut de la courbe, puis on lit son ordonnée sur l'axe vertical, soit $${tq(M)}$ ${u}. Son abscisse indique à quel moment : ${S.heures ? 'à' : 'au bout de'} ${quand(tM)}.`
    };
    if (cas === 3) {
      const ks = Array.from({ length: 6 }, (_, i) => i + 2).filter(k => { const a = atteint(p, k * Y.pas); return a && a.length === 2 && h[0] < k && a[1] - a[0] > X.pas; }), k = R.choix(ks) * Y.pas, [a, b] = atteint(p, k), rep = b - a;
      return {
        type: 'num', rep: new Q(rep), forme: 'libre', unite: uT, fig, pieges: [[b, 'C’est le moment où la période se termine. Il faut encore enlever celui où elle commence.'], [a, 'C’est le moment où la période commence. On demande combien de temps elle dure.'], [rep / X.pas, `Tu as compté les carreaux : sur l’axe horizontal, chacun vaut ${X.pas} ${uT}.`]].filter(([v]) => v !== rep),
        q: L`${S.debut} Pendant combien ${S.heures ? "d'heures" : 'de minutes'} ${S.la} dépasse-t-elle $${tq(k)}$ ${u} ?`,
        e: L`On suit l'horizontale de hauteur $${tq(k)}$. Elle coupe la courbe aux abscisses $${a}$ et $${b}$, et la courbe est au-dessus entre les deux. La durée est $${b} - ${a} = ${rep}$ ${uT}.`
      };
    }
    const vite = d.indexOf(Math.max(...d)), chute = d.indexOf(Math.min(...d)), entre = i => `Entre ${quand(p[i][0])} et ${quand(p[i + 1][0])}`, sommet = top - 1;
    if (cas === 4) {
      const lent = R.choix(d.map((v, i) => i).filter(i => d[i] > 0 && i !== vite && i !== sommet));
      return {
        type: 'qcm', fig, q: `${S.debut} À quel moment ${S.la} augmente-t-elle le plus vite ?`, o: [vite, sommet, chute, lent].map(entre),
        pieges: ['', `À ce moment, ${S.la} approche de son maximum, mais elle augmente plus lentement. « Le plus haut » ne veut pas dire « le plus vite ».`, 'La courbe descend : la valeur diminue vite, elle n’augmente pas.', 'La courbe monte, mais moins vite qu’ailleurs : cherche l’endroit où elle est le plus pentue.'],
        e: L`On cherche l'endroit où la courbe monte avec la plus forte pente. ${entre(vite)}, ${S.la} passe de $${tq(p[vite][1])}$ à $${tq(p[vite + 1][1])}$ ${u} : aucun autre intervalle de même durée ne connaît une telle hausse. La vitesse de variation se voit à la pente, pas à la hauteur.`
      };
    }
    const lo = h.indexOf(Math.min(...h.slice(0, top))), i = R.ent(lo, top - 2), j = R.ent(i + 2, top), ec = p[j][1] - p[i][1];
    return {
      type: 'num', rep: Q.de(ec), forme: 'libre', unite: u, fig, pieges: [[p[j][1], 'C’est la valeur à la fin. Il faut encore enlever la valeur du début.'], [h[j] - h[i], `Tu as compté les carreaux : sur l’axe vertical, chacun vaut ${txtQ(Y.pas, 'dec').replace('.', ',')} ${u}.`]].filter(([v]) => v !== ec),
      q: `${S.debut} De combien ${S.la} augmente-t-elle entre ${quand(p[i][0])} et ${quand(p[j][0])} ?`,
      e: L`On lit la valeur au début, $${tq(p[i][1])}$ ${u}, puis à la fin, $${tq(p[j][1])}$ ${u}. L'augmentation est $${tq(p[j][1])} - ${tq(p[i][1])} = ${tq(ec)}$ ${u}.`
    };
  },
  'lec.recit'() {
    const [texte, y, bon, e, faux] = R.choix(RECITS), noms = [bon, ...Object.keys(faux)], ordre = R.melange([0, 1, 2, 3]), num = i => ordre.indexOf(i) + 1;
    return {
      type: 'qcm', trier: true, fig: { nom: 'vignettes', y, v: ordre.map(i => noms[i]) }, q: `${texte} Quel graphique peut représenter la ${y} en fonction du temps ?`,
      o: noms.map((_, i) => `Graphique ${num(i)}`), pieges: ['', ...Object.values(faux)], e: `${e} C’est le graphique ${num(0)}.`
    };
  },
  'lec.barres'() {
    const S = R.choix([
      { debut: 'On a demandé aux élèves de 3e combien de livres ils ont lus pendant l’été.', x: 'Nombre de livres lus', y: 'Nombre d’élèves', qui: 'élèves', quoi: ['livre', 'livres'], combien: t => `Combien d’élèves ont lu ${t} ?`, total: 'Combien d’élèves ont répondu ?', tout: 'Combien de livres ces élèves ont-ils lus en tout ?' },
      { debut: 'Une équipe a noté le nombre de buts marqués à chaque match.', x: 'Nombre de buts marqués', y: 'Nombre de matchs', qui: 'matchs', quoi: ['but', 'buts'], combien: t => `Dans combien de matchs a-t-elle marqué ${t} ?`, total: 'Combien de matchs a-t-elle joués ?', tout: 'Combien de buts a-t-elle marqués en tout ?' },
      { debut: 'Un club a noté le nombre d’entraînements suivis par chaque adhérent cette semaine.', x: 'Nombre d’entraînements suivis', y: 'Nombre d’adhérents', qui: 'adhérents', quoi: ['entraînement', 'entraînements'], combien: t => `Combien d’adhérents ont suivi ${t} ?`, total: 'Combien d’adhérents ce club compte-t-il ?', tout: 'Si l’on additionne les entraînements suivis par chacun, combien en trouve-t-on ?' }
    ]), pas = S.qui === 'matchs' ? 2 : R.choix([2, 5]), h = Array.from({ length: 5 }, () => R.ent(1, 7)), v = h.map(x => x * pas), fig = { nom: 'barres', cats: ['0', '1', '2', '3', '4'], v, pas, ecrit: 2, x: S.x, y: S.y };
    const somme = t => t.reduce((a, b) => a + b, 0), T = somme(v), dit = k => `${k} ${S.quoi[k > 1 ? 1 : 0]}`, un = `Tu as compté les carreaux : sur l’axe vertical, chacun vaut ${pas} ${S.qui}.`, cas = R.ent(1, 4);
    if (cas === 1) { const k = R.ent(1, 4); return { type: 'num', rep: new Q(v[k]), forme: 'entier', fig, pieges: [[h[k], un]], q: `${S.debut} ${S.combien(`exactement ${dit(k)}`)}`, e: L`On repère la barre du ${k} sur l'axe horizontal, puis on lit sa hauteur sur l'axe vertical, où un carreau vaut $${pas}$. On obtient $${h[k]} \times ${pas} = ${v[k]}$ ${S.qui}.` }; }
    if (cas === 2) return { type: 'num', rep: new Q(T), forme: 'entier', fig, controle: v.join('+'), pieges: [[somme(h), un], [5, `Tu as compté les barres. Chaque barre représente plusieurs ${S.qui}.`]], q: `${S.debut} ${S.total}`, e: L`On ajoute les hauteurs de toutes les barres : $${v.join(' + ')} = ${T}$ ${S.qui}.` };
    if (cas === 3) {
      const k = R.choix([2, 3]), g = v.slice(k), rep = somme(g);
      return { type: 'num', rep: new Q(rep), forme: 'entier', fig, controle: g.join('+'), pieges: [[v[k], `Tu as lu une seule barre. « Au moins ${k} » veut dire ${k} ou plus.`], [rep - v[k], `« Au moins ${k} » comprend aussi « exactement ${k} ».`], [somme(v.slice(0, k + 1)), `Tu as calculé « au plus ${k} ». « Au moins ${k} » veut dire ${k} ou plus.`], [rep / pas, un]].filter(([x]) => x !== rep), q: `${S.debut} ${S.combien(`au moins ${dit(k)}`)}`, e: L`« Au moins ${k} » signifie ${k} ou plus. On ajoute les barres à partir de ${k}, ce qui donne $${g.join(' + ')} = ${rep}$ ${S.qui}.` };
    }
    const rep = somme(v.map((x, i) => x * i));
    return { type: 'num', rep: new Q(rep), forme: 'entier', fig, controle: v.map((x, i) => `${x}*${i}`).join('+'), pieges: [[T, `Tu as compté les ${S.qui}, et non les ${S.quoi[1]}.`], [10, 'Tu as ajouté les nombres écrits sous les barres, sans tenir compte de leurs hauteurs.']].filter(([x]) => x !== rep), q: `${S.debut} ${S.tout}`, e: L`Chaque barre compte des ${S.qui}, pas des ${S.quoi[1]}. On multiplie donc chaque hauteur par le nombre écrit dessous, ce qui donne $${v.map((x, i) => L`${x} \times ${i}`).join(' + ')} = ${rep}$ ${S.quoi[1]}.` };
  },
  'lec.secteurs'() {
    const [debut, noms] = R.choix([['Des élèves ont indiqué comment ils viennent au collège.', ['Bus', 'Vélo', 'Marche', 'Voiture']], ['Des élèves ont choisi leur sport préféré.', ['Foot', 'Danse', 'Judo', 'Natation']], ['Des élèves ont choisi une activité pour la fête du collège.', ['Quiz', 'Théâtre', 'Musique', 'Jeux']]]);
    const deg = R.choix([[180, 90, 54, 36], [144, 108, 72, 36], [126, 108, 90, 36], [162, 90, 72, 36]]), i = R.ent(0, 3), g = deg[i], pc = new Q(g * 100, 360), fig = { nom: 'secteurs', parts: R.melange(noms).map((t, j) => [t, deg[j]]) }, nom = fig.parts[i][0];
    if (R.vrai(.4)) return { type: 'num', rep: pc, forme: 'libre', unite: '%', controle: `${g}*100/360`, fig, pieges: [[g, 'C’est l’angle du secteur, en degrés. Le disque entier mesure 360°, et non 100°.']], q: `${debut} Quel pourcentage des réponses le secteur « ${nom} » représente-t-il ?`, e: L`Le disque entier mesure 360 degrés et représente toutes les réponses. Le secteur en occupe $\dfrac{${g}}{360} = ${tq(pc.div(100), 'dec')}$, soit $${tq(pc)}\,\%$.` };
    let N; do { N = R.choix([20, 40, 60, 80, 100, 120, 160, 200, 240]); } while (N * g % 360);
    const rep = N * g / 360;
    return { type: 'num', rep: new Q(rep), forme: 'entier', controle: `${N}*${g}/360`, fig, pieges: [[g, 'C’est l’angle du secteur, en degrés, et non un nombre d’élèves.'], [new Q(N * g, 100), 'Tu as lu l’angle comme un pourcentage. Le disque entier mesure 360°, et non 100°.']].filter(([x]) => !new Q(rep).egal(x)), q: L`${debut} On compte ${N} réponses en tout. Combien d'élèves ont répondu « ${nom} » ?`, e: L`Le disque entier mesure 360 degrés et représente les ${N} réponses. Le secteur « ${nom} » en occupe $\dfrac{${g}}{360}${360 % g ? '' : L` = \dfrac{1}{${360 / g}}`}$, donc le nombre d'élèves est $${N} \times \dfrac{${g}}{360} = ${rep}$.` };
  },

  /* =========== MONDE 4 : STATISTIQUES ET PROBABILITÉS =========== */
  'sta.moyenne'() {
    const n = R.choix([4, 5, 6]); let v, s; do { v = Array.from({ length: n }, () => R.ent(6, 19)); s = v.reduce((t, x) => t + x, 0); } while (s % n !== 0);
    const t = v.slice().sort((x, y) => x - y), pieges = fautes(s / n,
      [s, `C'est la somme des notes. Il reste à la diviser par leur nombre, ${n}.`],
      [new Q(t[Math.floor((n - 1) / 2)] + t[Math.floor(n / 2)], 2), 'C’est la médiane, la valeur du milieu une fois les notes rangées. La moyenne se calcule avec la somme.'],
      [new Q(t[0] + t[n - 1], 2), 'C’est le milieu entre la plus petite et la plus grande note. La moyenne tient compte de toutes les notes.'],
      [new Q(s, n - 1), `Il y a ${n} notes : c'est par ${n} que l'on divise la somme.`], [new Q(s, n + 1), `Il y a ${n} notes : c'est par ${n} que l'on divise la somme.`]);
    return { type: 'num', pieges, rep: new Q(s / n), forme: 'libre', q: `Voici les notes d'une élève : ${v.join(' ; ')}. Quelle est sa moyenne ?`, e: L`Somme des notes : $${v.join(' + ')} = ${s}$. Moyenne : $\dfrac{${s}}{${n}} = ${s / n}$.` };
  },
  'sta.mediane'() {
    const n = R.choix([5, 7, 6]), v = Array.from({ length: n }, () => R.ent(1, 30)), t = v.slice().sort((x, y) => x - y);
    const impair = n % 2 === 1, med = impair ? new Q(t[(n - 1) / 2]) : new Q(t[n / 2 - 1] + t[n / 2], 2);
    const s = v.reduce((x, y) => x + y, 0), pieges = fautes(med,
      [impair ? v[(n - 1) / 2] : new Q(v[n / 2 - 1] + v[n / 2], 2), 'C’est la valeur du milieu dans l’ordre de l’énoncé. Il faut d’abord ranger la série dans l’ordre croissant.'],
      !impair && [t[n / 2 - 1], `Avec ${n} valeurs, il y en a deux au milieu : on prend la moyenne des deux.`], !impair && [t[n / 2], `Avec ${n} valeurs, il y en a deux au milieu : on prend la moyenne des deux.`],
      [new Q(s, n), 'C’est la moyenne. La médiane est la valeur qui partage la série rangée en deux moitiés.'],
      [new Q(t[0] + t[n - 1], 2), 'C’est le milieu entre la plus petite et la plus grande valeur. La médiane dépend de la position des valeurs dans la série rangée.'],
      [t[n - 1] - t[0], 'C’est l’étendue : la plus grande valeur moins la plus petite.']);
    return { type: 'num', pieges, rep: med, forme: 'libre', q: `Quelle est la médiane de la série : ${v.join(' ; ')} ?`, e: `On range d'abord la série dans l'ordre croissant : ${t.join(' ; ')}. ` + (impair ? L`Il y a ${n} valeurs : la médiane est la ${(n + 1) / 2}e, soit $${tq(med)}$.` : L`Il y a ${n} valeurs : la médiane est la moyenne des ${n / 2}e et ${n / 2 + 1}e valeurs, soit $\dfrac{${t[n / 2 - 1]} + ${t[n / 2]}}{2} = ${tq(med)}$.`) };
  },
  'sta.etendue'() {
    const temp = R.vrai(0.5), v = Array.from({ length: temp ? 7 : R.ent(5, 7) }, () => (temp ? R.ent(-8, 14) : R.ent(2, 40))), mx = Math.max(...v), mn = Math.min(...v);
    const ab = v.map(Math.abs), pieges = fautes(mx - mn,
      mn < 0 && mx > 0 && [mx + mn, L`Le signe de $${mn}$ a été oublié. Soustraire $${mn}$ revient à ajouter $${-mn}$.`],
      [mx, 'C’est la plus grande valeur. Il faut encore soustraire la plus petite.'],
      mn < 0 && [Math.max(...ab) - Math.min(...ab), L`Les signes ont été oubliés : la plus petite valeur est $${mn}$.`],
      [Math.abs(v[v.length - 1] - v[0]), 'C’est l’écart entre la première et la dernière valeur de la liste. L’étendue compare la plus grande et la plus petite.'],
      [mn - mx, 'La soustraction est faite à l’envers : une étendue n’est jamais négative.'],
      [v.length, 'C’est le nombre de valeurs de la série.']);
    return { type: 'num', pieges, rep: new Q(mx - mn), forme: 'entier', q: temp ? `Températures relevées à midi pendant une semaine (en °C) : ${v.map(x => (x < 0 ? '−' + -x : x)).join(' ; ')}. Quelle est l'étendue de cette série ?` : `Quelle est l'étendue de la série : ${v.join(' ; ')} ?`, e: L`Étendue = plus grande valeur moins plus petite valeur : $${mx} - ${Pa(mn)} = ${mx - mn}$.` };
  },
  'pro.urne'() {
    const r = R.ent(1, 9), b = R.ent(1, 9), v = R.ent(1, 9), T = r + b + v, [k, coul] = R.choix([[r, 'rouge'], [b, 'bleue'], [v, 'verte']]), rep = new Q(k, T);
    const bo = (n, c) => `${n} boule${n > 1 ? 's' : ''} ${c}${n > 1 ? 's' : ''}`;
    const pieges = fautes(rep,
      [new Q(k, T - k), L`On a comparé les boules ${coul}s aux autres. Une probabilité compare au total, boules ${coul}s comprises : il y en a $${T}$.`],
      [new Q(1, 3), 'Il y a trois couleurs, mais elles n’ont pas les mêmes chances : tout dépend du nombre de boules de chaque couleur.'],
      [new Q(T - k, T), `C'est la probabilité que la boule ne soit pas ${coul}.`],
      [k, L`C'est le nombre de boules ${coul}s. Une probabilité est comprise entre $0$ et $1$ : il faut diviser par le total.`],
      [new Q(1, T), `C'est la probabilité de tirer une boule précise. Compte toutes les boules ${coul}s.`],
      [new Q(T, k), 'La fraction est à l’envers : une probabilité ne dépasse jamais 1.']);
    return { type: 'num', pieges, rep, forme: 'libre', q: `Une urne contient ${bo(r, 'rouge')}, ${bo(b, 'bleue')} et ${bo(v, 'verte')}, indiscernables au toucher. On tire une boule au hasard. Quelle est la probabilité qu'elle soit ${coul} ?`, e: L`Il y a $${T}$ boules en tout, dont $${k}$ ${coul}${k > 1 ? 's' : ''} : $P = \dfrac{${k}}{${T}}${pgcdN(k, T) > 1 ? L` = ${Fr(rep)}` : ''}$.` };
  },
  'pro.de'() {
    const ev = R.choix([['un nombre pair', [2, 4, 6]], ['un multiple de 3', [3, 6]], ['un nombre supérieur ou égal à 5', [5, 6]], ['un nombre premier', [2, 3, 5]], ['un diviseur de 6', [1, 2, 3, 6]], ['un nombre strictement inférieur à 3', [1, 2]], ['un nombre impair', [1, 3, 5]]]), k = ev[1].length, rep = new Q(k, 6);
    const propre = {
      'un nombre supérieur ou égal à 5': [new Q(1, 6), '« Supérieur ou égal à 5 » comprend aussi 5.'], 'un nombre strictement inférieur à 3': [new Q(1, 2), '« Strictement inférieur à 3 » ne comprend pas 3.'],
      'un nombre premier': [new Q(2, 3), '1 n’est pas un nombre premier : il n’a qu’un seul diviseur.'], 'un diviseur de 6': [new Q(1, 3), 'Parmi les diviseurs de 6, il y a aussi 1 et 6.'], 'un multiple de 3': [new Q(1, 6), 'Il y a deux multiples de 3 sur le dé : 3 et 6.']
    }[ev[0]], pieges = fautes(rep, propre,
      [new Q(1, 6), 'C’est la probabilité d’une seule face. Compte toutes les faces favorables.'],
      [k, L`C'est le nombre de faces favorables. Une probabilité est comprise entre $0$ et $1$ : il faut diviser par $6$.`],
      [new Q(6 - k, 6), 'C’est la probabilité de l’évènement contraire.'],
      [new Q(k, 6 - k), 'On a comparé les faces favorables aux autres. Une probabilité compare au total, qui est 6.'],
      [new Q(6, k), 'La fraction est à l’envers : une probabilité ne dépasse jamais 1.']);
    return { type: 'num', pieges, rep, forme: 'libre', q: `On lance un dé équilibré à six faces. Quelle est la probabilité d'obtenir ${ev[0]} ?`, e: L`Issues favorables : ${ev[1].join(', ')}, soit ${k} issue${k > 1 ? 's' : ''} sur 6 : $P = \dfrac{${k}}{6}${pgcdN(k, 6) > 1 ? L` = ${Fr(rep)}` : ''}$.` };
  },
  'pro.contraire'() {
    const p = R.vrai() ? R.choix([new Q(1, 3), new Q(2, 5), new Q(3, 8), new Q(7, 10), new Q(1, 4), new Q(5, 6)]) : Q.lire(R.choix(['0.3', '0.45', '0.72', '0.15', '0.6'])), dec = !!decimales(p) && !p.entier && p.d <= 100 && R.vrai(), ptex = dec ? tq(p, 'dec') : Fr(p), rep = new Q(1).moins(p);
    const pieges = fautes(rep,
      [p, L`C'est la probabilité de $A$ lui-même. Un évènement et son contraire se partagent un total de $1$.`],
      [new Q(1).div(p), 'C’est l’inverse. « Contraire » ne veut pas dire « inverse » : une probabilité ne dépasse jamais 1.'],
      [p.neg(), "C'est l'opposé. Une probabilité n'est jamais négative."], [p.moins(1), 'La soustraction est faite à l’envers : une probabilité n’est jamais négative.'],
      [new Q(100).moins(p), L`On enlève à $1$, et non à $100$ : la probabilité n'est pas écrite en pourcentage.`], [new Q(10).moins(p), L`On enlève à $1$ : c'est la somme des probabilités d'un évènement et de son contraire.`]);
    return { type: 'num', pieges, rep, forme: 'libre', q: L`La probabilité qu'un évènement $A$ se réalise est $${ptex}$. Quelle est la probabilité de l'évènement contraire « non $A$ » ?`, e: L`$P(\text{non } A) = 1 - P(A) = 1 - ${ptex} = ${dec ? tq(rep, 'dec') : Fr(rep)}$.` };
  },

  'sta.effectifs'() {
    let v, T, S; do { v = Array.from({ length: 4 }, () => R.ent(1, 8)); T = v.reduce((s, x) => s + x, 0); S = v.reduce((s, x, i) => s + i * x, 0); } while (T > 20 || !decimales(new Q(S, T)) || decimales(new Q(S, T)).dec.length > 1);
    const tableau = `<table class="donnees"><tr><th scope="row">Buts marqués</th>${v.map((_, i) => `<td>${i}</td>`).join('')}</tr><tr><th scope="row">Nombre de matchs</th>${v.map(x => `<td>${x}</td>`).join('')}</tr></table>`, intro = `Voici les résultats d'une équipe pendant une saison :${tableau}`, t = R.ent(1, 3);
    if (t === 1) return { type: 'num', pieges: fautes(new Q(S, T),
      [new Q(S, 4), 'Le nombre total de buts est juste, mais il a été divisé par le nombre de colonnes. Il faut le diviser par le nombre de matchs.'],
      [S, 'C’est le nombre total de buts. Il reste à le diviser par le nombre de matchs.'],
      [new Q(3, 2), 'C’est la moyenne de 0, 1, 2 et 3, sans tenir compte du nombre de matchs de chaque colonne.'],
      [new Q(T, 4), 'C’est le nombre de matchs divisé par le nombre de colonnes : les buts n’ont pas été comptés.'], [T, 'C’est le nombre de matchs.'],
      S > 0 && [new Q(T, S), 'La division est faite à l’envers : on veut des buts par match.']), rep: new Q(S, T), forme: 'libre', controle: `(${v.map((x, i) => `${i}*${x}`).join('+')})/(${v.join('+')})`, q: `${intro}Combien de buts a-t-elle marqués en moyenne par match ?`, e: L`Nombre total de buts : $${v.map((x, i) => L`${x} \times ${i}`).join(' + ')} = ${S}$. Nombre de matchs : $${v.join(' + ')} = ${T}$. Moyenne : $\dfrac{${S}}{${T}} = ${tq(new Q(S, T))}$. Diviser par 4, le nombre de colonnes, serait une erreur.` };
    if (t === 2) { const k = v[2] + v[3]; return { type: 'num', pieges: fautes(k,
      [v[2], '« Au moins 2 » veut dire 2 ou plus : les matchs à 3 buts comptent aussi.'], [v[3], '« Au moins 2 » comprend aussi « exactement 2 ».'],
      [v[0] + v[1] + v[2], 'Ce sont les matchs avec 2 buts au plus. « Au moins 2 » veut dire 2 ou plus.'], [v[0] + v[1], 'Ce sont les matchs avec moins de 2 buts.'],
      [2 * v[2] + 3 * v[3], 'C’est le nombre de buts marqués dans ces matchs. On demande le nombre de matchs.'], [T, 'C’est le nombre total de matchs.']), rep: new Q(k), forme: 'entier', controle: `${v[2]}+${v[3]}`, q: `${intro}Dans combien de matchs a-t-elle marqué au moins 2 buts ?`, e: L`« Au moins 2 » signifie 2 ou plus. On ajoute les matchs à 2 buts et à 3 buts : $${v[2]} + ${v[3]} = ${k}$.` }; }
    const serie = v.flatMap((x, i) => Array(x).fill(i)), i = Math.floor((T - 1) / 2), j = Math.floor(T / 2), med = new Q(serie[i] + serie[j], 2);
    const ef = v.slice().sort((x, y) => x - y), pieges = fautes(med,
      [new Q(3, 2), 'C’est le milieu de 0, 1, 2 et 3, sans tenir compte du nombre de matchs de chaque colonne.'],
      [new Q(S, T), 'C’est la moyenne. La médiane partage les matchs, rangés par nombre de buts, en deux moitiés.'],
      [new Q(ef[1] + ef[2], 2), 'C’est la médiane des nombres de matchs. On demande celle des nombres de buts.'],
      [new Q(T, 2), 'C’est la moitié du nombre de matchs : cela aide à trouver la position de la médiane, mais pas sa valeur.'], [new Q(T + 1, 2), 'C’est la position de la médiane, et non sa valeur.']);
    return { type: 'num', pieges, rep: med, forme: 'libre', q: `${intro}Quel est le nombre médian de buts par match ?`, e: L`Il y a $${v.join(' + ')} = ${T}$ matchs, déjà rangés par nombre de buts. ` + (i === j ? L`La médiane est la ${i + 1}e valeur. En cumulant les effectifs, on trouve $${tq(med)}$.` : L`La médiane est la moyenne des ${i + 1}e et ${j + 1}e valeurs, qui sont $${serie[i]}$ et $${serie[j]}$ : on obtient $${tq(med)}$.`) };
  },
  'pro.contenu'() {
    const q = R.choix([3, 4, 5, 6, 8]), p = premierAvec(q), k = R.ent(2, 8), T = q * k;
    const pieges = fautes(p * k,
      [T - p * k, 'C’est le nombre de jetons qui ne sont pas dorés.'],
      p > 1 && [k, L`C'est $\dfrac{1}{${q}}$ des jetons. Il en faut $\dfrac{${p}}{${q}}$, soit ${p} fois plus.`],
      p > 1 && [p, L`$\dfrac{${p}}{${q}}$ ne veut pas dire que le sac contient ${p} jetons dorés : cela signifie ${p} jetons sur ${q}, et il y en a ${T}.`],
      p === 1 && [1, L`$\dfrac{1}{${q}}$ ne veut pas dire qu'il n'y a qu'un jeton doré : cela signifie un jeton sur ${q}, et il y en a ${T}.`],
      [new Q(T * q, p), 'La fraction a été prise à l’envers : il ne peut pas y avoir plus de jetons dorés que de jetons.']);
    return { type: 'num', pieges, rep: new Q(p * k), forme: 'entier', controle: `${p}/${q}*${T}`, q: L`Un sac contient ${T} jetons indiscernables au toucher. On en tire un au hasard : la probabilité qu'il soit doré est $\dfrac{${p}}{${q}}$. Combien le sac contient-il de jetons dorés ?`, e: L`Les jetons dorés forment la fraction $\dfrac{${p}}{${q}}$ du sac : $\dfrac{${p}}{${q}} \times ${T} = ${p * k}$. Vérification : $\dfrac{${p * k}}{${T}} = \dfrac{${p}}{${q}}$.` };
  },
  'pro.deux'() {
    const T = R.choix([3, 4, 5, 10]), r = R.ent(1, T - 1), rep = new Q(r * r, T * T);
    const pieges = fautes(rep,
      [new Q(2 * r, T), 'Les deux probabilités ont été ajoutées. Obtenir rouge deux fois est plus rare que l’obtenir une fois : on les multiplie.'],
      [new Q(r, T), 'C’est la probabilité d’obtenir une boule rouge en un seul tirage. Il y en a deux.'],
      [new Q(r * (r - 1), T * (T - 1)), 'Ce serait la réponse sans remettre la première boule. Ici, on la remet : le second tirage se fait dans la même urne.'],
      [new Q(r, T * T), 'Les couples possibles sont bien comptés, mais il faut aussi compter tous les couples de deux boules rouges.'],
      [new Q(2 * r, T * T), L`Pour compter les couples de deux boules rouges, on calcule $${r} \times ${r}$, pas $${r} + ${r}$.`],
      [new Q((T - r) ** 2, T * T), 'C’est la probabilité de ne jamais tirer de boule rouge.'], [new Q(1).moins(rep), 'C’est la probabilité de l’évènement contraire.']);
    return { type: 'num', pieges, rep, forme: 'libre', controle: `(${r}/${T})^2`, q: `Une urne contient ${T} boules indiscernables au toucher, dont ${r} rouge${r > 1 ? 's' : ''}. On tire une boule, on la remet dans l'urne, puis on en tire une seconde. Quelle est la probabilité d'obtenir deux fois une boule rouge ?`, e: L`Il y a $${T} \times ${T} = ${T * T}$ couples de tirages possibles, tous équiprobables, dont $${r} \times ${r} = ${r * r}$ formés de deux boules rouges. La probabilité est $\dfrac{${r * r}}{${T * T}}${pgcdN(r * r, T * T) > 1 ? L` = ${Fr(rep)}` : ''}$.` };
  },

  /* ================ MONDE 5 : GÉOMÉTRIE ET GRANDEURS ================ */
  'ang.triangle'() {
    const [X, Y, Z] = R.choix(NOMS), t = R.ent(1, 3), an = (a, b, c) => L`\widehat{${a}${b}${c}}`;
    if (t === 1) { const a = 5 * R.ent(5, 18), b = R.ent(20, 160 - a), c = 180 - a - b; return { type: 'num', pieges: fautes(c, [a + b, L`C'est la somme des deux angles connus. Il reste à la soustraire de $180$°.`], [360 - a - b, L`La somme des angles d'un triangle est $180$°. Pour $360$°, il s'agirait d'un quadrilatère.`], [180 - a, `Un seul des deux angles connus a été enlevé.`], [180 - b, `Un seul des deux angles connus a été enlevé.`], a + b < 90 && [90 - a - b, L`$90$° suppose un angle droit. La somme des angles d'un triangle est $180$°.`]), rep: new Q(c), forme: 'libre', unite: '°', controle: `180-${a}-${b}`, q: L`Dans le triangle $${X}${Y}${Z}$, l'angle $${an(Y, X, Z)}$ mesure $${a}$° et l'angle $${an(X, Y, Z)}$ mesure $${b}$°. Combien mesure l'angle $${an(X, Z, Y)}$ ?`, e: L`La somme des angles d'un triangle vaut $180$°, donc $${an(X, Z, Y)} = 180 - ${a} - ${b} = ${c}$°.` }; }
    if (t === 2) { const s = 2 * R.ent(10, 70), c = (180 - s) / 2; return { type: 'num', pieges: fautes(c, [180 - s, L`C'est la somme des deux angles égaux. Il reste à la partager en deux.`], [s, L`Ce ne sont pas ces angles qui sont égaux : dans un triangle isocèle en $${X}$, les angles égaux sont en $${Y}$ et en $${Z}$.`], [180 - 2 * s, L`Ce serait la réponse si les angles égaux mesuraient $${s}$°. Or l'angle de $${s}$° est au sommet principal, $${X}$.`], [new Q(s, 2), L`C'est l'angle connu qui a été partagé en deux. Il faut partager ce qui reste, $180 - ${s}$.`], [60, 'Ce serait vrai dans un triangle équilatéral. Ici, seuls deux angles sont égaux.']), rep: new Q(c), forme: 'libre', unite: '°', controle: `(180-${s})/2`, q: L`Le triangle $${X}${Y}${Z}$ est isocèle en $${X}$ et l'angle $${an(Y, X, Z)}$ mesure $${s}$°. Combien mesure l'angle $${an(X, Y, Z)}$ ?`, e: L`Dans un triangle isocèle en $${X}$, les angles en $${Y}$ et en $${Z}$ ont la même mesure. Ils se partagent $180 - ${s} = ${180 - s}$°, soit $${180 - s} \div 2 = ${c}$° chacun.` }; }
    const b = R.ent(15, 75), c = 90 - b;
    const pieges = fautes(c, [180 - b, "L'angle droit n'a pas été enlevé : il compte dans la somme des angles."], [b, "Les deux angles aigus ne sont égaux que dans un triangle rectangle isocèle."], [90, "C'est l'angle droit. On demande l'autre angle aigu."], [90 + b, L`On a ajouté $${b}$ au lieu de le soustraire : cet angle est aigu.`]);
    return { type: 'num', pieges, rep: new Q(c), forme: 'libre', unite: '°', controle: `90-${b}`, q: L`Le triangle $${X}${Y}${Z}$ est rectangle en $${X}$ et l'angle $${an(X, Y, Z)}$ mesure $${b}$°. Combien mesure l'angle $${an(X, Z, Y)}$ ?`, e: L`L'angle droit mesure $90$°, il reste donc $180 - 90 = 90$° pour les deux autres angles. Ainsi $${an(X, Z, Y)} = 90 - ${b} = ${c}$°.` };
  },
  'gra.conversion'() {
    const [de, vers, k, raison] = R.choix([
      ['km', 'm', 3, L`$1$ km $= 1000$ m`], ['cm', 'm', -2, L`$1$ m $= 100$ cm`], ['mm', 'm', -3, L`$1$ m $= 1000$ mm`], ['kg', 'g', 3, L`$1$ kg $= 1000$ g`], ['g', 'kg', -3, L`$1$ kg $= 1000$ g`], ['cL', 'L', -2, L`$1$ L $= 100$ cL`],
      ['m²', 'cm²', 4, L`le carré de $1$ m de côté a une aire de $100 \times 100 = 10\,000$ cm²`], ['cm²', 'm²', -4, L`le carré de $1$ m de côté a une aire de $100 \times 100 = 10\,000$ cm²`], ['dm²', 'm²', -2, L`le carré de $1$ m de côté a une aire de $10 \times 10 = 100$ dm²`],
      ['m³', 'L', 3, L`$1$ m³ $= 1000$ dm³ et $1$ dm³ $= 1$ L`], ['cm³', 'L', -3, L`$1$ L $= 1$ dm³ $= 1000$ cm³`], ['L', 'cm³', 3, L`$1$ L $= 1$ dm³ $= 1000$ cm³`]]);
    const x = k > 0 ? Q.lire(R.choix(['0.3', '0.75', '1.2', '2.5', '3', '4.05', '0.08'])) : new Q(R.choix([25, 40, 75, 120, 250, 300, 850, 1500])), f = new Q(10).puiss(Math.abs(k)), rep = k > 0 ? x.fois(f) : x.div(f);
    const ex = Math.abs(k), dix = d => (k > 0 ? x.fois(new Q(10).puiss(d)) : x.div(new Q(10).puiss(d))), carre = de.includes('²'), cube = de.includes('³') || vers.includes('³');
    const pieges = fautes(rep,
      [k > 0 ? x.div(f) : x.fois(f), `La conversion est faite à l'envers : ${k > 0 ? `1 ${vers} est plus petit que 1 ${de}, donc il en faut davantage` : `1 ${vers} est plus grand que 1 ${de}, donc il en faut moins`}.`],
      carre && [dix(ex / 2), L`C'est la conversion des longueurs. Pour des aires, le facteur s'applique dans les deux dimensions : ${raison}.`],
      cube && [dix(2), `Le facteur 100 ne convient pas ici : ${raison}.`], cube && [dix(1), `Le facteur 10 ne convient pas ici : ${raison}.`],
      [rep.fois(10), `Il y a un rang d'écart : ${raison}.`], [rep.div(10), `Il y a un rang d'écart : ${raison}.`],
      [x, L`Le nombre n'a pas changé, alors que l'unité est différente : ${raison}.`]);
    return { type: 'num', pieges, rep, forme: 'libre', unite: vers, controle: `${txtQ(x)}*10^(${k})`, q: L`Convertis $${tq(x)}$ ${de} en ${vers}.`, e: L`On sait que ${raison}. On ${k > 0 ? 'multiplie' : 'divise'} donc par $${tq(f)}$, ce qui donne $${tq(rep, 'dec')}$ ${vers}.` };
  },
  'gra.duree'() {
    const h = R.ent(0, 3), m = R.choix([6, 12, 15, 18, 24, 30, 36, 42, 45, 48, 54]), x = new Q(60 * h + m, 60), part = new Q(m, 60);
    if (R.vrai()) return { type: 'num', pieges: fautes(60 * h + m,
      [x.fois(100), 'La durée a été multipliée par 100. Une heure compte 60 minutes, pas 100.'],
      [part.fois(100).plus(60 * h), L`$${tq(part)}$ h a été lu comme $${tq(part.fois(100))}$ minutes. Or $${tq(part)}$ h, c'est $${tq(part)} \times 60$ minutes.`],
      [part.fois(10).plus(60 * h), L`$${tq(part)}$ h a été lu comme $${tq(part.fois(10))}$ ${pl(m / 6, 'minute')}. Or $${tq(part)}$ h, c'est $${tq(part)} \times 60$ minutes.`],
      h > 0 && [m, `La partie décimale est bien convertie, mais il manque ${h > 1 ? `les ${h} heures entières` : "l'heure entière"}.`], h > 0 && [60 * h, `Ce sont les minutes ${h > 1 ? `des ${h} heures entières` : "de l'heure entière"}. Il manque la partie décimale.`]), rep: new Q(60 * h + m), forme: 'libre', unite: 'min', controle: `${txtQ(x)}*60`, q: L`Une séance dure $${tq(x)}$ h. Combien cela fait-il de minutes ?`, e: L`Une heure compte $60$ minutes, d'où $${tq(x)} \times 60 = ${60 * h + m}$ min.` + (m === 6 ? '' : L` Attention : $${tq(part)}$ h, c'est $${m}$ min, et non $${tq(part.fois(100))}$ min.`) };
    return { type: 'num', pieges: fautes(x,
      [new Q(100 * h + m, 100), L`${m} minutes ont été écrites comme ${m} centièmes d'heure. Une heure compte 60 minutes : on divise par 60.`],
      m % 10 && m > 10 ? null : [new Q(10 * h + m / (m >= 10 ? 10 : 1), 10), L`Les minutes ont été recopiées après la virgule. Une heure compte 60 minutes : on divise par 60.`],
      h > 0 && [part, `Les minutes sont bien converties, mais il manque ${h > 1 ? `les ${h} heures entières` : "l'heure entière"}.`],
      [60 * h + m, 'C’est la durée en minutes. On la demande en heures : il reste à diviser par 60.']), rep: x, forme: 'decimal', unite: 'h', controle: `${h}+${m}/60`, q: `Écris la durée ${h ? `${h} h ` : ''}${m} min en heures, sous forme décimale.`, e: L`${m} min, c'est $\dfrac{${m}}{60} = ${tq(part)}$ h. La durée est donc de $${tq(x)}$ h.` };
  },
  'gra.aire'() {
    const t = R.ent(1, 3);
    if (t === 1) { let b, h; do { b = R.ent(3, 12); h = R.ent(3, 10); } while (b * h % 2); return { type: 'num', pieges: fautes(new Q(b * h, 2), [b * h, "C'est l'aire du rectangle. Le triangle n'en occupe que la moitié."], [b + h, 'Les deux longueurs ont été ajoutées. Une aire se calcule avec un produit.'], [new Q(b * h, 4), 'Le produit a été divisé deux fois par 2. Une seule suffit.'], [new Q(b + h, 2), "C'est la moitié de la somme. Il faut la moitié du produit."]), rep: new Q(b * h, 2), forme: 'libre', unite: 'cm²', controle: `${b}*${h}/2`, q: L`Un triangle a un côté de $${b}$ cm, et la hauteur relative à ce côté mesure $${h}$ cm. Quelle est son aire ?`, e: L`Le triangle occupe la moitié d'un rectangle de $${b}$ cm sur $${h}$ cm : son aire est $\dfrac{${b} \times ${h}}{2} = ${b * h / 2}$ cm².` }; }
    if (t === 2) { const l = R.ent(2, 9), Lg = l + R.ent(1, 7), A = l * Lg; return { type: 'num', pieges: fautes(2 * (l + Lg), [l + Lg, "C'est la longueur plus la largeur, donc la moitié du tour du rectangle."], [Lg, "C'est la longueur du rectangle. Il reste à calculer le périmètre."], [2 * (A + l), L`$${A}$ est l'aire, pas la longueur. Il faut d'abord trouver la longueur, en divisant l'aire par la largeur.`], [2 * Lg + l, 'Il manque une largeur : un rectangle a deux longueurs et deux largeurs.'], [2 * l + Lg, 'Il manque une longueur : un rectangle a deux longueurs et deux largeurs.'], [4 * l, "C'est le périmètre d'un carré. Ici, la longueur est différente de la largeur."], [2 * A, "C'est le double de l'aire. Un périmètre est la longueur du tour."]), rep: new Q(2 * (l + Lg)), forme: 'libre', unite: 'cm', controle: `2*(${A}/${l}+${l})`, q: L`Un rectangle a une aire de $${A}$ cm² et une largeur de $${l}$ cm. Quel est son périmètre ?`, e: L`Sa longueur est $${A} \div ${l} = ${Lg}$ cm. Son périmètre est donc $2 \times (${Lg} + ${l}) = ${2 * (l + Lg)}$ cm.` }; }
    const r = R.ent(3, 10), aire = R.vrai(), A = L`$${r * r}\pi$`, C = L`$${2 * r}\pi$`;
    const double = aire ? L`C'est le double de l'aire : $\pi r^2$ ne se multiplie pas par 2.` : L`C'est $2 \pi r^2$ : le rayon ne doit pas être élevé au carré, car un périmètre est une longueur.`;
    const pieges = aire ? ['', L`C'est le périmètre, $2 \pi r$. Une aire se compte en cm² : le rayon y est multiplié par lui-même.`, L`Le rayon n'a pas été élevé au carré : l'aire est $\pi \times r \times r$.`, double]
      : ['', L`C'est l'aire, $\pi r^2$. Un périmètre est une longueur, en cm : le rayon n'y est pas au carré.`, L`C'est la moitié du périmètre : on multiplie $\pi$ par le diamètre, $${2 * r}$ cm, et non par le rayon.`, double];
    return { type: 'qcm', pieges, q: L`Un disque a un rayon de $${r}$ cm. Quel${aire ? 'le est la valeur exacte de son aire, en cm²' : ' est son périmètre exact, en cm'} ?`, o: [aire ? A : C, aire ? C : A, L`$${r}\pi$`, L`$${2 * r * r}\pi$`], e: aire ? L`L'aire d'un disque est $\pi r^2$, ici $\pi \times ${r}^2 = ${r * r}\pi$ cm². La formule $2 \pi r$ donne une longueur : c'est le périmètre.` : L`Le périmètre d'un disque est $2 \pi r$, ici $2 \times \pi \times ${r} = ${2 * r}\pi$ cm. La formule $\pi r^2$ contient un carré : elle donne une aire.` };
  },
  'gra.volume'() {
    const t = R.ent(1, 3);
    if (t === 1) { const a = 10 * R.ent(2, 8), b = 10 * R.ent(2, 4), h = 10 * R.ent(2, 5), V = a * b * h; return { type: 'num', pieges: fautes(new Q(V, 1000), [V, L`C'est le volume en cm³. Un litre, c'est $1$ dm³, soit $1000$ cm³.`], [new Q(V, 100), L`Le volume en cm³ a été divisé par 100. Un litre, c'est $1000$ cm³.`], [new Q(V, 10), L`Le volume en cm³ a été divisé par 10. Un litre, c'est $1000$ cm³.`], [new Q(V, 10000), L`Le volume en cm³ a été divisé par $10\,000$. Un litre, c'est $1000$ cm³.`], [a + b + h, 'Les trois dimensions ont été ajoutées. Un volume est leur produit.'], [new Q(a + b + h, 10), 'Les trois dimensions ont été ajoutées. Un volume est leur produit.'], [new Q(a * b, 100), 'C’est l’aire du fond, en dm². Il reste à multiplier par la hauteur, en dm.']), rep: new Q(V, 1000), forme: 'libre', unite: 'L', controle: `${a}*${b}*${h}/1000`, q: L`Un aquarium a la forme d'un pavé droit de $${a}$ cm sur $${b}$ cm, et de $${h}$ cm de haut. Combien de litres peut-il contenir ?`, e: L`En décimètres, ses dimensions sont $${a / 10}$, $${b / 10}$ et $${h / 10}$. Son volume est $${a / 10} \times ${b / 10} \times ${h / 10} = ${V / 1000}$ dm³, soit $${V / 1000}$ L.` }; }
    const B = R.ent(4, 20), h = 3 * R.ent(1, 5);
    if (t === 2) { const s = R.choix(['Un cylindre', 'Un prisme droit']); return { type: 'num', pieges: fautes(B * h, [new Q(B * h, 3), `Le tiers sert pour ${s === 'Un cylindre' ? 'un cône' : 'une pyramide'}. ${s} garde la même largeur jusqu'en haut : on ne divise pas.`], [B + h, "L'aire de la base et la hauteur ont été ajoutées. Un volume est leur produit."], [new Q(B * h, 2), 'Il ne faut pas diviser par 2 : la moitié sert pour l’aire d’un triangle, pas pour ce volume.'], [B * B * h, L`$${B}$ cm² est déjà l'aire de la base : on ne l'élève pas au carré.`]), rep: new Q(B * h), forme: 'libre', unite: 'cm³', controle: `${B}*${h}`, q: L`${s} a une base d'aire $${B}$ cm² et une hauteur de $${h}$ cm. Quel est son volume ?`, e: L`Le volume est l'aire de la base multipliée par la hauteur : $${B} \times ${h} = ${B * h}$ cm³.` }; }
    const s = R.choix(['Une pyramide', 'Un cône']);
    return { type: 'num', pieges: fautes(new Q(B * h, 3), [B * h, `C'est le volume du ${s === 'Un cône' ? 'cylindre' : 'prisme'} de même base et de même hauteur. ${s} n'en occupe que le tiers.`], [new Q(B * h, 2), `On ne divise pas par 2 mais par 3 : la moitié sert pour l'aire d'un triangle.`], [B + h, "L'aire de la base et la hauteur ont été ajoutées. Il faut les multiplier, puis diviser par 3."], [new Q(B + h, 3), "L'aire de la base et la hauteur ont été ajoutées. Il faut les multiplier, puis diviser par 3."]), rep: new Q(B * h, 3), forme: 'libre', unite: 'cm³', controle: `${B}*${h}/3`, q: L`${s} a une base d'aire $${B}$ cm² et une hauteur de $${h}$ cm. Quel est son volume ?`, e: L`Le volume est le tiers de l'aire de la base multipliée par la hauteur : $\dfrac{${B} \times ${h}}{3} = ${B * h / 3}$ cm³. Sans le tiers, on obtiendrait le volume du ${s === 'Un cône' ? 'cylindre' : 'prisme'} de même base et de même hauteur.` };
  },
  'pyth.hyp'() {
    const [a, b, c] = R.choix(TRIPLETS), [X, Y, Z] = R.choix(NOMS);
    const pieges = fautes(c,
      [a + b, L`Les deux longueurs ont été ajoutées. Le théorème porte sur leurs carrés, et le chemin direct de $${Y}$ à $${Z}$ est plus court que le détour par $${X}$.`],
      [c * c, L`C'est $${Y}${Z}^2$. Il reste à prendre la racine carrée.`], [new Q(c * c, 2), L`C'est la moitié de $${Y}${Z}^2$. Prendre la racine carrée, ce n'est pas diviser par 2.`],
      [2 * a + 2 * b, L`Attention, $${a}^2$ n'est pas $${a} \times 2$, et il reste ensuite une racine carrée à prendre.`],
      [Math.abs(b * b - a * a), L`On a calculé une différence de carrés. $[${Y}${Z}]$ est l'hypoténuse : son carré est la somme des carrés des deux autres côtés.`], [new Q(a * b, 2), "C'est l'aire du triangle. On demande une longueur."]);
    return { type: 'num', pieges, rep: new Q(c), forme: 'libre', unite: 'cm', q: L`Le triangle $${X}${Y}${Z}$ est rectangle en $${X}$, avec $${X}${Y} = ${a}$ cm et $${X}${Z} = ${b}$ cm. Calcule $${Y}${Z}$.`, e: L`$[${Y}${Z}]$ est l'hypoténuse. D'après le théorème de Pythagore : $${Y}${Z}^2 = ${X}${Y}^2 + ${X}${Z}^2 = ${a * a} + ${b * b} = ${c * c}$, donc $${Y}${Z} = \sqrt{${c * c}} = ${c}$ cm.` };
  },
  'pyth.cote'() {
    const [a, b, c] = R.choix(TRIPLETS), [X, Y, Z] = R.choix(NOMS);
    const pieges = fautes(b,
      [c - a, 'Ce sont les longueurs qui ont été soustraites. Le théorème porte sur leurs carrés.'],
      [b * b, L`C'est $${X}${Z}^2$. Il reste à prendre la racine carrée.`], [new Q(b * b, 2), L`C'est la moitié de $${X}${Z}^2$. Prendre la racine carrée, ce n'est pas diviser par 2.`],
      [c * c + a * a, L`Les carrés ont été ajoutés. L'hypoténuse est déjà connue : pour un côté de l'angle droit, on soustrait.`], [c + a, `Les longueurs ont été ajoutées. Ce côté doit être plus court que l'hypoténuse.`],
      [2 * c - 2 * a, L`Attention, $${c}^2$ n'est pas $${c} \times 2$, et il reste ensuite une racine carrée à prendre.`]);
    return { type: 'num', pieges, rep: new Q(b), forme: 'libre', unite: 'cm', q: L`Le triangle $${X}${Y}${Z}$ est rectangle en $${X}$, avec $${Y}${Z} = ${c}$ cm et $${X}${Y} = ${a}$ cm. Calcule $${X}${Z}$.`, e: L`$[${Y}${Z}]$ est l'hypoténuse : $${X}${Z}^2 = ${Y}${Z}^2 - ${X}${Y}^2 = ${c * c} - ${a * a} = ${b * b}$, donc $${X}${Z} = ${b}$ cm.` };
  },
  'pyth.reciproque'() {
    let [a, b, c] = R.choix(TRIPLETS); const vrai = R.vrai(); if (!vrai) { if (R.vrai()) c += 1; else a += 1; }
    const [s1, s2, s3] = R.melange([a, b, c]), m = Math.max(a, b, c), autres = [a, b, c].filter((x, i, t) => i !== t.indexOf(m)), som = autres[0] ** 2 + autres[1] ** 2;
    return { type: 'vf', rep: vrai, q: L`Un triangle a des côtés de $${s1}$ cm, $${s2}$ cm et $${s3}$ cm. Ce triangle est rectangle.`, e: L`Le plus long côté mesure $${m}$ cm : $${m}^2 = ${m * m}$ et $${autres[0]}^2 + ${autres[1]}^2 = ${som}$. ${vrai ? "L'égalité est vérifiée : d'après la réciproque du théorème de Pythagore, le triangle est rectangle." : L`$${m * m} \neq ${som}$ : le triangle n'est pas rectangle.`}` };
  },
  'thales.longueur'() {
    const [p, q] = R.choix([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [1, 4]]), u = R.ent(1, 4), w = R.ent(1, 5), AM = p * u, AB = q * u, BC = q * w, MN = new Q(p * w);
    const pieges = fautes(MN,
      [new Q(BC * AB, AM), L`Le rapport est pris à l'envers : $[MN]$ est dans le petit triangle, il doit être plus court que $[BC]$.`],
      [new Q(BC * AM, AB - AM), L`On a comparé $AM$ à $MB$. Le théorème compare $AM$ au côté entier, $AB$.`], [new Q(BC * (AB - AM), AB), L`C'est le rapport $\dfrac{MB}{AB}$ qui a été utilisé. Il faut $\dfrac{AM}{AB}$.`],
      [BC - (AB - AM), L`La différence entre $AB$ et $AM$ a été reportée sur $BC$. Ce ne sont pas les écarts qui se conservent, mais les rapports.`],
      [new Q(AM, AB), "C'est le rapport de réduction. Il reste à le multiplier par la longueur du grand triangle."], [BC, L`Les droites sont parallèles, mais les segments $[MN]$ et $[BC]$ n'ont pas la même longueur.`]);
    return { type: 'num', pieges, fig: 'thales', rep: MN, forme: 'libre', unite: 'cm', q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = ${AM}$ cm, $AB = ${AB}$ cm et $BC = ${BC}$ cm. Calcule $MN$.`, e: L`D'après le théorème de Thalès, $\dfrac{MN}{BC} = \dfrac{AM}{AB} = \dfrac{${AM}}{${AB}}${pgcdN(AM, AB) > 1 ? L` = \dfrac{${p}}{${q}}` : ''}$, donc $MN = ${BC} \times \dfrac{${p}}{${q}} = ${tq(MN)}$ cm.` };
  },
  'thales.cote'() {
    const [p, q] = R.choix([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [1, 4]]), u = R.ent(1, 4), v = R.ent(1, 4), AM = p * u, AB = q * u, AN = p * v, AC = q * v;
    const pieges = fautes(AC,
      [new Q(AN * AM, AB), L`Le rapport est pris à l'envers : $N$ est sur $[AC]$, donc $AC$ doit être plus grand que $AN$.`],
      [new Q(AN * (AB - AM), AM), L`C'est la longueur $NC$. On demande $AC$, le côté entier.`],
      [AN + (AB - AM), L`La différence entre $AB$ et $AM$ a été reportée sur $AN$. Ce ne sont pas les écarts qui se conservent, mais les rapports.`],
      [new Q(AB, AM), "C'est le rapport d'agrandissement. Il reste à le multiplier par la longueur du petit triangle."], [AB, L`Rien ne dit que $AC$ et $AB$ sont égaux : le triangle n'est pas forcément isocèle.`]);
    return { type: 'num', pieges, fig: 'thales', rep: new Q(AC), forme: 'libre', unite: 'cm', q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = ${AM}$ cm, $AB = ${AB}$ cm et $AN = ${AN}$ cm. Calcule $AC$.`, e: L`D'après le théorème de Thalès, $\dfrac{AN}{AC} = \dfrac{AM}{AB} = \dfrac{${p}}{${q}}$, donc $AC = ${AN} \times \dfrac{${q}}{${p}} = ${AC}$ cm.` };
  },
  'tri.cotes'() {
    const t = rectangle(R.choix(ANGLES)), quoi = R.choix(['adj', 'opp', 'hyp']), seg = k => `$[${t[k]}]$`;
    const debut = `Le triangle $${t.nom}$ est rectangle en $${t.X}$.`, face = L`L'angle droit est en $${t.X}$ : l'hypoténuse est le côté qui lui fait face, ${seg('hyp')}.`;
    if (quoi === 'hyp') return {
      type: 'qcm', fig: t.fig(), q: `${debut} Quelle est son hypoténuse ?`,
      o: [seg('hyp'), seg('adj'), seg('opp'), "Cela dépend de l'angle aigu choisi"],
      pieges: ['', L`${seg('adj')} est un côté de l'angle droit. L'hypoténuse est en face de l'angle droit.`, L`${seg('opp')} est un côté de l'angle droit. L'hypoténuse est en face de l'angle droit.`,
        "Ce sont les côtés adjacent et opposé qui changent de rôle quand on change d'angle aigu. L'hypoténuse, elle, reste en face de l'angle droit."],
      e: `${face} C'est aussi le plus long côté du triangle, quelle que soit la position du dessin.`
    };
    const adj = quoi === 'adj';
    return {
      type: 'qcm', fig: t.fig({ angle: '' }), q: `${debut} Quel est le côté ${adj ? 'adjacent' : 'opposé'} à l'angle $${t.angle}$ ?`,
      o: [seg(quoi), seg(adj ? 'opp' : 'adj'), seg('hyp'), adj ? `${seg('adj')} et ${seg('hyp')}` : 'Cela dépend de la position de la figure'],
      pieges: ['', adj ? `${seg('opp')} est en face de l'angle $${t.angle}$ : c'est le côté opposé.` : `${seg('adj')} est un côté de l'angle $${t.angle}$ : c'est le côté adjacent. Le côté opposé est en face.`,
        `${seg('hyp')} est en face de l'angle droit : c'est l'hypoténuse.`,
        adj ? `Ces deux côtés forment bien l'angle $${t.angle}$. Mais ${seg('hyp')} porte déjà un autre nom : c'est l'hypoténuse.` : "Tourne la feuille : le côté qui fait face à l'angle reste le même."],
      e: `${face} Des deux autres côtés, ${seg('adj')} forme l'angle $${t.angle}$ avec l'hypoténuse : c'est le côté adjacent. ${seg('opp')} est en face : c'est le côté opposé.`
    };
  },
  'tri.cosinus'() {
    const v = R.ent(1, 3), t = rectangle(R.choix(ANGLES)), debut = `Le triangle $${t.nom}$ est rectangle en $${t.X}$`;
    const envers = "Le quotient est à l'envers. L'hypoténuse est le plus long côté : un cosinus est donc plus petit que 1.";
    const pieges = ['', envers, L`C'est le sinus de cet angle : le côté opposé, $[${t.opp}]$, divisé par l'hypoténuse.`, L`C'est la tangente de cet angle : le côté opposé divisé par le côté adjacent. Un cosinus fait intervenir l'hypoténuse.`];
    if (v === 1) return {
      type: 'qcm', fig: t.fig({ angle: '' }), q: L`${debut}. Quel quotient est égal à $\cos(${t.angle})$ ?`,
      o: [['adj', 'hyp'], ['hyp', 'adj'], ['opp', 'hyp'], ['opp', 'adj']].map(([a, b]) => L`$\dfrac{${t[a]}}{${t[b]}}$`), pieges,
      e: L`Le cosinus d'un angle aigu est le quotient du côté adjacent par l'hypoténuse. L'hypoténuse est $[${t.hyp}]$, en face de l'angle droit. Le côté adjacent à $${t.angle}$ est $[${t.adj}]$. Donc $\cos(${t.angle}) = \dfrac{${t.adj}}{${t.hyp}}$.`
    };
    if (v === 2) {
      let [a, b, c] = R.choix(TRIPLETS); if (R.vrai()) [a, b] = [b, a];
      const f = (x, y) => Fr(new Q(x, y)), s = rectangle(degre(b, a));
      return {
        type: 'qcm', fig: s.fig({ angle: '', cotes: { adj: `${a} cm`, hyp: `${c} cm` } }),
        q: L`Le triangle $${s.nom}$ est rectangle en $${s.X}$, avec $${s.adj} = ${a}$ cm et $${s.hyp} = ${c}$ cm. Quelle est la valeur de $\cos(${s.angle})$ ?`,
        o: [f(a, c), f(c, a), f(b, c), f(b, a)].map(x => `$${x}$`),
        pieges: ['', envers, L`C'est le sinus de cet angle. Pour le cosinus, le côté adjacent $[${s.adj}]$ suffit : inutile de calculer $${s.opp}$.`, pieges[3]],
        e: L`$[${s.adj}]$ est le côté adjacent à l'angle $${s.angle}$ et $[${s.hyp}]$ est l'hypoténuse : $\cos(${s.angle}) = \dfrac{${s.adj}}{${s.hyp}} = \dfrac{${a}}{${c}}${pgcdN(a, c) > 1 ? ` = ${f(a, c)}` : ''}$.`
      };
    }
    /* L'expression qui donne la longueur : multiplier (on cherche le côté adjacent) ou diviser (on cherche l'hypoténuse). */
    const a = R.choix(ANGLES), s = rectangle(a), k = R.ent(3, 9), fois = R.vrai(), [su, ch] = fois ? ['hyp', 'adj'] : ['adj', 'hyp'], cos = L`\cos(${a}°)`;
    return {
      type: 'qcm', fig: s.fig({ angle: `${a}°`, cotes: { [su]: `${k} cm` } }),
      q: L`Le triangle $${s.nom}$ est rectangle en $${s.X}$, avec $${s[su]} = ${k}$ cm et $${s.angle} = ${a}°$. Quelle expression donne la longueur $${s[ch]}$, en centimètres ?`,
      o: [fois ? L`$${k} \times ${cos}$` : L`$\dfrac{${k}}{${cos}}$`, fois ? L`$\dfrac{${k}}{${cos}}$` : L`$${k} \times ${cos}$`, L`$\dfrac{${cos}}{${k}}$`, fois ? L`$${a} \times \cos(${k}°)$` : L`$\dfrac{${a}}{\cos(${k}°)}$`],
      pieges: ['', fois ? L`Un cosinus est plus petit que $1$ : diviser par lui donnerait plus de $${k}$ cm. Or $[${s.adj}]$ est plus court que l'hypoténuse.` : L`Un cosinus est plus petit que $1$ : multiplier par lui donnerait moins de $${k}$ cm. Or l'hypoténuse est le plus long côté.`,
        fois ? L`Pars de $${cos} = \dfrac{${s.adj}}{${k}}$. Pour isoler $${s.adj}$, on multiplie les deux membres par $${k}$.` : L`Pars de $${cos} = \dfrac{${k}}{${s.hyp}}$. En multipliant par $${s.hyp}$, on obtient $${s.hyp} \times ${cos} = ${k}$.`,
        L`Les nombres ont été échangés. On prend le cosinus de l'angle, $${a}$°, pas celui de la longueur.`],
      e: fois ? L`$${cos} = \dfrac{${s.adj}}{${s.hyp}} = \dfrac{${s.adj}}{${k}}$, donc $${s.adj} = ${k} \times ${cos}$.`
        : L`$${cos} = \dfrac{${s.adj}}{${s.hyp}} = \dfrac{${k}}{${s.hyp}}$, donc $${s.hyp} \times ${cos} = ${k}$ et $${s.hyp} = \dfrac{${k}}{${cos}}$.`
    };
  },
  'tri.rapport'() {
    const f = R.choix(['sin', 'sin', 'tan', 'tan', 'cos']); let [a, b, c] = R.choix(TRIPLETS); if (R.vrai()) [a, b] = [b, a];
    const t = rectangle(degre(b, a)), l = { adj: a, opp: b, hyp: c }, [u, v] = RAPPORT[f], rep = new Q(l[u], l[v]);
    const donnees = R.melange(['adj', 'opp', 'hyp']).map(k => `$${t[k]} = ${l[k]}$ cm`);
    return {
      type: 'num', rep, forme: 'libre', controle: `${l[u]}/${l[v]}`, fig: t.fig({ angle: '', cotes: { adj: `${a} cm`, opp: `${b} cm`, hyp: `${c} cm` } }),
      pieges: fautes(rep, [new Q(l[v], l[u]), f === 'tan' ? "Le quotient est à l'envers : la tangente est le côté opposé divisé par le côté adjacent." : `Le quotient est à l'envers. L'hypoténuse est le plus long côté : un ${NOM_RAPPORT[f]} est donc plus petit que 1.`],
        ...['cos', 'sin', 'tan'].filter(g => g !== f).map(g => [new Q(l[RAPPORT[g][0]], l[RAPPORT[g][1]]), `C'est ${LE_RAPPORT[g]} de cet angle : ${DEF_RAPPORT[g]}.`])),
      essai: x => (f !== 'tan' && x.cmp(1) >= 0 ? L`Un ${NOM_RAPPORT[f]} est plus petit que $1$, car l'hypoténuse est le plus long côté.` : ''),
      q: L`Le triangle $${t.nom}$ est rectangle en $${t.X}$, avec ${donnees[0]}, ${donnees[1]} et ${donnees[2]}. Calcule la valeur exacte de $${cmd(f)}(${t.angle})$.`,
      e: L`Pour l'angle $${t.angle}$, le côté opposé est $[${t.opp}]$, le côté adjacent est $[${t.adj}]$ et l'hypoténuse est $[${t.hyp}]$. ${maj(LE_RAPPORT[f])} est ${DEF_RAPPORT[f]} : $${cmd(f)}(${t.angle}) = \dfrac{${t[u]}}{${t[v]}} = \dfrac{${l[u]}}{${l[v]}}${pgcdN(l[u], l[v]) > 1 ? ` = ${Fr(rep)}` : ''}$.`
    };
  },
  'tri.choisir'() {
    const f = R.choix(['cos', 'sin', 'tan']), t = rectangle(R.choix(ANGLES)), [su, ch] = R.melange(RAPPORT[f]);
    return {
      type: 'qcm', trier: true, fig: t.fig({ angle: '' }),
      q: `Le triangle $${t.nom}$ est rectangle en $${t.X}$. On connaît la mesure de l'angle $${t.angle}$ et la longueur $${t[su]}$. On cherche $${t[ch]}$. Quel outil permet de la calculer directement ?`,
      o: [f, ...['cos', 'sin', 'tan'].filter(g => g !== f)].map(g => `${maj(LE_RAPPORT[g])} de $${t.angle}$`).concat('Le théorème de Pythagore'),
      pieges: ['', ...['cos', 'sin', 'tan'].filter(g => g !== f).map(g => L`${maj(LE_RAPPORT[g])} relie ${COTES_RAPPORT[g]} : $[${t[RAPPORT[g][0]]}]$ et $[${t[RAPPORT[g][1]]}]$. Ici, il faut relier $[${t[su]}]$ et $[${t[ch]}]$.`),
        "Il faudrait connaître deux longueurs. On n'en connaît qu'une, et un angle."],
      e: L`Pour l'angle $${t.angle}$, $[${t[su]}]$ est ${NOM_COTE[su]} et $[${t[ch]}]$ est ${NOM_COTE[ch]}. ${maj(LE_RAPPORT[f])} est ${DEF_RAPPORT[f]} : $${cmd(f)}(${t.angle}) = \dfrac{${t[RAPPORT[f][0]]}}{${t[RAPPORT[f][1]]}}$.`
    };
  },
  'tri.longueur'() {
    if (R.vrai(.45)) {
      const c = R.choix(SITUATIONS), a = R.choix(c.angles), k = R.choix(c.longueurs), w = trigo(c.f, a), rep = w.fois(k), hyp = RAPPORT[c.f][1] === 'hyp';
      return {
        type: 'num', rep, forme: 'libre', unite: 'm', controle: `${k}*${txtQ(w)}`,
        pieges: fautes(rep, ...['cos', 'sin', 'tan'].filter(g => g !== c.f).map(g => [trigo(g, a).fois(k), L`C'est $${k} \times ${cmd(g)}(${a}°)$. ${c.fautes[g]}`]),
          [new Q(k).div(w), hyp ? L`La longueur a été divisée par $${tq(w)}$ : le résultat dépasse $${k}$ m, l'hypoténuse. Il fallait multiplier.` : L`La longueur a été divisée par $${tq(w)}$. Il fallait multiplier : le côté cherché est le numérateur de la tangente.`]),
        essai: x => (hyp && x.cmp(k) >= 0 ? L`Dans le triangle rectangle, l'hypoténuse mesure $${k}$ m. Les autres côtés sont plus courts.` : ''),
        q: `${c.q(k, a)} ${valeurs(a)}`,
        e: L`${c.e(k, a)} On utilise donc ${LE_RAPPORT[c.f]} : $${k} \times ${cmd(c.f)}(${a}°) ${signeTrigo(c.f, a)} ${k} \times ${tq(w, 'dec')} = ${tq(rep, 'dec')}$ m.`
      };
    }
    const f = R.choix(['cos', 'sin', 'tan']), a = R.choix([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70]), k = R.choix([10, 20, 30, 50, 100]), t = rectangle(a), [ch, su] = RAPPORT[f], w = trigo(f, a), rep = w.fois(k), hyp = su === 'hyp';
    return {
      type: 'num', rep, forme: 'libre', unite: 'cm', controle: `${k}*${txtQ(w)}`, fig: t.fig({ angle: `${a}°`, cotes: { [su]: `${k} cm` } }),
      pieges: fautes(rep, ...['cos', 'sin', 'tan'].filter(g => g !== f).map(g => [trigo(g, a).fois(k), L`C'est $${k} \times ${cmd(g)}(${a}°)$. Or ${LE_RAPPORT[g]} relie ${COTES_RAPPORT[g]}, alors que $[${t[ch]}]$ est ${NOM_COTE[ch]} et $[${t[su]}]$ est ${NOM_COTE[su]}.`]),
        [new Q(k).div(w), hyp ? L`La longueur a été divisée par $${tq(w)}$ : le résultat dépasse $${k}$ cm, l'hypoténuse. Il fallait multiplier.` : L`La longueur a été divisée par $${tq(w)}$. Il fallait multiplier : le côté cherché est le numérateur de la tangente.`]),
      essai: x => (hyp && x.cmp(k) >= 0 ? L`L'hypoténuse $[${t.hyp}]$ mesure $${k}$ cm. $[${t[ch]}]$ est forcément plus court.` : ''),
      q: L`Le triangle $${t.nom}$ est rectangle en $${t.X}$, avec $${t[su]} = ${k}$ cm et $${t.angle} = ${a}°$. ${valeurs(a)} Calcule $${t[ch]}$${exacte(f, a) ? '' : ' (valeur approchée)'}.`,
      e: L`$[${t[su]}]$ est ${NOM_COTE[su]} et $[${t[ch]}]$ est ${NOM_COTE[ch]} pour l'angle de $${a}$° : on utilise ${LE_RAPPORT[f]}. $${cmd(f)}(${a}°) = \dfrac{${t[ch]}}{${k}}$, donc $${t[ch]} = ${k} \times ${cmd(f)}(${a}°) ${signeTrigo(f, a)} ${k} \times ${tq(w, 'dec')} = ${tq(rep, 'dec')}$ cm.`
    };
  },
  'tri.diviser'() {
    const [f, a, reps] = R.choix(DIVISIONS), t = rectangle(a), [ch, su] = [RAPPORT[f][1], RAPPORT[f][0]], w = trigo(f, a), rep = new Q(R.choix(reps)), k = w.fois(rep), hyp = ch === 'hyp', dix = decimales(w).dec.length, p = 10 ** dix;
    return {
      type: 'num', rep, forme: 'libre', unite: 'cm', controle: `(${txtQ(k)})/(${txtQ(w)})`, fig: t.fig({ angle: `${a}°`, cotes: { [su]: `${nbTxt(k)} cm` } }),
      pieges: fautes(rep, [k.fois(w), hyp ? L`On a multiplié par $${tq(w)}$ : le résultat est plus petit que $${tq(k)}$ cm. Or l'hypoténuse est le plus long côté.` : L`On a multiplié par $${tq(w)}$. Or le côté cherché est au dénominateur : $\tan(${a}°) = \dfrac{${tq(k)}}{${t[ch]}}$.`],
        ...['cos', 'sin', 'tan'].filter(g => g !== f).flatMap(g => { const x = trigo(g, a), d = L`Or ${LE_RAPPORT[g]} relie ${COTES_RAPPORT[g]}, alors que $[${t[su]}]$ est ${NOM_COTE[su]} et $[${t[ch]}]$ est ${NOM_COTE[ch]}.`; return [[k.div(x), L`$${tq(k)}$ a été divisé par $${cmd(g)}(${a}°)$. ${d}`], [k.fois(x), L`C'est $${tq(k)} \times ${cmd(g)}(${a}°)$. ${d}`]]; })),
      essai: x => (hyp && x.cmp(k) <= 0 ? L`$[${t.hyp}]$ est l'hypoténuse, le plus long côté : elle mesure plus de $${tq(k)}$ cm.` : ''),
      q: L`Le triangle $${t.nom}$ est rectangle en $${t.X}$, avec $${t[su]} = ${tq(k)}$ cm et $${t.angle} = ${a}°$. ${valeurs(a)} Calcule $${t[ch]}$${exacte(f, a) ? '' : ' (valeur approchée)'}.`,
      e: L`$[${t[su]}]$ est ${NOM_COTE[su]} et $[${t[ch]}]$ est ${NOM_COTE[ch]} : on utilise ${LE_RAPPORT[f]}. $${cmd(f)}(${a}°) = \dfrac{${tq(k)}}{${t[ch]}}$, donc $${t[ch]} = \dfrac{${tq(k)}}{${cmd(f)}(${a}°)} ${signeTrigo(f, a)} \dfrac{${tq(k)}}{${tq(w, 'dec')}}${dix ? L` = \dfrac{${tq(k.fois(p))}}{${tq(w.fois(p))}}` : ''} = ${tq(rep)}$ cm.`
    };
  },
  'tri.angle'() {
    const cols = R.choix([[30, 40, 50, 60], [25, 35, 55, 65], [20, 40, 50, 70], [20, 35, 55, 70]]), f = R.choix(['cos', 'sin', 'tan']), a = R.choix(cols), w = trigo(f, a), [n, d] = RAPPORT[f];
    const long = [10, 20, 25, 50, 100].filter(k => { const x = decimales(w.fois(k)); return x && x.dec.length <= 1; }), k = R.choix(long), l = w.fois(k), t = rectangle(a);
    const ligne = g => L`<tr><th scope="row">$${cmd(g)}(a)$</th>${cols.map(x => `<td>$${tq(trigo(g, x), 'dec')}$</td>`).join('')}</tr>`;
    const lu = g => cols.find(x => trigo(g, x).egal(w));
    return {
      type: 'num', rep: new Q(a), forme: 'entier', unite: '°', fig: t.fig({ angle: '?', cotes: { [n]: `${nbTxt(l)} cm`, [d]: `${k} cm` } }),
      pieges: fautes(a, ...['cos', 'sin', 'tan'].filter(g => g !== f && lu(g)).map(g => [lu(g), L`C'est l'angle dont ${LE_RAPPORT[g]} vaut $${tq(w, 'dec')}$. Or $[${t[n]}]$ est ${NOM_COTE[n]} et $[${t[d]}]$ est ${NOM_COTE[d]} : c'est ${LE_RAPPORT[f]} que l'on calcule.`]),
        [w, L`$${tq(w, 'dec')}$ est ${LE_RAPPORT[f]} de l'angle, pas sa mesure. Cherche dans le tableau quel angle a ce ${NOM_RAPPORT[f]}.`.replace('ce tangente', 'cette tangente')],
        [w.fois(100), L`$${tq(w, 'dec')}$ est ${LE_RAPPORT[f]} de l'angle : ce n'est pas un nombre de degrés, même multiplié par $100$. Cherche cette valeur dans le tableau.`]),
      essai: x => (cols.some(c => x.egal(c)) ? L`Dans le tableau, $${cmd(f)}(${tq(x)}°)$ vaut environ $${tq(trigo(f, Number(txtQ(x))), 'dec')}$. Or $\dfrac{${t[n]}}{${t[d]}} = ${tq(w, 'dec')}$.` : ''),
      q: L`Le triangle $${t.nom}$ est rectangle en $${t.X}$, avec $${t[n]} = ${tq(l)}$ cm et $${t[d]} = ${k}$ cm. Voici des valeurs, exactes ou approchées :<table class="donnees trigo"><tr><th scope="row">$a$</th>${cols.map(x => `<td>${x}°</td>`).join('')}</tr>${['cos', 'sin', 'tan'].map(ligne).join('')}</table>Combien mesure environ l'angle $${t.angle}$ ?`,
      e: L`$[${t[n]}]$ est ${NOM_COTE[n]} et $[${t[d]}]$ est ${NOM_COTE[d]} : $${cmd(f)}(${t.angle}) = \dfrac{${t[n]}}{${t[d]}} = \dfrac{${tq(l)}}{${k}} = ${tq(w, 'dec')}$. Dans la ligne ${f === 'tan' ? 'de la tangente' : `du ${NOM_RAPPORT[f]}`}, cette valeur correspond à $${a}$°. Avec une calculatrice, on utiliserait la touche $\arc${f}$.`
    };
  },
  'tri.complementaire'() {
    const a = R.choix([10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 75, 80]), f = R.choix(['cos', 'sin']), g = f === 'cos' ? 'sin' : 'cos', b = 90 - a, w = trigo(g, a), u = trigo(f, a);
    return {
      type: 'num', rep: w, forme: 'libre',
      pieges: fautes(w, [u, L`C'est ${LE_RAPPORT[f]} de $${a}$°. L'angle a changé : ce n'est plus la même valeur.`], [new Q(1).moins(u), L`C'est $1 - ${cmd(f)}(${a}°)$. Le total de $90$° porte sur les angles, pas sur leurs ${NOM_RAPPORT[f]}.`],
        [new Q(1).moins(w), L`C'est $1 - ${cmd(g)}(${a}°)$. Le total de $90$° porte sur les angles, pas sur leurs ${NOM_RAPPORT[g]}.`]),
      essai: x => (x.cmp(1) >= 0 ? L`Un ${NOM_RAPPORT[f]} est plus petit que $1$, car l'hypoténuse est le plus long côté.` : ''),
      q: L`On donne $${vaut('cos', a)}$ et $${vaut('sin', a)}$. Sans calculatrice, donne une valeur approchée de $${cmd(f)}(${b}°)$.`,
      e: L`$${a} + ${b} = 90$ : ces deux angles sont les angles aigus d'un même triangle rectangle. Le côté ${f === 'cos' ? 'adjacent' : 'opposé'} à l'angle de $${b}$° est le côté ${f === 'cos' ? 'opposé' : 'adjacent'} à l'angle de $${a}$°, et l'hypoténuse est la même. Donc $${cmd(f)}(${b}°) = ${cmd(g)}(${a}°) \approx ${tq(w, 'dec')}$.`
    };
  },
  'tri.ordre'() {
    const cas = R.choix(['cos', 'cos', 'sin', 'mixte']), it = (f, a) => ({ tex: L`${cmd(f)}(${a}°)`, val: trigo(f, a, 6) }), un = { tex: '1', val: new Q(1) };
    if (cas === 'mixte') {
      const a = 5 * R.ent(2, 5), b = R.choix([35, 40]), items = [it('sin', a), it('sin', b), it('cos', b), it('cos', a)];
      return {
        type: 'ordre', items: R.melange(items),
        pieges: fautes(items.map(x => x.val), [[3, 2, 1, 0].map(i => items[i].val), "C'est l'ordre décroissant : on demande d'aller du plus petit au plus grand."]),
        q: "Sans calculatrice, range ces nombres dans l'ordre croissant, du plus petit au plus grand.",
        e: L`$\cos(${b}°) = \sin(${90 - b}°)$ et $\cos(${a}°) = \sin(${90 - a}°)$, car ces angles se complètent à $90$°. Or le sinus d'un angle aigu augmente avec l'angle, et $${a} < ${b} < ${90 - b} < ${90 - a}$. Donc $${items.map(x => x.tex).join(' < ')}$.`
      };
    }
    const angles = R.melange([10, 20, 30, 40, 50, 60, 70, 80]).slice(0, 3).sort((x, y) => x - y), cos = cas === 'cos', parAngle = angles.map(a => it(cas, a)), items = [...(cos ? parAngle.slice().reverse() : parAngle), un];
    return {
      type: 'ordre', items: R.melange(items),
      pieges: fautes(items.map(x => x.val), [items.map(x => x.val).reverse(), "C'est l'ordre décroissant : on demande d'aller du plus petit au plus grand."],
        cos ? [[...parAngle, un].map(x => x.val), "Les cosinus sont rangés comme les angles. Or, quand un angle aigu augmente, son cosinus diminue."] : [[...parAngle.slice().reverse(), un].map(x => x.val), "Le sinus a été traité comme un cosinus. Quand un angle aigu augmente, son sinus augmente aussi."],
        [[un, ...items.slice(0, 3)].map(x => x.val), `Un ${NOM_RAPPORT[cas]} est toujours plus petit que 1 : l'hypoténuse est le plus long côté.`]),
      q: "Sans calculatrice, range ces nombres dans l'ordre croissant, du plus petit au plus grand.",
      e: L`Pense à une échelle de $1$ m contre un mur : ${cos ? "le cosinus de l'angle qu'elle fait avec le sol est la distance entre son pied et le mur. Plus elle est raide, plus cette distance est petite" : "le sinus de l'angle qu'elle fait avec le sol est la hauteur atteinte. Plus elle est raide, plus cette hauteur est grande"}, mais elle reste plus petite que $1$. Donc $${items.map(x => x.tex).join(' < ')}$.`
    };
  },
  'tri.pente'() {
    const v = R.ent(1, 3);
    if (v === 1) {
      const d = R.choix([25, 50, 200, 250, 500]), p = R.choix([4, 6, 8, 12, 14, 16, 18].filter(x => x * d % 100 === 0)), h = p * d / 100;
      return {
        type: 'num', rep: new Q(p), forme: 'libre', unite: '%', controle: `100*${h}/${d}`,
        pieges: fautes(p, [new Q(h, d), "C'est la tangente de l'angle. Il reste à l'écrire en pourcentage : combien de centièmes ?"], [h, "C'est la hauteur gagnée, en mètres. La pente la compare à la distance horizontale."], [new Q(100 * d, h), "Le quotient est à l'envers : on divise la hauteur gagnée par la distance horizontale."]),
        q: L`La pente d'une route est la tangente de l'angle qu'elle fait avec l'horizontale. Une route s'élève de $${h}$ m pour $${d}$ m parcourus à l'horizontale. Quelle est sa pente, en pourcentage ?`,
        e: L`La hauteur gagnée est le côté opposé à l'angle, la distance horizontale est le côté adjacent. La tangente vaut donc $\dfrac{${h}}{${d}} = \dfrac{${p}}{100}$ : la pente est de $${p}$ %. Pour $100$ m à l'horizontale, la route monte de $${p}$ m.`
      };
    }
    if (v === 2) {
      const p = R.choix([4, 5, 6, 8, 12, 15]), d = R.choix([50, 150, 200, 250, 300, 400]), rep = new Q(p * d, 100);
      return {
        type: 'num', rep, forme: 'libre', unite: 'm', controle: `${p}*${d}/100`,
        pieges: fautes(rep, [p * d, L`$${p}$ % veut dire $${p}$ centièmes : il reste à diviser par $100$.`], [p, L`La route monte de $${p}$ m pour $100$ m à l'horizontale. Ici, la distance est de $${d}$ m.`], [new Q(d, p), L`La distance a été divisée par $${p}$. Prendre $${p}$ %, c'est multiplier par $\dfrac{${p}}{100}$.`]),
        q: L`La pente d'une route est la tangente de l'angle qu'elle fait avec l'horizontale. Un panneau annonce une pente de $${p}$ %. De quelle hauteur monte-t-on pour $${d}$ m parcourus à l'horizontale ?`,
        e: L`La tangente de l'angle vaut $\dfrac{${p}}{100}$ : c'est le quotient de la hauteur gagnée par la distance horizontale. La hauteur est donc $${d} \times \dfrac{${p}}{100} = ${tq(rep)}$ m.`
      };
    }
    const m = R.choix([[1, 2], [3, 2], [2], [3], [4], [3, 4], [2, 5], [5, 2]]), rep = new Q(...m), [X, Y] = [rep.d, rep.n].map(Number), fig = { nom: 'repere', norme: true, x: { min: 0, max: 8, pas: 1, ecrit: 1 }, y: { min: 0, max: 5, pas: 1, ecrit: 1 }, courbes: [{ p: [[0, 0], Y / X > 5 / 8 ? [5 * X / Y, 5] : [8, 8 * Y / X]], n: [[0, 0], [X, Y]], droit: true, t: '(d)' }] };
    return {
      type: 'num', rep, forme: 'libre', fig,
      pieges: fautes(rep, [new Q(X, Y), "Le quotient est à l'envers : on divise la montée par le déplacement horizontal."]),
      essai: x => (x.egal(45) || x.cmp(10) > 0 ? "C'est la tangente de l'angle que l'on demande, pas sa mesure en degrés." : ''),
      q: `Ce repère est orthonormé : l'unité est la même sur les deux axes. La droite $(d)$ passe par l'origine. Quelle est la tangente de l'angle qu'elle forme avec l'axe horizontal ?`,
      e: L`Depuis l'origine, avance de $${X}$ à l'horizontale : la droite monte de $${Y}$. Dans ce triangle rectangle, la tangente de l'angle est $\dfrac{${Y}}{${X}}${X > 1 ? (decimales(rep) ? ` = ${tq(rep, 'dec')}` : '') : ` = ${Y}`}$. C'est aussi le coefficient directeur de la droite : elle représente la fonction $x \mapsto ${mono(rep)}$.`
    };
  },
  'tri.hauteur'() {
    const a = R.choix([14, 22, 31, 35, 37, 42]), d = R.choix([10, 20, 30, 40, 50]), o = R.choix([15, 16, 17]), oeil = new Q(o, 10), w = trigo('tan', a), mont = w.fois(d), rep = mont.plus(oeil), [quoi, haut] = R.choix([["d'un arbre", "de l'arbre"], ["d'un clocher", 'du clocher'], ["d'un phare", 'du phare'], ["d'un immeuble", "de l'immeuble"]]), autres = ['sin', 'cos'];
    return {
      type: 'num', rep, forme: 'libre', unite: 'm', controle: `${d}*${txtQ(w)}+${txtQ(oeil)}`, fig: { nom: 'visee', a, d: `${d} m`, h: `${nbTxt(oeil)} m` },
      pieges: fautes(rep, [mont, L`C'est la hauteur au-dessus des yeux. Il reste à ajouter les $${tq(oeil)}$ m qui séparent les yeux du sol.`], [mont.moins(oeil), 'La hauteur des yeux a été retirée. Or l’angle est mesuré depuis les yeux, au-dessus du sol : il faut ajouter cette hauteur.'],
        ...autres.flatMap(g => { const x = trigo(g, a).fois(d), s = L`${maj(LE_RAPPORT[g])} fait intervenir l'hypoténuse : la distance entre les yeux et le sommet, que l'on ne connaît pas.`; return [[x.plus(oeil), s], [x, s]]; }),
        [new Q(d).div(w).plus(oeil), L`$${d}$ a été divisé par la tangente. Or $\tan(${a}°) = \dfrac{\text{hauteur}}{${d}}$ : on multiplie.`]),
      essai: x => (x.cmp(oeil) <= 0 ? L`Le sommet est plus haut que les yeux, qui sont déjà à $${tq(oeil)}$ m du sol.` : ''),
      q: L`À $${d}$ m du pied ${quoi}, sur un sol horizontal, on vise le sommet. La ligne de visée fait un angle de $${a}$° avec l'horizontale, et les yeux sont à $${tq(oeil)}$ m du sol. ${valeurs(a)} Quelle est, environ, la hauteur ${haut} ?`,
      e: L`Dans le triangle rectangle de la visée, le côté adjacent à l'angle mesure $${d}$ m et le côté opposé est la hauteur au-dessus des yeux : $${d} \times \tan(${a}°) \approx ${d} \times ${tq(w, 'dec')} = ${tq(mont)}$ m. On ajoute la hauteur des yeux : $${tq(mont)} + ${tq(oeil)} = ${tq(rep)}$ m.`
    };
  },
  'tri.pythagore'() {
    const f = R.choix(['cos', 'sin', 'tan']); let [a, b, c] = R.choix(TRIPLETS.slice(0, 6)); if (R.vrai()) [a, b] = [b, a];
    /* La longueur à trouver d'abord est l'une des deux du quotient. */
    const l = { adj: a, opp: b, hyp: c }, t = rectangle(degre(b, a)), [u, v] = RAPPORT[f], manque = R.choix([u, v]), connus = ['adj', 'opp', 'hyp'].filter(k => k !== manque), rep = new Q(l[u], l[v]), [x, y] = connus;
    const calcul = manque === 'hyp' ? L`$${t.hyp}^2 = ${a}^2 + ${b}^2 = ${c * c}$, donc $${t.hyp} = ${c}$ cm` : L`$${t[manque]}^2 = ${c}^2 - ${l[x]}^2 = ${l[manque] ** 2}$, donc $${t[manque]} = ${l[manque]}$ cm`;
    const somme = manque === 'hyp' ? new Q(l[u], a + b) : null;
    return {
      type: 'num', rep, forme: 'libre', controle: `${l[u]}/${l[v]}`, fig: t.fig({ angle: '', cotes: { [x]: `${l[x]} cm`, [y]: `${l[y]} cm` } }),
      pieges: fautes(rep, somme && [somme, "L'hypoténuse n'est pas la somme des deux autres côtés. Le théorème de Pythagore porte sur les carrés des longueurs."],
        [new Q(l[v], l[u]), `Le quotient est à l'envers. ${maj(LE_RAPPORT[f])} est ${DEF_RAPPORT[f]}.`],
        ...['cos', 'sin', 'tan'].filter(g => g !== f).map(g => [new Q(l[RAPPORT[g][0]], l[RAPPORT[g][1]]), `C'est ${LE_RAPPORT[g]} de cet angle : ${DEF_RAPPORT[g]}.`])),
      essai: z => (f !== 'tan' && z.cmp(1) >= 0 ? L`Un ${NOM_RAPPORT[f]} est plus petit que $1$, car l'hypoténuse est le plus long côté.` : ''),
      q: L`Le triangle $${t.nom}$ est rectangle en $${t.X}$, avec $${t[x]} = ${l[x]}$ cm et $${t[y]} = ${l[y]}$ cm. Calcule la valeur exacte de $${cmd(f)}(${t.angle})$.`,
      e: L`Il manque une longueur, $${t[manque]}$ : le théorème de Pythagore la donne. ${calcul}. Alors $${cmd(f)}(${t.angle}) = \dfrac{${t[u]}}{${t[v]}} = \dfrac{${l[u]}}{${l[v]}}${pgcdN(l[u], l[v]) > 1 ? ` = ${Fr(rep)}` : ''}$.`
    };
  },
  'agr.mesure'() {
    const forme = R.ent(1, 3), k = Q.lire(R.choix(['2', '3', '0.5', '1.5', '4', '10'])), g = k.cmp(1) > 0 ? 'agrandie' : 'réduite';
    if (forme === 1) { const Lg = R.ent(2, 12), rep = k.fois(Lg); return { type: 'num', pieges: fautes(rep, [new Q(Lg).div(k), L`$${Lg}$ a été divisé par $${tq(k)}$. La figure est ${g} : la nouvelle longueur doit être plus ${k.cmp(1) > 0 ? 'grande' : 'petite'}.`], [k.plus(Lg), L`$k$ a été ajouté. Un agrandissement ou une réduction multiplie les longueurs.`], [k.fois(k).fois(Lg), L`La longueur a été multipliée par $k^2$ : cela convient à une aire, pas à une longueur.`], k.cmp(1) < 0 && [new Q(Lg).moins(k), L`$k$ a été soustrait. Une réduction multiplie les longueurs.`]), rep, forme: 'libre', unite: 'cm', q: L`Une figure est ${g} à l'échelle $k = ${tq(k)}$. Un segment de $${Lg}$ cm devient un segment de quelle longueur ?`, e: L`Les longueurs sont multipliées par $k$, ce qui donne $${Lg} \times ${tq(k)} = ${tq(rep)}$ cm.` }; }
    if (forme === 2) { const A = R.choix([4, 6, 8, 12, 20, 24, 36]), k2 = k.fois(k), rep = k2.fois(A); return { type: 'num', pieges: fautes(rep, [k.fois(A), L`L'aire a été multipliée par $k$. Or les deux dimensions de la figure sont multipliées par $k$ : l'aire l'est deux fois.`], [k.fois(2 * A), L`$k^2$, c'est $k \times k$, et non $2 \times k$.`], [k2.fois(k).fois(A), L`L'aire a été multipliée par $k^3$ : cela convient à un volume.`], [new Q(A).div(k2), L`L'aire a été divisée par $k^2$. La figure est ${g} : son aire doit être plus ${k.cmp(1) > 0 ? 'grande' : 'petite'}.`], [new Q(A).div(k), L`L'aire a été divisée par $k$. On la multiplie par $k^2$.`]), rep, forme: 'libre', unite: 'cm²', q: L`Une figure d'aire $${A}$ cm² est ${g} à l'échelle $k = ${tq(k)}$. Quelle est l'aire de la nouvelle figure ?`, e: L`Les aires sont multipliées par $k^2 = ${tq(k)}^2 = ${tq(k2)}$, ce qui donne $${A} \times ${tq(k2)} = ${tq(rep)}$ cm².` }; }
    const k3 = Q.lire(R.choix(['2', '3', '0.5'])), V = R.choix([8, 16, 24, 40, 64]), c = k3.puiss(3), rep = c.fois(V), g3 = k3.cmp(1) > 0 ? 'agrandi' : 'réduit';
    const pieges = fautes(rep, [k3.fois(V), L`Le volume a été multiplié par $k$. Or les trois dimensions du solide sont multipliées par $k$ : le volume l'est trois fois.`], [k3.fois(k3).fois(V), L`Le volume a été multiplié par $k^2$ : cela convient à une aire.`], [k3.fois(3 * V), L`$k^3$, c'est $k \times k \times k$, et non $3 \times k$.`], [new Q(V).div(c), L`Le volume a été divisé par $k^3$. Le solide est ${g3} : son volume doit être plus ${k3.cmp(1) > 0 ? 'grand' : 'petit'}.`], [new Q(V).div(k3), L`Le volume a été divisé par $k$. On le multiplie par $k^3$.`]);
    return { type: 'num', pieges, rep, forme: 'libre', unite: 'cm³', q: L`Un solide de volume $${V}$ cm³ est ${g3} à l'échelle $k = ${tq(k3)}$. Quel est le volume du nouveau solide ?`, e: L`Les volumes sont multipliés par $k^3 = ${tq(k3)}^3 = ${tq(c)}$, ce qui donne $${V} \times ${tq(c)} = ${tq(rep)}$ cm³.` };
  },
  'agr.rapport'() {
    const a = R.choix([4, 5, 6, 8, 10, 12]), k = Q.lire(R.choix(['2', '3', '0.5', '1.5', '2.5', '0.25'])), b = k.fois(a);
    if (!b.entier && !decimales(b)) return GEN['agr.rapport']();
    const grand = k.cmp(1) > 0, pieges = fautes(k,
      [new Q(1).div(k), L`Le rapport est pris à l'envers. Pour ${grand ? 'un agrandissement' : 'une réduction'}, $k$ est plus ${grand ? 'grand' : 'petit'} que $1$ : on divise la nouvelle longueur par l'ancienne.`],
      [b.moins(a).abs(), "C'est la différence des deux longueurs. Un rapport est un quotient."], [b.moins(a), "C'est la différence des deux longueurs. Un rapport est un quotient."],
      [b, "C'est la nouvelle longueur. Le rapport dit par combien l'ancienne a été multipliée."], [k.fois(k), L`C'est $k^2$, le rapport des aires. On demande celui des longueurs.`], [k.fois(100), 'C’est le rapport en pourcentage. On demande le nombre par lequel les longueurs sont multipliées.']);
    return { type: 'num', pieges, rep: k, forme: 'libre', q: L`Un segment de $${a}$ cm mesure $${tq(b)}$ cm sur une figure ${k.cmp(1) > 0 ? 'agrandie' : 'réduite'}. Quel est le rapport $k$ de ${k.cmp(1) > 0 ? "l'agrandissement" : 'la réduction'} ?`, e: L`$k = \dfrac{\text{nouvelle longueur}}{\text{longueur d'origine}} = \dfrac{${tq(b)}}{${a}} = ${tq(k)}$.` };
  },
  'tra.image'() {
    const type = R.choix(['axiale', 'centrale', 'translation']), { T, depart, image, leurres, tours } = scene(type, 3);
    const nums = R.melange([1, 2, 3, 4]), formes = [{ ...depart, t: 'F' }, ...[image, ...leurres].map((f, i) => ({ ...f, t: String(nums[i]) }))];
    const par = { axiale: L`la symétrie d'axe $(d)$`, centrale: L`la symétrie de centre $O$`, translation: L`la translation qui transforme $A$ en $B$` }[type];
    const e = {
      axiale: L`Chaque point et son image sont à la même distance de $(d)$, de part et d'autre : la figure se retourne comme dans un miroir. L'image de la figure F est la figure ${nums[0]}.`,
      centrale: L`$O$ est le milieu du segment qui joint chaque point à son image : la figure fait un demi-tour autour de $O$. L'image de la figure F est la figure ${nums[0]}.`,
      translation: type === 'translation' ? L`Pour aller de $A$ à $B$, on avance de ${trajet(T.dx, T.dy)}. Tous les points de la figure F font ce même trajet, sans tourner : on arrive sur la figure ${nums[0]}.` : ''
    }[type];
    const allure = {
      rien: 'Cette figure a glissé sans se retourner ni tourner.', demi: 'Cette figure a fait un demi-tour.',
      v: 'Cette figure est retournée comme dans un miroir vertical.', h: 'Cette figure est retournée comme dans un miroir horizontal.'
    }, attendu = {
      axiale: L`Par cette symétrie, la figure se retourne comme dans un miroir placé sur $(d)$.`, centrale: L`Par une symétrie centrale, la figure fait un demi-tour.`, translation: L`Par une translation, la figure garde la même orientation.`
    }[type], place = {
      axiale: L`Elle est bien retournée dans le bon sens, mais elle n'est pas à la même distance de $(d)$ que la figure F, juste en face d'elle.`, centrale: L`Elle a bien fait un demi-tour, mais $O$ n'est pas le milieu du segment qui joint un point de F à son image.`,
      translation: L`Elle garde bien la même orientation, mais le trajet depuis la figure F n'est pas celui qui mène de $A$ à $B$.`
    }[type];
    return { type: 'qcm', trier: true, pieges: ['', place, ...tours.slice(0, 2).map(k => `${allure[k]} ${attendu}`)], fig: { nom: 'quadrillage', formes, ...T.dessin }, q: `Quelle figure est l'image de la figure F par ${par} ?`, o: nums.map(k => `Figure ${k}`), e };
  },
  'tra.reconnaitre'() {
    const type = R.choix(['axiale', 'centrale', 'translation', 'quart']), { depart, image } = scene(type, 0);
    const NOM = { axiale: 'Une symétrie axiale', centrale: 'Une symétrie centrale', translation: 'Une translation', quart: 'Une rotation d’un quart de tour' };
    const e = {
      axiale: 'La figure est retournée, comme dans un miroir : on ne peut pas la superposer en la faisant glisser ou tourner. C’est une symétrie axiale.',
      centrale: 'La figure a fait un demi-tour, sans être retournée comme dans un miroir : c’est une symétrie centrale.',
      translation: 'La figure a glissé sans tourner ni se retourner : c’est une translation.',
      quart: 'La figure a tourné d’un quart de tour (90°), sans être retournée comme dans un miroir : c’est une rotation.'
    }[type];
    const ferait = { axiale: 'Une symétrie axiale retourne la figure, comme dans un miroir.', centrale: 'Une symétrie centrale fait faire un demi-tour à la figure.', translation: 'Une translation fait glisser la figure, sans la tourner ni la retourner.', quart: 'Un quart de tour couche ce qui était debout, sans retourner la figure.' };
    const ici = { axiale: 'Ici, la figure est retournée : on ne peut pas la superposer en la faisant seulement glisser ou tourner.', centrale: 'Ici, la figure a la tête en bas, sans être retournée comme dans un miroir.', translation: 'Ici, la figure garde exactement la même orientation.', quart: 'Ici, la figure a pivoté de 90°, dans un seul sens.' }[type];
    return { type: 'qcm', pieges: ['', ...Object.keys(NOM).filter(k => k !== type).map(k => `${ferait[k]} ${ici}`)], fig: { nom: 'quadrillage', formes: [{ ...depart, t: '1' }, { ...image, t: '2' }] }, q: 'Quelle transformation permet de passer de la figure 1 à la figure 2 ?', o: [NOM[type], ...Object.keys(NOM).filter(k => k !== type).map(k => NOM[k])], e };
  },
  'tra.coordonnees'() {
    let a, b; do { a = R.nz(-7, 7); b = R.nz(-7, 7); } while (Math.abs(a) === Math.abs(b));
    const C = (x, y) => L`$(${x}\,;\,${y})$`, cas = R.choix(['x', 'y', 'O']);
    const par = { x: "par rapport à l'axe des abscisses", y: "par rapport à l'axe des ordonnées", O: L`par rapport à l'origine $O$` }[cas];
    const s = { x: [a, -b], y: [-a, b], O: [-a, -b] }, e = {
      x: "le point passe de l'autre côté de l'axe des abscisses : l'abscisse ne change pas et l'ordonnée est remplacée par son opposé",
      y: "le point passe de l'autre côté de l'axe des ordonnées : l'ordonnée ne change pas et l'abscisse est remplacée par son opposé",
      O: "l'origine est le milieu du segment formé par le point et son image : les deux coordonnées sont remplacées par leurs opposés"
    }[cas];
    const axe = { x: "C'est le symétrique par rapport à l'axe des abscisses : seule l'ordonnée change de signe.", y: "C'est le symétrique par rapport à l'axe des ordonnées : seule l'abscisse change de signe.", O: L`C'est le symétrique par rapport à l'origine : les deux coordonnées changent de signe.` };
    return { type: 'qcm', pieges: ['', ...Object.keys(s).filter(k => k !== cas).map(k => axe[k]), "Les deux coordonnées ont été échangées. Une symétrie par rapport à un axe du repère ou à l'origine ne change que des signes."], q: L`Dans un repère orthogonal, $M$ a pour coordonnées ${C(a, b)}. Quelles sont les coordonnées de son symétrique ${par} ?`, o: [C(...s[cas]), ...Object.keys(s).filter(k => k !== cas).map(k => C(...s[k])), C(b, a)], e: `Ici, ${e}. On obtient ${C(...s[cas])}.` };
  },
  'tra.mesure'() {
    const [X, Y, Z] = R.choix(NOMS), t = R.choix(['une symétrie axiale', 'une symétrie centrale', 'une translation', 'une rotation']), quoi = R.choix(['longueur', 'angle', 'aire']);
    const c = R.ent(3, 9), g = c + R.ent(1, 4), an = R.ent(5, 17) * 5, aire = R.ent(4, 24);
    const debut = L`Le triangle $${X}'${Y}'${Z}'$ est l'image du triangle $${X}${Y}${Z}$ par ${t}.`, Garde = m => `${t.charAt(0).toUpperCase() + t.slice(1)} conserve ${m}`;
    if (quoi === 'longueur') return { type: 'num', pieges: fautes(c, [g, L`C'est la longueur de $[${X}${Z}]$, donc celle de $[${X}'${Z}']$. Associe chaque point à son image : $${X}'$ à $${X}$, $${Y}'$ à $${Y}$.`], [2 * c, `La longueur a doublé. Or ${t} n'agrandit pas les figures.`], [c + g, 'Les deux longueurs de l’énoncé ont été ajoutées. Une seule est utile ici.'], [g - c, 'Les deux longueurs de l’énoncé ont été soustraites. Une seule est utile ici.']), rep: new Q(c), forme: 'libre', unite: 'cm', q: L`${debut} On sait que $${X}${Y} = ${c}$ cm et $${X}${Z} = ${g}$ cm. Combien mesure $[${X}'${Y}']$ ?`, e: L`${Garde('les longueurs')} : $${X}'${Y}' = ${X}${Y} = ${c}$ cm.` };
    if (quoi === 'angle') return { type: 'num', pieges: fautes(an, [180 - an, L`C'est ce qui manque pour faire $180$ degrés. L'image d'un angle a la même mesure que lui.`], [360 - an, L`C'est ce qui manque pour faire un tour complet. L'image d'un angle a la même mesure que lui.`], [2 * an, `L'angle a doublé. Or ${t} ne déforme pas les figures.`], an < 90 && [90 - an, L`C'est ce qui manque pour faire un angle droit. L'image d'un angle a la même mesure que lui.`]), rep: new Q(an), forme: 'libre', q: L`${debut} L'angle $\widehat{${X}${Y}${Z}}$ mesure $${an}$°. Combien de degrés mesure l'angle $\widehat{${X}'${Y}'${Z}'}$ ?`, e: L`${Garde('les angles')} : $\widehat{${X}'${Y}'${Z}'}$ mesure aussi $${an}$°.` };
    return { type: 'num', pieges: fautes(aire, [2 * aire, `L'aire a doublé. Or ${t} n'agrandit pas les figures : c'est peut-être l'aire des deux triangles réunis.`], [new Q(aire, 2), `L'aire a été divisée par 2. Or ${t} ne réduit pas les figures.`], [aire * aire, "L'aire a été élevée au carré. Or les deux triangles sont superposables."]), rep: new Q(aire), forme: 'libre', unite: 'cm²', q: L`${debut} L'aire du triangle $${X}${Y}${Z}$ est $${aire}$ cm². Quelle est l'aire du triangle $${X}'${Y}'${Z}'$ ?`, e: L`${Garde('les aires')} : les deux triangles sont superposables, et l'aire est encore $${aire}$ cm².` };
  },
  'tra.rotation'() {
    const n = R.choix([4, 5, 6, 8]), S = 'MNPQRSTU'.slice(0, n).split(''), pas = 360 / n;
    const nom = { 4: 'un carré', 5: 'un pentagone régulier', 6: 'un hexagone régulier', 8: 'un octogone régulier' }[n], fig = { nom: 'polygone', n };
    const debut = L`$${S.join('')}$ est ${nom} de centre $O$.`, part = L`Les côtés sont tous égaux : ils partagent le tour complet autour de $O$ en ${n} angles de $360 \div ${n} = ${pas}$ degrés.`;
    if (R.vrai()) {
      const k = R.ent(1, Math.floor((n - 1) / 2)), rep = k * pas;
      const pieges = fautes(rep,
        [360 - rep, L`C'est l'angle dans l'autre sens. Suis le sens de la flèche, de $M$ à $${S[k]}$.`],
        [pas, L`C'est l'angle entre deux sommets voisins. De $M$ à $${S[k]}$, il faut en compter ${k}.`],
        [(k + 1) * pas, L`Ce sont les sommets qui ont été comptés, départ compris. Il faut compter les angles : de $M$ à $${S[k]}$, il y en a ${k}.`],
        [180 - pas, `C'est l'angle entre deux côtés du polygone. On demande l'angle au centre, entre deux rayons.`],
        [new Q(360, k), L`$360$ degrés a été divisé par le nombre de pas. Le tour complet se partage entre les ${n} sommets.`]);
      return { type: 'num', pieges, fig, rep: new Q(rep), forme: 'libre', q: L`${debut} Une rotation de centre $O$, dans le sens de la flèche, transforme $M$ en $${S[k]}$. Combien de degrés mesure son angle ?`, e: k === 1 ? L`${part} De $M$ à $${S[k]}$, il y en a un seul : l'angle mesure $${rep}$ degrés.` : L`${part} De $M$ à $${S[k]}$, il y en a ${k} : $${k} \times ${pas} = ${rep}$ degrés.` };
    }
    const k = R.ent(1, n > 4 ? 2 : 1), i = R.ent(1, n - 1), im = S[(i + k) % n], o = [im, ...R.melange(S.filter(x => x !== im)).slice(0, 3)];
    const erreur = x => { const j = (S.indexOf(x) - i + n) % n; return j === 0 ? L`C'est le point de départ lui-même. Une rotation de ${k * pas}° le déplace.` : j === n - k ? L`C'est la bonne distance, mais dans l'autre sens : suis la flèche.` : L`De $${S[i]}$ à $${x}$, dans le sens de la flèche, on tourne de ${j * pas}°, et non de ${k * pas}°.`; };
    return { type: 'qcm', trier: true, pieges: ['', ...o.slice(1).map(erreur)], fig, q: L`${debut} La rotation de centre $O$ et d'angle ${k * pas}°, dans le sens de la flèche, transforme $${S[i]}$ en quel point ?`, o: o.map(x => `$${x}$`), e: L`${part} Une rotation de ${k * pas}° fait donc avancer ${k > 1 ? `de ${k} sommets` : "d'un sommet"} dans le sens de la flèche : l'image de $${S[i]}$ est $${im}$.` };
  },
  'tra.homothetie'() {
    const k = Q.lire(R.choix(['2', '3', '4', '0.5', '-2', '-3', '-0.5'])), m = k.abs(), c = m.entier ? R.ent(2, 9) : 2 * R.ent(2, 9), rep = m.fois(c), aire = R.vrai(.35), [X, Y] = R.choix(NOMS);
    const neg = k.negatif ? L` (la longueur est toujours positive : le signe du rapport indique seulement que la figure passe de l'autre côté du centre)` : '';
    if (aire) { const A = R.choix([4, 8, 12, 20]), k2 = k.fois(k), r = k2.fois(A); return { type: 'num', pieges: fautes(r, [m.fois(A), L`L'aire a été multipliée par $${tq(m)}$, comme une longueur. Or les deux dimensions de la figure le sont : l'aire l'est deux fois.`], [k.fois(A), L`Une aire n'est jamais négative, et elle est multipliée par le carré du rapport.`], [k2.fois(A).neg(), L`Une aire n'est jamais négative : le carré de $${tq(k)}$ est positif.`], [m.fois(2 * A), L`$${Pa(k)}^2$, c'est $${Pa(k)} \times ${Pa(k)}$, et non le double.`], [new Q(A).div(k2), "L'aire a été divisée par le carré du rapport. On la multiplie."], [k2.fois(m).fois(A), "L'aire a été multipliée par le cube du rapport : cela convient à un volume."]), rep: r, forme: 'libre', unite: 'cm²', q: L`Une figure a une aire de $${A}$ cm². Quelle est l'aire de son image par une homothétie de rapport $${tq(k)}$ ?`, e: L`Les aires sont multipliées par le carré du rapport, $${Pa(k)}^2 = ${tq(k2)}$, ce qui donne $${A} \times ${tq(k2)} = ${tq(r)}$ cm².` }; }
    const pieges = fautes(rep, [k.fois(c), 'Une longueur n’est jamais négative : le signe du rapport indique seulement de quel côté du centre se trouve l’image.'], [new Q(c).div(m), L`La longueur a été divisée par $${tq(m)}$. On la multiplie.`], [new Q(c).plus(k), 'Le rapport a été ajouté à la longueur. Une homothétie multiplie les longueurs.'], [new Q(c).plus(m), 'Le rapport a été ajouté à la longueur. Une homothétie multiplie les longueurs.'], [m.fois(m).fois(c), 'La longueur a été multipliée par le carré du rapport : cela convient à une aire.'], [c, 'La longueur est restée la même. C’est vrai pour une symétrie ou une rotation, mais une homothétie agrandit ou réduit.']);
    return { type: 'num', pieges, rep, forme: 'libre', unite: 'cm', q: L`Une homothétie de rapport $${tq(k)}$ transforme $[${X}${Y}]$ en $[${X}'${Y}']$. On sait que $${X}${Y} = ${c}$ cm. Calcule $${X}'${Y}'$.`, e: L`Les longueurs sont multipliées par $${tq(m)}$${neg}, ce qui donne $${X}'${Y}' = ${c} \times ${tq(m)} = ${tq(rep)}$ cm.` };
  },
  'scr.polygone'() {
    const n = R.choix([3, 3, 4, 5, 6, 6, 8, 9, 10, 12]), a = 360 / n, nom = POLYGONES[n], t = R.ent(1, 5);
    const total = L`En faisant le tour de la figure, le lutin retrouve sa direction de départ : il a tourné de $360$° en tout.`;
    if (t <= 3) {
      const c = R.choix([40, 50, 60, 80]);
      return {
        type: 'num', rep: new Q(a), forme: 'libre', unite: '°', fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', n, [['avancer', c], ['droite', TROU]]]], dessins: [{ s: tracerPoly(n, a, c), dit: nom }] },
        q: `Ce script doit tracer ${nom}, en un seul tour. Par quel nombre faut-il remplacer les pointillés ?`,
        pieges: fautes(a,
          [180 - a, L`$${180 - a}$° est l'angle de la figure, entre deux côtés. Le lutin, lui, tourne de l'angle qui le fait passer de la direction d'un côté à celle du côté suivant.`],
          [360, L`$360$° est un tour complet : le lutin repartirait dans la même direction. Ces $360$° sont à partager entre les ${n} virages.`],
          [180 / n, L`C'est $180 \div ${n}$. Or, en faisant le tour de la figure, le lutin tourne de $360$° en tout.`],
          [90, L`Avec $90$°, les côtés formeraient des angles droits, comme dans un carré.`],
          [n, `${n} est le nombre de côtés. On cherche l'angle dont le lutin tourne après chaque côté.`],
          [180 * (n - 2), L`C'est la somme des angles du polygone. On cherche l'angle dont le lutin tourne après chaque côté.`]),
        essai: v => (v.cmp(0) > 0 ? L`Avec cet angle, le lutin tournerait de $${n} \times ${tq(v)} = ${tq(v.fois(n))}$ degrés en tout. Pour faire un seul tour, il faut $360$° en tout.` : ''),
        e: L`${total} Il tourne ${n} fois du même angle, donc de $360 \div ${n} = ${a}$ degrés.${n === 4 ? '' : L` L'angle entre deux côtés mesure, lui, $180 - ${a} = ${180 - a}$ degrés.`}`
      };
    }
    if (t === 4) return {
      type: 'num', rep: new Q(n), forme: 'entier', fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', TROU, [['avancer', 50], ['droite', a]]]] },
      q: 'Ce script doit tracer un polygone régulier, en un seul tour. Par quel nombre faut-il remplacer les pointillés ?',
      pieges: fautes(n,
        [a, L`$${a}$ est l'angle dont le lutin tourne, en degrés. On cherche le nombre de côtés, donc le nombre de virages.`],
        [n - 1, L`Avec ${n - 1} passages, il manque le dernier côté : la figure n'est pas fermée.`],
        [n + 1, `Avec ${n + 1} passages, le lutin repasse sur le premier côté.`],
        360 % (180 - a) === 0 && [360 / (180 - a), L`Cette réponse convient à un polygone dont les angles mesurent $${a}$°. Or $${a}$° est l'angle dont le lutin tourne : entre deux côtés, l'angle mesure $180 - ${a} = ${180 - a}$ degrés.`],
        180 % a === 0 && [180 / a, L`Après ${180 / a} passages, le lutin n'a tourné que de $180$° : c'est un demi-tour. Pour fermer la figure, il faut un tour complet.`]),
      essai: v => (v.entier && v.cmp(0) > 0 ? L`Avec ce nombre de passages, le lutin tournerait de $${tq(v)} \times ${a} = ${tq(v.fois(a))}$ degrés en tout. Pour faire un seul tour, il faut $360$° en tout.` : ''),
      e: L`${total} À chaque passage, il tourne de $${a}$°. Il faut donc $360 \div ${a} = ${n}$ passages. La figure est ${nom}.`
    };
    const c = R.ent(2, 9), P = n * c, rep = 10 * c;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', n, [['avancer', TROU], ['droite', a]]]] },
      q: L`Ce script doit tracer ${nom} de périmètre $${P}$ cm. À l'écran, 10 pas représentent 1 cm. Par quel nombre faut-il remplacer les pointillés ?`,
      pieges: fautes(rep,
        [c, L`$${c}$ cm est bien la longueur d'un côté, mais le bloc attend un nombre de pas : 1 cm correspond à 10 pas.`],
        [10 * P, `C'est le périmètre entier, en pas. À chaque passage, le lutin ne trace qu'un côté.`],
        [P, `C'est le périmètre en centimètres. Il faut la longueur d'un seul côté, en pas.`],
        [new Q(c, 10), `La longueur d'un côté a été divisée par 10. Or 1 cm correspond à 10 pas : il faut multiplier.`]),
      e: L`La boucle trace ${n} côtés de même longueur. Chacun mesure $${P} \div ${n} = ${c}$ cm, soit $${c} \times 10 = ${rep}$ pas.`
    };
  },
  'scr.figure'() {
    const [s, dit, e, autres] = R.choix(TRACES)(), T = [[s, dit], ...autres], ordre = R.melange([0, 1, 2, 3]), num = i => ordre.indexOf(i) + 1;
    return {
      type: 'qcm', trier: true, fig: { nom: 'script', s: [['drapeau'], ['stylo'], ...s], dessins: ordre.map(i => ({ s: T[i][0], dit: T[i][1] })) },
      q: 'Quelle figure ce script trace-t-il ? Le lutin part du point marqué, tourné vers la droite.',
      o: T.map((_, i) => `Figure ${num(i)}`), pieges: ['', ...autres.map(x => x[2])], e: `${e} C'est la figure ${num(0)}.`
    };
  },
  'scr.deplacement'() {
    const d = (a, b) => 10 * R.nz(a, b), boucle = R.vrai(); let s, x, y, x0, y0, pieges, e;
    const champs = (u, v) => [{ rep: new Q(u), forme: 'libre', court: true, nom: 'Abscisse' }, { rep: new Q(v), forme: 'libre', court: true, nom: 'Ordonnée' }], ech = L`Les deux coordonnées sont échangées : l'abscisse $x$, sur l'axe horizontal, s'écrit en premier.`;
    if (boucle) {
      const n = R.ent(3, 5); let dx, dy; do { x0 = d(-6, 6); y0 = d(-6, 6); dx = d(-3, 3); dy = d(-3, 3); x = x0 + n * dx; y = y0 + n * dy; } while (x === y || Math.abs(dx) === Math.abs(dy));
      s = [['drapeau'], ['aller', x0, y0], ['repeter', n, [['ajouterX', dx], ['ajouterY', dy]]]];
      pieges = [
        [[x0 + dx, y0 + dy], `C'est la position après un seul passage. La boucle en fait ${n}.`],
        [[n * dx, n * dy], L`C'est le déplacement total. Il faut l'ajouter à la position de départ, $(${x0}\,;${y0})$.`],
        [[x0 + (n - 1) * dx, y0 + (n - 1) * dy], `C'est la position après ${n - 1} passages. Il en manque un.`],
        [[x0 + (n + 1) * dx, y0 + (n + 1) * dy], `Il y a un passage de trop. La position de départ n'en est pas un.`],
        [[x0 + n * dx, y0 + dy], `Les deux instructions sont dans la boucle : la seconde est répétée ${n} fois, elle aussi.`],
        [[dx, dy], `« Ajouter » ne remplace pas la valeur : on ajoute à la position précédente, à chaque passage.`],
        [[y, x], ech]];
      const pas = (u, k) => Array.from({ length: n + 1 }, (_, i) => u + i * k);
      e = L`À chaque passage, on ajoute $${dx}$ à $x$ et $${dy}$ à $y$. Pour $x$, on obtient ${suivre(pas(x0, dx))} ; pour $y$, ${suivre(pas(y0, dy))}. Le lutin s'arrête au point de coordonnées $(${x}\,;${y})$.`;
    } else {
      const h = R.choix([90, 0]), droite = R.vrai(), VERS = { 0: [0, 1, 'vers le haut'], 90: [1, 0, 'vers la droite'], 180: [0, -1, 'vers le bas'], 270: [-1, 0, 'vers la gauche'] }; let p, q;
      const fin = (h1, h2) => [x0 + p * VERS[h1][0] + q * VERS[h2][0], y0 + p * VERS[h1][1] + q * VERS[h2][1]], k = (h + (droite ? 90 : 270)) % 360;
      do { x0 = d(-6, 6); y0 = d(-6, 6); p = 10 * R.ent(2, 9); q = 10 * R.ent(2, 9); [x, y] = fin(h, k); } while (p === q || x === y);
      s = [['drapeau'], ['aller', x0, y0], ['orienter', h], ['avancer', p], [droite ? 'droite' : 'gauche', 90], ['avancer', q]];
      const h2 = 90 - h, k2 = (h2 + (droite ? 90 : 270)) % 360, inv = (k + 180) % 360;
      pieges = [
        [fin(h, inv), L`Le virage est ${droite ? 'à droite' : 'à gauche'} pour le lutin, qui est tourné ${VERS[h][2]}. Il repart donc ${VERS[k][2]}.`],
        [fin(h, h), 'Le virage est oublié : après avoir tourné, le lutin n’avance plus dans la même direction.'],
        [fin(h2, k2), L`Dans Scratch, l'orientation $0$ est vers le haut et $90$ vers la droite. Ici, le lutin part ${VERS[h][2]}.`],
        [[x - x0, y - y0], L`C'est le déplacement total. Il faut l'ajouter à la position de départ, $(${x0}\,;${y0})$.`],
        [[x0 + p * VERS[h][0], y0 + p * VERS[h][1]], `C'est la position avant le virage. Il reste à avancer de ${q} pas.`],
        [[y, x], ech]];
      e = L`Le lutin part du point $(${x0}\,;${y0})$, tourné ${VERS[h][2]}. Il avance de ${p} pas et arrive en $(${x0 + p * VERS[h][0]}\,;${y0 + p * VERS[h][1]})$. Il tourne d'un quart de tour ${droite ? 'à droite' : 'à gauche'}, puis avance de ${q} pas ${VERS[k][2]} : il s'arrête au point $(${x}\,;${y})$.`;
    }
    return {
      type: 'gabarit', fig: { nom: 'script', s }, q: `Quelles sont les coordonnées du lutin à la fin de ce script ?${boucle ? '' : L` Rappel : l'orientation $90$ est vers la droite, l'orientation $0$ est vers le haut.`}`,
      gabarit: '<span class="g-par">(</span>[[0]]<span class="g-par">;</span>[[1]]<span class="g-par">)</span>', champs: champs(x, y), repTex: L`(${x}\,;${y})`, pieges: fautes([x, y], ...pieges), e
    };
  },
  'scr.affectation'() {
    const t = R.ent(1, 3), [A, B] = R.choix([['A', 'B'], ['a', 'b'], ['n', 'p']]), v = R.choix(['score', 'total', 'points']); let a, b, c, k; const q = 'Quel nombre le lutin dit-il ?';
    if (t === 1) {
      do { a = R.ent(2, 12); k = R.ent(2, 9); c = R.ent(2, 20); } while (c === a || c === a + k);
      return { type: 'num', rep: new Q(a + k), forme: 'entier', q, fig: { nom: 'script', s: [['drapeau'], ['mettre', A, a], ['mettre', B, ['+', A, k]], ['mettre', A, c], ['dire', B]] },
        pieges: fautes(a + k,
          [c + k, L`« ${B} » a été recalculée après le changement de « ${A} ». Or le script calcule $${a} + ${k}$ une fois, au moment où il lit l'instruction : ensuite, « ${B} » ne change plus.`],
          [c, `C'est la valeur de « ${A} » à la fin. Le lutin dit celle de « ${B} ».`], [a, `C'est la première valeur de « ${A} ». Le lutin dit celle de « ${B} ».`], [k, `Il manque la valeur de « ${A} » dans la somme.`]),
        e: L`On exécute les instructions dans l'ordre. « ${A} » vaut $${a}$, donc « ${B} » reçoit $${a} + ${k} = ${a + k}$. Ensuite « ${A} » change, mais « ${B} » garde sa valeur : une variable ne change que lorsqu'une instruction la modifie.` };
    }
    if (t === 2) {
      do { a = R.ent(2, 15); b = R.ent(2, 9); c = R.ent(2, 15); k = R.ent(2, 9); } while (a === c || b === k || a + b === c);
      return { type: 'num', rep: new Q(c + k), forme: 'entier', q, fig: { nom: 'script', s: [['drapeau'], ['mettre', v, a], ['ajouter', v, b], ['mettre', v, c], ['ajouter', v, k], ['dire', v]] },
        pieges: fautes(c + k,
          [a + b + c + k, L`Tout a été ajouté. Or « mettre ${v} à ${c} » remplace la valeur précédente : elle est effacée.`],
          [a + b + k, `L'instruction « mettre ${v} à ${c} » a été oubliée. Elle remplace la valeur précédente.`],
          [c, `Il reste une instruction : « ajouter ${k} à ${v} ».`], [k, `« Ajouter ${k} » ne remplace pas la valeur : le nombre s'ajoute à celui qui est déjà dans la variable.`], [a + b, `C'est la valeur de « ${v} » avant le second « mettre ».`]),
        e: L`« Mettre » remplace la valeur, « ajouter » l'augmente. Les valeurs de « ${v} » sont ${suivre([a, a + b, c, c + k])}.` };
    }
    do { a = R.ent(5, 20); b = R.ent(2, 9); } while (a <= b || a === 2 * b);
    return { type: 'num', rep: new Q(a), forme: 'entier', q, fig: { nom: 'script', s: [['drapeau'], ['mettre', A, a], ['mettre', B, b], ['mettre', A, ['+', A, B]], ['mettre', B, ['-', A, B]], ['dire', B]] },
      pieges: fautes(a,
        [a - b, L`C'est $${a} - ${b}$, avec l'ancienne valeur de « ${A} ». Au moment de la soustraction, « ${A} » vaut $${a} + ${b} = ${a + b}$.`],
        [a + b, `C'est la valeur de « ${A} » à la fin. Le lutin dit celle de « ${B} ».`], [b, `C'est la première valeur de « ${B} ». Elle est remplacée par la dernière instruction « mettre ».`]),
      e: L`« ${A} » vaut $${a}$ et « ${B} » vaut $${b}$. Puis « ${A} » reçoit $${a} + ${b} = ${a + b}$. Enfin « ${B} » reçoit $${a + b} - ${b} = ${a}$ : on utilise toujours les valeurs du moment.` };
  },
  'scr.boucle'() {
    const t = R.ent(1, 4), v = R.choix(['score', 'total', 'nombre']), n = t === 1 || t === 4 ? R.ent(3, 6) : R.ent(3, 4); let a, k, c, corps, apres = [], suite, pieges, dit;
    if (t === 1) {
      do { a = R.ent(2, 12); k = R.ent(2, 9); } while (a === k); corps = [['ajouter', v, k]]; suite = i => a + i * k; dit = L`À chaque passage, on ajoute $${k}$`;
      pieges = [[n * k, L`La valeur de départ, $${a}$, est oubliée.`], [n * (a + k), `L'instruction « mettre ${v} à ${a} » est avant la boucle : elle n'est exécutée qu'une fois.`], [k, `« Ajouter » ne remplace pas la valeur : le nombre s'ajoute à celui qui est déjà dans la variable.`], [a + n, L`On a ajouté $1$ à chaque passage. Le script ajoute $${k}$.`]];
    } else if (t === 2) {
      a = R.ent(2, 5); k = R.choix([2, 2, 3]); corps = [['mettre', v, ['*', v, k]]]; suite = i => a * k ** i; dit = L`À chaque passage, on multiplie par $${k}$`;
      pieges = [[a * k * n, L`Multiplier ${n} fois par $${k}$, ce n'est pas multiplier par $${n * k}$ : chaque passage part du résultat précédent.`], [a + n * k, L`Le symbole * désigne une multiplication, pas une addition : la valeur est multipliée par $${k}$ à chaque passage.`], [k ** n, L`La valeur de départ, $${a}$, est oubliée.`]];
    } else if (t === 3) {
      a = R.ent(1, 5); c = R.nz(-3, 5); corps = [['mettre', v, ['*', v, 2]], ['ajouter', v, c]]; suite = i => { let x = a; for (let j = 0; j < i; j++) x = 2 * x + c; return x; }; dit = L`À chaque passage, on multiplie par $2$, puis on ajoute $${c}$`;
      pieges = [[a * 2 ** n + n * c, `La première instruction a été répétée ${n} fois, puis la seconde ${n} fois. Or chaque passage exécute les deux, dans l'ordre, avant de recommencer.`], [a * 2 ** n + c, 'La seconde instruction est dans la boucle, elle aussi : elle est exécutée à chaque passage.'],
        [Array.from({ length: n }).reduce(x => 2 * (x + c), a), L`Les deux instructions ont été échangées : on multiplie d'abord, on ajoute $${c}$ ensuite.`]];
    } else {
      do { a = R.ent(2, 12); k = R.ent(2, 9); c = R.ent(2, 20); } while (a === k || c === k || c === a); corps = [['ajouter', v, k]]; apres = [['ajouter', v, c]]; suite = i => a + i * k; dit = L`À chaque passage, on ajoute $${k}$`;
      pieges = [[a + n * (k + c), L`« Ajouter ${c} à ${v} » est placée après la boucle, pas dedans : elle n'est exécutée qu'une fois, à la fin.`], [a + n * k, `Il reste une instruction après la boucle : « ajouter ${c} à ${v} ».`], [n * k + c, L`La valeur de départ, $${a}$, est oubliée.`]];
    }
    const fin = c && t === 4 ? c : 0, rep = suite(n) + fin;
    return { type: 'num', rep: new Q(rep), forme: 'entier', q: 'Quel nombre le lutin dit-il ?', fig: { nom: 'script', s: [['drapeau'], ['mettre', v, a], ['repeter', n, corps], ...apres, ['dire', v]] },
      pieges: fautes(rep, ...pieges,
        [suite(1) + fin, `${t === 3 ? 'Les instructions de la boucle n’ont été exécutées' : 'L’instruction de la boucle n’a été exécutée'} qu'une fois. La boucle fait ${n} passages.`],
        [suite(n - 1) + fin, `C'est ce que l'on obtient avec ${n - 1} passages. Il en manque un.`], [suite(n + 1) + fin, `Il y a un passage de trop. La valeur de départ n'en est pas un.`]),
      e: L`${dit}. En ${n} passages, les valeurs de « ${v} » sont ${suivre(Array.from({ length: n + 1 }, (_, i) => suite(i)))}.${fin ? L` Après la boucle, on ajoute $${c}$, une seule fois : $${suite(n)} + ${c} = ${rep}$.` : ` Le lutin dit la dernière, $${rep}$.`}` };
  },
  'scr.jusqua'() {
    const v = R.choix(['n', 'x', 'a']), double = R.vrai(.35), compte = R.vrai(.3), a = double ? R.ent(1, 6) : R.ent(1, 12), k = double ? 2 : R.ent(3, 9), suite = i => (double ? a * 2 ** i : a + i * k); let j = R.ent(3, double ? 5 : 6);
    /* M est choisi pour que la boucle fasse j passages ; une fois sur trois, la valeur précédente est exactement M. */
    const bas = suite(j - 1), M = R.vrai(.35) ? bas : R.ent(bas, suite(j) - 1), val = suite(j), rep = compte ? j : val, egal = M === bas;
    const avant = egal ? L`Quand « ${v} » vaut $${M}$, la condition « $${M} > ${M}$ » est fausse : un nombre n'est pas plus grand que lui-même. La boucle fait donc encore un passage.` : L`Quand « ${v} » vaut $${bas}$, la condition n'est pas encore vraie : la boucle fait encore un passage.`;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', q: compte ? 'Combien de fois les instructions de la boucle sont-elles exécutées ?' : 'Quel nombre le lutin dit-il ?',
      fig: { nom: 'script', s: [['drapeau'], ['mettre', v, a], ['jusqua', ['>', v, M], [double ? ['mettre', v, ['*', v, 2]] : ['ajouter', v, k]]], ['dire', v]] },
      pieges: compte
        ? fautes(j, [j - 1, avant], [j + 1, 'La valeur de départ a été comptée. Un passage, c’est une exécution de l’instruction placée dans la boucle.'], [val, `C'est la valeur de « ${v} » à la fin. On demande le nombre de passages.`], [M, L`$${M}$ est le nombre de la condition. La boucle s'arrête dès que « ${v} » le dépasse.`], !double && M % k === 0 && [M / k, L`On a cherché combien de fois $${k}$ il y a dans $${M}$. Or « ${v} » ne part pas de $0$ et doit dépasser $${M}$.`])
        : fautes(val, [bas, avant], [M, L`« ${v} » ne prend pas la valeur $${M}$ : elle ${double ? 'double' : L`augmente de $${k}$`} à chaque passage, et la boucle s'arrête quand elle dépasse $${M}$.`],
          [M + 1, L`$${M + 1}$ est bien plus grand que $${M}$, mais « ${v} » ne prend pas cette valeur : elle ${double ? 'double' : L`augmente de $${k}$`} à chaque passage.`],
          [suite(j + 1), L`Il y a un passage de trop. Dès que « ${v} » vaut $${val}$, la condition est vraie et la boucle s'arrête.`], [a, L`La condition n'est pas vraie au départ, puisque $${a}$ ne dépasse pas $${M}$ : la boucle commence donc.`], [suite(1), 'L’instruction de la boucle n’a été exécutée qu’une fois. Elle est répétée jusqu’à ce que la condition devienne vraie.']),
      e: L`Les valeurs de « ${v} » sont ${suivre(Array.from({ length: j + 1 }, (_, i) => suite(i)))}. Avant chaque passage, le script teste la condition.${egal ? L` Quand « ${v} » vaut $${M}$, elle est fausse, car $${M}$ n'est pas strictement plus grand que $${M}$.` : ''} Elle devient vraie quand « ${v} » vaut $${val}$, le premier nombre de la suite qui dépasse $${M}$.${compte ? L` Il a fallu $${j}$ passages.` : ''}`
    };
  },
  'scr.si'() {
    const t = R.ent(1, 3);
    if (t === 1) {
      const [dem, op, s, oui, non] = R.choix([['Quel âge as-tu ?', '<', 12, 'Tarif réduit', 'Plein tarif'], ['Combien de points as-tu ?', '>', 50, 'Gagné', 'Perdu'], ['Quelle est la température ?', '<', 0, 'Il gèle', 'Il ne gèle pas'], ['Combien de livres prends-tu ?', '>', 4, 'C’est trop', 'D’accord']]);
      const v = R.vrai(.5) ? s : s + R.nz(-3, 3), vrai = op === '<' ? v < s : v > s, bon = vrai ? oui : non, autre = vrai ? non : oui, test = L`« $${v} ${op} ${s}$ »`, partie = vrai ? 'alors' : 'sinon';
      const pourquoi = v === s ? L`La condition ${test} est fausse : un nombre n'est pas ${op === '<' ? 'plus petit' : 'plus grand'} que lui-même.` : L`La condition ${test} est ${vrai ? 'vraie' : 'fausse'}.`;
      return { type: 'qcm', q: L`L'utilisateur répond $${v}$. Que dit le lutin ?`, fig: { nom: 'script', s: [['drapeau'], ['demander', dem], ['si', [op, 'réponse', s], [['dire', { t: oui }]], [['dire', { t: non }]]]] },
        o: [`« ${bon} »`, `« ${autre} »`, `« ${oui} », puis « ${non} »`, 'Il ne dit rien.'],
        pieges: ['', `${pourquoi} C'est donc la partie « ${partie} » qui est exécutée.`, 'Avec « si… alors… sinon », une seule des deux parties est exécutée, jamais les deux.', vrai ? 'La condition est vraie : la partie « alors » est exécutée.' : 'Quand la condition est fausse, le script ne s’arrête pas : il exécute la partie « sinon ».'],
        e: `${pourquoi} Le script exécute donc la partie « ${partie} » et le lutin dit « ${bon} ».` };
    }
    const v = R.choix(['score', 'prix', 'total']);
    if (t === 2) {
      const s = 5 * R.ent(2, 10), k = R.ent(2, 9), m = R.ent(2, 3), x = R.vrai(.25) ? s : s + R.nz(-6, 9), vrai = x > s, y = vrai ? x - k : x, rep = y * m;
      return { type: 'num', rep: new Q(rep), forme: 'entier', q: L`L'utilisateur répond $${x}$. Quel nombre le lutin dit-il ?`, fig: { nom: 'script', s: [['drapeau'], ['demander', 'Choisis un nombre.'], ['mettre', v, 'réponse'], ['si', ['>', v, s], [['ajouter', v, -k]]], ['mettre', v, ['*', v, m]], ['dire', v]] },
        pieges: fautes(rep,
          [(vrai ? x : x - k) * m, vrai ? L`$${x} > ${s}$ est vrai : l'instruction placée dans le « si » est exécutée.` : x === s ? L`« $${x} > ${s}$ » est faux : un nombre n'est pas plus grand que lui-même. L'instruction placée dans le « si » n'est donc pas exécutée.` : L`« $${x} > ${s}$ » est faux : l'instruction placée dans le « si » n'est pas exécutée.`],
          [y, L`La multiplication est placée après le bloc « si » : elle est exécutée dans tous les cas.`],
          vrai && [x - k * m, L`Seul $${k}$ a été multiplié par $${m}$. On multiplie la valeur du moment, $${y}$.`], vrai && [(x + k) * m, L`« Ajouter ${-k} » revient à soustraire $${k}$.`]),
        e: L`« ${v} » vaut $${x}$. La condition « $${x} > ${s}$ » est ${vrai ? L`vraie : on ajoute $${-k}$, et « ${v} » vaut $${y}$` : `fausse : l'instruction du « si » est sautée`}. Le script continue ensuite dans tous les cas : $${y} \times ${m} = ${rep}$.` };
    }
    let s1, s2, k, x; do { s1 = 10 * R.ent(1, 4); k = R.ent(3, 9); x = s1 + R.ent(1, k - 1); s2 = s1; } while (x - k >= s2);
    const y = x - k, rep = 2 * y;
    return { type: 'num', rep: new Q(rep), forme: 'entier', q: L`L'utilisateur répond $${x}$. Quel nombre le lutin dit-il ?`, fig: { nom: 'script', s: [['drapeau'], ['demander', 'Choisis un nombre.'], ['mettre', v, 'réponse'], ['si', ['>', v, s1], [['ajouter', v, -k]]], ['si', ['<', v, s2], [['mettre', v, ['*', v, 2]]]], ['dire', v]] },
      pieges: fautes(rep,
        [y, L`Le second « si » est testé avec la nouvelle valeur, $${y}$, et non avec $${x}$. Or « $${y} < ${s2}$ » est vrai.`], [2 * x, L`$${x} > ${s1}$ est vrai : la première instruction est exécutée, elle aussi.`], [x, L`Aucune des deux instructions n'a été exécutée. Or « $${x} > ${s1}$ » est vrai.`], [x - 2 * k, L`Seul $${k}$ a été doublé. On double la valeur du moment, $${y}$.`]),
      e: L`« ${v} » vaut $${x}$, et « $${x} > ${s1}$ » est vrai : on ajoute $${-k}$, donc « ${v} » vaut $${y}$. Le second « si » teste cette nouvelle valeur : « $${y} < ${s2}$ » est vrai, donc on multiplie par 2. Le lutin dit $${rep}$.` };
  },
  'scr.calcul'() {
    const t = R.ent(1, 5), N = R.choix(['n', 'nombre', 'valeur']), dem = ['demander', 'Choisis un nombre.'], a = R.ent(2, 9), b = R.ent(2, 5); let s, res, liste, chaine;
    if (t === 5) {
      const k = R.ent(2, 9), rep = -k;
      return { type: 'num', rep: new Q(rep), forme: 'entier', q: `Voici un programme de calcul :<ol class="programme"><li>Choisir un nombre.</li><li>Soustraire ${k}.</li><li>Multiplier le résultat par ${b}.</li></ol>Par quel nombre faut-il remplacer les pointillés pour que le script fasse ce calcul ?`,
        fig: { nom: 'script', s: [['drapeau'], dem, ['mettre', N, 'réponse'], ['ajouter', N, TROU], ['mettre', N, ['*', N, b]], ['dire', N]] },
        pieges: fautes(rep, [k, L`Avec $${k}$, le script ajouterait $${k}$ au lieu de le soustraire.`], [b, L`$${b}$ est le nombre par lequel on multiplie, à l'instruction suivante.`], [-b, L`C'est la soustraction de $${k}$ qu'il faut traduire. $${b}$ sert à l'instruction suivante.`]),
        e: L`Scratch n'a pas de bloc « soustraire à une variable ». On utilise le fait que soustraire $${k}$ revient à ajouter son opposé, $${rep}$.` };
    }
    if (t === 1) {
      const c = R.ent(2, 4), d = R.nz(-9, 9); s = [['mettre', N, ['*', 'réponse', b]], ['ajouter', N, d], ['mettre', N, ['*', N, c]], ['dire', N]]; res = [c * d, b * c]; chaine = L`$${c}(${lin(b, d)}) = ${polyTex(res)}$`;
      liste = [[[d, b * c], L`Seul le premier terme a été multiplié par $${c}$. La dernière multiplication porte sur toute la valeur de « ${N} ».`], [[c * d, b], L`Seul $${d}$ a été multiplié par $${c}$. La dernière multiplication porte sur toute la valeur de « ${N} ».`], [[d, b], L`Il manque la dernière multiplication, par $${c}$.`], [[b * c * d, b * c], L`$${d}$ est ajouté après la multiplication par $${b}$ : il n'est multiplié que par $${c}$.`]];
    } else if (t === 2) {
      s = [['dire', ['*', ['+', 'réponse', a], b]]]; res = [a * b, b]; chaine = L`$${b}(x + ${a}) = ${polyTex(res)}$`;
      liste = [[[a * b, 1], L`Seul $${a}$ a été multiplié par $${b}$, comme dans une écriture sans parenthèses. Or un bloc placé dans un autre se calcule en premier : c'est toute la somme que l'on multiplie.`], [[a, b], L`Seul le nombre de départ a été multiplié par $${b}$. Or c'est toute la somme que l'on multiplie : le bloc intérieur se calcule en premier.`], [[a, 1], L`Il manque la multiplication par $${b}$.`], [[a + b, 1], `Le symbole * désigne une multiplication, pas une addition.`]];
    } else if (t === 3) {
      let k; do { k = R.ent(2, 9); } while (k === a); s = [['mettre', 'A', ['+', 'réponse', a]], ['mettre', 'B', ['-', 'réponse', k]], ['dire', ['*', 'A', 'B']]]; res = [-a * k, a - k, 1]; chaine = L`$(x + ${a})(x - ${k}) = ${polyTex(res)}$`;
      liste = [[[-a * k, 0, 1], 'Il manque deux produits : chaque terme de la première parenthèse multiplie chaque terme de la seconde.'], [[a * k, a - k, 1], L`Le dernier produit est $${a} \times (-${k})$ : il est négatif.`], [[-a * k, k - a, 1], L`Le terme en $x$ a le mauvais signe : il vient de $-${k}x + ${a}x$.`], [[-a * k, a + k, 1], L`Le terme en $x$ vient de $-${k}x + ${a}x$ : l'un des deux est négatif.`], [[a - k, 2], 'Les deux valeurs ont été ajoutées. Le symbole * désigne une multiplication.']];
    } else {
      s = [['mettre', N, ['+', 'réponse', a]], ['mettre', N, ['*', N, 'réponse']], ['dire', N]]; res = [0, a, 1]; chaine = L`$(x + ${a}) \times x = ${polyTex(res)}$`;
      liste = [[[a * a, 2 * a, 1], `« réponse » a été remplacée par la valeur de « ${N} ». Or « réponse » garde toujours le nombre choisi au départ.`], [[a, 0, 1], L`Seul le nombre de départ a été multiplié. Or « ${N} » vaut toute la somme : il faut des parenthèses.`], [[0, a], L`$x \times x$ est un terme en $x^2$, et il manque.`], [[a, 2], 'La dernière opération est une multiplication, pas une addition.'], [[a, 1], `Il manque la dernière étape : multiplier par « réponse ».`]];
    }
    const fig = { nom: 'script', s: [['drapeau'], dem, ...s] };
    if (R.vrai(.4)) {
      let x; do { x = R.nz(-5, 10); } while (t === 3 && (x === -a)); const rep = evaluerPoly(res, x);
      const calcul = { 1: () => { const c = s[2][2][2], d = s[1][2], u = x * b; return L`« ${N} » vaut $${Pa(x)} \times ${b} = ${u}$, puis $${u + d}$ quand on ajoute $${d}$. Enfin, $${Pa(u + d)} \times ${c} = ${rep}$.`; }, 2: () => L`Le bloc intérieur se calcule en premier : $${x} + ${a} = ${x + a}$. Puis $${Pa(x + a)} \times ${b} = ${rep}$.`, 3: () => { const k = s[1][2][2]; return L`« A » vaut $${x} + ${a} = ${x + a}$ et « B » vaut $${x} - ${k} = ${x - k}$. Le lutin dit leur produit, $${Pa(x + a)} \times ${Pa(x - k)} = ${rep}$.`; }, 4: () => L`« ${N} » vaut $${x} + ${a} = ${x + a}$. On multiplie cette valeur par « réponse », qui vaut toujours $${x}$, et on obtient $${Pa(x + a)} \times ${Pa(x)} = ${rep}$.` }[t]();
      /* Ici, on ne garde que les textes qui parlent du script : les erreurs de calcul littéral n'ont pas de sens avec un nombre. */
      return { type: 'num', rep: new Q(rep), forme: 'entier', q: L`L'utilisateur répond $${x}$. Quel nombre le lutin dit-il ?`, fig, pieges: fautes(rep, ...(t === 3 ? [[2 * x + a - s[1][2][2], 'Les deux valeurs ont été ajoutées. Le symbole * désigne une multiplication.'], [x + a, 'C’est la valeur de « A ». Le lutin dit le produit de « A » par « B ».'], [x - s[1][2][2], 'C’est la valeur de « B ». Le lutin dit le produit de « A » par « B ».']] : liste.filter(([, u]) => !u.includes('$x')).map(([p, u]) => [evaluerPoly(p, x), u]))), e: calcul };
    }
    return { type: 'expr', forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q: L`L'utilisateur répond un nombre $x$. Exprime en fonction de $x$ le nombre que dit le lutin, sous forme développée et réduite.`, fig, pieges: fautes(polyTxt(res), ...liste.map(([p, u]) => [polyTxt(p), u])), e: L`En suivant le script avec $x$, on obtient ${chaine}.` };
  },
  'scr.hasard'() {
    const zero = R.vrai(.3), n = zero ? 10 : R.choix([6, 6, 8, 10, 12, 20]), min = zero ? 0 : 1, max = zero ? 9 : n, op = R.choix(['=', '>', '>', '<', '<']); let k;
    do { k = R.ent(min + (op === '=' ? 0 : 1), max - 1); } while (op !== '=' && k === min);
    const V = Array.from({ length: n }, (_, i) => min + i), fav = V.filter(x => (op === '=' ? x === k : op === '>' ? x > k : x < k)), f = fav.length, rep = new Q(f, n);
    const issues = L`Il y a $${n}$ nombres entiers de $${min}$ à $${max}$, tous également probables`, liste = f > 4 ? L`$${fav[0]}, ${fav[1]}, \ldots, ${fav[f - 1]}$` : `$${fav.join(', ')}$`;
    return {
      type: 'num', rep, forme: 'libre', q: 'Quelle est la probabilité que le lutin dise « Gagné » ?', fig: { nom: 'script', s: [['drapeau'], ['mettre', 'tirage', ['alea', min, max]], ['si', [op, 'tirage', k], [['dire', { t: 'Gagné' }]], [['dire', { t: 'Perdu' }]]]] },
      pieges: fautes(rep,
        op !== '=' && [new Q(f + 1, n), L`Le nombre $${k}$ a été compté parmi les gagnants. Or « $${k} ${op} ${k}$ » est faux : un nombre n'est pas plus ${op === '>' ? 'grand' : 'petit'} que lui-même.`],
        [new Q(n - f, n), 'C’est la probabilité que le lutin dise « Perdu ».'],
        zero && [new Q(f, 9), L`De $0$ à $9$, il y a $10$ nombres et non $9$ : le $0$ compte aussi.`],
        [f, `C'est le nombre de tirages gagnants. Une probabilité est comprise entre 0 et 1 : il faut le diviser par le nombre de tirages possibles.`],
        [new Q(1, 2), 'Il y a bien deux résultats, « Gagné » et « Perdu », mais ils n’ont pas la même probabilité : compte les nombres qui font gagner.'],
        op === '=' && k > 1 && [new Q(k, n), L`$${k}$ est le nombre à tirer, pas le nombre de tirages gagnants. Il n'y en a qu'un.`],
        [new Q(1, n), L`C'est la probabilité de tirer un nombre donné. Ici, plusieurs nombres font gagner.`]),
      e: L`${issues}. ${f > 1 ? L`Ceux qui font gagner sont ${liste} : il y en a $${f}$` : L`Un seul fait gagner, ${liste}`}. La probabilité est donc $${L`\dfrac{${f}}{${n}}`}$${Number(rep.d) !== n ? `, soit $${Fr(rep)}$` : ''}.`
    };
  },
  'scr.motif'() {
    const [bloc, m, motif, Motif] = R.choix([['carré', 4, 'le carré', 'un carré'], ['triangle', 3, 'le triangle', 'un triangle équilatéral']]), n = R.choix([3, 4, 5, 6, 8, 9, 10, 12].filter(x => x !== m)), a = 360 / n, r = 360 / m, def = [bloc, tracerPoly(m, r, 40)];
    if (R.vrai(.6)) return {
      type: 'num', rep: new Q(a), forme: 'libre', unite: '°', fig: { nom: 'script', def, s: [['drapeau'], ['stylo'], ['repeter', n, [['bloc', bloc], ['droite', TROU]]]], dessins: [{ s: [['repeter', n, [['bloc', bloc], ['droite', a]]]], dit: `${n} exemplaires de ce motif, répartis régulièrement autour du point de départ` }] },
      q: L`Le bloc « ${bloc} » trace ${Motif}. Ce script répète ce motif ${n} fois, en le faisant tourner régulièrement sur un tour complet. Par quel nombre faut-il remplacer les pointillés ?`,
      pieges: fautes(a,
        [r, L`$${r}$° est l'angle dont le lutin tourne pour tracer ${motif}. Entre deux motifs, il doit tourner du tour complet partagé en ${n}.`], [360, L`Après $360$°, le lutin est revenu dans la même direction : tous les motifs seraient superposés.`], [new Q(180, n), L`C'est $180 \div ${n}$. Pour un tour complet, on partage $360$°.`],
        [new Q(360, n * m), L`Le tour a été partagé en $${n} \times ${m} = ${n * m}$. Or le lutin a retrouvé sa direction après chaque motif : il ne reste que ${n} virages à partager.`], [n, `${n} est le nombre de motifs. On cherche un angle.`]),
      essai: v => (v.cmp(0) > 0 ? L`Avec cet angle, les motifs seraient répartis sur $${n} \times ${tq(v)} = ${tq(v.fois(n))}$ degrés, et non sur $360$°.` : ''),
      e: L`Après chaque motif, le lutin a retrouvé sa position et sa direction. Pour répartir ${n} motifs sur un tour complet, il tourne ensuite de $360 \div ${n} = ${a}$ degrés.`
    };
    const rep = n * m;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', fig: { nom: 'script', def, s: [['drapeau'], ['stylo'], ['repeter', n, [['bloc', bloc], ['droite', a]]]] },
      q: `Quand on clique sur le drapeau, combien de fois l'instruction « avancer de 40 pas » est-elle exécutée ?`,
      pieges: fautes(rep, [m, L`C'est le nombre d'exécutions pour un seul motif. Le script principal utilise le bloc « ${bloc} » ${n} fois.`], [n, L`C'est le nombre de motifs. Pour chacun, l'instruction « avancer » est exécutée ${m} fois.`], [n + m, L`Les deux nombres ont été ajoutés. Or chacun des ${n} motifs demande ${m} exécutions : il faut multiplier.`], [1, 'L’instruction n’est écrite qu’une fois, mais elle est dans une boucle, et le bloc est lui-même répété.'], [40 * rep, 'C’est la longueur totale parcourue, en pas. On demande le nombre d’exécutions.']),
      e: L`Le bloc « ${bloc} » exécute cette instruction ${m} fois. Le script principal utilise ce bloc ${n} fois. En tout, cela fait $${n} \times ${m} = ${rep}$ exécutions.`
    };
  },
  'scr.compteur'() {
    const impairs = R.vrai(.4), n = R.ent(4, 6), pas = impairs ? 2 : 1, i = k => 1 + k * pas, T = Array.from({ length: n }, (_, k) => i(k)), somme = t => t.reduce((x, y) => x + y, 0), rep = somme(T);
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', q: 'Quel nombre le lutin dit-il ?', fig: { nom: 'script', s: [['drapeau'], ['mettre', 'total', 0], ['mettre', 'i', 1], ['repeter', n, [['ajouter', 'total', 'i'], ['ajouter', 'i', pas]]], ['dire', 'total']] },
      pieges: fautes(rep,
        [n, 'On a ajouté 1 à chaque passage. Or « i » change : à chaque passage, on ajoute sa nouvelle valeur.'], [i(n), 'C’est la valeur de « i » à la fin. Le lutin dit celle de « total ».'], [T[n - 1], 'C’est le dernier nombre ajouté. « total » contient la somme de tous les nombres ajoutés.'],
        [somme(T) + i(n), `Le nombre $${i(n)}$ a été ajouté en trop. « i » prend cette valeur à la fin du dernier passage, et la boucle s'arrête.`], [somme(T) - T[n - 1], `Il manque le dernier passage, qui ajoute $${T[n - 1]}$.`], [somme(T) - 1 + i(n), '« i » a été augmentée avant d’être ajoutée. Dans la boucle, on ajoute d’abord « i » à « total ».']),
      e: L`À chaque passage, on ajoute « i » à « total », puis « i » augmente de $${pas}$. À la fin, « total » vaut $${T.join(' + ')} = ${rep}$.${impairs ? L` La somme des $${n}$ premiers nombres impairs est $${n}^2$ : ce n'est pas un hasard, essaie de le prouver avec des carrés emboîtés.` : L` C'est aussi $\dfrac{${n} \times ${n + 1}}{2}$ : une formule que tu retrouveras au lycée.`}`
    };
  },
  'scr.echange'() {
    const t = R.ent(1, 3); let a, b; do { a = R.ent(2, 15); b = R.ent(2, 15); } while (a === b || a === 2 * b || b === 2 * a);
    const s = { 1: [['mettre', 'A', 'B'], ['mettre', 'B', 'A']], 2: [['mettre', 'C', 'A'], ['mettre', 'A', 'B'], ['mettre', 'B', 'C']], 3: [['mettre', 'A', ['+', 'A', 'B']], ['mettre', 'B', ['-', 'A', 'B']], ['mettre', 'A', ['-', 'A', 'B']]] }[t];
    const rep = t === 1 ? [b, b] : [b, a], nul = [[a, b], 'Ce sont les valeurs de départ. Le script les a modifiées.'], pieges = {
      1: [[[b, a], L`Les valeurs ne sont pas échangées. Après « mettre A à B », l'ancienne valeur de A, $${a}$, est effacée : plus rien ne permet de la retrouver.`], [[a, a], 'Le sens est inversé. « Mettre A à B » donne à A la valeur de B, et non le contraire.'], nul],
      2: [[[b, b], L`L'ancienne valeur de A, $${a}$, n'est pas perdue : elle a été gardée dans C avant d'être effacée.`], [[a, a], L`L'instruction « mettre A à B » a été oubliée : elle donne à A la valeur de B, $${b}$.`], nul],
      3: [[[a + b, a], `Il reste une instruction à exécuter : la dernière modifie encore A.`], [[a + b, a - b], L`La soustraction utilise la valeur de A à ce moment-là, $${a} + ${b} = ${a + b}$, et non $${a}$.`], nul]
    }[t];
    return {
      type: 'gabarit', fig: { nom: 'script', s: [['drapeau'], ['mettre', 'A', a], ['mettre', 'B', b], ...s] }, q: 'Que valent les variables « A » et « B » à la fin de ce script ?',
      gabarit: '<span class="g-par">A =</span>[[0]]<span class="g-par">et B =</span>[[1]]', champs: [{ rep: new Q(rep[0]), forme: 'libre', court: true, nom: 'Valeur de A' }, { rep: new Q(rep[1]), forme: 'libre', court: true, nom: 'Valeur de B' }], repTex: L`A = ${rep[0]} \text{ et } B = ${rep[1]}`, pieges: fautes(rep, ...pieges),
      e: { 1: L`« Mettre A à B » donne à A la valeur $${b}$. L'instruction suivante donne à B la valeur de A, qui est maintenant $${b}$. Les deux variables valent $${b}$ : pour les échanger, il faudrait d'abord garder la valeur de A dans une troisième variable.`,
        2: L`C garde l'ancienne valeur de A, $${a}$. A prend la valeur de B, $${b}$, puis B prend celle de C, $${a}$. Les valeurs sont échangées, grâce à la troisième variable.`,
        3: L`A devient $${a} + ${b} = ${a + b}$. B devient $${a + b} - ${b} = ${a}$. A devient $${a + b} - ${a} = ${b}$. Les valeurs sont échangées, sans troisième variable.` }[t]
    };
  },

  /* =========== POUR ALLER PLUS LOIN ===========
     Un problème par étape, hors score (horsPlan, dans mondes.js) : remonter un raisonnement, en enchaîner plusieurs,
     choisir soi-même l'outil. L'exigence vient de la réflexion, jamais de la taille des nombres. */
  'rel.enquete'() {
    let a, b; do { a = R.ent(-9, -2); b = R.nz(-8, 9); } while (b <= a || Math.abs(b) < 2 || a + b === 0);
    const S = a + b, P = a * b, n = Math.abs(P), paires = [];
    for (let d = 1; d * d <= n; d++) if (n % d === 0) paires.push(L`$${d} \times ${n / d}$`);
    const signes = b < 0 ? 'Le produit est positif et la somme est négative : les deux nombres sont négatifs.'
      : L`Le produit est négatif : les deux nombres sont de signes contraires. La somme est ${S > 0 ? 'positive : le positif' : 'négative : le négatif'} est le plus éloigné de zéro.`;
    return {
      type: 'num', rep: new Q(a), forme: 'entier',
      pieges: fautes(a, [b, "C'est l'autre nombre, le plus grand des deux."], [-b, L`Avec $${-b}$ et $${-a}$, le produit est bien $${P}$, mais la somme vaut $${-S}$ : les signes sont à revoir.`],
        [-a, L`La distance à zéro est juste, mais pas le signe : avec $${-a}$ et $${-b}$, la somme vaut $${-S}$.`]),
      essai: v => L`Si l'un des nombres est $${tq(v)}$, l'autre est $${tq(new Q(S).moins(v))}$ pour que la somme soit juste. Leur produit vaut alors $${tq(new Q(S).moins(v).fois(v))}$, et non $${P}$.`,
      q: L`Deux nombres entiers relatifs ont pour produit $${P}$ et pour somme $${S}$. Quel est le plus petit des deux ?`,
      e: L`${signes} Pour les distances à zéro, les produits possibles sont ${paires.join(', ')}. Une seule paire donne la bonne somme : $${a} + ${Pa(b)} = ${S}$. Le plus petit des deux nombres est $${a}$.`
    };
  },
  'frac.reste'() {
    const F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]]; let a, b, c, d, N;
    do { [a, b] = R.choix(F); [c, d] = R.choix(F); N = b * d * R.ent(3, 40); } while (N < 60 || N > 360);
    const sam = new Q(b - a, b), dim = new Q(d - c, d), f = sam.fois(dim), r = f.fois(N), somme = new Q(a, b).plus(new Q(c, d));
    return {
      type: 'num', rep: new Q(N), forme: 'entier', unite: 'pages',
      pieges: fautes(N, somme.cmp(1) < 0 && [r.div(new Q(1).moins(somme)), "Les deux fractions ont été ajoutées. Or celle du dimanche porte sur ce qui reste, pas sur le livre entier."],
        [r.div(dim), "C'est le nombre de pages qui restaient samedi soir. Il faut encore tenir compte de la lecture du samedi."],
        [r.div(sam), 'La lecture du samedi est prise en compte, mais il manque celle du dimanche.'],
        [r.div(new Q(a * c, b * d)), L`Ce calcul utilise les fractions lues. Or les $${tq(r)}$ pages sont celles qui restent à lire.`],
        [r.fois(f), L`Les $${tq(r)}$ pages sont déjà ce qui reste du livre. On cherche le livre entier, qui est plus grand.`]),
      essai: v => (v.cmp(0) > 0 ? L`Vérifie avec $${tq(v)}$ pages : il en resterait $${tq(v.fois(sam))}$ samedi soir, puis $${tq(v.fois(f))}$ dimanche soir, et non $${tq(r)}$.` : ''),
      q: L`Samedi, on lit $\dfrac{${a}}{${b}}$ d'un livre. Dimanche, on lit $\dfrac{${c}}{${d}}$ de ce qui reste. Il reste alors $${tq(r)}$ pages à lire. Combien de pages ce livre compte-t-il ?`,
      e: L`Samedi soir, il reste $${Fr(sam)}$ du livre. Dimanche, on lit $\dfrac{${c}}{${d}}$ de ce reste : il en reste $${Fr(dim)}$. À la fin, il reste donc $${Fr(sam)} \times ${Fr(dim)} = ${Fr(f)}$ du livre, soit $${tq(r)}$ pages. Le livre compte $${tq(r)} \div ${Fr(f)} = ${N}$ pages.`
    };
  },
  'pui.chiffres'() {
    const deux = R.vrai(.6), m = R.ent(4, 11), d = deux ? R.ent(2, 7) : R.ent(1, 4), K = (deux ? 2 : 5) ** d, n = String(K).length, a = deux ? m + d : m, b = deux ? m : m + d, rep = m + n;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier',
      pieges: fautes(rep, [m, L`C'est le nombre de zéros à la fin. Il faut aussi compter les chiffres écrits devant.`], [m + 1, L`C'est le nombre de chiffres de $10^{${m}}$. Or le nombre cherché est $${K}$ fois plus grand.`],
        [a + b, L`Les exposants ont été ajoutés. Cette règle ne vaut que pour les puissances d'un même nombre, et $2$ n'est pas $5$.`],
        [m + d, L`Chaque zéro de la fin vient d'un produit $2 \times 5$. On ne peut en former que $${m}$, car il n'y a que $${m}$ facteurs égaux à $${deux ? 5 : 2}$.`],
        [m + d + 1, L`C'est le nombre de chiffres de $10^{${m + d}}$. Or il n'y a que $${m}$ facteurs égaux à $${deux ? 5 : 2}$ : on ne peut former que $${m}$ produits $2 \times 5$.`],
        [n, L`C'est le nombre de chiffres de $${K}$. Il faut aussi compter les zéros qui le suivent.`]),
      q: L`Combien de chiffres le nombre $2^{${a}} \times 5^{${b}}$ a-t-il ?`,
      e: L`On regroupe les facteurs par paires : $2 \times 5 = 10$. On peut former $${m}$ paires, et il reste $${d}$ ${pl(d, 'facteur')} ${d > 1 ? 'égaux' : 'égal'} à $${deux ? 2 : 5}$, donc $2^{${a}} \times 5^{${b}} = ${d > 1 ? `${deux ? 2 : 5}^{${d}}` : 5} \times 10^{${m}}${d > 1 ? L` = ${K} \times 10^{${m}}` : ''}$. Ce nombre s'écrit $${K}$ suivi de $${m}$ zéros : il a $${n} + ${m} = ${rep}$ chiffres.`
    };
  },
  'ari.partage'() {
    const [p, q] = R.choix([[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3], [4, 5], [5, 4]]);
    if (R.vrai()) {
      const g = R.choix([6, 8, 9, 10, 12, 14, 15, 18]), x = g * p, y = g * q, ecrire = n => facteursPremiers(n).join(L` \times `);
      return {
        type: 'num', rep: new Q(g), forme: 'entier', unite: 'bouquets',
        pieges: fautes(g, [p + q, "C'est le nombre de fleurs de chaque bouquet. On demande le nombre de bouquets."], [g * p * q, L`C'est un multiple commun de $${x}$ et de $${y}$. On cherche un diviseur commun : chaque bouquet contient au moins une rose et une tulipe.`]),
        essai: v => (!v.entier || v.cmp(0) <= 0 ? '' : [[x, 'roses'], [y, 'tulipes']].map(([n, nom]) => (new Q(n).div(v).entier ? '' : L`On ne peut pas partager $${n}$ ${nom} en $${tq(v)}$ parts égales : $${tq(v)}$ ne divise pas $${n}$.`)).find(Boolean) || L`On peut bien faire $${tq(v)}$ ${pl(Number(v.n), 'bouquet')} avec toutes les fleurs, mais on peut en faire davantage.`),
        q: L`Un fleuriste a $${x}$ roses et $${y}$ tulipes. Il compose des bouquets tous identiques, en utilisant toutes les fleurs. Combien de bouquets peut-il faire au maximum ?`,
        e: L`Le nombre de bouquets doit diviser $${x}$ et $${y}$. Or $${x} = ${ecrire(x)}$ et $${y} = ${ecrire(y)}$. En multipliant les facteurs communs, on obtient le plus grand diviseur commun : $${ecrire(g)} = ${g}$. Chacun des $${g}$ bouquets contient $${p}$ roses et $${q}$ tulipes.`
      };
    }
    const g = R.choix([2, 3, 4, 5, 6, 10]), x = g * p, y = g * q, rep = g * p * q, multiples = (n, k) => Array.from({ length: k }, (_, i) => `$${n * (i + 1)}$`).join(' ; ');
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: 's',
      pieges: fautes(rep, [x * y, L`C'est bien un multiple commun, mais pas le premier : les deux phares se sont déjà retrouvés avant.`], [x + y, L`Les deux durées ont été ajoutées. Or $${x + y}$ n'est un multiple ni de $${x}$, ni de $${y}$ : aucun des deux phares n'émet d'éclat à ce moment-là.`],
        [g, L`C'est un diviseur commun de $${x}$ et de $${y}$. Au bout de $${g}$ s, aucun des deux phares n'a encore émis de nouvel éclat.`]),
      essai: v => (!v.entier || v.cmp(0) <= 0 ? '' : [[x, 'premier'], [y, 'second']].map(([n, nom]) => (v.div(n).entier ? '' : L`Au bout de $${tq(v)}$ s, le ${nom} phare n'émet pas d'éclat : $${tq(v)}$ n'est pas un multiple de $${n}$.`)).find(Boolean) || 'Les deux phares émettent bien un éclat à ce moment-là, mais ils se sont déjà retrouvés avant.'),
      q: L`Deux phares émettent un éclat en même temps. Ensuite, le premier en émet un toutes les $${x}$ secondes et le second un toutes les $${y}$ secondes. Au bout de combien de secondes émettront-ils de nouveau un éclat en même temps ?`,
      e: L`Le premier phare émet un éclat au bout de ${multiples(x, q)} secondes, le second au bout de ${multiples(y, p)} secondes. Le premier multiple commun de $${x}$ et de $${y}$ est $${rep}$ : ils se retrouvent au bout de $${rep}$ s.`
    };
  },
  'eq.carre'() {
    const a = R.ent(2, 6), x = R.ent(3, 12), A = 2 * a * x + a * a, cote = Math.sqrt(A);
    return {
      type: 'num', rep: new Q(x), forme: 'libre', unite: 'cm',
      pieges: fautes(x, [x + a, "C'est le côté du carré agrandi. On demande celui du carré de départ."], [new Q(A, 2 * a), L`Il manque le petit carré du coin, de $${a}$ cm de côté : ses $${a * a}$ cm² font partie de l'aire ajoutée.`],
        [2 * x, "Le petit carré du coin est bien enlevé, mais il reste deux bandes rectangulaires, pas une seule."], [new Q(A, a), L`L'aire ajoutée n'est pas un seul rectangle de $${a}$ cm de large : elle borde deux côtés du carré.`],
        Number.isInteger(cote) && [cote, L`C'est le côté d'un carré de $${A}$ cm². Or $${A}$ cm² est seulement l'aire ajoutée.`]),
      essai: v => (v.cmp(0) > 0 ? L`Avec un côté de $${tq(v)}$ cm, l'aire passerait de $${tq(v.fois(v))}$ à $${tq(v.plus(a).fois(v.plus(a)))}$ cm² : elle augmenterait de $${tq(v.fois(2 * a).plus(a * a))}$ cm², et non de $${A}$.` : ''),
      q: L`Quand on augmente de $${a}$ cm la longueur du côté d'un carré, son aire augmente de $${A}$ cm². Quelle est la longueur du côté du carré de départ ?`,
      e: L`Notons $x$ le côté de départ, en centimètres. L'aire passe de $x^2$ à $(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}$ : elle augmente de $${2 * a}x + ${a * a}$. On résout $${2 * a}x + ${a * a} = ${A}$, ce qui donne $${2 * a}x = ${A - a * a}$, puis $x = ${x}$. Le côté mesure $${x}$ cm.`
    };
  },
  'pc.egalite'() {
    let a, c, d, x, b; do { a = R.ent(2, 6); d = R.ent(2, 6); c = R.nz(-5, 6); x = R.nz(-5, 8); b = d * (x + c) - a * x; } while (a === d || b === 0 || Math.abs(b) > 20);
    const k = a - d, commun = a * x + b, liste = (...t) => `<ol class="programme">${['Choisir un nombre.', ...t].map(s => `<li>${s}</li>`).join('')}</ol>`;
    return {
      type: 'num', rep: new Q(x), forme: 'libre',
      pieges: fautes(x, [commun, "C'est le résultat commun aux deux programmes. On demande le nombre choisi au départ."],
        [new Q(c - b, k), L`Ce serait juste si le programme B donnait $${lin(d, c)}$. Or la multiplication par $${d}$ porte sur toute la parenthèse : $${d}(${lin(1, c)})$.`],
        [new Q(d * c + b, k), L`Les termes en $x$ sont bien regroupés, mais $${b}$ a changé de membre sans changer de signe.`],
        [new Q(d * c - b, a + d), L`Les termes en $x$ ont été ajoutés. Comme ils sont dans deux membres différents, il faut soustraire $${mono(d)}$ de chaque côté.`],
        [-x, "C'est l'opposé de la solution : une erreur de signe s'est glissée dans le calcul."]),
      essai: v => L`En choisissant $${tq(v)}$, le programme A donne $${tq(v.fois(a).plus(b))}$ et le programme B donne $${tq(v.plus(c).fois(d))}$ : les résultats sont différents.`,
      q: `Programme A :${liste(`Le multiplier par ${a}.`, b > 0 ? `Ajouter ${b} au résultat.` : `Soustraire ${-b} au résultat.`)}Programme B :${liste(c > 0 ? `Lui ajouter ${c}.` : `Lui soustraire ${-c}.`, `Multiplier le résultat par ${d}.`)}Avec quel nombre de départ les deux programmes donnent-ils le même résultat ?`,
      e: L`À partir de $x$, le programme A donne $${lin(a, b)}$ et le programme B donne $${d}(${lin(1, c)}) = ${lin(d, d * c)}$. On résout $${lin(a, b)} = ${lin(d, d * c)}$, ce qui donne ${k === 1 ? '' : L`$${mono(k)} = ${d * c - b}$, puis `}$x = ${x}$. On vérifie : les deux programmes donnent $${commun}$.`
    };
  },
  'prop.retour'() {
    const hausse = R.vrai(.6), [p, r] = R.choix(hausse ? [[25, 20], [100, 50], [60, 37.5], [300, 75], [150, 60], [400, 80]] : [[20, 25], [50, 100], [60, 150], [75, 300], [80, 400]]), N = hausse ? 100 + p : 100 - p, rep = Q.lire(String(r)), sens = hausse ? 'baisse' : 'hausse';
    return {
      type: 'num', rep, forme: 'libre', unite: '%',
      pieges: fautes(rep, [p, hausse && p >= 100 ? L`Une baisse de $100\,\%$ ramène déjà le prix à zéro, bien en dessous du prix de départ.` : hausse ? L`Une baisse de $${p}\,\%$ se calcule sur le nouveau prix, plus élevé que le premier : elle enlèverait plus que la hausse n'a ajouté.` : L`Une hausse de $${p}\,\%$ se calcule sur le nouveau prix, plus bas que le premier : elle ajouterait moins que la baisse n'a enlevé.`],
        [new Q(10000, N), L`C'est ce que représente le prix de départ par rapport au nouveau prix. La ${sens} est l'écart avec $100\,\%$.`]),
      essai: v => (v.cmp(0) >= 0 && (!hausse || v.cmp(100) <= 0) ? L`Prends un prix de départ de $100$ €. Il passe à $${N}$ €, puis une ${sens} de $${tq(v)}\,\%$ le mène à $${tq(new Q(N).fois(new Q(100)[hausse ? 'moins' : 'plus'](v)).div(100))}$ €, et non à $100$ €.` : ''),
      q: L`Un prix ${hausse ? 'augmente' : 'baisse'} de $${p}\,\%$. Quel pourcentage de ${sens} faut-il appliquer au nouveau prix pour revenir au prix de départ ?`,
      e: L`Prenons un prix de départ de $100$ €. Après la ${hausse ? 'hausse' : 'baisse'}, il est de $${N}$ €. Pour revenir à $100$ €, il faut ${hausse ? 'enlever' : 'ajouter'} $${p}$ €, soit $\dfrac{${p}}{${N}}${pgcdN(p, N) > 1 ? ` = ${Fr(new Q(p, N))}` : ''} = ${tq(rep)}\,\%$ du nouveau prix.`
    };
  },
  'fon.points'() {
    let a, b, p, k, m, n; do { a = R.nz(-5, 5); b = R.nz(-9, 9); p = R.nz(-3, 3); k = R.ent(2, 4); m = a * p + b; n = a * (p + k) + b; } while (p + k === 0 || Math.abs(m) > 25 || Math.abs(n) > 25);
    const q = p + k, res = [b, a], v = n - m;
    return {
      type: 'expr', forme: 'reduite', rep: polyTxt(res), repTex: polyTex(res), tester: [p, q],
      pieges: fautes(polyTxt(res), [polyTxt([m - v * p, v]), L`$${v}$ est la variation de $f(x)$ quand $x$ passe de $${p}$ à $${q}$. Pour trouver le coefficient, on la divise par $${k}$.`],
        [polyTxt([m, a]), L`Le coefficient est juste. Mais $${m}$ est l'image de $${p}$, et non celle de $0$.`], [polyTxt([n, a]), L`Le coefficient est juste. Mais $${n}$ est l'image de $${q}$, et non celle de $0$.`],
        [polyTxt([0, a]), L`Le coefficient est juste, mais il manque le terme sans $x$ : avec cette expression, l'image de $${p}$ serait $${a * p}$.`],
        [polyTxt([a, b]), 'Les deux nombres sont justes, mais leurs rôles sont échangés.'],
        [polyTxt([m + a * p, -a]), L`Le signe du coefficient est à revoir : quand $x$ augmente de $${k}$, $f(x)$ ${v > 0 ? 'augmente' : 'diminue'}.`]),
      q: L`La fonction $f$ est affine, avec $f(${p}) = ${m}$ et $f(${q}) = ${n}$. Exprime $f(x)$ en fonction de $x$.`,
      e: L`Quand $x$ passe de $${p}$ à $${q}$, il augmente de $${k}$ et $f(x)$ varie de $${n} - ${Pa(m)} = ${v}$. Le coefficient est donc $\dfrac{${v}}{${k}} = ${a}$, et $f(x) = ${mono(a)} + b$. Comme $f(${p}) = ${m}$, on a $${a * p} + b = ${m}$, donc $b = ${b}$. Ainsi $f(x) = ${polyTex(res)}$. On vérifie : $f(${q}) = ${a * q} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${n}$.`
    };
  },
  'sta.groupes'() {
    const [n1, n2] = R.choix([[10, 30], [30, 10], [20, 30], [30, 20], [24, 16], [16, 24], [12, 18], [18, 12], [15, 10], [10, 15], [24, 8], [8, 24]]), T = n1 + n2;
    if (R.vrai()) {
      let m1, m2; do { m1 = R.ent(8, 16); m2 = R.ent(8, 16); } while (Math.abs(m1 - m2) < 2);
      const total = n1 * m1 + n2 * m2, rep = new Q(total, T);
      return {
        type: 'num', rep, forme: 'libre',
        pieges: fautes(rep, [new Q(m1 + m2, 2), L`C'est le milieu entre les deux moyennes. Or la classe ${n1 > n2 ? 'A' : 'B'} a plus d'élèves : sa moyenne compte davantage.`], [new Q(n2 * m1 + n1 * m2, T), L`Les effectifs ont été échangés : $${m1}$ est la moyenne des $${n1}$ élèves de la classe A.`],
          [total, L`C'est le total des points des $${T}$ élèves. Il reste à le diviser par $${T}$.`]),
        essai: v => (v.cmp(0) >= 0 ? L`Avec une moyenne de $${tq(v)}$, les $${T}$ élèves auraient $${T} \times ${tq(v)} = ${tq(v.fois(T))}$ points en tout. Or les deux classes en ont $${n1 * m1} + ${n2 * m2} = ${total}$.` : ''),
        q: L`À un même contrôle, les $${n1}$ élèves de la classe A ont $${m1}$ de moyenne et les $${n2}$ élèves de la classe B ont $${m2}$ de moyenne. Quelle est la moyenne de l'ensemble de ces élèves ?`,
        e: L`On revient au total des points : $${n1} \times ${m1} + ${n2} \times ${m2} = ${total}$. Il y a $${T}$ élèves en tout, donc la moyenne est $${total} \div ${T} = ${tq(rep)}$. Elle est plus proche de $${n1 > n2 ? m1 : m2}$, la moyenne de la classe la plus nombreuse.`
      };
    }
    let m1, m2, M; do { m1 = R.ent(7, 16); m2 = R.ent(7, 17); M = new Q(n1 * m1 + n2 * m2, T); } while (Math.abs(m1 - m2) < 2 || !M.fois(2).entier);
    const total = T * Number(M.fois(2).n) / 2, autres = total - n1 * m1;
    return {
      type: 'num', rep: new Q(m2), forme: 'libre',
      pieges: fautes(m2, [M.fois(2).moins(m1), L`Ce serait la réponse si les deux groupes avaient le même effectif. Ici, ils ont $${n1}$ et $${n2}$ élèves.`], [autres, L`C'est le total des points des $${n2}$ autres élèves. Il reste à le diviser par $${n2}$.`],
        [new Q(autres, T), L`Le total des points des autres élèves a été divisé par $${T}$, l'effectif du groupe entier. Ils ne sont que $${n2}$.`]),
      essai: v => (v.cmp(0) >= 0 ? L`Si les $${n2}$ autres élèves avaient $${tq(v)}$ de moyenne, le total serait $${n1 * m1} + ${tq(v.fois(n2))} = ${tq(v.fois(n2).plus(n1 * m1))}$ points, soit $${tq(v.fois(n2).plus(n1 * m1).div(T))}$ de moyenne pour tous, et non $${tq(M)}$.` : ''),
      q: L`À un contrôle, un groupe de $${T}$ élèves a $${tq(M)}$ de moyenne. Parmi eux, $${n1}$ élèves ont $${m1}$ de moyenne. Quelle est la moyenne des $${n2}$ autres ?`,
      e: L`On revient aux totaux de points. Le groupe entier a $${T} \times ${tq(M)} = ${total}$ points. Les $${n1}$ premiers élèves en ont $${n1} \times ${m1} = ${n1 * m1}$. Il reste $${total} - ${n1 * m1} = ${autres}$ points pour $${n2}$ élèves : leur moyenne est $${autres} \div ${n2} = ${m2}$.`
    };
  },
  'pro.aumoins'() {
    const T = R.choix([3, 4, 5, 6, 10]), r = R.ent(1, T - 1), s = T - r, D = T * T, rep = new Q(D - s * s, D);
    return {
      type: 'num', rep, forme: 'libre', controle: `1-(${s}/${T})^2`,
      pieges: fautes(rep, [new Q(2 * r, T), `Les deux probabilités ont été ajoutées : le cas « rouge, puis rouge » est alors compté deux fois.${2 * r > T ? ' D’ailleurs, une probabilité ne dépasse jamais 1.' : ''}`],
        [new Q(r * r, D), "C'est la probabilité d'obtenir deux boules rouges. « Au moins une » comprend aussi les cas où une seule est rouge."],
        [new Q(s * s, D), "C'est la probabilité de n'obtenir aucune boule rouge : l'évènement contraire."],
        [new Q(2 * r * s, D), "C'est la probabilité d'obtenir exactement une boule rouge. « Au moins une » comprend aussi le cas où les deux sont rouges."],
        [new Q(r, T), "C'est la probabilité d'obtenir une boule rouge en un seul tirage. Avec deux tirages, on a plus de chances."],
        [new Q(D - r * r, D), 'C’est la probabilité de ne pas obtenir deux boules rouges. Or le contraire de « au moins une » est « aucune ».']),
      essai: v => (v.cmp(1) > 0 ? L`Une probabilité ne dépasse jamais $1$.` : v.cmp(new Q(r, T)) < 0 ? L`Avec un seul tirage, la probabilité est déjà $\dfrac{${r}}{${T}}$. Avec deux tirages, elle est plus grande.` : ''),
      q: `Une urne contient ${T} boules indiscernables au toucher, dont ${r} ${pl(r, 'rouge')}. On tire une boule, on la remet dans l'urne, puis on en tire une seconde. Quelle est la probabilité d'obtenir au moins une boule rouge ?`,
      e: L`Le contraire de « au moins une rouge » est « aucune rouge ». À chaque tirage, la probabilité de ne pas tirer de rouge est $\dfrac{${s}}{${T}}$. Celle de n'en tirer aucune est donc $\dfrac{${s}}{${T}} \times \dfrac{${s}}{${T}} = \dfrac{${s * s}}{${D}}$, et la probabilité cherchée est $1 - \dfrac{${s * s}}{${D}} = \dfrac{${D - s * s}}{${D}}${pgcdN(D - s * s, D) > 1 ? ` = ${Fr(rep)}` : ''}$.`
    };
  },
  'dro.aires'() {
    const [p, k] = R.choix([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), u = R.ent(2, Math.floor(36 / k)), S = 2 * k * u, rep = p * u, f = L`\dfrac{${p}}{${k}}`;
    return {
      type: 'num', rep: new Q(rep), forme: 'libre', unite: 'cm²', fig: { nom: 'aires', p, k },
      pieges: fautes(rep, [k * u, L`C'est l'aire du triangle $ABM$, la moitié de celle de $ABC$. Le triangle $ABN$ n'en est qu'une partie.`], [2 * p * u, L`La fraction $${f}$ a été appliquée à l'aire de $ABC$. Or $ABN$ est une partie du triangle $ABM$, qui est deux fois plus petit.`],
        [(k - p) * u, L`C'est l'aire du triangle $NBM$, l'autre partie du triangle $ABM$.`]),
      essai: v => (v.cmp(k * u) > 0 ? L`Le triangle $ABN$ est contenu dans $ABM$, dont l'aire est la moitié de $${S}$ cm². Son aire est donc plus petite que $${k * u}$ cm².` : ''),
      q: L`L'aire du triangle $ABC$ est $${S}$ cm². Le point $M$ est le milieu de $[BC]$, et $N$ est le point de $[AM]$ tel que $AN = ${f} AM$. Quelle est l'aire du triangle $ABN$ ?`,
      e: L`La médiane $(AM)$ partage $ABC$ en deux triangles de même aire : celle de $ABM$ est $${S} \div 2 = ${k * u}$ cm². Les triangles $ABN$ et $ABM$ ont la même hauteur issue de $B$, et $AN = ${f} AM$. L'aire de $ABN$ est donc $${f} \times ${k * u} = ${rep}$ cm².`
    };
  },
  'pyth.espace'() {
    const [t, k] = R.choix([[[1, 2, 2, 3], R.ent(2, 5)], [[2, 3, 6, 7], R.ent(1, 2)], [[1, 4, 8, 9], 1], [[4, 4, 7, 9], 1], [[2, 6, 9, 11], 1], [[6, 6, 7, 11], 1], [[3, 4, 12, 13], 1], [[2, 5, 14, 15], 1], [[2, 10, 11, 15], 1]]);
    const L3 = t[3] * k, [a, b, c] = R.melange(t.slice(0, 3)).map(x => x * k), fond = a * a + b * b, C = L3 * L3;
    const faces = [[a, b], [a, c], [b, c]].map(([x, y]) => Math.sqrt(x * x + y * y)).filter(Number.isInteger);
    return {
      type: 'num', rep: new Q(L3), forme: 'entier', unite: 'cm', fig: 'pave',
      pieges: fautes(L3, [C, 'C’est le carré de la longueur cherchée. Il reste à prendre sa racine carrée.'], [Math.max(a, b, c), 'C’est la plus longue arête. On peut placer une tige plus longue, en diagonale.'],
        [a + b + c, 'C’est la longueur d’un chemin qui suit trois arêtes. La tige va tout droit : elle est plus courte.'], ...faces.map(d => [d, 'C’est la diagonale d’une face. La tige peut aussi traverser la boîte, d’un sommet au sommet opposé.']),
        [a * b * c, 'C’est le volume de la boîte, en cm³.']),
      essai: v => (v.cmp(0) > 0 ? L`Le carré de $${tq(v)}$ est $${tq(v.fois(v))}$, alors que la somme des carrés des trois dimensions est $${C}$.` : ''),
      q: L`Une boîte a la forme d'un pavé droit de $${a}$ cm sur $${b}$ cm sur $${c}$ cm. Quelle est la longueur de la plus longue tige, droite et très fine, que l'on peut y ranger ?`,
      e: L`La plus longue tige relie deux sommets opposés. La diagonale $d$ du fond vérifie $d^2 = ${a}^2 + ${b}^2 = ${fond}$. Elle forme un angle droit avec l'arête de $${c}$ cm, et la tige est l'hypoténuse de ce second triangle rectangle : le carré de sa longueur est $${fond} + ${c}^2 = ${C}$. Or $${L3}^2 = ${C}$, donc la tige mesure $${L3}$ cm.`
    };
  },
  'thales.equation'() {
    const [p, q] = R.choix([[1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [1, 4], [4, 5]]), u = R.ent(1, 4), w = R.ent(q > 3 ? 1 : 2, 4), k = q - p, AM = p * u, MB = k * u, MN = p * w, BC = q * w, r = L`\dfrac{${p}}{${q}}`;
    return {
      type: 'num', rep: new Q(AM), forme: 'libre', unite: 'cm', fig: 'thales',
      pieges: fautes(AM, [new Q(MB * p, q), L`Le rapport $\dfrac{MN}{BC}$ a été appliqué à $MB$. Or il est égal à $\dfrac{AM}{AB}$ : c'est le côté entier $AB$ qui compte.`], [q * u, L`C'est la longueur $AB$. On demande $AM$.`],
        [new Q(MB * q, p), L`$MB$ a été multiplié par $\dfrac{BC}{MN}$. Or $[MB]$ n'est pas un côté du petit triangle $AMN$.`], [MB, L`Rien ne dit que $M$ est le milieu de $[AB]$ : il faudrait que $MN$ soit la moitié de $BC$.`]),
      essai: v => (v.cmp(0) > 0 ? L`Avec $AM = ${tq(v)}$ cm, on aurait $AB = ${tq(v.plus(MB))}$ cm et $\dfrac{AM}{AB} = ${Fr(v.div(v.plus(MB)))}$. Or $\dfrac{MN}{BC} = ${r}$.` : ''),
      q: L`Sur la figure, $(MN) \parallel (BC)$, $MB = ${MB}$ cm, $MN = ${MN}$ cm et $BC = ${BC}$ cm. Calcule $AM$.`,
      e: L`Notons $x$ la longueur $AM$, en centimètres : alors $AB = x + ${MB}$. D'après le théorème de Thalès, $\dfrac{x}{x + ${MB}} = \dfrac{${MN}}{${BC}}${w > 1 ? ` = ${r}` : ''}$. Les produits en croix donnent $${mono(q)} = ${p > 1 ? `${p}(x + ${MB})` : `x + ${MB}`}$, donc $${k > 1 ? `${mono(k)} = ${p * MB}` : `x = ${p * MB}`}$${k > 1 ? L` et $x = ${AM}$` : ''}. Ainsi $AM = ${AM}$ cm.`
    };
  },
  'tri.identite'() {
    const [a, b, c] = R.choix([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]]), v = R.choix(['cos', 'sin', 'tan']), an = L`\widehat{A}`;
    const [f, g] = v === 'cos' ? ['cos', 'sin'] : v === 'sin' ? ['sin', 'cos'] : ['tan', 'cos'], hypo = v !== 'tan', connu = hypo ? new Q(a, c) : new Q(b, a), rep = hypo ? new Q(b, c) : new Q(a, c), ecrit = x => (x.d > 9n && c !== 25 ? Fr(x) : tq(x));
    const car = (u, v) => (ecrit(connu) === Fr(connu) ? '' : L`, puisque $\dfrac{${u}}{${v}} = ${ecrit(connu)}$`), cote = f === 'cos' ? 'adjacent' : 'opposé', autre = f === 'cos' ? 'opposé' : 'adjacent';
    return {
      type: 'num', rep, forme: 'libre', controle: hypo ? `√(1-(${txtQ(connu)})^2)` : `1/√(1+(${txtQ(connu)})^2)`,
      pieges: hypo ? fautes(rep, [new Q(1).moins(connu), L`C'est $1 - ${cmd(f)}(${an})$. Le côté ${autre} n'est pas la différence de l'hypoténuse et du côté ${cote} : ce sont les carrés qui s'ajoutent.`],
        [new Q(1).moins(connu.puiss(2)), L`C'est le carré du ${NOM_RAPPORT[g]}. Il reste à prendre la racine carrée.`], [connu, L`Le sinus et le cosinus ne sont égaux que pour un angle de $45$°.`], [new Q(1).div(connu), L`C'est l'inverse du ${NOM_RAPPORT[f]}, pas le ${NOM_RAPPORT[g]}.`], [new Q(b, a), L`C'est ${f === 'cos' ? 'la tangente' : "l'inverse de la tangente"} de l'angle : le côté ${autre} divisé par le côté ${cote}. Il faut diviser par l'hypoténuse.`])
        : fautes(rep, [new Q(b, c), L`C'est le sinus de l'angle : le côté opposé divisé par l'hypoténuse.`], [new Q(a, b), L`C'est l'inverse de la tangente. Un cosinus fait intervenir l'hypoténuse.`], [new Q(a, a + b), "L'hypoténuse n'est pas la somme des deux autres côtés : ce sont les carrés qui s'ajoutent."]),
      essai: x => (x.cmp(1) >= 0 ? L`Un ${NOM_RAPPORT[g]} est plus petit que $1$, car l'hypoténuse est le plus long côté.` : ''),
      q: L`$${an}$ est un angle aigu d'un triangle rectangle, et $${cmd(f)}(${an}) = ${ecrit(connu)}$. Sans chercher la mesure de l'angle, calcule la valeur exacte de $${cmd(g)}(${an})$.`,
      e: hypo ? L`Prenons un triangle rectangle qui convient : l'hypoténuse mesure $${c}$ et le côté ${cote} $${a}$${car(a, c)}. Le carré du côté ${autre} vaut $${c}^2 - ${a}^2 = ${b * b}$ : ce côté mesure $${b}$. Donc $${cmd(g)}(${an}) = \dfrac{${b}}{${c}}$. Dans tout autre triangle qui convient, les longueurs changent, mais pas ce quotient. Vérifie : $\left(\dfrac{${a}}{${c}}\right)^2 + \left(\dfrac{${b}}{${c}}\right)^2 = 1$. Pour tout angle aigu, la somme des carrés du cosinus et du sinus est égale à $1$.`
        : L`Prenons un triangle rectangle qui convient : le côté opposé mesure $${b}$ et le côté adjacent $${a}$${car(b, a)}. Le carré de l'hypoténuse vaut $${a}^2 + ${b}^2 = ${c * c}$ : elle mesure $${c}$. Donc $\cos(${an}) = \dfrac{${a}}{${c}}$. Dans tout autre triangle qui convient, les longueurs changent, mais pas ce quotient.`
    };
  },
  'tri.roue'() {
    const r = R.choix([10, 12, 16, 20, 24, 30]), H = r + R.ent(2, 5), T = R.choix([6, 12, 18, 24, 30]), k = R.choix([1, 2, 4, 5]), t = k * T / 6, haut = k === 2 || k === 4, bas = H - r, rep = haut ? H + r / 2 : H - r / 2, autre = haut ? H - r / 2 : H + r / 2, deg = 60 * k;
    const ou = { 1: L`La roue n'a tourné que de $60$°, moins d'un quart de tour : la nacelle est encore au-dessous du centre.`, 2: L`C'est plus d'un quart de tour : la nacelle est au-dessus du centre.`, 4: L`La nacelle a passé le sommet, mais elle n'est pas encore redescendue à la hauteur du centre.`, 5: L`La nacelle a presque fini son tour : elle est redescendue au-dessous du centre.` }[k];
    const vert = { 1: L`Le rayon qui porte la nacelle fait un angle de $60$° avec la verticale du point le plus bas.`, 2: L`Le rayon qui porte la nacelle fait un angle de $180 - 120 = 60$ degrés avec la verticale du point le plus haut.`, 4: L`Le rayon qui porte la nacelle a dépassé de $240 - 180 = 60$ degrés la verticale du point le plus haut.`, 5: L`Il lui manque $360 - 300 = 60$ degrés pour revenir à la verticale du point le plus bas.` }[k];
    return {
      type: 'num', rep: new Q(rep), forme: 'libre', unite: 'm', controle: `${H}${haut ? '+' : '-'}${r}/2`, fig: { nom: 'roue', r: `${r} m`, h: `${H} m` },
      pieges: fautes(rep, [new Q(3 * bas + r * (k > 3 ? 12 - 2 * k : 2 * k), 3), "La hauteur a été prise proportionnelle au temps. Or la nacelle monte lentement près du point le plus bas, et bien plus vite à la hauteur du centre."],
        [autre, ou], [new Q(r, 2), "C'est l'écart de hauteur entre la nacelle et le centre de la roue. On demande la hauteur au-dessus du sol."], [bas, "C'est la hauteur au départ, au point le plus bas."], [H, "C'est la hauteur du centre de la roue."]),
      essai: x => (x.cmp(bas) < 0 || x.cmp(H + r) > 0 ? L`La nacelle est toujours entre $${bas}$ m et $${H + r}$ m du sol.` : ''),
      q: L`Une grande roue a un rayon de $${r}$ m, et son centre est à $${H}$ m du sol. Elle tourne régulièrement et fait un tour en $${T}$ minutes. Tu montes dans une nacelle au point le plus bas. À quelle hauteur es-tu $${t}$ ${pl(t, 'minute')} plus tard ? On rappelle que $\cos(60°) = 0{,}5$.`,
      e: L`En $${t}$ min, la roue tourne de $360 \times \dfrac{${t}}{${T}} = ${deg}$ degrés. ${vert} Trace le rayon qui mène à la nacelle : dans le triangle rectangle dont il est l'hypoténuse, le côté vertical mesure $${r} \times \cos(60°) = ${tq(new Q(r, 2))}$ m : c'est l'écart de hauteur avec le centre. La nacelle est ${haut ? 'au-dessus' : 'au-dessous'} du centre, donc à $${H} ${haut ? '+' : '-'} ${tq(new Q(r, 2))} = ${tq(new Q(rep))}$ m du sol.`
    };
  },
  'tri.aire'() {
    const a = R.choix([30, 37, 53, 49, 64]), [X, Y, Z] = R.choix(NOMS), s = trigo('sin', a), exact = exacte('sin', a); let b, c; do { b = R.ent(4, 20); c = R.ent(4, 20); } while (b === c || !s.fois(b * c).div(2).entier);
    const rep = s.fois(b * c).div(2), h = s.fois(c), S = L`\widehat{${Y}${X}${Z}}`;
    return {
      type: 'num', rep, forme: 'libre', unite: 'cm²', controle: `${b}*${c}*${txtQ(s)}/2`,
      pieges: fautes(rep, [new Q(b * c, 2), L`Cette formule donnerait l'aire d'un triangle rectangle en $${X}$. Ici, l'angle $${S}$ mesure $${a}$° : $[${X}${Y}]$ n'est pas une hauteur.`],
        [s.fois(b * c), "C'est l'aire d'un parallélogramme : la base multipliée par la hauteur. Pour un triangle, il reste à diviser par 2."],
        [trigo('cos', a).fois(b * c).div(2), L`Le cosinus donne la distance de $${X}$ au pied de la hauteur. La hauteur est en face de l'angle $${S}$ : c'est le sinus qu'il faut.`],
        [trigo('tan', a).fois(b * c).div(2), L`Dans le triangle rectangle formé par la hauteur, $[${X}${Y}]$ est l'hypoténuse : la tangente ne convient pas.`], [b * c, 'Les deux longueurs ont été multipliées : ce serait l’aire d’un rectangle.']),
      essai: x => (x.cmp(new Q(b * c, 2)) > 0 ? L`Avec un angle droit en $${X}$, l'aire serait de $${tq(new Q(b * c, 2))}$ cm². Ici, le triangle est moins haut : son aire est plus petite.` : ''),
      q: L`Dans le triangle $${X}${Y}${Z}$, qui n'est pas forcément rectangle, $${X}${Y} = ${c}$ cm, $${X}${Z} = ${b}$ cm et $${S} = ${a}°$. ${valeurs(a)} Calcule l'aire du triangle${exact ? '' : ' (valeur approchée)'}.`,
      e: L`Traçons la hauteur issue de $${Y}$ ; notons $H$ son pied, sur $(${X}${Z})$. Le triangle $${X}${Y}H$ est rectangle en $H$ et son hypoténuse est $[${X}${Y}]$, donc $${Y}H = ${c} \times \sin(${a}°)$, soit ${exact ? '' : 'environ '}$${tq(h)}$ cm. L'aire est $\dfrac{${X}${Z} \times ${Y}H}{2} ${signeTrigo('sin', a)} \dfrac{${b} \times ${tq(h)}}{2} = ${tq(rep)}$ cm². La même idée marche pour tout angle aigu : l'aire est la moitié du produit de deux côtés, multipliée par le sinus de l'angle qu'ils forment.`
    };
  },
  'tri.visees'() {
    const [a, num, den] = R.choix([[14, 1, 4], [22, 2, 5], [31, 3, 5], [37, 3, 4]]), w = new Q(num, den), k = den - num; let d; do { d = R.ent(6, 60); } while (d % k || d * num / k < 8 || d * num / k > 90);
    const h = d * num / k, un = new Q(1).moins(w), t = tq(w, 'dec');
    return {
      type: 'num', rep: new Q(h), forme: 'libre', unite: 'm', controle: `${d}*(${num}/${den})/(1-${num}/${den})`, fig: { nom: 'visees', d: `${d} m`, a, b: 45 },
      pieges: fautes(h, [w.fois(d), L`On a multiplié $AB$ par $\tan(${a}°)$. Or $[AB]$ n'est pas un côté du triangle rectangle $AHS$ : c'est $AH$ qu'il faut.`], [d, L`C'est la distance entre les deux points de visée. C'est $BH$, et non $AB$, qui est égale à la hauteur.`],
        [h + d, L`C'est la distance $AH$. On demande la hauteur $SH$.`], [w.plus(1).fois(d).fois(w), L`On a pris $BH = AB \times \tan(${a}°)$. Or $BH$ est égale à la hauteur cherchée, puisque l'angle en $B$ mesure $45$°.`]),
      essai: x => (x.cmp(0) > 0 ? L`Avec une hauteur de $${tq(x)}$ m, on aurait $BH = ${tq(x)}$ m, $AH = ${tq(x.plus(d))}$ m et $\tan(${a}°) = ${Fr(x.div(x.plus(d)))}$. Il faut trouver $${t}$.` : ''),
      q: L`On veut mesurer la hauteur $SH$ d'une falaise sans pouvoir atteindre son pied $H$. Les points $A$, $B$ et $H$ sont alignés sur un sol horizontal. Depuis $B$, la visée du sommet $S$ fait un angle de $45$° avec le sol. On recule de $${d}$ m, jusqu'en $A$ : l'angle n'est plus que de $${a}$°. On donne $\tan(${a}°) \approx ${t}$. Quelle est, environ, la hauteur de la falaise ?`,
      e: L`Le triangle $BHS$ est rectangle en $H$ avec un angle de $45$° : il est isocèle, donc $BH = SH$. Notons $h$ la hauteur, en mètres : alors $AH = h + ${d}$. Dans le triangle $AHS$, $\dfrac{h}{h + ${d}} = \tan(${a}°)$. Avec la valeur approchée $${t}$, on obtient $h = ${t}(h + ${d})$, puis $${tq(un, 'dec')}h = ${tq(w.fois(d))}$ et $h = ${h}$. La falaise mesure environ $${h}$ m.`
    };
  },
  'agr.cone'() {
    const [p, q] = R.choix([[1, 2], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]), t = R.choix({ 2: [10, 15, 20, 25, 30], 3: [4, 5, 8, 10], 4: [2, 3, 5], 5: [1, 2] }[q]), V = t * q ** 3, rep = t * p ** 3, h = L`\dfrac{${p}}{${q}}`;
    return {
      type: 'num', rep: new Q(rep), forme: 'libre', unite: 'mL',
      pieges: fautes(rep, [new Q(V * p, q), "Le volume a été pris proportionnel à la hauteur. Or le verre est plus étroit vers le bas : le liquide occupe une part bien plus petite."],
        [new Q(V * p * p, q * q), L`Le volume a été multiplié par $\left(${h}\right)^2$ : c'est ce qu'il faut faire pour une aire. Pour un volume, on multiplie par le cube du rapport.`],
        [V - rep, "C'est le volume qui reste vide. On demande celui du liquide."], [new Q(3 * V * p, q), L`Le cube de $${h}$ est $${h} \times ${h} \times ${h}$, et non $3 \times ${h}$.`]),
      essai: v => (v.cmp(V) >= 0 ? L`Le verre plein contient $${V}$ mL : il y a forcément moins de liquide.` : ''),
      q: L`Un verre a la forme d'un cône, pointe en bas. Plein, il contient $${V}$ mL. Le liquide que l'on y verse atteint $${h}$ de la hauteur. Quel est le volume du liquide ?`,
      e: L`Le liquide forme un cône : c'est une réduction du verre, de rapport $${h}$. Les volumes sont alors multipliés par le cube de ce rapport. Celui du liquide est donc $${V} \times \left(${h}\right)^3 = ${V} \times \dfrac{${p ** 3}}{${q ** 3}} = ${rep}$ mL.`
    };
  }
};

/* Noms des compétences, affichés dans le journal de bord. */
const NOMS_GEN = {
  'rel.somme': 'Sommes et différences de relatifs', 'rel.produit': 'Produits de relatifs', 'rel.priorites': 'Priorités opératoires',
  'rel.ordre': 'Ranger des nombres relatifs', 'frac.somme': 'Somme de fractions', 'frac.produit': 'Produit de fractions',
  'frac.quotient': 'Quotient de fractions', 'frac.simplifier': 'Simplifier une fraction', 'frac.quantite': "Fraction d'une quantité",
  'frac.priorite': 'Priorités avec des fractions', 'frac.decimale': "Écriture décimale d'une fraction", 'frac.ordre': 'Ranger des fractions',
  'pui.dix': 'Puissances de 10', 'pui.sci': 'Écriture scientifique', 'pui.sci.produit': 'Calculer en écriture scientifique',
  'pui.valeur': "Valeur d'une puissance", 'rac.carre': 'Racine carrée', 'rac.identite': 'Calculer avec des racines',
  'ari.premier': 'Nombres premiers', 'ari.decomp': 'Décomposition en facteurs premiers', 'ari.divisible': 'Critères de divisibilité',
  'ari.diviseurs': "Diviseurs d'un nombre", 'lit.reduire': 'Réduire une expression', 'lit.developper': 'Développer (simple distributivité)',
  'lit.double': 'Double distributivité', 'lit.identite': 'Identité remarquable', 'lit.factoriser': 'Factoriser',
  'lit.valeur': "Valeur d'une expression", 'eq.lineaire': 'Équation du premier degré', 'eq.produit': 'Équation produit nul',
  'pc.valeur': 'Programme de calcul : valeur', 'pc.expression': 'Programme de calcul : expression', 'prop.quatrieme': 'Quatrième proportionnelle',
  'prop.evolution': 'Hausses et baisses en pourcentage', 'prop.coef': 'Coefficient multiplicateur', 'prop.pourcentage': 'Calculer un pourcentage',
  'prop.vitesse': 'Vitesse moyenne', 'prop.echelle': 'Échelles', 'fon.image': 'Image par une fonction', 'fon.antecedent': 'Antécédent par une fonction',
  'fon.lineaire': 'Fonction linéaire', 'sta.moyenne': 'Moyenne', 'sta.mediane': 'Médiane', 'sta.etendue': 'Étendue',
  'pro.urne': 'Probabilités : tirage dans une urne', 'pro.de': 'Probabilités : lancer de dé', 'pro.contraire': 'Événement contraire',
  'nom.droite': 'Abscisse sur une droite graduée', 'frac.ecritures': 'Fraction, décimal, pourcentage', 'rac.encadrer': 'Encadrer une racine carrée',
  'lit.traduire': 'Traduire une phrase en expression', 'eq.probleme': 'Mettre un problème en équation', 'prop.part': "Pourcentage d'une quantité",
  'prop.initial': 'Retrouver le prix avant réduction', 'prop.successives': 'Évolutions successives', 'prop.reconnaitre': 'Reconnaître la proportionnalité',
  'fon.expression': "Expression d'une fonction affine", 'sta.effectifs': "Lire un tableau d'effectifs", 'pro.contenu': 'Probabilités : retrouver un effectif',
  'pro.deux': 'Probabilités : deux tirages', 'ang.triangle': "Angles d'un triangle", 'gra.conversion': "Convertir des unités", 'gra.duree': 'Convertir des durées',
  'gra.aire': 'Périmètres et aires', 'gra.volume': 'Volumes',
  'pyth.hyp': "Pythagore : calculer l'hypoténuse", 'pyth.cote': "Pythagore : calculer un côté de l'angle droit", 'pyth.reciproque': 'Réciproque de Pythagore',
  'thales.longueur': 'Thalès : calculer une longueur', 'thales.cote': "Thalès : calculer la longueur d'un côté", 'agr.mesure': 'Agrandir ou réduire : longueurs, aires, volumes',
  'agr.rapport': "Rapport d'agrandissement ou de réduction",
  'tra.image': "Image d'une figure : symétries, translation", 'tra.reconnaitre': 'Reconnaître une transformation', 'tra.coordonnees': 'Symétries dans un repère',
  'tra.mesure': 'Ce que les transformations conservent', 'tra.rotation': 'Rotations', 'tra.homothetie': 'Homothéties',
  'lec.coordonnees': "Lire les coordonnées d'un point", 'lec.placer': 'Repérer un point par ses coordonnées', 'lec.image': 'Lire une image sur une courbe', 'lec.antecedent': 'Lire des antécédents sur une courbe',
  'lec.traduire': 'Point de la courbe, image et antécédent', 'lec.appartenir': 'Un point est-il sur la courbe ?', 'lec.droite': "Droite et expression d'une fonction affine", 'lec.croisement': 'Résoudre f(x) = g(x) sur un graphique',
  'lec.tarifs': 'Comparer deux tarifs sur un graphique', 'lec.trajet': 'Graphique distance et temps', 'lec.grandeur': "Lire l'évolution d'une grandeur", 'lec.recit': 'Du récit au graphique',
  'lec.barres': 'Lire un diagramme en barres', 'lec.secteurs': 'Lire un diagramme circulaire',
  'scr.polygone': 'Scratch : tracer un polygone régulier', 'scr.figure': 'Scratch : du script à la figure', 'scr.deplacement': 'Scratch : déplacements et coordonnées', 'scr.affectation': 'Scratch : « mettre à » et « ajouter à »',
  'scr.boucle': 'Scratch : une variable dans une boucle', 'scr.jusqua': "Scratch : répéter jusqu'à ce que…", 'scr.si': 'Scratch : si… alors… sinon', 'scr.calcul': "Scratch : d'un script à une expression",
  'scr.hasard': 'Scratch : hasard et probabilités', 'scr.motif': 'Scratch : répéter un motif', 'scr.compteur': 'Algorithmique : additionner avec un compteur', 'scr.echange': 'Algorithmique : échanger deux variables',
  'rel.enquete': 'Retrouver deux relatifs par leur somme et leur produit', 'frac.reste': "Prendre une fraction d'un reste", 'pui.chiffres': "Compter les chiffres d'un nombre",
  'ari.partage': 'Partages et rencontres : diviseurs et multiples communs', 'eq.carre': "Mettre un problème d'aire en équation", 'pc.egalite': 'Comparer deux programmes de calcul',
  'prop.retour': 'Revenir au prix de départ', 'fon.points': 'Fonction affine connue par deux images', 'sta.groupes': 'Moyenne de deux groupes', 'pro.aumoins': 'Probabilités : au moins une fois',
  'dro.aires': 'Médiane et aires', 'pyth.espace': "Pythagore dans l'espace", 'thales.equation': 'Thalès et équation', 'agr.cone': 'Volume et hauteur dans un cône',
  'tri.cotes': 'Côté adjacent, côté opposé, hypoténuse', 'tri.cosinus': "Cosinus d'un angle aigu", 'tri.rapport': 'Calculer un cosinus, un sinus ou une tangente', 'tri.choisir': 'Choisir entre cosinus, sinus et tangente',
  'tri.longueur': 'Trigonométrie : calculer une longueur', 'tri.diviser': "Trigonométrie : l'inconnue au dénominateur", 'tri.angle': "Trigonométrie : trouver la mesure d'un angle", 'tri.pythagore': 'Pythagore, puis trigonométrie',
  'tri.complementaire': 'Sinus et cosinus de deux angles complémentaires', 'tri.ordre': 'Comparer des cosinus et des sinus', 'tri.pente': 'Pente et tangente', 'tri.hauteur': 'Mesurer une hauteur à distance',
  'tri.identite': "Passer d'un rapport trigonométrique à un autre", 'tri.roue': 'Hauteur sur une grande roue', 'tri.aire': "Aire d'un triangle avec un sinus", 'tri.visees': 'Mesurer une hauteur par deux visées'
};
