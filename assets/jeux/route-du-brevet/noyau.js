/* =====================================================================
   NOYAU MATHÉMATIQUE · rationnels exacts, lecture des réponses, correction
   ---------------------------------------------------------------------
   Toutes les vérifications sont exactes (BigInt) : 7,5 = 15/2 = 7.5.
   Expressions en x : l'égalité est testée en 7 points rationnels
   (deux polynômes de degré ≤ 6 égaux en 7 points sont identiques),
   puis la forme demandée (réduite, développée, factorisée) est contrôlée
   sur l'arbre de la saisie.
   ===================================================================== */
const L = String.raw;

const bi = x => (typeof x === 'bigint' ? x : BigInt(x));
const pgcdB = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };
const pgcdN = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
const ppcmN = (a, b) => Math.abs((a / pgcdN(a, b)) * b);

class Q {
  constructor(n, d = 1n) {
    n = bi(n); d = bi(d);
    if (d === 0n) throw new Error('dénominateur nul');
    if (d < 0n) { n = -n; d = -d; }
    const g = pgcdB(n, d) || 1n;
    this.n = n / g; this.d = d / g;
  }
  static de(x) {
    if (x instanceof Q) return x;
    if (typeof x === 'bigint') return new Q(x);
    if (typeof x === 'number') return Number.isInteger(x) ? new Q(BigInt(x)) : Q.lire(String(x));
    return Q.lire(x);
  }
  static lire(s) {
    const m = String(s).trim().replace(/[−–]/g, '-').replace(',', '.').match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
    if (!m) return null;
    const dec = m[3] || '';
    return new Q(BigInt((m[1] === '-' ? '-' : '') + m[2] + dec), 10n ** BigInt(dec.length));
  }
  plus(b) { b = Q.de(b); return new Q(this.n * b.d + b.n * this.d, this.d * b.d); }
  moins(b) { b = Q.de(b); return new Q(this.n * b.d - b.n * this.d, this.d * b.d); }
  fois(b) { b = Q.de(b); return new Q(this.n * b.n, this.d * b.d); }
  div(b) { b = Q.de(b); if (b.n === 0n) throw new Error('division par zéro'); return new Q(this.n * b.d, this.d * b.n); }
  puiss(k) {
    k = Number(k);
    if (!Number.isInteger(k)) throw new Error('exposant');
    const unitaire = (this.n === 1n || this.n === -1n) && this.d === 1n;
    if (unitaire) return new Q(this.n === -1n && k % 2 !== 0 ? -1n : 1n);
    if (this.n === 0n && k > 0) return new Q(0n);
    if (Math.abs(k) > 60) throw new Error('exposant');
    if (k < 0) { if (this.n === 0n) throw new Error('division par zéro'); return new Q(this.d ** BigInt(-k), this.n ** BigInt(-k)); }
    return new Q(this.n ** BigInt(k), this.d ** BigInt(k));
  }
  neg() { return new Q(-this.n, this.d); }
  abs() { return this.n < 0n ? this.neg() : this; }
  egal(b) { b = Q.de(b); return this.n === b.n && this.d === b.d; }
  cmp(b) { b = Q.de(b); const x = this.n * b.d - b.n * this.d; return x < 0n ? -1 : x > 0n ? 1 : 0; }
  get entier() { return this.d === 1n; }
  get negatif() { return this.n < 0n; }
  get nul() { return this.n === 0n; }
  get v() { return Number(this.n) / Number(this.d); }
}

