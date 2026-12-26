// Étape « Algorithmique et Scratch » : un interpréteur indépendant exécute chaque script affiché et retrouve la bonne réponse.
// Chaque erreur expliquée est refaite de même : on exécute le script comme le ferait un élève qui se trompe (une boucle lue une
// seule fois, une instruction rangée dans la boucle…) et on doit retomber sur la valeur prévue.
import { vus } from './erreurs.mjs';

const val = (e, M) => {
  if (typeof e === 'number') return e;
  if (e === '…') return M.trou;
  if (e === 'réponse') return M.reponse;
  if (typeof e === 'string') { if (!(e in M.v)) throw Error(`variable « ${e} » lue avant d'être créée`); return M.v[e]; }
  if (e.t) return e.t;
  const [op, a, b] = e; if (op === 'alea') return M.tirage;
  const x = val(a, M), y = val(b, M); if (![x, y].every(Number.isFinite)) throw Error('opérande non numérique');
  return { '+': x + y, '-': x - y, '*': x * y, '<': x < y, '>': x > y, '=': x === y }[op];
};
/* M : { reponse, tirage, trou, def } en entrée ; variables, paroles, position et tracé en sortie. */
export function executer(script, M = {}) {
  M = { v: {}, dit: [], x: 0, y: 0, cap: 90, trait: [], tours: 0, avances: 0, passages: 0, ...M };
  const suite = s => { for (const i of s) une(i); };
  const une = ([nom, a, b, c]) => {
    switch (nom) {
      case 'drapeau': case 'stylo': case 'demander': break;
      case 'avancer': { const d = val(a, M), t = M.cap * Math.PI / 180, p = [M.x, M.y]; M.x += d * Math.sin(t); M.y += d * Math.cos(t); M.avances++; M.trait.push([p, [M.x, M.y]]); break; }
      case 'droite': M.cap += val(a, M); M.tours += val(a, M); break;
      case 'gauche': M.cap -= val(a, M); M.tours -= val(a, M); break;
      case 'orienter': M.cap = val(a, M); break;
      case 'aller': M.x = a; M.y = b; break;
      case 'ajouterX': M.x += val(a, M); break;
      case 'ajouterY': M.y += val(a, M); break;
      case 'mettre': M.v[a] = val(b, M); break;
      case 'ajouter': val(a, M); M.v[a] += val(b, M); break;
      case 'dire': M.dit.push(val(a, M)); break;
      case 'repeter': { const n = val(a, M); if (!Number.isInteger(n) || n < 0) throw Error('nombre de passages'); for (let k = 0; k < n; k++) { M.passages++; suite(b); } break; }
      case 'jusqua': { let g = 0; while (!val(a, M)) { if (++g > 500) throw Error('boucle sans fin'); M.passages++; suite(b); } break; }
      case 'si': if (val(a, M)) suite(b); else if (c) suite(c); break;
      case 'bloc': if (a !== M.def[0]) throw Error('bloc inconnu'); suite(M.def[1]); break;
      default: throw Error('instruction inconnue ' + nom);
    }
  };
  suite(script); return M;
}
const proche = (a, b) => Math.abs(a - b) < 1e-6;
const egaux = (a, b) => (Array.isArray(a) ? a.length === b.length && a.every((x, i) => proche(x, b[i])) : proche(a, b));
/* Un tracé, vu comme un ensemble de segments (sans sens de parcours), à une translation près. */
const segments = t => { const x0 = Math.min(...t.flat().map(p => p[0])), y0 = Math.min(...t.flat().map(p => p[1])), P = p => `${Math.round((p[0] - x0) * 10)},${Math.round((p[1] - y0) * 10)}`; return [...new Set(t.map(s => s.map(P).sort().join('-')))].sort().join(' '); };

