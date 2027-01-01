/* ===================== La Route du Brevet · moteur 4/4 : écrans, journal, diplôme ===================== */

/* ---------- Écrans ---------- */
let ecranActif = 'carte', derniereCopie = null;
function afficherEcran(nom) {
  $$('.ecran').forEach(e => e.classList.toggle('actif', e.id === 'ecran-' + nom));
  $('#toast').classList.remove('visible');
  ecranActif = nom; majRetour();
  document.body.classList.toggle('sur-carte', nom === 'carte'); document.body.classList.toggle('sur-raison', nom === 'raison');
}
function majRetour() {
  const b = $('#b-retour'); let txt = '';
  if (ecranActif === 'quiz') txt = partie && partie.examen ? 'Quitter' : 'Carte';
  else if (ecranActif === 'carte') txt = vue !== 'route' && accueilFerme() ? U().retourRoute : '';
  else txt = 'Carte';
  b.hidden = !txt; $('#b-retour-txt').textContent = txt;
  $('#hud-titre').hidden = !!txt; $('#hud').classList.toggle('avec-retour', !!txt);
  $('#hud').classList.toggle('en-quiz', ecranActif === 'quiz');
  if (txt) poserSentinelle();
}
/* Touche Retour du navigateur ou du téléphone : elle fait ce que fait le bouton Retour du jeu, au lieu de quitter la page. Une entrée de plus
   dans l'historique, la sentinelle, est posée quand ce bouton apparaît ; la touche la consomme, puis le jeu la repose s'il le faut. */
let sentinelle = !!(history.state && history.state.jeu);
function poserSentinelle() { if (sentinelle) return; try { history.pushState({ jeu: true }, ''); sentinelle = true; } catch (e) { /* historique refusé : la touche quitte la page */ } }
function toucheRetour(e) {
  sentinelle = !!(e.state && e.state.jeu); if (sentinelle) return;
  if (!$('#modale').hidden) { const h = modaleRetour; if (modaleFermable) { fermerModale(); if (h) h('echap'); } else h('carte'); }
  else if (ficheId) fermerFiche();
  else if (!$('#b-retour').hidden) $('#b-retour').click();
  else return history.back(); // rien à fermer dans le jeu : la touche quitte la page, comme partout
  majRetour();
}
function afficherCarte() {
  arreterChrono(); if (partie && partie.tic) clearInterval(partie.tic); partie = null;
  afficherEcran('carte'); dessinerCarte();
}
function quitterPartie() {
  const p = partie, enCours = !p.verrou; arreterChrono();
  if (p.bilan) return terminer();
  ouvrirModale(`<h2 id="modale-titre">${p.examen ? 'Quitter l’épreuve ?' : 'Retour à la carte ?'}</h2><p>${fmt(p.examen ? 'Ta copie ne sera pas corrigée et cette épreuve ne comptera pas.' : U().quitter)}</p><div class="actions"><button class="btn primaire" data-act="rester">${p.examen ? 'Continuer l’épreuve' : 'Continuer la partie'}</button><button class="btn" data-act="quitter">${p.examen ? 'Quitter l’épreuve' : 'Retour à la carte'}</button></div>`, act => {
    fermerModale();
    if (act === 'quitter') { const o = p.origine; if (p.examen) oublierCopie(); afficherCarte(); if (o === 'journal') afficherJournal(); }
    else if (enCours && partie && !partie.examen) demarrerChrono();
  });
}

/* ---------- Journal de bord ---------- */
const jourBrevet = () => new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(DATE_BREVET + 'T00:00:00'));
function intervalle(c) { const s = suivi(c); if (!s || !s.n) return [0, 1]; const m = .45 / Math.sqrt(s.n); return [Math.max(0, s.ew - m), Math.min(1, s.ew + m)]; }
/* Estimation de la partie 1 (sur 6) : chaque question du plan vaut 6/9 de point, et chacun de ses lots a la même chance d'être tiré ;
   une compétence jamais travaillée compte pour « entre 0 et 1 », ce qui élargit la fourchette. */
