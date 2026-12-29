/* =====================================================================
   AMBIANCE « COLOMBIA » · le reste du jeu : accueil, paysages des questions, vies, papillons, sons, cuaderno de campo
   ---------------------------------------------------------------------
   Comme dans mapa.js, une fonction du moteur est enveloppée : l'univers « colombia » ajoute son dessin, les autres gardent le leur.
   ===================================================================== */
const medallon = escena => `<svg class="medallon" viewBox="-64 -63 128 129" aria-hidden="true">${diorama(escena)}</svg>`;

/* ---------- Accueil ---------- */
document.body.insertAdjacentHTML('afterbegin', '<svg class="co-defs" width="0" height="0" aria-hidden="true"><defs><clipPath id="co-disco"><circle r="56"/></clipPath></defs></svg>');
$('.choix-univers legend').insertAdjacentHTML('afterend', `<label class="univers-opt opcion-colombia"><input type="radio" name="univers" value="colombia"><span class="coche" aria-hidden="true">${ICONE.v}</span>
  <svg class="vignette" viewBox="0 0 52 40" aria-hidden="true"><clipPath id="vg-co"><rect x="1" y="1" width="50" height="38" rx="2"/></clipPath><g clip-path="url(#vg-co)"><path d="M0 0H52V40H0Z" fill="#F5B27C"/><circle cx="37" cy="17" r="15" fill="#F9CE93"/><circle cx="37" cy="17" r="8" fill="#FFF3D0"/><path d="M-2 27L8 16L13 20L22 7L27 12L31 9L43 23L54 18V40H-2Z" fill="#6F7F9B"/><path d="M17 14.500L22 7L27 12L31 9L35 14L31.5 13L28.5 16.500L24.5 12.500L21 16.500Z" fill="#fff"/><path d="M-2 25Q9 19 20 26T54 23V40H-2Z" fill="#17704B"/><path d="M-2 31Q5 28 12 31T26 31T40 31T54 31V40H-2Z" fill="#3BA6B1"/><path d="M-2 36Q5 33 12 36T26 36T40 36T54 36V40H-2Z" fill="#1A6E88"/></g><rect x="1" y="1" width="50" height="38" rx="2" fill="none" stroke="#14302B" stroke-width="1.5"/></svg>
  <span class="u-nom">${UNIVERS.colombia.nom}</span><span class="u-desc">${UNIVERS.colombia.description}</span></label>`);
$('.cartouche').insertAdjacentHTML('afterbegin', '<div class="acc-paisaje" aria-hidden="true"></div>');
for (const id of ['#ecran-journal', '#ecran-copie']) $(id).insertAdjacentHTML('afterbegin', '<div class="curvas" aria-hidden="true"></div>');
/* Courbes de niveau réelles autour du golfe de Tribugá, de 100 à 4 500 m : le papier du cuaderno. */
const curvas = () => { const C = RELIEVE.aleatorio.capas; return `<svg viewBox="1480 1120 1200 800" preserveAspectRatio="xMidYMid slice"><path d="${Object.keys(C).filter(k => k === 'colombia' || /^h\d/.test(k)).map(k => trazo(C[k])).join('')}"/></svg>`; };
/* Accueil : une affiche à gauche du texte sur un grand écran, un bandeau au-dessus sur un téléphone, toujours à l'heure de l'élève. */
const grande = matchMedia('(min-width: 900px)');
const portada = () => {
  const p = $('.acc-paisaje'), clave = grande.matches ? 'cartel' : 'sierra';
  if (p.firstChild?.dataset.clave !== clave) p.innerHTML = grande.matches ? paisaje(clave, '517 0 566 1000') : paisaje(clave, '0 215 1600 640', 'xMidYMid');
  pintarHora(p.firstChild, horaReal());
};
grande.addEventListener('change', () => { if (esColombia()) portada(); });
const appliquerUniversMoteur = appliquerUnivers;
appliquerUnivers = () => {
  const si = esColombia(); document.body.classList.toggle('theme-colombia', si); appliquerUniversMoteur(); if (!si) return;
  $('meta[name="theme-color"]')?.setAttribute('content', '#0B3B34');
  portada();
  $$('.curvas').forEach(c => { if (!c.firstChild) c.innerHTML = curvas(); });
};

