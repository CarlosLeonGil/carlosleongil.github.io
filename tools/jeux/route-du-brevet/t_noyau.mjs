import fs from 'node:fs'; import vm from 'node:vm';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../../../assets/jeux/route-du-brevet/noyau.js', import.meta.url), 'utf8') + ';Object.assign(globalThis,{Q,texQ,txtQ,corrigerNombre,corrigerExpr,corrigerDecomp,apercuTex,analyser,evaluer,diagnostic,memeReponse});', ctx);
const { Q, texQ, corrigerNombre: N, corrigerExpr: E, corrigerDecomp: D, apercuTex } = ctx;
let ok = 0, ko = 0;
const t = (nom, got, exp) => { const g = JSON.stringify(got), e = JSON.stringify(exp); if (g === e) ok++; else { ko++; console.log('ÉCHEC', nom, 'obtenu', g, 'attendu', e); } };
const r = o => o.ok ? 'ok' : o.motif + (o.detail ? ':' + o.detail : '');
// nombres
t('7,5', r(N('7,5', { rep: new Q(15, 2) })), 'ok');
t('7.5', r(N('7.5', { rep: new Q(15, 2) })), 'ok');
t('15/2', r(N('15/2', { rep: new Q(15, 2) })), 'ok');
t('30/4 irr', r(N('30/4', { rep: new Q(15, 2), forme: 'irreductible' })), 'forme:irreductible');
t('15/2 irr', r(N('15/2', { rep: new Q(15, 2), forme: 'irreductible' })), 'ok');
t('7,5 irr', r(N('7,5', { rep: new Q(15, 2), forme: 'irreductible' })), 'forme:irreductible');
t('-3/4', r(N('−3/4', { rep: new Q(-3, 4), forme: 'irreductible' })), 'ok');
t('x = 4', r(N('x = 4', { rep: new Q(4) })), 'ok');
t('calcul', r(N('1/2+1/4', { rep: new Q(3, 4) })), 'calcul');
t('faux', r(N('0,7', { rep: new Q(3, 4) })), 'valeur');
t('vide', r(N('  ', { rep: new Q(1) })), 'vide');
t('syntaxe', r(N('3+', { rep: new Q(3) })), 'syntaxe');
t('6/2 entier', r(N('6/2', { rep: new Q(3), forme: 'entier' })), 'forme:entier');
t('4 irr entier', r(N('4', { rep: new Q(4), forme: 'irreductible' })), 'ok');
t('4/1 irr', r(N('4/1', { rep: new Q(4), forme: 'irreductible' })), 'forme:irreductible');
t('3/4 en décimal', r(N('3/4', { rep: new Q(3, 4), forme: 'decimal' })), 'forme:decimal');
t('0,75 décimal', r(N('0,75', { rep: new Q(3, 4), forme: 'decimal' })), 'ok');
// expressions
t('reduite ok', r(E('2x+7', { rep: '2*x+7', forme: 'reduite' })), 'ok');
t('reduite ordre', r(E('7 + 2x', { rep: '2*x+7', forme: 'reduite' })), 'ok');
t('non reduite', r(E('3x - x + 7', { rep: '2*x+7', forme: 'reduite' })), 'forme:reduite');
t('dev', r(E('x²-9', { rep: 'x^2-9', forme: 'developpee' })), 'ok');
t('dev non', r(E('(x-3)(x+3)', { rep: 'x^2-9', forme: 'developpee' })), 'forme:developpee');
t('fact', r(E('(x-3)(x+3)', { rep: '(x-3)*(x+3)', forme: 'factorisee' })), 'ok');
t('fact ordre', r(E('(x+3)(x−3)', { rep: '(x-3)*(x+3)', forme: 'factorisee' })), 'ok');
t('fact non', r(E('x^2-9', { rep: '(x-3)*(x+3)', forme: 'factorisee' })), 'forme:factorisee');
t('fact k', r(E('3(2x+5)', { rep: '3*(2*x+5)', forme: 'factorisee' })), 'ok');
for (const [saisie, rep, attendu] of [
  ['1(4x+12)', '4x+12', 'forme:factorisee'], ['-1(-4x-12)', '4x+12', 'forme:factorisee'], ['2(2x+6)', '4x+12', 'ok, encore'], ['8(0,5x+1,5)', '4x+12', 'ok'], ['(4x+12)', '4x+12', 'forme:factorisee'],
  ['4(x+1+2)', '4x+12', 'forme:factorisee'], ['2(2(x+3))', '4x+12', 'ok'], ['x(4x-4)', '4x^2-4x', 'ok, encore'], ['4(x^2-x)', '4x^2-4x', 'ok, encore'], ['-4x(1-x)', '4x^2-4x', 'ok'],
  ['(x+0)(4x-4)', '4x^2-4x', 'forme:factorisee'], ['x^2(4-4/x)', '4x^2-4x', 'forme:factorisee'], ['(2x+8)(x+4)/2', 'x^2+8x+16', 'ok, encore'], ['(x)(x+7)', 'x^2+7x', 'ok'], ['1(x^2-9)', 'x^2-9', 'forme:factorisee']
]) { const c = E(saisie, { rep, forme: 'factorisee' }); t(`fact ${saisie}`, r(c) + (c.remarque ? ', encore' : ''), attendu); }
t('carre', r(E('(x+4)^2', { rep: 'x^2+8x+16', forme: 'factorisee' })), 'ok');
t('faux expr', r(E('x^2+9', { rep: 'x^2-9', forme: 'developpee' })), 'valeur');
t('2x*x', r(E('2x×x+1', { rep: '2*x^2+1', forme: 'reduite' })), 'forme:reduite');
t('frac coef', r(E('x/2+1', { rep: '1/2*x+1', forme: 'reduite' })), 'ok');
t('-x', r(E('-x+3', { rep: '3-x', forme: 'reduite' })), 'ok');
t('-3x^2', r(E('-3x^2+2x-1', { rep: '-3*x^2+2*x-1', forme: 'developpee' })), 'ok');
// décomposition
t('decomp', r(D('2^3×3×5', new Q(120))), 'ok');
t('decomp exp', r(D('2³ × 3 × 5', new Q(120))), 'ok');
t('decomp non premier', r(D('4×30', new Q(120))), 'forme:premiers');
t('decomp faux', r(D('2^3×3×7', new Q(120))), 'valeur');
// rendu
t('texQ dec', texQ(new Q(15, 2)), '7{,}5');
t('texQ frac', texQ(new Q(-1, 3)), '-\\dfrac{1}{3}');
t('texQ grand', texQ(new Q(45000)), '45\\,000');
t('texQ petit', texQ(Q.lire('0.000345'), 'dec'), '0{,}000\\,345');
t('apercu', apercuTex('3/4+x^2'), '\\dfrac{3}{4} + {x}^{2}');
t('-3^2', ctx.evaluer(ctx.analyser('-3^2')).n.toString(), '-9');
t('2x^2 x=-2', ctx.evaluer(ctx.analyser('3x^2-2x+1'), new Q(-2)).n.toString(), '17');
// explication d'une réponse fausse : le texte prévu, sinon un constat vérifiable, sinon rien
const { diagnostic: X, memeReponse: M } = ctx, contient = (nom, texte, bout) => t(nom, texte.includes(bout) ? bout : texte, bout);
t('même nombre', M(new Q(3, 4), Q.lire('0.75')), true);
t('même liste', [M([1, 2], [1, 2]), M([1, 2], [2, 1]), M([1], [1, 2])], [true, false, false]);
t('même expression', [M('2*(x+3)', '2*x+6'), M('x^2+9', '(x+3)^2')], [true, false]);
const num = { type: 'num', rep: new Q(7), pieges: [[new Q(1, 2), 'demi'], [-3, 'opposé']] };
t('piège nombre', ['0,5', '2/4', '-3', '5', '', '3/'].map(s => X(num, s)), ['demi', 'demi', 'opposé', '', '', '']);
t('essai', X({ ...num, essai: v => 'vaut ' + v.n }, '5'), 'vaut 5');
const ex = { type: 'expr', rep: 'x^2+6*x+9', pieges: [['x^2+9', 'double produit']] };
t('piège expression', X(ex, '9 + x²'), 'double produit');
contient('constat expression', X(ex, 'x^2+3x+9'), 'pour $x = 1$, ton expression vaut $13$ alors qu\'on doit trouver $16$');
contient('constat expression, au-delà de 1', X({ type: 'expr', rep: 'x^2' }, 'x'), 'pour $x = 2$');
t('constat sans pièges ni rien à dire', X({ type: 'num', rep: new Q(1) }, '2'), '');
contient('constat décomposition', X({ type: 'decomp', rep: new Q(120) }, '2^3×3×7'), 'donne $168$, et non $120$');
const items = [3, 1, 2].map(n => ({ tex: String(n), val: new Q(n) })), rang = { type: 'ordre', items, pieges: [[[3, 2, 1], 'décroissant']] };
t('piège rangement', X(rang, [0, 2, 1]), 'décroissant');
contient('constat rangement', X(rang, [1, 0, 2]), '$3 > 2$');
t('vrai ou faux', X({ type: 'vf', rep: true }, false), '');
console.log(`${ok} réussis, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