/* ---------- Écritures d'un rationnel ---------- */
const grouper = (s, sep) => s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
function decimales(q) {
  q = Q.de(q).abs(); let d = q.d, a = 0, b = 0;
  while (d % 2n === 0n) { d /= 2n; a++; }
  while (d % 5n === 0n) { d /= 5n; b++; }
  if (d !== 1n) return null;
  const k = Math.max(a, b), num = (q.n * 10n ** BigInt(k)) / q.d, s = num.toString().padStart(k + 1, '0');
  return { ent: s.slice(0, s.length - k), dec: s.slice(s.length - k) };
}
/** LaTeX d'un rationnel. mode : 'auto' (décimal court sinon fraction), 'dec', 'frac'. */
function texQ(q, mode = 'auto') {
  q = Q.de(q); const sg = q.negatif ? '-' : '', a = q.abs();
  if (a.entier) { const s = a.n.toString(); return sg + (s.length > 4 ? grouper(s, '\\,') : s); }
  if (mode !== 'frac') {
    const dd = decimales(a);
    if (dd && (mode === 'dec' || dd.dec.length <= 4)) {
      const ent = dd.ent.length > 4 ? grouper(dd.ent, '\\,') : dd.ent, dec = dd.dec.length > 3 ? dd.dec.replace(/(\d{3})(?=\d)/g, '$1\\,') : dd.dec;
      return `${sg}${ent}{,}${dec}`;
    }
  }
  return `${sg}\\dfrac{${a.n}}{${a.d}}`;
}
/** Écriture ASCII acceptée par le parseur (réponse canonique). */
function txtQ(q, mode = 'frac') {
  q = Q.de(q);
  if (q.entier) return q.n.toString();
  if (mode === 'dec') { const dd = decimales(q); if (dd) return (q.negatif ? '-' : '') + dd.ent + ',' + dd.dec; }
  return `${q.n}/${q.d}`;
}

/* ---------- Lecture des saisies ---------- */
const NORMALISE = s => String(s)
  .replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/[×·∙*]/g, '*').replace(/[÷:]/g, '/')
  .replace(/,/g, '.').replace(/²/g, '^2').replace(/³/g, '^3').replace(/X/g, 'x');
