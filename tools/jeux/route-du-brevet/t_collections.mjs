// Vérifie les collections (assets/jeux/route-du-brevet/collections/) : un objet complet par étape et par ambiance, des dessins
// valides dans leurs trois états, et chaque nombre cité dans un texte, recalculé ici.
import fs from 'node:fs'; import vm from 'node:vm';
const lire = f => fs.readFileSync(new URL(`../../../assets/jeux/route-du-brevet/${f}.js`, import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(['noyau', 'generateurs', 'mondes', 'collections/dessin', 'collections/archipel', 'collections/galaxie'].map(lire).join('\n') + ';Object.assign(globalThis,{MONDES,A:COLLECTION_ARCHIPEL,G:COLLECTION_GALAXIE});', ctx);
const { MONDES, A: { objets: PIERRES, dessin: dessinPierre, ensemble: couronne }, G: { objets: SEGMENTS, dessin: dessinSegment, ensemble: miroir } } = ctx, ids = MONDES.flatMap(m => m.etapes.map(e => e.id));
let ok = 0, ko = 0; const vrai = (nom, x) => { if (x) ok++; else { ko++; console.log('ÉCHEC', nom); } };
const propre = s => !/NaN|undefined|Infinity|null/.test(s) && (s.match(/<g[ >]/g) || []).length === (s.match(/<\/g>/g) || []).length;

for (const [nom, objets, dessin, ensemble] of [['pierres', PIERRES, dessinPierre, couronne], ['segments', SEGMENTS, dessinSegment, miroir]]) {
  vrai(`${nom} : une par étape, sans reste`, JSON.stringify(Object.keys(objets).sort()) === JSON.stringify([...ids].sort()));
  vrai(`${nom} : noms différents`, new Set(Object.values(objets).map(o => o.nom)).size === ids.length);
  for (const id of ids) {
    const o = objets[id];
    vrai(`${nom}, ${id} : texte et source`, o.texte.length > 60 && o.texte.length < 260 && o.source.length > 3);
    const etats = [0, 1, 2, 3].map(n => dessin(id, n).replace(/dc\d+/g, 'dc'));
    vrai(`${nom}, ${id} : dessins valides`, etats.every(propre)); vrai(`${nom}, ${id} : quatre aspects différents`, new Set(etats).size === 4);
  }
  const mondes = MONDES.map(m => ({ id: m.id, etapes: m.etapes.map(e => e.id), relique: false, glyphe: '' })), vus = new Set();
  vrai(`${nom} : ensemble valide`, propre(ensemble(mondes, id => { vus.add(id); return 3; }))); vrai(`${nom} : une place par étape dans l'ensemble`, vus.size === ids.length);
}
const dit = (objets, id, ...morceaux) => morceaux.forEach(m => vrai(`${id} : « ${m} »`, objets[id].texte.includes(m)));
dit(PIERRES, 'arithmetique', '91 = 7 × 13'); vrai('91', 7 * 13 === 91);
dit(PIERRES, 'scratch', '32 768 = 2¹⁵'); vrai('2^15', 2 ** 15 === 32768);
dit(PIERRES, 'pourcentages', '20 %', '10 g', '2 g'); vrai('opale', .2 * 10 === 2);
dit(PIERRES, 'agrandissements', '11 m', '11 cm', 'multipliée par 100', '1 000 000'); vrai('sélénite', 1100 / 11 === 100 && 100 ** 3 === 1e6);
dit(SEGMENTS, 'relatifs', '430 − (−180) = 610'); vrai('Mercure', 430 + 180 === 610);
dit(SEGMENTS, 'fractions', '1/2', '1/4'); vrai('lunes', 2 / 4 === 1 / 2);
dit(SEGMENTS, 'puissances', '2,59 × 10¹⁰'); vrai('un jour de lumière', Math.abs(299792.458 * 86400 / 2.59e10 - 1) < .001);
dit(SEGMENTS, 'arithmetique', '1 679 = 23 × 73'); vrai('1679', 23 * 73 === 1679 && [23, 73].every(p => ![2, 3, 5, 7].some(d => p % d === 0)));
dit(SEGMENTS, 'pythagore', '√32', '5,7 km'); vrai('LIGO', Math.hypot(4, 4).toFixed(1) === '5.7');
dit(SEGMENTS, 'agrandissements', '11³ = 1 331'); vrai('Jupiter', 11 ** 3 === 1331);
dit(SEGMENTS, 'trigonometrie', '0,314', 'dix-millième'); vrai('61 du Cygne', .314 / 3600 < 1e-4 && Math.round(3.2616 / .314) === 10);
// Le dessin du diamant porte les angles annoncés : on les mesure sur le contour dessiné.
{ const p = [...dessinPierre('trigonometrie', 2).matchAll(/<path d="M([^"]+?)Z"/g)].map(m => m[1].split('L').map(q => q.split(' ').map(Number)));
  const pts = p.flat(), g = pts.reduce((a, b) => (b[0] < a[0] ? b : a)), bas = pts.reduce((a, b) => (b[1] > a[1] ? b : a)), y = Math.min(...pts.filter(q => q[1] < g[1] && q[1] > -35).map(q => q[1])), haut = pts.filter(q => q[1] === y).reduce((a, b) => (b[0] < a[0] ? b : a));
  const angle = (a, b) => Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0])) * 180 / Math.PI;
  dit(PIERRES, 'trigonometrie', '34,5°', '40,75°'); vrai('couronne à 34,5°', Math.abs(angle(g, haut) - 34.5) < .1); vrai('culasse à 40,75°', Math.abs(angle(g, bas) - 40.75) < .1); }
console.log(`Collections : ${ok} contrôles réussis, ${ko} échec${ko > 1 ? 's' : ''}.`); process.exit(ko ? 1 : 0);
