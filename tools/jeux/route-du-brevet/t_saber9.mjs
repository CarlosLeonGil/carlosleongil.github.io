// Édition colombienne, Saber 9 : banque, plan, et traduction du moteur.
//   1. Chaque générateur est tiré N fois. Sa réponse est retrouvée par une autre voie, à partir du seul énoncé (texte, tableau, figure) :
//      dénombrements et probabilités par énumération de tous les cas, statistiques sur la série développée ; nombres, équations et
//      fonctions dans saber9-numeros.mjs, qui refait aussi chaque égalité des explications.
//   2. Mise en choix multiple du simulacro (enChoix, adaptations.js) : quatre propositions distinctes, une seule juste, chaque erreur expliquée.
//   3. Questions fixes : structure, LaTeX, erreurs reconnues.
//   4. Aucun texte français ne reste dans le moteur traduit (textes.json).
import fs from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module';
import * as NUM from './saber9-numeros.mjs';
const katex = createRequire(import.meta.url)('../../../static/vendor/katex-0.19.1/katex.min.js');
const D = new URL('../../../assets/jeux/route-du-brevet/', import.meta.url), lire = f => fs.readFileSync(new URL(f, D), 'utf8'), CO = 'editions/co/';
const textes = JSON.parse(lire(CO + 'textes.json'));
let err = 0; const vues = new Map(), E = (...a) => { err++; const cle = `${a[0]}`.replace(/ #\d+/, "") + a[1], n = (vues.get(cle) || 0) + 1; vues.set(cle, n); if (n <= 3) console.log("ERREUR", ...a); }; // trois exemples par sorte d’erreur
const traduire = f => { let s = lire(f + '.js'); for (const [de, a] of textes[f] || []) { if (!s.includes(de)) E('textes.json', f, 'texte introuvable :', de); s = s.replaceAll(de, () => a); } return s; };
const adaptations = lire(CO + 'adaptations.js'), enChoixSrc = adaptations.slice(adaptations.indexOf('function enChoix'), adaptations.indexOf('function tirerEpreuve'));
const ctx = { console }; vm.createContext(ctx);
vm.runInContext([traduire('noyau'), ...['', '-numeros', '-ecuaciones', '-funciones'].map(f => lire(`${CO}generateurs${f}.js`)), lire(CO + 'saber-9/examen.js'), lire(CO + 'saber-9/numerico.js'), lire(CO + 'saber-9/mondes.js'), lire(CO + 'univers.js'), enChoixSrc].join('\n') +
  ';Object.assign(globalThis,{Q,texQ,txtQ,GEN,GENS_VF,NOMS_GEN,MONDES,OUVERTURE,PLAN_BREVET,UNIVERS,EXAMEN,avecGraine,corrigerNombre,corrigerExpr,diagnostic,evaluer,analyser,enChoix});', ctx);
const { Q, texQ, txtQ, GEN, GENS_VF, NOMS_GEN, MONDES, OUVERTURE, PLAN_BREVET, UNIVERS, EXAMEN, avecGraine, corrigerNombre, corrigerExpr, diagnostic, evaluer, analyser, enChoix } = ctx;
const N = +process.argv[2] || 400, SEUL = process.argv[3] || ''; // node t_saber9.mjs 1000 cie. : seulement les générateurs dont le nom commence ainsi

/* ---------- Texte ---------- */
/* Le moteur coupe une suite d'égalités après chaque signe = (bouts, m1-base.js) : chaque morceau doit rester une formule. Sans KaTeX, il en écrit une version simple (texRepli). */
const m1 = traduire('m1-base'), fonction = n => new Function(`${m1.match(new RegExp(`^function ${n}[\\s\\S]*?^}`, 'm'))[0]};return ${n}`)(), bouts = fonction('bouts'), texRepli = fonction('texRepli');
const FRANCAIS = /[èêëàâçùûîïôœ]|(?<![\p{L}-])(une|est|dans|pour|avec|ou|et|du|sur|pas|réponse|question|partie|étape|sans|tes)(?![\p{L}-])/iu;
function texte(s, ou) {
  if (typeof s !== 'string' || !s.trim()) return E(ou, 'texte vide');
  if ((s.match(/\$/g) || []).length % 2) E(ou, '$ impair', s);
  for (const m of s.matchAll(/\$([^$]+)\$/g)) { for (const x of new Set([m[1], ...bouts(m[1])])) try { katex.renderToString(x, { throwOnError: true, strict: 'error' }); } catch (e) { E(ou, x, e.message); } if (/\\/.test(texRepli(m[1]))) E(ou, 'écriture sans KaTeX', texRepli(m[1])); }
  const nu = s.replace(/<td>\?<\/td>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\$[^$]*\$/g, '0');
  if (/undefined|NaN|\[object|\bnull\b/.test(s)) E(ou, 'valeur perdue', s);
  if (FRANCAIS.test(nu)) E(ou, 'français ?', nu.match(FRANCAIS)[0], nu);
  if (/\?/.test(nu) && !/¿/.test(nu)) E(ou, 'point d’interrogation ouvrant', nu);
  if (/ [:;?!]/.test(nu)) E(ou, 'espace avant une ponctuation', nu);
  if (/\b1 (estudiantes|partidos|veces|goles|balotas)\b/.test(nu.replace(/\d+[.,]?1 /g, ''))) E(ou, 'accord', nu);
}

/* ---------- Réponse retrouvée à partir de l'énoncé ---------- */
const plat = s => s.replace(/\{,\}/g, '.').replace(/\\dfrac\{(\d+)\}\{(\d+)\}/g, '$1/$2').replace(/[$]/g, '');
const nombres = s => (plat(s).replace(/<table[\s\S]*?<\/table>/g, ' ').replace(/9\.°[AB]/g, '').match(/-?\d+(\.\d+)?/g) || []).map(Number);
const lignes = s => [...plat(s).matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td>(.*?)<\/td>/g)].map(x => x[1]));
const som = t => t.reduce((a, b) => a + b, 0), tri = t => t.slice().sort((a, b) => a - b), moy = t => som(t) / t.length;
const med = t => { const s = tri(t), n = s.length; return (s[(n - 1) >> 1] + s[n >> 1]) / 2; };
const produit = (...ls) => ls.reduce((t, l) => t.flatMap(x => l.map(y => [...x, y])), [[]]), suite = n => Array.from({ length: n }, (_, i) => i + 1);
const distincts = t => new Set(t).size === t.length, fois = (l, k) => produit(...Array(k).fill(l)), croissant = t => t.every((x, i) => !i || t[i - 1] < x);
const proba = (cas, ok) => cas.filter(ok).length / cas.length;
const nomBarre = (q, noms) => noms.filter(n => q.q.toLowerCase().includes(n.toLowerCase()));
const CHERCHER = {
  'rep.tabla'(q) { const v = lignes(q.q)[1].map(Number), k = +q.q.match(/(?:al menos|exactamente) (\d)/)[1], s = v.flatMap((n, i) => Array(n).fill(i)); return /al menos/.test(q.q) ? s.filter(x => x >= k).length : s.filter(x => x === k).length / s.length; },
  'rep.barras'(q) { const { cats, v } = q.fig; if (/en total/.test(q.q)) return som(v); const ab = q.q.match(/más (?:llegan|se vendieron) (?:en|el) (\S+) que (?:en|el) ([^?]+)\?/), i = n => cats.findIndex(c => n.slice(0, 3).toLowerCase() === c.slice(0, 3).toLowerCase()); return v[i(ab[1])] - v[i(ab[2])]; },
  'rep.circular'(q) { const nom = q.q.match(/«(.+?)»/)[1], g = q.fig.parts.find(p => p[0] === nom)[1]; if (som(q.fig.parts.map(p => p[1])) !== 360) return NaN; return /porcentaje/.test(q.q) ? g / 3.6 : nombres(q.q)[0] * g / 360; },
  'rep.sector'(q) { const [n, f] = nombres(q.q); return 360 / n * f; },
  'rep.intervalos'(q) { const v = lignes(q.q)[1].map(Number); return 100 * (v[0] + v[1]) / som(v); },
  'rep.doble'(q) { const [a, b, c, d] = lignes(q.q).slice(1).flat().map(Number), g = [...Array(a).fill('8s'), ...Array(b).fill('8n'), ...Array(c).fill('9s'), ...Array(d).fill('9n')]; return /Entre los estudiantes de noveno/.test(q.q) ? proba(g.filter(x => x[0] === '9'), x => x[1] === 's') : proba(g.filter(x => x[1] === 's'), x => x[0] === '9'); },
  'med.promedio': q => moy(nombres(q.q)), 'med.mediana': q => med(nombres(q.q).slice(1)),
  'med.moda'(q) { const t = nombres(q.q), n = x => t.filter(y => y === x).length, m = Math.max(...t.map(n)), c = [...new Set(t.filter(x => n(x) === m))]; return c.length === 1 ? c[0] : NaN; },
  'med.rango': q => { const t = nombres(q.q); return Math.max(...t) - Math.min(...t); },
  'med.tabla'(q) { const [x, n] = lignes(q.q).map(l => l.map(Number)); return moy(n.flatMap((k, i) => Array(k).fill(x[i]))); },
  'med.caja'(q) { const [, a, m, c] = q.fig.cajas[0].v; if (/mediana/.test(q.q)) return m; if (/intercuartílico/.test(q.q)) return c - a; return { [a]: 75, [c]: 25 }[nombres(q.q)[0]]; },
  'med.falta'(q) { const t = nombres(q.q), M = t.pop(); for (let x = 10; x <= 50; x++) if (Math.abs(moy([...t, x / 10]) - M) < 1e-9) return x / 10; },
  'med.agrupados'(q) { const l = lignes(q.q); return moy(l[1].flatMap((k, i) => { const [a, b] = l[0][i].match(/\d+/g).map(Number); return Array(+k).fill((a + b) / 2); })); },
  'med.grupos'(q) { const [a, x, b, y] = nombres(q.q); return moy([...Array(a).fill(x), ...Array(b).fill(y)]); },
  'con.menu': q => produit(...nombres(q.q).map(suite)).length,
  'con.clave'(q) { const [k, ...d] = nombres(q.q), t = fois(d, k); return (/no se pueden repetir/.test(q.q) ? t.filter(distincts) : t).length; },
  'con.fila': q => { const n = nombres(q.q)[0]; return fois(suite(n), n).filter(distincts).length; },
  'con.podio': q => fois(suite(nombres(q.q)[0]), 3).filter(distincts).length,
  'con.parejas': q => fois(suite(nombres(q.q)[0]), 2).filter(croissant).length,
  'con.pares'(q) { const t = fois(nombres(q.q), 2).filter(x => x[1] % 2 === 0); return (/no se pueden repetir/.test(q.q) ? t.filter(distincts) : t).length; },
  'con.espacio'(q) { const m = /una moneda/.test(q.q) ? 1 : nombres(q.q)[0]; return produit(...Array(m).fill([0, 1]), suite(/ruleta/.test(q.q) ? 4 : 6)).length; },
  'con.comite'(q) { const [n, k] = nombres(q.q); return fois(suite(n), k).filter(croissant).length; },
  'pro.balotas'(q) { const n = nombres(q.q), i = ['roja', 'azul', 'verde'].indexOf(q.q.match(/que sea (\w+)\?/)[1]), b = n.flatMap((k, j) => Array(k).fill(j)); return proba(b, x => x === i); },
  'pro.complemento': q => 1 - nombres(q.q)[0],
  'pro.union'(q) { const b = nombres(q.q).flatMap((k, j) => Array(k).fill(j)); return proba(b, x => x < 2); },
  'pro.reemplazo'(q) { const [T, r] = nombres(q.q); return proba(fois(suite(T), 2), t => t.every(x => x <= r)); },
  'pro.sinreemplazo'(q) { const [T, r] = nombres(q.q); return proba(fois(suite(T), 2).filter(distincts), t => t.every(x => x <= r)); },
  'pro.cantidad'(q) { const [T, p, d] = plat(q.q).match(/\d+/g).map(Number); return suite(T).find(k => k * d === p * T); },
  'pro.frecuencia'(q) { const [n, k, M] = nombres(q.q); return M / n * k; },
  'pro.dados'(q) { const s = nombres(q.q).pop(); return proba(fois(suite(6), 2), t => som(t) === s); },
  'pro.alguna'(q) { const [T, r, b] = nombres(q.q); return r + b === T ? proba(fois(suite(T), 2).filter(distincts), t => t.some(x => x <= r)) : NaN; }
};
/* Affirmations sur un diagramme : chacune est relue sur la figure. */
function affirmation(q, s) {
  const { cats, v } = q.fig, [a, b] = [...s.matchAll(/«(.+?)»/g)].map(m => v[cats.indexOf(m[1])]);
  if (/doble/.test(s)) return a === 2 * b; if (/^Exactamente/.test(s)) return a === +s.match(/\d+/)[0]; if (/mitad/.test(s)) return 2 * a > som(v); if (/menos votada/.test(s)) return a === Math.min(...v); return null;
}

