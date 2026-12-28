// Tire chaque générateur des milliers de fois et vérifie : structure, LaTeX (KaTeX strict),
// réponse canonique acceptée par le correcteur, calcul de contrôle, options distinctes.
import fs from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { verifieLecture } from './lecture.mjs'; import { verifieErreurs, vus } from './erreurs.mjs'; import { verifieScript } from './scripts.mjs'; import { verifiePlus, plusVus, plusPrevus } from './plus.mjs'; import { verifieTrigo } from './trigo.mjs';
const katex = createRequire(import.meta.url)('../../../static/vendor/katex-0.19.1/katex.min.js');
const lire = f => fs.readFileSync(new URL(`../../../assets/jeux/route-du-brevet/${f}.js`, import.meta.url), 'utf8');
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(lire('noyau') + '\n' + lire('generateurs') +
  ';Object.assign(globalThis,{GENS_VF,avecGraine,Q,texQ,txtQ,decimales,corrigerNombre,corrigerExpr,corrigerDecomp,analyser,evaluer,diagnostic,memeReponse,bezier,ALLURES,tortue,GEN,R});', ctx);
const { GENS_VF, Q, texQ, txtQ, corrigerNombre, corrigerExpr, corrigerDecomp, analyser, evaluer, diagnostic, memeReponse, GEN, R } = ctx;
function graine(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const N = +process.argv[2] || 600;
let erreurs = 0, avert = 0, total = 0;
const err = (g, m, obj) => { erreurs++; if (erreurs < +(process.env.MAX || 40)) console.log('ERREUR', g, ':', m, obj ? JSON.stringify(obj, (k, v) => typeof v === 'bigint' ? v.toString() : v).slice(0, 500) : ''); };
function tex(s, g, ou) {
  if (typeof s !== 'string') return err(g, ou + ' non textuel');
  if ((s.match(/\$/g) || []).length % 2) err(g, ou + ' : $ impair', s);
  for (const m of s.matchAll(/\$([^$]+)\$/g)) { try { katex.renderToString(m[1], { throwOnError: true, strict: 'error' }); } catch (e) { err(g, `${ou} KaTeX « ${m[1]} » ${e.message}`); } }
  if (/undefined|NaN|\[object|\bnull\b/.test(s)) err(g, ou + ' contient undefined/NaN/null', s);
  if (/[\t\f\v\b\r\x08]/.test(s)) err(g, ou + ' : caractère de contrôle (antislash perdu ?)', s);
  if (/\$ : (\$|[-\d])/.test(s)) err(g, ou + ' : deux-points entre deux écritures (se lit comme une division)', s);
  for (const m of s.matchAll(/\$([^$]+)\$/g)) { const sans = m[1].replace(/\\text\{[^}]*\}/g, ''); const mot = sans.match(/(?<![\\a-zA-Z])[a-z]{3,}/); if (mot) err(g, `${ou} : mot « ${mot[0]} » sans antislash dans « ${m[1]} »`); }
}
const canon = (rep, forme) => forme === 'decimal' ? txtQ(rep, 'dec') : txtQ(rep);
/* Transformations : la bonne réponse est recalculée à partir du dessin seul, et doit être la seule possible. */
const cle = pts => pts.map(p => p.join()).sort().join(' ');
const tourne = { 'Une symétrie axiale': p => [[-p[0], p[1]], [p[0], -p[1]]], 'Une symétrie centrale': p => [[-p[0], -p[1]]], 'Une translation': p => [p], 'Une rotation d’un quart de tour': p => [[-p[1], p[0]], [p[1], -p[0]]] };
const recale = pts => { const x = Math.min(...pts.map(p => p[0])), y = Math.min(...pts.map(p => p[1])); return cle(pts.map(p => [p[0] - x, p[1] - y])); };
function verifieDessin(nom, o) {
  const { formes, axe, points: P } = o.fig, F = formes[0].p;
  for (const f of formes) if (f.p.some(([x, y]) => x < 0 || y < 0 || x > 15 || y > 11)) err(nom, 'forme hors du quadrillage', f);
  let bonnes;
  if (nom === 'tra.image') {
    const t = axe ? ([x, y]) => (axe.x !== undefined ? [2 * axe.x - x, y] : [x, 2 * axe.y - y]) : P.O ? ([x, y]) => [2 * P.O[0] - x, 2 * P.O[1] - y] : ([x, y]) => [x + P.B[0] - P.A[0], y + P.B[1] - P.A[1]];
    if ((axe ? /axe/ : P.O ? /centre/ : /translation/).test(o.q) === false) err(nom, 'énoncé et dessin différents', o.q);
    bonnes = formes.slice(1).filter(f => cle(f.p) === cle(F.map(t))).map(f => 'Figure ' + f.t);
  } else bonnes = Object.keys(tourne).filter(k => F.map(p => tourne[k](p)).reduce((a, ps) => a.map((l, i) => [...l, ps[i]]), tourne[k](F[0]).map(() => [])).some(l => recale(l) === recale(formes[1].p)));
  if (bonnes.length !== 1 || bonnes[0] !== o.o[0]) err(nom, 'réponse contredite par le dessin', { bonnes, o: o.o });
}
/* Une erreur reconnue ne doit jamais être la bonne réponse, et le jeu doit retrouver son explication. */
function verifiePieges(nom, o) {
  if (o.type === 'qcm') {
    if (o.pieges.length !== 4 || o.pieges[0] !== '') err(nom, 'pieges : quatre textes, vide pour la bonne réponse', o.pieges);
    o.pieges.forEach((t, i) => { if (i) tex(t, nom, 'piège ' + i); if (diagnostic(o, i) !== t) err(nom, 'diagnostic', i); });
    return;
  }
  const rang = v => v.map(x => o.items.findIndex(y => y.val.egal(x))), saisie = v => (o.type === 'expr' ? v : o.type === 'ordre' ? rang(v) : o.type === 'gabarit' ? v.map(x => txtQ(Q.de(x))) : txtQ(Q.de(v)));
  const bon = o.type === 'gabarit' ? o.champs.map(c => c.rep) : o.type === 'ordre' ? o.items.map(x => x.val).sort((x, y) => x.cmp(y)) : o.rep;
  o.pieges.forEach(([v, t], i) => {
    if (memeReponse(v, bon)) err(nom, 'piège égal à la bonne réponse', { v: String(v), t });
    const premier = o.pieges.find(([w]) => memeReponse(v, w)); // le jeu affiche le premier texte prévu pour cette réponse
    if (premier !== o.pieges[i] && !nom.startsWith('lec.')) err(nom, 'deux pièges pour la même réponse', { v: String(v), t });
    if (!t) err(nom, 'piège sans texte'); tex(t, nom, 'piège');
    if (diagnostic(o, saisie(v)) !== premier[1]) err(nom, 'piège non reconnu', String(v));
  });
  if (diagnostic(o, o.type === 'gabarit' ? ['', ''] : o.type === 'ordre' ? [] : '') !== '') err(nom, 'diagnostic sur une réponse vide');
}
for (const [nom, f] of Object.entries(GEN)) {
  for (let i = 0; i < N; i++) {
    R.alea = graine(i * 7919 + nom.length * 104729); let o;
    try { o = f(); } catch (e) { err(nom, 'exception ' + e.message); continue; }
    total++;
    if ((o.type === 'vf') !== GENS_VF.includes(nom)) err(nom, 'vrai ou faux : GENS_VF (generateurs.js) doit nommer ce générateur, et lui seul s’il en pose');
    tex(o.q, nom, 'q'); tex(o.e, nom, 'e');
    if (o.fig && o.fig.nom === 'quadrillage') verifieDessin(nom, o);
    if (nom.startsWith('lec.')) verifieLecture(nom, o, ctx, err);
    if (nom.startsWith('scr.')) verifieScript(nom, o, ctx, err);
    else if (o.pieges && !nom.startsWith('lec.')) verifieErreurs(nom, o, ctx, err);
    if (nom.startsWith('tri.')) verifieTrigo(nom, o, ctx, err);
    verifiePlus(nom, o, ctx, err);
    if (o.pieges) verifiePieges(nom, o); else if (o.type === 'qcm') err(nom, 'QCM sans pièges');
    if (o.repTex) tex('$' + o.repTex + '$', nom, 'repTex');
    if (o.type === 'num') {
      if (!(o.rep instanceof Q)) { err(nom, 'rep non rationnel'); continue; }
      const r = corrigerNombre(canon(o.rep, o.forme), { rep: o.rep, forme: o.forme });
      if (!r.ok) err(nom, `réponse canonique refusée (${r.motif} ${r.detail || ''})`, { rep: canon(o.rep, o.forme), forme: o.forme });
      const t1 = texQ(o.rep), t2 = texQ(o.rep, 'frac'), t3 = texQ(o.rep, 'dec');
      if (![t1, t2, t3].some(t => o.e.includes(t))) { avert++; if (avert < 12) console.log('avert.', nom, ': réponse absente de l’explication', t1, '|', o.e.slice(0, 160)); }
    } else if (o.type === 'expr') {
      const r = corrigerExpr(o.rep, { rep: o.rep, forme: o.forme }); if (!r.ok) err(nom, 'expr canonique refusée ' + r.motif + ' ' + (r.detail || ''), o.rep); if (r.remarque) err(nom, 'la réponse donnée se factorise encore', o.rep);
      if (!o.repTex) err(nom, 'repTex manquant');
    } else if (o.type === 'qcm') {
      if (!Array.isArray(o.o) || o.o.length !== 4 || new Set(o.o).size !== 4) err(nom, 'options QCM', o.o);
      o.o.forEach((x, j) => tex(x, nom, 'o' + j));
    } else if (o.type === 'vf') { if (typeof o.rep !== 'boolean') err(nom, 'vf sans booléen'); }
    else if (o.type === 'ordre') {
      if (o.items.length !== 4) err(nom, 'ordre : 4 items');
      const vals = o.items.map(x => x.val); if (vals.some((v, j) => vals.some((w, k) => k > j && v.egal(w)))) err(nom, 'ordre : valeurs égales');
      o.items.forEach((x, j) => tex('$' + x.tex + '$', nom, 'item' + j));
    } else if (o.type === 'decomp') {
      const ascii = o.repTex.replace(/\\times/g, '*').replace(/[{}]/g, '');
      const r = corrigerDecomp(ascii, o.rep); if (!r.ok) err(nom, 'décomposition canonique refusée ' + r.motif, ascii);
    } else if (o.type === 'gabarit') {
      o.champs.forEach((c, j) => { const r = corrigerNombre(canon(c.rep, c.forme), c); if (!r.ok) err(nom, 'champ canonique refusé ' + j); });
      if (o.sci) { const m = o.champs[0].rep, e = o.champs[1].rep; if (m.cmp(1) < 0 || m.cmp(10) >= 0) err(nom, 'mantisse hors [1,10[', txtQ(m)); if (!m.fois(new Q(10).puiss(e.n)).egal(o.valeur)) err(nom, 'écriture scientifique fausse'); }
    } else err(nom, 'type inconnu ' + o.type);
    if (o.fig) {
      const d = o.fig;
      if (d.nom === 'graduee') {
        const lus = d.reperes.map(t => evaluer(analyser(t))), pas = lus[1].moins(lus[0]);
        if (lus.some((v, j) => !v.egal(lus[0].plus(pas.fois(j))))) err(nom, 'droite graduée irrégulière', d);
        if (!lus[0].plus(pas.fois(d.k).div(d.n)).egal(o.rep)) err(nom, 'le point A n’est pas à l’abscisse attendue', d);
      } else if (!['thales', 'quadrillage', 'polygone', 'repere', 'vignettes', 'barres', 'secteurs', 'script', 'aires', 'pave', 'rectangle', 'visee', 'roue', 'visees'].includes(d.nom || d)) err(nom, 'figure inconnue', d);
    }
    if (o.controle) { try { const v = evaluer(analyser(o.controle)); if (!v.egal(o.rep)) err(nom, `contrôle ${o.controle} = ${txtQ(v)} ≠ ${txtQ(o.rep)}`); } catch (e) { err(nom, 'contrôle illisible ' + o.controle + ' ' + e.message); } }
  }
}
/* Une copie de brevet blanc interrompue refait ses questions à partir de leur graine : la même graine doit donner la même question. */
R.alea = vm.runInContext('() => Math.random()', ctx);
const forme = o => JSON.stringify(o, (k, v) => (typeof v === 'bigint' ? String(v) : typeof v === 'function' ? undefined : v));
for (const [nom, f] of Object.entries(GEN)) for (const g of [1, 123456789, 4294967295]) if (forme(ctx.avecGraine(g, f)) !== forme(ctx.avecGraine(g, f))) err(nom, 'question différente avec la même graine', g);
for (const nom of plusPrevus) if (!plusVus.has(nom)) err(nom, 'question « Pour aller plus loin » prévue dans plus.mjs, mais absente de la banque');
console.log(`${plusVus.size} questions « Pour aller plus loin » résolues par une seconde méthode.`);
console.log(`${Object.values(vus).reduce((s, v) => s + v.size, 0)} erreurs différentes, recalculées à partir de l'énoncé.`);
console.log(`${Object.keys(GEN).length} générateurs, ${total} tirages, ${erreurs} erreur(s), ${avert} avertissement(s).`);
process.exit(erreurs ? 1 : 0);
