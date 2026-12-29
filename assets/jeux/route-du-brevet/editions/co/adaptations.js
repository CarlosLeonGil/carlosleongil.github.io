/* =====================================================================
   ÉDITION COLOMBIENNE · ce qui change dans le moteur (1/2), avant m4-interface.js
   ---------------------------------------------------------------------
   Le moteur français n'est pas modifié. Ses textes courts sont traduits à la construction (textes.json) ; ce qui change de sens
   ou de règle est récrit ici : une fonction déclarée de nouveau, plus loin dans le même bloc, remplace la première.
   Les écrans de m4-interface.js sont récrits de même dans ecrans.js, placé après lui.
   ===================================================================== */
Object.assign(ASTRE_MONDE, { numerico: 'desert', aleatorio: 'ocean', espacial: 'glace' });
Object.assign(GLYPHE, {
  cajas: G(TRAIT + ' stroke-width="1.7"', '<path d="M-17 0H-8M8 0H17M-17 -4V4M17 -4V4"/><rect x="-8" y="-7" width="16" height="14" fill="currentColor" fill-opacity=".3"/><path d="M-2 -7V7" stroke-width="2.4"/>'),
  conteo: G(TRAIT + ' stroke-width="1.6"', '<path d="M-14 0L0 -8L13 -13M0 -8L13 -4M-14 0L0 8L13 4M0 8L13 13"/><g fill="currentColor" stroke="none"><circle cx="-14" cy="0" r="2.6"/><circle cx="0" cy="-8" r="2.2"/><circle cx="0" cy="8" r="2.2"/><circle cx="13" cy="-13" r="2"/><circle cx="13" cy="-4" r="2"/><circle cx="13" cy="4" r="2"/><circle cx="13" cy="13" r="2"/></g>'),
  /* Deux droites et leur point commun ; une courbe qui double à chaque pas ; un arc et son sommet. */
  sistemas: G(TRAIT, '<path d="M-16 12H16M-11 16V-16" stroke-width="1.4"/><path d="M-15 9L15 -11M-14 -12L14 7" stroke-width="2"/><circle cx="-.4" cy="-1.6" r="3" fill="currentColor" stroke="none"/>'),
  exponencial: G(TRAIT, '<path d="M-16 12H16M-11 16V-16" stroke-width="1.4"/><path d="M-15 9.6C-4 9 5 6 11 -14" stroke-width="2.1"/><g fill="currentColor" stroke="none"><circle cx="-5" cy="8.4" r="1.8"/><circle cx="2" cy="4.6" r="1.8"/><circle cx="7.4" cy="-4.2" r="1.8"/></g>'),
  parabola: G(TRAIT, '<path d="M-16 12H16M-11 16V-16" stroke-width="1.4"/><path d="M-9 12C-4 -14 8 -14 13 12" stroke-width="2.1"/><path d="M2 -7.5V12" stroke-width="1.2" stroke-dasharray="2.4 2.2"/><circle cx="2" cy="-7.5" r="2.4" fill="currentColor" stroke="none"/>')
});

/* ---------- Cartes : mondes de plus de six étapes ----------
   Le moteur place six étapes et un défi sur deux rangs. Au-delà : en largeur, des rangs de trois parcourus en lacet ; en hauteur, la carte s'allonge. */
const mundoGrande = () => vue !== 'route' && (monde(vue)?.etapes.length || 0) > 6;
const DISPOS_BASE = { paysage: { ...DISPOS.paysage }, portrait: { ...DISPOS.portrait } };
const DISPOS_GRANDE = { paysage: { r: 43, depart: [78, 592], rose: [92, 330], roseR: 44, police: [18, 13] }, portrait: { h: 1060, r: 48, depart: [462, 1010] } };
const quelleDispoMoteur = quelleDispo;
quelleDispo = () => { const n = quelleDispoMoteur(); Object.assign(DISPOS[n], DISPOS_BASE[n], mundoGrande() ? DISPOS_GRANDE[n] : null); return n; };
const lieuxVueBase = lieuxVue;
lieuxVue = D => {
  const L = lieuxVueBase(D); if (!mundoGrande()) return L;
  const n = L.length, rnd = graine(hache(vue) + (D.w > D.h ? 1 : 2)), rangs = Math.ceil(n / 3), azar = a => (rnd() - .5) * a;
  L.forEach((p, k) => {
    const j = k === n - 1 ? 0 : 1, r = Math.floor(k / 3);
    if (D.w > D.h) { p.x = f1([262, 550, 838][r % 2 ? 2 - k % 3 : k % 3] + azar(44) * j); p.y = f1(510 - r * 338 / (rangs - 1) + azar(18) * j); }
    else { p.x = f1((k % 2 ? 440 : 160) + azar(30) * j); p.y = f1(930 - k * 800 / (n - 1) + azar(12) * j); }
  });
  return L;
};
/* Titre d'une étape sous son lieu : court dans une carte en hauteur ou très remplie. */
const tituloMapa = e => ((quelleDispo() === 'portrait' || mundoGrande()) && e.corto) || e.titre;

