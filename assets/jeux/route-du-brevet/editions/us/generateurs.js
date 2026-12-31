/* =====================================================================
   ÉDITION DU MASSACHUSETTS · générateurs de questions, en anglais des États-Unis
   ---------------------------------------------------------------------
   Remplace generateurs.js (même contrat : voir l'en-tête de ce fichier). Banque commune aux niveaux MCAS : ce sont les étapes
   (mcas-8/mondes.js) et le plan (mcas-8/examen.js) qui choisissent, jamais les générateurs.
   Socle commun aux États-Unis : aucun lieu, aucun nom d'examen ici. Le domaine 8.F du Massachusetts reprend celui des Common Core State
   Standards ; ce qui tient à un État ou à un examen (format, mondes, lieux, univers) est dans le dossier de cet examen.
   Tous les énoncés sont écrits pour ce jeu, avec des données inventées : aucune question du MCAS n'est reprise.
   Point décimal, virgule des milliers, unités des États-Unis. Un dollar s'écrit &#36; (usd) et reste hors des formules : « $ » en ouvrirait une.
   La notation f(x) n'est pas exigée en grade 8 (Massachusetts Curriculum Framework for Mathematics, 2017, domaine 8.F) : elle n'apparaît
   que dans les questions « Go further » (horsPlan).
   ===================================================================== */
const R = {
  alea: () => Math.random(),
  ent(a, b) { return a + Math.floor(R.alea() * (b - a + 1)); },
  nz(a, b) { let n; do { n = R.ent(a, b); } while (!n); return n; },
  choix(t) { return t[Math.floor(R.alea() * t.length)]; },
  melange(t) { const u = t.slice(); for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(R.alea() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } return u; },
  vrai(p = 0.5) { return R.alea() < p; }
};
const GENS_VF = [];
/* Hasard rejouable : voir generateurs.js. */
function avecGraine(g, f) {
  const hasardDuNavigateur = Math.random;
  Math.random = () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return f(); } finally { Math.random = hasardDuNavigateur; }
}
const tq = (x, m) => texQ(Q.de(x), m);
const Pa = x => (Q.de(x).negatif ? `(${tq(x)})` : tq(x));
const pl = (n, s, p) => (n === 1 ? s : p || s + 's');
const usd = n => `&#36;${n}`;
const fautes = (rep, ...liste) => liste.filter(Boolean).filter(([v], i, t) => !memeReponse(v, rep) && t.findIndex(([w]) => memeReponse(w, v)) === i);
const tabla = lignes => `<table class="donnees">${lignes.map(([t, ...c]) => `<tr><th scope="row">${t}</th>${c.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
/* 3x - 5, -x + 2, 4x, 7 : m et b sont des nombres entiers ou des Q. */
const signe = b => (Q.de(b).negatif ? ` - ${tq(Q.de(b).abs())}` : ` + ${tq(b)}`);
const lin = (m, b, v = 'x') => { m = Q.de(m); const t = m.nul ? '' : (m.abs().egal(1) ? (m.negatif ? '-' : '') : tq(m)) + v; return !t ? tq(b) : t + (Q.de(b).nul ? '' : signe(b)); };
const couple = ([x, y]) => `(${x}, ${y})`;
const diff = (a, b) => (b < 0 ? `${a} - (${b})` : `${a} - ${b}`);

/* ---------- Courbes ---------- Mêmes tracés que le jeu français (generateurs.js) : entre deux nœuds voisins, la courbe est monotone. */
function pentes(p) {
  const d = p.slice(1).map(([x, y], i) => (y - p[i][1]) / (x - p[i][0])), n = d.length;
  if (n === 1) return [d[0], d[0]];
  const m = p.map((_, i) => { if (!i || i === n) return 0; const a = d[i - 1], b = d[i]; return a * b <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.abs(a), 3 * Math.abs(b)); });
  const bout = (a, b) => (a * (3 * a - b) <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(3 * a - b) / 2, 3 * Math.abs(a)));
  m[0] = bout(d[0], m[1]); m[n] = bout(d[n - 1], m[n - 1]);
  return m;
}
const bezier = (p, repos) => { const m = pentes(p); if (repos) m[0] = m[m.length - 1] = 0; return p.slice(1).map((b, i) => { const a = p[i], h = (b[0] - a[0]) / 3; return [a, [a[0] + h, a[1] + h * m[i]], [b[0] - h, b[1] - h * m[i + 1]], b]; }); };
const passages = (p, k) => p.filter(([, y]) => y === k).length + p.filter(([, y], i) => i && (p[i - 1][1] - k) * (y - k) < 0).length;
const PROFILS = [[-2, 1, 3, 2, 0, -1, 0, 2, 3], [3, 1, 0, 1, 3, 4, 3, 1, -2], [2, 0, -1, 0, 2, 3, 2, 0, -2], [1, 3, 4, 3, 1, -1, -2, -1, 1], [-1, 1, 2, 1, -1, -2, -1, 1, 2], [3, 1, -1, -2, -1, 1, 3, 4, 3]];
const CADRE = { x: { min: -5, max: 5, pas: 1, ecrit: 1 }, y: { min: -4, max: 4, pas: 1, ecrit: 1 } };
function courbe() {
  let ys = R.choix(PROFILS).slice(); if (R.vrai()) ys.reverse(); if (R.vrai()) ys = ys.map(y => -y);
  const dy = R.ent(-4 - Math.min(...ys), 4 - Math.max(...ys)), x0 = R.ent(-5, -3), p = ys.map((y, i) => [x0 + i, y + dy]);
  return { p, fig: { nom: 'repere', ...CADRE, courbes: [{ p, bouts: true }] } };
}
/* Premier quadrant, avec des unités : la droite y = b + mx, de x = 0 à x = n carreaux ; tous les nombres en carreaux, sauf px et py (valeur d'un carreau). */
const quadrant = (nx, px, tx, ny, py, ty, courbes, ex = 1) => ({ nom: 'repere', x: { min: 0, max: nx * px, pas: px, ecrit: ex, titre: tx }, y: { min: 0, max: ny * py, pas: py, ecrit: 2, titre: ty }, courbes });
const ligne = p => ({ p, droit: true });

