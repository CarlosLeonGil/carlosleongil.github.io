// Édition du Massachusetts, MCAS grade 8 : banque, plan, et traduction du moteur.
//   1. Chaque générateur est tiré N fois. Sa réponse est retrouvée par une autre voie, à partir du seul énoncé (texte, tableau, figure) :
//      essais d'entiers, simulation heure par heure, lecture des nœuds de la figure.
//   2. Questions fixes : structure, LaTeX, erreurs reconnues.
//   3. Nombres à l'anglaise : 0.5, 1,000 ; une virgule décimale est refusée comme écriture, jamais comptée fausse.
//   4. Aucun texte français ne reste dans le moteur traduit (textes.json).
import fs from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module';
const katex = createRequire(import.meta.url)('../../../static/vendor/katex-0.19.1/katex.min.js');
const D = new URL('../../../assets/jeux/route-du-brevet/', import.meta.url), lire = f => fs.readFileSync(new URL(f, D), 'utf8'), US = 'editions/us/', EX = US + 'mcas-8/';
const textes = JSON.parse(lire(US + 'textes.json'));
let err = 0; const vues = new Map(), E = (...a) => { err++; const cle = `${a[0]}`.replace(/ #\d+/, '') + a[1], n = (vues.get(cle) || 0) + 1; vues.set(cle, n); if (n <= 3) console.log('ERREUR', ...a); }; // trois exemples par sorte d'erreur
const traduire = f => { let s = lire(f + '.js'); for (const [de, a] of textes[f] || []) { if (!s.includes(de)) E('textes.json', f, 'texte introuvable :', de); s = s.replaceAll(de, () => a); } return s; };
const ctx = { console }; vm.createContext(ctx);
vm.runInContext([traduire('noyau'), lire(US + 'generateurs.js'), lire(EX + 'examen.js'), lire(EX + 'mondes.js'), lire(EX + 'univers.js')].join('\n') +
  ';Object.assign(globalThis,{Q,texQ,txtQ,GEN,GENS_VF,NOMS_GEN,MONDES,OUVERTURE,PLAN_BREVET,UNIVERS,EXAMEN,RECITS,ALLURES,avecGraine,corrigerNombre,corrigerExpr,diagnostic,revele,evaluer,analyser,apercuTex});', ctx);
const { Q, texQ, txtQ, GEN, GENS_VF, NOMS_GEN, MONDES, OUVERTURE, PLAN_BREVET, UNIVERS, EXAMEN, RECITS, ALLURES, avecGraine, corrigerNombre, corrigerExpr, diagnostic, revele, evaluer, analyser, apercuTex } = ctx;
const N = +process.argv[2] || 400;

/* ---------- Texte ---------- */
const FRANCAIS = /[éèêëàâçùûîïôœ«»]|(?<![\p{L}-])(une|est|dans|pour|avec|ou|et|du|le|la|les|des|sur|pas|réponse|partie|étape|sans|tes)(?![\p{L}-])/iu;
const BRITANNIQUE = /\b\w*(colour|metre|litre|centre|travelled|favourite|neighbour|maths|gradient)\w*\b/i;
function texte(s, ou) {
  if (typeof s !== 'string' || !s.trim()) return E(ou, 'texte vide');
  if ((s.match(/\$/g) || []).length % 2) E(ou, '$ impair', s);
  for (const m of s.matchAll(/\$([^$]+)\$/g)) { try { katex.renderToString(m[1], { throwOnError: true, strict: 'error' }); } catch (e) { E(ou, m[1], e.message); } if (/\{,\}\d{1,2}(?!\d)|\\,/.test(m[1])) E(ou, 'nombre à la française', m[1]); if (/\d-\d|[+-] -|- \+|(?<![\d.])1x/.test(m[1])) E(ou, 'écriture maladroite', m[1]); }
  const nu = s.replace(/<[^>]+>/g, ' ').replace(/\$[^$]*\$/g, '0').replace(/&#36;/g, '');
  if (/undefined|NaN|\[object|\bnull\b/.test(s)) E(ou, 'valeur perdue', s);
  if (FRANCAIS.test(nu)) E(ou, 'français ?', nu.match(FRANCAIS)[0], nu); if (BRITANNIQUE.test(nu)) E(ou, 'orthographe britannique', nu.match(BRITANNIQUE)[0]);
  if (/ [:;?!.,]/.test(nu)) E(ou, 'espace avant une ponctuation', nu);
  if (/\d,\d{1,2}(?!\d)|\b\d{4,}\b/.test(nu.replace(/\b(1716)\b/g, ''))) E(ou, 'écriture d’un nombre', nu);
  if (/\b(1|one) (hours|weeks|nights|days|feet|inches|dollars|points|classes|visits|rides|minutes)\b/.test(s.replace(/\$/g, '').replace(/\d[.,]1 /g, ''))) E(ou, 'accord', nu);
}

/* ---------- Réponse retrouvée à partir de l'énoncé ---------- */
const plat = s => s.replace(/\{,\}/g, '').replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/-?\\dfrac\{(-?\d+)\}\{(\d+)\}/g, (m, a, b) => (m[0] === '-' ? -1 : 1) * a / b).replace(/&#36;|\$/g, '');
const nombres = s => (plat(s).replace(/<table[\s\S]*?<\/table>/g, ' ').match(/(?<![\w)])-?\d+(\.\d+)?/g) || []).map(Number);
const lignes = s => [...plat(s).matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td>(.*?)<\/td>/g)].map(x => +x[1]));
/* « 3x - 5 » lu comme une fonction, sans passer par le correcteur du jeu. */
const regle = t => { const js = t.replace(/\{,\}/g, '').replace(/(\d)(x|\()/g, '$1*$2').replace(/x\^(\d)/g, 'x**$1').replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))'); return x => Function('x', `return ${js}`)(x); };
const regles = q => [...q.q.matchAll(/(?:y|f\(x\)|g\(x\)) = ([^$]+)\$/g)].map(m => regle(m[1]));
const chercher = (ok, a = -400, b = 4000) => { const t = []; for (let n = a; n <= b; n++) if (ok(n)) t.push(n); return t.length === 1 ? t[0] : NaN; };
const interpole = ([x1, y1], [x2, y2]) => x => y1 + (y2 - y1) * (x - x1) / (x2 - x1);
const points = q => [...plat(q.q).matchAll(/\((-?\d+), (-?\d+)\)/g)].map(m => [+m[1], +m[2]]);
const passages = (p, k) => { let n = 0; for (let i = 0; i < p.length; i++) { if (p[i][1] === k) n++; else if (i && p[i - 1][1] !== k && (p[i - 1][1] > k) !== (p[i][1] > k)) n++; } return n; };
const noeuds = q => q.fig.courbes[0].p, enTable = (q, k = 1) => lignes(q.q).slice(-2)[0].map((x, i) => [x, lignes(q.q).slice(-2)[1][i]]);
const alignes = t => t.every((p, i) => i < 2 || Math.abs(interpole(t[0], t[1])(p[0]) - p[1]) < 1e-9);
const pente = q => { const t = enTable(q); return alignes(t) ? interpole(t[0], t[1])(1) - interpole(t[0], t[1])(0) : NaN; };
const CHERCHER = {
  'fun.rule'(q) { const [m, b, x] = nombres(q.q); let y = 0; for (let i = 0; i < m; i++) y += x; return /subtracts/.test(q.q) ? y - b : y + b; },
  'fun.square': q => regles(q)[0](nombres(q.q).pop()),
  'fun.input': q => chercher(x => regles(q)[0](x) === nombres(q.q).pop()),
  'fun.graph'(q) { const n = nombres(q.q).pop(); return /How many/.test(q.q) ? passages(noeuds(q), n) : noeuds(q).find(p => p[0] === n)[1]; },
  'fun.notation'(q) { const [f, g] = regles(q); return chercher(x => f(x) === g(x)); },
  'rate.points'(q) { const [a, b] = points(q), f = interpole(b, a); return f(1) - f(0); },
  'rate.table': pente,
  'rate.graph'(q) { const p = q.fig.courbes[0].n, f = interpole(p[0], p[p.length - 1]); return alignes(p) ? f(1) - f(0) : NaN; },
  'rate.compare'(q) { const f = regles(q)[0], a = f(1) - f(0), b = pente(q); return /change of Function A than/.test(q.q) ? a - b : b - a; },
  'rate.next'(q) { const m = +plat(q.q).match(/slope of (-?[\d.]+)/)[1], [[x, y]] = points(q); return y + m * (nombres(q.q).pop() - x); },
  'rate.aligned'(q) { const [a, b] = points(q); return interpole(a, b)(+q.q.match(/\((-?\d+), k\)/)[1]); },
  'model.initial'(q) { const t = enTable(q); return alignes(t) ? interpole(t[0], t[1])(0) : NaN; },
  'model.total'(q) { const [r, F, h] = nombres(q.q); let c = F; for (let i = 0; i < h; i++) c += r; return c; },
  'model.solve'(q) { const [F, r, T] = nombres(q.q); let c = F, h = 0; while (c < T) { c += r; h++; } return c === T ? h : NaN; },
  'model.fee'(q) { const [A, a, B, b] = nombres(q.q); return interpole([a, A], [b, B])(0); },
  'model.graph'(q) { const p = noeuds(q); return interpole(p[0], p[1])(nombres(q.q).pop()); },
  'model.plans'(q) { const cout = s => { const n = nombres(s); return /no sign-up/.test(s) ? [0, n[0]] : n; }, [a, b] = q.q.match(/Studio [AB]: ([^.]+)\./g).map(cout); return chercher(x => a[0] + a[1] * x === b[0] + b[1] * x, 0, 200); },
  'story.speed'(q) { const p = noeuds(q), i = p.findIndex((c, k) => k && c[1] === p[k - 1][1]), [a, b] = /after/.test(q.q) ? [p[i], p[i + 1]] : [p[i - 2], p[i - 1]]; return (b[1] - a[1]) / (b[0] - a[0]); },
  'story.stop'(q) { const p = noeuds(q), i = p.findIndex((c, k) => k && c[1] === p[k - 1][1]); return p[i][0] - p[i - 1][0]; },
  'story.tide'(q) { const p = noeuds(q); if (/rise|fall/.test(q.q)) { const [a, b] = nombres(q.q), d = p[b][1] - p[a][1]; if ((d > 0) !== /water rise/.test(q.q)) return NaN; for (let i = a + 1; i <= b; i++) if ((p[i][1] - p[i - 1][1]) * d <= 0) return NaN; return Math.abs(d); } const k = nombres(q.q).pop(); return p.filter((c, i) => i && (c[1] + p[i - 1][1]) / 2 < k).length; },
  'story.average'(q) { const p = noeuds(q); let d = 0; for (let i = 1; i < p.length; i++) d += Math.abs(p[i][1] - p[i - 1][1]); return d / p[p.length - 1][0]; }
};
/* Questions à choix : chaque proposition est jugée sur l'énoncé ou la figure ; seule la première doit convenir. */
const JUGER = {
  'fun.relation'(q, o) { const t = points({ q: o }); return t.length === 4 && t.every(([x, y]) => t.every(([u, v]) => u !== x || v === y)); },
  'fun.missing'(q, o) { const k = +plat(o), xs = q.q.match(/<tr>.*?<\/tr>/)[0].match(/<td>.*?<\/td>/g).slice(0, 3).map(t => +t.replace(/<[^>]+>/g, '')); return xs.includes(k); },
  'rate.linear'(q, o) { const f = regle(o.match(/= ([^$]+)\$/)[1]), v = [1, 2, 3, 4].map(f); return Math.abs(v[2] - 2 * v[1] + v[0]) > 1e-9; },
  'story.which'(q, o) { const r = RECITS.find(r => q.q.startsWith(r[0])); return q.fig.v[+o.match(/\d/)[0] - 1] === r[3]; },
  'story.fastest'(q, o) { const [a, b] = o.match(/\d+/g).map(Number), p = noeuds(q), f = (x, y) => (p.find(c => c[0] === y)[1] - p.find(c => c[0] === x)[1]) / (y - x), t = p.slice(1).map((c, i) => f(p[i][0], c[0])); return f(a, b) === Math.max(...t) && t.filter(x => x === Math.max(...t)).length === 1; }
};
const essaisExpr = q => { const [b, m] = plat(q.q).match(/\d+(\.\d+)?/g).map(Number), s = /grows/.test(q.q) ? 1 : -1; return [0, 1, 2, 3, 10].map(x => b + s * m * x); };

const dansCadre = f => { const X = f.x, Y = f.y; return f.courbes.every(c => c.p.every(([x, y]) => x >= X.min && x <= X.max && y >= Y.min && y <= Y.max)); };
const js = v => JSON.stringify(v, (k, x) => (typeof x === 'bigint' ? `${x}` : x));
for (const [nom, g] of Object.entries(GEN)) {
  if (!NOMS_GEN[nom]) E(nom, 'sans nom'); let peu = 0; const enonces = new Set();
  for (let i = 0; i < N; i++) {
    const graine = (i * 2654435761) >>> 0, q = avecGraine(graine, g), ou = `${nom} #${i}`; enonces.add(js([q.q, q.fig, q.o]));
    texte(q.q, ou + ' q'); texte(q.e, ou + ' e'); if (js(q) !== js(avecGraine(graine, g))) E(ou, 'graine non rejouable');
    if (q.fig && q.fig.nom === 'repere' && !dansCadre(q.fig)) E(ou, 'courbe hors du cadre', js(q.fig));
    if (q.type === 'qcm') {
      if (q.o.length !== 4 || new Set(q.o).size !== 4 || q.pieges.length !== 4 || q.pieges[0] !== '') E(ou, 'quatre propositions', js(q.o)); q.pieges.slice(1).forEach(t => texte(t, ou));
      q.o.forEach((o, k) => { texte(o, ou); if (JUGER[nom](q, o) !== (k === 0)) E(ou, 'proposition', k, o, q.q); }); continue;
    }
    if (q.type === 'expr') {
      const bon = essaisExpr(q), vaut = t => [0, 1, 2, 3, 10].every((x, k) => Math.abs(regle(t)(x) - bon[k]) < 1e-9);
      if (!vaut(q.rep) || !vaut(q.repTex)) E(ou, 'expression', q.rep, q.q); if (!corrigerExpr(q.rep, q).ok) E(ou, 'réponse refusée', q.rep);
      for (const [v, t] of q.pieges) { texte(t, ou + ' piège'); if (vaut(v)) E(ou, 'piège juste', v); if (diagnostic(q, v) !== t) E(ou, 'piège non reconnu', v); } continue;
    }
    const r = CHERCHER[nom](q); if (!(Math.abs(r - q.rep.v) < 1e-9)) E(ou, 'réponse', txtQ(q.rep), 'retrouvée', r, q.q);
    if (!corrigerNombre(txtQ(q.rep), q).ok) E(ou, 'réponse refusée', txtQ(q.rep));
    for (const [, f] of q.e.matchAll(/\$([^$]+)\$/g)) { // chaque suite d'égalités numériques de l'explication
      if (/[a-z]/i.test(f.replace(/\\[a-z]+/g, '')) || !f.includes(' = ')) continue;
      const vals = f.replace(/\{,\}/g, '').replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\times/g, '*').replace(/\\div/g, '/').replace(/\^/g, '**').split(' = ').map(x => { try { return Function(`return ${x}`)(); } catch (e) { E(ou, 'égalité illisible', f); return NaN; } });
      if (vals.some(x => !(Math.abs(x - vals[0]) < 1e-9))) E(ou, 'égalité fausse', f);
    }
    if (q.pieges.length < 2) peu++;
    for (const [v, t] of q.pieges) { texte(t, ou + ' piège'); if (Q.de(v).egal(q.rep)) E(ou, 'piège juste'); if (diagnostic(q, txtQ(Q.de(v))) !== t) E(ou, 'piège non reconnu', String(txtQ(Q.de(v)))); }
  }
  if (peu > N * .15) E(nom, 'trop peu d’erreurs expliquées', peu, 'tirages sur', N);
  if (nom !== 'story.which' && enonces.size < Math.min(N / 5, 40)) E(nom, 'peu de variété', enonces.size);
}
for (const [t, y, quoi, bon, e, faux] of RECITS) { [t, quoi, e, ...Object.values(faux)].forEach(s => texte(s, 'récit')); if (Object.keys(faux).length !== 3 || [bon, ...Object.keys(faux)].some(a => !ALLURES[a]) || bon in faux) E('récit', t); }
for (const a of Object.values(ALLURES)) texte(a.dit, 'allure');