/* ---------- Questions : le paysage du lieu, et le jour qui avance ---------- */
/* Vie : un cocuyo vu de dessus. Ses deux lumières, sur le thorax, s'éteignent avec l'erreur. */
VIE.colombia = `<svg viewBox="0 0 34 34" class="vie" aria-hidden="true"><g class="halo"><circle cx="11.5" cy="12.5" r="9" fill="#B9DB2E"/><circle cx="22.5" cy="12.5" r="9" fill="#B9DB2E"/></g>${trazos('M11 17L5.5 15M23 17L28.5 15M11.5 21.500L5.5 23M22.5 21.500L28.5 23M13 26L8.5 30M21 26L25.5 30M15 5Q12 2.5 8.5 3M19 5Q22 2.5 25.5 3', '#3A2A1F', 1.3)}<path d="M13.3 6.600Q17 2.4 20.7 6.600Z" fill="#2A1D15"/><path d="M11.3 8C13 5.6 21 5.6 22.7 8L25 16.500Q17 18.6 9 16.500Z" fill="#4A3323"/><path d="M10.6 17.200Q17 19 23.4 17.200C24 24 21 30.5 17 32.500C13 30.5 10 24 10.6 17.200Z" fill="#6B4A30"/>${trazos('M17 18.300V31.500M13.6 18.600Q13.2 25 15.2 29.500M20.4 18.600Q20.8 25 18.8 29.5', '#3A2A1F', .8)}<g class="luces"><ellipse cx="12.3" cy="13" rx="2.3" ry="2.7" fill="#E9FF7A"/><ellipse cx="21.7" cy="13" rx="2.3" ry="2.7" fill="#E9FF7A"/></g></svg>`;
const clavePartida = p => { const k = p.mode === 'etape' ? p.id : p.mode === 'defi' ? 'defi:' + p.id : p.mode === 'jour' ? 'andes' : 'sierra'; return PAISAJES[k] ? k : 'andes'; };
const preparerQuizMoteur = preparerQuiz;
preparerQuiz = () => {
  preparerQuizMoteur(); if (!esColombia()) return;
  const f = $('#quiz-fond'); f.innerHTML = paisaje(clavePartida(partie)); pintarHora(f.firstChild, horaPartida(partie));
};
const enTeteMoteur = enTete;
enTete = () => { enTeteMoteur(); if (esColombia() && partie) pintarHora($('#quiz-fond .paisaje'), horaPartida(partie)); };

/* ---------- Bonne réponse : la scène s'anime et des papillons jaunes s'envolent ----------
   « Mariposas amarillas » : celles qui annoncent Mauricio Babilonia dans « Cien años de soledad » (Gabriel García Márquez, 1967). */
