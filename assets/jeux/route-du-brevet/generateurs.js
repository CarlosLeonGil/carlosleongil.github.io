/* =====================================================================
   GÉNÉRATEURS DE QUESTIONS PARAMÉTRÉES
   ---------------------------------------------------------------------
   Chaque générateur renvoie une question neuve à chaque appel :
     type  : 'num' (nombre), 'expr' (expression en x), 'qcm', 'vf',
             'ordre' (classement), 'decomp' (facteurs premiers),
             'gabarit' (cases à remplir, ex. écriture scientifique)
     q     : énoncé (LaTeX entre $…$)      e : explication
     rep   : réponse attendue               forme : forme exigée
     controle : (facultatif) calcul ASCII recalculé par les tests
   Les nombres sont choisis pour que tout se fasse sans calculatrice.
   ===================================================================== */
const R = {
  alea: Math.random,
  ent(a, b) { return a + Math.floor(R.alea() * (b - a + 1)); },
  nz(a, b) { let x; do { x = R.ent(a, b); } while (x === 0); return x; },
  choix(t) { return t[Math.floor(R.alea() * t.length)]; },
  melange(t) { const u = t.slice(); for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(R.alea() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } return u; },
  vrai(p = 0.5) { return R.alea() < p; }
};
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
/* Numérateur au moins égal à 2, pour « les 3/4 de » (jamais « les 1/4 de »). */
const plusieurs = b => { let a; do { a = premierAvec(b); } while (a === 1); return a; };
const NOMS = [['A', 'B', 'C'], ['E', 'F', 'G'], ['R', 'S', 'T'], ['K', 'L', 'M']];
const TRIPLETS = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [5, 12, 13], [8, 15, 17], [12, 16, 20], [7, 24, 25], [10, 24, 26]];