/* Allures des vignettes « which graph tells this story? », dans un cadre de 10 sur 10 (voir generateurs.js). */
const ALLURES = {
  monte: { p: [[0, 1], [10, 9]], dit: 'a straight line that rises' },
  proportion: { p: [[0, 0], [9.5, 9]], dit: 'a straight line that rises from the origin' },
  descend: { p: [[0, 9], [10, 1]], dit: 'a straight line that falls' },
  constante: { p: [[0, 5], [10, 5]], dit: 'a horizontal segment' },
  bosse: { p: [[0, 1.5], [5, 8.5], [10, 1.5]], dit: 'a curve that rises, then falls' },
  creux: { p: [[0, 8.5], [5, 1.5], [10, 8.5]], dit: 'a curve that falls, then rises' },
  vagues: { repos: true, p: [[0, 8.5], [2.5, 1], [5, 8.5], [7.5, 1], [10, 8.5]], dit: 'a curve that falls and rises twice' },
  freine: { p: [[0, 0], [1.2, 4], [3.6, 7], [7, 8.4], [10, 9]], dit: 'a curve that starts at the origin and rises more and more slowly' },
  accelere: { p: [[0, 0], [3, .6], [6.4, 2], [8.8, 5], [10, 9]], dit: 'a curve that starts at the origin and rises faster and faster' },
  tiedit: { p: [[0, 9], [1.4, 5.8], [3.6, 3.7], [6.6, 2.7], [10, 2.4]], dit: 'a curve that falls more and more slowly and never reaches the horizontal axis' },
  epuise: { p: [[0, 9], [10, 0]], dit: 'a straight line that falls to the horizontal axis' },
  tombe: { p: [[0, 9], [3.4, 8.4], [6.4, 7], [8.8, 4], [10, 0]], dit: 'a curve that falls faster and faster to the horizontal axis' },
  lentRapide: { p: [[0, 0], [4, 1.8], [6, 1.8], [9.5, 9]], droit: true, dit: 'a gently rising segment, a horizontal segment, then a steep rising segment' },
  rapideLent: { p: [[0, 0], [3.5, 7.2], [5.5, 7.2], [9.5, 9]], droit: true, dit: 'a steep rising segment, a horizontal segment, then a gently rising segment' },
  retour: { p: [[0, 0], [3.5, 6.5], [6, 6.5], [9.5, 0]], droit: true, dit: 'a rising segment, a horizontal segment, then a segment that falls back to the horizontal axis' },
  verticale: { p: [[5, 0], [5, 9]], droit: true, dit: 'a vertical segment' },
  couchee: { echange: true, p: [[1, 10], [3, 3], [5, 1], [7, 3], [9, 10]], dit: 'a parabola on its side, open to the right' },
  cercle: { rond: true, p: [[5, 5]], dit: 'a circle' }
};
/* [récit, grandeur en ordonnée, question, allure juste, explication, { allure fausse : ce qu'elle révèle }] */
const RECITS = [
  ['Maya bikes up a hill and then coasts down the other side.', 'speed', 'Maya’s speed', 'creux', 'Maya slows down on the way up and speeds up on the way down, so the curve falls and then rises. A graph is not a picture of the hill: it shows how a quantity changes.',
    { bosse: 'This graph has the shape of the hill. But the vertical axis shows speed, not height.', constante: 'This graph says that the speed never changes, even on the hill.', monte: 'This graph says that Maya keeps speeding up, even on the way up.' }],
  ['A sledder starts at the top of a snowy hill and goes faster and faster all the way down.', 'speed', 'the sledder’s speed', 'monte', 'The sledder goes down, but the speed goes up, so the graph of the speed rises.',
    { descend: 'This graph has the shape of the hill. But the vertical axis shows speed, and the speed is increasing.', constante: 'This graph says that the speed does not change.', bosse: 'This graph says that the sledder slows down at the end.' }],
  ['A boat travels in a circle around a lighthouse. The lighthouse is at the center of the circle.', 'distance', 'the boat’s distance from the lighthouse', 'constante', 'Every point of a circle is the same distance from its center. The distance to the lighthouse never changes, so the graph is horizontal.',
    { cercle: 'This is the boat’s path seen from above, not a graph of its distance: at a single moment, it would show two different distances.', bosse: 'This graph says that the boat moves away from the lighthouse and then comes back.', monte: 'This graph says that the boat keeps moving away from the lighthouse.' }],
  ['A sailboat follows a straight course. It gets closer to a buoy, passes it, and then moves away from it.', 'distance', 'the distance from the sailboat to the buoy', 'creux', 'The distance to the buoy decreases while the sailboat approaches it and increases afterward, so the curve falls and then rises.',
    { constante: 'The course is straight, but the distance to the buoy still changes.', bosse: 'This graph says that the sailboat starts by moving away from the buoy.', descend: 'This graph says that the sailboat keeps getting closer to the buoy and never moves away.' }],
  ['Water flows at a constant rate into an empty bucket shaped like a cylinder.', 'height', 'the height of the water in the bucket', 'proportion', 'The bucket has the same width everywhere, so the water rises by the same amount every second. The graph is a straight line that starts at the origin.',
    { verticale: 'This looks like the side of the bucket. As a graph, it would show every height at the same moment.', constante: 'This graph says that the water level does not rise.', freine: 'This graph says that the water rises more and more slowly. That would be a container that gets wider toward the top.' }],
  ['Water flows at a constant rate into an empty vase that is narrow at the bottom and wide at the top.', 'height', 'the height of the water in the vase', 'freine', 'Where the vase is narrow, the water rises quickly. Higher up, it takes more water to gain one inch, so the height increases more and more slowly.',
    { proportion: 'This graph fits a cylinder, which has the same width everywhere.', accelere: 'This graph says that the water rises faster and faster. That would be a vase that is wide at the bottom and narrow at the top.', constante: 'This graph says that the water level does not rise.' }],
  ['At high tide, Leo starts recording the depth of the water at a pier. He stops two high tides later.', 'depth', 'the depth of the water', 'vagues', 'The water starts high, falls to low tide, comes back to high tide, and does it all again: the curve falls and rises twice.',
    { creux: 'This graph shows only one low tide, so it ends at the next high tide, not two high tides later.', constante: 'This graph says that there is no tide.', descend: 'This graph says that the water keeps going down and never comes back.' }],
  ['Ana walks to the subway station, waits for the train, and then rides the train to school.', 'distance', 'the total distance that Ana has traveled', 'lentRapide', 'Ana moves slowly on foot, stays still at the station, and then moves fast on the train: a gentle segment, a horizontal segment, then a steep segment.',
    { rapideLent: 'This graph says that Ana walks faster than the train. The steeper the segment, the greater the speed.', retour: 'The total distance traveled never decreases. Even when you walk back, you add distance.', proportion: 'This graph says that Ana always moves at the same speed and never stops.' }],
  ['A cup of hot chocolate cools on a table in a warm room.', 'temp.', 'the temperature of the hot chocolate', 'tiedit', 'The drink cools quickly at first and then more and more slowly. Its temperature gets close to the temperature of the room but does not go below it.',
    { epuise: 'This graph says that the temperature drops all the way to zero. The drink cannot get colder than the room.', tombe: 'This graph says that the drink cools faster and faster, all the way to zero.', monte: 'This graph says that the drink gets warmer.' }]
];
/* Marée d'un jour inventé, heure par heure, entre deux pleines mers : 1, 2, 3, 3, 2 puis 1 douzième du marnage par heure (rule of twelfths). */
const MAREE = [12, 11, 9, 6, 3, 1, 0, 1, 3, 6, 9, 11, 12];
const maree = () => { const d = R.ent(-1, 1), p = Array.from({ length: 13 }, (_, h) => [h, MAREE[(h - d + 12) % 12]]); return { d, p, fig: { nom: 'repere', x: { min: 0, max: 12, pas: 1, ecrit: 2, titre: 'Time (hours)' }, y: { min: 0, max: 13, pas: 1, ecrit: 3, titre: 'Water level (feet)' }, courbes: [{ p }] } }; };

