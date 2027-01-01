/* =====================================================================
   AMBIANCE « FRANCE » · accueil, paysages des questions, lanternes, sons, fiches, fin du voyage
   ---------------------------------------------------------------------
   Comme dans carte.js, une fonction du moteur est enveloppée : l'univers « france » ajoute son dessin, les autres gardent le leur.
   Les escales sobres (1914 et 1943) n'ont ni ballon, ni lanternes, ni étincelles, ni musique ; la règle du jeu, elle, ne change pas.
   ===================================================================== */
document.body.insertAdjacentHTML('afterbegin', TRAMES);

/* ---------- Accueil ---------- */
$('.choix-univers legend').parentNode.insertAdjacentHTML('beforeend', `<label class="univers-opt opt-france"><input type="radio" name="univers" value="france"><span class="coche" aria-hidden="true">${ICONE.v}</span>
  <svg class="vignette" viewBox="0 0 52 40" aria-hidden="true"><rect x="1" y="1" width="50" height="38" rx="2" fill="#FFFDF7"/><path d="M1 8H51M1 15H51M1 22H51M1 36H51M8 1V39M15 1V39M22 1V39M29 1V39M36 1V39M43 1V39" stroke="#B9CBEA" stroke-width=".7"/><path d="M1 27H17V32H1Z" fill="#2B4C9B"/><path d="M17 27H30V32H17Z" fill="#B8402F"/><path d="M30 27H36V32H30Z" fill="#3A7A54"/><path d="M36 27H51V32H36Z" fill="#B8402F"/><g transform="translate(26 14) scale(.36)">${BALLON}</g><rect x="1" y="1" width="50" height="38" rx="2" fill="none" stroke="#1D2F6F" stroke-width="1.3"/></svg>
  <span class="u-nom">${UNIVERS.france.nom}</span><span class="u-desc">${UNIVERS.france.description}</span></label>`);
$('.cartouche').insertAdjacentHTML('afterbegin', '<div class="acc-frise" aria-hidden="true"></div>');
/* Cinq bandes, une par chapitre, chacune dans le dessin de son époque : une affiche sur grand écran, un bandeau sur téléphone. */
function afficheFrise(haute) {
  const W = haute ? 356 : 800, H = haute ? 650 : 200, n = MONDES.length, pas = (haute ? H : W) / n, biais = haute ? 15 : 13;
  const bandes = Object.entries(FRANCE.mondes).map(([id, M], i) => {
    const a = i ? i * pas : -40, b = i === n - 1 ? n * pas + 40 : (i + 1) * pas, s = i ? biais : 0, t = i === n - 1 ? 0 : biais, e = M.embleme;
    const d = haute ? `M-5 ${a + s}L${W + 5} ${a - s}V${b - t}L-5 ${b + t}Z` : `M${a + s} -5H${a - s}L${b - t} ${H + 5}H${b + t}Z`.replace(/^M(\S+) -5H(\S+)L(\S+) (\S+)H(\S+)Z$/, `M${a + s} -5L${a - s} ${H + 5}H${b - t}L${b + t} -5Z`);
    const { ciel, sol } = DESSINS[e], c = (i + .5) * pas, x0 = haute ? 0 : a - 20, y0 = haute ? a - 20 : 0, l = haute ? W : pas + 60, h = haute ? pas + 60 : H, base = haute ? c + pas * .36 : H * .86, k = haute ? .6 : .78;
    const motifs = haute ? pose(92, base - 60 * k, k, dessin(e, 'a')) + pose(268, base - 60 * k, k, dessin(e, 'b')) : pose(c, base - 60 * k, k, dessin(e, 'a'));
    return `<clipPath id="fr-b${i}"><path d="${d}"/></clipPath><g clip-path="url(#fr-b${i})"><rect x="${x0}" y="${y0 - 20}" width="${l}" height="${h + 40}" fill="${ciel}"/><rect x="${x0}" y="${f1(base - 4)}" width="${l}" height="${h}" fill="${sol}"/>${motifs}</g><path d="${d}" fill="none" stroke="#FFFDF7" stroke-width="5"/>`;
  }).join('');
  return `<svg data-cle="${haute ? 'h' : 'l'}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${bandes}${haute ? pose(180, 268, 1.9, BALLON) : pose(640, 70, 1.7, BALLON)}</svg>`;
}
const largeFr = matchMedia('(min-width: 900px)');
const poserAffiche = () => { const b = $('.acc-frise'), c = largeFr.matches ? 'h' : 'l'; if (b.firstChild?.dataset.cle !== c) b.innerHTML = afficheFrise(largeFr.matches); };
largeFr.addEventListener('change', () => { if (enFrance()) poserAffiche(); });
const appliquerUniversMoteur = appliquerUnivers;
appliquerUnivers = () => {
  document.body.classList.toggle('theme-france', enFrance()); appliquerUniversMoteur(); if (!enFrance()) return;
  $('meta[name="theme-color"]')?.setAttribute('content', '#1D2F6F'); poserAffiche();
};

