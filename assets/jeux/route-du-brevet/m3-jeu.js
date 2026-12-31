/* ===================== La Route du Brevet · moteur 3/4 : parties, saisie, correction ===================== */

/* ---------- Compétences et répétition espacée (boîtes de Leitner) ---------- */
function niveauComp(c) {
  const s = suivi(c); if (!s || !s.n) return 'nouveau';
  if (!s.dr) return 'revoir';
  if (s.b >= 4) return 'auto';
  if (s.b >= 3) return 'maitrise';
  return 'cours';
}
/* Une bonne réponse fait monter d'une boîte seulement si la révision était due :
   réussir dix fois le même jour ne vaut pas une réussite espacée. Une réussite au second essai (rattrapee)
   compte pour moitié, et la question revient dès le lendemain. */
function noter(comp, ok, rattrapee = false) {
  if (!comp) return;
  const c = S.comp[comp] = Object.assign({ b: 0, due: 0, n: 0, ok: 0, der: 0, dr: 1, ew: 0 }, S.comp[comp]), t = Date.now();
  const valeur = !ok ? 0 : rattrapee ? .5 : 1; c.ew = c.n ? c.ew * .65 + valeur * .35 : valeur;
  c.n++; c.der = t; c.dr = ok ? 1 : 0;
  if (ok && !rattrapee) { c.ok++; if (c.b === 0 || t >= c.due) { c.b = Math.min(5, c.b + 1); c.due = t + INTERVALLES[c.b] * 864e5; } }
  else { c.b = 1; c.due = t + 20 * 3600e3; }
  sauver();
}
function poidsRevision(comp) {
  const c = S.comp[comp]; if (!c || !c.n) return 1.4;
  if (!c.dr) return 2.4;
  if (Date.now() >= c.due) return 1.8;
  return c.b >= 4 ? .5 : 1;
}

/* ---------- Tirage des questions ---------- */
const nouveauCtx = () => ({ vus: new Set(), compte: new Map() });
function tirerPondere(liste, poids) { const w = liste.map(poids), t = w.reduce((a, b) => a + b, 0); let x = Math.random() * t; for (let i = 0; i < liste.length; i++) { x -= w[i]; if (x <= 0) return liste[i]; } return liste[liste.length - 1]; }
const cleQ = q => `${q.q}|${q.o ? q.o.join('|') : ''}|${q.items ? q.items.map(x => x.tex).join('|') : ''}|${q.fig ? JSON.stringify(q.fig) : ''}`;
/* graine : le hasard de la question (calculs, ordre des propositions), à rejouer pour retrouver la même. */
function fabriquer(it, graine = Math.floor(Math.random() * 2 ** 32)) { const q = avecGraine(graine, () => assembler(it)); q.graine = graine; return q; }
function assembler(it) {
  let q;
  if (it.gen) q = GEN[it.gen]();
  else {
    const f = it.fixe; q = Object.assign({}, f); q.type = f.type || 'qcm';
    if (q.type === 'num') { q.rep = f.rep instanceof Q ? f.rep : evaluer(analyser(String(f.rep))); q.forme = f.forme || 'libre'; }
    if (q.type === 'expr') { q.rep = String(f.rep); q.forme = f.forme || 'libre'; q.repTex = f.repTex || apercuTex(q.rep); }
  }
  q.comp = it.comp; q.etape = it.e.id; q.monde = it.e.monde; q.plus = !!it.horsPlan; q.aide = it.aide;
  if (q.type === 'qcm') { q.ordre = melange(q.o.map((_, i) => i)); if (q.trier) q.ordre.sort((i, j) => (q.o[i] < q.o[j] ? -1 : 1)); q.bonne = q.ordre.indexOf(0); }
  if (q.type === 'ordre') q.items = melange(q.items);
  return q;
}
function tirerUn(items, ctx, pGen = .65) {
  const gens = items.filter(x => x.gen), fixes = items.filter(x => !x.gen);
  for (let essai = 0; essai < 12; essai++) {
    const libres = fixes.filter(f => !ctx.vus.has(f.fixe));
    const viaGen = gens.length && (!libres.length || Math.random() < pGen);
    const it = viaGen ? tirerPondere(gens, g => g.poids * poidsRevision(g.comp) / (1 + 3 * (ctx.compte.get(g.gen) || 0))) : libres.length ? tirerPondere(libres, f => poidsRevision(f.comp)) : null;
    if (!it) return null;
    let q; try { q = fabriquer(it); } catch (e) { console.error(e); continue; }
    const cle = cleQ(q); if (ctx.vus.has(cle)) continue;
    ctx.vus.add(cle);
    if (it.gen) ctx.compte.set(it.gen, (ctx.compte.get(it.gen) || 0) + 1); else ctx.vus.add(it.fixe);
    return q;
  }
  return null;
}
function tirerEtape(e, n, pGen = .65, ctx = nouveauCtx()) { const items = itemsEtape(e).filter(it => !it.horsPlan), qs = []; for (let k = 0; k < n; k++) { const q = tirerUn(items, ctx, pGen); if (q) qs.push(q); } return qs; }
/* « Pour aller plus loin » : une question horsPlan, plus exigeante, ajoutée à la fin de chaque série. Elle ne compte pas et ne coûte rien. */
function tirerPlus(es, ctx) { const q = tirerUn(es.flatMap(itemsEtape).filter(it => it.horsPlan), ctx); return q ? [q] : []; }
function tirerDefi(m) {
  const es = etapesJouables(m), ctx = nouveauCtx(), suite = melange(es);
  while (suite.length < NB_DEFI) suite.push(hasard(es));
  return [...melange(suite.slice(0, NB_DEFI).flatMap(e => tirerEtape(e, 1, .7, ctx))), ...tirerPlus(es, ctx)];
}
/* Ce qui presse le plus : ce qui a été raté, puis les révisions dues, puis le nouveau. */
function urgence(comp, t) {
  const c = S.comp[comp];
  if (!c || !c.n) return 20 + Math.random() * 10;
  if (!c.dr) return 100 + Math.min(30, (t - c.der) / 864e5);
  if (t >= c.due) return 50 + Math.min(40, (t - c.due) / 864e5) - c.b * 2;
  return 10 - c.b * 2 + Math.random() * 3;
}
/* Les n compétences les plus pressées des étapes es, une question pour chacune, sans revenir sur celles du même tirage (ctx).
   plus : seulement parmi « Pour aller plus loin », ou jamais ; garder : autre condition sur la compétence. */
function tirerUrgent(es, n, plus, ctx, garder = () => true) {
  const t = Date.now(), cands = new Map(), qs = [];
  for (const it of es.flatMap(itemsEtape)) if (it.horsPlan === plus && garder(it.comp) && !ctx.compte.has(it.gen) && !ctx.vus.has(it.fixe)) { const c = cands.get(it.comp); if (c) c.items.push(it); else cands.set(it.comp, { items: [it], u: urgence(it.comp, t) }); }
  for (const c of [...cands.values()].sort((x, y) => y.u - x.u)) { if (qs.length >= n) break; const q = tirerUn(c.items, ctx, 1); if (q) qs.push(q); }
  return qs;
}
const connue = c => !!S.comp[c] && S.comp[c].n > 0;
/* Une des cinq places est réservée à ce que l'élève n'a jamais vu : sinon, tant qu'il lui reste des erreurs à reprendre, rien de nouveau
   n'arrive. D'abord un type de question, ou les questions de cours d'une étape, encore inconnu ; ensuite, les autres questions de cours.
   La question en plus vient d'une étape déjà travaillée, s'il y en a une. */