const moyenne = couples => [0, 1].map(k => (couples.length ? couples.reduce((t, c) => t + c[k], 0) / couples.length : k));
function estimation() {
  const vues = new Set(), cases = PLAN_BREVET.map(slot => moyenne((slot.ou ? [slot, slot.ou] : [slot]).map(s => moyenne(lotsSlot(s).map(lot => {
    const cs = [...new Set(lot.map(it => groupe(it.comp)))]; cs.forEach(c => vues.add(c)); return moyenne(cs.map(intervalle));
  })))));
  const [bas, haut] = moyenne(cases).map(x => 6 * x), connues = [...vues].filter(c => niveauComp(c) !== 'nouveau').length;
  return { bas: Math.floor(bas * 2) / 2, haut: Math.ceil(haut * 2) / 2, couverture: vues.size ? connues / vues.size : 0 };
}
function jaugeSVG(est, dernier) {
  const W = 320, x = v => f1(16 + v / 6 * (W - 32)); let s = '';
  for (let v = 0; v <= 6; v++) s += `<path class="j-tic" d="M${x(v)} 30V38"/><text class="j-gr" x="${x(v)}" y="54">${v}</text>`;
  if (est.couverture > 0) s += `<rect class="j-bande" x="${x(est.bas)}" y="22" width="${f1(x(est.haut) - x(est.bas))}" height="24" rx="3"/>`;
  if (dernier) { const v = 6 * dernier.bonnes / dernier.n; s += `<path class="j-repere" d="M${x(v)} 20l-6 -10h12z"/>`; }
  return `<svg class="jauge" viewBox="0 0 ${W} 60" aria-hidden="true"><path class="j-axe" d="M16 34H${W - 16}"/>${s}</svg>`;
}
const LEGENDE = [['auto', 'automatisé'], ['maitrise', 'maîtrisé'], ['cours', 'en cours'], ['revoir', 'à revoir'], ['nouveau', 'pas encore vu']];
function texteSerie(auj) {
  const { n, dernier } = S.serie, jours = `${n} jour${n > 1 ? "s d'affilée" : ''}`;
  if (!n) return 'Aucune série en cours.';
  if (dernier === auj) return `Série : ${jours}, aujourd'hui compris.`;
  if (dernier === veille()) return `Série : ${jours}. Joue aujourd'hui pour la prolonger.`;
  return `Dernière série : ${jours}, ${n > 1 ? "jusqu'au" : 'le'} ${dateFr(dernier + 'T00:00:00', { day: 'numeric', month: 'long' })}.`;
}
function afficherJournal() {
  const u = U(), j = $('#journal'), J = joursAvant(DATE_BREVET), est = estimation(), dernier = S.blancs[S.blancs.length - 1], auj = jourISO();
  const compte = J > 1 ? `J−${J} avant l'épreuve de mathématiques du brevet, le ${jourBrevet()}.` : J === 1 ? 'Demain : épreuve de mathématiques du brevet. Repose-toi bien !' : J === 0 ? "C'est aujourd'hui : bonne épreuve !" : "L'épreuve de mathématiques du brevet 2027 est passée.";
  const estTexte = est.couverture > 0
    ? `D'après tes réponses, ta partie 1 vaudrait entre ${virgule(est.bas)} et ${virgule(est.haut)} points sur 6. ${est.couverture < .6 ? 'Une partie des thèmes n’a pas encore été travaillée : la fourchette se resserrera à mesure que tu explores la route.' : 'Plus tu révises, plus la fourchette se resserre.'}`
    : 'Pas encore d’estimation : explore la route ou lance un brevet blanc.';
  const histo = S.blancs.slice(-5).reverse().map(b => `<li><span>${dateCourte(b.t)}</span><strong>${virgule(6 * b.bonnes / b.n)} / 6</strong><span class="j-det">${b.bonnes} sur ${b.n}${b.tiers ? ', tiers-temps' : ''}</span></li>`).join('');
  const aRevoir = [...new Set([...new Set(ETAPES.filter(jouable).flatMap(itemsEtape).filter(it => !it.horsPlan).map(it => it.comp))].filter(c => S.comp[c] && S.comp[c].n && (!S.comp[c].dr || Date.now() >= S.comp[c].due)).sort((a, b) => (S.comp[a].dr - S.comp[b].dr) || (S.comp[a].due - S.comp[b].due)).map(nomComp))].slice(0, 4);
  const fait = S.jour.date === auj, problemes = RAISONNEMENTS.filter(s => mondeOuvert(monde(s.monde)));
  const mondesHTML = MONDES.map(m => {
    const pr = progM(m.id), ouvert = mondeOuvert(m);
    const lignes = m.etapes.map(e => {
      if (!jouable(e)) return `<li><span class="j-etape bientot"><span class="j-gl">${svgGlyphe(e.glyphe)}</span><span class="j-txt"><span class="j-nom">${fmt(e.titre)}</span><span class="j-lieu">${fmt(ouvert ? 'Bientôt' : 'Ouverture prochaine')}</span></span></span></li>`;
      const p = progE(e.id);
      return `<li><button class="j-etape" data-etape="${e.id}"><span class="j-gl">${svgGlyphe(e.glyphe)}</span><span class="j-txt"><span class="j-nom">${fmt(e.titre)}</span><span class="j-lieu">${fmt(`${nomEtape(e)}, ${e.niveau}`)}</span></span>${barreMaitrise(compsEtape(e))}${etoilesHTML(p.etoiles)}</button></li>`;
    }).join('');
    return `<section class="j-monde"><h4><span class="j-gl">${svgGlyphe(m.glyphe)}</span><span>${fmt(m.titre)}<small>${fmt(nomMonde(m))}</small></span><span class="pastille${pr.relique ? '' : ' terne'}">${fmt(pr.relique ? `${cap(m.relique)} trouvée` : `${cap(m.relique)} à trouver`)}</span></h4><ul>${lignes}</ul></section>`;
  }).join('');
  j.innerHTML = `<header class="j-tete"><h2 tabindex="-1">${fmt(u.journal)}</h2><p class="j-compte">${fmt(compte)}</p></header>
    <div class="j-grille">
      <section class="j-carte j-estim"><h3>${fmt('Partie 1 du brevet : automatismes')}</h3>${jaugeSVG(est, dernier)}<p>${fmt(estTexte)}</p>
        ${dernier ? `<p class="j-dernier">${fmt(`Dernier brevet blanc : ${virgule(6 * dernier.bonnes / dernier.n)} sur 6 (${dateCourte(dernier.t)}).`)}</p>` : ''}
        <div class="j-actions"><button class="btn primaire" data-act="blanc">${fmt(`Brevet blanc, ${dureeTexte(dureeEpreuve())}`)}</button></div>
        ${histo ? `<ol class="j-histo" aria-label="Derniers brevets blancs">${histo}</ol>` : ''}</section>
      <section class="j-carte j-jour"><h3>${ICONE.feu}${fmt(u.defiJour)}</h3>
        <p>${fmt(fait ? `Fait aujourd'hui : ${S.jour.bonnes} sur ${S.jour.n}. Tu peux recommencer pour t'entraîner.` : `${cap(enLettres(NB_JOUR))} questions choisies pour toi, dont une nouvelle : ce que tu as raté revient le lendemain, ce que tu réussis revient de plus en plus tard. À la fin, une question facultative pour aller plus loin.`)}</p>
        <p class="j-serie">${fmt(texteSerie(auj))}</p>
        ${aRevoir.length ? `<p class="j-sous">${fmt('À revoir en priorité :')}</p><ul class="j-revoir">${aRevoir.map(nom => `<li>${fmt(nom)}</li>`).join('')}</ul>` : ''}
        <div class="j-actions"><button class="btn${fait ? '' : ' primaire'}" data-act="jour">${fmt(`${fait ? 'Rejouer' : 'Lancer'} les ${u.defiJour.toLowerCase()}`)}</button></div></section>
    </div>
    ${problemes.length ? `<section class="j-raison"><h3>${fmt('Partie 2 du brevet : raisonnement')}</h3><p>${fmt(`Lina, onze ans, habite un phare et pose des questions. ${cap(enLettres(problemes.length))} problème${pl(problemes.length)} à résoudre et à rédiger, calculatrice permise : le jeu vérifie ton résultat, et c'est toi qui relis ta copie, avec elle.`)}</p>
      <ul class="j-questions">${problemes.map(s => `<li><button class="j-question" data-raison="${s.id}"><span class="j-scene" aria-hidden="true">${ATELIERS[s.id].scene().replace(' role="img"', '').replace(/ aria-label="[^"]*"/, '')}</span><span class="j-nom">${fmt(s.titre)}</span><span class="j-lieu">${fmt(monde(s.monde).titre)}</span>${raisonFaite(s.id) ? '<span class="pastille">terminé</span>' : brouillonsR()[s.id] ? '<span class="pastille terne">commencé</span>' : ''}</button></li>`).join('')}</ul></section>` : ''}
    <section class="j-progres"><h3>${fmt('Progression par thème')}</h3><p class="legende">${LEGENDE.map(([k, t]) => `<span><i class="bm-${k}"></i>${t}</span>`).join('')}</p><div class="j-mondes">${mondesHTML}</div></section>`;
  j.onclick = e => {
    const b = e.target.closest('[data-act], [data-etape], [data-raison]'); if (!b) return;
    if (b.dataset.etape) return allerEtape(b.dataset.etape);
    if (b.dataset.raison) return ouvrirRaison(b.dataset.raison);
    if (b.dataset.act === 'blanc') introEpreuve('blanc'); else if (b.dataset.act === 'jour') lancer('jour');
  };
  afficherEcran('journal'); j.scrollTop = 0;
  setTimeout(() => { if ($('#modale').hidden) $('h2', j)?.focus?.({ preventScroll: true }); }, 60);
}
function allerEtape(id) {
  const e = etape(id); if (!e) return;
  afficherCarte();
  if (vue !== e.monde) { vue = e.monde; S.vue = vue; sauver(); dessinerCarte(); majRetour(); }
  setTimeout(() => ouvrirFiche(id, true), 180);
}