/* ---------- Questions : le paysage de l'époque ---------- */
/* Une lanterne de papier, ronde ; en étape sobre, une simple marque d'essai. */
const LANTERNE = '<svg viewBox="0 0 34 34" class="vie" aria-hidden="true"><circle class="halo" cx="17" cy="18" r="16"/><path d="M17 1V5M13 5H21M13.500 29H20.500M17 29V33" stroke="#1D2F6F" stroke-width="1.8" stroke-linecap="round" fill="none"/><path class="corps" d="M13 5.500H21C28 10 28 24 21 28.500H13C6 24 6 10 13 5.500Z" stroke="#1D2F6F" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 11.500Q17 14 25 11.500M8 17Q17 19.500 26 17M9 22.500Q17 25 25 22.500" fill="none" stroke="#1D2F6F" stroke-opacity=".5" stroke-width="1"/></svg>';
const ESSAI = '<svg viewBox="0 0 34 34" class="vie" aria-hidden="true"><rect class="corps" x="8" y="8" width="18" height="18" rx="3" stroke="#3A4754" stroke-width="2"/></svg>';
Object.defineProperty(VIE, 'france', { enumerable: true, get: () => (SOBRE.actif ? ESSAI : LANTERNE) });
const clefPartie = p => (p.mode === 'etape' ? p.id : p.mode === 'defi' ? 'defi:' + p.id : p.mode === 'jour' ? 'expressions' : 'finale');
/* Le fond : le ciel et la terre dans la main de l'époque, puis un dessin de chaque côté de la question. */
const FONDS = {
  enluminure: s => `<rect width="1600" height="1000" fill="${s.ciel}"/><path d="M0 760C260 690 420 730 640 780S1200 800 1600 700V1000H0Z" fill="#7C9A4E" stroke="#2B1B14" stroke-width="5"/><path d="M0 850C300 790 560 880 860 860S1380 800 1600 850V1000H0Z" fill="${s.sol}" stroke="#2B1B14" stroke-width="5"/>${[[470, 772], [560, 800], [1040, 806], [1130, 800]].map(([x, y]) => `<path d="M${x} ${y}v-46" stroke="#2B1B14" stroke-width="8"/><circle cx="${x}" cy="${y - 66}" r="34" fill="#4F8B57" stroke="#2B1B14" stroke-width="5"/><path d="M${x - 14} ${y - 70}q14 -16 28 0" fill="none" stroke="#E2B13C" stroke-width="4"/>`).join('')}<path d="M0 0H1600V26H0Z" fill="#E2B13C" stroke="#2B1B14" stroke-width="4"/>${rang(40, i => `<circle cx="${20 + i * 40}" cy="13" r="6" fill="${i % 2 ? '#B7331D' : '#23479A'}"/>`)}`,
  gravure: s => `<rect width="1600" height="1000" fill="${s.ciel}"/><rect width="1600" height="780" fill="url(#fr-h3)"/>${[[330, 150, 1], [1190, 110, 1.2], [760, 70, .8]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-110 20C-120 -10 -70 -20 -60 -4C-50 -40 20 -40 26 -8C60 -24 110 -6 96 20Z" fill="#FBF5E4" stroke="#2A2622" stroke-width="2"/>`).join('')}<path d="M0 790L240 740L520 780L900 742L1260 778L1600 736V1000H0Z" fill="#CFC6A6" stroke="#2A2622" stroke-width="2.5"/><path d="M0 790L240 740L520 780L900 742L1260 778L1600 736V1000H0Z" fill="url(#fr-h1)" opacity=".5"/><path d="M0 860H1600V1000H0Z" fill="${s.sol}" stroke="#2A2622" stroke-width="2.5"/>${rang(9, i => `<path d="M${380 + i * 105} 858l-15 -${64 + (i % 3) * 14}l-15 ${64 + (i % 3) * 14}z" fill="#7F9468" stroke="#2A2622" stroke-width="2"/>`)}`,
  epinal: s => `<rect width="1600" height="1000" fill="${s.ciel}"/><path d="M0 0H1600V180H0Z" fill="#FFFDF4" opacity=".28"/>${[[420, 170, 1.3], [1130, 120, 1.6]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-90 20C-104 -6 -60 -26 -46 -6C-34 -40 26 -36 30 -6C62 -20 98 0 84 20Z" fill="#FFFDF4" stroke="#1D1A1A" stroke-width="2.4"/>`).join('')}<path d="M0 800Q400 720 800 790T1600 760V1000H0Z" fill="#8FB58C" stroke="#1D1A1A" stroke-width="4"/><path d="M0 870Q500 820 900 870T1600 850V1000H0Z" fill="${s.sol}" stroke="#1D1A1A" stroke-width="4"/>${rang(13, i => `<path d="M${420 + i * 64} 868q6 -40 0 -62M${420 + i * 64} 830q14 -4 18 -18M${420 + i * 64} 842q-14 -4 -18 -18" fill="none" stroke="#1D1A1A" stroke-width="3"/>`)}`,
  affiche: s => `<rect width="1600" height="1000" fill="${s.ciel}"/><g opacity=".34">${rang(18, i => { const a = Math.PI + i * Math.PI / 18, b = a + Math.PI / 36; return `<path d="M800 860L${f1(800 + Math.cos(a) * 1300)} ${f1(860 + Math.sin(a) * 1300)}L${f1(800 + Math.cos(b) * 1300)} ${f1(860 + Math.sin(b) * 1300)}Z" fill="#FFF8E6"/>`; })}</g><path d="M0 830H120V770H190V800H300V740L350 700L400 740V810H520V770H640V820H760V760H830V800H960V750L1000 716L1040 750V800H1180V770H1290V820H1420V760H1500V810H1600V1000H0Z" fill="#B98A6A" stroke="#3B2A20" stroke-width="4"/><path d="M0 872H1600V1000H0Z" fill="${s.sol}" stroke="#3B2A20" stroke-width="5"/>`,
  moderne: s => `<rect width="1600" height="1000" fill="${s.ciel}"/><circle cx="1130" cy="250" r="150" fill="#FFFFFF" opacity=".24"/><path d="M0 0H620L0 620Z" fill="#FFFFFF" opacity=".14"/><path d="M0 820H140V700H260V820H420V740H470V820H1090V720H1160V820H1330V680H1440V820H1600V1000H0Z" fill="#14284B" opacity=".16"/><path d="M0 860Q800 800 1600 860V1000H0Z" fill="${s.sol}"/>`,
  sobre: s => `<rect width="1600" height="1000" fill="${s.ciel}"/><path d="M0 820Q700 770 1600 830V1000H0Z" fill="${s.sol}"/>`
};
function paysageFrance(id) {
  const L = FRANCE.lieux[id], fond = L && L.sobre ? 'sobre' : styleDe(id), g = 1.75, bas = 880 - 60 * g;
  return `<svg class="paysage-fr" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${FONDS[fond](DESSINS[id])}${pose(196, bas, g, dessin(id, 'a'))}${pose(1404, bas, g, dessin(id, 'b'))}${L && L.sobre ? '' : `<g class="monte"><g transform="translate(1480 430) scale(2.300)">${BALLON}</g></g>`}</svg>`;
}
/* Chaque bonne réponse fait gagner de l'altitude au ballon. */
const altitude = p => { const b = $('#quiz-fond .monte'); if (b) b.style.transform = `translateY(${-Math.round(p.examen ? 0 : p.res.filter(Boolean).length / Math.max(1, p.qs.length) * 300)}px)`; };
let carnetAvant = null;
const preparerQuizMoteur = preparerQuiz;
preparerQuiz = () => {
  const L = FRANCE.lieux[clefPartie(partie)]; SOBRE.actif = enFrance() && !!(L && L.sobre) && partie.mode === 'etape';
  $('#ecran-quiz').classList.toggle('sobre', SOBRE.actif);
  if (!partie.res.length) carnetAvant = pagesOuvertes();
  preparerQuizMoteur(); if (!enFrance()) return;
  const id = clefPartie(partie); $('#quiz-fond').innerHTML = paysageFrance(id); $('#ecran-quiz').dataset.style = styleDe(id);
  if (partie.mode === 'etape' || partie.mode === 'defi') $('#quiz-lieu').insertAdjacentHTML('beforeend', ` <span class="quiz-an">${texteDate(L)}</span>`);
  altitude(partie);
};
const enTeteMoteur = enTete;
enTete = () => { enTeteMoteur(); if (enFrance() && partie) altitude(partie); };
const gerbeSurMoteur = gerbeSur;
gerbeSur = (el, o = {}) => {
  if (!enFrance()) return gerbeSurMoteur(el, o);
  if (SOBRE.actif) return;
  gerbeSurMoteur(el, Object.assign({ couleurs: ['#23479A', '#FFFDF4', '#D8413A', '#E2B13C'], gravite: .1 }, o));
};
const sortirSobre = () => { SOBRE.actif = false; };
const afficherCarteMoteur = afficherCarte; afficherCarte = () => { sortirSobre(); afficherCarteMoteur(); };

/* ---------- Fiche d'une escale : son dessin, sa date, son époque ---------- */
const ordinal = h => h.replace(/\bIer\b/g, 'I<sup>er</sup>');
const ouvrirFicheMoteur = ouvrirFiche;
ouvrirFiche = (id, silence) => {
  ouvrirFicheMoteur(id, silence); if (!enFrance() || id.startsWith('raison:')) return;
  const M = FRANCE.mondes[id], L = FRANCE.lieux[id], f = $('#fiche'); if (!M && !L) return;
  f.dataset.style = M ? M.style : styleDe(id);
  f.innerHTML = ordinal(f.innerHTML);
  $('.fiche-sceau', f).innerHTML = svgMedaillon(M ? M.embleme : id);
  $('.fiche-chap', f).insertAdjacentHTML('afterend', M ? `<p class="fiche-date"><strong>${M.de} – ${M.a}</strong></p>` : `<p class="fiche-date"><strong>${fmt(cap(texteDate(L)))}</strong> ${fmt(L.ville)}<span>${ordinal(fmt(L.regne))}</span></p>`);
};
/* Résultat : le dessin de l'escale à la place du glyphe, et la page du carnet qui vient de s'ouvrir. */
const modaleResultatMoteur = modaleResultat;
modaleResultat = r => {
  modaleResultatMoteur(r); if (!enFrance()) return;
  const id = r.mode === 'defi' ? 'defi:' + r.m.id : r.id, boite = $('#modale-boite');
  $('.res-medaille', boite).innerHTML = svgMedaillon(id); $('.res', boite)?.classList.toggle('sobre', SOBRE.actif);
  if (r.reussi && carnetAvant && !carnetAvant.has(id)) {
    $('.actions', boite).insertAdjacentHTML('beforebegin', `<button class="res-page" type="button">${svgMedaillon(id, 'b')}<span>${fmt('Une page s\'ouvre dans ton carnet : ' + PAGES[id].titre)}</span></button>`);
    $('.res-page', boite).addEventListener('click', e => { e.stopPropagation(); fermerModale(); afficherCarteMoteur(); sortirSobre(); afficherJournal(); ouvrirPage(id, true); });
  }
};

/* ---------- Fin du voyage : le pendule de Foucault, le diplôme ---------- */
function scenePendule() {
  const quilles = rang(17, i => { const a = Math.PI * (i + .5) / 17; return `<path class="quille" style="--i:${Math.abs(i - 8)}" d="M${f1(-Math.cos(a) * 128)} ${f1(104 + Math.sin(a) * 22)}v-12"/>`; });
  return `<svg class="scene-tresor pendule" viewBox="-170 -210 340 370" role="img" aria-label="Sous la coupole du Panthéon, le pendule de Foucault se balance"><path d="M-150 150V-60C-150 -170 -70 -206 0 -206S150 -170 150 -60V150Z" fill="#EFE7D4" stroke="#1D2F6F" stroke-width="3"/>${rang(9, i => ligne(`M${-120 + i * 30} -58Q${f1((-120 + i * 30) * .55)} -150 0 -196`, '#C9BFA4', 1.6))}${ligne('M-150 -58H150M-150 -46H150', '#1D2F6F', 1.6)}${[-124, -88, 88, 124].map(x => `<path d="M${x - 9} 92V-40H${x + 9}V92Z" fill="#FFFDF7" stroke="#C9BFA4" stroke-width="1.6"/>`).join('')}
    <ellipse cy="112" rx="140" ry="30" fill="#D9CDB0" stroke="#1D2F6F" stroke-width="2.4"/>${tour(24, 1, (x, y) => `<path d="M${f1(x * 128)} ${f1(112 + y * 25)}L${f1(x * 138)} ${f1(112 + y * 29)}" stroke="#1D2F6F" stroke-width="1.6"/>`)}<g class="quilles" stroke="#D8413A" stroke-width="4" stroke-linecap="round">${quilles}</g>
    <g class="fil-pendule"><path d="M0 -200V84" stroke="#1D2F6F" stroke-width="1.8"/><circle cy="92" r="17" fill="#D9A02E" stroke="#1D2F6F" stroke-width="2"/><circle cx="-5" cy="86" r="5" fill="#F6DC93"/></g></svg>`;
}
const sceneArchiveMoteur = sceneArchive; sceneArchive = () => (enFrance() ? scenePendule() : sceneArchiveMoteur());
const sceauSVGMoteur = sceauSVG;
sceauSVG = () => {
  if (!enFrance()) return sceauSVGMoteur();
  return `<svg class="d-sceau" viewBox="-50 -50 100 100" aria-hidden="true"><path d="M-14 24L-24 49L-14 44L-8 52L0 30ZM14 24L24 49L14 44L8 52L0 30Z" fill="#D8413A"/>${tour(18, 34, (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a + 90})" d="M-7 5L-8 -5L0 -9L8 -5L7 5Z" fill="#23479A" stroke="#FFFDF7" stroke-width=".8"/>`)}<circle r="33" fill="#23479A"/><circle r="26" fill="#FFFDF7"/><g transform="translate(0 -1) scale(.68)">${BALLON}</g></svg>`;
};

/* ---------- Sons : un petit instrument par époque, calculé par le navigateur ----------
   1 : quintes parallèles, à la manière des premiers chants à deux voix (motif inventé). 2 : « Ah ! vous dirai-je, maman », chanson du XVIIIe siècle.
   3 : « Au clair de la lune ». 4 : Erik Satie, première « Gymnopédie » (1888). 5 et finale : Beethoven, « Ode à la joie » (1824), l'hymne européen. */
const Musique = (() => {
  let ctx = null, sortie = null, geste = false;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { geste = true; }, { capture: true, passive: true });
  const ac = () => {
    if (!S.son || !geste) return null;
    try {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); sortie = ctx.createGain(); sortie.gain.value = .2; sortie.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => { /* page quittée avant le premier son */ });
      return ctx;
    } catch (e) { return null; }
  };
  /* Timbres : [rang de l'harmonique, volume], attaque, son tenu ou pincé. */
  const T = { orgue: [[[1, .5], [2, .3], [3, .16], [4, .1]], .05, true], clavecin: [[[1, .4], [2, .34], [3, .26], [4, .16], [6, .1]], .003, false], vielle: [[[1, .5], [2, .22], [3, .2], [5, .08]], .03, true], piano: [[[1, .7], [2, .2], [3, .07]], .006, false], cuivre: [[[1, .46], [2, .3], [3, .2], [4, .09]], .03, true] };
  const note = (midi, t, d, timbre, g = .5) => {
    const c = ac(); if (!c) return; const [H, att, tenu] = T[timbre], f = 440 * 2 ** ((midi - 69) / 12), t0 = c.currentTime + t, v = c.createGain();
    v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + att); if (tenu) v.gain.setValueAtTime(g, t0 + Math.max(att, d * .7)); v.gain.exponentialRampToValueAtTime(.0001, t0 + d); v.connect(sortie);
    for (const [k, a] of H) { const o = c.createOscillator(), w = c.createGain(); o.frequency.value = f * k; w.gain.value = a; o.connect(w); w.connect(v); o.start(t0); o.stop(t0 + d + .05); }
  };
  /* [hauteur MIDI, durée en temps] */
  const AIRS = {
    nombres: { timbre: 'orgue', temps: .3, court: 5, voix: [0, 7], notes: [[50, 1], [52, 1], [53, 1], [55, 2], [53, 1], [52, 1], [50, 3]] },
    litteral: { timbre: 'clavecin', temps: .27, court: 7, voix: [0], notes: [[72, 1], [72, 1], [79, 1], [79, 1], [81, 1], [81, 1], [79, 2], [77, 1], [77, 1], [76, 1], [76, 1], [74, 1], [74, 1], [72, 2]] },
    proportions: { timbre: 'vielle', temps: .25, court: 6, voix: [0], notes: [[67, 1], [67, 1], [67, 1], [69, 1], [71, 2], [69, 2], [67, 1], [71, 1], [69, 1], [69, 1], [67, 3]] },
    hasard: { timbre: 'piano', temps: .44, court: 4, voix: [0], basse: [[43, 0], [59, 1], [62, 1], [66, 1], [38, 3], [57, 4], [61, 4], [66, 4]], notes: [[78, 1], [81, 1], [79, 1], [78, 1], [73, 1], [71, 1], [73, 1], [74, 1], [69, 3]] },
    geometrie: { timbre: 'cuivre', temps: .24, court: 8, voix: [0, -12], notes: [[66, 1], [66, 1], [67, 1], [69, 1], [69, 1], [67, 1], [66, 1], [64, 1], [62, 1], [62, 1], [64, 1], [66, 1], [66, 1.5], [64, .5], [64, 2]] }
  };
  const air = (id, entier, vite = 1) => {
    const A = AIRS[id] || AIRS.geometrie; let t = 0;
    for (const [m, d] of entier ? A.notes : A.notes.slice(0, A.court)) { for (const v of A.voix) note(m + v, t, d * A.temps * vite * 1.15, A.timbre, .42); t += d * A.temps * vite; }
    if (A.basse) for (const [m, q] of A.basse) if (entier || q < 3) note(m, q * A.temps * vite, A.temps * 3, A.timbre, .24);
  };
  const ici = () => (partie ? (partie.mode === 'defi' ? partie.id : partie.mode === 'etape' ? etape(partie.id).monde : 'litteral') : vue !== 'route' ? vue : 'geometrie');
  const timbre = () => AIRS[ici()].timbre;
  return {
    clic() { note(76, 0, .07, 'clavecin', .16); }, touche() { note(88, 0, .04, 'clavecin', .08); }, tic() { note(93, 0, .04, 'piano', .12); }, refus() { note(57, 0, .14, 'clavecin', .16); note(55, .11, .18, 'clavecin', .14); },
    bon() { if (SOBRE.actif) return note(62, 0, .5, 'piano', .24); const t = timbre(), b = t === 'orgue' ? 57 : 69; note(b, 0, .2, t, .34); note(b + 7, .12, .42, t, .36); },
    faux() { if (SOBRE.actif) return note(50, 0, .6, 'piano', .22); note(53, 0, .22, 'vielle', .2); note(50, .16, .42, 'vielle', .2); },
    depart() { note(62, 0, .16, 'vielle', .16); note(67, .12, .16, 'vielle', .18); note(74, .24, .4, 'vielle', .2); },
    etape() { if (!SOBRE.actif) air(ici(), false); }, relique() { air(ici(), true); }, deverrou() { note(38, 0, 1.8, 'orgue', .3); note(45, .1, 1.7, 'orgue', .26); air('geometrie', false); }, tresor() { air('geometrie', true, 1.15); }
  };
})();
for (const k of Object.keys(Musique)) { const moteur = Son[k]; Son[k] = (...a) => (enFrance() ? Musique[k](...a) : moteur(...a)); }