Object.assign(CHERCHER, NUM.CHERCHER);
const court = {}, ecrit = v => (typeof v === 'string' ? v : txtQ(Q.de(v)));
for (const [nom, g] of Object.entries(GEN)) {
  if (!nom.startsWith(SEUL)) continue;
  if (!NOMS_GEN[nom]) E(nom, 'sans nom'); let peu = 0;
  for (let i = 0; i < N; i++) {
    const graine = (i * 2654435761) >>> 0, q = avecGraine(graine, g), ou = `${nom} #${i}`;
    texte(q.q, ou + ' q'); texte(q.e, ou + ' e');
    if (JSON.stringify(q, (k, v) => (typeof v === 'bigint' ? `${v}` : v)) !== JSON.stringify(avecGraine(graine, g), (k, v) => (typeof v === 'bigint' ? `${v}` : v))) E(ou, 'graine non rejouable');
    const nouveau = nom in NUM.CHERCHER || nom in NUM.JUGER, dire = (...a) => E(ou, ...a), egalites = r => { if (nouveau) { NUM.relire(q.e, NUM.CAS[nom]?.(q, r), dire); for (const t of q.pieges.flat()) if (typeof t === 'string') NUM.relire(t, [], dire); } }; // dans l'explication d'une erreur, seules les égalités sans lettre
    if (q.fig?.nom === 'repere') NUM.figure(q, dire);
    if (q.type === 'qcm') {
      if (q.o.length !== 4 || new Set(q.o).size !== 4 || q.pieges.length !== 4) E(ou, 'quatre propositions', q.o.join(' | '));
      q.o.forEach((o, k) => { texte(o, ou); const v = (NUM.JUGER[nom] || affirmation)(q, o); if (v !== (k === 0)) E(ou, 'affirmation', v, k, o, q.q, JSON.stringify(q.fig || '').slice(0, 200)); }); if (q.pieges[0] !== '') E(ou, 'pieges[0]'); q.pieges.slice(1).forEach(t => texte(t, ou)); egalites(); continue;
    }
    const r = CHERCHER[nom](q); egalites(r);
    if (q.type === 'ordre') {
      const v = q.items.map(x => x.val.v), w = q.items.map(x => NUM.valeur(x.tex)); // une racine carrée est gardée sous forme approchée : même ordre, à un millième près
      if (v.length < 4 || w.some((x, k) => Math.abs(x - v[k]) > Math.abs(x) / 1000 || w.some((y, j) => j !== k && Math.sign(x - y) !== Math.sign(v[k] - v[j]) || j !== k && x === y))) E(ou, 'nombres à ranger', q.items.map(x => x.tex).join(' ; ')); q.items.forEach(x => texte(`$${x.tex}$`, ou));
      for (const [l, t] of q.pieges) { texte(t, ou); const rang = l.map(x => q.items.findIndex(y => y.val.egal(x))); if (l.length !== v.length || rang.includes(-1) || l.every((x, k) => !k || Q.de(l[k - 1]).cmp(x) < 0)) E(ou, 'piège de rangement', l.map(ecrit).join()); if (diagnostic(q, rang) !== t) E(ou, 'piège non reconnu', l.map(ecrit).join()); }
      continue;
    }
    if (q.type === 'expr') {
      texte(`$${q.repTex}$`, ou); if (!corrigerExpr(q.rep, q).ok) E(ou, 'réponse refusée', q.rep);
      for (const x of [-3, -1, 0, 2, 5]) if (!NUM.pres(r(x), evaluer(analyser(q.rep), new Q(x)).v) || !NUM.pres(NUM.valeur(q.repTex, { x }), r(x))) E(ou, 'expression', q.rep, q.repTex, 'en', x, r(x));
      for (const [v, t] of q.pieges) { texte(t, ou); if (corrigerExpr(v, { ...q, forme: 'libre' }).ok) E(ou, 'piège juste', v); if (diagnostic(q, v) !== t) E(ou, 'piège non reconnu', v); }
      continue;
    }
    if (q.type === 'gabarit') {
      const rep = q.champs.map(c => c.rep); texte(`$${q.repTex}$`, ou); if ((q.gabarit.match(/\[\[\d\]\]/g) || []).length !== rep.length) E(ou, 'cases', q.gabarit);
      if (!Array.isArray(r) || !rep.every((x, k) => NUM.pres(x.v, r[k]))) E(ou, 'réponse', rep.map(ecrit).join(), 'retrouvée', String(r), q.q); if (q.sci && !NUM.pres(q.valeur.v, r[0] * 10 ** r[1])) E(ou, 'valeur', ecrit(q.valeur));
      q.champs.forEach((c, k) => { if (!corrigerNombre(txtQ(c.rep), c).ok) E(ou, 'réponse refusée', k, txtQ(c.rep)); });
      for (const [v, t] of q.pieges) { texte(t, ou); if (v.length !== rep.length || v.every((x, k) => Q.de(x).egal(rep[k]))) E(ou, 'piège juste', v.map(ecrit).join()); if (diagnostic(q, v.map(ecrit)) !== t) E(ou, 'piège non reconnu', v.map(ecrit).join()); }
      continue;
    }
    if (!NUM.pres(r, q.rep.v)) E(ou, 'réponse', txtQ(q.rep), 'retrouvée', r, q.q);
    const montree = plat(texQ(q.rep, q.ecr)).replace(/\\,/g, '').replace('.', ','); if (!corrigerNombre(montree, q).ok) E(ou, 'réponse refusée', montree); // la réponse que le jeu affiche est elle-même acceptée
    if (!nouveau) for (const [, f] of q.e.matchAll(/\$([^$]+)\$/g)) { // chaque suite d'égalités numériques de l'explication
      const js = f.replace(/\{,\}/g, '.').replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\times/g, '*').replace(/\\div/g, '/').replace(/\\,/g, '').split(' = '); if (js.length < 2) continue;
      const vals = js.map(x => { if (!/^[\d.+*/() -]+$/.test(x)) { E(ou, 'égalité illisible', f); return NaN; } return Function(`return ${x}`)(); }); if (vals.some(x => Math.abs(x - vals[0]) > 1e-9)) E(ou, 'égalité fausse', f);
    }
    for (const [v, t] of q.pieges) { texte(t, ou + ' piège'); if (Q.de(v).egal(q.rep)) E(ou, 'piège juste'); if (diagnostic(q, txtQ(Q.de(v))) !== t) E(ou, 'piège non reconnu', String(txtQ(Q.de(v)))); }
    const c = enChoix({ ...q, pieges: q.pieges.slice() }); if (!c) { peu++; continue; }
    if (new Set(c.o).size !== 4 || c.ordre[c.bonne] !== 0 || c.pieges.length !== 4) E(ou, 'choix multiple', c.o.join(' | '));
    c.o.forEach(o => texte(o, ou + ' option'));
    const lues = c.ordre.map(k => c.o[k]).map(o => { const t = plat(o).match(/-?[\d.\\,]+(\/\d+)?/)[0].replace(/\\,/g, ''); return Function(`return ${t}`)(); });
    if (!lues.every((x, k) => !k || lues[k - 1] < x)) E(ou, 'ordre des propositions', lues.join());
    if (!NUM.pres(lues[c.bonne], r)) E(ou, 'bonne proposition', lues[c.bonne], r);
  }
  if (peu) court[nom] = `${Math.round(100 * peu / N)} %`; if (peu > N * .6 && PLAN_BREVET.some(s => s.gens.flat().includes(nom))) E(nom, 'trop peu d’erreurs vraisemblables pour un choix multiple', peu, 'sur', N);
}