function tirerJour() {
  const ctx = nouveauCtx(), es = ETAPES.filter(jouable), vues = es.filter(e => progE(e.id).essais);
  const neuf = tirerUrgent(es, 1, false, ctx, c => !connue(c) && niveauComp(groupe(c)) === 'nouveau');
  if (!neuf.length) neuf.push(...tirerUrgent(es, 1, false, ctx, c => !connue(c)));
  const reste = tirerUrgent(es, NB_JOUR - neuf.length, false, ctx);
  return [...melange([...neuf, ...reste]), ...tirerUrgent(vues.length ? vues : es, 1, true, ctx)];
}
/* Une question du plan se tire dans une de ses étapes ou, avec la même chance que chacune, dans une de ses listes de générateurs. */
const auBrevet = it => !it.horsPlan && !GENS_VF.includes(it.gen) && !(it.fixe && it.fixe.type === 'vf');
function lotsSlot(slot) {
  const G = slot.gens || [], listes = (Array.isArray(G[0]) ? G : [G]).map(l => l.filter(g => GEN[g] && jouable(etape(GEN_ETAPE[g]))).map(g => ({ gen: g, poids: 1, comp: g, e: etape(GEN_ETAPE[g]) })));
  return [...(slot.etapes || []).map(etape).filter(jouable).map(e => itemsEtape(e).filter(auBrevet)), ...listes.filter(l => l.length)];
}
function tirerEpreuve() {
  const ctx = nouveauCtx(), toutes = ETAPES.filter(jouable);
  return PLAN_BREVET.map(slot => (slot.ou && Math.random() < .5 ? slot.ou : slot)).map(slot => {
    const lots = lotsSlot(slot), items = lots.length ? hasard(lots) : toutes.length ? itemsEtape(hasard(toutes)) : [];
    const q = tirerUn(items.filter(auBrevet), ctx, .8); if (q) q.slot = slot.nom; return q;
  }).filter(Boolean);
}

/* ---------- Partie ---------- */
let partie = null;
function titrePartie(p) {
  const u = U();
  if (p.mode === 'etape') return nomEtape(etape(p.id));
  if (p.mode === 'defi') return nomDefi(monde(p.id));
  if (p.mode === 'jour') return u.defiJour;
  if (p.mode === 'blanc') return 'Brevet blanc';
  return u.finale.nom;
}
/* base : nombre de questions qui comptent ; la question « Pour aller plus loin » vient après elles. essai : réponse déjà rendue à l'élève
   pour la question en cours (rendreLaMain) ; rattrapees : rangs des questions réussies au second essai. */
function nouvellePartie(mode, id, qs, { avecVies, examen, origine }) {
  const base = examen ? qs.length : qs.filter(q => !q.plus).length;
  return { mode, id, qs, base, i: 0, vies: avecVies ? NB_VIES : 0, avecVies, examen, bonnes: 0, res: [], essai: null, rattrapees: [], verrou: false, minuteur: 0, reponses: qs.map(() => null), fin: 0, tic: 0, alertes: {}, origine };
}
const surPlus = p => p.i >= p.base;
function lancer(mode, id) {
  const ctx = nouveauCtx();
  const qs = mode === 'etape' ? [...tirerEtape(etape(id), NB_ETAPE, .65, ctx), ...tirerPlus([etape(id)], ctx)] : mode === 'defi' ? tirerDefi(monde(id)) : mode === 'jour' ? tirerJour() : tirerEpreuve();
  if (!qs.length) { toast('Aucune question disponible pour le moment.'); return; }
  const examen = mode === 'blanc' || mode === 'finale', avecVies = mode === 'etape' || mode === 'defi';
  partie = nouvellePartie(mode, id, qs, { avecVies, examen, origine: ecranActif });
  afficherEcran('quiz'); preparerQuiz(); afficherQuestion();
  if (examen) demarrerEpreuve();
}
function preparerQuiz() {
  const p = partie, fond = $('#quiz-fond');
  $('#quiz-lieu').innerHTML = fmt(titrePartie(p));
  const gl = p.mode === 'etape' ? etape(p.id).glyphe : p.mode === 'defi' ? monde(p.id).glyphe : p.mode === 'jour' ? 'nombres' : 'finale';
  if (S.univers === 'archipel') fond.innerHTML = `<svg class="gravure" viewBox="-20 -20 40 40" aria-hidden="true">${glyphe(gl)}</svg>`;
  else if (p.mode === 'etape') { const e = etape(p.id); fond.innerHTML = `<svg class="astre" viewBox="-170 -170 340 340" aria-hidden="true">${astre(e.id, e.lieux.galaxie.planete, 100, hache(e.id), 'q')}</svg>`; }
  else if (p.mode === 'defi') { const m = monde(p.id); fond.innerHTML = `<svg class="astre" viewBox="-170 -170 340 340" aria-hidden="true">${astre(m.id, ASTRE_MONDE[m.id], 100, hache(m.id), 'q')}</svg>`; }
  else fond.innerHTML = '';
  const box = $('#quiz-vies'); box.hidden = !p.avecVies;
  if (p.avecVies) { box.innerHTML = Array.from({ length: NB_VIES }, (_, i) => VIE[S.univers].replace('class="vie"', `class="vie${i >= p.vies ? ' off' : ''}"`)).join(''); ariaVies(); }
  $('#minuterie').hidden = !p.examen;
  $('#chrono').hidden = !(S.chrono && !p.examen);
  $('#ep-nav').hidden = !p.examen;
  $('#ecran-quiz').classList.toggle('examen', p.examen);
  majRetour();
}
function ariaVies() { const u = U(); $('#quiz-vies').setAttribute('aria-label', `${cap(partie.vies > 1 ? u.vies : u.vie)} : ${partie.vies} sur ${NB_VIES}`); }
const repondue = k => { const r = partie.reponses[k]; return r !== null && r !== undefined && (Array.isArray(r) ? r.some(x => String(x).trim() !== '') : String(r).trim() !== ''); };
const PLUS = 'Pour aller plus loin';
function enTete() {
  const u = U(), p = partie, q = p.qs[p.i], pips = $('#quiz-pips');
  if (p.examen) {
    pips.className = 'nav-ep'; pips.setAttribute('aria-label', 'Questions de l’épreuve');
    pips.innerHTML = p.qs.map((_, k) => `<li><button class="n-q" data-q="${k}">${k + 1}</button></li>`).join('');
    $('#q-num').innerHTML = `<span>Question ${p.i + 1} sur ${p.qs.length}</span>${q.slot ? `<span class="q-source">${fmt(q.slot)}</span>` : ''}`;
    majNavEpreuve();
  } else {
    pips.className = 'pips'; pips.setAttribute('aria-label', 'Progression');
    pips.innerHTML = p.qs.map((_, k) => { const etat = k < p.res.length ? (p.res[k] ? 'ok' : 'ko') : k === p.i ? 'actuel' : ''; return `<li class="pip ${etat}${k >= p.base ? ' plus' : ''}" aria-label="${k >= p.base ? PLUS : `${u.enigme} ${k + 1}`} : ${etat === 'ok' ? 'réussi' : etat === 'ko' ? 'raté' : etat ? 'en cours' : 'à venir'}"></li>`; }).join('');
    let num = surPlus(p) ? `<span class="q-plus">${PLUS}</span><span>${fmt(`hors score${p.avecVies ? `, sans risque pour tes ${u.vies}` : ''}`)}</span>` : `<span>${fmt(u.enigme)} ${p.i + 1} sur ${p.base}</span>`;
    if (p.mode !== 'etape') { const e = etape(q.etape); num += `<span class="q-source">${svgGlyphe(e.glyphe)} ${fmt(`${u.venue} ${deLieu(nomEtape(e))}`)}</span>`; }
    $('#q-num').innerHTML = num;
  }
}
const estScript = q => !!q.fig && q.fig.nom === 'script';
function afficherQuestion() {
  const p = partie, q = p.qs[p.i]; p.verrou = false; p.essai = null;
  enTete();
  $('#q-texte').innerHTML = fmt(q.q);
  const fig = figureHTML(q.fig);
  $('#q-fig').innerHTML = fig;
  $('#q-corps').classList.toggle('avec-fig', !!fig);
  $('#q-corps').classList.toggle('avec-script', estScript(q));
  $('#q-aide').innerHTML = surPlus(p) && q.aide ? `<details class="q-aide"><summary class="btn">${ICONE.pouce}<span>${fmt('Un coup de pouce ?')}</span></summary><p>${fmt(q.aide)}</p></details>` : '';
  zoneReponse(q, p.examen ? p.reponses[p.i] : null);
  if (surPlus(p)) $('#q-zone').insertAdjacentHTML('beforeend', '<div class="q-passer"><button class="btn" data-act="passer">Passer et voir mon résultat</button></div>');
  const r = $('#q-retour'); r.hidden = true; r.innerHTML = ''; r.className = 'q-retour';
  $('#quiz-defile').scrollTop = 0;
  const champ = $('#q-zone .s-champ, #q-zone .g-champ');
  if (champ && !(tactile() && S.clavierAppareil)) champ.focus({ preventScroll: true }); else $('#q-texte').focus({ preventScroll: true });
  if (!p.examen) demarrerChrono();
}