const MARIPOSA = (() => {
  const ala = '<path d="M0 -1C5 -13 17 -16 18 -8C18.5 -3 11 0 1 1Z" fill="#F7C548"/><path d="M1 1C10 1 14 5 12 10C9 15 2 10 0 3Z" fill="#EFA92F"/><path d="M5 -5L14 -10M5 -2.500L14.5 -6" stroke="#C97A17" stroke-width=".9" stroke-linecap="round"/><circle cx="8" cy="6" r="1.5" fill="#C97A17"/>';
  return `<svg viewBox="-20 -18 40 34"><g class="ala">${ala}</g><g transform="scale(-1 1)"><g class="ala">${ala}</g></g><path d="M0 -7V8" stroke="#3A2A1F" stroke-width="2" stroke-linecap="round"/><path d="M0 -7Q-2 -12 -5 -13M0 -7Q2 -12 5 -13" fill="none" stroke="#3A2A1F" stroke-width=".8" stroke-linecap="round"/></svg>`;
})();
function mariposas(el, n) {
  if (!el || !el.animate) return;
  const r = el.getBoundingClientRect(), caja = document.createElement('div'); caja.className = 'mariposas'; caja.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) {
    const m = document.createElement('span'), lado = i % 2 ? 1 : -1, x0 = r.left + r.width * (.15 + Math.random() * .7), y0 = Math.min(innerHeight - 40, r.top + r.height * Math.random()), dx = lado * (50 + Math.random() * innerWidth * .34), dy = -(140 + Math.random() * innerHeight * .55), k = .7 + Math.random() * .8, fase = Math.random() * 6;
    m.innerHTML = MARIPOSA; m.style.left = `${f1(x0)}px`; m.style.top = `${f1(y0)}px`; m.style.setProperty('--v', `${f1(.16 + Math.random() * .12)}s`); caja.append(m);
    const K = Array.from({ length: 13 }, (_, j) => { const u = j / 12, x = dx * u + Math.sin(u * 8 + fase) * 24, y = dy * u ** 1.15 + Math.cos(u * 10 + fase) * 12; return { transform: `translate(${f1(x)}px, ${f1(y)}px) rotate(${f1(lado * 18 + Math.cos(u * 8 + fase) * 26)}deg) scale(${f1(k * 10) / 10})`, opacity: u === 0 ? 0 : u > .8 ? (1 - u) * 5 : 1 }; });
    m.animate(K, { duration: 1700 + Math.random() * 1300, delay: i * 40, easing: 'cubic-bezier(.25,.5,.5,1)', fill: 'both' });
  }
  document.body.append(caja); setTimeout(() => caja.remove(), 4200);
}
const gerbeSurMoteur = gerbeSur;
gerbeSur = (el, o = {}) => {
  if (!esColombia()) return gerbeSurMoteur(el, o);
  if (reduit()) return;
  celebrar($('#quiz-fond .paisaje')); mariposas(el, o.n > 60 ? 28 : o.n > 40 ? 16 : 7);
};

/* ---------- Sons : marimba de chonta, bombo et guasá, synthétisés ----------
   L'accord de la marimba du Pacífico sud tend vers sept intervalles égaux par octave : 1 200 / 7 ≈ 171 cents en théorie, 161 en moyenne sur les instruments
   mesurés (C. Miñana Blasco, « Afinación de las marimbas en la costa pacífica colombiana », Universidad Nacional de Colombia ;
   humanas.unal.edu.co/colantropos/files/1514/5615/3583/marimbas.pdf). La note k a donc pour fréquence f₀·2^(k/7). */
const Marimba = (() => {
  let ctx = null, salida = null, ruido = null, gesto = false;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { gesto = true; }, { capture: true, passive: true });
  const ac = () => {
    if (!S.son || !gesto) return null;
    try {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); salida = ctx.createGain(); salida.gain.value = .3; salida.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => { /* page quittée avant le premier son */ });
      return ctx;
    } catch (e) { return null; }
  };
  const golpe = (c, f, t, d, g, f2) => { const o = c.createOscillator(), v = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v); v.connect(salida); o.start(t); o.stop(t + d + .03); };
  /* Une lame : la fondamentale, puis deux partiels brefs, le bois frappé. */
  const lame = (k, t = 0, g = .5, d = .6) => { const c = ac(); if (!c) return; const f = 220 * 2 ** (k / 7), t0 = c.currentTime + t; golpe(c, f, t0, d, g); golpe(c, f * 3.9, t0, d * .25, g * .2); golpe(c, f * 9.2, t0, .05, g * .08); };
  const bombo = (t = 0, g = .7) => { const c = ac(); if (c) golpe(c, 118, c.currentTime + t, .34, g, 50); };
  /* Guasá : un tube de guadua plein de graines, donc un bruit bref et aigu. */
  const guasa = (t = 0, g = .1, d = .13) => {
    const c = ac(); if (!c) return; const t0 = c.currentTime + t;
    if (!ruido) { ruido = c.createBuffer(1, c.sampleRate * .3, c.sampleRate); const x = ruido.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = 6200; f.Q.value = .9; v.gain.setValueAtTime(.0001, t0); v.gain.linearRampToValueAtTime(g, t0 + d * .4); v.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(f); f.connect(v); v.connect(salida); s.start(t0); s.stop(t0 + d);
  };
  /* Six croches par mesure, comme dans un currulao ; chaque ligne donne les degrés de l'échelle, null pour un silence. */
  const compas = (L, paso = .125) => L.forEach((k, i) => { if (k !== null) lame(k, i * paso, i % 3 ? .3 : .42, .5); if (i % 6 === 0 || i % 6 === 4) bombo(i * paso, .4); if (i % 3 !== 0) guasa(i * paso, .05, .09); });
  return {
    clic() { lame(9, 0, .2, .14); }, touche() { lame(12, 0, .1, .08); },
    bon() { lame(4, 0, .4); lame(6, .09, .4); lame(9, .18, .46, .8); }, faux() { bombo(0, .8); bombo(.17, .45); lame(0, .02, .16, .3); },
    refus() { lame(2, 0, .3, .2); lame(0, .12, .28, .26); }, tic() { lame(14, 0, .14, .05); },
    depart() { guasa(0, .1, .2); [0, 2, 4, 7].forEach((k, i) => lame(k, .05 + i * .08, .3, .4)); },
    etape() { compas([4, null, 7, 6, 4, 7, 9, null, 7, 11, null, null]); }, relique() { compas([4, 7, 4, 9, 7, 9, 11, 9, 11, 14, 11, 14, 16, null, 14, 18, null, null], .115); },
    deverrou() { bombo(0, .8); compas([0, null, 4, 2, null, 6, 7, null, null], .14); }, tresor() { compas([4, 7, 9, 11, 9, 11, 14, null, 11, 16, null, 14, 18, null, null], .12); }
  };
})();
for (const k of Object.keys(Marimba)) { const moteur = Son[k]; Son[k] = () => (esColombia() ? Marimba[k]() : moteur()); }

