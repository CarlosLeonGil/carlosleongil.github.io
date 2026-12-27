// Vérifie les situations du mode Raisonnement : la forme de chacune, le LaTeX, puis chaque calcul refait par une autre voie
// (calendrier, crible, simulation, dénombrement, coordonnées). Une égalité fausse n'est admise que si elle est déclarée ici.
import fs from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module';
const katex = createRequire(import.meta.url)('../../../static/vendor/katex-0.19.1/katex.min.js');
const lire = f => fs.readFileSync(new URL(`../../../assets/jeux/route-du-brevet/${f}.js`, import.meta.url), 'utf8');

/* Le moteur, réduit à ce que les dessins lui demandent ; #at-dessin garde ce qu'on y trace. */
const SOCLE = `const toile = { attrs: {}, style: {}, innerHTML: '', parentElement: { clientWidth: 0 }, setAttribute(k, v) { this.attrs[k] = v; } };
  const $ = s => (s === '#at-dessin' ? toile : s === '#at-lu' || s === '#si-dessin' ? { textContent: '' } : s === '#si-c' ? {} : null);
  const f1 = x => String(Math.round(x * 10) / 10), pl = n => (Math.abs(n) >= 2 ? 's' : ''), virgule = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
  const echap = s => String(s), ftx = s => String(s), brut = s => String(s), milliersTxt = n => String(n), retourR = t => String(t), sceneR = () => {}, garderR = () => {}, annoncer = () => {};`;
const ctx = { console, structuredClone }; vm.createContext(ctx);
vm.runInContext(`${lire('noyau')}\n${lire('generateurs')}\n${lire('mondes')}\n${lire('situations')}\n{${SOCLE}\n${lire('ateliers')}\nObject.assign(globalThis, { ATELIERS, toile }); }
  Object.assign(globalThis, { RAISONNEMENTS, MONDES, petitDiviseur, euler, evaluer, analyser });`, ctx);
const { RAISONNEMENTS, MONDES, ATELIERS, toile, petitDiviseur, euler } = ctx;
let err = 0, nbTextes = 0, nbVerdicts = 0; const E = (...a) => { err++; console.log('ERREUR', ...a); };
const vrai = (ok, ...a) => { if (!ok) E(...a); };
const pres = (a, b, m = 1e-9) => Math.abs(a - b) <= m * Math.max(1, Math.abs(b));