/* ---------- Zone de réponse : choix, saisie, rangement ---------- */
const TOUCHES = {
  ',': { l: ',', aria: 'virgule' }, '+': { l: '+', cls: 'op', aria: 'plus' }, '−': { l: '−', cls: 'op', aria: 'moins' },
  '×': { l: '×', cls: 'op', aria: 'fois' }, '/': { l: '<span class="k-frac" aria-hidden="true"><i></i><b></b><i></i></span>', cls: 'op', aria: 'barre de fraction' },
  '(': { l: '(', cls: 'op', aria: 'parenthèse ouvrante' }, ')': { l: ')', cls: 'op', aria: 'parenthèse fermante' },
  '^': { l: '<span class="k-pui">a<sup>n</sup></span>', cls: 'op', aria: 'puissance' },
  'x': { l: '<i>x</i>', cls: 'var', aria: 'x' }, 'x²': { l: '<i>x</i><sup>2</sup>', cls: 'var', aria: 'x au carré' },
  '⌫': { l: ICONE.suppr, geste: 'suppr', cls: 'act', aria: 'effacer le caractère' }, '←': { l: ICONE.gauche, geste: 'gauche', cls: 'act', aria: 'curseur vers la gauche' },
  '→': { l: ICONE.droite, geste: 'droite', cls: 'act', aria: 'curseur vers la droite' }, 'C': { l: 'Tout effacer', geste: 'vider', cls: 'act texte', aria: 'tout effacer' }
};
for (const d of '0123456789') TOUCHES[d] = { l: d, aria: d };
const DISPOSITION = {
  num: [['7', '8', '9', '(', ')', '⌫'], ['4', '5', '6', '×', '/', '←'], ['1', '2', '3', '+', '−', '→'], ['0*2', ',', '^', 'C*2']],
  expr: [['7', '8', '9', 'x', 'x²', '⌫'], ['4', '5', '6', '(', ')', '←'], ['1', '2', '3', '×', '/', '→'], ['0*2', ',', '+', '−', '^']]
};
function clavierHTML(mode) {
  return `<div class="clavier clavier-${mode}" role="group" aria-label="Clavier mathématique">${DISPOSITION[mode].flat().map(cle => {
    const [k, span] = cle.split('*'), t = TOUCHES[k];
    return `<button type="button" class="touche ${t.cls || ''}"${span ? ` style="grid-column:span ${span}"` : ''} ${t.geste ? `data-geste="${t.geste}"` : `data-cle="${echap(k)}"`} aria-label="${echap(t.aria)}" tabindex="-1"><span class="k-l">${t.l}</span></button>`;
  }).join('')}</div>`;
}
const attrsChamp = () => `type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${partie.examen ? 'next' : 'done'}" inputmode="${tactile() && !S.clavierAppareil ? 'none' : 'text'}"`;
function etiquetteChamp(q, i) { if (q.sci) return i === 0 ? 'Nombre placé devant la puissance de 10' : 'Exposant de 10'; return q.champs[i].nom || (q.champs.length > 1 ? `Case ${i + 1}` : 'Exposant'); }
function actionsHTML(ordre) {
  if (partie.examen) return ordre ? '<div class="s-actions"><button class="btn" data-act="raz-ordre">Recommencer le rangement</button></div>' : '';
  return `<div class="s-actions">${ordre ? '<button class="btn" data-act="raz-ordre">Recommencer</button>' : ''}<button class="btn primaire" data-act="valider" id="b-valider">Valider</button></div>`;
}
let placement = [], champActif = null;
function zoneReponse(q, stock) {
  const z = $('#q-zone'), exam = partie.examen; champActif = null; z.removeAttribute('role'); z.removeAttribute('aria-label');
  if (q.type === 'qcm') {
    const opts = q.ordre.map(k => q.o[k]), courtes = opts.every(o => o.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 26);
    z.className = 'q-zone q-options' + (courtes ? ' grille' : ''); z.setAttribute('role', 'group'); z.setAttribute('aria-label', 'Propositions');
    z.innerHTML = opts.map((o, k) => `<button class="opt${stock === k ? ' choisie' : ''}" data-k="${k}"${exam ? ` aria-pressed="${stock === k}"` : ''}><span class="lettre" aria-hidden="true">${'ABCD'[k]}</span><span class="contenu"><span class="sr">Réponse ${'ABCD'[k]} : </span>${fmt(o)}</span><span class="marque v">${ICONE.v}</span><span class="marque x">${ICONE.x}</span></button>`).join('');
  } else if (q.type === 'vf') {
    z.className = 'q-zone q-options grille vf'; z.setAttribute('role', 'group'); z.setAttribute('aria-label', 'Vrai ou faux');
    z.innerHTML = [[true, 'Vrai', 'V'], [false, 'Faux', 'F']].map(([v, t, l]) => `<button class="opt${stock === v ? ' choisie' : ''}" data-v="${v}"${exam ? ` aria-pressed="${stock === v}"` : ''}><span class="lettre" aria-hidden="true">${l}</span><span class="contenu">${t}</span><span class="marque v">${ICONE.v}</span><span class="marque x">${ICONE.x}</span></button>`).join('');
  } else if (q.type === 'ordre') {
    placement = Array.isArray(stock) ? stock.slice() : [];
    z.className = 'q-zone';
    z.innerHTML = `<div class="ordre"><p class="o-consigne">${fmt('Touche les nombres dans l’ordre, du plus petit au plus grand.')}</p><div class="s-essai" id="s-essai" hidden></div><ol class="o-rangee" aria-label="Ton classement"></ol><div class="o-reserve" role="group" aria-label="Nombres à ranger"></div><p class="s-aide" id="s-aide" role="status"></p>${actionsHTML(true)}</div>`;
    majOrdre(q);
  } else {
    z.className = 'q-zone';
    const mode = q.type === 'expr' ? 'expr' : 'num';
    let ligne;
    if (q.type === 'gabarit') {
      ligne = `<div class="g-ligne">${q.gabarit.replace(/\[\[(\d)\]\]/g, (m, d) => `<input class="g-champ${(q.champs[+d] || {}).court ? ' court' : ''}" data-i="${d}" ${attrsChamp()} aria-label="${etiquetteChamp(q, +d)}" aria-describedby="q-texte" value="${echap(stock ? stock[+d] || '' : '')}">`)}</div>`;
    } else {
      const ph = q.type === 'decomp' ? 'Exemple d’écriture : 2^3 × 5' : q.type === 'expr' ? 'Expression en x' : 'Ta réponse';
      ligne = `<div class="s-ligne"><input class="s-champ" id="s-champ" ${attrsChamp()} aria-label="Ta réponse" aria-describedby="q-texte" placeholder="${ph}" value="${echap(stock || '')}">${q.unite ? `<span class="s-unite">${echap(q.unite)}</span>` : ''}</div><div class="s-apercu" id="s-apercu" aria-hidden="true"></div>`;
    }
    z.innerHTML = `<div class="saisie${q.type === 'gabarit' ? ' gabarit' : ''}"><div class="s-essai" id="s-essai" hidden></div>${ligne}<p class="s-aide" id="s-aide" role="status"></p>${clavierHTML(mode)}${actionsHTML(false)}</div>`;
    majApercu();
  }
}
function majOrdre(q) {
  const rangee = $('#q-zone .o-rangee'), res = $('#q-zone .o-reserve'); if (!rangee) return;
  rangee.innerHTML = q.items.map((_, k) => { const i = placement[k]; return i === undefined ? `<li class="o-case vide"><span class="sr">Place ${k + 1} libre</span></li>` : `<li class="o-case"><button class="o-puce placee" data-i="${i}" aria-label="Retirer ${echap(brut('$' + q.items[i].tex + '$'))}">${tex(q.items[i].tex)}</button></li>`; }).join('');
  res.innerHTML = q.items.map((it, i) => (placement.includes(i) ? '' : `<button class="o-puce" data-i="${i}">${tex(it.tex)}</button>`)).join('') || `<span class="o-fini">${fmt(partie && partie.examen ? 'Tout est rangé.' : 'Tout est rangé : tu peux valider.')}</span>`;
}
function ordreClic(c) {
  const p = partie; if (!p || (!p.examen && p.verrou)) return;
  const q = p.qs[p.i], i = +c.dataset.i, retrait = c.classList.contains('placee');
  if (retrait) placement = placement.filter(x => x !== i); else if (!placement.includes(i)) placement.push(i);
  Son.touche(); $('#s-aide').textContent = ''; majOrdre(q); if (p.examen) stocker();
  ($('#q-zone .o-reserve .o-puce') || $('#b-valider') || $('#q-zone .o-rangee .o-puce'))?.focus({ preventScroll: true });
}
function lireReponse(q) {
  if (q.type === 'gabarit') return $$('#q-zone .g-champ').map(i => i.value);
  if (q.type === 'ordre') return placement.slice();
  const el = $('#s-champ'); return el ? el.value : '';
}
function stocker() { const p = partie; if (!p || !p.examen) return; const q = p.qs[p.i]; if (q.type !== 'qcm' && q.type !== 'vf') p.reponses[p.i] = lireReponse(q); majNavEpreuve(); enregistrerCopie(); }
function majApercu() {
  const ap = $('#s-apercu'), el = $('#s-champ'); if (!ap || !el) return;
  const v = el.value.trim(); if (!v) { ap.innerHTML = ''; ap.classList.remove('illisible'); return; }
  const t = apercuTex(v); ap.classList.toggle('illisible', !t);
  ap.innerHTML = t ? tex(t) : '<span class="ap-attente">…</span>';
}
function surSaisie(el) {
  const v = el.value, n = v.replace(/\*/g, '×').replace(/-/g, '−').replace(/\./g, ',');
  if (n !== v) { const a = el.selectionStart, b = el.selectionEnd; el.value = n; el.setSelectionRange(a, b); }
  const aide = $('#s-aide'); if (aide) aide.textContent = '';
  $$('#q-zone .refus').forEach(x => x.classList.remove('refus'));
  majApercu(); stocker();
}
function toucher(t) {
  const p = partie; if (!p || (p.verrou && !p.examen)) return;
  let el = champActif && document.contains(champActif) ? champActif : $('#q-zone .s-champ, #q-zone .g-champ');
  if (!el || el.disabled) return;
  if (document.activeElement !== el) { el.focus({ preventScroll: true }); if (!el.dataset.touche) el.setSelectionRange(el.value.length, el.value.length); }
  el.dataset.touche = '1'; Son.touche();
  const g = t.dataset.geste, a = el.selectionStart ?? el.value.length, b = el.selectionEnd ?? a;
  if (g === 'suppr') { if (a !== b) el.setRangeText('', a, b, 'end'); else if (a > 0) el.setRangeText('', a - 1, a, 'end'); }
  else if (g === 'gauche') { const k = Math.max(0, a - 1); el.setSelectionRange(k, k); return; }
  else if (g === 'droite') { const k = Math.min(el.value.length, b + 1); el.setSelectionRange(k, k); return; }
  else if (g === 'vider') el.value = '';
  else el.setRangeText(t.dataset.cle, a, b, 'end');
  surSaisie(el);
}
function signaler(msg) { const a = $('#s-aide'); if (a) { a.textContent = ''; setTimeout(() => { a.textContent = msg; }, 20); } $$('#q-zone .s-champ, #q-zone .g-champ, #q-zone .o-rangee').forEach(x => { x.classList.remove('refus'); void x.offsetWidth; x.classList.add('refus'); }); Son.refus(); }
function entree(el) {
  const p = partie; if (!p) return;
  const champs = $$('#q-zone .g-champ'), k = champs.indexOf(el);
  if (k >= 0 && k < champs.length - 1) { champs[k + 1].focus(); return; }
  if (p.examen) { if (p.i < p.qs.length - 1) allerQuestion(p.i + 1); else confirmerRendu(); }
  else valider();
}