/* Le nom donné à un tracé (dans l'énoncé, la correction ou la description lue à voix haute) convient-il ? */
const N = { deux: 2, trois: 3, quatre: 4, cinq: 5 }, REGULIERS = { 'triangle équilatéral': 3, carré: 4, 'pentagone régulier': 5, 'hexagone régulier': 6, 'octogone régulier': 8, 'décagone régulier': 10 };
function convient(nom, trait) {
  const v = trait.map(([p, q]) => [q[0] - p[0], q[1] - p[1]]), long = w => Math.hypot(...w), angle = (a, b) => { const t = Math.round(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) * -180 / Math.PI * 1e6) / 1e6; return t; };
  const cotes = []; for (const w of v) { const d = cotes.at(-1); if (d && proche(angle(d, w), 0)) cotes[cotes.length - 1] = [d[0] + w[0], d[1] + w[1]]; else cotes.push(w); }
  const fin = v.reduce(([x, y], w) => [x + w[0], y + w[1]], [0, 0]), clos = proche(long(fin), 0); if (clos && cotes.length > 1 && proche(angle(cotes.at(-1), cotes[0]), 0)) { const d = cotes.pop(); cotes[0] = [cotes[0][0] + d[0], cotes[0][1] + d[1]]; }
  const L = cotes.map(long), T = cotes.slice(1).map((w, i) => angle(cotes[i], w)), pareils = (t, v = t[0]) => t.every(u => proche(u, v)), regulier = n => clos && cotes.length === n && pareils(L) && pareils(T, 360 / n), carre = t => convient('un carré', t);
  const net = nom.replace(/^une? (petit |grand )?/, ''); let m;
  if (REGULIERS[net]) return regulier(REGULIERS[net]);
  if ((m = net.match(/^polygone régulier à (\d+) côtés$/))) return regulier(+m[1]);
  if (net === 'rectangle') return clos && cotes.length === 4 && pareils(T, 90) && !pareils(L);
  if (net === 'parallélogramme') return clos && cotes.length === 4 && proche(L[0], L[2]) && proche(L[1], L[3]) && proche(T[0] + T[1], 180) && !proche(T[0], 90);
  if ((m = nom.match(/^(deux|trois|cinq) côtés d’un (carré|hexagone|rectangle|parallélogramme), une ligne ouverte$/))) return !clos && cotes.length === N[m[1]] && { carré: pareils(L) && pareils(T, 90), hexagone: pareils(L) && pareils(T, 60), rectangle: !pareils(L) && pareils(T, 90), parallélogramme: !pareils(L) && !proche(T[0], 90) }[m[2]];
  if (nom === 'une seule marche') return cotes.length === 2 && proche(Math.abs(T[0]), 90) && proche(cotes[0][1], 0);
  if ((m = nom.match(/^un escalier de (deux|trois) marches(?: qui (monte|descend))?$/))) return cotes.length === 2 * N[m[1]] && T.every((t, i) => proche(t, T[0] * (i % 2 ? -1 : 1)) && proche(Math.abs(t), 90)) && (!m[2] || (fin[1] > 0) === (m[2] === 'monte'));
  if (nom === 'un petit carré dont le côté du haut est prolongé vers la droite') return trait.length === 5 && carre(trait.slice(0, 4)) && proche(trait[4][0][0], 0) && proche(v[4][1], 0) && v[4][0] > v[0][0];
  if (nom === 'un segment, puis un petit carré au bout') return trait.length === 5 && carre(trait.slice(1)) && proche(v[0][1], 0) && v[0][0] > 0;
  if ((m = nom.match(/^(\d+) exemplaires de ce motif/))) { const k = trait.length / m[1], M = Array.from({ length: +m[1] }, (_, i) => trait.slice(i * k, i * k + k)); return Number.isInteger(k) && M.every(t => proche(Math.hypot(...t[0][0]), 0) && proche(Math.hypot(...t.at(-1)[1]), 0)) && M.slice(1).every((t, i) => proche(angle(v[i * k], v[i * k + k]), 360 / m[1])); }
  return false;
}

