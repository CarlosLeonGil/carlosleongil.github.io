/* =====================================================================
   AMBIANCE « COLOMBIA » · le reste du jeu : accueil, paysages des questions, vies, papillons, sons, fiches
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

/* ---------- Fiche d'un lieu : son diorama et ses vraies coordonnées ---------- */
const coordenadas = ([lon, lat]) => `${nbFr(Math.abs(lat).toFixed(2))}°\u00a0${lat < 0 ? 'S' : 'N'}, ${nbFr(Math.abs(lon).toFixed(2))}°\u00a0O`;
const ouvrirFicheMoteur = ouvrirFiche;
ouvrirFiche = (id, silence) => {
  ouvrirFicheMoteur(id, silence); const s = esColombia() && sitio(id); if (!s) return;
  $('#fiche .fiche-sceau').innerHTML = medallon(s.escena);
  $('#fiche .fiche-chap').insertAdjacentHTML('afterend', `<p class="fiche-coord">${coordenadas(s.en)}</p>`);
};