/* ---------- Correction ---------- */
function corrigerGabarit(q, vals) {
  if (!vals || vals.some(v => !String(v || '').trim())) return { ok: false, motif: 'vide' };
  if (q.sci) {
    let m, e;
    let ecrits; try { const am = analyser(vals[0]), ae = analyser(vals[1]); m = evaluer(am); e = evaluer(ae); ecrits = valeurSeule(am) && valeurSeule(ae); }
    catch (x) { return { ok: false, motif: 'syntaxe' }; }
    if (!e.entier || Math.abs(Number(e.n)) > 60) return { ok: false, motif: 'valeur' };
    if (!m.fois(new Q(10).puiss(Number(e.n))).egal(q.valeur)) return { ok: false, motif: 'valeur' };
    if (!ecrits) return { ok: false, motif: 'calcul' };
    if (m.abs().cmp(1) < 0 || m.abs().cmp(10) >= 0) return { ok: false, motif: 'forme', detail: 'scientifique' };
    return { ok: true };
  }
  // Une case fausse l'emporte sur une case juste mais mal écrite : sinon le jeu dirait « la valeur est juste ».
  const rs = q.champs.map((c, i) => corrigerNombre(vals[i], c)).filter(r => !r.ok);
  return rs.find(r => r.motif === 'syntaxe') || rs.find(r => r.motif === 'valeur') || rs[0] || { ok: true };
}
function corriger(q, rep) {
  switch (q.type) {
    case 'qcm': return rep == null ? { ok: false, motif: 'vide' } : { ok: rep === q.bonne, motif: 'valeur' };
    case 'vf': return rep == null ? { ok: false, motif: 'vide' } : { ok: rep === q.rep, motif: 'valeur' };
    case 'num': return corrigerNombre(rep, { rep: q.rep, forme: q.forme });
    case 'expr': return corrigerExpr(rep, { rep: q.rep, forme: q.forme });
    case 'decomp': return corrigerDecomp(rep, q.rep);
    case 'gabarit': return corrigerGabarit(q, rep);
    case 'ordre': {
      if (!rep || rep.length < q.items.length) return { ok: false, motif: 'vide' };
      const v = rep.map(i => q.items[i].val); return { ok: v.every((x, i) => !i || v[i - 1].cmp(x) < 0), motif: 'ordre' };
    }
    default: return { ok: false, motif: 'valeur' };
  }
}
const motifTexte = (r, q, rep) => (r.motif === 'forme' ? MOTIFS[r.detail] : r.motif === 'calcul' ? MOTIFS.calcul : r.motif === 'valeur' || r.motif === 'ordre' ? diagnostic(q, rep) : '') || '';
function texReponse(q) {
  if (q.type === 'num') return texQ(q.rep, q.forme === 'decimal' ? 'dec' : q.forme === 'irreductible' ? 'frac' : 'auto');
  if (q.type === 'ordre') return q.items.slice().sort((a, b) => a.val.cmp(b.val)).map(x => x.tex).join(' < ');
  return q.repTex || '';
}
function reponseHTML(q) {
  if (q.type === 'qcm') return fmt(q.o[0]);
  if (q.type === 'vf') return q.rep ? 'Vrai' : 'Faux';
  return tex(texReponse(q), q.unite ? `\u00A0${echap(q.unite)}` : '');
}
const texSaisie = v => apercuTex(String(v || '').trim()) || '\\square';
function gabaritTex(q, vals) {
  return q.gabarit
    .replace(/<span class="g-base">([^<]*)<\/span><sup>\[\[(\d)\]\]<\/sup>/g, (m, b, d) => `${b}^{${texSaisie(vals[+d])}}`)
    .replace(/<span class="g-op">×<\/span>/g, ' \\times ')
    .replace(/\[\[(\d)\]\]/g, (m, d) => texSaisie(vals[+d]))
    .replace(/<[^>]+>/g, '');
}
function reponseEleveHTML(q, rep) {
  const vide = '<span class="c-vide">pas de réponse</span>';
  if (q.type === 'qcm') return rep == null ? vide : `${fmt(q.o[q.ordre[rep]])} <span class="c-lettre">(proposition ${'ABCD'[rep]})</span>`;
  if (q.type === 'vf') return rep == null ? vide : rep ? 'Vrai' : 'Faux';
  if (q.type === 'ordre') return rep && rep.length ? rep.map(i => tex(q.items[i].tex)).join(' <span class="c-inf">&lt;</span> ') : vide;
  if (q.type === 'gabarit') return rep && rep.some(v => String(v).trim()) ? tex(gabaritTex(q, rep)) : vide;
  if (!rep || !String(rep).trim()) return vide;
  const t = apercuTex(rep), unite = q.unite ? `\u00A0${echap(q.unite)}` : ''; return t ? tex(t, unite) : `<code>${echap(rep)}</code>${unite}`;
}