function lexer(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
      let brut = s.slice(i, j); if (brut.endsWith('.')) brut = brut.slice(0, -1);
      if (!brut || (brut.match(/\./g) || []).length > 1) throw new Error('nombre');
      if (brut.startsWith('.')) brut = '0' + brut;
      t.push({ k: 'n', v: Q.lire(brut), brut }); i = j; continue;
    }
    if (c === 'x') { t.push({ k: 'x' }); i++; continue; }
    if ('+-*/^()√='.includes(c)) { t.push({ k: c }); i++; continue; }
    throw new Error('caractère');
  }
  return t;
}
function analyser(texte) {
  const toks = lexer(NORMALISE(texte)); let p = 0;
  const voir = () => toks[p];
  const prendre = k => { const t = toks[p]; if (!t || (k && t.k !== k)) throw new Error('syntaxe'); p++; return t; };
  function expr() { let a = terme(); while (voir() && (voir().k === '+' || voir().k === '-')) { const op = prendre().k; a = { k: op, a, b: terme() }; } return a; }
  function terme() {
    let a = unaire();
    for (;;) {
      const t = voir(); if (!t) break;
      if (t.k === '*' || t.k === '/') { prendre(); a = { k: t.k, a, b: unaire() }; }
      else if (t.k === 'x' || t.k === '(' || t.k === '√') a = { k: '*', a, b: puissance(), imp: true };
      else break;
    }
    return a;
  }
  function unaire() { const t = voir(); if (t && (t.k === '-' || t.k === '+')) { prendre(); const a = unaire(); return t.k === '-' ? { k: 'neg', a } : a; } return puissance(); }
  function puissance() { const b = atome(); if (voir() && voir().k === '^') { prendre(); return { k: '^', a: b, b: unaire() }; } return b; }
  function atome() {
    const t = prendre();
    if (t.k === 'n') return { k: 'n', v: t.v, brut: t.brut };
    if (t.k === 'x') return { k: 'x' };
    if (t.k === '(') { const a = expr(); prendre(')'); return { k: '()', a }; }
    if (t.k === '√') return { k: 'rac', a: atome() };
    throw new Error('syntaxe');
  }
  if (!toks.length) throw new Error('vide');
  const arbre = expr();
  if (p < toks.length) throw new Error('syntaxe');
  return arbre;
}
function isqrtB(n) { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
function racineExacte(q) { if (q.n < 0n) return null; const a = isqrtB(q.n), b = isqrtB(q.d); return a * a === q.n && b * b === q.d ? new Q(a, b) : null; }
function evaluer(a, x) {
  switch (a.k) {
    case 'n': return a.v;
    case 'x': if (!x) throw new Error('variable'); return x;
    case 'neg': return evaluer(a.a, x).neg();
    case '()': return evaluer(a.a, x);
    case '+': return evaluer(a.a, x).plus(evaluer(a.b, x));
    case '-': return evaluer(a.a, x).moins(evaluer(a.b, x));
    case '*': return evaluer(a.a, x).fois(evaluer(a.b, x));
    case '/': return evaluer(a.a, x).div(evaluer(a.b, x));
    case '^': { const e = evaluer(a.b, x); if (!e.entier) throw new Error('exposant'); return evaluer(a.a, x).puiss(e.n); }
    case 'rac': { const r = racineExacte(evaluer(a.a, x)); if (!r) throw new Error('racine'); return r; }
    default: throw new Error('nœud');
  }
}
const sansPar = a => (a.k === '()' ? a.a : a);
function versTex(a) {
  switch (a.k) {
    case 'n': return a.brut.replace('.', '{,}');
    case 'x': return 'x';
    case 'neg': return '-' + versTex(a.a);
    case '()': return `\\left(${versTex(a.a)}\\right)`;
    case '+': return `${versTex(a.a)} + ${versTex(a.b)}`;
    case '-': return `${versTex(a.a)} - ${versTex(a.b)}`;
    case '*': return a.imp ? `${versTex(a.a)}${versTex(a.b)}` : `${versTex(a.a)} \\times ${versTex(a.b)}`;
    case '/': return `\\dfrac{${versTex(sansPar(a.a))}}{${versTex(sansPar(a.b))}}`;
    case '^': return `{${versTex(a.a)}}^{${versTex(sansPar(a.b))}}`;
    case 'rac': return `\\sqrt{${versTex(sansPar(a.a))}}`;
    default: return '';
  }
}
/** Aperçu LaTeX d'une saisie (null si illisible). */
function apercuTex(texte) { try { return versTex(analyser(texte)); } catch (e) { return null; } }

/* ---------- Contrôles de forme ---------- */
function termes(a, signe = 1, out = []) {
  if (a.k === '+') { termes(a.a, signe, out); termes(a.b, signe, out); }
  else if (a.k === '-') { termes(a.a, signe, out); termes(a.b, -signe, out); }
  else out.push({ signe, a });
  return out;
}
function facteurs(a, out = []) { if (a.k === '*') { facteurs(a.a, out); facteurs(a.b, out); } else out.push(a); return out; }
function degreMonome(u) {
  if (u.k === 'neg') u = u.a;
  if (u.k === '/' && u.b.k === 'n') return degreMonome(u.a);
  let nbNum = 0, nbVar = 0, deg = 0;
  for (let f of facteurs(u)) {
    if (f.k === 'neg') f = f.a;
    if (f.k === 'n') { if (f.v.nul) return -1; nbNum++; }
    else if (f.k === '/' && f.a.k === 'n' && f.b.k === 'n') nbNum++;
    else if (f.k === 'x') { nbVar++; deg = 1; }
    else if (f.k === '^' && f.a.k === 'x' && f.b.k === 'n' && f.b.v.entier && f.b.v.n >= 2n) { nbVar++; deg = Number(f.b.v.n); }
    else return -1;
  }
  return nbNum > 1 || nbVar > 1 ? -1 : deg;
}
function estReduite(a) { const vus = new Set(); for (const { a: t } of termes(a)) { const d = degreMonome(t); if (d < 0 || vus.has(d)) return false; vus.add(d); } return true; }
/* Coefficients d'un polynôme de degré 2 au plus, du terme constant au terme en x² ; null si l'expression n'en est pas un (6/x, x^3). */
function coefficients(a) {
  const somme = (u, v, s) => u && v && [0, 1, 2].map(i => u[i].plus(v[i].fois(s)));
  const produit = (u, v) => { if (!u || !v) return null; const r = [0, 0, 0, 0, 0].map(() => new Q(0)); u.forEach((x, i) => v.forEach((y, j) => { r[i + j] = r[i + j].plus(x.fois(y)); })); return r[3].nul && r[4].nul ? r.slice(0, 3) : null; };
  const seul = k => [k, new Q(0), new Q(0)];
  switch (a.k) {
    case 'n': return seul(a.v);
    case 'x': return [new Q(0), new Q(1), new Q(0)];
    case '()': return coefficients(a.a);
    case 'neg': return produit(seul(new Q(-1)), coefficients(a.a));
    case '+': return somme(coefficients(a.a), coefficients(a.b), 1);
    case '-': return somme(coefficients(a.a), coefficients(a.b), -1);
    case '*': return produit(coefficients(a.a), coefficients(a.b));
    case '/': { const d = coefficients(a.b); return d && d[1].nul && d[2].nul && !d[0].nul ? produit(coefficients(a.a), seul(new Q(1).div(d[0]))) : null; }
    case '^': { const e = a.b.k === 'n' && a.b.v.entier ? Number(a.b.v.n) : 0, u = coefficients(a.a); return e === 1 ? u : e === 2 ? produit(u, u) : null; }
    default: return null;
  }
}
/* Facteurs d'un produit, signes, parenthèses et carrés ouverts : 2((x + 1)(x - 1)) a trois facteurs. */
function facteursOuverts(a) {
  if (a.k === '*') return [...facteursOuverts(a.a), ...facteursOuverts(a.b)];
  if (a.k === 'neg') return [{ k: 'n', v: new Q(-1) }, ...facteursOuverts(a.a)];
  if (a.k === '/' && a.b.k === 'n' && !a.b.v.nul) return [...facteursOuverts(a.a), { k: 'n', v: new Q(1).div(a.b.v) }];
  if (a.k === '()' && a.a.k !== '+' && a.a.k !== '-') return facteursOuverts(a.a);
  if (a.k === '^' && a.b.k === 'n' && a.b.v.egal(2)) return [...facteursOuverts(a.a), ...facteursOuverts(a.a)];
  return [a];
}
/* Forme d'une expression qu'on devait factoriser : 'totale' ; 'partielle', un vrai produit dont un facteur se factorise encore, comme
   x(4x - 4) ou 2(2x + 6) ; 'non' : une somme, ou un produit qui ne fait rien gagner, comme 1(4x + 12) ou (x + 0)(4x - 4). */
function factorisation(a) {
  let constante = new Q(1), encore = false, sommes = 0; const variables = [];
  for (const f of facteursOuverts(a)) {
    const c = coefficients(f); if (!c) return 'non';
    if (f.k === '+' || f.k === '-') return 'non';
    if (f.k === '()') { sommes++; if (!estReduite(f.a)) return 'non'; }
    if (c[1].nul && c[2].nul) constante = constante.fois(c[0]); else variables.push(c);
  }
  if (!sommes || !variables.length || (variables.length === 1 && constante.abs().egal(1))) return 'non';
  for (const [c, b, a] of variables) {
    const delta = b.fois(b).moins(a.fois(c).fois(4));
    if (!a.nul && racineExacte(delta)) encore = true; // un facteur du second degré qui est lui-même un produit
    if ([a, b, c].every(k => k.entier) && [a, b, c].reduce((g, k) => pgcdB(g, k.n), 0n) > 1n) encore = true;
  }
  return encore ? 'partielle' : 'totale';
}
function estPremier(n) { n = bi(n); if (n < 2n) return false; for (let k = 2n; k * k <= n; k++) if (n % k === 0n) return false; return true; }
function valeurSeule(a) {
  const b = a.k === 'neg' ? a.a : a;
  if (b.k === 'n') return { forme: b.brut.includes('.') ? 'decimal' : 'entier' };
  if (b.k === '/') {
    const h = b.a.k === 'neg' ? b.a.a : b.a;
    if (h.k === 'n' && b.b.k === 'n' && !h.brut.includes('.') && !b.b.brut.includes('.')) return { forme: 'fraction', num: h.v.n, den: b.b.v.n };
  }
  return null;
}

/* ---------- Correction ---------- */
/** spec : { rep: Q, forme: 'libre' | 'entier' | 'decimal' | 'irreductible' } */
function corrigerNombre(texte, spec) {
  let s = String(texte == null ? '' : texte).trim();
  if (!s) return { ok: false, motif: 'vide' };
  s = s.replace(/^[a-zA-Z]\s*=\s*/, '');
  let a; try { a = analyser(s); } catch (e) { return { ok: false, motif: 'syntaxe' }; }
  const f = valeurSeule(a);
  let v; try { v = evaluer(a); } catch (e) { return { ok: false, motif: 'syntaxe' }; }
  if (!v.egal(spec.rep)) return { ok: false, motif: 'valeur' };
  if (!f) return { ok: false, motif: 'calcul' };
  const forme = spec.forme || 'libre';
  if (forme === 'entier' && f.forme !== 'entier') return { ok: false, motif: 'forme', detail: 'entier' };
  if (forme === 'decimal' && f.forme === 'fraction' && !v.entier) return { ok: false, motif: 'forme', detail: 'decimal' };
  if (forme === 'irreductible') {
    if (f.forme === 'decimal' && !v.entier) return { ok: false, motif: 'forme', detail: 'irreductible' };
    if (f.forme === 'fraction' && (pgcdB(f.num, f.den) !== 1n || f.den === 1n)) return { ok: false, motif: 'forme', detail: 'irreductible' };
  }
  return { ok: true };
}
const POINTS_TEST = [new Q(2), new Q(-3), new Q(5, 2), new Q(7), new Q(-11, 3), new Q(1, 7), new Q(13, 5)];
/** spec : { rep: 'x^2-9', forme: 'libre' | 'reduite' | 'developpee' | 'factorisee' } ; remarque : réponse juste, qu'on peut encore améliorer */
function corrigerExpr(texte, spec) {
  if (!String(texte == null ? '' : texte).trim()) return { ok: false, motif: 'vide' };
  let a; try { a = analyser(texte); } catch (e) { return { ok: false, motif: 'syntaxe' }; }
  const b = analyser(spec.rep);
  try { for (const x of POINTS_TEST) if (!evaluer(a, x).egal(evaluer(b, x))) return { ok: false, motif: 'valeur' }; }
  catch (e) { return { ok: false, motif: 'valeur' }; }
  const f = spec.forme || 'libre';
  if ((f === 'reduite' || f === 'developpee') && !estReduite(a)) return { ok: false, motif: 'forme', detail: f };
  const produit = f === 'factorisee' && factorisation(a);
  if (produit === 'non') return { ok: false, motif: 'forme', detail: f };
  return produit === 'partielle' ? { ok: true, remarque: REMARQUES.factorisable } : { ok: true };
}
/** Décomposition en produit de facteurs premiers de N. */
function corrigerDecomp(texte, N) {
  if (!String(texte == null ? '' : texte).trim()) return { ok: false, motif: 'vide' };
  let a; try { a = analyser(texte); } catch (e) { return { ok: false, motif: 'syntaxe' }; }
  let v; try { v = evaluer(a); } catch (e) { return { ok: false, motif: 'syntaxe' }; }
  if (!v.egal(N)) return { ok: false, motif: 'valeur' };
  for (const f of facteurs(a)) {
    let base;
    if (f.k === 'n') base = f.v;
    else if (f.k === '^' && f.a.k === 'n' && f.b.k === 'n' && f.b.v.entier && f.b.v.n >= 1n) base = f.a.v;
    else return { ok: false, motif: 'forme', detail: 'produit' };
    if (!base.entier || !estPremier(base.n)) return { ok: false, motif: 'forme', detail: 'premiers' };
  }
  return { ok: true };
}
const REMARQUES = { factorisable: "C'est bien factorisé, et tu peux encore factoriser : compare avec l'explication." };
const MOTIFS = {
  vide: 'Aucune réponse saisie.',
  syntaxe: 'Ta saisie ne se lit pas comme une écriture mathématique.',
  calcul: 'La valeur est juste, mais il reste une opération à effectuer : donne un seul nombre.',
  irreductible: "La valeur est juste, mais la fraction n'est pas irréductible.",
  entier: 'La valeur est juste, mais on attend un nombre entier écrit simplement.',
  decimal: 'La valeur est juste, mais on attend une écriture décimale.',
  reduite: "Ton expression est égale à la bonne réponse, mais elle n'est pas réduite.",
  developpee: "Ton expression est égale à la bonne réponse, mais elle n'est pas développée et réduite.",
  factorisee: "Ton expression est égale à la bonne réponse, mais elle n'est pas factorisée : on attend un produit qui met en évidence un facteur commun ou une identité remarquable.",
  premiers: "Le produit est juste, mais tous les facteurs ne sont pas des nombres premiers.",
  produit: 'On attend un produit de facteurs premiers, comme 2^3 × 5.',
  scientifique: "La valeur est juste, mais en écriture scientifique le premier nombre doit être compris entre 1 et 10 (10 exclu).",
  ordre: "L'ordre n'est pas le bon."
};

/* Deux réponses sont-elles la même ? Nombre, liste de nombres (cases, rangement) ou expression en x écrite en ASCII. */
const enListe = v => (Array.isArray(v) ? v : [v]);
function memeReponse(v, w) {
  if (typeof v === 'string' && typeof w === 'string') { const a = analyser(v), b = analyser(w); return POINTS_TEST.every(x => evaluer(a, x).egal(evaluer(b, x))); }
  const s = enListe(v), t = enListe(w); return s.length === t.length && s.every((x, i) => Q.de(x).egal(t[i]));
}
/* Réponse fausse que la question n'avait pas prévue : un fait vérifiable, qui montre pourquoi elle ne convient pas. */
const court = v => v.n < 100000n && v.n > -100000n && v.d < 1000n;
function constat(q, lu) {
  if (q.type === 'ordre') { // le premier nombre placé avant un plus petit que lui
    const i = lu.findIndex((x, k) => k && lu[k - 1].val.cmp(x.val) > 0);
    return i > 0 ? L`Regarde $${lu[i - 1].tex}$ et $${lu[i].tex}$, placés l'un après l'autre. Or $${lu[i - 1].tex} > ${lu[i].tex}$.` : '';
  }
  if (q.type === 'decomp') return court(lu) ? L`Ce calcul donne $${texQ(lu)}$, et non $${texQ(q.rep)}$. Multiplie tes facteurs pour vérifier.` : '';
  if (q.type === 'expr') {
    const bon = analyser(q.rep);
    for (const x of [...(q.tester || []), 1, 2, 0, -1, 10].map(n => new Q(n))) { let v; try { v = evaluer(lu, x); } catch (e) { continue; } const w = evaluer(bon, x); if (!v.egal(w) && court(v)) return L`Teste avec un nombre : pour $x = ${texQ(x)}$, ton expression vaut $${texQ(v)}$ alors qu'on doit trouver $${texQ(w)}$.`; }
    return '';
  }
  return q.essai && court(lu) ? q.essai(lu) : '';
}
/* L'explication contient-elle la réponse, sans que l'énoncé la contienne déjà ? On ne la montre alors pas avant le second essai. */
function revele(q, texte) {
  const net = s => String(s).replace(/\\[,;]|\{,\}/g, m => (m === '{,}' ? ',' : '')).replace(/\s+/g, '');
  const ecritures = q.type === 'num' ? ['auto', 'dec', 'frac'].map(m => texQ(q.rep, m)) : q.repTex ? [q.repTex] : [];
  const contient = (t, e) => { for (let i = t.indexOf(e); i >= 0; i = t.indexOf(e, i + 1)) if (!/[\d,]/.test(t[i - 1] || '') && !/^,?\d/.test(t.slice(i + e.length))) return true; return false; };
  return ecritures.map(net).some(e => contient(net(texte), e) && !contient(net(q.q), e));
}
/* Explication propre à une réponse fausse : le texte prévu par la question (pieges), sinon un constat, sinon ''.
   QCM : pieges[i] répond à la proposition o[i]. Autres types : pieges = [[réponse, texte], …], où réponse est un nombre, la liste des
   nombres (cases, ou rangement proposé) ou une expression en x. essai (facultatif) : fonction de la valeur saisie, qui en montre l'échec. */
function diagnostic(q, rep) {
  if (rep == null || q.type === 'vf') return '';
  if (q.type === 'qcm') return (q.pieges && q.pieges[q.ordre ? q.ordre[rep] : rep]) || '';
  try {
    const lu = q.type === 'expr' ? analyser(String(rep)) : q.type === 'ordre' ? rep.map(i => q.items[i].val) : enListe(rep).map(t => evaluer(analyser(String(t))));
    const p = (q.pieges || []).find(([v]) => memeReponse(v, q.type === 'expr' ? String(rep) : lu));
    return p ? p[1] : q.type === 'ordre' ? constat(q, rep.map(i => q.items[i])) : q.type === 'expr' ? constat(q, lu) : q.type === 'num' || q.type === 'decomp' ? constat(q, lu[0]) : '';
  } catch (e) { return ''; }
}