const GEN = {
  /* =========== WHAT IS A FUNCTION? (8.F.A.1) =========== */
  'fun.rule'() {
    const m = R.ent(2, 9), b = R.nz(-12, 12), x = R.nz(-8, 9), rep = m * x + b;
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [m * (x + b), `The order matters: multiply first, then ${b < 0 ? 'subtract' : 'add'}.`], x < 0 && [-m * x + b, 'Check the sign: a positive number times a negative number is negative.'], [m * x - b, `Check the second step: the machine ${b < 0 ? 'subtracts' : 'adds'} ${Math.abs(b)}.`],
      [m * x, `That is the result of the first step. The machine still has to ${b < 0 ? 'subtract' : 'add'} ${Math.abs(b)}.`], [m + x + b, `The first step is a multiplication by ${m}, not an addition.`]),
    q: L`A function machine multiplies each input by $${m}$ and then ${b < 0 ? 'subtracts' : 'adds'} $${Math.abs(b)}$. What is the output when the input is $${x}$?`, e: L`Multiply first, then ${b < 0 ? 'subtract' : 'add'}: $${m} \times ${Pa(x)}${signe(b)} = ${m * x}${signe(b)} = ${rep}$.` };
  },
  'fun.square'() {
    const a = R.ent(2, 5), c = R.nz(-9, 9), x = -R.ent(2, 5), rep = a * x * x + c;
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [a * a * x * x + c, L`The exponent applies only to $x$, not to $${a}$. Square $x$ first, then multiply by $${a}$.`], [-a * x * x + c, L`The square of a negative number is positive: $(${x})^2 = ${x * x}$.`], [2 * a * x + c, L`$x^2$ means $x \times x$, not $2x$.`], [a * x * x, L`One step is missing: ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$.`], [a * x + c, L`The exponent was left out: $x$ must be squared.`]),
    q: L`A function has the rule $y = ${lin(a, c, 'x^2')}$. What is the value of $y$ when $x = ${x}$?`, e: L`Replace $x$ with $${x}$ and square it first: $${a} \times (${x})^2${signe(c)} = ${a} \times ${x * x}${signe(c)} = ${rep}$.` };
  },
  'fun.input'() {
    const m = R.ent(2, 9), b = R.nz(-12, 12), x = R.nz(-6, 10), y = m * x + b;
    return { type: 'num', rep: new Q(x), forme: 'libre', pieges: fautes(x,
      [m * y + b, L`$${y}$ is the output, so it replaces $y$, not $x$.`], [new Q(y + b, m), `To undo the ${b < 0 ? 'subtraction' : 'addition'}, ${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)} on both sides.`], [y - b, L`That is the value of $${m}x$. Now divide by $${m}$.`], [y - b - m, L`$${m}x$ means $${m} \times x$. To undo a multiplication, divide.`], [-x, 'Check the sign of your answer by substituting it into the rule.']),
    q: L`A function has the rule $y = ${lin(m, b)}$. Which input $x$ gives the output $${y}$?`, e: L`Solve $${lin(m, b)} = ${y}$. ${b < 0 ? 'Add' : 'Subtract'} $${Math.abs(b)}$ on both sides: $${m}x = ${y - b}$. Divide by $${m}$: $x = ${x}$. Check: $${m} \times ${Pa(x)}${signe(b)} = ${y}$.` };
  },
  'fun.relation'() {
    const suite = double => { const xs = R.melange([-3, -2, -1, 0, 1, 2, 3, 4, 5, 6]).slice(0, 4), ys = R.melange([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); if (double) { xs[3] = xs[0]; } else ys[3] = ys[0]; return xs.map((x, i) => [x, ys[i]]); };
    const bon = suite(false), faux = [suite(true), suite(true), suite(true)], ecrit = s => s.map(c => `$${couple(c)}$`).join(', ');
    const o = [bon, ...faux].map(s => (s === bon ? R.melange(s) : (() => { let t; do { t = R.melange(s); } while (Math.abs(t.findIndex(c => c === s[0]) - t.findIndex(c => c === s[3])) < 2); return t; })()));
    return { type: 'qcm', q: L`Each list of ordered pairs $(x, y)$ is a relation. Which relation is a function of $x$?`, o: o.map(ecrit),
      pieges: ['', ...faux.map(s => L`Look at the input $${s[0][0]}$: it has two different outputs, $${s[0][1]}$ and $${s[3][1]}$.`)],
      e: L`In a function, each input has exactly one output. Here, the four inputs are all different. Two of them, $${bon[0][0]}$ and $${bon[3][0]}$, share the output $${bon[0][1]}$, and that is allowed.` };
  },
  'fun.missing'() {
    const t = R.melange([-4, -2, -1, 1, 2, 3, 5, 6, 8, 9]), xs = t.slice(0, 3), libres = t.slice(3, 5), ys = [...R.melange([10, 11, 12, 13, 14, 15]).slice(0, 4)], i = R.ent(0, 2);
    return { type: 'qcm', q: L`The table shows some pairs of a relation. One input is hidden behind the letter $k$.${tabla([['$x$', ...xs, '$k$'], ['$y$', ...ys]])}For which value of $k$ is this relation <strong>not</strong> a function of $x$?`,
      o: [`$${xs[i]}$`, `$${ys[i]}$`, ...libres.map(x => `$${x}$`)], pieges: ['', L`$${ys[i]}$ is an output in the table, not an input. An input of $${ys[i]}$ would be new, with only one output.`, ...libres.map(x => L`$${x}$ is not in the first row yet. It would be a new input, with only one output.`)],
      e: L`The input $${xs[i]}$ already has the output $${ys[i]}$. If $k = ${xs[i]}$, the same input would also have the output $${ys[3]}$. One input with two different outputs: not a function.` };
  },
  'fun.graph'() {
    const { p, fig } = courbe();
    if (R.vrai()) {
      let n; do { n = R.choix(p); } while (n[0] === n[1]); const [x, y] = n, inverse = p.filter(c => c[1] === x);
      return { type: 'num', fig, rep: new Q(y), forme: 'entier', pieges: fautes(y, inverse.length === 1 && [inverse[0][0], L`You started from $y = ${x}$ on the vertical axis. The input $x$ is on the horizontal axis.`], y && [-y, 'Check the sign: is the point above or below the horizontal axis?'], [x, 'That is the input. Move vertically to the curve, and then read the output on the vertical axis.']),
        q: L`The graph shows a function. What is the output when the input is $x = ${x}$?`, e: L`Start at $${x}$ on the horizontal axis, move vertically to the curve, and then read the vertical axis: the point is $${couple([x, y])}$, so the output is $${y}$.` };
    }
    let k; do { k = R.ent(-4, 4); } while (passages(p, k) < 1); const n = passages(p, k), h = p.find(c => c[0] === k);
    return { type: 'num', fig, rep: new Q(n), forme: 'entier', pieges: fautes(n, h && [h[1], L`That is the output for the input $${k}$. Here $${k}$ is the output, so start on the vertical axis.`], [n + 1, 'Count only the points where the curve meets the horizontal line, including its two ends.'], n > 1 && [1, 'An input has only one output, but one output can come from several inputs.'], [k, 'That is the output itself. Count the points of the curve at this height.']),
      q: L`The graph shows a function. How many different inputs give the output $y = ${k}$?`, e: L`Imagine the horizontal line through $${k}$ on the vertical axis. It meets the curve at $${n}$ ${pl(n, 'point')}, so $${n}$ ${n === 1 ? 'input gives' : 'inputs give'} this output.${n > 1 ? ' Several inputs may share an output: it is still a function.' : ''}` };
  },
  'fun.notation'() {
    const a = R.ent(4, 9), c = R.ent(1, a - 2), x = R.nz(-5, 8), b = R.nz(-12, 12), d = (a - c) * x + b;
    if (!d || d === b) return GEN['fun.notation']();
    return { type: 'num', rep: new Q(x), forme: 'libre', pieges: fautes(x,
      [a * x + b, 'That is the common output. The question asks for the input.'], [new Q(d + b, a - c), L`Check the sign when you move $${Math.abs(b)}$ to the other side.`], [new Q(d - b, a + c), L`Subtract $${c === 1 ? '' : c}x$ from both sides: the $x$ terms are not added.`], [d - b, L`That is the value of $${a - c}x$. Now divide by $${a - c}$.`]),
    q: L`The notation $f(x)$ (read “$f$ of $x$”) means “the output of function $f$ when the input is $x$”. Two functions are given by $f(x) = ${lin(a, b)}$ and $g(x) = ${lin(c, d)}$. For which input $x$ is $f(x) = g(x)$?`,
    e: L`Solve $${lin(a, b)} = ${lin(c, d)}$. Subtract $${c === 1 ? '' : c}x$ from both sides: $${lin(a - c, b)} = ${d}$. Then $${a - c}x = ${d - b}$ and $x = ${x}$. Check: $f(${x}) = ${a * x + b}$ and $g(${x}) = ${c * x + d}$.` };
  },

  /* =========== RATE OF CHANGE (8.F.A.2, 8.F.A.3) =========== */
  'rate.points'() {
    let x1, y1, x2, y2; do { x1 = R.ent(-5, 4); x2 = x1 + R.ent(2, 7); y1 = R.ent(-8, 8); y2 = R.ent(-8, 8); } while (y1 === y2 || y2 - y1 === x2 - x1 || y1 - y2 === x2 - x1);
    const dy = y2 - y1, dx = x2 - x1, rep = new Q(dy, dx);
    return { type: 'num', rep, forme: 'libre', pieges: fautes(rep,
      [new Q(dx, dy), L`This is the change in $x$ divided by the change in $y$. Slope is the change in $y$ divided by the change in $x$.`], [new Q(-dy, dx), 'Check the sign: subtract in the same order in the numerator and in the denominator.'], [dy, L`That is the change in $y$. Now divide by the change in $x$.`],
      x1 + x2 !== 0 && [new Q(y1 + y2, x1 + x2), 'A change is a difference: subtract the coordinates instead of adding them.'], x1 + x2 !== 0 && [new Q(dy, x1 + x2), L`Check the change in $x$: $${diff(x2, x1)} = ${dx}$.`], [new Q(y1 + y2, dx), L`Check the change in $y$: $${diff(y2, y1)} = ${dy}$.`]),
    q: L`What is the slope of the line that passes through $${couple([x1, y1])}$ and $${couple([x2, y2])}$?`, e: L`Slope is the change in $y$ divided by the change in $x$: $\dfrac{${diff(y2, y1)}}{${diff(x2, x1)}} = \dfrac{${dy}}{${dx}}${rep.entier || pgcdN(Math.abs(dy), dx) > 1 ? ` = ${tq(rep, 'frac')}` : ''}$.` };
  },
  'rate.table'() {
    const S = R.choix([['A shuttle bus drives at a constant speed.', 'Time (min)', 'Distance from the stop (ft)', 'What is its speed, in feet per minute?', [120, 150, 200, 250, 300], 'feet per minute'], ['A pump fills a swimming pool at a constant rate.', 'Time (min)', 'Water in the pool (gal)', 'At what rate does the pump fill the pool, in gallons per minute?', [6, 8, 9, 12, 15], 'gallons per minute'], ['A machine folds paper boxes at a constant rate.', 'Time (min)', 'Boxes folded so far', 'How many boxes does it fold per minute?', [4, 6, 7, 11, 14], 'boxes per minute']]);
    const m = R.choix(S[4]), s = R.ent(2, 5), x1 = R.ent(1, 4), b = m * R.ent(1, 6), xs = [0, 1, 2, 3].map(i => x1 + i * s), ys = xs.map(x => m * x + b);
    return { type: 'num', rep: new Q(m), forme: 'entier', pieges: fautes(m,
      [m * s, L`$${tq(m * s)}$ is the change from one column to the next, but the time changes by $${s}$ minutes, not $1$.`], [new Q(ys[0], x1), 'Dividing one value by its time works only if the graph starts at the origin. Compare two columns instead.'], [new Q(s, m * s), `This is the number of minutes for one unit. The question asks for ${S[5]}.`], [new Q(ys[3], xs[3]), 'Dividing one value by its time works only if the graph starts at the origin. Compare two columns instead.']),
    q: `${S[0]}${tabla([[S[1], ...xs], [S[2], ...ys.map(y => `$${tq(y)}$`)]])}${S[3]}`, e: L`From the first column to the second, the time increases by $${xs[1]} - ${xs[0]} = ${s}$ minutes and the other quantity increases by $${tq(ys[1])} - ${tq(ys[0])} = ${tq(m * s)}$. The rate of change is $\dfrac{${tq(m * s)}}{${s}} = ${m}$ ${S[5]}. Any two columns give the same rate.` };
  },
  'rate.graph'() {
    const S = R.choix([['The graph shows the distance traveled by a cyclist since the beginning of a two-day trip. The second day starts at time 0.', 'Time (hours)', 'Distance (miles)', 'What is the cyclist’s speed, in miles per hour?', [4, 6], 'miles per hour'], ['The graph shows the amount of water in a tank while it is being filled.', 'Time (minutes)', 'Water (gallons)', 'How many gallons of water are added each minute?', [5, 10, 20], 'gallons per minute'], ['The graph shows the total number of pages that a printer has printed.', 'Time (minutes)', 'Pages printed', 'How many pages does it print per minute?', [10, 20], 'pages per minute']]);
    const py = R.choix(S[4]), [h, w] = R.choix([[1, 1], [2, 1], [1, 2], [3, 2]]), b = R.ent(1, 3), n = Math.min(6, Math.floor((8 - b) / h) * w), rep = new Q(h * py, w), P = Array.from({ length: Math.floor(n / w) + 1 }, (_, i) => [i * w, (b + i * h) * py]);
    return { type: 'num', fig: quadrant(6, 1, S[1], 9, py, S[2], [{ ...ligne([P[0], P[P.length - 1]]), n: P }]), rep, forme: 'libre', pieges: fautes(rep,
      [new Q(h, w), L`You counted squares. On the vertical axis, each square is worth $${py}$, not $1$.`], [new Q(P[1][1], P[1][0]), L`The line does not start at the origin. Use the change between two points of the line, not one point alone.`], [h * py, w > 1 && L`That is the change over $${w}$ units of time. Divide by $${w}$.`], [b * py, 'That is the value at time 0, not the rate of change.'], [new Q(w, h * py), 'This is the change in time divided by the change in the other quantity. Turn the fraction over.']).filter(([, t]) => t),
    q: `${S[0]} ${S[3]}`, e: L`Choose two points where the line crosses the grid: $${couple(P[0])}$ and $${couple(P[1])}$. The rate of change is $\dfrac{${P[1][1]} - ${P[0][1]}}{${P[1][0]} - ${P[0][0]}} = ${rep.entier && w === 1 ? tq(rep) : L`\dfrac{${h * py}}{${w}} = ${tq(rep)}`}$ ${S[5]}.` };
  },
  'rate.compare'() {
    let m1, m2; do { m1 = R.ent(2, 12); m2 = R.ent(2, 12); } while (m1 === m2);
    const b1 = R.ent(1, 15), b2 = R.ent(1, 15), x1 = R.ent(1, 3), s = R.ent(2, 3), xs = [0, 1, 2, 3].map(i => x1 + i * s), ys = xs.map(x => m2 * x + b2), rep = Math.abs(m1 - m2), [g, p] = m1 > m2 ? ['A', 'B'] : ['B', 'A'];
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [Math.abs(m1 - m2 * s), L`In the table, $y$ increases by $${m2 * s}$ from one column to the next, but $x$ increases by $${s}$. Divide to get the rate.`], [Math.abs(b1 - ys[0]), 'You compared two values of the functions. The question is about their rates of change.'], [Math.abs(b1 - b2), 'That is the difference between the initial values, not between the rates of change.'], [Math.max(m1, m2), 'That is the greater rate of change. Now subtract the other one.'], [m1 + m2, '“How much greater” asks for a difference, not a sum.'], [Math.abs(b1 - m2), L`In $y = ${lin(m1, b1)}$, the rate of change is $${m1}$, the number that multiplies $x$.`]),
    q: L`Function A has the equation $y = ${lin(m1, b1)}$. Function B is also linear and is given by the table.${tabla([['$x$', ...xs], ['$y$', ...ys]])}How much greater is the rate of change of Function ${g} than the rate of change of Function ${p}?`,
    e: L`The rate of change of Function A is $${m1}$, the number that multiplies $x$. For Function B, use two columns: $\dfrac{${ys[1]} - ${ys[0]}}{${xs[1]} - ${xs[0]}} = \dfrac{${m2 * s}}{${s}} = ${m2}$. The difference is $${Math.max(m1, m2)} - ${Math.min(m1, m2)} = ${rep}$.` };
  },
  'rate.linear'() {
    const k = R.ent(2, 9), a = R.ent(2, 6), c = R.ent(3, 8), [bon, pourquoi] = R.choix([[`y = x^2 + ${k}`, L`$x$ is squared: when $x$ goes from $0$ to $1$, $y$ increases by $1$, but from $1$ to $2$ it increases by $3$.`], [L`y = \dfrac{${2 * k}}{x}`, L`$x$ is in the denominator: when $x$ goes from $1$ to $2$, $y$ changes by $-${k}$, but from $2$ to $4$ it changes by only $${tq(new Q(-k, 2))}$. That is a different rate.`], [`y = ${k} - x^2`, L`$x$ is squared: when $x$ goes from $0$ to $1$, $y$ decreases by $1$, but from $1$ to $2$ it decreases by $3$.`], ['y = x^3', L`$x$ is cubed: when $x$ goes from $0$ to $1$, $y$ increases by $1$, but from $1$ to $2$ it increases by $7$.`]]);
    const faux = R.melange([[L`y = \dfrac{x}{${a}} - ${k}`, L`Dividing $x$ by $${a}$ is the same as multiplying it by $\dfrac{1}{${a}}$. The rate of change is always $\dfrac{1}{${a}}$: this function is linear.`], [`y = ${k} - ${a}x`, L`The rate of change is always $-${a}$. The order of the terms does not matter: this function is linear.`], [`y = ${a}(x + ${k})`, L`This is the same as $y = ${a}x + ${a * k}$: a linear function.`], [`y = ${c}`, L`$y$ is always $${c}$, so the rate of change is always $0$. The graph is a horizontal line: this function is linear.`], [`y = -${a}x`, L`This is $y = mx + b$ with $b = 0$: the graph is a line through the origin.`]]).slice(0, 3);
    return { type: 'qcm', q: 'Which equation does <strong>not</strong> represent a linear function?', o: [bon, ...faux.map(f => f[0])].map(t => `$${t}$`), pieges: ['', ...faux.map(f => f[1])], e: L`A linear function has a constant rate of change, and its equation can be written $y = mx + b$. In $${bon}$, ${pourquoi}` };
  },
  'rate.next'() {
    const d = R.choix([2, 3, 4, 5]); let n; do { n = R.nz(-7, 7); } while (pgcdN(Math.abs(n), d) > 1); const k = R.ent(2, 4), x0 = R.ent(-3, 5), y0 = R.ent(-5, 9), x1 = x0 + k * d, rep = y0 + k * n, m = new Q(n, d);
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [y0 - k * n, `The slope is ${n < 0 ? 'negative, so $y$ decreases' : 'positive, so $y$ increases'} when $x$ increases.`], [k * n, L`That is the change in $y$. Add it to the starting value, $${y0}$.`], [y0 + k * d, L`$${k * d}$ is the change in $x$. Multiply it by the slope to get the change in $y$.`], [y0 + n, L`When $x$ increases by $${d}$, $y$ changes by $${n}$. Here $x$ increases by $${k * d}$.`], [m.fois(x1).plus(y0), L`$${y0}$ is the value of $y$ at $x = ${x0}$, not at $x = 0$. Multiply the slope by the change in $x$.`], [y0 + k * n * d, `The slope is a fraction: do not forget to divide by ${d}.`]),
    q: L`A line has a slope of $${tq(m, 'frac')}$ and passes through the point $${couple([x0, y0])}$. What is the $y$-coordinate of the point on this line whose $x$-coordinate is $${x1}$?`, e: L`From $${x0}$ to $${x1}$, $x$ increases by $${diff(x1, x0)} = ${k * d}$. So $y$ changes by $${tq(m, 'frac')} \times ${k * d} = ${k * n}$, and the new value is $${y0} + ${Pa(k * n)} = ${rep}$.` };
  },
  'rate.aligned'() {
    let m, x, b; do { m = new Q(R.nz(-5, 5), R.choix([1, 2, 3])); x = [R.ent(-4, 0), R.ent(1, 4), R.ent(6, 11)]; b = R.ent(-6, 6); } while (m.entier && m.abs().egal(1) || ![x[1] - x[0], x[2] - x[0]].every(k => m.fois(k).entier));
    const y0 = b, dy = k => Number(m.fois(x[k] - x[0]).n), y = [y0, y0 + dy(1), y0 + dy(2)], rep = y[2], a = x[1] - x[0], c = x[2] - x[1];
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [y[1] + dy(1), L`The pattern repeats only if $x$ increases by the same amount. From $${x[0]}$ to $${x[1]}$ it increases by $${a}$, and from $${x[1]}$ to $${x[2]}$ by $${c}$.`], [y[1] + c, L`$${c}$ is the change in $x$. Multiply it by the slope.`], [y[1] - (y[2] - y[1]), 'Check the sign of the slope: does the line rise or fall from left to right?'], [y[2] - y[1], L`That is the change in $y$ from the second point. Add it to $${y[1]}$.`]),
    q: L`The points $${couple([x[0], y[0]])}$, $${couple([x[1], y[1]])}$, and $(${x[2]}, k)$ are on the same line. What is the value of $k$?`, e: L`The slope between the first two points is $\dfrac{${diff(y[1], y[0])}}{${diff(x[1], x[0])}} = ${tq(m, 'frac')}$. A line has the same slope everywhere. From $${x[1]}$ to $${x[2]}$, $x$ increases by $${c}$, so $y$ changes by $${tq(m, 'frac')} \times ${c} = ${y[2] - y[1]}$. Then $k = ${y[1]} + ${Pa(y[2] - y[1])} = ${rep}$.` };
  },

  /* =========== LINEAR MODELS (8.F.B.4) =========== */
  'model.initial'() {
    const S = R.choix([['Water is added to a tank at a constant rate.', 'Water (gallons)', 'How many gallons of water were in the tank at time 0?', [3, 4, 5, 6, 8], 1], ['Snow falls at a constant rate on a snowbank.', 'Height (inches)', 'How tall was the snowbank, in inches, at time 0?', [2, 3], 1], ['A tall candle burns at a constant rate.', 'Height (millimeters)', 'How tall was the candle, in millimeters, at time 0?', [3, 4, 5], -1]]);
    const m = R.choix(S[3]) * S[4], s = R.ent(2, 4); let x1; do { x1 = R.ent(2, 7); } while (x1 === s); const xs = [0, 1, 2, 3].map(i => x1 + i * s), b = m > 0 ? R.ent(5, 30) : -m * xs[3] + R.ent(20, 60), ys = xs.map(x => m * x + b);
    return { type: 'num', rep: new Q(b), forme: 'entier', pieges: fautes(b,
      [ys[0], L`That is the first value in the table, at time $${x1}$, not at time $0$.`], [ys[0] - m * s, L`You went back by one column. That is only $${s}$ units of time, and time $0$ is $${x1}$ units before the first column.`], [ys[0] - m, L`That goes back by $1$ unit of time. Go back all the way from $${x1}$ to $0$.`], [Math.abs(m), 'That is the rate of change, not the initial value.'], [ys[0] + m * x1, `Going back in time, the value ${m > 0 ? 'decreases' : 'increases'}.`], [0, 'Time is 0, but the quantity does not have to be 0.']),
    q: `${S[0]}${tabla([['Time (hours)', ...xs], [S[1], ...ys]])}${S[2]}`, e: L`The rate of change is $\dfrac{${ys[1]} - ${ys[0]}}{${xs[1]} - ${xs[0]}} = ${m}$ per hour. Time $0$ is $${x1}$ hours before the first column, so go back $${x1}$ hours: $${ys[0]} - ${Pa(m)} \times ${x1} = ${b}$.` };
  },
  'model.total'() {
    const [obj, unit, F, r] = R.choix([['A kayak', 'hour', R.ent(8, 20), R.ent(9, 18)], ['A bike', 'hour', R.ent(4, 12), R.ent(5, 9)], ['A canoe', 'day', R.ent(15, 30), R.ent(25, 40)]]), h = R.ent(3, 8), rep = F + r * h;
    return { type: 'num', rep: new Q(rep), forme: 'entier', unite: 'dollars', pieges: fautes(rep,
      [(F + r) * h, `The flat fee is paid only once. Only the ${unit}ly rate is multiplied by ${h}.`.replace('dayly', 'daily')], [r * h, 'You forgot the flat fee.'], [F * h + r, `The two numbers are switched: the flat fee is ${usd(F)}, and each ${unit} costs ${usd(r)}.`], [F + r + h, `Each ${unit} costs ${usd(r)}: multiply this rate by ${h}.`]),
    q: `${obj} costs ${usd(r)} per ${unit} to rent, plus a flat fee of ${usd(F)}. What is the total cost, in dollars, of a ${h}-${unit} rental?`, e: L`The cost is a linear function of the time: the rate of change is $${r}$ and the initial value is $${F}$. The total is $${r} \times ${h} + ${F} = ${rep}$ dollars.` };
  },
  'model.solve'() {
    const [obj, F, r] = R.choix([['A phone repair shop', R.ent(15, 40), R.ent(20, 45)], ['A plumber', R.ent(40, 75), R.ent(50, 80)], ['A tutor', R.ent(5, 15), R.ent(18, 35)]]), h = R.ent(2, 7), T = F + r * h;
    return { type: 'num', rep: new Q(h), forme: 'libre', unite: 'hours', pieges: fautes(h,
      [new Q(T, r), `Subtract the flat fee first: it does not depend on the number of hours.`], [T - F, L`That is the cost of the hours alone, in dollars. Now divide by the hourly rate, $${r}$.`], [new Q(T + F, r), 'The flat fee is included in the total: subtract it instead of adding it.'], [new Q(T, F + r), 'The flat fee is paid only once, not every hour.'], [new Q(T - r, F), 'The two numbers are switched: divide by the hourly rate, not by the flat fee.']),
    q: `${obj} charges a flat fee of ${usd(F)} plus ${usd(r)} per hour. The total bill for a job was ${usd(tq(T).replace('{,}', ','))}. How many hours did the job take?`, e: L`If $x$ is the number of hours, then $${lin(r, F)} = ${tq(T)}$. Subtract $${F}$: $${r}x = ${tq(T - F)}$. Divide by $${r}$: $x = ${h}$.` };
  },
  'model.fee'() {
    const [obj, u, us] = R.choix([['A campground charges a one-time fee plus the same price for each night.', 'night', 'nights'], ['A climbing gym charges a one-time sign-up fee plus the same price for each visit.', 'visit', 'visits'], ['A ferry pass costs a one-time fee plus the same price for each ride.', 'ride', 'rides']]), r = R.ent(5, 16), F = R.ent(6, 30), a = R.ent(2, 4), s = R.ent(2, 5), b = a + s, A = F + r * a, B = F + r * b;
    return { type: 'num', rep: new Q(F), forme: 'entier', unite: 'dollars', pieges: fautes(F,
      [r, `That is the price of one ${u}. The question asks for the one-time fee.`], [B - A, `That is the price of the ${s} additional ${us}.`], [A - r, `That removes only one ${u}. ${A} dollars pays for ${a} ${us} and the fee.`], [new Q(A, a), `Dividing by ${a} mixes the one-time fee with the price of the ${us}. Compare the two totals first.`], [r * a, `That is the price of the ${a} ${us}. Subtract it from the total.`]),
    q: `${obj} The total is ${usd(A)} for ${a} ${us} and ${usd(B)} for ${b} ${us}. What is the one-time fee, in dollars?`, e: L`The $${b} - ${a} = ${s}$ additional ${us} cost $${B} - ${A} = ${B - A}$ dollars, so each ${u} costs $\dfrac{${B - A}}{${s}} = ${r}$ dollars. The fee is $${A} - ${a} \times ${r} = ${F}$ dollars.` };
  },
  'model.expression'() {
    const monte = R.vrai(), [txt, unite, m, b, quoi] = monte
      ? R.choix([['A sunflower is', 'inches', new Q(R.choix([1, 3, 5, 6]), 2), R.ent(4, 15), ['tall. It grows', 'per week', 'its height, in inches, after $x$ weeks']], ['A snowbank is', 'inches', new Q(R.choix([2, 3, 5]), R.choix([1, 2])), R.ent(6, 20), ['tall. During a storm, it grows', 'per hour', 'its height, in inches, after $x$ hours']]])
      : R.choix([['A candle is', 'inches', new Q(R.choix([1, 3, 2]), R.choix([2, 4])), R.ent(8, 14), ['tall. When it burns, it loses', 'per hour', 'its height, in inches, after $x$ hours of burning']], ['The water in a tub is', 'inches', new Q(R.choix([1, 3, 2]), 2), R.ent(9, 16), ['deep. When the tub drains, the level drops', 'per minute', 'the depth, in inches, after $x$ minutes']]]);
    const s = monte ? '+' : '-', d = tq(m), t = d === '1' ? 'x' : `${d}x`, un = m.egal(1) ? 'inch' : unite;
    return { type: 'expr', forme: 'reduite', rep: `${b}${s}${t}`, repTex: `${b} ${s} ${t}`, pieges: fautes(`${b}${s}${t}`,
      [`${b}x${s}${d}`, L`The two numbers are switched. The number that multiplies $x$ is the rate of change, $${d}$.`], [`${b}${monte ? '-' : '+'}${t}`, `The quantity ${monte ? 'increases' : 'decreases'}: check the sign.`], [t, `You forgot the initial value, ${b} inches.`], [`${t}-${b}`, `Check the order of the terms: the quantity starts at ${b} and then ${monte ? 'increases' : 'decreases'}.`], [`${b}${s}${d}`, L`This expression has no $x$. The change is $${d}$ for each unit of time, so multiply it by $x$.`]),
    q: L`${txt} $${b}$ ${unite} ${quoi[0]} $${d}$ ${un} ${quoi[1]}. Write an expression in $x$ for ${quoi[2]}.`, e: L`The initial value is $${b}$ and the rate of change is $${monte ? '' : '-'}${d}$. After $x$ units of time, the quantity has changed by $${d} \times x$, so the expression is $${b} ${s} ${t}$. You can also write it as $${monte ? t : '-' + t} + ${b}$.` };
  },
  'model.graph'() {
    const S = R.choix([['The graph shows the total amount in Sam’s savings jar.', 'Time (weeks)', 'Savings (&#36;)', [5, 10], 'week', 'weeks', 'dollars', 'how much money will be in the jar, in dollars,'], ['The graph shows the height of a plant.', 'Time (weeks)', 'Height (inches)', [2, 3], 'week', 'weeks', 'inches', 'how tall will the plant be, in inches,']]);
    const py = R.choix(S[3]), b = R.ent(1, 4), h = R.ent(1, 2), n = Math.floor((9 - b) / h) > 5 ? 5 : Math.floor((9 - b) / h), K = R.ent(8, 14), m = h * py, rep = b * py + m * K, P = Array.from({ length: n + 1 }, (_, i) => [i, (b + i * h) * py]);
    return { type: 'num', fig: quadrant(6, 1, S[1], 9, py, S[2], [{ ...ligne([P[0], P[n]]), n: P }]), rep: new Q(rep), forme: 'entier', unite: S[6], pieges: fautes(rep,
      [m * K, 'You forgot the initial value: at time 0, the graph does not start at 0.'], [b + h * K, L`You counted squares. On the vertical axis, each square is worth $${py}$, not $1$.`], [(b * py + m) * K, `Only the change is multiplied by ${K}. The initial value is counted once.`], [b * py + K, L`The quantity increases by $${m}$ each week, not by $1$.`], [m, 'That is the rate of change for one week.']),
    q: `${S[0]} If the pattern continues, ${S[7]} after ${K} ${S[5]}?`, e: L`The line starts at $${b * py}$, the initial value, and rises by $${P[1][1]} - ${P[0][1]} = ${m}$ each week, the rate of change. After $${K}$ weeks: $${b * py} + ${m} \times ${K} = ${rep}$ ${S[6]}.` };
  },
  'model.plans'() {
    let r1, r2; do { r1 = R.ent(2, 9); r2 = R.ent(4, 14); } while (r2 - r1 < 2); const x = R.ent(3, 12), F2 = R.ent(0, 6) * 2, F1 = F2 + (r2 - r1) * x;
    const p = (F, r) => (F ? `${usd(F)} to sign up, then ${usd(r)} per class` : `no sign-up fee, ${usd(r)} per class`);
    return { type: 'num', rep: new Q(x), forme: 'libre', unite: 'classes', pieges: fautes(x,
      [F1 + r1 * x, 'That is the common cost, in dollars. The question asks for the number of classes.'], [F1 - F2, `That is the difference between the sign-up fees. Each class makes up ${r2 - r1} dollars of it.`], [new Q(F1 - F2, r2), `Each class costs ${usd(r2)} with Studio B, but it also costs ${usd(r1)} with Studio A: use the difference between the two prices.`], F2 && [new Q(F1 + F2, r2 - r1), 'Subtract the sign-up fees instead of adding them.'], [new Q(F1 - F2, r1 + r2), 'Subtract the prices per class instead of adding them.']),
    q: `Two dance studios offer these prices. Studio A: ${p(F1, r1)}. Studio B: ${p(F2, r2)}. For how many classes is the total cost the same at both studios?`, e: L`After $x$ classes, the costs are $${lin(r1, F1)}$ and $${lin(r2, F2)}$. They are equal when $${r2 - r1}x = ${F1 - F2}$, so $x = ${x}$. Check: both cost $${F1 + r1 * x}$ dollars. For fewer classes, Studio B is cheaper; for more classes, Studio A is.` };
  },

  /* =========== GRAPH STORIES (8.F.B.5) =========== */
  'story.which'() {
    const [texte, y, quoi, bon, e, faux] = R.choix(RECITS), noms = [bon, ...Object.keys(faux)], ordre = R.melange([0, 1, 2, 3]), num = i => ordre.indexOf(i) + 1;
    return { type: 'qcm', trier: true, fig: { nom: 'vignettes', y, v: ordre.map(i => noms[i]) }, q: `${texte} Which graph could show ${quoi} as a function of time?`, o: noms.map((_, i) => `Graph ${num(i)}`), pieges: ['', ...Object.values(faux)], e: `${e} This is Graph ${num(0)}.` };
  },
  'story.speed'() {
    const px = R.choix([5, 10]), [qui, uy, py] = R.choix([['Jada walks from home to the library and stops to talk with a friend.', 'feet', px * 100], ['A delivery robot crosses a park and stops at a crosswalk.', 'feet', px * 60]]);
    let a, s, c, h1, h2; do { a = R.ent(1, 3); s = R.ent(1, 2); c = R.ent(1, 3); h1 = R.ent(1, 5); h2 = R.ent(1, 5); } while (h1 * c === h2 * a || h1 + h2 > 7 || (h1 * 60 * px / a) % 5 || !new Q(h1 * py, a * px).entier || !new Q(h2 * py, c * px).entier);
    const fin = R.vrai(), T = [0, a, a + s, a + s + c].map(x => x * px), D = [0, h1, h1, h1 + h2].map(y => y * py), rep = fin ? new Q(D[3] - D[2], T[3] - T[2]) : new Q(D[1], T[1]);
    return { type: 'num', fig: quadrant(8, px, 'Time (minutes)', 8, py, 'Distance from the start (feet)', [ligne(T.map((t, i) => [t, D[i]]))], 2), rep, forme: 'entier', unite: 'ft/min', pieges: fautes(rep,
      fin && [new Q(D[3], T[3]), 'That is the average speed for the whole trip. The question is about the last part only.'], [fin ? new Q(D[1], T[1]) : new Q(D[3] - D[2], T[3] - T[2]), `That is the speed ${fin ? 'before' : 'after'} the stop.`], fin && [new Q(D[3] - D[2], T[3]), 'Divide by the time spent on the last part only, not by the total time.'], !fin && [new Q(D[1], T[2]), 'Do not count the time spent standing still.'], [fin ? new Q(h2, c) : new Q(h1, a), 'You counted squares. Read the values on the two axes.'], [fin ? D[3] - D[2] : D[1], 'That is a distance. Divide it by the time.']),
    q: `${qui} The graph shows the distance from the starting point. What is the speed, in feet per minute, ${fin ? 'after' : 'before'} the stop?`, e: L`The horizontal part is the stop. ${fin ? 'After' : 'Before'} it, the distance changes by $${fin ? `${tq(D[3])} - ${tq(D[2])}` : `${tq(D[1])} - 0`} = ${tq(fin ? D[3] - D[2] : D[1])}$ feet in $${fin ? `${T[3]} - ${T[2]}` : `${T[1]} - 0`} = ${fin ? T[3] - T[2] : T[1]}$ minutes. The speed is $\dfrac{${tq(fin ? D[3] - D[2] : D[1])}}{${fin ? T[3] - T[2] : T[1]}} = ${tq(rep)}$ feet per minute.` };
  },
  'story.stop'() {
    const px = R.choix([5, 10]), a = R.ent(1, 3), s = R.ent(1, 3), c = R.ent(1, 2), h = R.ent(3, 6), T = [0, a, a + s, a + s + c].map(x => x * px), rep = s * px, qui = R.choix(['Noah bikes to the beach, swims, and bikes back home.', 'Priya walks her dog to the park, stays there, and walks back home.', 'Luis skates to a friend’s house, visits, and skates back home.']);
    return { type: 'num', fig: quadrant(8, px, 'Time (minutes)', 7, 1000, 'Distance from home (feet)', [ligne([[T[0], 0], [T[1], h * 1000], [T[2], h * 1000], [T[3], 0]])], 2), rep: new Q(rep), forme: 'entier', unite: 'min', pieges: fautes(rep,
      [s, L`You counted squares. On the horizontal axis, each square is worth $${px}$ minutes.`], [T[2], 'That is the time when the way back starts. Subtract the arrival time.'], [T[1], 'That is the duration of the trip there, not of the stay.'], [T[3], 'That is the total time away from home.'], [T[3] - T[2], 'That is the duration of the way back.']),
    q: `${qui} The graph shows the distance from home. How many minutes does the stay last, between the trip there and the way back?`, e: L`During the stay, the distance from home does not change, so the graph is horizontal. This lasts from $${T[1]}$ to $${T[2]}$ minutes: $${T[2]} - ${T[1]} = ${rep}$ minutes.` };
  },
  'story.tide'() {
    const { p, fig } = maree(), bas = p.find(c => c[1] === 0)[0];
    if (R.vrai()) {
      const k = R.choix([3, 6]), I = p.filter(c => c[1] === k).map(c => c[0]), rep = I[1] - I[0];
      return { type: 'num', fig, rep: new Q(rep), forme: 'entier', unite: 'hours', pieges: fautes(rep,
        [12 - rep, L`That is how long the water is above $${k}$ feet. The sandbar can be crossed when the curve is below $${k}$.`], [I[1], 'That is the time when the crossing closes. Subtract the time when it opens.'], [I[0], 'That is the time when the crossing opens.'], [bas, 'That is the time of low tide.'], [bas - I[0], 'The sandbar stays open after low tide too, until the water comes back up.']),
      q: L`The graph shows the water level near an island on one day. The sandbar that leads to the island can be crossed only when the level is below $${k}$ feet. For how many hours can it be crossed?`, e: L`Draw the horizontal line at $${k}$ feet. The curve goes below it at hour $${I[0]}$ and comes back above it at hour $${I[1]}$: $${I[1]} - ${I[0]} = ${rep}$ hours.` };
    }
    let a, b; const lu = h => p[h][1]; do { a = R.ent(0, 9); b = a + R.ent(2, 3); } while (b > 12 || p.slice(a, b).some((c, i) => (p[a + i + 1][1] - c[1]) * (lu(b) - lu(a)) <= 0)); const monte = lu(b) > lu(a), rep = Math.abs(lu(b) - lu(a));
    return { type: 'num', fig, rep: new Q(rep), forme: 'entier', unite: 'feet', pieges: fautes(rep,
      [lu(b), L`That is the water level at hour $${b}$. Subtract the level at hour $${a}$.`], [lu(a), L`That is the water level at hour $${a}$. Compare it with the level at hour $${b}$.`], [b - a, 'That is the number of hours. Read the water level on the vertical axis.'], [lu(a) + lu(b), 'A change is a difference, not a sum.'], [12, 'That is the difference between high tide and low tide.']),
    q: L`The graph shows the water level near an island on one day. By how many feet does the water ${monte ? 'rise' : 'fall'} between hour $${a}$ and hour $${b}$?`, e: L`At hour $${a}$ the level is $${lu(a)}$ ${pl(lu(a), 'foot', 'feet')}, and at hour $${b}$ it is $${lu(b)}$ ${pl(lu(b), 'foot', 'feet')}. The water ${monte ? 'rises' : 'falls'} by $${monte ? `${lu(b)} - ${lu(a)}` : `${lu(a)} - ${lu(b)}`} = ${rep}$ ${pl(rep, 'foot', 'feet')}.` };
  },
  'story.fastest'() {
    /* Quatre morceaux : montée rapide et courte (la bonne), montée longue et douce qui gagne davantage, palier, descente encore plus raide. */
    const h = R.ent(2, 3), M = [[1, h, 'bon'], [3, h + 1, 'lent'], [1, 0, 'plat'], [1, -(h + 1), 'chute']]; let o, y, v; do { o = R.melange(M); y = R.ent(0, 4); v = [y]; for (const s of o) v.push(v[v.length - 1] + s[1]); } while (Math.min(...v) < 0 || Math.max(...v) > 8 || v[4] === 0 && v[3] === 0);
    const [d, titre] = R.choix([['The graph shows the height of a drone above the ground.', 'Height (feet)'], ['The graph shows the number of people in a museum.', 'Number of people']]), py = R.choix([10, 20]); let t = 0; const S = o.map(s => { const a = t; t += s[0]; return { a, b: t, k: s[2], dy: s[1] * py }; }), de = k => S.find(s => s.k === k), ou = s => `From hour ${s.a} to hour ${s.b}`, lent = de('lent'), bon = de('bon');
    return { type: 'qcm', fig: quadrant(6, 1, 'Time (hours)', 8, py, titre, [ligne(v.map((y, i) => [i ? S[i - 1].b : 0, y * py]))]), q: `${d} During which interval does it increase at the greatest rate?`,
      o: ['bon', 'lent', 'plat', 'chute'].map(k => ou(de(k))), pieges: ['', L`This is the greatest increase, $${lent.dy}$, but it takes $3$ hours. That is about $${tq(Math.round(lent.dy / 3))}$ per hour.`, 'The graph is horizontal here: the quantity does not change.', 'The graph is steep here, but it goes down: the quantity decreases.'],
      e: L`The rate of change is the steepness of the segment. From hour $${bon.a}$ to hour $${bon.b}$, the quantity increases by $${bon.dy}$ in one hour: no other rising segment is as steep.` };
  },
  'story.average'() {
    let d, a, s, c, rep; do { d = R.ent(2, 7) * 2; a = R.ent(1, 4); s = R.ent(1, 3); c = R.ent(1, 4); rep = new Q(2 * d, a + s + c); } while (!decimales(rep) || !decimales(new Q(2 * d, a + c)) || a === c || a + s + c > 8);
    const T = [0, a, a + s, a + s + c];
    return { type: 'num', fig: quadrant(8, 1, 'Time (hours)', 8, 2, 'Distance from the dock (miles)', [ligne([[0, 0], [T[1], d], [T[2], d], [T[3], 0]])]), rep, forme: 'libre', unite: 'mph', pieges: fautes(rep,
      [0, 'At the end, the boat is back at the dock, but it has traveled: average speed uses the total distance.'], [new Q(d, T[3]), 'The boat goes there and comes back: count the distance twice.'], [new Q(2 * d, a + c), 'The stop counts too: the average speed for the whole trip uses the total time.'], [new Q(d, a).plus(new Q(d, c)).div(2), 'You averaged the two speeds. The two parts do not last the same time, and there is a stop.'], [2 * d, 'That is the total distance. Divide it by the total time.']),
    q: `A boat leaves the dock, stops at an island, and comes back along the same route. The graph shows its distance from the dock. What is its average speed for the whole trip, including the stop, in miles per hour?`, e: L`The boat travels $${d}$ miles out and $${d}$ miles back: $2 \times ${d} = ${2 * d}$ miles. The whole trip takes $${T[3]}$ hours. The average speed is $\dfrac{${2 * d}}{${T[3]}} = ${tq(rep)}$ miles per hour.` };
  }
};