/* ---------- Écriture des nombres ---------- */
const num = (s, rep, forme) => corrigerNombre(s, { rep: Q.de(rep), forme }), vaut = (s, rep) => num(s, rep).ok;
if (!vaut('1,000', 1000) || !vaut('1000', 1000) || !vaut('12,345,678', 12345678) || !vaut('1,234.5', new Q(2469, 2)) || !vaut('.5', new Q(1, 2)) || !vaut('0.5', new Q(1, 2)) || !vaut('-2,500', -2500)) E('nombres', 'écriture refusée');
for (const s of ['0,5', '1,00', '1,0000', '0,125', '1,000,00', '3,5', '1.000,5']) if (num(s, 1).motif !== 'syntaxe') E('nombres', 'virgule mal placée acceptée', s);
if (texQ(1234) !== '1{,}234' || texQ(999) !== '999' || texQ(new Q(12345678901n, 10000n)) !== '1{,}234{,}567.8901' || texQ(new Q(-1, 2)) !== '-0.5' || txtQ(new Q(1, 2), 'dec') !== '0.5') E('nombres', 'affichage', texQ(1234), texQ(new Q(12345678901n, 10000n)));
if (apercuTex('0.5x+1') !== '0.5x + 1') E('nombres', 'aperçu', apercuTex('0.5x+1'));
if (!revele({ type: 'num', rep: Q.de(5), q: '' }, 'It is $5$.') || revele({ type: 'num', rep: Q.de(5), q: '' }, 'It is $0.5$ or $5.2$ or $1{,}005$.')) E('nombres', 'revele');