/* Diagrammes de caja : cajas = [{ nom, v: [minimum, Q1, médiane, Q3, maximum] }], sur un même axe de min à max, un carreau tous les pas. */
FIGURES.cajas = ({ cajas, min, max, pas, ecrit, x }) => {
  const W = 340, n = Math.round((max - min) / pas), G0 = cajas.some(c => c.nom) ? 30 : 14, k = (W - G0 - 14) / n, X = v => f1(G0 + (v - min) / pas * k), haut = 14, bas = haut + 58 * cajas.length;
  let g = '', s = ''; for (let i = 0; i <= n; i++) { g += `M${f1(G0 + i * k)} ${haut}V${bas}`; if (i % ecrit === 0) s += lettres(G0 + i * k, bas + 15, nbFr(min + i * pas), 'gr'); }
  const dit = cajas.map(({ nom, v: [a, b, c, d, e] }, i) => {
    const y = haut + 58 * i + 29;
    s += `${nom ? lettres(13, y, nom, 'nb') : ''}<path class="trait" d="M${X(a)} ${y}H${X(b)}M${X(d)} ${y}H${X(e)}M${X(a)} ${y - 8}V${y + 8}M${X(e)} ${y - 8}V${y + 8}"/><rect class="barre" x="${X(b)}" y="${y - 16}" width="${f1((d - b) / pas * k)}" height="32"/><path class="trait" stroke-width="3" d="M${X(c)} ${y - 16}V${y + 16}"/>`;
    return `${nom ? `${nom}: ` : ''}los bigotes van de ${nbFr(a)} a ${nbFr(e)}; la caja va de ${nbFr(b)} a ${nbFr(d)}, con una línea en ${nbFr(c)}.`;
  });
  return `<svg class="fig" viewBox="0 0 ${W} ${bas + 48}" role="img" aria-label="${cajas.length > 1 ? 'Diagramas' : 'Diagrama'} de caja. Eje: ${x}, de ${nbFr(min)} a ${nbFr(max)}. ${dit.join(' ')}"><path class="quad" d="${g}"/>${s}<path class="axe" d="M${G0} ${bas}H${W - 14}"/>${lettres(W - 14, bas + 36, x, 'titre gauche')}</svg>`;
};

/* Le Saber ne pose que des questions à choix. Une question à réponse numérique devient un choix entre la bonne réponse et trois erreurs
   reconnues, rangées de la plus petite à la plus grande ; chacune garde son explication. Rien n'est tiré au hasard : la même graine redonne
   la même question, ce dont dépend la reprise d'une copie. Renvoie null s'il n'y a pas assez d'erreurs vraisemblables. */
function enChoix(q) {
  if (!q || q.type !== 'num') return q;
  const mode = q.ecr || 'auto', lisible = v => { if (mode === 'frac') return true; const d = decimales(v); return !!d && d.dec.length <= 2; };
  const faux = q.pieges.map(([v, t]) => [Q.de(v), t]).filter(([v]) => lisible(v)).slice(0, 3); if (faux.length < 3) return null;
  const vals = [q.rep, ...faux.map(([v]) => v)], suite = q.unite ? (q.unite === '°' ? '°' : ` ${q.unite}`) : '', notes = q.decimale && vals.every(v => v.fois(10).entier);
  const o = vals.map(v => `$${notes && v.entier ? `${texQ(v)}{,}0` : texQ(v, mode)}$${suite}`), ordre = [0, 1, 2, 3].sort((i, j) => vals[i].cmp(vals[j]));
  return Object.assign(q, { type: 'qcm', o, pieges: ['', ...faux.map(([, t]) => t)], ordre, bonne: ordre.indexOf(0) });
}
function tirerEpreuve() {
  const ctx = nouveauCtx();
  return PLAN_BREVET.map(slot => {
    for (let essai = 0; essai < 40; essai++) { const q = enChoix(tirerUn(hasard(lotsSlot(slot)), { vus: new Set(ctx.vus), compte: ctx.compte }, 1)); if (q) { ctx.vus.add(cleQ(q)); q.slot = slot.nom; return q; } }
    return null;
  }).filter(Boolean);
}