/* Façons de mal lire un script : transformations de la liste d'instructions. */
const change = (s, f) => s.flatMap(i => { const r = f(i); if (r) return r; return i[0] === 'repeter' || i[0] === 'jusqua' ? [[i[0], i[1], change(i[2], f)]] : i[0] === 'si' ? [['si', i[1], change(i[2], f), ...(i[3] ? [change(i[3], f)] : [])]] : [i]; });
const passages = d => s => change(s, i => i[0] === 'repeter' && [['repeter', i[1] + d, i[2]]]);
const uneFois = s => change(s, i => (i[0] === 'repeter' || i[0] === 'jusqua') && i[2]);
const separer = s => change(s, i => i[0] === 'repeter' && i[2].map(j => ['repeter', i[1], [j]]));
const retourner = s => change(s, i => i[0] === 'repeter' && [['repeter', i[1], [...i[2]].reverse()]]);
const sansDepart = s => { let vu = false; return change(s, i => { if (i[0] === 'mettre' && !vu) { vu = true; return [['mettre', i[1], 0]]; } }); };
const avaler = s => { const k = s.findIndex(i => i[0] === 'repeter'); return [...s.slice(0, k), ['repeter', s[k][1], [...s[k][2], s[k + 1]]], ...s.slice(k + 2)]; };
const avalerDepart = s => { const k = s.findIndex(i => i[0] === 'repeter'), [, v, a] = s[k - 1]; return [...s.slice(0, k - 1), ['mettre', v, 0], ['repeter', s[k][1], [['ajouter', v, a], ...s[k][2]]], ...s.slice(k + 1)]; };
const oublier = k => s => s.filter((_, i) => i !== (k < 0 ? s.length + k : k));
/* Remplace une opération par une autre dans toutes les expressions. */
const ops = (de, vers) => s => JSON.parse(JSON.stringify(s), (k, v) => (Array.isArray(v) && v[0] === de && v.length === 3 ? [vers, v[1], v[2]] : v));
const contraire = s => change(s, i => i[0] === 'si' && [['si', i[1], i[3] || [], i[2]]]);
const large = s => JSON.parse(JSON.stringify(s), (k, v) => (Array.isArray(v) && (v[0] === '>' || v[0] === '<') && typeof v[2] === 'number' ? [v[0], v[1], v[2] + (v[0] === '>' ? -.5 : .5)] : v));
const tournerAutrement = s => change(s, i => (i[0] === 'droite' ? [['gauche', i[1]]] : i[0] === 'gauche' ? [['droite', i[1]]] : null));

