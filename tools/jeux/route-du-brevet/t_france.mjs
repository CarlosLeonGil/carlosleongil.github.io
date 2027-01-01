// Univers « France » : chaque lieu a sa date, son texte, ses deux dessins, sa page et sa figure ; la frise est chronologique.
import fs from 'node:fs'; import vm from 'node:vm';
const lire = f => fs.readFileSync(new URL(`../../../assets/jeux/route-du-brevet/${f}.js`, import.meta.url), 'utf8');
const ctx = { console }; vm.createContext(ctx);
/* Le moteur n'est pas chargé : seules ses quelques aides de dessin et d'écriture sont remplacées. */
vm.runInContext(['noyau', 'generateurs', 'mondes', 'univers/france/textes'].map(lire).join('\n') + `
;(() => { const etape = id => MONDES.flatMap(m => m.etapes.map(e => ({ monde: m.id, ...e }))).find(e => e.id === id), f1 = x => Math.round(x * 10) / 10, txtSVG = s => String(s); let afficherJournal = () => {};
${lire('univers/france/dessins')}\n${lire('univers/france/carnet')}
Object.assign(globalThis, { MONDES, UNIVERS, FRANCE, SOBRE, DESSINS, PAGES, CROQUIS, ORDRE_PAGES, dessin }); })();`, ctx);
const { MONDES, UNIVERS, FRANCE, SOBRE, DESSINS, PAGES, CROQUIS, ORDRE_PAGES, dessin } = ctx;
let err = 0; const E = (...a) => { err++; console.log('ERREUR', ...a); };
const svg = (s, ou) => { if (/NaN|undefined|null/.test(s)) E(ou, 'valeur absente dans le dessin'); const o = (s.match(/<g[ >]/g) || []).length, f = (s.match(/<\/g>/g) || []).length; if (o !== f) E(ou, 'groupes mal fermés', o, f); };
const texte = (s, ou, max) => {
  if (typeof s !== 'string' || !s) return E(ou, 'texte absent');
  if (s.length > max) E(ou, `texte trop long (${s.length} signes, ${max} au plus)`);
  if (/am[ée]ricain/i.test(s)) E(ou, 'écrire « états-unien »', s);
  if (/ {2}|\s$|—/.test(s)) E(ou, 'espace ou tiret à revoir', s);
};
let an = 0; const lieux = [];
for (const m of MONDES) {
  const F = FRANCE.mondes[m.id]; if (!F) { E(m.id, 'chapitre sans dates'); continue; }
  if (!FRANCE.lieux[F.embleme]) E(m.id, 'emblème inconnu', F.embleme);
  texte(m.lieux.france.recit, m.id, 260); texte(m.defi.france.recit, 'defi:' + m.id, 260);
  for (const id of [...m.etapes.map(e => e.id), 'defi:' + m.id]) {
    lieux.push(id); const L = FRANCE.lieux[id]; if (!L) { E(id, 'sans date'); continue; }
    if (L.an <= an) E(id, `la frise recule : ${L.an} après ${an}`); an = L.an;
    if (L.an < F.de || L.an > F.a || L.an < F.axe[0] || L.an > F.axe[1]) E(id, 'date hors du chapitre', L.an);
    const e = m.etapes.find(x => x.id === id); if (e) texte(e.lieux.france.recit, id, 260);
  }
}
lieux.push('finale');
for (const id of lieux) {
  const L = FRANCE.lieux[id], P = PAGES[id]; if (!L || !L.ville || !L.regne || !(L.en && L.en.length === 2)) E(id, 'lieu incomplet');
  if (!DESSINS[id]) E(id, 'sans dessin'); else for (const c of ['a', 'b']) svg(dessin(id, c), `${id} ${c}`);
  if (!P) { E(id, 'sans page'); continue; }
  texte(P.titre, id, 60); texte(P.idee, id, 60); texte(P.epoque, id, 340); texte(P.maths, id, 340); texte(P.source, id, 120);
  if (!CROQUIS[id]) E(id, 'sans figure'); else svg(CROQUIS[id](), `${id} figure`);
}
if (ORDRE_PAGES.join() !== lieux.join()) E('ordre des pages');
FRANCE.periodes.forEach(([a, b, nom], i, T) => { if (b <= a || (i && T[i - 1][1] !== a)) E('période', nom, 'mal placée'); });
/* Étapes sobres : les mêmes clés, avec d'autres mots. */
const jeu = ['vie', 'vies', 'uneVie', 'bravo', 'rate', 'echecTitre', 'echec'], u = UNIVERS.france, gai = jeu.map(k => JSON.stringify(u[k])); SOBRE.actif = true;
jeu.forEach((k, i) => { const s = JSON.stringify(u[k]); if (!s || s === gai[i]) E('texte sobre', k); if (/lanterne|ballon/i.test(s)) E('texte sobre festif', k, s); });
console.log(`${lieux.length} lieux, ${ORDRE_PAGES.length} doubles pages, ${FRANCE.periodes.length} périodes.`);
if (err) { console.log(`${err} erreur(s)`); process.exit(1); } console.log('Univers France : tout est bon.');
