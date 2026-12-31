/* =====================================================================
   ÉDITION DU MASSACHUSETTS · ce qui change dans le moteur (2/2) : écrans, après m4-interface.js
   ---------------------------------------------------------------------
   Seulement des déclarations de fonctions : le jeu démarre à la fin de m4-interface.js, avant toute instruction placée ici.
   ===================================================================== */
/* Estimation : nombre de bonnes réponses attendu au simulacro, avec la même méthode que le jeu français. */
function estimation() {
  const vues = new Set(), cases = PLAN_BREVET.map(slot => moyenne(lotsSlot(slot).map(lot => { const cs = [...new Set(lot.map(it => groupe(it.comp)))]; cs.forEach(c => vues.add(c)); return moyenne(cs.map(intervalle)); })));
  const [bas, haut] = moyenne(cases).map(x => PLAN_BREVET.length * x), connues = [...vues].filter(c => niveauComp(c) !== 'nouveau').length;
  return { bas: Math.floor(bas), haut: Math.ceil(haut), couverture: vues.size ? connues / vues.size : 0 };
}
function jaugeSVG(est, dernier) {
  const N = PLAN_BREVET.length, W = 320, x = v => f1(16 + v / N * (W - 32)); let s = '';
  for (let v = 0; v <= N; v++) s += `<path class="j-tic" d="M${x(v)} 30V38"/><text class="j-gr" x="${x(v)}" y="54">${v}</text>`;
  if (est.couverture > 0) s += `<rect class="j-bande" x="${x(est.bas)}" y="22" width="${f1(x(est.haut) - x(est.bas))}" height="24" rx="3"/>`;
  if (dernier) s += `<path class="j-repere" d="M${x(N * dernier.bonnes / dernier.n)} 20l-6 -10h12z"/>`;
  return `<svg class="jauge" viewBox="0 0 ${W} 60" aria-hidden="true"><path class="j-axe" d="M16 34H${W - 16}"/>${s}</svg>`;
}
function texteSerie(auj) {
  const { n, dernier } = S.serie, days = n === 1 ? '1 day' : `${n} days in a row`;
  if (!n) return 'No streak in progress.';
  if (dernier === auj) return `Streak: ${days}, including today.`;
  if (dernier === veille()) return `Streak: ${days}. Play today to extend it.`;
  return `Last streak: ${days}, ${n > 1 ? 'until' : 'on'} ${dateFr(dernier + 'T00:00:00', { day: 'numeric', month: 'long' })}.`;
}
function afficherJournal() {
  const u = U(), j = $('#journal'), N = PLAN_BREVET.length, est = estimation(), dernier = S.blancs[S.blancs.length - 1], auj = jourISO(), fait = S.jour.date === auj, daily = u.defiJour.toLowerCase();
  const estTexte = est.couverture > 0
    ? `Based on your answers, you would get between ${est.bas} and ${est.haut} of the ${N} questions right on a practice test. ${est.couverture < .6 ? 'You have not practiced some skills yet: this range will get narrower as you explore the trail.' : 'The more you review, the narrower this range becomes.'}`
    : 'No estimate yet: explore the trail or take a practice test.';
  const histo = S.blancs.slice(-5).reverse().map(b => `<li><span>${dateCourte(b.t)}</span><strong>${b.bonnes} / ${b.n}</strong><span class="j-det">${b.tiers ? 'with extra time' : ''}</span></li>`).join('');
  const porRepasar = [...new Set([...new Set(ETAPES.filter(jouable).flatMap(itemsEtape).filter(it => !it.horsPlan).map(it => it.comp))].filter(c => S.comp[c] && S.comp[c].n && (!S.comp[c].dr || Date.now() >= S.comp[c].due)).sort((a, b) => (S.comp[a].dr - S.comp[b].dr) || (S.comp[a].due - S.comp[b].due)).map(nomComp))].slice(0, 4);
  const mondesHTML = MONDES.filter(mondeOuvert).map(m => {
    const pr = progM(m.id);
    const lignes = m.etapes.map(e => `<li><button class="j-etape" data-etape="${e.id}"><span class="j-gl">${svgGlyphe(e.glyphe)}</span><span class="j-txt"><span class="j-nom">${fmt(e.titre)}</span><span class="j-lieu">${fmt(`${nomEtape(e)}, ${e.niveau}`)}</span></span>${barreMaitrise(compsEtape(e))}${etoilesHTML(progE(e.id).etoiles)}</button></li>`).join('');
    return `<section class="j-monde"><h4><span class="j-gl">${svgGlyphe(m.glyphe)}</span><span>${fmt(m.titre)}<small>${fmt(nomMonde(m))}</small></span><span class="pastille${pr.relique ? '' : ' terne'}">${fmt(`${cap(m.relique)}: ${pr.relique ? 'found' : 'to find'}`)}</span></h4><ul>${lignes}</ul></section>`;
  }).join('');
  j.innerHTML = `<header class="j-tete"><h2 tabindex="-1">${fmt(u.journal)}</h2><p class="j-compte">${fmt('Trial version: for now, only the Functions world is open.')}</p></header>
    <div class="j-grille">
      <section class="j-carte j-estim"><h3>${fmt('Practice Test: Functions')}</h3>${jaugeSVG(est, dernier)}<p>${fmt(estTexte)}</p>
        ${dernier ? `<p class="j-dernier">${fmt(`Last practice test: ${dernier.bonnes} out of ${dernier.n} (${dateCourte(dernier.t)}).`)}</p>` : ''}
        <div class="j-actions"><button class="btn primaire" data-act="blanc">${fmt(`Practice test, ${dureeTexte(dureeEpreuve())}`)}</button></div>
        ${histo ? `<ol class="j-histo" aria-label="Latest practice tests">${histo}</ol>` : ''}</section>
      <section class="j-carte j-jour"><h3>${ICONE.feu}${fmt(u.defiJour)}</h3>
        <p>${fmt(fait ? `You already played today: ${S.jour.bonnes} out of ${S.jour.n}. You can play again to practice.` : `${cap(enLettres(NB_JOUR))} questions chosen for you, including a new one. What you miss comes back the next day; what you know comes back later and later. At the end, there is an optional question to go further.`)}</p>
        <p class="j-serie">${fmt(texteSerie(auj))}</p>
        ${porRepasar.length ? `<p class="j-sous">${fmt('Review these first:')}</p><ul class="j-revoir">${porRepasar.map(nom => `<li>${fmt(nom)}</li>`).join('')}</ul>` : ''}
        <div class="j-actions"><button class="btn${fait ? '' : ' primaire'}" data-act="jour">${fmt(`${fait ? 'Repeat' : 'Start'} the ${daily}`)}</button></div></section>
    </div>
    <section class="j-progres"><h3>${fmt('Progress by topic')}</h3><p class="legende">${LEGENDE.map(([k, t]) => `<span><i class="bm-${k}"></i>${t}</span>`).join('')}</p><div class="j-mondes">${mondesHTML}</div></section>`;
  j.onclick = e => {
    const b = e.target.closest('[data-act], [data-etape]'); if (!b) return;
    if (b.dataset.etape) return allerEtape(b.dataset.etape);
    if (b.dataset.act === 'blanc') introEpreuve('blanc'); else if (b.dataset.act === 'jour') lancer('jour');
  };
  afficherEcran('journal'); j.scrollTop = 0;
  setTimeout(() => { if ($('#modale').hidden) $('h2', j)?.focus?.({ preventScroll: true }); }, 60);
}
function modaleAide() {
  const u = U(), min = NB_ETAPE - NB_VIES + 1;
  ouvrirModale(`<h2 id="modale-titre">How to play</h2><ol class="aide">
    <li>${fmt(`On the trail, choose ${/^a/.test(u.monde) ? 'an' : 'a'} ${u.monde} and then ${u.unLieu}: ${enLettres(NB_ETAPE)} questions are waiting for you. For some, you choose an answer; for others, you write it with the math keypad.`)}</li>
    <li>${fmt(`Each mistake costs you ${u.uneVie}. The ${ORDINAUX[NB_VIES]} mistake ends the round. You complete the stage with at least ${min} correct answers: one star for ${min}, two for ${min + 1}, and three if everything is correct on the first try.`)}</li>
    <li>${fmt('When you write a wrong answer, you get an explanation and a second try. If only the way you wrote it needs a fix, you lose nothing.')}</li>
    <li>${fmt(`Each stage ends with a “${PLUS}” question: it does not count in your score and costs you nothing.`)}</li>
    <li>${fmt(`Complete all the stages of ${/^a/.test(u.monde) ? 'an' : 'a'} ${u.monde} to open its challenge: ${NB_DEFI} mixed questions. If you succeed, you win the relic.`)}</li>
    <li>${fmt(`${u.elJournal} has practice tests with ${enLettres(PLAN_BREVET.length)} questions and the ${u.defiJour.toLowerCase()}: what you miss comes back the next day; what you know comes back later and later. A day counts in your streak when you answer all ${enLettres(NB_JOUR)} questions, and the day changes at midnight.`)}</li>
    <li>${fmt('Your progress is saved in the browser on this device. Always open the game in the same one: in another browser, in private mode, or from another app, you might start from zero.')}</li>
    <li>${fmt('With a keyboard: A, B, C, D (or 1 to 4) to choose, T or F for true or false, Enter to check or continue. To write an answer: / for a fraction, * to multiply.')}</li></ol>
    <div class="actions"><button class="btn primaire" data-act="ok">Got it</button></div>`, () => fermerModale());
}
function majAccueil() {
  const u = U(), deja = Object.keys(S.etapes).length > 0 || Object.keys(S.comp).length > 0;
  $('#acc-accroche').innerHTML = fmt(u.accroche);
  $('#acc-histoire').innerHTML = fmt(u.histoire);
  $('#acc-nom-label').innerHTML = fmt(u.nomChamp);
  $('#b-demarrer').innerHTML = fmt(deja ? u.reprendre : u.demarrer);
  $('#acc-progres').innerHTML = fmt(deja ? `Stars: ${totalEtoiles()} out of ${maxEtoiles()}.` : EXAMEN.mention);
  $$('input[name="univers"]').forEach(i => { i.checked = i.value === S.univers; });
  if (document.activeElement !== $('#acc-nom')) $('#acc-nom').value = S.nom || '';
}
/* Épreuve finale et diplôme : fermés tant que les quatre mondes ne sont pas écrits. */
function afficherTresor() {}
function diplomeHTML() { return ''; }