/* ---------- Mondes, étapes, questions fixes, plan ---------- */
let fixes = 0; const ids = new Set(), utiles = new Set();
for (const m of MONDES) {
  if (OUVERTURE[m.id] && !m.etapes.length) E(m.id, 'monde ouvert et vide'); if (!OUVERTURE[m.id] && OUVERTURE[m.id] !== false) E(m.id, 'sans ouverture');
  for (const u of Object.keys(UNIVERS)) { texte(m.lieux[u].recit, m.id); texte(m.defi[u].nom, m.id); if (OUVERTURE[m.id]) texte(m.defi[u].recit, m.id); }
  for (const e of m.etapes) {
    if (ids.has(e.id)) E(e.id, 'étape en double'); ids.add(e.id); for (const u of Object.keys(UNIVERS)) { texte(e.lieux[u].nom, e.id); texte(e.lieux[u].recit, e.id); }
    const num = e.items.filter(i => !i.gen).map(i => i.id); if (new Set(num).size !== num.length || !num.every(Number.isInteger)) E(e.id, 'numéros', num.join());
    if (e.items.filter(i => i.horsPlan).length < 2) E(e.id, 'deux questions « Para ir más lejos » au moins');
    for (const it of e.items) {
      const ou = `${e.id}#${it.gen || it.id}`; if (it.horsPlan) texte(it.aide, ou);
      if (it.gen) { if (!GEN[it.gen]) E(ou, 'générateur inconnu'); utiles.add(it.gen); continue; }
      fixes++; texte(it.q, ou); texte(it.e, ou); for (const t of [it.e, ...(it.pieges || []).flat()]) if (typeof t === 'string') NUM.relire(t, it.id === 2 && e.id === 'lineal' ? [{ f: x => 2 * x + 3 }, { f: x => 2 * x, m: 2, x: 1 }] : [], (...a) => E(ou, ...a));
      if (it.type === 'vf') { if (it.rep !== /^Verdadero/.test(it.e)) E(ou, 'vrai ou faux'); }
      else if (it.type === 'num') { const q = { ...it, rep: evaluer(analyser(it.rep)) }; for (const [v, t] of it.pieges) { texte(t, ou); if (diagnostic(q, String(v)) !== t) E(ou, 'piège non reconnu', v); } if (!it.e.includes(it.rep.replace(',', '{,}'))) E(ou, 'réponse absente de l’explication'); }
      else { if (it.o.length !== 4 || new Set(it.o).size !== 4 || it.pieges.length !== 4 || it.pieges[0]) E(ou, 'quatre propositions'); it.o.forEach(o => texte(o, ou)); it.pieges.slice(1).forEach(t => texte(t, ou)); }
    }
  }
}
for (const g of Object.keys(GEN)) if (!utiles.has(g)) E(g, 'jamais utilisé');
/* « Viene del Valle de Cocora » : un nom de lieu de plusieurs mots commence par un nom commun, qui demande son article ; un mot absent de la liste est à y ajouter, puis dans deLieu (textes.json). */
const ARTICLE = { Isla: 'de la', Piedra: 'de la', Laguna: 'de la', Bocas: 'de las', Golfo: 'del', Salto: 'del', Valle: 'del', Alto: 'del', Desierto: 'del', Cañón: 'del' }, deLieu = new Function(`return ${m1.match(/^const deLieu = (.*);$/m)[1]}`)();
for (const e of MONDES.flatMap(m => m.etapes)) for (const u of Object.keys(UNIVERS)) { const nom = e.lieux[u].nom, art = nom.includes(' ') ? ARTICLE[nom.split(' ')[0]] : 'de'; if (deLieu(nom) !== `${art} ${nom}`) E(e.id, 'article du lieu', deLieu(nom)); }
/* Plan du simulacro : 47 %, 39 % et 14 % des 24 questions du guide Icfes 2025, donc 11, 9 et 4 ; seuls les mondes écrits ont leurs cases. Trois des neuf
   questions de « aleatorio » sont de représentation. Une case ne tire que dans son monde, et jamais ce que le guide ne nomme pas. */