/* ---------- Parties avec correction immédiate ---------- */
function choisir(o) {
  const p = partie; if (!p) return;
  const q = p.qs[p.i], rep = q.type === 'vf' ? o.dataset.v === 'true' : +o.dataset.k;
  if (p.examen) {
    p.reponses[p.i] = rep; Son.clic();
    $$('#q-zone .opt').forEach(b => { const sel = b === o; b.classList.toggle('choisie', sel); b.setAttribute('aria-pressed', String(sel)); });
    majNavEpreuve(); return enregistrerCopie();
  }
  if (p.verrou) return;
  conclure(q, corriger(q, rep), rep);
}
const PRESQUE = r => r.motif === 'forme' || r.motif === 'calcul'; // la valeur est juste, l'écriture ne convient pas encore
/* Avant la correction, le jeu rend la main à l'élève qui écrit sa réponse : autant de fois qu'il le faut si seule l'écriture est à revoir,
   une fois si la réponse est fausse. L'erreur reconnue est expliquée, mais la réponse n'est pas donnée. Rien de tel pour une question à
   choix, où il suffirait d'essayer les propositions l'une après l'autre, ni dans un brevet blanc. */
function rendreLaMain(q, r, rep) {
  const p = partie, presque = PRESQUE(r), texte = motifTexte(r, q, rep), box = $('#s-essai');
  p.essai = { r, rep, second: !presque || !!(p.essai && p.essai.second) };
  const titre = presque ? 'Presque : il reste à revoir l’écriture.' : 'Pas encore. Tu as un second essai.';
  const dit = presque || (texte && !revele(q, texte)) ? texte : q.type === 'ordre' ? 'Compare les nombres deux par deux, puis corrige ton classement.' : 'Relis la question, vérifie tes calculs, puis corrige ta réponse.';
  box.className = `s-essai${presque ? ' presque' : ''}`;
  box.innerHTML = `<p class="s-essai-titre">${fmt(titre)}</p><p>${fmt(dit)}</p><button class="btn" data-act="voir">Voir la correction</button>`;
  box.hidden = false; Son.refus(); annoncer(`${titre} ${brut(dit)}`); demarrerChrono();
  ($('#q-zone .s-champ, #q-zone .g-champ') || $('#q-zone [data-act="raz-ordre"]'))?.focus({ preventScroll: true });
  box.scrollIntoView({ behavior: reduit() ? 'auto' : 'smooth', block: 'nearest' });
}
function valider() {
  const p = partie; if (!p || p.verrou || p.examen) return;
  const q = p.qs[p.i], rep = lireReponse(q), r = corriger(q, rep);
  if (!r.ok && r.motif === 'vide') return signaler(q.type === 'ordre' ? 'Range tous les nombres avant de valider.' : 'Écris ta réponse avant de valider.');
  if (!r.ok && r.motif === 'syntaxe') return signaler(`${MOTIFS.syntaxe} Vérifie les parenthèses, les signes et les barres de fraction.`);
  const avant = p.essai; if (avant && JSON.stringify(avant.rep) === JSON.stringify(rep)) return signaler('C’est la même réponse que tout à l’heure. Modifie-la, ou demande la correction.');
  if (!r.ok && (PRESQUE(r) || !(avant && avant.second))) return rendreLaMain(q, r, rep);
  conclure(q, r, rep);
}
/* L'élève renonce à corriger : sa dernière réponse compte. */
function voirCorrection() { const p = partie; if (p && p.essai && !p.verrou) conclure(p.qs[p.i], p.essai.r, p.essai.rep); }
function marquerZone(q, rep, ok) {
  const z = $('#q-zone');
  if (q.type === 'qcm' || q.type === 'vf') {
    const bonne = q.type === 'qcm' ? q.bonne : (q.rep ? 0 : 1), choisi = rep == null ? -1 : q.type === 'qcm' ? rep : (rep ? 0 : 1);
    $$('.opt', z).forEach((b, j) => { b.disabled = true; b.classList.add(j === bonne ? 'bonne' : j === choisi ? 'fausse' : 'terne'); });
    return;
  }
  $$('input', z).forEach(i => { i.disabled = true; i.classList.add(ok ? 'juste' : 'faux'); });
  $$('.touche, .o-puce, [data-act]', z).forEach(b => { b.disabled = true; });
  $('.saisie, .ordre', z)?.classList.add('repondu', ok ? 'juste' : 'faux');
}
function conclure(q, r, rep, horsDelai = false) {
  const p = partie; p.verrou = true; arreterChrono(); relire();
  const u = U(), ok = !!r.ok, plus = surPlus(p), rattrapee = ok && !!(p.essai && p.essai.second);
  noter(q.comp, ok, rattrapee); if (rattrapee && !plus) p.rattrapees.push(p.i);
  p.res.push(ok); if (plus) p.plus = ok; else if (ok) p.bonnes++; else if (p.avecVies) p.vies--;
  $('#q-zone .q-passer')?.remove(); $('#s-essai')?.remove(); $('#q-aide').innerHTML = '';
  marquerZone(q, rep, ok); enTete();
  if (!ok && !plus && p.avecVies) { const v = $$('#quiz-vies .vie')[p.vies]; if (v) v.classList.add('off', 'perd'); ariaVies(); }
  if (ok) { Son.bon(); gerbeSur($('#q-zone .opt.bonne') || $('#q-zone .saisie, #q-zone .ordre'), { n: 26, vitesse: 4 }); } else Son.faux();
  const fin = (p.avecVies && p.vies === 0) || p.i === p.qs.length - 1;
  if (!p.bilan && (fin || p.i === p.base - 1)) p.bilan = bilanDe(p); // le score est acquis dès la dernière correction, même si l'élève ferme le jeu ici
  const titre = horsDelai ? u.temps : plus && !ok ? 'Pas cette fois, et rien n\'est perdu.' : hasard(ok ? u.bravo : u.rate), motif = !ok ? motifTexte(r, q, rep) : r.remarque || (rattrapee ? `Réussi au second essai : ce point reviendra demain dans tes ${u.defiJour.toLowerCase()}.` : '');
  let bonne = '';
  if (!ok) bonne = q.type === 'qcm' ? `${fmt(`La bonne réponse était la ${'ABCD'[q.bonne]} : `)}${fmt(q.o[0])}` : `${fmt('Bonne réponse : ')}${reponseHTML(q)}`;
  const box = $('#q-retour');
  box.className = 'q-retour ' + (ok ? 'bon' : 'faux');
  box.innerHTML = `<p class="r-titre">${ok ? ICONE.v : ICONE.x}<span>${fmt(titre)}</span></p>${motif ? `<p class="r-motif">${fmt(motif)}</p>` : ''}${bonne ? `<p class="r-bonne">${bonne}</p>` : ''}<p class="r-expli">${fmt(q.e)}</p><button class="btn primaire" id="b-suivant">${fin ? 'Voir le résultat' : p.i + 1 === p.base ? PLUS : fmt(u.suivante)}</button>`;
  box.hidden = false;
  annoncer(`${titre} ${brut(motif)} ${brut(bonne)}`.trim());
  $('#b-suivant').addEventListener('click', suivante);
  setTimeout(() => { if (!$('#modale').hidden) return; $('#b-suivant')?.focus({ preventScroll: true }); box.scrollIntoView({ behavior: reduit() ? 'auto' : 'smooth', block: 'nearest' }); }, 90);
}
function suivante() {
  const p = partie; if (!p || p.examen || !p.verrou) return;
  if ((p.avecVies && p.vies === 0) || p.i === p.qs.length - 1) return terminer();
  p.i++; afficherQuestion();
}
function terminer() {
  arreterChrono();
  const p = partie; partie = null;
  const r = Object.assign(p.bilan || bilanDe(p), { plus: p.plus });
  if (p.mode === 'jour') modaleJour(r); else modaleResultat(r);
}
const bilanDe = p => (p.mode === 'jour' ? enregistrerJour(p) : enregistrer(p));
function enregistrer(p) {
  const N = p.base, reussi = p.vies > 0, etoiles = reussi ? Math.max(1, Math.min(p.rattrapees.length ? 2 : 3, p.bonnes - (N - 3))) : 0; // trois étoiles : tout juste du premier coup
  const etapeJouee = p.mode === 'etape', m = etapeJouee ? monde(etape(p.id).monde) : monde(p.id), defiAvant = defiOuvert(m);
  const cible = etapeJouee ? (S.etapes[p.id] = Object.assign({ etoiles: 0, meilleur: 0, essais: 0, faite: false }, S.etapes[p.id])) : (S.mondes[p.id] = Object.assign({ etoiles: 0, meilleur: 0, essais: 0, relique: false }, S.mondes[p.id]));
  cible.essais++;
  let record = false, nouveau = false;
  if (p.bonnes > cible.meilleur) { record = cible.essais > 1; cible.meilleur = p.bonnes; }
  cible.etoiles = Math.max(cible.etoiles, etoiles);
  if (reussi) { if (etapeJouee) { nouveau = !cible.faite; cible.faite = true; } else { nouveau = !cible.relique; cible.relique = true; } }
  sauver(); majHUD();
  return { mode: p.mode, id: p.id, reussi, etoiles, bonnes: p.bonnes, rattrapees: p.rattrapees.length, repondues: p.res.length, N, record, nouveau, m, defiDebloque: etapeJouee && !defiAvant && defiOuvert(m) };
}
const auSecond = n => (n ? `, dont ${n} au second essai` : '');
const lignePlus = (plus, quand) => (plus === undefined ? '' : `<p class="res-plus"><span class="q-plus">${PLUS}</span> ${fmt(plus ? 'question réussie !' : `à revoir : ce point reviendra ${quand}.`)}</p>`);
function modaleResultat(r) {
  const u = U(), gl = r.mode === 'etape' ? etape(r.id).glyphe : r.m.glyphe;
  let h;
  if (r.reussi) {
    let msg;
    if (r.mode === 'defi') msg = u.succesRelique(r.m.relique) + (r.nouveau && finaleOuverte() ? ` ${u.deverrou}` : '');
    else if (r.defiDebloque) msg = `Toutes les étapes sont franchies : ${nomDefi(r.m)} t'attend.`;
    else { const reste = etapesJouables(r.m).filter(e => !progE(e.id).faite).length; msg = reste ? `Plus que ${reste} ${u.lieu}${pl(reste)} avant le défi.` : progM(r.m.id).relique ? 'Révision réussie : ces compétences reviendront plus tard, pour durer.' : `Le défi est ouvert : ${nomDefi(r.m)}.`; }
    h = `<div class="res res-ok"><div class="res-medaille">${svgGlyphe(gl)}</div><h2 id="modale-titre">${fmt(r.mode === 'defi' ? u.defiTitre : u.succesTitre)}</h2><p>${fmt(msg)}</p>
      <div class="res-etoiles" role="img" aria-label="${r.etoiles} étoile${pl(r.etoiles)} sur 3">${[0, 1, 2].map(i => `<span class="et${i < r.etoiles ? ' pleine' : ''}" style="--d:${380 + i * 200}ms">${ICONE.etoile}</span>`).join('')}</div>
      <p class="res-score">${r.bonnes} bonne${pl(r.bonnes)} réponse${pl(r.bonnes)} sur ${r.N}${auSecond(r.rattrapees)}${r.record ? ' : nouveau record !' : ''}</p>
      ${lignePlus(r.plus, `dans les ${u.defiJour.toLowerCase()}`)}
      <div class="actions"><button class="btn primaire" data-act="carte">Retour à la carte</button><button class="btn" data-act="rejouer">Rejouer</button></div></div>`;
  } else {
    h = `<div class="res res-ko"><div class="res-medaille">${svgGlyphe(gl)}</div><h2 id="modale-titre">${fmt(u.echecTitre)}</h2><p>${fmt(u.echec)}</p>
      <p class="res-score">${fmt(`${r.bonnes} bonne${pl(r.bonnes)} réponse${pl(r.bonnes)} sur ${r.repondues} question${pl(r.repondues)}. Il en faut ${r.N - NB_VIES + 1} sur ${r.N} pour réussir.`)}</p>
      <div class="actions"><button class="btn primaire" data-act="rejouer">Réessayer</button><button class="btn" data-act="carte">Retour à la carte</button></div></div>`;
  }
  ouvrirModale(h, act => {
    fermerModale();
    if (act === 'rejouer') return lancer(r.mode, r.id);
    afficherCarte();
    if (r.mode === 'defi' && r.reussi && r.nouveau) setTimeout(() => changerVue('route', finaleOuverte() ? 'finale' : r.m.id), 250);
  }, false);
  if (r.reussi) { if (r.mode === 'defi') Son.relique(); else Son.etape(); setTimeout(() => gerbeSur($('.res-medaille'), { n: r.mode === 'defi' ? 90 : 50, vitesse: 6 }), 260); }
}
/* Un jour compte quand les questions du jour ont toutes une réponse ; il change à minuit, à l'heure de l'appareil. */
function enregistrerJour(p) {
  const auj = jourISO(), deja = S.jour.date === auj;
  S.jour = { date: auj, bonnes: Math.max(deja ? S.jour.bonnes : 0, p.bonnes), n: p.base };
  if (!deja) { S.serie.n = S.serie.dernier === veille() ? S.serie.n + 1 : 1; S.serie.dernier = auj; }
  sauver();
  return { deja, bonnes: p.bonnes, N: p.base, ratees: [...new Set(p.qs.slice(0, p.base).filter((q, i) => !p.res[i] || p.rattrapees.includes(i)).map(q => nomComp(q.comp)))] };
}
function modaleJour(r) {
  const u = U(), n = S.serie.n;
  const h = `<div class="res res-ok res-jour"><div class="res-medaille">${ICONE.feu}</div><h2 id="modale-titre">${fmt(`${u.defiJour} : ${r.bonnes} sur ${r.N}`)}</h2>
    <p>${fmt(r.deja ? `Tu avais déjà joué aujourd'hui : ta série reste à ${n} jour${pl(n)}. Reviens demain pour la prolonger.` : n > 1 ? `Série en cours : ${n} jours d'affilée.` : 'Premier jour de ta série. Reviens demain pour la prolonger.')}</p>
    ${r.ratees.length ? `<p>${fmt('Ces points reviendront demain :')}</p><ul class="res-liste">${r.ratees.map(n => `<li>${fmt(n)}</li>`).join('')}</ul>` : `<p>${fmt('Sans faute ! Ces compétences reviendront plus tard, à intervalles de plus en plus longs.')}</p>`}
    ${lignePlus(r.plus, 'demain')}
    <div class="actions"><button class="btn primaire" data-act="journal">${fmt(u.journal)}</button><button class="btn" data-act="carte">Retour à la carte</button></div></div>`;
  ouvrirModale(h, act => { fermerModale(); if (act === 'journal') afficherJournal(); else afficherCarte(); }, false);
  Son.etape();
}