/* ---------- Trésor final et diplôme ---------- */
function sceneCoffre() {
  let rayons = ''; for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * .2; rayons += `<path d="M0 -10L${f1(Math.cos(a - .05) * 230)} ${f1(-10 + Math.sin(a - .05) * 230)}L${f1(Math.cos(a + .05) * 230)} ${f1(-10 + Math.sin(a + .05) * 230)}Z" fill="#F7DE8E" opacity="${i % 2 ? .16 : .28}"/>`; }
  return `<svg class="scene-tresor" viewBox="-160 -200 320 300" role="img" aria-label="Le coffre s’ouvre et révèle le compas d’Euclide"><g class="rayons">${rayons}</g><rect class="coffre-interieur" x="-76" y="-14" width="152" height="14"/><g class="relique-sortie"><g transform="translate(0 -20) scale(2.6)">${glyphe('finale')}</g></g><g class="coffre"><rect class="coffre-bois" x="-82" y="-10" width="164" height="92" rx="5"/><rect class="coffre-fer" x="-82" y="12" width="164" height="9"/><rect class="coffre-fer" x="-60" y="-10" width="10" height="92"/><rect class="coffre-fer" x="50" y="-10" width="10" height="92"/><rect class="coffre-or" x="-13" y="-6" width="26" height="30" rx="3"/><circle cx="0" cy="6" r="4" fill="#2B1D12"/></g><g class="couvercle"><path class="coffre-bois" d="M-84 -10H84V-38C84 -62 -84 -62 -84 -38Z"/><path d="M-55 -10V-49M55 -10V-49" style="stroke:#3E3328;stroke-width:10;fill:none"/><rect class="coffre-or" x="-13" y="-24" width="26" height="14" rx="2"/></g></svg>`;
}
function sceneArchive() {
  const A = a => `${f1(Math.cos(a) * 78)} ${f1(Math.sin(a) * 78)}`;
  let lames = '', rayons = '';
  for (let i = 0; i < 6; i++) lames += `<g transform="rotate(${i * 60})"><path class="lame" d="M0 0L${A(-Math.PI * 2 / 3)}A78 78 0 0 1 ${A(-Math.PI / 3)}Z"/></g>`;
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; rayons += `<path d="M0 0L${f1(Math.cos(a - .06) * 210)} ${f1(Math.sin(a - .06) * 210)}L${f1(Math.cos(a + .06) * 210)} ${f1(Math.sin(a + .06) * 210)}Z" fill="#FFB347" opacity="${i % 2 ? .12 : .22}"/>`; }
  return `<svg class="scene-tresor" viewBox="-150 -150 300 300" role="img" aria-label="L’archive s’ouvre et révèle le compas d’Euclide"><defs><radialGradient id="coeur-g"><stop offset="0" stop-color="#FFE2B5"/><stop offset=".5" stop-color="#FFB347" stop-opacity=".7"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient></defs><g class="rayons" style="transform-origin:0 0">${rayons}</g><circle r="112" fill="#0E1534" stroke="#5B6189" stroke-width="2"/><circle class="porte-anneau a1" r="100"/><circle class="porte-anneau a2" r="88"/><circle class="coeur-archive" r="78"/><g class="relique-sortie"><g transform="scale(2.6)">${glyphe('finale')}</g></g><g class="iris">${lames}</g></svg>`;
}
const signatureSVG = () => '<svg class="d-signature" viewBox="0 0 130 36" aria-hidden="true"><path d="M6 26c7-13 13-19 17-13s-6 15 2 9 9-17 15-13-4 13 4 9 8-11 13-9-2 9 6 7 10-7 15-7 6 3 12 1 11-6 16-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 32H126" stroke="currentColor" stroke-width=".7"/></svg>';
function sceauSVG() {
  if (S.univers === 'archipel') {
    let bord = ''; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, r = i % 2 ? 37 : 40; bord += `${i ? 'L' : 'M'}${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`; }
    return `<svg class="d-sceau" viewBox="-50 -50 100 100" aria-hidden="true"><path class="ruban" d="M-14 26L-24 48L-14 43L-8 52L0 30Z"/><path class="ruban" d="M14 26L24 48L14 43L8 52L0 30Z"/><path class="cire" d="${bord}Z"/><circle class="cire-int" r="29"/><g class="cire-gl" transform="scale(1.15)">${glyphe('finale')}</g></svg>`;
  }
  return `<svg class="d-sceau" viewBox="-50 -50 100 100" aria-hidden="true"><defs><linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB347"/><stop offset=".5" stop-color="#4FD1C5"/><stop offset="1" stop-color="#FF5D73"/></linearGradient></defs><path d="${hexagone(40)}" fill="url(#holo)" opacity=".9"/><path d="${hexagone(33)}" fill="#0B1026" stroke="#FFE2B5" stroke-width="1.2"/><g class="holo-gl" transform="scale(1.15)">${glyphe('finale')}</g></svg>`;
}
function diplomeHTML() {
  const u = U(), d = u.diplome, nom = (S.nom || '').trim(), note = S.finale.meilleure, m = mentionDe(note) || 'admis';
  return `<div class="diplome" id="diplome">
    <svg class="d-embleme" viewBox="-20 -20 40 40" aria-hidden="true">${glyphe('finale')}</svg>
    <p class="d-jury">${fmt(`${cap(d.jury)} décerne le`)}</p>
    <h2 class="d-titre">${fmt(d.titre)}</h2>
    <p class="d-sous">${fmt(d.sous)}</p>
    <p class="d-nom">${nom ? `à <strong>${echap(nom)}</strong>` : fmt(u.sansNom)}</p>
    <p class="d-motif">${fmt(`pour avoir réuni les ${enLettres(MONDES.length)} reliques de la Route du Brevet et réussi l'épreuve finale.`)}</p>
    <div class="d-resultat"><div class="d-note"><span class="d-note-val">${virgule(note)}</span><span class="d-note-sur">/20</span></div>
      <div class="d-mention"><strong>${fmt(MENTIONS[m])}</strong><span>${fmt(`Grade : ${u.grades[m]}`)}</span></div></div>
    ${m === 'tbf' ? `<p class="d-felic">${fmt(d.felicitations)}</p>` : ''}
    <div class="d-pied"><span class="d-date">${fmt(`Le ${dateLongue(S.finale.date || Date.now())}`)}</span><span class="d-signe">${signatureSVG()}<span>${fmt(`Pour ${d.jury}`)}</span></span></div>
    ${sceauSVG()}
    <p class="d-jeu">${fmt('Diplôme de jeu, sans valeur officielle.')}</p>
  </div>`;
}
function afficherTresor(nouveau) {
  const u = U(), t = $('#tresor');
  t.innerHTML = `<h2 class="tresor-titre">${fmt(u.tresorTitre)}</h2>${S.univers === 'archipel' ? sceneCoffre() : sceneArchive()}<p class="tresor-texte">${fmt(u.tresor)}</p>${diplomeHTML()}
    <div class="actions"><button class="btn primaire" data-act="imprimer">Imprimer le diplôme</button><button class="btn" data-act="carte">Retour à la carte</button><button class="btn" data-act="journal">${fmt(u.journal)}</button></div>`;
  afficherEcran('tresor'); t.scrollTop = 0;
  t.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'carte') afficherCarte(); else if (a === 'journal') afficherJournal(); else window.print(); };
  const sc = $('.scene-tresor', t);
  requestAnimationFrame(() => requestAnimationFrame(() => sc.classList.add('ouvert')));
  if (nouveau) { Son.tresor(); setTimeout(() => gerbeSur(sc, { n: 120, vitesse: 8, cone: Math.PI * .9, gravite: .14 }), 1100); }
  setTimeout(() => { if ($('#modale').hidden) $('.btn.primaire', t)?.focus({ preventScroll: true }); }, 400);
}

/* ---------- Modales ---------- */
let modaleRetour = null, modaleAvant = null, modaleFermable = true;
function ouvrirModale(html, surAction, fermable = true) {
  modaleAvant = document.activeElement; modaleFermable = fermable; modaleRetour = surAction;
  const m = $('#modale'), b = $('#modale-boite'); b.innerHTML = html; m.hidden = false;
  b.onclick = e => { const t = e.target.closest('[data-act]'); if (t && modaleRetour) modaleRetour(t.dataset.act, t); };
  // Le focus va au champ marqué data-focus, sinon au bouton principal ; jamais si l'élève est déjà dans la fenêtre.
  setTimeout(() => { if (!b.contains(document.activeElement)) (b.querySelector('[data-focus]') || b.querySelector('.btn.primaire') || b.querySelector('button, input'))?.focus({ preventScroll: true }); }, 40);
}
function fermerModale() {
  const m = $('#modale'); if (m.hidden) return;
  m.hidden = true; $('#modale-boite').innerHTML = ''; modaleRetour = null;
  if (modaleAvant && document.contains(modaleAvant) && modaleAvant.offsetParent !== null) modaleAvant.focus({ preventScroll: true });
}
function pieger(e) {
  const f = $$('#modale-boite button, #modale-boite input, #modale-boite summary').filter(x => !x.disabled);
  if (!f.length) return; const i = f.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
}
function modaleAide() {
  const u = U();
  ouvrirModale(`<h2 id="modale-titre">Comment jouer</h2><ol class="aide">
    <li>${fmt(`Choisis un ${u.monde} sur la route, puis une ${u.lieu} : ${enLettres(NB_ETAPE)} questions t'y attendent. Certaines se jouent en choisissant une réponse, d'autres en l'écrivant avec le clavier mathématique.`)}</li>
    <li>${fmt(`Chaque erreur te coûte ${u.uneVie}. À la ${ORDINAUX[NB_VIES]} erreur, la partie s'arrête. Avec au moins ${NB_ETAPE - NB_VIES + 1} bonnes réponses, l'étape est franchie : une étoile pour ${NB_ETAPE - NB_VIES + 1}, deux pour ${NB_ETAPE - NB_VIES + 2}, trois pour un sans-faute du premier coup.`)}</li>
    <li>${fmt(`Quand tu écris ta réponse, une erreur te donne d'abord un second essai, avec une explication. Si seule l'écriture est à revoir, comme une fraction à simplifier, corrige-la : tu ne perds rien.`)}</li>
    <li>${fmt(`Certaines étapes se terminent par une question « ${PLUS} » : elle ne compte pas dans ton score et ne te coûte rien.`)}</li>
    <li>${fmt(`Franchis toutes les étapes d'un ${u.monde} pour ouvrir son défi : ${NB_DEFI} questions mêlées. Réussis-le pour gagner la relique.`)}</li>
    <li>${fmt(`Les ${enLettres(MONDES.length)} reliques ouvrent l'épreuve finale : 9 questions en 20 minutes, comme la partie 1 du brevet, notées sur 20 avec une mention. Comme au brevet, il n'y a pas de second essai.`)}</li>
    <li>${fmt(`Le ${u.journal.toLowerCase()} estime ta partie 1, propose des brevets blancs et des énigmes du jour : ce que tu rates revient le lendemain, ce que tu réussis revient de plus en plus tard. Un jour compte dans ta série quand tu as répondu aux ${enLettres(NB_JOUR)} questions, et le jour change à minuit.`)}</li>
    <li>${fmt('Ta progression est gardée dans le navigateur de cet appareil. Ouvre toujours le jeu avec le même : dans un autre navigateur, en navigation privée ou depuis une autre application, tu pourrais repartir de zéro.')}</li>
    <li>${fmt(`Dans chaque ${u.monde}, Lina, onze ans, t'envoie une question à résoudre et à rédiger, comme dans la partie 2 du brevet. Prends ton temps : il n'y a ni score ni ${u.vie}, et tu peux revenir en arrière.`)}</li>
    <li>${fmt('Au clavier : A, B, C, D (ou 1 à 4) pour choisir, V ou F pour vrai ou faux, Entrée pour valider ou continuer. Pour écrire : / pour une fraction, ^ pour une puissance, * pour multiplier.')}</li></ol>
    <div class="actions"><button class="btn primaire" data-act="ok">Compris</button></div>`, () => fermerModale());
}
function modaleReglages() {
  const enCours = partie && !partie.verrou && !partie.examen; if (enCours) arreterChrono();
  const ligne = (cle, titre, desc) => `<label class="interrupteur"><span class="i-txt"><span class="i-titre">${titre}</span><span class="i-desc">${fmt(desc)}</span></span><input type="checkbox" role="switch" data-cle="${cle}"${S[cle] ? ' checked' : ''}><span class="i-piste" aria-hidden="true"></span></label>`;
  ouvrirModale(`<h2 id="modale-titre">Réglages</h2>
    <div class="reglage"><span class="i-titre">Univers</span><div class="segment" role="group" aria-label="Univers">${Object.keys(UNIVERS).map(k => `<button data-act="univers" data-val="${k}" aria-pressed="${S.univers === k}">${UNIVERS[k].nom}</button>`).join('')}</div></div>
    ${ligne('chrono', 'Mode chrono', '30 secondes par question à choix, 60 secondes par question à écrire (hors épreuves)')}
    ${ligne('tiers', 'Tiers-temps', 'Brevets blancs et épreuve finale : 26 min 40 s au lieu de 20 min')}
    ${ligne('clavierAppareil', 'Clavier de la tablette ou du téléphone', 'Utiliser le clavier de l’appareil à la place du clavier mathématique')}
    ${ligne('confort', 'Lecture confortable', 'Texte plus grand et plus espacé')}
    ${ligne('son', 'Sons', 'Effets sonores du jeu')}
    <label class="champ-nom"><span>${fmt(U().nomChamp)}</span><input type="text" id="reg-nom" maxlength="${NOM_MAX}" value="${echap(S.nom || '')}" autocomplete="nickname" spellcheck="false"></label>
    <div class="actions"><button class="btn primaire" data-act="fermer">Fermer</button><button class="btn" data-act="aide">Comment jouer</button><button class="btn danger" data-act="raz">Recommencer à zéro</button></div>`,
  (act, el) => {
    if (act === 'univers') { S.univers = el.dataset.val; sauver(); appliquerUnivers(); $$('#modale-boite .segment button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.val === S.univers))); return; }
    fermerModale();
    if (act === 'aide') modaleAide(); else if (act === 'raz') confirmerRaz();
    if (enCours && partie && !partie.verrou) demarrerChrono();
  });
  $$('#modale-boite input[type="checkbox"]').forEach(i => i.addEventListener('change', () => {
    S[i.dataset.cle] = i.checked; sauver();
    if (i.dataset.cle === 'confort') document.body.classList.toggle('confort', S.confort);
    if (i.dataset.cle === 'son') { majHUD(); if (S.son) Son.clic(); }
    if (i.dataset.cle === 'chrono') $('#chrono').hidden = !(S.chrono && partie && !partie.examen);
    if (i.dataset.cle === 'clavierAppareil') $$('#q-zone .s-champ, #q-zone .g-champ').forEach(c => c.setAttribute('inputmode', tactile() && !S.clavierAppareil ? 'none' : 'text'));
  }));
  $('#reg-nom').addEventListener('input', e => { S.nom = e.target.value.slice(0, NOM_MAX); sauver(); if (document.activeElement !== $('#acc-nom')) $('#acc-nom').value = S.nom; });
}
function confirmerRaz() {
  ouvrirModale(`<h2 id="modale-titre">Recommencer à zéro ?</h2>
    <p>${fmt('Effacer la progression retire de cet appareil les étapes franchies, les reliques, les étoiles, les brevets blancs et le suivi de tes compétences. Ton nom et tes réglages sont gardés.')}</p>
    <p>${fmt("Tout effacer retire aussi ton nom et tes réglages : c'est le bon choix pour laisser la place à quelqu'un d'autre sur un appareil partagé.")}</p>
    <div class="actions"><button class="btn primaire" data-act="non">Ne rien effacer</button><button class="btn danger" data-act="progression">Effacer la progression</button><button class="btn danger" data-act="tout">Tout effacer, nom compris</button></div>`, act => {
    fermerModale();
    if (act === 'progression') effacerProgression(); else if (act === 'tout') toutEffacer();
  });
}
function effacerProgression() {
  const garde = { univers: S.univers, son: S.son, chrono: S.chrono, confort: S.confort, tiers: S.tiers, clavierAppareil: S.clavierAppareil, anime: S.anime, nom: S.nom };
  S = Object.assign(ETAT0(), garde, { vu: true }); sauver(); vue = 'route'; oublierR(); oublierCopie();
  afficherCarte(); majAccueil(); majHUD(); toast('Progression effacée.');
}
/* Appareil rendu comme neuf : sauvegarde supprimée, écrans déjà affichés vidés (copie, diplôme au nom
   du joueur), retour à l'accueil. Rien n'est réenregistré avant la prochaine action. */
function toutEffacer() {
  oublier(); oublierCopie(); S = ETAT0(); viderEcrans();
  toast('Tout est effacé.'); setTimeout(() => $('#b-demarrer').focus({ preventScroll: true }), 60);
}
function viderEcrans() {
  oublierR(); vue = 'route';
  fermerModale(); fermerFiche(true); afficherCarte();
  for (const id of ['#copie', '#journal', '#tresor', '#q-texte', '#q-fig', '#q-zone', '#q-retour']) $(id).innerHTML = '';
  $('#acc-nom').value = '';
  $('#accueil').classList.remove('ferme'); appliquerUnivers();
}
/* On revient au jeu : un autre onglet a pu jouer ou tout effacer, et minuit a pu passer. */
let jourAffiche = jourISO();
function rattraper() {
  relire();
  const fait = ailleurs, auj = jourISO(); if (!fait && auj === jourAffiche) return;
  ailleurs = ''; jourAffiche = auj;
  if (fait === 'efface') return viderEcrans();
  const lieu = document.activeElement?.closest('#carte .lieu')?.dataset.id;
  appliquerUnivers();
  if (lieu) $(`#carte .lieu[data-id="${lieu}"]`)?.focus({ preventScroll: true });
}