const quelques = [3, -2, 7, 1.5];
export function verifieScript(nom, o, ctx, err) {
  const { Q, txtQ, evaluer, analyser, tortue } = ctx, F = o.fig, S = F.s, E = (m, x) => err(nom, m, { q: o.q, s: S, ...x }), nombre = v => (typeof v === 'number' ? v : Q.de(v).v);
  const rep = m => (o.q.match(/répond \$(-?\d+)\$/) ? +o.q.match(/répond \$(-?\d+)\$/)[1] : undefined), base = { def: F.def, reponse: rep() };
  const run = (s, p = {}) => { try { return executer(s, { ...base, ...p }); } catch (e) { return { dit: [NaN], v: {}, trait: [], x: NaN, y: NaN, raté: e.message }; } };
  /* f : une façon de mal lire. Toutes sont préparées, même celles qui n'ont pas de sens pour ce script : elles donnent alors NaN. */
  const mal = f => { try { return f(S); } catch (e) { return [['dire', NaN]]; } }, dit = (f, p) => run(f ? mal(f) : S, p).dit.at(-1), R = o.type === 'gabarit' ? o.champs.map(c => c.rep.v) : o.type === 'num' ? o.rep.v : null;
  const etat = run(S, { trou: R, tirage: 1, reponse: base.reponse ?? 1 }); if (etat.raté && o.type !== 'expr') E('script inexécutable : ' + etat.raté);
  /* Le dessin du jeu (tortue) et l'interpréteur doivent tracer la même chose. */
  for (const d of F.dessins || []) { const p = tortue(d.s, F.def).p.map(([x, y]) => [x, -y]), t = p.slice(1).map((b, i) => [p[i], b]); if (segments(t) !== segments(run(d.s).trait)) E('dessin différent du script', d); }
  for (const d of F.dessins || []) if (!convient(d.dit, run(d.s).trait)) E('la description ne convient pas au dessin', d);
  for (const [t, r] of [[o.q, /doit tracer (un .+?)(?:, en un seul tour| de périmètre)/], [o.e, /La figure est (un .+?)\./]]) { const m = t.match(r); if (m && m[1] !== 'un polygone régulier' && !convient(m[1], etat.trait)) E(`le script ne trace pas ${m[1]}`); }
  const juste = v => { if (!egaux(v, R)) E('le script ne donne pas la réponse attendue', { obtenu: v, attendu: R }); };
  const poly = s => x => dit(s, { reponse: x });
  let regles = [];

  if (nom === 'scr.polygone' || nom === 'scr.motif' && F.dessins) {
    const L = S.find(i => i[0] === 'repeter'), [, n, [prem, tour]] = L, m = +(o.q.match(/périmètre \$(\d+)\$/) || [])[1];
    if (!proche(etat.x, 0) || !proche(etat.y, 0)) E('figure non fermée');
    if (!proche(etat.tours, nom === 'scr.motif' ? 360 * (n + 1) : 360)) E('le lutin ne fait pas un seul tour', { tours: etat.tours });
    if (nom === 'scr.polygone' && new Set(etat.trait.map(String)).size !== etat.avances) E('traits repassés');
    if (F.dessins && segments(run(F.dessins[0].s).trait) !== segments(etat.trait)) E('la figure montrée n’est pas celle du script complété');
    if (m && !proche(etat.trait.reduce((s, [a, b]) => s + Math.hypot(a[0] - b[0], a[1] - b[1]), 0), 10 * m)) E('périmètre faux');
    const a = tour[1], N = n === '…' ? 360 / a : n, k = nom === 'scr.motif' ? F.def[1][0][1] : 0, c = m / N;
    regles = nom === 'scr.motif' ? [[/pour tracer/, F.def[1][0][2][1][1]], [/superposés/, 360], [/180 \\div/, 180 / n], [/a été partagé en/, 360 / (n * k)], [/nombre de motifs/, n]]
      : [[/angle de la figure/, 180 - 360 / N], [/tour complet : le lutin/, 360], [/180 \\div/, 180 / N], [/angles droits, comme/, 90], [/est le nombre de côtés/, N], [/somme des angles/, 180 * (N - 2)],
        [/nombre de virages\.$/, a], [/manque le dernier côté/, N - 1], [/repasse sur/, N + 1], [/dont les angles mesurent/, 360 / (180 - a)], [/demi-tour/, 180 / a],
        [/1 cm correspond à 10 pas\.$/, c], [/périmètre entier, en pas/, 10 * m], [/périmètre en centimètres/, m], [/divisée par 10/, c / 10]];
  } else if (nom === 'scr.motif') {
    const n = S.at(-1)[1], m = F.def[1][0][1]; juste(etat.avances);
    regles = [[/pour un seul motif/, run([['bloc', F.def[0]]]).avances], [/est le nombre de motifs/, n], [/ont été ajoutés/, n + m], [/écrite qu’une fois/, 1], [/longueur totale/, etat.trait.length * 40]];
  } else if (nom === 'scr.figure') {
    const vues = F.dessins.map(d => segments(run(d.s).trait)), vrai = segments(etat.trait), num = vues.indexOf(vrai) + 1;
    if (o.o[0] !== `Figure ${num}` || new Set(vues).size !== 4) E('figure attendue', { num, o: o.o }); vu(nom, F.dessins[num - 1].dit); return;
  } else if (nom === 'scr.deplacement') {
    juste([etat.x, etat.y]); const [, [, x0, y0], ...reste] = S, fin = f => { const m = run(mal(f)); return [m.x, m.y]; }, [dx, dy] = S[2][0] === 'repeter' ? S[2][2].map(i => i[1]) : [];
    regles = [[/seul passage/, fin(uneFois)], [/déplacement total/, [etat.x - x0, etat.y - y0]], [/Il en manque un/, fin(passages(-1))], [/passage de trop/, fin(passages(1))], [/la seconde est répétée/, fin(s => change(s, i => i[0] === 'repeter' && [['repeter', i[1], [i[2][0]]], i[2][1]]))],
      [/ne remplace pas/, [dx, dy]], [/échangées/, [etat.y, etat.x]], [/Il repart donc/, fin(tournerAutrement)], [/virage est oublié/, fin(s => change(s, i => ['droite', 'gauche'].includes(i[0]) && []))], [/orientation \$0\$ est vers le haut/, fin(s => change(s, i => i[0] === 'orienter' && [['orienter', 90 - i[1]]]))], [/avant le virage/, fin(oublier(-1))]];
  } else if (nom === 'scr.affectation') {
    juste(dit()); const M = S.filter(i => i[0] === 'mettre' || i[0] === 'ajouter'), [m1, m2, m3, m4] = M;
    regles = [[/recalculée après/, dit(s => [s[0], m1, m3, m2, s.at(-1)])], [/C'est la valeur de « .* » à la fin/, run(S).v[m1[1]]], [/première valeur de/, o.q && /remplacée/.test(o.pieges.map(p => p[1]).join()) ? [m1[2], m2[2]] : m1[2]], [/Il manque la valeur/, Array.isArray(m2[2]) ? m2[2][2] : NaN],
      [/Tout a été ajouté/, dit(s => change(s, i => i === m3 && [['ajouter', m3[1], m3[2]]]))], [/a été oubliée/, dit(s => s.filter(i => i !== m3))], [/Il reste une instruction/, dit(s => s.filter(i => i !== m4))], [/ne remplace pas la valeur/, dit(s => change(s, i => i === m4 && [['mettre', m4[1], m4[2]]]))], [/avant le second/, dit(s => [...s.slice(0, 3), s.at(-1)])],
      [/avec l'ancienne valeur/, dit(s => s.filter(i => i !== m3))]].map(([r, v]) => (Array.isArray(v) ? [r, ...v] : [r, v]));
  } else if (nom === 'scr.boucle') {
    juste(dit()); const apres = S.at(-2)[0] === 'ajouter' && S.at(-3)[0] === 'repeter';
    regles = [[/est avant la boucle/, dit(avalerDepart)], [/valeur de départ, .* oubliée/, S.find(i => i[0] === 'repeter')[2][0][0] === 'mettre' ? dit(s => change(s, i => i[0] === 'mettre' && typeof i[2] === 'number' && [['mettre', i[1], 1]])) : dit(sansDepart)], [/ne remplace pas/, dit(s => change(s, i => i[0] === 'ajouter' && [['mettre', i[1], i[2]]]))], [/ajouté \$1\$/, dit(s => change(s, i => i[0] === 'ajouter' && [['ajouter', i[1], 1]]))],
      [/pas multiplier par/, dit(s => { const n = s[2][1], [, v, [, , k]] = s[2][2][0]; return [s[0], s[1], ['mettre', v, ['*', v, n * k]], s[3]]; })], [/pas une addition/, dit(ops('*', '+'))], [/a été répétée \d fois, puis/, dit(separer)], [/dans la boucle, elle aussi/, dit(s => [s[0], s[1], ['repeter', s[2][1], [s[2][2][0]]], s[2][2][1], s[3]])], [/ont été échangées/, dit(retourner)],
      [/après la boucle, pas dedans/, apres ? dit(avaler) : NaN], [/Il reste une instruction après/, dit(oublier(-2))], [/qu'une fois\. La boucle/, dit(uneFois)], [/Il en manque un/, dit(passages(-1))], [/passage de trop/, dit(passages(1))]];
  } else if (nom === 'scr.jusqua') {
    const compte = /Combien de fois/.test(o.q), [, v, a] = S[1], [, [, , M], corps] = S[2], j = etat.passages; juste(compte ? j : dit());
    const apres = n => dit(s => [s[0], s[1], ['repeter', n, corps], s.at(-1)]), k = corps[0][2];
    regles = [[/encore un passage/, compte ? j - 1 : apres(j - 1)], [/départ a été comptée/, j + 1], [/C'est la valeur de/, dit()], [/nombre de la condition|ne prend pas la valeur/, M], [/combien de fois .* il y a/, M / k], [/est bien plus grand/, M + 1], [/passage de trop/, apres(j + 1)], [/n'est pas vraie au départ/, a], [/qu’une fois/, dit(uneFois)]];
  } else if (nom === 'scr.si' && o.type === 'qcm') {
    if (o.o[0] !== `« ${dit()} »`) E('parole attendue', { dit: dit() }); const [, , oui, non] = S[2]; if (o.o[1] !== `« ${dit(contraire)} »` || o.o[2] !== `« ${oui[0][1].t} », puis « ${non[0][1].t} »`) E('propositions', o.o); return;
  } else if (nom === 'scr.si') {
    juste(dit()); const deux = S.filter(i => i[0] === 'si').length === 2, v = S[2][1], sans = f => s => { let k = 0; return change(s, i => i[0] === 'si' && f(k++, i)); };
    regles = deux ? [[/second « si » est testé/, dit(sans(k => k === 1 && []))], [/première instruction est exécutée/, dit(sans((k, i) => (k ? i[2] : [])))], [/Aucune des deux/, dit(sans(() => []))], [/Seul \$\d+\$ a été/, dit(s => change(s, i => i[0] === 'ajouter' && [['ajouter', i[1], 2 * i[2]]]).filter((i, k, t) => i[0] !== 'si' || k === t.findIndex(j => j[0] === 'si')))]]
      : [[/placée dans le « si »/, dit(contraire)], [/après le bloc/, dit(s => s.filter(i => i[0] !== 'mettre' || i[2] === 'réponse'))], [/Seul \$\d+\$ a été/, dit(s => change(s, i => i[0] === 'ajouter' && [['ajouter', i[1], i[2] * S.at(-2)[2][2]]]).filter(i => i[0] !== 'mettre' || i[2] === 'réponse'))], [/revient à soustraire/, dit(s => change(s, i => i[0] === 'ajouter' && [['ajouter', i[1], -i[2]]]))]];
  } else if (nom === 'scr.calcul') {
    const f = o.type === 'expr' ? null : dit(null, { trou: R }), corps = S.slice(2), N = corps.length;
    if (/Par quel nombre/.test(o.q)) {
      const [k, b] = [...o.q.matchAll(/(?:Soustraire|par) (\d+)/g)].map(m => +m[1]); if (!quelques.every(x => proche(dit(null, { reponse: x, trou: R }), (x - k) * b))) E('le script complété ne suit pas le programme');
      regles = [[/au lieu de/, k], [/par lequel on multiplie/, b], [/qu'il faut traduire/, -b]];
    } else {
      if (o.type === 'num') juste(f); else if (!quelques.every(x => proche(poly()(x), evaluer(analyser(o.rep), Q.lire(String(x))).v))) E('expression fausse');
      const c = N > 1 ? corps : [], imbrique = corps[0][0] === 'dire', ab = N === 3 && corps[0][1] === 'A', n4 = N === 4, [, , e0] = corps[0], K = n4 ? corps[2][2][2] : 0, B = imbrique ? corps[0][1][2] : 0, A0 = imbrique ? corps[0][1][1][2] : e0[2];
      const g = (h, x = undefined) => (o.type === 'expr' ? h : h(base.reponse));
      const T = n4 ? { b: corps[0][2][2], d: corps[1][2] } : {};
      const t = ab ? { a: corps[0][2][2], k: corps[1][2][2] } : {};
      regles = n4 ? [[/premier terme/, x => x * T.b * K + T.d], [/Seul \$/, x => x * T.b + T.d * K], [/Il manque la dernière multiplication/, x => dit(oublier(-2), { reponse: x })], [/ajouté après la multiplication/, x => (x + T.d) * T.b * K]]
        : imbrique ? [[/sans parenthèses/, x => x + A0 * B], [/Seul le nombre de départ/, x => x * B + A0], [/Il manque la multiplication/, x => x + A0], [/pas une addition/, x => dit(ops('*', '+'), { reponse: x })]]
          : ab ? [[/deux produits/, x => x * x - t.a * t.k], [/Le dernier produit/, x => (x + t.a) * (x - t.k) + 2 * t.a * t.k], [/a le mauvais signe/, x => (x - t.a) * (x + t.k)], [/l'un des deux est négatif/, x => x * x + (t.a + t.k) * x - t.a * t.k], [/ont été ajoutées/, x => dit(ops('*', '+'), { reponse: x })], [/C’est la valeur de « A »/, x => x + t.a], [/C’est la valeur de « B »/, x => x - t.k]]
            : [[/a été remplacée/, x => (x + A0) ** 2], [/Seul le nombre de départ/, x => x * x + A0], [/il manque\.$/, x => A0 * x], [/pas une addition/, x => dit(ops('*', '+'), { reponse: x })], [/Il manque la dernière étape/, x => dit(oublier(-2), { reponse: x })]];
      regles = regles.map(([r, h]) => [r, g(h)]);
    }
  } else if (nom === 'scr.hasard') {
    const [, min, max] = S[1][2], V = Array.from({ length: max - min + 1 }, (_, i) => min + i), p = (mot, f) => V.filter(t => dit(f, { tirage: t }) === mot).length, g = p('Gagné'), n = V.length, k = S[2][1][2]; juste(g / n);
    regles = [[/compté parmi/, p('Gagné', large) / n], [/dise « Perdu »/, p('Perdu') / n], [/le \$0\$ compte aussi/, g / (n - 1)], [/nombre de tirages gagnants\. Une/, g], [/deux résultats/, 1 / 2], [/le nombre à tirer/, k / n], [/tirer un nombre donné/, 1 / n]];
  } else if (nom === 'scr.compteur') {
    juste(dit()); const un = i => (i[0] === 'ajouter' && i[1] === 'total' ? [['ajouter', 'total', 1]] : null), i = etat.v.i, pas = S[3][2][1][2];
    regles = [[/ajouté 1 à chaque/, dit(s => change(s, un))], [/valeur de « i » à la fin/, i], [/dernier nombre ajouté/, i - pas], [/en trop/, dit(s => [...s.slice(0, -1), ['ajouter', 'total', 'i'], s.at(-1)])], [/manque le dernier passage/, dit(passages(-1))], [/augmentée avant/, dit(retourner)]];
  } else if (nom === 'scr.echange') {
    const fin = f => { const v = run(mal(f)).v; return [v.A, v.B]; }, a = S[1][2], b = S[2][2]; juste([etat.v.A, etat.v.B]);
    regles = [[/ne sont pas échangées/, [b, a]], [/a été oubliée/, fin(s => s.filter(i => i[1] !== 'A' || i[2] !== 'B'))], [/sens est inversé/, fin(s => change(s, i => i[0] === 'mettre' && typeof i[2] === 'string' && [['mettre', i[2], i[1]]]))], [/valeurs de départ/, [a, b]], [/n'est pas perdue/, [b, b]], [/Il reste une instruction/, fin(oublier(-1))], [/à ce moment-là/, [a + b, a - b]]];
  } else return err(nom, 'script sans relecture (scripts.mjs)');

  for (const [v, t] of o.pieges) {
    const r = regles.find(([m]) => m.test(t)); if (!r) { E('texte sans démarche connue', { t }); continue; }
    const ok = r.slice(1).some(a => (typeof a === 'function' ? quelques.every(x => proche(evaluer(analyser(v), Q.lire(String(x))).v, a(x))) : egaux(Array.isArray(a) ? v.map(nombre) : nombre(v), a)));
    if (!ok) E('la démarche décrite ne donne pas cette réponse', { t, v: Array.isArray(v) ? v.map(nombre) : typeof v === 'string' ? v : nombre(v), refait: r.slice(1).map(String) }); else vu(nom, String(r[0]));
  }
}
function vu(nom, x) { (vus[nom] ||= new Set()).add(x); }

/* Questions de cours : ce qu'elles affirment du script affiché, constaté en l'exécutant. */
const ferme = M => proche(M.x, 0) && proche(M.y, 0), avec = (s, a, b) => JSON.parse(JSON.stringify(s), (k, v) => (v === a ? b : v)), cotes = M => new Set(M.trait.map(t => JSON.stringify(t))).size;
const CONSTATS = [
  [/^Ce script trace un triangle équilatéral/, (s, q) => ferme(executer(s)) === q.rep && ferme(executer(avec(s, 60, 120)))],
  [/retrouvé sa position et sa direction/, (s, q) => { const M = executer(s); return (ferme(M) && M.cap % 360 === 90) === q.rep; }],
  [/simule 100 lancers/, (s, q) => { const n = executer(s, { tirage: 1 }).dit[0]; return (n === 50) === q.rep && n === 100 && executer(s, { tirage: 2 }).dit[0] === 0; }],
  [/^Emma voulait/, s => { const [bon, six, demi, long] = [[60, 120], [3, 6], [60, 180], [50, 60]].map(([a, b]) => executer(avec(s, a, b))); return ferme(bon) && cotes(bon) === 3 && ferme(six) && cotes(six) === 6 && demi.trait.every(t => proche(t[0][1], 0) && proche(t[1][1], 0)) && !ferme(long); }],
  [/on échange les deux instructions/, s => { const a = executer(s), b = executer(retourner(s)); return ferme(b) && cotes(b) === 4 && !egaux(b.trait[0][1], a.trait[0][1]) && b.trait.every(([p, q]) => proche(Math.hypot(p[0] - q[0], p[1] - q[1]), 50)); }]
];
export function verifieConstat(q, err) {
  const c = CONSTATS.find(([r]) => r.test(q.q)); if (!c) return err('aucun constat prévu pour ce script (CONSTATS, scripts.mjs)');
  try { if (!c[1](q.fig.s, q)) err('le script ne fait pas ce que dit la question'); } catch (e) { err('script inexécutable : ' + e.message); }
}