/* ---------- Fiche d'un lieu : son diorama et ses vraies coordonnées ---------- */
const coordenadas = ([lon, lat]) => `${nbFr(Math.abs(lat).toFixed(2))}° ${lat < 0 ? 'S' : 'N'}, ${nbFr(Math.abs(lon).toFixed(2))}° O`;
const ouvrirFicheMoteur = ouvrirFiche;
ouvrirFiche = (id, silence) => {
  ouvrirFicheMoteur(id, silence); const s = esColombia() && sitio(id); if (!s) return;
  $('#fiche .fiche-sceau').innerHTML = medallon(s.escena);
  $('#fiche .fiche-chap').insertAdjacentHTML('afterend', `<p class="fiche-coord">${coordenadas(s.en)}</p>`);
};

/* ---------- Cuaderno de campo ----------
   Une lámina par étape réussie, une pour le défi, une pour le premier simulacro. Rien n'est enregistré en plus : tout se lit dans la sauvegarde.
   Sources, une par lámina :
   - ballena : colombia.travel/es/blog/ballenas-jorobadas-en-el-pacifico-colombiano ;
   - rana : R. Ángel Mejía, « Ranas venenosas de Colombia », Medicina & Laboratorio, vol. 12, n.º 1-2, 2006, p. 73-76 (dialnet.unirioja.es/descarga/articulo/8741829.pdf) ;
   - manatí : Ministerio de Ambiente, « Programa nacional de manejo y conservación de manatíes en Colombia » ; taille : même ministère, Día del Manatí ;
   - caná : Parques Nacionales Naturales, guide des tortues marines ; « una de mil » : Ministerio de Ambiente, Día mundial de las tortugas marinas ;
   - danta : Ministerio de Ambiente, « Programa nacional para la conservación del género Tapirus en Colombia », 2005 ; chute de Tilupo : whc.unesco.org/es/list/711 ;
   - cóndor : Parques Nacionales Naturales, infographie sur le cóndor de los Andes. */