const GEN = {
  /* =================== MONDE 1 : NOMBRES ET CALCULS =================== */
  'rel.somme'() {
    const a = R.nz(-15, 15), b = R.nz(-15, 15), c = R.nz(-12, 12), op = R.choix(['+', '-']), s1 = a + b, rep = op === '+' ? s1 + c : s1 - c;
    const e = op === '+'
      ? L`De gauche à droite : $${a} + ${Pa(b)} = ${s1}$, puis $${s1} + ${Pa(c)} = ${rep}$.`
      : L`D'abord $${a} + ${Pa(b)} = ${s1}$. Soustraire un nombre, c'est ajouter son opposé : $${s1} - ${Pa(c)} = ${s1} + ${Pa(-c)} = ${rep}$.`;
    return { type: 'num', q: L`Calcule $${a} + ${Pa(b)} ${op} ${Pa(c)}$.`, rep: new Q(rep), forme: 'entier', e, controle: `${a}+(${b})${op}(${c})` };
  },
  'rel.produit'() {
    let f, p;
    do { f = Array.from({ length: R.choix([3, 4]) }, () => R.choix([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6])); p = f.reduce((s, x) => s * x, 1); } while (!f.some(x => x < 0) || Math.abs(p) > 360 || f.filter(x => Math.abs(x) === 1).length > 1);
    const neg = f.filter(x => x < 0).length, abs = Math.abs(p);
    const e = L`Il y a ${neg} facteur${neg > 1 ? 's' : ''} négatif${neg > 1 ? 's' : ''} : c'est un nombre ${neg % 2 ? 'impair' : 'pair'}, donc le produit est ${neg % 2 ? 'négatif' : 'positif'}. Ensuite $${f.map(x => Math.abs(x)).join(' \\times ')} = ${abs}$, d'où $${p}$.`;
    return { type: 'num', q: L`Calcule $${f.map(Pa).join(' \\times ')}$.`, rep: new Q(p), forme: 'entier', e, controle: f.map(x => `(${x})`).join('*') };
  },
  'rel.priorites'() {
    const forme = R.ent(1, 4); let q, e, rep, controle;
    if (forme === 1) {
      const a = R.nz(-10, 10), b = R.nz(-7, 7), c = R.nz(-7, 7), p = b * c; rep = a - p;
      q = L`Calcule $${a} - ${Pa(b)} \times ${Pa(c)}$.`;
      e = L`La multiplication est prioritaire : $${Pa(b)} \times ${Pa(c)} = ${p}$, puis $${a} - ${Pa(p)} = ${rep}$.` + ((a - b) * c !== rep ? L` Calculer d'abord $${a} - ${Pa(b)}$ donnerait $${(a - b) * c}$ : c'est le piège.` : '');
      controle = `${a}-(${b})*(${c})`;
    } else if (forme === 2) {
      const a = R.nz(-9, 9), b = R.nz(-6, 6), c = R.nz(-8, 8), d = R.nz(-8, 8), par = c - d, p = b * par; rep = a + p;
      q = L`Calcule $${a} + ${Pa(b)} \times (${c} - ${Pa(d)})$.`;
      e = L`D'abord la parenthèse : $${c} - ${Pa(d)} = ${par}$. Puis la multiplication : $${Pa(b)} \times ${Pa(par)} = ${p}$. Enfin $${a} + ${Pa(p)} = ${rep}$.`;
      controle = `${a}+(${b})*((${c})-(${d}))`;
    } else if (forme === 3) {
      const a = R.nz(-9, 9), b = R.nz(-9, 9), c = R.nz(-5, 5), d = R.nz(-9, 9), par = a - b, p = par * c; rep = p - d;
      q = L`Calcule $(${a} - ${Pa(b)}) \times ${Pa(c)} - ${Pa(d)}$.`;
      e = L`La parenthèse d'abord : $${a} - ${Pa(b)} = ${par}$. Puis $${Pa(par)} \times ${Pa(c)} = ${p}$, et enfin $${p} - ${Pa(d)} = ${rep}$.`;
      controle = `((${a})-(${b}))*(${c})-(${d})`;
    } else {
      const c = R.choix([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), k = R.nz(-6, 6), b = c * k, a = R.nz(-10, 10); rep = a - k;
      q = L`Calcule $${a} - ${Pa(b)} \div ${Pa(c)}$.`;
      e = L`La division est prioritaire : $${Pa(b)} \div ${Pa(c)} = ${k}$, puis $${a} - ${Pa(k)} = ${rep}$.`;
      controle = `${a}-(${b})/(${c})`;
    }
    return { type: 'num', q, rep: new Q(rep), forme: 'entier', e, controle };
  },
  'rel.ordre'() {
    const t = R.ent(1, 4), vals = [new Q(-(10 * t + 5), 10), new Q(-(100 * t + 5), 100), new Q(-t), R.choix([new Q(3, 10), new Q(-7, 10), new Q(10 * t - 5, 10), new Q(-(100 * t - 45), 100)])];
    const tri = vals.slice().sort((x, y) => x.cmp(y));
    return {
      type: 'ordre', q: "Range ces nombres dans l'ordre croissant, du plus petit au plus grand.",
      items: R.melange(vals.map(v => ({ tex: tq(v, 'dec'), val: v }))),
      e: L`$${tri.map(v => tq(v, 'dec')).join(' < ')}$. Entre deux nombres négatifs, le plus petit est le plus éloigné de zéro : $-${t}{,}5 < -${t}{,}05$ car $${t}{,}5 > ${t}{,}05$.`
    };
  },
  'frac.somme'() {
    const dens = [2, 3, 4, 5, 6, 8, 9, 10, 12]; let b, d; do { b = R.choix(dens); d = R.choix(dens); } while (b === d);
    const a = premierAvec(b), c = premierAvec(d), op = R.choix(['+', '-']), rep = op === '+' ? new Q(a, b).plus(new Q(c, d)) : new Q(a, b).moins(new Q(c, d));
    const m = ppcmN(b, d), a2 = (a * m) / b, c2 = (c * m) / d, num = op === '+' ? a2 + c2 : a2 - c2;
    const etapes = m === b ? L`\dfrac{${a}}{${b}} ${op} \dfrac{${c2}}{${m}}` : m === d ? L`\dfrac{${a2}}{${m}} ${op} \dfrac{${c}}{${d}}` : L`\dfrac{${a2}}{${m}} ${op} \dfrac{${c2}}{${m}}`;
    return {
      type: 'num', rep, forme: 'irreductible', controle: `${a}/${b}${op}${c}/${d}`,
      q: L`Calcule $\dfrac{${a}}{${b}} ${op} \dfrac{${c}}{${d}}$. Donne le résultat sous forme de fraction irréductible.`,
      e: L`On met au même dénominateur, $${m}$. Ainsi $\dfrac{${a}}{${b}} ${op} \dfrac{${c}}{${d}} = ${etapes} = ${num < 0 ? '-' : ''}\dfrac{${Math.abs(num)}}{${m}}${pgcdN(Math.abs(num), m) > 1 ? L` = ${Fr(rep)}` : ''}$.`
    };
  },
  'frac.produit'() {
    let a, b, c, d; do { a = R.ent(1, 9); b = R.ent(2, 10); c = R.ent(1, 9); d = R.ent(2, 10); } while (a === b || c === d || (a * c) % (b * d) === 0);
    const neg = R.vrai(0.3), x = new Q(neg ? -a : a, b), rep = x.fois(new Q(c, d));
    return {
      type: 'num', rep, forme: 'irreductible', controle: `(${neg ? -a : a}/${b})*(${c}/${d})`,
      q: L`Calcule $${neg ? '-' : ''}\dfrac{${a}}{${b}} \times \dfrac{${c}}{${d}}$. Donne le résultat sous forme de fraction irréductible.`,
      e: L`On multiplie les numérateurs entre eux et les dénominateurs entre eux : $${neg ? '-' : ''}\dfrac{${a} \times ${c}}{${b} \times ${d}} = ${neg ? '-' : ''}\dfrac{${a * c}}{${b * d}}${pgcdN(a * c, b * d) > 1 ? L` = ${Fr(rep)}` : ''}$.` + (pgcdN(a * c, b * d) > 1 ? ' Simplifier avant de multiplier évite les grands nombres.' : '')
    };
  },
  'frac.quotient'() {
    let a, b, c, d; do { a = R.ent(1, 9); b = R.ent(2, 9); c = R.ent(1, 9); d = R.ent(2, 9); } while (a === b || c === d || (a * d) % (b * c) === 0);
    const rep = new Q(a, b).div(new Q(c, d));
    return {
      type: 'num', rep, forme: 'irreductible', controle: `(${a}/${b})/(${c}/${d})`,
      q: L`Calcule $\dfrac{${a}}{${b}} \div \dfrac{${c}}{${d}}$. Donne le résultat sous forme de fraction irréductible.`,
      e: L`Diviser par $\dfrac{${c}}{${d}}$ revient à multiplier par son inverse, $\dfrac{${d}}{${c}}$. Ainsi $\dfrac{${a}}{${b}} \div \dfrac{${c}}{${d}} = \dfrac{${a}}{${b}} \times \dfrac{${d}}{${c}} = \dfrac{${a * d}}{${b * c}}${pgcdN(a * d, b * c) > 1 ? L` = ${Fr(rep)}` : ''}$.`
    };
  },
  'frac.simplifier'() {
    let p, q, k; do { q = R.ent(3, 12); p = premierAvec(q); k = R.ent(2, 12); } while (q * k > 150);
    return {
      type: 'num', rep: new Q(p, q), forme: 'irreductible', controle: `${p * k}/${q * k}`,
      q: L`Écris $\dfrac{${p * k}}{${q * k}}$ sous forme de fraction irréductible.`,
      e: L`$${p * k} = ${p} \times ${k}$ et $${q * k} = ${q} \times ${k}$ : on divise le numérateur et le dénominateur par $${k}$, d'où $\dfrac{${p}}{${q}}$.`
    };
  },
  'frac.quantite'() {
    const ctx = R.ent(1, 3); let a, b, k, N, q, u;
    if (ctx === 1) { do { b = R.choix([3, 4, 5, 6]); k = R.ent(4, 12); } while (b * k < 20 || b * k > 36); a = plusieurs(b); N = b * k; u = 'élèves'; q = L`Dans une classe de ${N} élèves, les $\dfrac{${a}}{${b}}$ sont demi-pensionnaires. Combien d'élèves sont demi-pensionnaires ?`; }
    else if (ctx === 2) { b = R.choix([3, 4, 5, 8]); a = plusieurs(b); k = R.ent(3, 15); N = b * k; u = '€'; q = L`Calcule les $\dfrac{${a}}{${b}}$ de $${N}$ €.`; }
    else { b = R.choix([3, 4, 5, 6]); a = plusieurs(b); k = R.ent(2, 6); N = b * k; u = 'km'; q = L`Une randonneuse a parcouru les $\dfrac{${a}}{${b}}$ d'un sentier de $${N}$ km. Quelle distance a-t-elle parcourue ?`; }
    return { type: 'num', rep: new Q(a * k), forme: 'libre', unite: u, q, controle: `${a}/${b}*${N}`, e: L`Pour prendre les $\dfrac{${a}}{${b}}$ de $${N}$, on divise par $${b}$, puis on multiplie par $${a}$. Ici $${N} \div ${b} = ${k}$, puis $${k} \times ${a} = ${a * k}$.` };
  },
  'frac.priorite'() {
    const paires = [[2, 3], [3, 4], [1, 2], [2, 5], [3, 5], [4, 3], [5, 6], [1, 3], [3, 2]];
    let p, a, b, c, d, prod; do { p = R.ent(1, 5); [a, b] = R.choix(paires); [c, d] = R.choix(paires); prod = new Q(a * c, b * d); } while (prod.entier || (a === c && b === d));
    const op = R.choix(['+', '-']), rep = op === '+' ? new Q(p).plus(prod) : new Q(p).moins(prod), faux = (op === '+' ? new Q(p).plus(new Q(a, b)) : new Q(p).moins(new Q(a, b))).fois(new Q(c, d));
    return {
      type: 'num', rep, forme: 'irreductible', controle: `${p}${op}(${a}/${b})*(${c}/${d})`,
      q: L`Calcule $${p} ${op} \dfrac{${a}}{${b}} \times \dfrac{${c}}{${d}}$. Donne le résultat sous forme de fraction irréductible.`,
      e: L`La multiplication passe en premier : $\dfrac{${a}}{${b}} \times \dfrac{${c}}{${d}} = ${Fr(prod)}$, puis $${p} ${op} ${Fr(prod)} = ${Fr(rep)}$.` + (faux.egal(rep) ? '' : L` Commencer par $${p} ${op} \dfrac{${a}}{${b}}$ donnerait $${Fr(faux)}$ : c'est le piège.`)
    };
  },
  'frac.decimale'() {
    const d = R.choix([2, 4, 5, 8, 20, 25, 50]); let a; do { a = R.ent(1, 2 * d); } while (a % d === 0 || pgcdN(a, d) !== 1);
    const rep = new Q(a, d), k = decimales(rep).dec.length, f = 10 ** k / d;
    return { type: 'num', rep, forme: 'decimal', controle: `${a}/${d}`, q: L`Donne l'écriture décimale de $\dfrac{${a}}{${d}}$.`, e: L`$\dfrac{${a}}{${d}} = \dfrac{${a} \times ${f}}{${d} \times ${f}} = \dfrac{${a * f}}{${10 ** k}} = ${tq(rep, 'dec')}$.` };
  },
  'frac.ordre'() {
    const dens = [2, 3, 4, 5, 6, 8, 10, 12], vals = [];
    while (vals.length < 4) { const d = R.choix(dens), n = R.ent(1, 2 * d - 1), v = new Q(n, d); if (!vals.some(w => w.egal(v))) vals.push(v); }
    const tri = vals.slice().sort((x, y) => x.cmp(y)), approx = v => (Math.round(v.v * 1000) / 1000).toString().replace('.', '{,}');
    return {
      type: 'ordre', q: "Range ces fractions dans l'ordre croissant, de la plus petite à la plus grande.",
      items: R.melange(vals.map(v => ({ tex: Fr(v), val: v }))),
      e: L`En valeurs approchées : ${tri.map(v => L`$${Fr(v)} ${v.entier || decimales(v) ? '=' : '\\approx'} ${decimales(v) ? tq(v, 'dec') : approx(v)}$`).join(' ; ')}. D'où $${tri.map(Fr).join(' < ')}$.`
    };
  },
  'pui.dix'() {
    const forme = R.ent(1, 3); let q, e, rep;
    if (forme === 1) { const a = R.nz(-6, 9), b = R.nz(-8, 8); rep = a + b; q = L`Écris $10^{${a}} \times 10^{${b}}$ sous la forme d'une puissance de 10.`; e = L`On additionne les exposants : $10^{${a}} \times 10^{${b}} = 10^{${a} + ${Pa(b)}} = 10^{${rep}}$.`; }
    else if (forme === 2) { const a = R.nz(-6, 9), b = R.nz(-6, 8); rep = a - b; q = L`Écris $\dfrac{10^{${a}}}{10^{${b}}}$ sous la forme d'une puissance de 10.`; e = L`On soustrait les exposants : $\dfrac{10^{${a}}}{10^{${b}}} = 10^{${a} - ${Pa(b)}} = 10^{${rep}}$.`; }
    else { const a = R.nz(-4, 5), b = R.ent(2, 4); rep = a * b; q = L`Écris $\left(10^{${a}}\right)^{${b}}$ sous la forme d'une puissance de 10.`; e = L`On multiplie les exposants : $\left(10^{${a}}\right)^{${b}} = 10^{${a} \times ${b}} = 10^{${rep}}$.`; }
    return { type: 'gabarit', q, gabarit: '<span class="g-base">10</span><sup>[[0]]</sup>', champs: [{ rep: new Q(rep), forme: 'entier', court: true }], repTex: L`10^{${rep}}`, e };
  },
  'pui.sci'() {
    const m = Q.lire(R.choix(['1.2', '3.45', '7', '2.08', '9.1', '4.56', '6.3', '1.05', '8.2', '5.07'])), k = R.choix([-6, -5, -4, -3, -2, 3, 4, 5, 6, 7, 8]), N = m.fois(new Q(10).puiss(k));
    return {
      type: 'gabarit', sci: true, q: L`Donne l'écriture scientifique de $${tq(N, 'dec')}$.`,
      gabarit: '[[0]]<span class="g-op">×</span><span class="g-base">10</span><sup>[[1]]</sup>',
      champs: [{ rep: m, forme: 'libre' }, { rep: new Q(k), forme: 'entier', court: true }], valeur: N, repTex: L`${tq(m)} \times 10^{${k}}`,
      e: L`On place la virgule juste après le premier chiffre non nul : $${tq(m)}$. Elle a été déplacée de ${Math.abs(k)} rangs vers la ${k > 0 ? 'gauche' : 'droite'}, d'où $${tq(N, 'dec')} = ${tq(m)} \times 10^{${k}}$.`
    };
  },
  'pui.sci.produit'() {
    const a = R.choix([2, 3, 4, 5, 6, 8]), b = R.choix([2, 3, 4, 5, 7]), m = R.nz(-5, 7), n = R.nz(-6, 6), p = a * b, mant = p >= 10 ? new Q(p, 10) : new Q(p), ex = m + n + (p >= 10 ? 1 : 0);
    return {
      type: 'gabarit', sci: true, q: L`Calcule $(${a} \times 10^{${m}}) \times (${b} \times 10^{${n}})$. Donne le résultat en écriture scientifique.`,
      gabarit: '[[0]]<span class="g-op">×</span><span class="g-base">10</span><sup>[[1]]</sup>',
      champs: [{ rep: mant, forme: 'libre' }, { rep: new Q(ex), forme: 'entier', court: true }], valeur: mant.fois(new Q(10).puiss(ex)), repTex: L`${tq(mant)} \times 10^{${ex}}`,
      e: L`On regroupe les nombres et les puissances : $(${a} \times ${b}) \times 10^{${m} + ${Pa(n)}} = ${p} \times 10^{${m + n}}$` + (p >= 10 ? L`. Or $${p} = ${tq(mant)} \times 10$, donc on obtient $${tq(mant)} \times 10^{${ex}}$.` : '.')
    };
  },
  'pui.valeur'() {
    const forme = R.ent(1, 4); let q, e, rep, controle, forme2 = 'entier';
    if (forme === 1) { const a = R.choix([2, 3]), n = R.ent(2, 4); rep = new Q(-a).puiss(n); q = L`Combien vaut $(-${a})^{${n}}$ ?`; e = L`$(-${a})^{${n}} = ${Array(n).fill(`(-${a})`).join(' \\times ')} = ${tq(rep)}$. Il y a ${n} facteurs négatifs, un nombre ${n % 2 ? 'impair' : 'pair'}, donc le résultat est ${n % 2 ? 'négatif' : 'positif'}.`; controle = `(-${a})^${n}`; }
    else if (forme === 2) { const a = R.choix([2, 3, 4]), n = R.ent(2, 3); rep = new Q(a).puiss(n).neg(); q = L`Combien vaut $-${a}^{${n}}$ ?`; e = L`Sans parenthèses, l'exposant ne porte que sur $${a}$. Donc $-${a}^{${n}} = -(${Array(n).fill(a).join(' \\times ')}) = ${tq(rep)}$.`; controle = `-(${a}^${n})`; }
    else if (forme === 3) { const n = R.choix([2026, 2027, 100, 51, 64, 99]); rep = new Q(n % 2 ? -1 : 1); q = L`Combien vaut $(-1)^{${n}}$ ?`; e = L`Un produit de facteurs égaux à $-1$ vaut $1$ si leur nombre est pair, $-1$ s'il est impair. Ici $${n}$ est ${n % 2 ? 'impair' : 'pair'}, donc $(-1)^{${n}} = ${tq(rep)}$.`; controle = `(-1)^${n}`; }
    else { const a = R.choix([2, 4, 5, 10]), k = a === 10 ? R.ent(1, 3) : R.ent(1, 2); rep = new Q(1, a ** k); forme2 = 'libre'; q = L`Donne la valeur de $${a}^{-${k}}$ sous forme décimale ou fractionnaire.`; e = L`Un exposant négatif signifie « inverse » : $${a}^{-${k}} = \dfrac{1}{${a}^{${k}}} = ${Fr(rep)}${decimales(rep) ? L` = ${tq(rep, 'dec')}` : ''}$.`; controle = `${a}^(-${k})`; }
    return { type: 'num', q, rep, forme: forme2, e, controle };
  },
  'rac.carre'() {
    const forme = R.ent(1, 4); let q, e, rep, controle;
    if (forme === 1) { const n = R.ent(2, 15); rep = n; q = L`Calcule $\sqrt{${n * n}}$.`; e = L`$${n}^2 = ${n * n}$ et $${n} \geqslant 0$, donc $\sqrt{${n * n}} = ${n}$.`; controle = `√${n * n}`; }
    else if (forme === 2) { const a = R.ent(2, 6), b = R.ent(2, 6); rep = a * b; q = L`Calcule $\sqrt{${a * a} \times ${b * b}}$.`; e = L`$\sqrt{${a * a} \times ${b * b}} = \sqrt{${a * a}} \times \sqrt{${b * b}} = ${a} \times ${b} = ${a * b}$.`; controle = `√(${a * a * b * b})`; }
    else if (forme === 3) { let a; do { a = R.ent(2, 30); } while (Number.isInteger(Math.sqrt(a))); rep = a; q = L`Calcule $\left(\sqrt{${a}}\right)^2$.`; e = L`Par définition, $\sqrt{${a}}$ est le nombre positif dont le carré vaut $${a}$. Donc $\left(\sqrt{${a}}\right)^2 = ${a}$.`; controle = `${a}`; }
    else { const [a, b, c] = R.choix(TRIPLETS.slice(0, 5)); rep = c; q = L`Calcule $\sqrt{${a}^2 + ${b}^2}$.`; e = L`On calcule d'abord sous la racine : $${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$, et $\sqrt{${c * c}} = ${c}$. Surtout pas $${a} + ${b} = ${a + b}$ : la racine d'une somme n'est pas la somme des racines.`; controle = `√(${a}^2+${b}^2)`; }
    return { type: 'num', q, rep: new Q(rep), forme: 'entier', e, controle };
  },
  'rac.identite'() {
    const a = R.ent(2, 9), b = R.ent(1, 3), c = R.choix([2, 3, 5, 6, 7]), rep = a * a - b * b * c, v = b === 1 ? L`\sqrt{${c}}` : L`${b}\sqrt{${c}}`;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier',
      q: L`Calcule $(${a} + ${v})(${a} - ${v})$.`,
      e: L`C'est la forme $(u + v)(u - v) = u^2 - v^2$ avec $u = ${a}$ et $v = ${v}$. Or $(${v})^2 = ${b === 1 ? c : L`${b}^2 \times ${c}`} = ${b * b * c}$, donc le produit vaut $${a * a} - ${b * b * c} = ${rep}$.`
    };
  },
  'ari.premier'() {
    const P = [31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], C = [[49, '7 \\times 7'], [51, '3 \\times 17'], [57, '3 \\times 19'], [77, '7 \\times 11'], [87, '3 \\times 29'], [91, '7 \\times 13'], [93, '3 \\times 31'], [39, '3 \\times 13'], [69, '3 \\times 23'], [119, '7 \\times 17'], [133, '7 \\times 19']];
    const p = R.choix(P), cs = R.melange(C).slice(0, 3);
    return { type: 'qcm', q: 'Lequel de ces nombres est premier ?', o: [L`$${p}$`, ...cs.map(([n]) => L`$${n}$`)], e: L`$${p}$ n'a que deux diviseurs : $1$ et lui-même. Les autres se décomposent : ${cs.map(([n, d]) => L`$${n} = ${d}$`).join(', ')}.` };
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
    return { type: 'num', rep: new Q(divs.length), forme: 'entier', q: L`Combien le nombre $${N}$ a-t-il de diviseurs ?`, e: L`On les cherche par paires : ${paires.map(([a, b]) => L`$${a} \times ${b}$`).join(', ')}. Il y en a $${divs.length}$ en tout : ${divs.join(' ; ')}.` };
  },

  /* ============== MONDE 2 : CALCUL LITTÉRAL ET ÉQUATIONS ============== */
  'lit.reduire'() {
    if (R.vrai(0.65)) {
      let a, b, c, d; do { a = R.nz(-9, 9); b = R.nz(-12, 12); c = R.nz(-9, 9); d = R.nz(-12, 12); } while (a + c === 0);
      const res = [b + d, a + c];
      return { type: 'expr', forme: 'reduite', rep: polyTxt(res), repTex: polyTex(res), q: L`Réduis l'expression $${suiteTermes([[a, 'x'], [b, ''], [c, 'x'], [d, '']])}$.`, e: L`On regroupe les termes en $x$ d'un côté, les nombres de l'autre : $(${a} + ${Pa(c)})x + (${b} + ${Pa(d)}) = ${polyTex(res)}$.` };
    }
    let a, b, c, d; do { a = R.nz(-5, 5); b = R.nz(-7, 7); c = R.nz(-5, 5); d = R.nz(-9, 9); } while (a + c === 0);
    const res = [d, b, a + c];
    return { type: 'expr', forme: 'reduite', rep: polyTxt(res), repTex: polyTex(res), q: L`Réduis l'expression $${suiteTermes([[a, 'x^2'], [b, 'x'], [c, 'x^2'], [d, '']])}$.`, e: L`Les termes en $x^2$ se regroupent entre eux : $(${a} + ${Pa(c)})x^2 = ${mono(a + c, 'x^2')}$. Les autres termes ne changent pas : $${polyTex(res)}$.` };
  },
  'lit.developper'() {
    const k = R.choix([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), a = R.nz(-5, 5), b = R.nz(-9, 9), res = [k * b, k * a];
    return { type: 'expr', forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q: L`Développe et réduis $${k}(${lin(a, b)})$.`, e: L`On distribue $${k}$ à chaque terme de la parenthèse : $${Pa(k)} \times ${a < 0 ? `(${mono(a)})` : mono(a)} + ${Pa(k)} \times ${Pa(b)} = ${polyTex(res)}$.` };
  },
  'lit.double'() {
    const c = R.choix([1, 1, 2, 3]), a = R.nz(-7, 7), b = R.nz(-7, 7), res = [a * b, c * b + a, c];
    return { type: 'expr', forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q: L`Développe et réduis $(${lin(c, a)})(${lin(1, b)})$.`, e: L`Double distributivité : $${mono(c)} \times x + ${mono(c)} \times ${Pa(b)} + ${Pa(a)} \times x + ${Pa(a)} \times ${Pa(b)} = ${polyTex(res)}$.` };
  },
  'lit.identite'() {
    const forme = R.ent(1, 3); let q, e, res;
    if (forme === 1) { const a = R.ent(1, 9); res = [-a * a, 0, 1]; q = L`Développe $(x - ${a})(x + ${a})$.`; e = L`C'est l'identité $(u - v)(u + v) = u^2 - v^2$ avec $u = x$ et $v = ${a}$. Donc $(x - ${a})(x + ${a}) = x^2 - ${a}^2 = ${polyTex(res)}$.`; }
    else if (forme === 2) { const a = R.nz(-8, 8); res = [a * a, 2 * a, 1]; q = L`Développe $(${lin(1, a)})^2$.`; e = L`$(${lin(1, a)})^2 = (${lin(1, a)})(${lin(1, a)}) = x^2 + 2 \times ${Pa(a)} \times x + ${Pa(a)}^2 = ${polyTex(res)}$.`; }
    else { const c = R.choix([2, 3]), a = R.ent(1, 7); res = [-a * a, 0, c * c]; q = L`Développe $(${c}x + ${a})(${c}x - ${a})$.`; e = L`Identité $(u + v)(u - v) = u^2 - v^2$ avec $u = ${c}x$ et $v = ${a}$. Donc $(${c}x)^2 - ${a}^2 = ${polyTex(res)}$.`; }
    return { type: 'expr', forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q, e };
  },
  'lit.factoriser'() {
    const forme = R.ent(1, 3); let q, e, rep, repTex;
    if (forme === 1) { const a = R.ent(1, 9); rep = `(x-${a})*(x+${a})`; repTex = L`(x - ${a})(x + ${a})`; q = L`Factorise $x^2 - ${a * a}$.`; e = L`$x^2 - ${a * a} = x^2 - ${a}^2$, de la forme $u^2 - v^2 = (u - v)(u + v)$. Donc $x^2 - ${a * a} = ${repTex}$.`; }
    else if (forme === 2) { let k, m, n; do { k = R.ent(2, 7); m = R.ent(1, 6); n = R.nz(-9, 9); } while (pgcdN(m, n) !== 1 || m === 1); rep = `${k}*(${m}*x${n < 0 ? '' : '+'}${n})`; repTex = L`${k}(${lin(m, n)})`; q = L`Factorise $${lin(k * m, k * n)}$.`; e = L`$${k}$ est un facteur commun : $${lin(k * m, k * n)} = ${k} \times ${mono(m)} ${n < 0 ? '-' : '+'} ${k} \times ${Math.abs(n)} = ${repTex}$.`; }
    else { const a = R.nz(-6, 6), b = R.nz(-9, 9); rep = `x*(${a}*x${b < 0 ? '' : '+'}${b})`; repTex = L`x(${lin(a, b)})`; q = L`Factorise $${polyTex([0, b, a])}$.`; e = L`$x$ est un facteur commun aux deux termes : $${polyTex([0, b, a])} = ${repTex}$.`; }
    return { type: 'expr', forme: 'factorisee', rep, repTex, q, e };
  },
  'lit.valeur'() {
    const a = R.nz(-3, 3), b = R.nz(-5, 5), c = R.ent(-6, 6), x0 = R.vrai(0.7) ? R.nz(-4, -1) : R.ent(1, 4), rep = a * x0 * x0 + b * x0 + c;
    return { type: 'num', rep: new Q(rep), forme: 'entier', controle: `(${a})*(${x0})^2+(${b})*(${x0})+(${c})`, q: L`Calcule $${polyTex([c, b, a])}$ pour $x = ${x0}$.`, e: L`On remplace $x$ par $${Pa(x0)}$, ce qui donne $${a} \times ${Pa(x0)}^2 + ${Pa(b)} \times ${Pa(x0)}${c ? L` + ${Pa(c)}` : ''} = ${a * x0 * x0} + ${Pa(b * x0)}${c ? L` + ${Pa(c)}` : ''} = ${rep}$. Rappel : $${Pa(x0)}^2 = ${x0 * x0}$, un carré est positif.` };
  },
  'eq.lineaire'() {
    if (R.vrai(0.55)) {
      const a = R.choix([-9, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), b = R.nz(-12, 12); let x0;
      if (R.vrai(0.7)) x0 = new Q(R.nz(-9, 9)); else { const d = Math.abs(a); x0 = new Q(R.nz(-15, 15), d); if (x0.entier) x0 = new Q(R.nz(-9, 9)); }
      const c = x0.fois(a).plus(b);
      if (!c.entier) return GEN['eq.lineaire']();
      const cm = c.moins(b), quotient = L`\dfrac{${tq(cm)}}{${a}}`, fin = quotient === tq(x0) ? '' : ` = ${tq(x0)}`;
      return { type: 'num', rep: x0, forme: 'libre', q: L`Résous l'équation $${lin(a, b)} = ${tq(c)}$.`, e: L`$${lin(a, b)} = ${tq(c)}$, donc $${mono(a)} = ${tq(c)} - ${Pa(b)} = ${tq(cm)}$, puis $x = ${quotient}${fin}$.` };
    }
    let a, c; do { a = R.nz(-8, 8); c = R.nz(-8, 8); } while (a === c);
    const b = R.nz(-12, 12), x0 = R.nz(-8, 8), d = (a - c) * x0 + b;
    return { type: 'num', rep: new Q(x0), forme: 'libre', q: L`Résous l'équation $${lin(a, b)} = ${lin(c, d)}$.`, e: L`On regroupe les termes en $x$ à gauche et les nombres à droite : $(${a} - ${Pa(c)})x = ${d} - ${Pa(b)}$, soit $${mono(a - c)} = ${d - b}$, donc $x = ${x0}$.` };
  },
  'eq.produit'() {
    let a, b; do { a = R.nz(-9, 9); b = R.nz(-9, 9); } while (a === -b || a === b || a === -a);
    const paire = (u, v) => { const [p, q] = [u, v].sort((x, y) => x - y); return L`$${p}$ et $${q}$`; };
    const o = [paire(a, -b), paire(-a, b), paire(a, b), paire(-a, -b)];
    if (new Set(o).size < 4) return GEN['eq.produit']();
    return { type: 'qcm', q: L`Quelles sont les solutions de l'équation $(${lin(1, -a)})(${lin(1, b)}) = 0$ ?`, o, e: L`Un produit est nul si et seulement si l'un de ses facteurs est nul : $${lin(1, -a)} = 0$ ou $${lin(1, b)} = 0$, donc $x = ${a}$ ou $x = ${-b}$.` };
  },
  'pc.valeur'() {
    const t = R.ent(1, 3), x0 = R.nz(-6, 8); let etapes, rep, chaine;
    if (t === 1) { const a = R.ent(2, 5), b = R.nz(-9, 9), c = R.ent(2, 4), r1 = x0 * a, r2 = r1 + b; rep = r2 * c; etapes = [`Le multiplier par ${a}.`, b > 0 ? `Ajouter ${b} au résultat.` : `Soustraire ${-b} au résultat.`, `Multiplier le résultat par ${c}.`]; chaine = L`$${x0} \times ${a} = ${r1}$, puis $${r1} ${b > 0 ? '+' : '-'} ${Math.abs(b)} = ${r2}$, puis $${Pa(r2)} \times ${c} = ${rep}$`; }
    else if (t === 2) { const a = R.nz(-6, 9), b = R.ent(2, 5), r1 = x0 + a, r2 = r1 * b; rep = r2 - x0; etapes = [a > 0 ? `Lui ajouter ${a}.` : `Lui soustraire ${-a}.`, `Multiplier le résultat par ${b}.`, 'Soustraire le nombre choisi au départ.']; chaine = L`$${x0} ${a > 0 ? '+' : '-'} ${Math.abs(a)} = ${r1}$, puis $${Pa(r1)} \times ${b} = ${r2}$, puis $${r2} - ${Pa(x0)} = ${rep}$`; }
    else { const a = R.nz(-9, 9), r1 = x0 * x0; rep = r1 + a; etapes = ['Calculer son carré.', a > 0 ? `Ajouter ${a} au résultat.` : `Soustraire ${-a} au résultat.`]; chaine = L`$${Pa(x0)}^2 = ${r1}$, puis $${r1} ${a > 0 ? '+' : '-'} ${Math.abs(a)} = ${rep}$`; }
    return { type: 'num', rep: new Q(rep), forme: 'entier', q: `Voici un programme de calcul :<ol class="programme"><li>Choisir un nombre.</li>${etapes.map(s => `<li>${s}</li>`).join('')}</ol>Quel résultat obtient-on en choisissant $${x0}$ ?`, e: L`On suit les étapes : ${chaine}.` };
  },
  'pc.expression'() {
    const t = R.ent(1, 2); let etapes, res, chaine;
    if (t === 1) { const a = R.ent(2, 5), b = R.nz(-9, 9), c = R.ent(2, 4); res = [b * c, a * c]; etapes = [`Le multiplier par ${a}.`, b > 0 ? `Ajouter ${b} au résultat.` : `Soustraire ${-b} au résultat.`, `Multiplier le résultat par ${c}.`]; chaine = L`$${c}(${lin(a, b)}) = ${polyTex(res)}$`; }
    else { const a = R.nz(-6, 9), b = R.ent(2, 5); res = [a * b, b - 1]; etapes = [a > 0 ? `Lui ajouter ${a}.` : `Lui soustraire ${-a}.`, `Multiplier le résultat par ${b}.`, 'Soustraire le nombre choisi au départ.']; chaine = L`$${b}(${lin(1, a)}) - x = ${lin(b, a * b)} - x = ${polyTex(res)}$`; }
    return { type: 'expr', forme: 'developpee', rep: polyTxt(res), repTex: polyTex(res), q: `Voici un programme de calcul :<ol class="programme"><li>Choisir un nombre $x$.</li>${etapes.map(s => `<li>${s}</li>`).join('')}</ol>Écris le résultat en fonction de $x$, sous forme développée et réduite.`, e: L`En appliquant les étapes à $x$, on obtient ${chaine}.` };
  },

  /* =========== MONDE 3 : PROPORTIONNALITÉ ET FONCTIONS =========== */
  'prop.quatrieme'() {
    const u = Q.lire(R.choix(['0.8', '1.2', '1.5', '2.5', '0.75', '3.2', '1.25', '2.4'])), objs = R.choix([['cahiers', 'cahier'], ['stylos', 'stylo'], ['croissants', 'croissant'], ['tickets de bus', 'ticket']]);
    let n1, n2; do { n1 = R.ent(3, 8); n2 = R.ent(2, 12); } while (n1 === n2);
    const p1 = u.fois(n1), rep = u.fois(n2);
    return { type: 'num', rep, forme: 'libre', unite: '€', q: L`${n1} ${objs[0]} coûtent $${tq(p1)}$ €. Le prix est proportionnel au nombre d'articles. Combien coûtent ${n2} ${objs[0]} ?`, e: L`Prix d'un ${objs[1]} : $${tq(p1)} \div ${n1} = ${tq(u)}$ €. Donc ${n2} ${objs[0]} coûtent $${n2} \times ${tq(u)} = ${tq(rep)}$ €.` };
  },
  'prop.evolution'() {
    let P, t, delta; do { P = R.choix([12, 15, 20, 24, 30, 40, 45, 50, 60, 80, 120, 150, 200, 250]); t = R.choix([5, 10, 20, 25, 30, 50]); delta = new Q(P * t, 100); } while (!decimales(delta) || decimales(delta).dec.length > 1);
    const hausse = R.vrai(), rep = hausse ? new Q(P).plus(delta) : new Q(P).moins(delta), coef = new Q(hausse ? 100 + t : 100 - t, 100);
    return {
      type: 'num', rep, forme: 'libre', unite: '€', controle: `${P}*${hausse ? 100 + t : 100 - t}/100`,
      q: hausse ? L`Un article coûte $${P}$ €. Son prix augmente de $${t}\,\%$. Quel est son nouveau prix ?` : L`Un article coûte $${P}$ €. Il est soldé à $-${t}\,\%$. Quel est son prix soldé ?`,
      e: L`$${t}\,\%$ de $${P}$ €, c'est $${P} \times \dfrac{${t}}{100} = ${tq(delta)}$ €. ${hausse ? 'Nouveau prix' : 'Prix soldé'} : $${P} ${hausse ? '+' : '-'} ${tq(delta)} = ${tq(rep)}$ €. On peut aussi multiplier directement par $${tq(coef)}$.`
    };
  },
  'prop.coef'() {
    const t = R.choix([2, 5, 10, 15, 20, 25, 30, 40, 50, 75]), hausse = R.vrai(), rep = new Q(hausse ? 100 + t : 100 - t, 100);
    return { type: 'num', rep, forme: 'libre', q: L`${hausse ? 'Augmenter' : 'Diminuer'} une quantité de $${t}\,\%$ revient à la multiplier par quel nombre ?`, e: L`$${hausse ? `1 + \\dfrac{${t}}{100}` : `1 - \\dfrac{${t}}{100}`} = ${tq(rep)}$ : on garde $100\,\%$ de la quantité, ${hausse ? 'plus' : 'moins'} $${t}\,\%$.` };
  },
  'prop.pourcentage'() {
    const r = R.choix([[1, 4], [1, 5], [2, 5], [3, 4], [3, 10], [1, 2], [1, 10], [3, 5], [7, 10], [1, 20], [4, 5]]); let b; do { b = R.choix([20, 40, 50, 60, 80, 120, 200, 25, 30]); } while (b % r[1] !== 0);
    const a = (b / r[1]) * r[0], pct = (100 * r[0]) / r[1];
    return { type: 'num', rep: new Q(pct), forme: 'libre', unite: '%', q: L`Dans un club, ${a} adhérents sur ${b} ont moins de 15 ans. Quel pourcentage des adhérents cela représente-t-il ?`, e: L`$\dfrac{${a}}{${b}} = ${Fr(new Q(r[0], r[1]))} = \dfrac{${pct}}{100}$, soit $${pct}\,\%$.` };
  },
  'prop.vitesse'() {
    const durees = [['1 h 30 min', new Q(3, 2)], ['45 min', new Q(3, 4)], ['2 h 15 min', new Q(9, 4)], ['20 min', new Q(1, 3)], ['1 h 20 min', new Q(4, 3)], ['2 h 30 min', new Q(5, 2)], ['30 min', new Q(1, 2)]];
    let du, v, d; do { du = R.choix(durees); v = R.choix([40, 48, 60, 72, 80, 90, 100, 120]); d = du[1].fois(v); } while (!d.entier);
    return { type: 'num', rep: new Q(v), forme: 'libre', unite: 'km/h', q: L`Un train parcourt $${tq(d)}$ km en ${du[0]}. Quelle est sa vitesse moyenne, en km/h ?`, e: L`${du[0]} $= ${Fr(du[1])}$ h, donc $v = \dfrac{${tq(d)}}{${Fr(du[1])}} = ${tq(d)} \times ${Fr(new Q(1).div(du[1]))} = ${v}$ km/h.` };
  },
  'prop.echelle'() {
    const n = R.choix([10000, 20000, 25000, 50000, 100000]), cm = R.choix([2, 3, 4, 5, 6, 8, 12]), reel = n * cm, km = reel >= 100000, rep = km ? new Q(reel, 100000) : new Q(reel, 100);
    return { type: 'num', rep, forme: 'libre', unite: km ? 'km' : 'm', q: L`Sur une carte à l'échelle $\dfrac{1}{${texQ(new Q(n))}}$, deux villages sont à $${cm}$ cm l'un de l'autre. Quelle est la distance réelle, en ${km ? 'km' : 'm'} ?`, e: L`$1$ cm sur la carte représente $${texQ(new Q(n))}$ cm en réalité, donc $${cm}$ cm représentent $${texQ(new Q(reel))}$ cm, soit $${tq(rep)}$ ${km ? 'km' : 'm'}.` };
  },
  'fon.image'() {
    const aff = R.vrai(0.7), k = R.nz(-5, 5); let c;
    if (aff) c = [R.ent(-9, 9), R.nz(-6, 6)]; else c = [R.ent(-6, 6), 0, R.nz(-3, 3)];
    const rep = c.reduce((s, ci, d) => s + ci * k ** d, 0);
    return { type: 'num', rep: new Q(rep), forme: 'entier', controle: c.map((ci, d) => `(${ci})*(${k})^${d}`).join('+'), q: L`On considère la fonction $f$ définie par $f(x) = ${polyTex(c)}$. Calcule $f(${k})$.`, e: L`On remplace $x$ par $${Pa(k)}$, ce qui donne $f(${k}) = ${aff ? L`${c[1]} \times ${Pa(k)}${c[0] ? L` + ${Pa(c[0])}` : ''}` : L`${c[2]} \times ${Pa(k)}^2${c[0] ? L` + ${Pa(c[0])}` : ''}`} = ${rep}$.` };
  },
  'fon.antecedent'() {
    const a = R.choix([-5, -4, -3, -2, 2, 3, 4, 5]), b = R.nz(-9, 9); let x0 = new Q(R.nz(-8, 8)); if (R.vrai(0.25)) { x0 = new Q(R.nz(-9, 9), Math.abs(a)); }
    const m = x0.fois(a).plus(b); if (!m.entier) return GEN['fon.antecedent']();
    return { type: 'num', rep: x0, forme: 'libre', q: L`La fonction $f$ est définie par $f(x) = ${lin(a, b)}$. Quel est l'antécédent de $${tq(m)}$ par $f$ ?`, e: L`On résout $${lin(a, b)} = ${tq(m)}$. Cela donne $${mono(a)} = ${tq(m.moins(b))}$, donc $x = ${tq(x0)}$.` };
  },
  'fon.lineaire'() {
    const a = Q.lire(R.choix(['2', '3', '1.5', '2.5', '4', '0.5', '5', '1.2'])); let p, r; do { p = R.ent(2, 6); r = R.ent(2, 10); } while (p === r || !a.fois(p).entier && !decimales(a.fois(p)));
    const qv = a.fois(p), rep = a.fois(r);
    return { type: 'num', rep, forme: 'libre', q: L`La fonction $f$ est linéaire et $f(${p}) = ${tq(qv)}$. Combien vaut $f(${r})$ ?`, e: L`Une fonction linéaire s'écrit $f(x) = ax$. Ici $a = \dfrac{${tq(qv)}}{${p}} = ${tq(a)}$, donc $f(${r}) = ${tq(a)} \times ${r} = ${tq(rep)}$.` };
  },

  /* =========== MONDE 4 : STATISTIQUES ET PROBABILITÉS =========== */
  'sta.moyenne'() {
    const n = R.choix([4, 5, 6]); let v, s; do { v = Array.from({ length: n }, () => R.ent(6, 19)); s = v.reduce((t, x) => t + x, 0); } while (s % n !== 0);
    return { type: 'num', rep: new Q(s / n), forme: 'libre', q: `Voici les notes d'une élève : ${v.join(' ; ')}. Quelle est sa moyenne ?`, e: L`Somme des notes : $${v.join(' + ')} = ${s}$. Moyenne : $\dfrac{${s}}{${n}} = ${s / n}$.` };
  },
  'sta.mediane'() {
    const n = R.choix([5, 7, 6]), v = Array.from({ length: n }, () => R.ent(1, 30)), t = v.slice().sort((x, y) => x - y);
    const impair = n % 2 === 1, med = impair ? new Q(t[(n - 1) / 2]) : new Q(t[n / 2 - 1] + t[n / 2], 2);
    return { type: 'num', rep: med, forme: 'libre', q: `Quelle est la médiane de la série : ${v.join(' ; ')} ?`, e: `On range d'abord la série dans l'ordre croissant : ${t.join(' ; ')}. ` + (impair ? L`Il y a ${n} valeurs : la médiane est la ${(n + 1) / 2}e, soit $${tq(med)}$.` : L`Il y a ${n} valeurs : la médiane est la moyenne des ${n / 2}e et ${n / 2 + 1}e valeurs, soit $\dfrac{${t[n / 2 - 1]} + ${t[n / 2]}}{2} = ${tq(med)}$.`) };
  },
  'sta.etendue'() {
    const temp = R.vrai(0.5), v = Array.from({ length: temp ? 7 : R.ent(5, 7) }, () => (temp ? R.ent(-8, 14) : R.ent(2, 40))), mx = Math.max(...v), mn = Math.min(...v);
    return { type: 'num', rep: new Q(mx - mn), forme: 'entier', q: temp ? `Températures relevées à midi pendant une semaine (en °C) : ${v.map(x => (x < 0 ? '−' + -x : x)).join(' ; ')}. Quelle est l'étendue de cette série ?` : `Quelle est l'étendue de la série : ${v.join(' ; ')} ?`, e: L`Étendue = plus grande valeur moins plus petite valeur : $${mx} - ${Pa(mn)} = ${mx - mn}$.` };
  },
  'pro.urne'() {
    const r = R.ent(1, 9), b = R.ent(1, 9), v = R.ent(1, 9), T = r + b + v, [k, coul] = R.choix([[r, 'rouge'], [b, 'bleue'], [v, 'verte']]), rep = new Q(k, T);
    const bo = (n, c) => `${n} boule${n > 1 ? 's' : ''} ${c}${n > 1 ? 's' : ''}`;
    return { type: 'num', rep, forme: 'libre', q: `Une urne contient ${bo(r, 'rouge')}, ${bo(b, 'bleue')} et ${bo(v, 'verte')}, indiscernables au toucher. On tire une boule au hasard. Quelle est la probabilité qu'elle soit ${coul} ?`, e: L`Il y a $${T}$ boules en tout, dont $${k}$ ${coul}${k > 1 ? 's' : ''} : $P = \dfrac{${k}}{${T}}${pgcdN(k, T) > 1 ? L` = ${Fr(rep)}` : ''}$.` };
  },
  'pro.de'() {
    const ev = R.choix([['un nombre pair', [2, 4, 6]], ['un multiple de 3', [3, 6]], ['un nombre supérieur ou égal à 5', [5, 6]], ['un nombre premier', [2, 3, 5]], ['un diviseur de 6', [1, 2, 3, 6]], ['un nombre strictement inférieur à 3', [1, 2]], ['un nombre impair', [1, 3, 5]]]), k = ev[1].length, rep = new Q(k, 6);
    return { type: 'num', rep, forme: 'libre', q: `On lance un dé équilibré à six faces. Quelle est la probabilité d'obtenir ${ev[0]} ?`, e: L`Issues favorables : ${ev[1].join(', ')}, soit ${k} issue${k > 1 ? 's' : ''} sur 6 : $P = \dfrac{${k}}{6}${pgcdN(k, 6) > 1 ? L` = ${Fr(rep)}` : ''}$.` };
  },
  'pro.contraire'() {
    const p = R.vrai() ? R.choix([new Q(1, 3), new Q(2, 5), new Q(3, 8), new Q(7, 10), new Q(1, 4), new Q(5, 6)]) : Q.lire(R.choix(['0.3', '0.45', '0.72', '0.15', '0.6'])), dec = !!decimales(p) && !p.entier && p.d <= 100 && R.vrai(), ptex = dec ? tq(p, 'dec') : Fr(p), rep = new Q(1).moins(p);
    return { type: 'num', rep, forme: 'libre', q: L`La probabilité qu'un évènement $A$ se réalise est $${ptex}$. Quelle est la probabilité de l'évènement contraire « non $A$ » ?`, e: L`$P(\text{non } A) = 1 - P(A) = 1 - ${ptex} = ${dec ? tq(rep, 'dec') : Fr(rep)}$.` };
  },

  /* ================ MONDE 5 : GÉOMÉTRIE ET GRANDEURS ================ */
  'pyth.hyp'() {
    const [a, b, c] = R.choix(TRIPLETS), [X, Y, Z] = R.choix(NOMS);
    return { type: 'num', rep: new Q(c), forme: 'libre', unite: 'cm', q: L`Le triangle $${X}${Y}${Z}$ est rectangle en $${X}$, avec $${X}${Y} = ${a}$ cm et $${X}${Z} = ${b}$ cm. Calcule $${Y}${Z}$.`, e: L`$[${Y}${Z}]$ est l'hypoténuse. D'après le théorème de Pythagore : $${Y}${Z}^2 = ${X}${Y}^2 + ${X}${Z}^2 = ${a * a} + ${b * b} = ${c * c}$, donc $${Y}${Z} = \sqrt{${c * c}} = ${c}$ cm.` };
  },
  'pyth.cote'() {
    const [a, b, c] = R.choix(TRIPLETS), [X, Y, Z] = R.choix(NOMS);
    return { type: 'num', rep: new Q(b), forme: 'libre', unite: 'cm', q: L`Le triangle $${X}${Y}${Z}$ est rectangle en $${X}$, avec $${Y}${Z} = ${c}$ cm et $${X}${Y} = ${a}$ cm. Calcule $${X}${Z}$.`, e: L`$[${Y}${Z}]$ est l'hypoténuse : $${X}${Z}^2 = ${Y}${Z}^2 - ${X}${Y}^2 = ${c * c} - ${a * a} = ${b * b}$, donc $${X}${Z} = ${b}$ cm.` };
  },
  'pyth.reciproque'() {
    let [a, b, c] = R.choix(TRIPLETS); const vrai = R.vrai(); if (!vrai) { if (R.vrai()) c += 1; else a += 1; }
    const [s1, s2, s3] = R.melange([a, b, c]), m = Math.max(a, b, c), autres = [a, b, c].filter((x, i, t) => i !== t.indexOf(m)), som = autres[0] ** 2 + autres[1] ** 2;
    return { type: 'vf', rep: vrai, q: L`Un triangle a des côtés de $${s1}$ cm, $${s2}$ cm et $${s3}$ cm. Ce triangle est rectangle.`, e: L`Le plus long côté mesure $${m}$ cm : $${m}^2 = ${m * m}$ et $${autres[0]}^2 + ${autres[1]}^2 = ${som}$. ${vrai ? "L'égalité est vérifiée : d'après la réciproque du théorème de Pythagore, le triangle est rectangle." : L`$${m * m} \neq ${som}$ : le triangle n'est pas rectangle.`}` };
  },
  'thales.longueur'() {
    const [p, q] = R.choix([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [1, 4]]), u = R.ent(1, 4), w = R.ent(1, 5), AM = p * u, AB = q * u, BC = q * w, MN = new Q(p * w);
    return { type: 'num', fig: 'thales', rep: MN, forme: 'libre', unite: 'cm', q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = ${AM}$ cm, $AB = ${AB}$ cm et $BC = ${BC}$ cm. Calcule $MN$.`, e: L`D'après le théorème de Thalès, $\dfrac{MN}{BC} = \dfrac{AM}{AB} = \dfrac{${AM}}{${AB}}${pgcdN(AM, AB) > 1 ? L` = \dfrac{${p}}{${q}}` : ''}$, donc $MN = ${BC} \times \dfrac{${p}}{${q}} = ${tq(MN)}$ cm.` };
  },
  'thales.cote'() {
    const [p, q] = R.choix([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [1, 4]]), u = R.ent(1, 4), v = R.ent(1, 4), AM = p * u, AB = q * u, AN = p * v, AC = q * v;
    return { type: 'num', fig: 'thales', rep: new Q(AC), forme: 'libre', unite: 'cm', q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = ${AM}$ cm, $AB = ${AB}$ cm et $AN = ${AN}$ cm. Calcule $AC$.`, e: L`D'après le théorème de Thalès, $\dfrac{AN}{AC} = \dfrac{AM}{AB} = \dfrac{${p}}{${q}}$, donc $AC = ${AN} \times \dfrac{${q}}{${p}} = ${AC}$ cm.` };
  },
  'agr.mesure'() {
    const forme = R.ent(1, 3), k = Q.lire(R.choix(['2', '3', '0.5', '1.5', '4', '10'])), g = k.cmp(1) > 0 ? 'agrandie' : 'réduite';
    if (forme === 1) { const Lg = R.ent(2, 12), rep = k.fois(Lg); return { type: 'num', rep, forme: 'libre', unite: 'cm', q: L`Une figure est ${g} à l'échelle $k = ${tq(k)}$. Un segment de $${Lg}$ cm devient un segment de quelle longueur ?`, e: L`Les longueurs sont multipliées par $k$, ce qui donne $${Lg} \times ${tq(k)} = ${tq(rep)}$ cm.` }; }
    if (forme === 2) { const A = R.choix([4, 6, 8, 12, 20, 24, 36]), k2 = k.fois(k), rep = k2.fois(A); return { type: 'num', rep, forme: 'libre', unite: 'cm²', q: L`Une figure d'aire $${A}$ cm² est ${g} à l'échelle $k = ${tq(k)}$. Quelle est l'aire de la nouvelle figure ?`, e: L`Les aires sont multipliées par $k^2 = ${tq(k)}^2 = ${tq(k2)}$, ce qui donne $${A} \times ${tq(k2)} = ${tq(rep)}$ cm².` }; }
    const k3 = Q.lire(R.choix(['2', '3', '0.5'])), V = R.choix([8, 16, 24, 40, 64]), c = k3.puiss(3), rep = c.fois(V), g3 = k3.cmp(1) > 0 ? 'agrandi' : 'réduit';
    return { type: 'num', rep, forme: 'libre', unite: 'cm³', q: L`Un solide de volume $${V}$ cm³ est ${g3} à l'échelle $k = ${tq(k3)}$. Quel est le volume du nouveau solide ?`, e: L`Les volumes sont multipliés par $k^3 = ${tq(k3)}^3 = ${tq(c)}$, ce qui donne $${V} \times ${tq(c)} = ${tq(rep)}$ cm³.` };
  },
  'agr.rapport'() {
    const a = R.choix([4, 5, 6, 8, 10, 12]), k = Q.lire(R.choix(['2', '3', '0.5', '1.5', '2.5', '0.25'])), b = k.fois(a);
    if (!b.entier && !decimales(b)) return GEN['agr.rapport']();
    return { type: 'num', rep: k, forme: 'libre', q: L`Un segment de $${a}$ cm mesure $${tq(b)}$ cm sur une figure ${k.cmp(1) > 0 ? 'agrandie' : 'réduite'}. Quel est le rapport $k$ de ${k.cmp(1) > 0 ? "l'agrandissement" : 'la réduction'} ?`, e: L`$k = \dfrac{\text{longueur sur la nouvelle figure}}{\text{longueur d'origine}} = \dfrac{${tq(b)}}{${a}} = ${tq(k)}$.` };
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
  'pyth.hyp': "Pythagore : calculer l'hypoténuse", 'pyth.cote': "Pythagore : calculer un côté de l'angle droit", 'pyth.reciproque': 'Réciproque de Pythagore',
  'thales.longueur': 'Thalès : calculer une longueur', 'thales.cote': "Thalès : calculer la longueur d'un côté", 'agr.mesure': 'Agrandir ou réduire : longueurs, aires, volumes',
  'agr.rapport': "Rapport d'agrandissement ou de réduction"
};
