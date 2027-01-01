// Vérifie les codes de sauvegarde (partie/) : aller et retour, fautes de copie, ordre des champs, réunion de deux parties.
import fs from 'node:fs'; import vm from 'node:vm';
const lire = f => fs.readFileSync(new URL(`../../../assets/jeux/route-du-brevet/${f}.js`, import.meta.url), 'utf8');
const ctx = { TextEncoder }; vm.createContext(ctx);
vm.runInContext(['noyau', 'generateurs', 'mondes', 'situations', 'etat', 'partie/ordre', 'partie/codes', 'partie/qr'].map(lire).join('\n') +
  ';Object.assign(globalThis,{MONDES,RAISONNEMENTS,UNIVERS,ETAT0,validerEtat,ORDRE,codeCourt,codeLong,lireCode,reunir,isoLocal,CODE_BOITES,ALPHABET,emballer,deballer,qrCarres});', ctx);
const { MONDES, RAISONNEMENTS, UNIVERS, ETAT0, validerEtat, ORDRE, codeCourt, codeLong, lireCode, reunir, isoLocal, CODE_BOITES, ALPHABET, emballer, deballer, qrCarres } = ctx;
const JOUR = 864e5, t = Date.parse('2027-03-10T18:00:00'), auj = isoLocal(t);
let ok = 0, ko = 0; const vrai = (nom, x, detail = '') => { if (x) ok++; else { ko++; console.log('ÉCHEC', nom, detail); } };
const egal = (nom, a, b) => vrai(nom, JSON.stringify(a) === JSON.stringify(b), `\n  obtenu  ${JSON.stringify(a)}\n  attendu ${JSON.stringify(b)}`);
const motif = f => { try { f(); return 'aucun'; } catch (e) { return e.motif || String(e); } };
let h = 7; const alea = n => { h = Math.imul(h, 48271) >>> 0; h %= 2147483647; return h % n; };

// L'ordre des champs couvre le jeu, sans doublon. Il ne fait que s'allonger : le début, déjà dans des cahiers, est figé ici.
const etapes = MONDES.flatMap(m => m.etapes);
const resultats = [...etapes.map(e => 'e:' + e.id), ...MONDES.map(m => 'm:' + m.id), ...RAISONNEMENTS.map(s => 'r:' + s.id)];
const suivis = [...new Set(etapes.flatMap(e => (e.items || []).map(it => it.gen || `${it.horsPlan ? 'plus' : 'fixe'}:${e.id}:${it.id}`)))];
for (const [nom, jeu, ordre] of [['resultats', resultats, ORDRE.resultats], ['suivis', suivis, ORDRE.suivis]]) {
  const manque = jeu.filter(x => !ordre.includes(x)); vrai(`ordre.js, ${nom} : à ajouter à la fin`, !manque.length, manque.join(' '));
  egal(`ordre.js, ${nom} : sans doublon`, new Set(ordre).size, ordre.length);
}
const empreinte = l => { let x = 0x811C9DC5; for (const c of l.join(' ')) x = Math.imul(x ^ c.charCodeAt(0), 0x01000193); return x >>> 0; };
egal('ordre.js : le début ne change jamais (28 résultats, 269 suivis)', [empreinte(ORDRE.resultats.slice(0, 28)), empreinte(ORDRE.suivis.slice(0, 269))], [2565796239, 369491199]);
const src = lire('m1-base').match(/INTERVALLES = (\[[^\]]+\])/)[1]; egal('mêmes intervalles que le moteur', CODE_BOITES, JSON.parse(src));

// Aller et retour sur des parties tirées au hasard, de vide à complète.
const partie = p => {
  const s = ETAT0(), tire = () => alea(100) < p;
  for (const e of etapes) if (tire()) { const n = 1 + alea(3); s.etapes[e.id] = { etoiles: n, meilleur: n + 2, essais: 1, faite: true }; }
  for (const m of MONDES) if (tire()) { const n = 1 + alea(3); s.mondes[m.id] = { etoiles: n, meilleur: n + 3, essais: 1, relique: true }; }
  for (const r of RAISONNEMENTS) if (tire()) s.raison[r.id] = { faite: true, date: t };
  for (const c of suivis) if (tire()) { const b = 1 + alea(5), n = [1, 2, 4, 8][alea(4)], ew = alea(5) / 4; s.comp[c] = { b, due: t + alea(CODE_BOITES[b] + 1) * JOUR - JOUR / 2, n, ok: Math.round(ew * n), der: t, dr: alea(2), ew }; }
  if (tire()) { const n = 1 + alea(9); s.finale = { essais: 1, meilleure: Math.round(200 * n / 9) / 10, faite: n > 4, annoncee: true, date: t }; }
  if (tire()) { s.serie = { n: 1 + alea(200), dernier: auj }; s.jour = { date: auj, bonnes: alea(6), n: 5 }; } else if (tire()) s.serie = { n: 3, dernier: '2027-03-01' };
  if (tire()) for (let i = 12; i > 0; i--) s.blancs.push({ t: Date.parse('2027-03-09T12:00:00') - i * 2 * JOUR, bonnes: alea(10), n: 9, tiers: false });
  return s;
};
let court = 0, long = 0;
for (let i = 0; i < 300; i++) {
  const s = partie([0, 5, 40, 80, 100][i % 5]), c = codeCourt(s, ORDRE), l = codeLong(s, ORDRE, t); court = Math.max(court, c.length); long = Math.max(long, l.length);
  const lu = lireCode(c, ORDRE, t), complet = reunir(ETAT0(), lireCode('https://exemple.org/x/#partie=' + l, ORDRE, t));
  for (const k of ['etapes', 'mondes', 'raison', 'serie', 'jour', 'finale']) { egal(`code court, ${k}`, reunir(ETAT0(), lu)[k], s[k]); egal(`lien, ${k}`, complet[k], s[k]); }
  egal('lien, brevets blancs', complet.blancs, s.blancs);
  for (const id in s.comp) { const a = complet.comp[id], b = s.comp[id]; vrai('lien, révision ' + id, a && a.b === b.b && a.n === b.n && a.dr === b.dr && a.ew === b.ew && a.ok === b.ok && Math.abs(a.due - b.due) < JOUR, JSON.stringify([a, b])); }
  egal('lien, nombre de révisions', Object.keys(complet.comp).length, Object.keys(s.comp).length);
  egal('partie reprise déjà saine', validerEtat(complet, { univers: Object.keys(UNIVERS), mondes: MONDES.map(m => m.id), t }), complet);
  egal('reprendre son propre code ne change rien', reunir(s, lireCode(l, ORDRE, t)), s);
  egal('le code repris redonne le même code', codeCourt(complet, ORDRE), c);
}
vrai('code court : vingt caractères au plus', court <= 20, court);