/* Chrono facultatif (hors épreuves) */
function demarrerChrono() {
  arreterChrono();
  const p = partie;
  if (!S.chrono || !p || p.verrou || p.examen || surPlus(p)) { $('#chrono').hidden = !(S.chrono && p && !p.examen && !surPlus(p)); return; }
  $('#chrono').hidden = false;
  const q = p.qs[p.i], D = dureeChrono(q), barre = $('#chrono-barre'), t0 = performance.now(); let dernier = D;
  barre.style.transform = 'scaleX(1)'; barre.classList.remove('alerte');
  const pas = t => {
    if (!partie || partie.verrou) return;
    const reste = Math.max(0, 1 - (t - t0) / (D * 1000)); barre.style.transform = `scaleX(${reste})`; barre.classList.toggle('alerte', reste < .3);
    const s = Math.ceil(reste * D); if (s !== dernier && s <= 5 && s > 0) Son.tic(); dernier = s;
    if (reste <= 0) return conclure(q, { ok: false, motif: 'temps' }, null, true);
    partie.minuteur = requestAnimationFrame(pas);
  };
  p.minuteur = requestAnimationFrame(pas);
}
function arreterChrono() { if (partie && partie.minuteur) { cancelAnimationFrame(partie.minuteur); partie.minuteur = 0; } }

