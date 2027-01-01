// Vérifie la validation de la sauvegarde (etat.js) : une sauvegarde saine passe intacte, une sauvegarde abîmée devient saine.
import fs from 'node:fs'; import vm from 'node:vm';
const lire = f => fs.readFileSync(new URL(`../../../assets/jeux/route-du-brevet/${f}.js`, import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(['noyau', 'generateurs', 'mondes', 'etat'].map(lire).join('\n') + ';Object.assign(globalThis,{GEN,MONDES,UNIVERS,ETAT0,validerEtat});', ctx);
const { GEN, MONDES, UNIVERS, ETAT0, validerEtat } = ctx, t = Date.parse('2027-01-15T10:00:00Z'), JOUR = 864e5;
const V = x => validerEtat(x, { univers: Object.keys(UNIVERS), mondes: MONDES.map(m => m.id), t });
let ok = 0, ko = 0;
const egal = (nom, a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x === y) ok++; else { ko++; console.log('ÉCHEC', nom, '\n  obtenu ', x, '\n  attendu', y); } };

// Une sauvegarde saine, avec toutes les étapes, tous les mondes et toutes les compétences, ne perd rien.
const etapes = MONDES.flatMap(m => m.etapes);
const plein = { ...ETAT0(), univers: 'galaxie', nom: 'Zoé d’Île-de-Ré', son: false, chrono: true, confort: true, tiers: true, clavierAppareil: true, anime: false,
  etapes: Object.fromEntries(etapes.map(e => [e.id, { etoiles: 3, meilleur: 5, essais: 4, faite: true }])),
  mondes: Object.fromEntries(MONDES.map(m => [m.id, { etoiles: 2, meilleur: 5, essais: 1, relique: true }])),
  comp: Object.fromEntries([...Object.keys(GEN), ...etapes.flatMap(e => ['fixe:' + e.id, ...(e.items || []).filter(it => !it.gen).map(it => `${it.horsPlan ? 'plus' : 'fixe'}:${e.id}:${it.id}`)])].map(c => [c, { b: 5, due: t + 30 * JOUR, n: 7, ok: 6, der: t - 5, dr: 0, ew: .8125 }])),
  raison: { bougie: { faite: true, date: t - 3 * JOUR }, phare: { faite: true, date: t } },
  finale: { essais: 2, meilleure: 17.8, faite: true, annoncee: true, date: t - JOUR },
  blancs: Array.from({ length: 12 }, (_, i) => ({ t: t - i, bonnes: i % 10, n: 9, tiers: i % 2 === 0 })),
  jour: { date: '2027-01-15', bonnes: 4, n: 5 }, serie: { n: 12, dernier: '2027-01-15' },
  position: 'defi:nombres', positions: { nombres: 'defi:nombres', geometrie: 'thales' }, vue: 'geometrie', vu: true };
egal('sauvegarde saine conservée', V(JSON.parse(JSON.stringify(plein))), plein);
egal('champs de départ tous connus', V(ETAT0()), ETAT0());
egal('validation stable', V(V(plein)), V(plein));

// Rien d'exploitable : état de départ.
for (const x of [null, undefined, 0, 'texte', true, [], [1, 2], {}, { inconnu: 1 }]) egal('départ : ' + JSON.stringify(x), V(x), ETAT0());

// Chaque champ, remplacé par des valeurs absurdes, reprend une valeur saine sans toucher aux autres.
const ABSURDES = [null, 0, -1, 1e300, NaN, '', '<img src=x>', true, [], [null], {}, { a: null }, { toString: 1 }];
for (const cle of Object.keys(plein)) for (const x of ABSURDES) {
  const r = V({ ...plein, [cle]: x });
  for (const k of Object.keys(plein)) if (k !== cle) egal(`${cle} = ${JSON.stringify(x)} : ${k} intact`, r[k], plein[k]);
  egal(`${cle} = ${JSON.stringify(x)} : forme`, typeof r[cle] + Array.isArray(r[cle]), typeof plein[cle] + Array.isArray(plein[cle]));
}
// Bornes et cohérence.
egal('étoiles bornées', V({ etapes: { thales: { etoiles: 99, meilleur: '5', essais: -3, faite: 'oui' } } }).etapes, { thales: { etoiles: 3, meilleur: 0, essais: 0, faite: false } });
egal('clés mal formées écartées', V({ etapes: JSON.parse('{"__proto__":{"faite":true},"<b>":{},"thales":null}') }).etapes, {});
egal('compétence cohérente', V({ comp: { 'frac.somme': { b: 9, due: 1e18, n: 2, ok: 50, der: 1e18, dr: 3, ew: 7 } } }).comp, { 'frac.somme': { b: 5, due: t + 31 * JOUR, n: 2, ok: 2, der: t, dr: 1, ew: 1 } });
egal('note finale bornée', V({ finale: { meilleure: 5000, date: 1e300 } }).finale, { essais: 0, meilleure: 20, faite: false, annoncee: false, date: t });
egal('raisonnement : une mention et une date, jamais un texte', V({ raison: { bougie: { faite: 'oui', date: 1e300, texte: 'ma copie' }, phare: null } }).raison, { bougie: { faite: false, date: t } });
egal('brevets blancs impossibles écartés', V({ blancs: [null, 3, { t: 1, bonnes: 10, n: 9 }, { t: 1, bonnes: 0, n: 0 }, { t: 'x', bonnes: 1, n: 9 }, { t: 5, bonnes: '<img>', n: 9 }, { t: 5, bonnes: 6, n: 9, tiers: true, z: 1 }] }).blancs, [{ t: 5, bonnes: 6, n: 9, tiers: true }]);
egal('douze brevets blancs au plus', V({ blancs: Array.from({ length: 40 }, (_, i) => ({ t: i + 1, bonnes: 1, n: 9 })) }).blancs.map(b => b.t), Array.from({ length: 12 }, (_, i) => i + 29));
egal('date impossible', V({ jour: { date: '2027-13-45', bonnes: 3, n: 5 }, serie: { n: 4, dernier: 'hier' } }).serie, { n: 0, dernier: '' });
egal('nom', V({ nom: '\u0000Anna\n' + 'x'.repeat(60) }).nom, ('Anna' + 'x'.repeat(60)).slice(0, 28));
console.log(`Sauvegarde : ${ok} vérifications réussies, ${ko} échec(s).`);
process.exit(ko ? 1 : 0);