/* Noms affichés dans le suivi et les révisions. */
const NOMS_GEN = {
  'fun.rule': 'Find an output from a rule', 'fun.square': 'Evaluate a rule with a square', 'fun.input': 'Find the input for a given output', 'fun.relation': 'Recognize a function in ordered pairs', 'fun.missing': 'One input, one output', 'fun.graph': 'Read inputs and outputs on a graph', 'fun.notation': 'Function notation f(x)',
  'rate.points': 'Slope from two points', 'rate.table': 'Rate of change in a table', 'rate.graph': 'Rate of change on a graph', 'rate.compare': 'Compare two functions', 'rate.linear': 'Linear or nonlinear?', 'rate.next': 'Move along a line', 'rate.aligned': 'Three points on a line',
  'model.initial': 'Find an initial value', 'model.total': 'Use a linear model', 'model.solve': 'Solve with a linear model', 'model.fee': 'Build a model from two values', 'model.expression': 'Write a linear expression', 'model.graph': 'Extend a linear graph', 'model.plans': 'Compare two prices',
  'story.which': 'Match a story and a graph', 'story.speed': 'Read a speed on a graph', 'story.stop': 'Read a duration on a graph', 'story.tide': 'Read a tide graph', 'story.fastest': 'Find the greatest rate', 'story.average': 'Average speed of a trip'
};