/* ---------- Épreuves : brevet blanc et épreuve finale ---------- */
const dureeEpreuve = () => Math.round(DUREE_EPREUVE * (S.tiers ? 4 / 3 : 1));
function introEpreuve(mode) {
  const gardee = lireCopie(); if (gardee) return proposerReprise(gardee, () => introEpreuve(mode));
  const u = U(), finale = mode === 'finale';
  const regles = () => `${ICONE.sablier}<span>${fmt(`${dureeTexte(dureeEpreuve())}, sans calculatrice${S.tiers ? ', tiers-temps compris' : ''}.`)}</span>`;
  ouvrirModale(`<h2 id="modale-titre">${fmt(finale ? u.finale.titre : 'Brevet blanc, partie 1')}</h2>
    <p>${fmt(finale ? u.finale.recit : 'Neuf questions, comme dans la partie 1 du brevet : nombres et calculs, calcul littéral, géométrie, données.')}</p>
    <ul class="regles"><li id="regle-duree">${regles()}</li>
      <li>${ICONE.journal}<span>${fmt('Tu peux passer d’une question à l’autre et changer tes réponses jusqu’à rendre ta copie.')}</span></li>
      <li>${ICONE.v}<span>${fmt(finale ? 'La correction s’affiche à la fin, avec une note sur 20 et une mention.' : 'La correction s’affiche quand tu rends ta copie.')}</span></li>
      <li>${ICONE.sablier}<span>${fmt('Si la page se ferme par accident, rouvre le jeu : ta copie est gardée sur cet appareil. Le temps, lui, continue.')}</span></li></ul>
    <label class="interrupteur"><span class="i-txt"><span class="i-titre">Tiers-temps</span><span class="i-desc">${fmt('Un tiers de temps en plus, comme au brevet')}</span></span><input type="checkbox" role="switch" id="intro-tiers"${S.tiers ? ' checked' : ''}><span class="i-piste" aria-hidden="true"></span></label>
    <div class="actions"><button class="btn primaire" data-act="go">Commencer</button><button class="btn" data-act="non">Plus tard</button></div>`,
  act => { fermerModale(); if (act === 'go') lancer(mode); });
  $('#intro-tiers').addEventListener('change', e => { S.tiers = e.target.checked; sauver(); $('#regle-duree').innerHTML = regles(); });
}
function demarrerEpreuve() {
  const p = partie; p.duree = dureeEpreuve(); p.debut = Date.now(); p.fin = p.debut + p.duree * 1000; garderCopie();
  majMinuterie(); p.tic = setInterval(majMinuterie, 250);
}

/* Copie en cours : gardée à chaque réponse, pour survivre à un rechargement ou à une fermeture. Elle ne contient aucun énoncé, seulement de
   quoi refaire chaque question (compétence et graine) et l'empreinte de ce qui avait été posé : si le site a changé entre-temps et que la
   question n'est plus la même, la copie est abandonnée. Elle a sa propre clé, hors de la sauvegarde. */