/* ---------- HUD, accueil, annonces ---------- */
function majHUD() {
  const u = U(), r = $('#hud-reliques');
  r.innerHTML = MONDES.map(m => `<span class="slot${progM(m.id).relique ? ' eu' : ''}" title="${echap(cap(m.relique).replace(/'/g, '’'))}">${svgGlyphe(m.glyphe)}</span>`).join('');
  r.setAttribute('aria-label', `Reliques : ${nbReliques()} sur ${MONDES.length}`);
  const e = $('#hud-etoiles'); e.innerHTML = `${ICONE.etoile}<span>${totalEtoiles()}</span><span class="sur">/${maxEtoiles()}</span>`; e.setAttribute('aria-label', `${totalEtoiles()} étoiles sur ${maxEtoiles()}`);
  const bj = $('#b-journal'); bj.innerHTML = `${ICONE.journal}<span>${echap(u.journal)}</span>`; bj.setAttribute('aria-label', u.journal); bj.title = u.journal;
  const bs = $('#b-son'); bs.innerHTML = S.son ? ICONE.son : ICONE.muet; bs.setAttribute('aria-label', S.son ? 'Couper les sons' : 'Activer les sons'); bs.setAttribute('aria-pressed', String(!S.son)); bs.title = bs.getAttribute('aria-label');
}
function majAccueil() {
  const u = U(), deja = Object.keys(S.etapes).length > 0 || Object.keys(S.comp).length > 0, J = joursAvant(DATE_BREVET);
  $('#acc-accroche').innerHTML = fmt(u.accroche);
  $('#acc-histoire').innerHTML = fmt(u.histoire);
  $('#acc-nom-label').innerHTML = fmt(u.nomChamp);
  $('#b-demarrer').innerHTML = fmt(deja ? u.reprendre : u.demarrer);
  const lignes = [];
  if (J >= 0) lignes.push(`Épreuve de mathématiques : ${jourBrevet()}${J > 0 ? `, dans ${J} jour${pl(J)}` : ''}.`);
  if (deja) lignes.push(`Reliques : ${nbReliques()} sur ${MONDES.length}, étoiles : ${totalEtoiles()} sur ${maxEtoiles()}.`);
  $('#acc-progres').innerHTML = lignes.map(fmt).join('<br>');
  $$('input[name="univers"]').forEach(i => { i.checked = i.value === S.univers; });
  if (document.activeElement !== $('#acc-nom')) $('#acc-nom').value = S.nom || '';
}
let toastT = 0;
/* haut : en haut de la carte, pour ne cacher ni la fiche d'un lieu ni la bouteille de Lina. */
function toast(msg, ms = 3400, haut = false) { const t = $('#toast'); t.innerHTML = fmt(msg); t.classList.toggle('haut', haut); t.classList.add('visible'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('visible'), ms); }
function annoncer(msg) { const a = $('#annonce'); a.textContent = ''; setTimeout(() => { a.textContent = msg; }, 30); }
function appliquerUnivers() {
  const b = document.body;
  b.classList.toggle('theme-archipel', S.univers === 'archipel'); b.classList.toggle('theme-galaxie', S.univers === 'galaxie'); b.classList.toggle('confort', !!S.confort);
  $('meta[name="theme-color"]')?.setAttribute('content', S.univers === 'archipel' ? '#2B1D12' : '#0B1026');
  majAccueil(); majHUD(); dessinerCarte(); majRetour();
  if (S.univers === 'galaxie' && !document.hidden) Ciel.demarrer(); else Ciel.arreter();
  if (ficheId) ouvrirFiche(ficheId, true);
  if (ecranActif === 'quiz' && partie) {
    preparerQuiz(); enTete();
    const sv = $('#b-suivant'); if (sv && !/r[ée]sultat/.test(sv.textContent)) sv.innerHTML = fmt(U().suivante);
  }
  if (ecranActif === 'journal') afficherJournal();
  if (ecranActif === 'tresor') afficherTresor(false);
  if (ecranActif === 'raison') majPiedR();
}
function grain() {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'), img = x.createImageData(200, 200);
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = 92; img.data[i + 1] = 62; img.data[i + 2] = 24; img.data[i + 3] = v < 150 ? 0 : (v - 150) * .22; }
    x.putImageData(img, 0, 0); document.body.style.setProperty('--grain', `url(${c.toDataURL()})`);
  } catch (e) { /* pas de texture */ }
}