const GUIDE = { numerico: 11, aleatorio: 9, espacial: 4 }, HORS_GUIDE = /^cie\.|caja|doble|grupos|comite|alguna/;
if (som(Object.values(GUIDE)) !== EXAMEN.total) E('plan : total du guide');
for (const m of MONDES) { const n = PLAN_BREVET.filter(s => s.monde === m.id).length, voulu = m.etapes.length ? GUIDE[m.id] : 0; if (n !== voulu) E('plan', m.id, n, 'questions au lieu de', voulu); }
if (PLAN_BREVET.filter(s => s.monde === 'aleatorio' && s.gens.every(g => g.startsWith('rep.'))).length !== 3) E('plan : trois questions de représentation');
if (new Set(PLAN_BREVET.map(s => s.nom)).size !== PLAN_BREVET.length) E('plan : deux cases du même nom');
for (const s of PLAN_BREVET) {
  texte(s.nom, 'plan'); const items = MONDES.find(m => m.id === s.monde).etapes.flatMap(e => e.items);
  for (const g of s.gens) if (!GEN[g] || GENS_VF.includes(g) || HORS_GUIDE.test(g) || !items.some(it => it.gen === g && !it.horsPlan)) E('plan', s.nom, g);
}
for (const [k, u] of Object.entries(UNIVERS)) for (const [c, v] of Object.entries(u)) for (const t of [v].flat()) if (typeof t === 'string' && t) texte(t, `${k}.${c}`);