const CLE_COPIE = 'route-du-brevet:epreuve', NOMS_SLOT = PLAN_BREVET.flatMap(s => (s.ou ? [s.nom, s.ou.nom] : [s.nom]));
function empreinte(q) { let h = 0x811C9DC5; for (const c of `${cleQ(q)}|${(q.ordre || []).join()}`) h = Math.imul(h ^ c.codePointAt(0), 0x01000193); return h >>> 0; }
/* false : la copie a été reprise, rendue ou abandonnée dans un autre onglet. */
function garderCopie() {
  const p = partie; if (!p || !p.examen || p.rendue || !p.debut) return true;
  try {
    if (p.gardee && localStorage.getItem(CLE_COPIE) !== p.gardee) return false;
    const texte = JSON.stringify({ mode: p.mode, debut: p.debut, duree: p.duree, i: p.i, reponses: p.reponses, qs: p.qs.map(q => ({ comp: q.comp, etape: q.etape, graine: q.graine, empreinte: empreinte(q), slot: NOMS_SLOT.indexOf(q.slot) })) });
    localStorage.setItem(CLE_COPIE, texte); p.gardee = texte;
  } catch (e) { /* stockage indisponible : la copie vit dans la page */ }
  return true;
}
function oublierCopie() { try { localStorage.removeItem(CLE_COPIE); } catch (e) { /* rien à effacer */ } }
/* Une réponse relue n'est gardée que si elle a la forme attendue par la question. */
function reponseLue(q, r) {
  const texte = x => typeof x === 'string' && x.length <= 200, entiers = n => Array.isArray(r) && new Set(r).size === r.length && r.every(x => Number.isInteger(x) && x >= 0 && x < n);
  const bonne = q.type === 'qcm' ? Number.isInteger(r) && r >= 0 && r < q.o.length : q.type === 'vf' ? typeof r === 'boolean' : q.type === 'ordre' ? entiers(q.items.length) : q.type === 'gabarit' ? Array.isArray(r) && r.length === q.champs.length && r.every(texte) : texte(r);
  return bonne ? r : null;
}
function lireCopie() {
  try {
    const texte = localStorage.getItem(CLE_COPIE); if (!texte) return null;
    const c = JSON.parse(texte), entier = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
    if (!['blanc', 'finale'].includes(c.mode) || (c.mode === 'finale' && !finaleOuverte()) || !entier(c.debut, 1, Date.now()) || !entier(c.duree, 1, 7200) || !entier(c.qs.length, 1, 20) || !entier(c.i, 0, c.qs.length - 1)) throw new Error('copie');
    const qs = c.qs.map(x => {
      const it = itemsEtape(etape(x.etape)).find(y => y.comp === x.comp), q = fabriquer(it, x.graine);
      if (empreinte(q) !== x.empreinte) throw new Error('question modifiée');
      q.slot = NOMS_SLOT[x.slot]; return q;
    });
    return { texte, mode: c.mode, debut: c.debut, duree: c.duree, i: c.i, qs, reponses: qs.map((q, k) => reponseLue(q, c.reponses[k])) };
  } catch (e) { oublierCopie(); return null; }
}
function proposerReprise(c, ensuite) {
  const reste = Math.ceil((c.debut + c.duree * 1000 - Date.now()) / 1000), nom = c.mode === 'finale' ? U().finale.titre : 'Brevet blanc';
  const n = c.reponses.filter(r => r !== null && r !== '' && (!Array.isArray(r) || r.some(x => x !== ''))).length, ecrites = n ? `${n} réponse${pl(n)} sur ${c.qs.length}` : 'aucune réponse';
  ouvrirModale(`<h2 id="modale-titre">${fmt(reste > 0 ? `${nom} : reprendre ta copie ?` : `${nom} : temps écoulé`)}</h2>
    <p>${fmt(reste > 0 ? `L'épreuve a été interrompue, avec ${ecrites}. Le temps a continué : il te reste ${dureeTexte(reste)}.` : `L'épreuve a été interrompue et le temps est écoulé. Ta copie a été ramassée, avec ${ecrites}.`)}</p>
    <div class="actions"><button class="btn primaire" data-act="reprendre">${reste > 0 ? 'Reprendre l’épreuve' : 'Voir la correction'}</button><button class="btn" data-act="abandonner">Abandonner cette copie</button></div>`, act => {
    fermerModale();
    if (act === 'reprendre') reprendreCopie(c); else if (act === 'abandonner') { oublierCopie(); if (ensuite) ensuite(); else $('#b-demarrer').focus({ preventScroll: true }); }
  });
}
function reprendreCopie(c) {
  fermerAccueil(); fermerFiche(true);
  const p = partie = Object.assign(nouvellePartie(c.mode, undefined, c.qs, { avecVies: false, examen: true, origine: 'carte' }), { i: c.i, reponses: c.reponses, debut: c.debut, duree: c.duree, fin: c.debut + c.duree * 1000, gardee: c.texte });
  if (p.fin <= Date.now()) return rendreCopie(true);
  afficherEcran('quiz'); preparerQuiz(); afficherQuestion();
  if (partie === p) { majMinuterie(); p.tic = setInterval(majMinuterie, 250); }
}
/* Après chaque réponse. Copie reprise, rendue ou abandonnée dans un autre onglet : celui-ci s'arrête, pour ne pas la compter deux fois. */
function enregistrerCopie() { if (!garderCopie()) copieAilleurs(); }
function copieAilleurs() { fermerModale(); afficherCarte(); toast('Cette épreuve a été reprise ou terminée dans un autre onglet.', 5000); }
function majMinuterie() {
  const p = partie; if (!p || !p.examen || p.rendue) return;
  const reste = Math.max(0, Math.ceil((p.fin - Date.now()) / 1000)), el = $('#minuterie');
  el.innerHTML = `${ICONE.sablier}<span class="mn-val">${mmss(reste)}</span>`; el.classList.toggle('alerte', reste <= 60);
  for (const s of [300, 60]) if (reste <= s && !p.alertes[s] && p.duree > s) { p.alertes[s] = true; const t = s === 300 ? 'Plus que 5 minutes.' : 'Plus qu’une minute.'; toast(t); annoncer(t); Son.tic(); }
  if (reste <= 0) { toast('Temps écoulé : la copie est ramassée.', 4200); rendreCopie(true); }
}
function majNavEpreuve() {
  const p = partie; if (!p || !p.examen) return;
  $$('#quiz-pips .n-q').forEach((b, k) => { const r = repondue(k); b.classList.toggle('rempli', r); b.classList.toggle('actuel', k === p.i); b.setAttribute('aria-label', `Question ${k + 1}, ${r ? 'répondue' : 'sans réponse'}`); if (k === p.i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  $('#ep-prec').disabled = p.i === 0;
  $('#ep-suiv').hidden = p.i === p.qs.length - 1;
  const n = p.qs.filter((_, k) => repondue(k)).length;
  $('#ep-etat').textContent = `${n} réponse${pl(n)} sur ${p.qs.length}`;
}
function allerQuestion(k) { const p = partie; if (!p || !p.examen || p.rendue || k < 0 || k >= p.qs.length || k === p.i) return; p.i = k; Son.clic(); afficherQuestion(); enregistrerCopie(); }
function confirmerRendu() {
  const p = partie; if (!p || !p.examen) return;
  const vides = p.qs.length - p.qs.filter((_, k) => repondue(k)).length;
  ouvrirModale(`<h2 id="modale-titre">Rendre ta copie ?</h2><p>${fmt(vides ? `Il reste ${vides} question${pl(vides)} sans réponse. Une fois la copie rendue, tu ne pourras plus la modifier.` : 'Toutes les questions ont une réponse. Une fois la copie rendue, tu ne pourras plus la modifier.')}</p><div class="actions"><button class="btn primaire" data-act="rendre">Rendre ma copie</button><button class="btn" data-act="non">Continuer l’épreuve</button></div>`,
    act => { fermerModale(); if (act === 'rendre') rendreCopie(false); });
}
function rendreCopie(auto) {
  const p = partie; if (!p || !p.examen || p.rendue) return;
  if (!garderCopie()) return copieAilleurs();
  p.rendue = true; oublierCopie(); clearInterval(p.tic); p.tic = 0; fermerModale(); relire();
  const corr = p.qs.map((q, k) => (repondue(k) ? corriger(q, p.reponses[k]) : { ok: false, motif: 'vide' }));
  corr.forEach((r, k) => { if (repondue(k)) noter(p.qs[k].comp, r.ok); });
  const bonnes = corr.filter(r => r.ok).length, N = p.qs.length;
  const res = { mode: p.mode, qs: p.qs, reponses: p.reponses, corr, bonnes, N, auto, temps: Math.round((Math.min(Date.now(), p.fin) - p.debut) / 1000) };
  if (p.mode === 'blanc') {
    res.precedent = S.blancs.length ? S.blancs[S.blancs.length - 1] : null;
    S.blancs.push({ t: Math.min(Date.now(), p.fin), bonnes, n: N, tiers: !!S.tiers }); S.blancs = S.blancs.slice(-12); res.points = 6 * bonnes / N;
  } else {
    const note = Math.round(200 * bonnes / N) / 10; res.note = note; res.mention = mentionDe(note);
    S.finale.essais++; res.record = note > S.finale.meilleure;
    if (res.record) { S.finale.meilleure = note; S.finale.date = Date.now(); }
    res.premiere = note >= 10 && !S.finale.faite; if (note >= 10) S.finale.faite = true;
  }
  sauver(); majHUD(); partie = null;
  afficherCopie(res);
}
function itemCopie(q, rep, r, k) {
  const ok = r.ok, vide = r.motif === 'vide', motif = ok ? r.remarque || '' : motifTexte(r, q, rep), fig = figureHTML(q.fig);
  return `<li class="c-item ${ok ? 'c-ok' : 'c-ko'}">
    <div class="c-entete"><span class="c-num">${k + 1}</span><span class="c-slot">${fmt(q.slot || '')}</span><span class="c-marque">${ok ? ICONE.v : ICONE.x}<span>${ok ? 'Juste' : vide ? 'Sans réponse' : 'Faux'}</span></span></div>
    <div class="c-corps${fig ? ' avec-fig' : ''}${estScript(q) ? ' avec-script' : ''}"><div class="c-enonce">${fmt(q.q)}</div>${fig ? `<div class="c-fig">${fig}</div>` : ''}</div>
    <p class="c-rep"><span class="etiq">Ta réponse :</span> ${reponseEleveHTML(q, rep)}</p>
    ${motif ? `<p class="c-motif">${fmt(motif)}</p>` : ''}${ok ? '' : `<p class="c-bonne"><span class="etiq">Bonne réponse :</span> ${reponseHTML(q)}</p>`}
    <details class="c-expli"${ok ? '' : ' open'}><summary>Explication</summary><p>${fmt(q.e)}</p></details></li>`;
}
function afficherCopie(res) {
  const u = U(), c = $('#copie'), finale = res.mode === 'finale';
  let tete, actions;
  if (finale) {
    const m = res.mention;
    tete = `<div class="c-score${m ? ' recu' : ''}"><span class="c-note">${virgule(res.note)}</span><span class="c-sur">/20</span></div>
      <p class="c-verdict">${m ? fmt(`${MENTIONS[m]}${m === 'tbf' ? ', avec les félicitations du jury' : ''}. Grade : ${u.grades[m]}.`) : fmt(`Pas encore : il faut au moins 10 sur 20, soit 5 bonnes réponses sur 9. Les questions ratées reviendront dans tes énigmes du jour.`)}</p>
      ${res.record && S.finale.essais > 1 ? `<p class="c-record">${fmt('Nouveau record !')}</p>` : ''}`;
    actions = m ? `<button class="btn primaire" data-act="tresor">${fmt(u.ouvrir)}</button><button class="btn" data-act="carte">Retour à la carte</button>` : `<button class="btn primaire" data-act="carte">Retour à la carte</button><button class="btn" data-act="journal">${fmt(u.journal)}</button>`;
  } else {
    const pr = res.precedent, diff = pr ? res.bonnes - pr.bonnes : 0;
    tete = `<div class="c-score"><span class="c-note">${virgule(res.points)}</span><span class="c-sur">/6</span></div>
      <p class="c-verdict">${fmt(`${res.bonnes} bonne${pl(res.bonnes)} réponse${pl(res.bonnes)} sur ${res.N}, soit environ ${virgule(res.points)} point${res.points >= 2 ? 's' : ''} sur les 6 de la partie 1.`)}</p>
      ${pr ? `<p class="c-record">${fmt(diff > 0 ? `${diff} bonne${pl(diff)} réponse${pl(diff)} de plus qu'au brevet blanc précédent.` : diff < 0 ? `${-diff} bonne${pl(-diff)} réponse${pl(-diff)} de moins qu'au brevet blanc précédent.` : 'Autant de bonnes réponses qu’au brevet blanc précédent.')}</p>` : ''}`;
    actions = `<button class="btn primaire" data-act="journal">${fmt(u.journal)}</button><button class="btn" data-act="blanc">Nouveau brevet blanc</button><button class="btn" data-act="carte">Retour à la carte</button>`;
  }
  c.innerHTML = `<header class="c-tete"><h2>${fmt(finale ? `${u.finale.titre} : ta copie corrigée` : 'Brevet blanc : ta copie corrigée')}</h2>${res.auto ? `<p class="c-auto">${fmt('Temps écoulé : la copie a été ramassée.')}</p>` : ''}${tete}<div class="actions">${actions}</div></header>
    <ol class="c-liste">${res.qs.map((q, k) => itemCopie(q, res.reponses[k], res.corr[k], k)).join('')}</ol><div class="actions c-pied">${actions}</div>`;
  c.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
    if (a === 'tresor') afficherTresor(res.premiere); else if (a === 'journal') afficherJournal(); else if (a === 'blanc') introEpreuve('blanc'); else afficherCarte();
  };
  afficherEcran('copie'); c.scrollTop = 0;
  setTimeout(() => $('.btn.primaire', c)?.focus({ preventScroll: true }), 120);
  if (finale && res.mention) { Son.relique(); setTimeout(() => gerbeSur($('.c-score', c), { n: 70, vitesse: 6 }), 300); }
}
