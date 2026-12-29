/* =====================================================================
   ÉDITION COLOMBIENNE · ce qui change dans le moteur (2/2) : écrans, après m4-interface.js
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
  for (let v = 0; v <= N; v++) s += `<path class="j-tic" d="M${x(v)} ${N > 10 && v % 5 ? 32 : 30}V${N > 10 && v % 5 ? 36 : 38}"/>${N > 10 && v % 5 ? '' : `<text class="j-gr" x="${x(v)}" y="54">${v}</text>`}`;
  if (est.couverture > 0) s += `<rect class="j-bande" x="${x(est.bas)}" y="22" width="${f1(x(est.haut) - x(est.bas))}" height="24" rx="3"/>`;
  if (dernier) s += `<path class="j-repere" d="M${x(N * dernier.bonnes / dernier.n)} 20l-6 -10h12z"/>`;
  return `<svg class="jauge" viewBox="0 0 ${W} 60" aria-hidden="true"><path class="j-axe" d="M16 34H${W - 16}"/>${s}</svg>`;
}
function texteSerie(auj) {
  const { n, dernier } = S.serie, dias = n === 1 ? '1 día' : `${n} días seguidos`;
  if (!n) return 'No hay ninguna racha en curso.';
  if (dernier === auj) return `Racha: ${dias}, contando hoy.`;
  if (dernier === veille()) return `Racha: ${dias}. Juega hoy para continuarla.`;
  return `Última racha: ${dias}, ${n > 1 ? 'hasta el' : 'el'} ${dateFr(dernier + 'T00:00:00', { day: 'numeric', month: 'long' })}.`;
}
function afficherJournal() {
  const u = U(), j = $('#journal'), N = PLAN_BREVET.length, est = estimation(), dernier = S.blancs[S.blancs.length - 1], auj = jourISO(), fait = S.jour.date === auj, dia = u.defiJour.toLowerCase();
  const estTexte = est.couverture > 0
    ? `Según tus respuestas, en un simulacro acertarías entre ${est.bas} y ${est.haut} de ${N} preguntas. ${est.couverture < .6 ? 'Todavía hay temas sin practicar: el intervalo se hará más preciso a medida que explores la ruta.' : 'Cuanto más repases, más preciso será el intervalo.'}`
    : 'Todavía no hay estimación: explora la ruta o haz un simulacro.';
  const histo = S.blancs.slice(-5).reverse().map(b => `<li><span>${dateCourte(b.t)}</span><strong>${b.bonnes} / ${b.n}</strong><span class="j-det">${b.tiers ? 'con tiempo adicional' : ''}</span></li>`).join('');
  const porRepasar = [...new Set([...new Set(ETAPES.filter(jouable).flatMap(itemsEtape).filter(it => !it.horsPlan).map(it => it.comp))].filter(c => S.comp[c] && S.comp[c].n && (!S.comp[c].dr || Date.now() >= S.comp[c].due)).sort((a, b) => (S.comp[a].dr - S.comp[b].dr) || (S.comp[a].due - S.comp[b].due)).map(nomComp))].slice(0, 4);
  const mondesHTML = MONDES.filter(mondeOuvert).map(m => {
    const pr = progM(m.id);
    const lignes = m.etapes.map(e => `<li><button class="j-etape" data-etape="${e.id}"><span class="j-gl">${svgGlyphe(e.glyphe)}</span><span class="j-txt"><span class="j-nom">${fmt(e.titre)}</span><span class="j-lieu">${fmt(`${nomEtape(e)}, ${e.niveau}`)}</span></span>${barreMaitrise(compsEtape(e))}${etoilesHTML(progE(e.id).etoiles)}</button></li>`).join('');
    return `<section class="j-monde"><h4><span class="j-gl">${svgGlyphe(m.glyphe)}</span><span>${fmt(m.titre)}<small>${fmt(nomMonde(m))}</small></span><span class="pastille${pr.relique ? '' : ' terne'}">${fmt(`${cap(m.relique)}: ${pr.relique ? 'lo tienes' : 'por encontrar'}`)}</span></h4><ul>${lignes}</ul></section>`;
  }).join('');
  j.innerHTML = `<header class="j-tete"><h2 tabindex="-1">${fmt(u.journal)}</h2><p class="j-compte">${fmt('Versión de prueba: incluye números y variación, y datos y azar. Faltan las formas y las medidas.')}</p></header>
    <div class="j-grille">
      <section class="j-carte j-estim"><h3>${fmt(`Simulacro ${EXAMEN.nom}`)}</h3>${jaugeSVG(est, dernier)}<p>${fmt(estTexte)}</p>
        ${dernier ? `<p class="j-dernier">${fmt(`Último simulacro: ${dernier.bonnes} de ${dernier.n} (${dateCourte(dernier.t)}).`)}</p>` : ''}
        <div class="j-actions"><button class="btn primaire" data-act="blanc">${fmt(`Simulacro, ${dureeTexte(dureeEpreuve())}`)}</button></div>
        ${histo ? `<ol class="j-histo" aria-label="Últimos simulacros">${histo}</ol>` : ''}</section>
      <section class="j-carte j-jour"><h3>${ICONE.feu}${fmt(u.defiJour)}</h3>
        <p>${fmt(fait ? `Ya jugaste hoy: ${S.jour.bonnes} de ${S.jour.n}. Puedes repetir para practicar.` : `${cap(enLettres(NB_JOUR))} preguntas elegidas para ti, una de ellas nueva: lo que fallas vuelve al día siguiente; lo que aciertas vuelve cada vez más tarde. Al final, una pregunta opcional para ir más lejos.`)}</p>
        <p class="j-serie">${fmt(texteSerie(auj))}</p>
        ${porRepasar.length ? `<p class="j-sous">${fmt('Lo primero que debes repasar:')}</p><ul class="j-revoir">${porRepasar.map(nom => `<li>${fmt(nom)}</li>`).join('')}</ul>` : ''}
        <div class="j-actions"><button class="btn${fait ? '' : ' primaire'}" data-act="jour">${fmt(`${fait ? 'Repetir' : 'Empezar'} los ${dia}`)}</button></div></section>
    </div>
    <section class="j-progres"><h3>${fmt('Progreso por tema')}</h3><p class="legende">${LEGENDE.map(([k, t]) => `<span><i class="bm-${k}"></i>${t}</span>`).join('')}</p><div class="j-mondes">${mondesHTML}</div></section>`;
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
  ouvrirModale(`<h2 id="modale-titre">Cómo jugar</h2><ol class="aide">
    <li>${fmt(`Elige un ${u.monde} en la ruta y luego ${u.unLieu}: te esperan ${enLettres(NB_ETAPE)} preguntas. En unas escoges la respuesta; en otras la escribes con el teclado matemático.`)}</li>
    <li>${fmt(`Cada error te cuesta ${u.uneVie}. Con el ${ORDINAUX[NB_VIES]} error se acaba la partida. Superas la etapa con al menos ${min} respuestas correctas: una estrella por ${min}, dos por ${min + 1} y tres si aciertas todo al primer intento.`)}</li>
    <li>${fmt('Cuando escribes la respuesta y te equivocas, tienes un segundo intento, con una explicación. Si solo falta corregir la escritura, no pierdes nada.')}</li>
    <li>${fmt(`Cada etapa termina con una pregunta «${PLUS}»: no cuenta en tu puntaje y no te cuesta nada.`)}</li>
    <li>${fmt(`Supera todas las etapas de un ${u.monde} para abrir su desafío: ${NB_DEFI} preguntas mezcladas. Si lo ganas, te llevas la reliquia.`)}</li>
    <li>${fmt(`${u.elJournal} propone simulacros con ${enLettres(PLAN_BREVET.length)} preguntas de selección múltiple y los ${u.defiJour.toLowerCase()}: lo que fallas vuelve al día siguiente; lo que aciertas vuelve cada vez más tarde. Un día cuenta en tu racha cuando respondes las ${enLettres(NB_JOUR)} preguntas, y el día cambia a medianoche.`)}</li>
    <li>${fmt('Tu progreso se guarda en el navegador de este dispositivo. Abre siempre el juego con el mismo: en otro navegador, en modo privado o desde otra aplicación, podrías empezar de cero.')}</li>
    <li>${fmt('Con el teclado: A, B, C, D (o 1 a 4) para escoger, V o F para verdadero o falso, Entrar para validar o continuar. Para escribir: / para una fracción, * para multiplicar.')}</li></ol>
    <div class="actions"><button class="btn primaire" data-act="ok">Entendido</button></div>`, () => fermerModale());
}
function majAccueil() {
  const u = U(), deja = Object.keys(S.etapes).length > 0 || Object.keys(S.comp).length > 0;
  $('#acc-accroche').innerHTML = fmt(u.accroche);
  $('#acc-histoire').innerHTML = fmt(u.histoire);
  $('#acc-nom-label').innerHTML = fmt(u.nomChamp);
  $('#b-demarrer').innerHTML = fmt(deja ? u.reprendre : u.demarrer);
  $('#acc-progres').innerHTML = fmt(deja ? `Estrellas: ${totalEtoiles()} de ${maxEtoiles()}.` : 'Versión de prueba, sin relación con el Icfes. Todas las preguntas son originales.');
  $$('input[name="univers"]').forEach(i => { i.checked = i.value === S.univers; });
  if (document.activeElement !== $('#acc-nom')) $('#acc-nom').value = S.nom || '';
}
/* Épreuve finale et diplôme : fermés tant que les trois composantes ne sont pas écrites. */
function afficherTresor() {}
function diplomeHTML() { return ''; }