/* ------------------------------------------------------------------ Valeur d'une écriture LaTeX */
/* noms : [[écriture, valeur]] ; undefined si l'écriture contient autre chose que des nombres et ces noms. */
function valeur(tex, noms = []) {
  const s = tex.replace(/\\,|\\left|\\right|\\!|\\;/g, '').replace(/\{,\}/g, '.').replace(/°/g, ''), INCONNU = {}; let i = 0;
  const blanc = () => { while (s[i] === ' ') i++; }, est = x => { blanc(); if (!s.startsWith(x, i)) return false; i += x.length; return true; };
  const attend = x => { if (!est(x)) throw INCONNU; };
  const accolades = () => { attend('{'); const v = somme(); attend('}'); return v; };
  const DEG = Math.PI / 180;
  function atome() {
    blanc();
    if (est('(')) { const v = somme(); attend(')'); return v; }
    if (est('\\dfrac')) { const a = accolades(); return a / accolades(); }
    if (est('\\sqrt')) return Math.sqrt(accolades());
    if (est('\\cos')) return Math.cos(facteur() * DEG); if (est('\\tan')) return Math.tan(facteur() * DEG);
    const n = /^\d+(\.\d+)?/.exec(s.slice(i)); if (n) { i += n[0].length; return Number(n[0]); }
    const m = noms.find(([k]) => s.startsWith(k, i)); if (m) { i += m[0].length; return m[1]; }
    throw INCONNU;
  }
  function facteur() { let v = atome(); while (est('^')) { blanc(); v = v ** (s[i] === '{' ? accolades() : Number(s[i++])); } return v; }
  function produit() {
    let v = est('-') ? -facteur() : facteur();
    for (;;) { if (est('\\times')) v *= facteur(); else if (est('\\div')) v /= facteur(); else { blanc(); if (/[(A-Za-z]/.test(s[i] || '') || s.startsWith('\\sqrt', i)) v *= facteur(); else return v; } } // 3t, n(n + 1)
  }
  function somme() { let v = produit(); for (;;) { if (est('+')) v += produit(); else if (est('-')) v -= produit(); else return v; } }
  try { const v = somme(); blanc(); return i === s.length ? v : undefined; } catch (e) { if (e === INCONNU) return undefined; throw e; }
}
const SIGNES = { '=': (a, b) => pres(a, b), '>': (a, b) => a > b, '<': (a, b) => a < b, '\\approx': null };
/* Chaque relation d'une formule : { t, ok } ; ok vaut undefined si un membre n'est pas calculable. Tout doit tenir dans chaque jeu de valeurs. */
function relations(tex, mondes) {
  const l = tex.split(/ (=|>|<|\\approx) /), r = [];
  for (let k = 1; k < l.length; k += 2) {
    const oks = mondes.map(noms => {
      const a = valeur(l[k - 1], noms), b = valeur(l[k + 1], noms); if (a === undefined || b === undefined) return undefined;
      if (l[k] !== '\\approx') return SIGNES[l[k]](a, b);
      const n = /^\s*[\d\\,{}]+°?\s*$/.test(l[k + 1]) ? l[k + 1].replace(/\\,|°/g, '').replace('{,}', '.').trim() : null; // arrondi : une demi-unité du dernier chiffre écrit
      return n === null ? pres(a, b, 1e-3) : Math.abs(a - b) <= .5 * 10 ** -(n.split('.')[1] || '').length + 1e-9;
    });
    r.push({ t: `${l[k - 1].trim()} ${l[k]} ${l[k + 1].trim()}`, ok: oks.includes(undefined) ? undefined : oks.every(Boolean) });
  }
  return r;
}

/* ------------------------------------------------------------------ Ce que valent les lettres, situation par situation */
const RT = 6370, HP = .05, OC = RT + HP, OM = Math.sqrt(OC ** 2 - RT ** 2);
const LETTRES = {
  milliard: [[]], leibniz: [[]],
  euler: [2, 7, 40, 63].map(n => [['n', n]]),
  bougie: [[['f(0)', 24], ['f(2)', 18], ['f(t)', 0], ['t', 8]]], // t = 8 h : la bougie s'éteint
  phare: [[['OM', OM], ['OC', OC], ['MC', RT], ['\\widehat{C}', Math.acos(RT / OC) * 180 / Math.PI], ['h', 50]]]
};
/* Ce qui n'est pas un calcul : une valeur que l'on choisit, un calcul laissé à l'élève, une relation en mots. */
const PAS_UN_CALCUL = [/^[nct] = [\d\\,]+$/, /^n = c - 1$/, /\\dots$/, /^c =$/, /\\text\{/];
/* Les seules relations fausses, chacune à sa place : l'erreur d'une copie. */
const FAUSSES = {
  'euler copie 2 ligne 1': ['40^2 = 80', '40^2 + 40 + 41 = 161'],
  'phare copie 0 ligne 1': ['OC = 6\\,370 + 50'],
  'phare copie 0 ligne 2': ['OM^2 = 6\\,420^2 - 6\\,370^2'],
  'phare copie 0 ligne 3': ['OM \\approx 800'],
  'phare copie 1 ligne 2': ['OM^2 = OC^2 + MC^2'],
  'phare copie 1 ligne 3': ['OM \\approx 9\\,009']
};
const vues = {}, sautees = new Set(); let nbCalculs = 0;
function texte(s, ou, id) {
  if (typeof s !== 'string' || !s.trim()) return E(ou, 'texte absent'); nbTextes++;
  if ((s.match(/\$/g) || []).length % 2) return E(ou, '$ impair', s);
  if (/ {2}|—|–|"|\.\.\.|\$ : (\$|[-\d])/.test(s.replace(/<[^>]*>/g, ''))) E(ou, 'typographie', s);
  if ((s.match(/«/g) || []).length !== (s.match(/»/g) || []).length) E(ou, 'guillemets', s);
  if (/\bvous\b|\bvotre\b|\bvos\b/i.test(s)) E(ou, 'vouvoiement', s);
  for (const m of s.matchAll(/\$([^$]+)\$/g)) {
    try { katex.renderToString(m[1], { throwOnError: true, strict: 'error' }); } catch (e) { E(ou, m[1], e.message); }
    if (PAS_UN_CALCUL.some(r => r.test(m[1].trim()))) { sautees.add(m[1].trim()); continue; }
    for (const { t, ok } of relations(m[1], LETTRES[id])) {
      if (ok === undefined) { E(ou, 'relation que ce contrôle ne sait pas calculer', t); continue; }
      nbCalculs++; if (ok) continue;
      if ((FAUSSES[ou] || []).includes(t)) (vues[ou] ||= []).push(t); else E(ou, 'relation fausse', t);
    }
  }
}

/* ------------------------------------------------------------------ Forme */
const sansAccents = t => t.normalize('NFD').replace(/[\u0300-\u036F]/g, '').replace(/’/g, "'").toLowerCase();
const phrases = t => t.replace(/([.!?…]+)\s+/g, '$1\n').split('\n').filter(x => /[\p{L}\d]/u.test(x));
vrai(RAISONNEMENTS.map(s => s.monde).sort().join() === MONDES.map(m => m.id).sort().join(), 'une situation par monde');
vrai(Object.keys(ATELIERS).sort().join() === RAISONNEMENTS.map(s => s.id).sort().join(), 'un dessin par situation');
for (const s of RAISONNEMENTS) {
  const T = (x, ou) => texte(x, `${s.id} ${ou}`, s.id), V = (ok, ...a) => vrai(ok, s.id, ...a);
  T(s.titre, 'titre'); T(s.notions, 'notions'); s.enonce.forEach((p, i) => T(p, `énoncé ${i}`)); T(s.question, 'question'); V(/\?$/.test(s.question), 'la question ne finit pas par « ? »');
  V(s.pari.o.length === 4 && new Set(s.pari.o).size === 4 && s.pari.o[s.pari.juste], 'pari : quatre réponses, dont une juste'); s.pari.o.forEach((o, i) => T(o, `pari ${i}`)); T(s.pari.retour, 'pari retour');
  const ids = new Set();
  for (const q of [...s.comprendre, s.lecture]) {
    V(!ids.has(q.id), 'question en double', q.id); ids.add(q.id); T(q.q, `question ${q.id}`);
    V(q.o.length === 3 && new Set(q.o.map(o => o[0])).size === 3 && q.o.filter(o => o[2]).length === 1, `question ${q.id} : trois réponses, une seule juste`);
    q.o.forEach((o, i) => { T(o[0], `question ${q.id} réponse ${i}`); T(o[1], `question ${q.id} retour ${i}`); });
  }
  V(s.lecture.id === 'lecture', 'lecture'); V(new Set([...s.comprendre, s.lecture].map(q => q.o.findIndex(o => o[2]))).size > 1, 'la bonne réponse est toujours au même rang');
  V(s.demarches.length === 4 && s.demarches.filter(d => d.ok).length === 2, 'quatre démarches, dont deux valables');
  for (const d of s.demarches) { T(d.t, `démarche ${d.id}`); T(d.s, `démarche ${d.id} résumé`); T(d.f, `démarche ${d.id} retour`); V(d.ok ? d.aides.length === 3 : !d.aides, `démarche ${d.id} : trois indices, si elle est valable`); (d.aides || []).forEach((a, i) => T(a, `démarche ${d.id} indice ${i}`)); }
  if (s.propriete !== undefined) T(s.propriete, 'propriété'); if (s.hypothese !== undefined) T(s.hypothese, 'hypothèse');
  V(s.amorces.length >= 4, 'amorces'); s.amorces.forEach((a, i) => { V(/ $/.test(a), `amorce ${i} : espace finale`); T(a.trim(), `amorce ${i}`); }); V(new Set(s.symboles).size === s.symboles.length, 'symboles');
  for (const r of s.resultats) { T(r.label, `résultat ${r.id}`); V(['nombre', 'choix', 'liste', 'proba'].includes(r.type) && (r.type === 'nombre' || r.type === 'proba' || r.o.length > 1), `résultat ${r.id}`); }
  V(s.copies.length === 3, 'trois copies'); V(s.copies[s.classique], 'erreur classique : le rang de la copie à lire');
  for (const [i, c] of s.copies.entries()) {
    V(c.err < c.l.length && c.juste.length === c.err, c.nom, 'un retour pour chaque ligne juste'); T(c.nom, `copie ${i}`); T(c.e, `copie ${i} explication`);
    c.l.forEach((l, j) => { T(l, `copie ${i} ligne ${j}`); if (j < c.err) V(!FAUSSES[`${s.id} copie ${i} ligne ${j}`], c.nom, 'erreur avant la ligne annoncée'); }); c.juste.forEach((j, k) => T(j, `copie ${i} juste ${k}`));
  }
  V(s.lina.length === 5, 'cinq questions de Lina'); s.lina.forEach((q, i) => { T(q.q, `Lina ${i}`); V(/\?$/.test(q.q), 'Lina', i, 'pose une question'); T(q.bon, `Lina ${i} bon`); T(q.conseil, `Lina ${i} conseil`); });
  V(Object.keys(s.modeles).sort().join() === s.demarches.filter(d => d.ok).map(d => d.id).sort().join(), 'une correction par démarche valable');
  for (const [k, m] of Object.entries(s.modeles)) { T(m.t, `correction ${k}`); V(m.l.length >= 4 && m.l.at(-1)[0] === 'La réponse à la question', `correction ${k} : finit par la réponse`); m.l.forEach(([a, b], i) => { T(a, `correction ${k} titre ${i}`); T(b, `correction ${k} ${i}`); }); }
  const F = s.feynman, ex = sansAccents(F.exemple); T(F.q, 'Feynman question'); T(F.exemple, 'Feynman exemple'); V(F.interdits.length === 3, 'trois mots interdits');
  V(phrases(F.exemple).length <= 3, 'Feynman : trois phrases au plus', phrases(F.exemple).length);
  for (const [mot, re] of F.interdits) { V(!re.global, 'motif sans état'); V(re.test(sansAccents(mot)), 'mot interdit non reconnu', mot); V(re.test(`avec des ${sansAccents(mot)}s, on voit`), 'pluriel non reconnu', mot); V(!re.test(ex), 'l’exemple emploie', mot); V(!re.test(sansAccents(F.q)), 'Lina emploie', mot); }
  for (const k of ['q', 'consigne', 'bilan']) T(s.etsi[k], `variation ${k}`);
  T(s.histoire.t, 'histoire'); s.histoire.p.forEach((p, i) => T(p, `histoire ${i}`)); T(s.histoire.source, 'source');
  /* Dessin : du départ à la fin, sans exception, et une description pour chaque image. */
  const A = ATELIERS[s.id]; for (const r of [undefined, { e: 0, at: A.etat0() }, { e: 1, at: A.etat0() }, { e: 5, at: A.etat0(), fait: true }]) V(/role="img" aria-label="[^"]{20,}"/.test(A.scene(r)), 'illustration sans description');
  V(!A.fini(A.etat0()) && !A.siFini(A.si0()), 'dessin déjà terminé au départ'); V(typeof A.html(A.etat0()) === 'string' && typeof A.siHtml(A.si0()) === 'string', 'dessin vide');
}
for (const [ou, l] of Object.entries(FAUSSES)) vrai(l.every(t => (vues[ou] || []).includes(t)), 'erreur annoncée et introuvable', ou, l.filter(t => !(vues[ou] || []).includes(t)));
const S = Object.fromEntries(RAISONNEMENTS.map(s => [s.id, s]));

/* ------------------------------------------------------------------ Verdicts */
/* Chaque réponse étudiée : ce que l'on répond, si tout est juste, un mot attendu dans le retour, et le rang de la copie qui fait la même erreur. */
function verdict(id, r, juste, mot, copie) {
  nbVerdicts++; const v = S[id].verdict(r), ok = v.some(([t]) => t === 1) && !v.some(([t]) => t === 0), rangs = v.map(x => x[2]).filter(c => c !== undefined);
  if (!v.length || v.some(([t, x, c]) => ![0, 1, 2].includes(t) || !x || c !== undefined && t !== 0)) E(id, 'verdict mal formé', JSON.stringify(r));
  if (rangs.join() !== (copie === undefined ? '' : String(copie))) E(id, JSON.stringify(r), 'copie désignée :', rangs.join() || 'aucune', '; attendue :', copie ?? 'aucune');
  v.forEach(([, x]) => { texte(x, `${id} verdict`, id); if (/copie [ABC]\b/.test(x)) E(id, 'le moteur nomme lui-même la copie', x); });
  if (ok !== juste) E(id, JSON.stringify(r), juste ? 'réponse juste refusée' : 'réponse fausse acceptée', v[0][1]);
  if (mot && !v.some(([, x]) => x.includes(mot))) E(id, JSON.stringify(r), `« ${mot} » attendu`, v[0][1]);
}

/* La réponse à laquelle arrive chaque copie, lue dans ses lignes : le jeu doit y reconnaître son erreur, ou la déclarer juste (copies C : le résultat est bon, pas la preuve). */
const ARRIVEES = {
  milliard: [['761 ans', { duree: 761, duree_u: 'années' }], ['quatre mois', { duree: 4, duree_u: 'mois' }], ['31 ans et 7 mois', { duree: 31 + 7 / 12, duree_u: 'années' }]],
  euler: [['donne un nombre premier', { rep: 'Oui' }], null, ['ne donne donc pas toujours', { rep: 'Non', n: 40 }]], // B répond « oui » comme A
  bougie: [['5 h du matin', { heure: 5, eclaire: 'Oui' }], ['à minuit', { heure: 0, eclaire: 'Non' }], null], // C ne donne pas d'heure
  leibniz: [['ont la même chance', { p11: 1 / 36, p12: 1 / 36, rep: 'Oui' }], ['Leibniz a raison', { p11: 1 / 11, p12: 1 / 11, rep: 'Oui' }], ['Leibniz se trompe', { p11: 2 / 36, p12: 1 / 36, rep: 'Non' }]],
  phare: [['800', { d: 800, d_u: 'km' }], ['9\\,009', { d: 9009, d_u: 'km' }], ['25 km environ', { d: 25.2, d_u: 'km' }]]
};
for (const s of RAISONNEMENTS) {
  const l = ARRIVEES[s.id]; vrai(l && l.length === 3, s.id, "la réponse de chaque copie");
  l.forEach((a, i) => { if (!a) return; vrai(s.copies[i].l.at(-1).includes(a[0]), s.id, s.copies[i].nom, 'ne finit pas par', a[0]); verdict(s.id, a[1], i === 2, '', i === 2 ? undefined : i); });
}

/* Un milliard de secondes, au calendrier : du 1er janvier 2027 au jour où Lina a fini. */
{
  const debut = new Date(Date.UTC(2027, 0, 1)), fin = new Date(+debut + 1e12), ans = fin.getUTCFullYear() - 2027, mois = fin.getUTCMonth();
  vrai(ans === 31 && mois === 8, 'calendrier : 31 ans et 8 mois', ans, mois);
  const an = 1e9 / 31536000; vrai(11 + an > 42 && 11 + an < 43, 'Lina, onze ans, finit à plus de quarante-deux ans'); vrai(1e6 / 86400 > 11.5 && 1e6 / 86400 < 12, 'un million de secondes');
  vrai(89 * 1000 / 365 > 240 && 89 * 1000 / 365 < 250, 'le rythme de Jeremy Harper');
  const D = (v, u, j, m, c) => verdict('milliard', { duree: v, duree_u: u }, j, m, c);
  for (const v of [31, 31.7, 31.71, 32]) D(v, 'années', true); D(11574, 'jours', true, 'Convertis'); D(380, 'mois', true, 'Convertis'); D(.317, 'siècles', true);
  D(1e9 / 60 / 60 / 365, 'années', false, 'par 365', 0); D(1e9 / 60 / 24 / 365, 'années', false, 'deux fois'); D(1e6 / 86400, 'jours', false, 'un million'); D(116, 'jours', false, 'dix millions', 1); D(1e9 / 100 / 100 / 24 / 365, 'années', false, 'non 100');
  D(31.7, 'mois', false, "pas l'unité"); D(3.17, 'années', false, 'zéros'); D(317, 'années', false, 'zéros'); for (const v of [0, 1, 12, 30.5, 33, 100, 1e6]) D(v, 'années', false);
  const A = ATELIERS.milliard, a = A.etat0(); A.faire('placer', {}, a); for (const v of [60, 60, 24]) A.faire('par', { v }, a); A.faire('par', { v: 12 }, a); vrai(a.k === 3 && /mois/.test(a.msg), 'chaîne : 12 refusé pour une année'); A.faire('par', { v: 365 }, a); vrai(A.fini(a), 'chaîne complète');
  const f = (r, h) => A.annees({ r, h }); vrai(pres(f(0, 3), an), 'variation au départ'); vrai(pres(f(1, 3), 2 * f(0, 3)) && pres(f(3, 3), 4 * f(0, 3)), 'proportionnel aux secondes par nombre'); vrai(pres(f(0, 1), 2 * f(0, 3)), 'deux fois moins d’heures, deux fois plus d’années');
}

/* La formule d'Euler, au crible d'Ératosthène. */
{
  const MAX = 45000, compose = new Uint8Array(MAX + 1); compose[0] = compose[1] = 1; for (let p = 2; p * p <= MAX; p++) if (!compose[p]) for (let k = p * p; k <= MAX; k += p) compose[k] = 1;
  const premier = n => !compose[n], tenue = c => { let n = 0; while (premier(n * n + n + c)) n++; return n; };
  vrai([41, 43, 47, 53, 61, 71, 83, 97, 113, 131].every((v, n) => euler(n) === v && premier(v)), 'les dix résultats de l’énoncé'); vrai(/0\$, elle obtient 41.*1\$, elle obtient 43\. Puis 47, 53, 61, 71, 83, 97, 113 et 131/.test(S.euler.enonce[1]), 'énoncé');
  vrai(tenue(41) === 40, 'quarante réussites, puis un échec'); for (let n = 0; n <= 200; n++) { const v = euler(n); vrai((petitDiviseur(v) === v) === premier(v), 'plus petit diviseur', v); verdict('euler', { rep: 'Non', n }, !premier(v), premier(v) ? 'est premier' : ''); }
  vrai([7 * 13 === 91, 7 * 23 === 161, 41 * 43 === 41 * 41 + 41 + 41].every(Boolean), 'produits');
  const chance = []; for (let c = 2; c <= 60; c++) { if (tenue(c) === c - 1) chance.push(c); vrai((c - 1) ** 2 + c - 1 + c === c * c, 'dernière case'); }
  vrai(chance.join() === '2,3,5,11,17,41' && S.euler.etsi.bilan.includes('2, 3, 5, 11, 17 et 41'), 'nombres qui tiennent jusqu’au bout', chance);
  const A = ATELIERS.euler, s = A.si0(); while (s.c > 2) A.siFaire('c', { v: -1 }, s); while (s.c < 60) A.siFaire('c', { v: 1 }, s); vrai(s.vus.join() === chance.join() && A.siFini(s), 'variation', s.vus);
  verdict('euler', { rep: 'Oui' }, false, 'toujours', 0); verdict('euler', { rep: 'Non', n: 2.5 }, false, 'entier'); verdict('euler', { rep: 'Non', n: -3 }, false, 'entier'); vrai(S.euler.verdict({ rep: 'Non', n: 1e7 })[0][0] === 2, 'grand exemple');
  /* Le dessin : n rangées de n + 1 carreaux et une bande de 41, donc autant de carreaux que la formule. */
  for (const n of [1, 4, 40, 45]) {
    const a = { ...A.etat0(), n, ok: n === 40 }; A.dessin(null, a); const r = [...toile.innerHTML.matchAll(/<rect class="ra-c\d" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(m => m.slice(1).map(Number)), c = r[2][3];
    vrai(r.length === 3 && Math.round(r.reduce((t, x) => t + x[2] * x[3], 0) / c / c) === euler(n), 'dessin : nombre de carreaux', n);
  }
  const a = A.etat0(); A.faire('valider', {}, a); vrai(/dépasse/.test(a.msg), 'n trop petit'); a.n = 43; A.faire('valider', {}, a); vrai(/trop courte/.test(a.msg), 'n trop grand'); a.n = 40; A.faire('valider', {}, a); vrai(A.fini(a), 'n = 40');
}

/* La bougie, minute par minute. */
{
  let cm = 24, min = 0; const perte = (24 - 18) / 120; while (cm > 1e-9) { cm -= perte; min++; } const h = (19 + min / 60) % 24; vrai(h === 3 && min === 480, 'elle s’éteint à 3 h', h);
  for (const [heure] of S.bougie.resultats[0].o) for (const eclaire of ['Oui', 'Non']) {
    const allumee = heure > 4 && heure < 12 || heure === 4; verdict('bougie', { heure, eclaire }, heure === 3 && eclaire === 'Non', '', { 5: 0, 0: 1 }[heure]);
    const v = S.bougie.verdict({ heure, eclaire }).some(([, x]) => x.includes('se contredisent')); if (heure !== 4) vrai(v === ((eclaire === 'Oui') !== allumee), 'contradiction', heure, eclaire);
  }
  const A = ATELIERS.bougie, a = A.etat0(); for (const [x, y] of [[0, 24], [2, 18]]) { Object.assign(a, { x, y }); A.faire('point', {}, a); } Object.assign(a, { x: 4, y: 9 }); A.faire('point', {}, a); vrai(/la moitié/.test(a.msg), 'moitié de 18'); a.y = 12; A.faire('point', {}, a); A.faire('regle', {}, a); vrai(A.fini(a), 'trois points et la règle');
  A.dessin(null, a); const pts = [...toile.innerHTML.matchAll(/<circle class="ra-(?:pt|but)" cx="([\d.]+)" cy="([\d.]+)"/g)].map(m => m.slice(1).map(Number)), pente = (p, q) => (q[1] - p[1]) / (q[0] - p[0]); vrai(pts.length === 4 && pts.slice(2).every(p => Math.abs(pente(pts[0], p) - pente(pts[0], pts[1])) < .01), 'points alignés');
  const s = () => A.si0(), dure = (x, n, k) => { for (let i = 0; i < n; i++) A.siFaire(k[0], { v: k[1] }, x); return A.fin(x); };
  vrai(A.fin(s()) === 27, 'au départ, 3 h'); vrai(dure(s(), 3, ['h', 1]) === 28 && 27 / 3 === 9, '27 cm'); vrai(dure(s(), 1, ['d', 1]) === 28, 'une heure plus tard'); vrai(dure(s(), 1, ['v', -1]) >= 28 && dure(s(), 1, ['v', 1]) < 27, 'moins vite, puis plus vite'); const x = s(); dure(x, 3, ['h', 1]); dure(x, 1, ['d', 1]); vrai(x.vus.join() === 'h', 'une seule chose à la fois', x.vus);
}

/* Deux dés : les 36 lancers, un par un. */
{
  const n = Array(13).fill(0), P = []; for (let r = 1; r <= 6; r++) for (let b = 1; b <= 6; b++) { n[r + b]++; P.push([r, b]); }
  vrai(P.length === 36 && n[11] === 2 && n[12] === 1 && n[7] === 6 && n.slice(2).join() === '1,2,3,4,5,6,5,4,3,2,1', 'les 36 lancers'); vrai(P.filter(([r, b]) => r <= b).length === 21, '21 paires');
  const rien = (35 / 36) ** 20; vrai(rien > .5 && rien < .6, 'vingt lancers sans double 6, plus d’une fois sur deux', rien);
  const D = (p11, p12, rep, j, m, c) => verdict('leibniz', { p11, p12, rep }, j, m, c);
  D(2 / 36, 1 / 36, 'Non', true); D(1 / 18, .028, 'Non', true); D(.056, .0278, 'Non', true); D(2 / 36, 1 / 36, 'Oui', false, 'ne va pas'); D(1 / 36, 1 / 36, 'Oui', false, 'Leibniz', 0); D(1 / 36, 1 / 36, 'Non', false, 'ne va pas', 0); D(1 / 11, 1 / 11, 'Oui', false, 'onze sommes', 1); D(1 / 21, 1 / 21, 'Oui', false, '21 paires'); D(2 / 12, 1 / 12, 'Non', false, '12$ faces'); D(2, 1, 'Non', false, 'ne dépasse jamais'); D(2 / 36, 2 / 36, 'Oui', false, 'pas celle de 12'); D(3 / 36, 1 / 36, 'Non', false, 'pas celle de 11'); D(.06, .03, 'Non', false, 'arrondi près'); D(.056, .03, 'Non', false, 'arrondi près'); D(.05, .03, 'Non', false, 'pas les bonnes'); D(.06, .03, 'Oui', false, 'ne va pas');
  const A = ATELIERS.leibniz, a = A.etat0(), C = (...l) => l.forEach(v => A.faire('case', { v }, a)); C('56'); A.faire('valider', {}, a); vrai(/manque une/.test(a.msg), 'une seule case'); C('65', '66'); A.faire('valider', {}, a); vrai(/donnent 12, et non 11/.test(a.msg), 'case en trop'); C('66'); A.faire('valider', {}, a); C('66'); A.faire('valider', {}, a); vrai(A.fini(a) && a.su.sort().join() === '56,65,66', 'tableau');
  /* Des lancers réguliers à la place du hasard : chaque face autant de fois. */
  let k = 0; const hasard = vm.runInContext('Math', ctx), avant = hasard.random; hasard.random = () => { const t = Math.floor(k / 2) % 36, x = k++ % 2 ? t % 6 : Math.floor(t / 6); return (x + .5) / 6; };
  const s = A.si0(); A.siFaire('lancer', { v: 3600 }, s); hasard.random = avant; vrai(s.c.join() === n.slice(2).map(x => x * 100).join(), 'variation : répartition', s.c); vrai(s.g.join() === '1,0,0', '11 gagne'); vrai([0, 1, 2, 3].filter(k => k & 1 || k & 2).length === 3, 'croix ou pile : trois lancers sur quatre, et non deux cas sur trois');
}

/* L'horizon, par les coordonnées : C à l'origine, l'œil sur l'axe vertical, M sur le cercle. */
{
  const vue = h => { const o = RT + h / 1000, t = Math.acos(RT / o), M = [RT * Math.sin(t), RT * Math.cos(t)], v = [M[0], M[1] - o]; vrai(Math.abs(v[0] * M[0] + v[1] * M[1]) < 1e-4, 'angle droit en M', h); return Math.hypot(...v); };
  const d = vue(50); vrai(Math.abs(d - 25.2389) < 1e-3 && Math.abs(d - OM) < 1e-3, 'distance', d); for (const h of [5, 50, 200, 450, 500]) vrai(Math.abs(ATELIERS.phare.distance(h) - vue(h)) < 1e-3, 'variation', h);
  vrai(Math.abs(vue(200) / d - 2) < 1e-3 && Math.abs(vue(450) / d - 3) < 1e-3, 'quatre fois plus haut, deux fois plus loin'); vrai(Math.abs(2.1 * Math.sqrt(50) * 1.852 - 27.5) < .05, 'formule des marins'); vrai(Math.abs(640 * 50 / 6370000 - .005) < 1e-4, 'cinq millièmes de millimètre'); vrai(Math.abs(d * 1000 / 50 - 500) < 10, 'cinq cents fois la hauteur');
  /* Al-Biruni (Mercier, 1992) : une montagne de 652 coudées 3' 18'', soit 321,5 m, un angle de 34' et un rayon de 12 851 370 coudées. */
  const rayon = m => { const a = m / 60 * Math.PI / 180; return .3215 * Math.cos(a) / (1 - Math.cos(a)); }, perte = rayon(34) - rayon(35);
  vrai(perte > 360 && perte < 400 && 34 / 60 > .5 && 34 / 60 < .6, 'Al-Biruni : un soixantième de degré en plus', perte); vrai(Math.abs(12851370 * .3215 / 652.055 / RT - 1) < .01, 'Al-Biruni : un rayon très proche du nôtre');
  const D = (v, u, j, m, c) => verdict('phare', { d: v, d_u: u }, j, m, c);
  for (const v of [25, 25.2, 25.24, 25.239]) D(v, 'km', true); D(25239, 'm', true); D(Math.sqrt(6420 ** 2 - RT ** 2), 'km', false, '50 km', 0); D(Math.sqrt(OC ** 2 + RT ** 2), 'km', false, 'additionné', 1); D(637.0025, 'km', false, 'racine'); D(Math.sqrt(6370.5 ** 2 - RT ** 2), 'km', false, 'conversion'); D(25.2, 'm', false, "pas l'unité"); D(23, 'km', false, 'chiffres en chemin'); for (const v of [0, 50, 100, 6370]) D(v, 'km', false);
  /* Le dessin : le triangle tracé est rectangle en M, et le bateau y est visible jusqu'à M, pas au-delà. */
  const A = ATELIERS.phare, a = A.etat0(); a.i = A.CIBLE + 1; A.faire('valider', {}, a); vrai(!a.ok, 'trop loin'); a.i = A.CIBLE - 1; A.faire('valider', {}, a); vrai(!a.ok, 'trop près'); a.i = A.CIBLE; A.faire('valider', {}, a); A.faire('droit', { v: 'O' }, a); vrai(!A.fini(a), 'angle en O'); A.faire('droit', { v: 'M' }, a); vrai(A.fini(a), 'angle en M');
  A.dessin(null, a); const [O, M, C] = /class="ra-tri" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)Z"/.exec(toile.innerHTML).slice(1).map(Number).reduce((l, x, i) => (i % 2 ? l.at(-1).push(x) : l.push([x]), l), []);
  const u = [O[0] - M[0], O[1] - M[1]], v = [C[0] - M[0], C[1] - M[1]]; vrai(Math.abs((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) < .003, 'triangle dessiné rectangle en M');
}
const PLANCHER = 90; vrai(nbCalculs >= PLANCHER, `moins de ${PLANCHER} relations contrôlées`, nbCalculs);
if (process.argv.includes('-v')) console.log('Laissées de côté :', [...sautees].filter(t => !PAS_UN_CALCUL[0].test(t)).join(' ; '));
console.log(`${RAISONNEMENTS.length} situations, ${nbTextes} textes, ${nbCalculs} relations recalculées, ${Object.values(FAUSSES).flat().length} erreurs de copies retrouvées, ${nbVerdicts} réponses jugées : ${err} erreur(s).`);
process.exit(err ? 1 : 0);