/* ---------- Moteur traduit : les fonctions récrites par l'édition et les figures qu'elle n'emploie pas sont mises de côté. ---------- */
const recrites = new Set([...(adaptations + lire(CO + 'ecrans.js')).matchAll(/^function (\w+)/gm)].map(m => m[1]));
const FIGURES = /^fig(?!Barres|Secteurs|SVG|Repere|Graduee)|^(ditCourbe|lister|bloc|lireS|scr|sc[A-Z])/;
let restes = 0;
for (const f of ['noyau', 'm1-base', 'm2-carte', 'm3-jeu', 'm4-interface']) {
  const s = traduire(f).replace(/^function (\w+)\([\s\S]*?\n\}$/gm, (m, n) => (recrites.has(n) || FIGURES.test(n) ? '' : m)).replace(/\/\* -+ Scripts Scratch -+[\s\S]*?(?=\nconst figureHTML)/, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[;{},\s])\/\/ .*$/gm, '$1');
  for (const l of s.split('\n')) for (const m of l.matchAll(/'((?:[^'\\]|\\.)*)'|"([^"]*)"|>([^<>`]*)<|`([^`]*)`/g)) { const t = (m[1] ?? m[2] ?? m[3] ?? m[4]).replace(/\$\{[^}]*\}?/g, ' ').replace(/<[^>]*>?|[\w-]+="[^"]*"/g, ' '); if (FRANCAIS.test(t) && /[a-zà-ÿ]{2}/i.test(t)) { restes++; if (process.env.RESTES) console.log(f, '|', t.trim().slice(0, 140)); } }
}
if (restes > 0) E('français dans le moteur traduit :', restes, 'textes (RESTES=1 pour les voir)');
console.log(`Saber 9 : ${Object.keys(GEN).length} générateurs, ${Object.keys(GEN).length * N} tirages, ${fixes} questions fixes ; tirages sans choix multiple possible : ${JSON.stringify(court)} ; ${err} erreur(s).`);
process.exit(err ? 1 : 0);