const LAMINAS = [
  { id: 'tablas', escena: 'ballena', nombre: 'Ballena jorobada', latin: 'Megaptera novaeangliae', texto: 'Huye del invierno polar y nada unos 8500 km para tener su cría en aguas cálidas. Entre julio y octubre se deja ver frente a Nuquí, en el golfo de Tribugá.', fuente: 'Colombia Travel' },
  { id: 'medidas', escena: 'lluvia', nombre: 'Rana kokoi', latin: 'Phyllobates aurotaenia', texto: 'Negra, con dos franjas amarillas, anaranjadas o verdes. Vive en los bosques bajos donde nacen el Atrato y el San Juan. Su piel tiene batracotoxina: se mira y no se toca.', fuente: 'R. Ángel Mejía, «Ranas venenosas de Colombia», Medicina & Laboratorio, 2006' },
  { id: 'conteo', escena: 'delta', nombre: 'Manatí antillano', latin: 'Trichechus manatus', texto: 'En Colombia hay dos especies de manatíes. Esta vive en ríos y ciénagas del norte, como los del Atrato. Un adulto mide entre 2,8 y 3,5 m.', fuente: 'Ministerio de Ambiente' },
  { id: 'probabilidad', escena: 'tortugas', nombre: 'Tortuga caná', latin: 'Dermochelys coriacea', texto: 'En lugar de un caparazón duro tiene una piel gruesa. Come aguamalas y entierra unos cien huevos en cada nido. De mil crías, apenas una llega a la edad adulta.', fuente: 'Parques Nacionales Naturales; Ministerio de Ambiente' },
  { id: 'defi:aleatorio', escena: 'salto', nombre: 'Danta centroamericana', latin: 'Tapirus bairdii', texto: 'En Colombia vive solo en el noroccidente: el alto Sinú y el Chocó. Aquí bebe al pie del salto de Tilupo, de 100 m de altura, en el Parque Los Katíos.', fuente: 'Ministerio de Ambiente; Unesco' },
  { id: 'simulacro', escena: 'condor', nombre: 'Cóndor de los Andes', latin: 'Vultur gryphus', texto: 'Con las alas abiertas mide unos 3,3 m. Pone un solo huevo cada dos o tres años: por eso cada cría cuenta.', fuente: 'Parques Nacionales Naturales' }
];
const laminaAbierta = ({ id }) => (id === 'simulacro' ? S.blancs.length > 0 : id.startsWith('defi:') ? !!progM(id.slice(5)).relique : !!progE(id).faite);
const pista = ({ id }) => (id === 'simulacro' ? 'Termina un simulacro para descubrir esta lámina.' : id.startsWith('defi:') ? 'Gana el desafío para descubrir esta lámina.' : `Supera la etapa «${etape(id).titre}» para descubrir esta lámina.`);
function laminasHTML() {
  const n = LAMINAS.filter(laminaAbierta).length;
  return `<section class="j-laminas"><h3>${fmt(`Láminas: ${n} de ${LAMINAS.length}`)}</h3><ul>${LAMINAS.map(l => (laminaAbierta(l)
    ? `<li class="lamina">${medallon(l.escena)}<div><h4>${fmt(l.nombre)}</h4><p class="lam-latin" lang="la">${l.latin}</p><p>${fmt(l.texto)}</p><p class="lam-fuente">${fmt(`Fuente: ${l.fuente}.`)}</p></div></li>`
    : `<li class="lamina oculta"><svg class="medallon" viewBox="-64 -63 128 129" aria-hidden="true"><circle r="58" class="hueco"/><path d="M-13 -11C-13 -32 17 -31 16 -11C15 2 1 1 1 14" class="duda"/><circle cx="1" cy="27" r="4.6" class="duda-pt"/></svg><p>${fmt(pista(l))}</p></li>`)).join('')}</ul></section>`;
}
const afficherJournalMoteur = afficherJournal;
afficherJournal = () => {
  afficherJournalMoteur(); if (!esColombia()) return;
  const j = $('#journal');
  $('.j-tete', j).insertAdjacentHTML('afterbegin', `<div class="j-paisaje" aria-hidden="true">${paisaje('andes', '0 250 1600 560', 'xMidYMin')}</div>`); pintarHora($('.j-paisaje', j).firstChild, horaReal());
  $('.j-progres', j).insertAdjacentHTML('beforebegin', laminasHTML());
};
const modaleResultatMoteur = modaleResultat;
modaleResultat = r => {
  modaleResultatMoteur(r); if (!esColombia()) return;
  const defi = r.mode === 'defi', s = (SITIOS[r.m.id] || {})[defi ? 'defi' : r.id], l = r.reussi && r.nouveau && LAMINAS.find(x => x.id === (defi ? 'defi:' : '') + r.id);
  if (s) $('.res-medaille').innerHTML = medallon(s.escena);
  if (l) $('.res-etoiles').insertAdjacentHTML('beforebegin', `<p class="res-lamina">${fmt(`Nueva lámina en tu cuaderno de campo: ${l.nombre.toLowerCase()}.`)}</p>`);
};