/* ---------- Démarrage ---------- */
const accueilFerme = () => $('#accueil').classList.contains('ferme');
function fermerAccueil() {
  $('#accueil').classList.add('ferme'); S.vu = true; sauver(); majRetour();
  if (vue === 'route' && finaleOuverte() && !S.finale.annoncee) { dessinerCarte(); return true; }
  return false;
}
function init() {
  grain(); FX.taille(); Ciel.taille();
  const prm = new URLSearchParams(location.search);
  if (UNIVERS[prm.get('univers')]) S.univers = prm.get('univers');
  if (prm.has('chrono')) S.chrono = prm.get('chrono') === '1';
  vue = S.vue && monde(S.vue) ? S.vue : 'route';
  const cibleE = etape(prm.get('etape') || prm.get('ile') || ''), cibleM = monde(prm.get('monde') || '');
  const cibleR = situation(prm.get('raison') || '');
  if (cibleE) vue = cibleE.monde; else if (cibleM) vue = cibleM.id; else if (cibleR) vue = cibleR.monde;
  appliquerUnivers(); document.body.classList.add('sur-carte');

  $$('input[name="univers"]').forEach(i => i.addEventListener('change', () => { S.univers = i.value; sauver(); Son.clic(); appliquerUnivers(); }));
  $('#acc-nom').addEventListener('input', e => { S.nom = e.target.value.slice(0, NOM_MAX); sauver(); });
  $('#b-demarrer').addEventListener('click', () => {
    Son.clic(); const annonce = fermerAccueil();
    if (!annonce && quelleDispo() === 'portrait') setTimeout(() => toast(vue === 'route' ? U().indice : U().indiceMonde, 3800, vue !== 'route'), 500);
    // Un joueur rapide a pu ouvrir un lieu ou les réglages entre-temps : la carte ne prend le focus que si personne ne l'a.
    // Sinon, la touche Entrée agirait sur la carte.
    setTimeout(() => { const f = document.activeElement; if (!ficheId && (!f || f === document.body || $('#accueil').contains(f))) $('#carte .lieu')?.focus({ preventScroll: true }); }, 520);
  });
  $('#b-aide').addEventListener('click', modaleAide);
  $('#b-reglages').addEventListener('click', modaleReglages);
  $('#b-journal').addEventListener('click', () => { if (ecranActif === 'quiz') return; fermerAccueil(); fermerFiche(true); afficherJournal(); });
  $('#b-son').addEventListener('click', () => { S.son = !S.son; sauver(); majHUD(); if (S.son) Son.clic(); });
  $('#b-retour').addEventListener('click', () => {
    if (ecranActif === 'quiz' && partie) return quitterPartie();
    if (ecranActif === 'carte') return retourRoute();
    afficherCarte();
  });

  const z = $('#q-zone');
  z.addEventListener('pointerdown', e => { if (e.target.closest('.touche')) e.preventDefault(); });
  z.addEventListener('click', e => {
    const t = e.target.closest('.touche'); if (t) { if (!t.disabled) toucher(t); return; }
    const o = e.target.closest('.opt'); if (o) { if (!o.disabled) choisir(o); return; }
    const c = e.target.closest('.o-puce'); if (c) { if (!c.disabled) ordreClic(c); return; }
    const a = e.target.closest('[data-act]'); if (!a || a.disabled) return;
    if (a.dataset.act === 'valider') valider();
    else if (a.dataset.act === 'voir') voirCorrection();
    else if (a.dataset.act === 'passer') terminer();
    else if (a.dataset.act === 'raz-ordre' && partie) { placement = []; majOrdre(partie.qs[partie.i]); stocker(); }
  });
  z.addEventListener('focusin', e => { if (e.target.matches('.s-champ, .g-champ')) champActif = e.target; });
  z.addEventListener('input', e => { if (e.target.matches('.s-champ, .g-champ')) surSaisie(e.target); });
  z.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.s-champ, .g-champ')) { e.preventDefault(); entree(e.target); } });
  $('#quiz-pips').addEventListener('click', e => { const b = e.target.closest('.n-q'); if (b) allerQuestion(+b.dataset.q); });
  $('#ep-prec').addEventListener('click', () => partie && allerQuestion(partie.i - 1));
  $('#ep-suiv').addEventListener('click', () => partie && allerQuestion(partie.i + 1));
  $('#ep-rendre').addEventListener('click', confirmerRendu);
  brancherR();
  $('#carte').addEventListener('click', () => { if (ficheId) fermerFiche(true); });
  $('#modale').addEventListener('click', e => { if (e.target.id === 'modale' && modaleFermable) { const h = modaleRetour; fermerModale(); if (h) h('echap'); } });

  document.addEventListener('keydown', e => {
    if (!$('#modale').hidden) {
      if (e.key === 'Escape' && modaleFermable) { e.preventDefault(); const h = modaleRetour; fermerModale(); if (h) h('echap'); }
      else if (e.key === 'Tab') pieger(e);
      return;
    }
    if (e.key === 'Escape' && ficheId) { fermerFiche(); return; }
    if (e.key === 'Escape' && ecranActif === 'carte' && vue !== 'route' && accueilFerme()) { retourRoute(); return; }
    if (ecranActif !== 'quiz' || !partie || e.ctrlKey || e.metaKey || e.altKey) return;
    const dansChamp = e.target && e.target.tagName === 'INPUT', q = partie.qs[partie.i], libre = partie.examen || !partie.verrou;
    if (!dansChamp && libre && e.key.length === 1) {
      const l = e.key.toLowerCase();
      if (q.type === 'qcm') { const k = Math.max('abcd'.indexOf(l), '1234'.indexOf(l)); if (k >= 0 && k < q.o.length) { e.preventDefault(); choisir($$('#q-zone .opt')[k]); return; } }
      if (q.type === 'vf') { const k = l === 'v' || l === '1' ? 0 : l === 'f' || l === '2' ? 1 : -1; if (k >= 0) { e.preventDefault(); choisir($$('#q-zone .opt')[k]); return; } }
    }
    if (partie.examen && !dansChamp && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); allerQuestion(partie.i + (e.key === 'ArrowRight' ? 1 : -1)); return; }
    if (e.key === 'Enter' && !dansChamp && !partie.examen && partie.verrou && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); suivante(); }
  });
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { FX.taille(); Ciel.taille(); if (quelleDispo() !== $('#carte').dataset.dispo) dessinerCarte(); }, 150); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Ciel.arreter(); return; } if (S.univers === 'galaxie') Ciel.demarrer(); rattraper(); });
  window.addEventListener('storage', () => { if (document.hidden) relire(); else rattraper(); });
  window.addEventListener('popstate', toucheRetour);
  for (const retour of ['focus', 'pageshow']) window.addEventListener(retour, rattraper);

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ajusterEtiquettes());
  const copie = lireCopie(); if (copie) proposerReprise(copie);
  else if (cibleE || cibleM) { fermerAccueil(); if (cibleE) setTimeout(() => ouvrirFiche(cibleE.id, true), 350); }
  else if (cibleR) { fermerAccueil(); ouvrirRaison(cibleR.id); }
  else if (prm.get('vue') === 'journal') { fermerAccueil(); afficherJournal(); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