/* ---------- Mondes, étapes, questions fixes, plan ---------- */
let fixes = 0; const ids = new Set(), utiles = new Set();
for (const m of MONDES) {
  if (OUVERTURE[m.id] && !m.etapes.length) E(m.id, 'monde ouvert et vide'); if (!OUVERTURE[m.id] && OUVERTURE[m.id] !== false) E(m.id, 'sans ouverture');
  for (const u of Object.keys(UNIVERS)) { texte(m.lieux[u].recit, m.id); texte(m.defi[u].nom, m.id); if (OUVERTURE[m.id]) texte(m.defi[u].recit, m.id); }
  for (const e of m.etapes) {
    if (ids.has(e.id)) E(e.id, 'étape en double'); ids.add(e.id); for (const u of Object.keys(UNIVERS)) { texte(e.lieux[u].nom, e.id); texte(e.lieux[u].recit, e.id); }
    const n = e.items.filter(i => !i.gen).map(i => i.id); if (new Set(n).size !== n.length || !n.every(Number.isInteger)) E(e.id, 'numéros', n.join());
    if (e.items.filter(i => i.horsPlan).length < 2) E(e.id, 'deux questions « Go further » au moins');
    for (const it of e.items) {
      const ou = `${e.id}#${it.gen || it.id}`; if (it.horsPlan) texte(it.aide, ou);
      if (it.gen) { if (!GEN[it.gen]) E(ou, 'générateur inconnu'); utiles.add(it.gen); continue; }
      fixes++; texte(it.q, ou); texte(it.e, ou);
      if (/f\(x\)/.test(it.q) && !it.horsPlan) E(ou, 'f(x) hors programme');
      if (it.type === 'vf') { if (it.rep !== /^True/.test(it.e)) E(ou, 'vrai ou faux'); }
      else if (it.type === 'num') { const q = { ...it, rep: evaluer(analyser(it.rep)) }; for (const [v, t] of it.pieges) { texte(t, ou); if (diagnostic(q, String(v)) !== t) E(ou, 'piège non reconnu', v); } if (!it.e.includes(it.rep)) E(ou, 'réponse absente de l’explication'); }
      else { if (it.o.length !== 4 || new Set(it.o).size !== 4 || it.pieges.length !== 4 || it.pieges[0]) E(ou, 'quatre propositions'); it.o.forEach(o => texte(o, ou)); it.pieges.slice(1).forEach(t => texte(t, ou)); }
    }
  }
}
/* Réponses des questions fixes à écrire, retrouvées ici. */
const premiers = [2, 3, 4, 5, 6, 7, 8, 9].filter(n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0).length === 2).length;
const FIXES = { 'relation#4': premiers, 'relation#5': chercher(x => 3 * x + 8 === x), 'rate#5': 24 / (12 / 3 + 12 / 6), 'models#5': chercher(x => Math.abs(1.8 * x + 32 - x) < 1e-9), 'stories#5': 9 * (3 + 3) / 12 };
for (const e of MONDES.flatMap(m => m.etapes)) for (const it of e.items) if (it.type === 'num') { const r = FIXES[`${e.id}#${it.id}`]; if (!(Math.abs(r - it.rep) < 1e-9)) E(`${e.id}#${it.id}`, 'réponse', it.rep, r); }
for (const g of Object.keys(GEN)) if (!utiles.has(g)) E(g, 'jamais utilisé');
if (PLAN_BREVET.length !== 8) E('plan : huit questions');
for (const s of PLAN_BREVET) { texte(s.nom, 'plan'); for (const g of s.gens.flat()) if (!GEN[g] || GENS_VF.includes(g) || MONDES.some(m => m.etapes.some(e => e.items.some(i => i.gen === g && i.horsPlan)))) E('plan', s.nom, g); }
for (const [k, u] of Object.entries(UNIVERS)) for (const [c, v] of Object.entries(u)) for (const t of [v].flat()) if (typeof t === 'string' && t) texte(t, `${k}.${c}`);
texte(EXAMEN.mention, 'mention');
/* Le socle commun ne nomme ni l'examen ni le Massachusetts : une autre édition des États-Unis doit pouvoir le reprendre tel quel. */
for (const f of ['generateurs.js', 'adaptations.js', 'ecrans.js', 'textes.json']) { const s = lire(US + f).replace(/\/\*[\s\S]*?\*\//g, ''); if (/MCAS|Massachusetts|Boston/.test(s)) E(f, 'socle commun : texte propre à un examen', s.match(/.{0,40}(MCAS|Massachusetts|Boston).{0,20}/)[0]); }

/* ---------- Moteur traduit : les fonctions récrites par l'édition et les figures qu'elle n'emploie pas sont mises de côté. ---------- */
const recrites = new Set([...(lire(US + 'adaptations.js') + lire(US + 'ecrans.js')).matchAll(/^function (\w+)/gm)].map(m => m[1]));
const FIGURES = /^fig(?!Barres|Secteurs|SVG|Repere|Vignettes|Graduee)|^(ditCourbe|lister|bloc|lireS|scr|sc[A-Z])/;
let restes = 0;
for (const f of ['noyau', 'm1-base', 'm2-carte', 'm3-jeu', 'm4-interface']) {
  const s = traduire(f).replace(/^function (\w+)\([\s\S]*?\n\}$/gm, (m, n) => (recrites.has(n) || FIGURES.test(n) ? '' : m)).replace(/\/\* -+ Scripts Scratch -+[\s\S]*?(?=\nconst figureHTML)/, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[;{},\s])\/\/ .*$/gm, '$1').replace(/slot\.ou\b/g, '');
  for (const l of s.split('\n')) for (const m of l.matchAll(/'((?:[^'\\]|\\.)*)'|"([^"]*)"|>([^<>`]*)<|`([^`]*)`/g)) { const t = (m[1] ?? m[2] ?? m[3] ?? m[4]).replace(/\$\{[^}]*\}?/g, ' ').replace(/<[^>]*>?|[\w-]+="[^"]*"/g, ' '); if (FRANCAIS.test(t) && /[a-zà-ÿ]{2}/i.test(t)) { restes++; if (process.env.RESTES) console.log(f, '|', t.trim().slice(0, 140)); } }
}
if (restes > 0) E('français dans le moteur traduit :', restes, 'textes (RESTES=1 pour les voir)');
console.log(`MCAS 8 : ${Object.keys(GEN).length} générateurs, ${Object.keys(GEN).length * N} tirages, ${fixes} questions fixes ; ${err} erreur(s).`);
process.exit(err ? 1 : 0);
