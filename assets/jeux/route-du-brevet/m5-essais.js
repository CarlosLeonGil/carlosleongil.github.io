/* ===================== La Route du Brevet · accès pour les tests automatisés =====================
   Jamais publié : le gabarit n'ajoute ce fichier que dans l'environnement Hugo « essais »
   (hugo server --environment essais), et la campagne de tests vérifie son absence du site. */

/* Solution de la question en cours, pour les tests automatisés. */
function solution() {
  const q = partie && partie.qs[partie.i]; if (!q) return null;
  switch (q.type) {
    case 'qcm': return { type: 'qcm', k: q.bonne };
    case 'vf': return { type: 'vf', v: q.rep };
    case 'num': return { type: 'num', t: q.forme === 'decimal' ? txtQ(q.rep, 'dec') : txtQ(q.rep) };
    case 'expr': return { type: 'expr', t: q.rep };
    case 'decomp': return { type: 'decomp', t: q.repTex.replace(/\\times/g, '×').replace(/[{}]/g, '') };
    case 'gabarit': return { type: 'gabarit', t: q.champs.map(c => txtQ(c.rep, 'dec')) };
    case 'ordre': return { type: 'ordre', ordre: q.items.map((_, i) => i).sort((a, b) => q.items[a].val.cmp(q.items[b].val)) };
    default: return null;
  }
}

/* État, solution, partie construite à partir de questions choisies : un générateur (« fon.image ») ou le rang d'un élément d'une étape (« graphiques#14 »). */
window.__route = {
  get partie() { return partie; }, get etat() { return S; }, get vue() { return vue; }, solution, Q, txtQ,
  essai(gens, mode = 'etape') {
    const ou = g => (g.includes('#') ? g.split('#')[0] : GEN_ETAPE[g]);
    const qs = gens.map(g => fabriquer(g.includes('#') ? itemsEtape(etape(ou(g)))[+g.split('#')[1]] : { gen: g, poids: 1, comp: g, e: etape(ou(g)) })), examen = mode !== 'etape';
    if (examen) qs.forEach(q => { q.slot = nomComp(q.comp); });
    fermerAccueil(); fermerFiche(true);
    partie = { mode, id: ou(gens[0]), qs, i: 0, vies: examen ? 0 : NB_VIES, avecVies: !examen, examen, bonnes: 0, res: [], verrou: false, minuteur: 0, reponses: qs.map(() => null), fin: 0, tic: 0, alertes: {}, origine: 'carte' };
    afficherEcran('quiz'); preparerQuiz(); afficherQuestion(); if (examen) demarrerEpreuve();
  }
};