/* ---------- Simulacro ---------- */
const COMPONENTES = [['numerico', 'números y variación'], ['aleatorio', 'datos y azar'], ['espacial', 'formas y medidas']], faltan = EXAMEN.total - PLAN_BREVET.length;
const correctas = n => `${n} ${n === 1 ? 'respuesta correcta' : 'respuestas correctas'}`;
function introEpreuve(mode) {
  const gardee = lireCopie(); if (gardee) return proposerReprise(gardee, () => introEpreuve(mode));
  const regles = () => `${ICONE.sablier}<span>${fmt(`${dureeTexte(dureeEpreuve())}, sin calculadora${S.tiers ? ', con el tiempo adicional incluido' : ''}. Estas dos reglas las fija el juego: no son datos oficiales.`)}</span>`;
  ouvrirModale(`<h2 id="modale-titre">Simulacro ${EXAMEN.nom}</h2>
    <p>${fmt(`${cap(enLettres(PLAN_BREVET.length))} preguntas de selección múltiple con única respuesta: ${COMPONENTES.map(([id, nom]) => [enLettres(PLAN_BREVET.filter(s => s.monde === id).length), nom]).filter(([n]) => n !== 'cero').map(([n, nom]) => `${n} de ${nom}`).join(' y ')}, según los pesos que publica el Icfes.${faltan ? ` Las ${enLettres(faltan)} de formas y medidas llegarán con el tercer componente.` : ''}`)}</p>
    <ul class="regles"><li id="regle-duree">${regles()}</li>
      <li>${ICONE.journal}<span>${fmt('Puedes pasar de una pregunta a otra y cambiar tus respuestas hasta que entregues.')}</span></li>
      <li>${ICONE.v}<span>${fmt('Las respuestas correctas aparecen cuando entregas.')}</span></li>
      <li>${ICONE.sablier}<span>${fmt('Si la página se cierra por accidente, vuelve a abrir el juego: tus respuestas quedan guardadas en este dispositivo. Pero el tiempo sigue corriendo.')}</span></li></ul>
    <label class="interrupteur"><span class="i-txt"><span class="i-titre">Tiempo adicional</span><span class="i-desc">${fmt('Un tercio más de tiempo, si lo necesitas')}</span></span><input type="checkbox" role="switch" id="intro-tiers"${S.tiers ? ' checked' : ''}><span class="i-piste" aria-hidden="true"></span></label>
    <div class="actions"><button class="btn primaire" data-act="go">Comenzar</button><button class="btn" data-act="non">Más tarde</button></div>`,
  act => { fermerModale(); if (act === 'go') lancer(mode); });
  $('#intro-tiers').addEventListener('change', e => { S.tiers = e.target.checked; sauver(); $('#regle-duree').innerHTML = regles(); });
}
function afficherCopie(res) {
  /* Deux simulacros ne se comparent que s'ils ont le même nombre de questions : les premiers n'en avaient que neuf. */
  const u = U(), c = $('#copie'), pr = res.precedent && res.precedent.n === res.N ? res.precedent : null, diff = pr ? res.bonnes - pr.bonnes : 0;
  const actions = `<button class="btn primaire" data-act="journal">${fmt(u.journal)}</button><button class="btn" data-act="blanc">Nuevo simulacro</button><button class="btn" data-act="carte">Volver al mapa</button>`;
  c.innerHTML = `<header class="c-tete"><h2>Simulacro: tus respuestas</h2>${res.auto ? `<p class="c-auto">${fmt('Se acabó el tiempo: las respuestas se entregaron automáticamente.')}</p>` : ''}
    <div class="c-score"><span class="c-note">${res.bonnes}</span><span class="c-sur">/${res.N}</span></div>
    <p class="c-verdict">${fmt(`${correctas(res.bonnes)} de ${res.N}. El Icfes calcula los puntajes de otra manera: este número solo sirve para comparar tus simulacros.`)}</p>
    ${pr ? `<p class="c-record">${fmt(diff > 0 ? `${correctas(diff)} más que en el simulacro anterior.` : diff < 0 ? `${correctas(-diff)} menos que en el simulacro anterior.` : 'El mismo número de respuestas correctas que en el simulacro anterior.')}</p>` : ''}<div class="actions">${actions}</div></header>
    <ol class="c-liste">${res.qs.map((q, k) => itemCopie(q, res.reponses[k], res.corr[k], k)).join('')}</ol><div class="actions c-pied">${actions}</div>`;
  c.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'journal') afficherJournal(); else if (a === 'blanc') introEpreuve('blanc'); else afficherCarte(); };
  afficherEcran('copie'); c.scrollTop = 0;
  setTimeout(() => $('.btn.primaire', c)?.focus({ preventScroll: true }), 120);
}