// Un résultat plus ancien n'efface rien ; les résultats se complètent.
const a = ETAT0(), b = ETAT0(); a.etapes.thales = { etoiles: 3, meilleur: 5, essais: 4, faite: true }; b.etapes.thales = { etoiles: 1, meilleur: 3, essais: 1, faite: true }; b.etapes.droites = { etoiles: 2, meilleur: 4, essais: 1, faite: true };
egal('réunion : le meilleur de chaque étape', reunir(a, lireCode(codeCourt(b, ORDRE), ORDRE, t)).etapes, { thales: a.etapes.thales, droites: b.etapes.droites });

// Ni nom ni réglages dans le code.
const nu = partie(60), habille = { ...nu, nom: 'Emmy', tiers: true, confort: true, chrono: true, univers: 'galaxie', blancs: nu.blancs.map(x => ({ ...x, tiers: true })) };
egal('nom, réglages et tiers-temps n’entrent pas dans le code', codeLong(habille, ORDRE, t), codeLong(nu, ORDRE, t));

// Fautes de copie : toute lettre changée et tout échange de voisines sont refusés ; écriture libre.
const c = codeCourt(partie(80), ORDRE);
for (let i = 0; i < c.length; i++) {
  for (const x of ALPHABET) if (x !== c[i]) egal('lettre fausse', motif(() => lireCode(c.slice(0, i) + x + c.slice(i + 1), ORDRE, t)), 'faute');
  if (i && c[i] !== c[i - 1]) egal('lettres échangées', motif(() => lireCode(c.slice(0, i - 1) + c[i] + c[i - 1] + c.slice(i + 1), ORDRE, t)), 'faute');
}
egal('minuscules, espaces et tirets acceptés', lireCode(' ' + c.toLowerCase().replace(/(.{4})/g, '$1 - '), ORDRE, t), lireCode(c, ORDRE, t));
egal('groupe oublié', motif(() => lireCode(c.slice(4), ORDRE, t)), 'faute'); egal('caractère oublié', motif(() => lireCode(c.slice(1), ORDRE, t)), 'longueur');
egal('zéro ou O', motif(() => lireCode('O' + c.slice(1), ORDRE, t)), 'lettres'); egal('vide', motif(() => lireCode('', ORDRE, t)), 'longueur');
egal('autre édition', motif(() => lireCode(codeCourt(a, { ...ORDRE, lettre: 'S' }), ORDRE, t)), 'edition');
// Le jeu grandit : un ancien code se lit toujours ; un code plus récent est refusé avec son motif.
const plusTard = { ...ORDRE, resultats: [...ORDRE.resultats, 'e:nouvelle'] }, neuf = ETAT0(); neuf.etapes.nouvelle = { etoiles: 2, meilleur: 4, essais: 1, faite: true };
egal('ancien code, jeu plus récent', lireCode(c, plusTard, t), lireCode(c, ORDRE, t)); egal('code récent, ancien jeu', motif(() => lireCode(codeCourt(neuf, plusTard), ORDRE, t)), 'recent');
// Date impossible : jamais dans l'avenir.
const futur = ETAT0(); futur.serie = { n: 4, dernier: '2027-05-01' }; egal('série datée de l’avenir ramenée à aujourd’hui', lireCode(codeCourt(futur, ORDRE), ORDRE, t).serie, { n: 4, dernier: auj });

const grille = qrCarres('https://carlosleongil.github.io/fr/jeux/route-du-brevet/#partie=', codeLong(partie(100), ORDRE, t));
vrai('QR code d’une partie complète', grille && grille.length <= 101, grille && grille.length);
console.log(`Codes de sauvegarde : ${ok} contrôles, ${ko} échec(s) ; code court ${court} caractères au plus, lien ${long}, QR code ${grille && grille.length} carrés.`);
process.exit(ko ? 1 : 0);
