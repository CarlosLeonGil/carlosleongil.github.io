// Vérifie la banque : générateurs référencés, questions fixes (structure + KaTeX), plan du brevet, libellés.
import fs from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module';
import { verifieConstat } from './scripts.mjs'; import { verifieValeurs } from './trigo.mjs';
const katex = createRequire(import.meta.url)('../../../static/vendor/katex-0.19.1/katex.min.js');
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(['noyau', 'generateurs', 'mondes', 'univers/france/textes'].map(f => fs.readFileSync(new URL(`../../../assets/jeux/route-du-brevet/${f}.js`, import.meta.url), 'utf8')).join('\n') +
  ';Object.assign(globalThis,{Q,GEN,GENS_VF,NOMS_GEN,MONDES,PLAN_BREVET,UNIVERS,OUVERTURE,analyser,evaluer,corrigerNombre,corrigerExpr,txtQ,diagnostic});', ctx);
const { GEN, GENS_VF, NOMS_GEN, MONDES, PLAN_BREVET, UNIVERS, analyser, evaluer, corrigerNombre, corrigerExpr, txtQ, diagnostic } = ctx;
let err = 0; const E = (...a) => { err++; console.log('ERREUR', ...a); };
const FIGS = ['hauteur', 'mediane', 'mediatrice', 'bissectrice', 'thales', 'thales-np', 'papillon', 'repere', 'vignettes', 'barres', 'script', 'rectangle', 'cercle'];
function tex(s, ou) {
  if (typeof s !== 'string') return E(ou, 'non textuel');
  if ((s.match(/\$/g) || []).length % 2) E(ou, '$ impair', s);
  if (/\$ : (\$|[-\d])/.test(s)) E(ou, 'deux-points entre deux écritures (se lit comme une division)', s);
  for (const m of s.matchAll(/\$([^$]+)\$/g)) { try { katex.renderToString(m[1], { throwOnError: true, strict: 'error' }); } catch (e) { E(ou, m[1], e.message); } }
}
const ids = new Set(); let nbValeurs = 0, nbFixes = 0, nbGen = 0, nbPlus = 0; const parType = {};
for (const m of MONDES) {
  for (const k of ['archipel', 'galaxie', 'france']) { if (!m.lieux[k] || !m.defi[k]) E(m.id, 'lieux/défi', k); }
  for (const e of m.etapes) {
    if (ids.has(e.id)) E('id en double', e.id); ids.add(e.id);
    for (const k of ['archipel', 'galaxie', 'france']) if (!e.lieux[k] || !e.lieux[k].nom) E(e.id, 'nom de lieu', k);
    if (e.bientot) continue;
    if (!e.items || !e.items.length) E(e.id, 'aucun item');
    if (e.items.filter(it => it.horsPlan).length < 2) E(e.id, 'chaque étape doit avoir au moins deux questions « Pour aller plus loin »');
    const numeros = e.items.filter(it => !it.gen).map(it => it.id);
    if (!numeros.every(n => Number.isInteger(n) && n > 0) || new Set(numeros).size !== numeros.length) E(e.id, 'chaque question fixe doit avoir son numéro (id), unique dans l’étape', numeros.join());
    for (const [i, it] of e.items.entries()) {
      const ou = `${e.id}#${i}`;
      if (it.horsPlan) { nbPlus++; if (!it.aide) E(ou, 'question « Pour aller plus loin » sans coup de pouce'); else tex(it.aide, ou + ' aide'); } else if (it.aide) E(ou, 'coup de pouce jamais affiché');
      if (it.gen) { nbGen++; if (!GEN[it.gen]) E(ou, 'générateur inconnu', it.gen); if (!NOMS_GEN[it.gen]) E(ou, 'libellé manquant', it.gen); continue; }
      nbFixes++; const t = it.type || 'qcm'; parType[t] = (parType[t] || 0) + 1;
      tex(it.q, ou + ' q'); tex(it.e, ou + ' e'); nbValeurs += verifieValeurs([it.q, it.e, it.aide, ...(it.o || []), ...(it.pieges || []).flat().filter(x => typeof x === 'string')], m => E(ou, m));
      if (it.fig && !FIGS.includes(it.fig.nom || it.fig)) E(ou, 'figure inconnue', it.fig);
      if (it.fig && it.fig.nom === 'script') verifieConstat(it, m => E(ou, m));
      if (t === 'qcm') { if (!it.pieges || it.pieges.length !== 4 || it.pieges[0]) E(ou, 'pièges : quatre textes, vide pour la bonne réponse'); else it.pieges.slice(1).forEach((p, j) => { if (!p) E(ou, 'piège vide', j + 1); tex(p, `${ou} piège ${j + 1}`); if (diagnostic({ ...it, type: t }, j + 1) !== p) E(ou, 'piège non reconnu', j + 1); }); }
      else if (t === 'num') for (const [v, p] of it.pieges || []) { const q = { ...it, rep: evaluer(analyser(it.rep)) }; tex(p, `${ou} piège ${v}`); if (corrigerNombre(String(v), q).motif !== 'valeur' || diagnostic(q, String(v)) !== p) E(ou, 'piège non reconnu', v); }
      if (t === 'qcm') { if (!Array.isArray(it.o) || it.o.length !== 4 || new Set(it.o).size !== 4) E(ou, 'options'); else it.o.forEach((o, j) => tex(o, `${ou} o${j}`)); }
      else if (t === 'vf') { if (typeof it.rep !== 'boolean') E(ou, 'vf sans booléen'); }
      else if (t === 'num') { const r = evaluer(analyser(it.rep)); const c = corrigerNombre(it.forme === 'decimal' ? txtQ(r, 'dec') : txtQ(r), { rep: r, forme: it.forme || 'libre' }); if (!c.ok) E(ou, 'réponse refusée', it.rep, c.motif); if (!it.e.includes(it.rep)) console.log('avert.', ou, 'réponse absente de l’explication'); }
      else if (t === 'expr') { const c = corrigerExpr(it.rep, { rep: it.rep, forme: it.forme || 'libre' }); if (!c.ok) E(ou, 'expr refusée', it.rep); }
      else E(ou, 'type inconnu', t);
    }
  }
}
for (const g of Object.keys(GEN)) if (!MONDES.some(m => m.etapes.some(e => (e.items || []).some(it => it.gen === g)))) E('générateur jamais utilisé', g);
for (const s of PLAN_BREVET.flatMap(s => (s.ou ? [s, s.ou] : [s]))) { for (const e of s.etapes || []) if (!ids.has(e)) E('plan', s.nom, 'étape inconnue', e); for (const g of (s.gens || []).flat()) if (!GEN[g] || GENS_VF.includes(g)) E('plan', s.nom, 'générateur inconnu, ou qui pose un vrai ou faux', g); }
if (PLAN_BREVET.length !== 9) E('le plan doit compter 9 questions');
const cles = o => Object.keys(o).sort().join(',');
for (const k of ['galaxie', 'france']) if (cles(UNIVERS.archipel) !== cles(UNIVERS[k])) E('UNIVERS : clés différentes', k, cles(UNIVERS.archipel), '|', cles(UNIVERS[k]));
console.log(`${MONDES.length} mondes, ${ids.size} étapes, ${nbGen} entrées de générateurs, ${nbFixes} questions fixes, dont ${nbPlus} « Pour aller plus loin », ${nbValeurs} valeurs de cosinus, sinus ou tangente contrôlées`, JSON.stringify(parType), `: ${err} erreur(s).`);
process.exit(err ? 1 : 0);
