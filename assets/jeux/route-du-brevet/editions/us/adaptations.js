/* =====================================================================
   ÉDITION DU MASSACHUSETTS · ce qui change dans le moteur (1/2), avant m4-interface.js
   ---------------------------------------------------------------------
   Même principe que l'édition colombienne (editions/co/adaptations.js) : le moteur français n'est pas modifié, une fonction déclarée
   de nouveau plus loin dans le même bloc remplace la première. Les écrans de m4-interface.js sont récrits dans ecrans.js, placé après lui.
   Rien ici ne nomme un examen ni un État : ce qui en dépend vient de examen.js (EXAMEN, PLAN_BREVET) et de univers.js.
   ===================================================================== */
Object.assign(ASTRE_MONDE, { numbers: 'desert', functions: 'ocean', geometry: 'glace', statistics: 'anneaux' });

/* ---------- Entraînement ---------- */
const correctAnswers = n => `${n} correct answer${n === 1 ? '' : 's'}`;
function introEpreuve(mode) {
  const gardee = lireCopie(); if (gardee) return proposerReprise(gardee, () => introEpreuve(mode));
  const regles = () => `${ICONE.sablier}<span>${fmt(`${dureeTexte(dureeEpreuve())}, no calculator${S.tiers ? ', extra time included' : ''}. The game chose this time limit: it is not an official rule.`)}</span>`;
  ouvrirModale(`<h2 id="modale-titre">Practice Test: Functions</h2>
    <p>${fmt(`${cap(enLettres(PLAN_BREVET.length))} questions, some multiple-choice and some with an answer to write. That is about the number of questions on functions in a full ${EXAMEN.nom} test.`)}</p>
    <ul class="regles"><li id="regle-duree">${regles()}</li>
      <li>${ICONE.journal}<span>${fmt('You can move from one question to another and change your answers until you submit.')}</span></li>
      <li>${ICONE.v}<span>${fmt('You will see the correct answers after you submit.')}</span></li>
      <li>${ICONE.sablier}<span>${fmt('If the page closes by accident, open the game again: your answers are saved on this device. But the clock keeps running.')}</span></li></ul>
    <label class="interrupteur"><span class="i-txt"><span class="i-titre">Extra time</span><span class="i-desc">${fmt('One third more time, if you need it')}</span></span><input type="checkbox" role="switch" id="intro-tiers"${S.tiers ? ' checked' : ''}><span class="i-piste" aria-hidden="true"></span></label>
    <div class="actions"><button class="btn primaire" data-act="go">Start</button><button class="btn" data-act="non">Not now</button></div>`,
  act => { fermerModale(); if (act === 'go') lancer(mode); });
  $('#intro-tiers').addEventListener('change', e => { S.tiers = e.target.checked; sauver(); $('#regle-duree').innerHTML = regles(); });
}
function afficherCopie(res) {
  const u = U(), c = $('#copie'), pr = res.precedent, diff = pr ? res.bonnes - pr.bonnes : 0;
  const actions = `<button class="btn primaire" data-act="journal">${fmt(u.journal)}</button><button class="btn" data-act="blanc">New practice test</button><button class="btn" data-act="carte">Back to the map</button>`;
  c.innerHTML = `<header class="c-tete"><h2>Practice Test: your answers</h2>${res.auto ? `<p class="c-auto">${fmt('Time ran out: your answers were submitted automatically.')}</p>` : ''}
    <div class="c-score"><span class="c-note">${res.bonnes}</span><span class="c-sur">/${res.N}</span></div>
    <p class="c-verdict">${fmt(`${correctAnswers(res.bonnes)} out of ${res.N}. The state calculates official scores in another way: use this number only to compare your practice tests.`)}</p>
    ${pr ? `<p class="c-record">${fmt(diff > 0 ? `${diff} more than on your last practice test.` : diff < 0 ? `${-diff} fewer than on your last practice test.` : 'The same number of correct answers as on your last practice test.')}</p>` : ''}<div class="actions">${actions}</div></header>
    <ol class="c-liste">${res.qs.map((q, k) => itemCopie(q, res.reponses[k], res.corr[k], k)).join('')}</ol><div class="actions c-pied">${actions}</div>`;
  c.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'journal') afficherJournal(); else if (a === 'blanc') introEpreuve('blanc'); else afficherCarte(); };
  afficherEcran('copie'); c.scrollTop = 0;
  setTimeout(() => $('.btn.primaire', c)?.focus({ preventScroll: true }), 120);
}
