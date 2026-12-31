/* ===================== Collection de l'univers Galaxie : dix-huit segments, un miroir =====================
   Le miroir du télescope James Webb a dix-huit segments hexagonaux de béryllium, polis puis dorés ; le jeu a dix-huit étapes.
   Chaque segment porte un moment de l'exploration de l'espace où l'idée de l'étape a servi. Mêmes règles qu'archipel.js. */
const COLLECTION_GALAXIE = (() => {
const { teinte, n2, trace, face, polygone, decoupe, signe } = DESSIN;
const HEXA = polygone(6, 47), cercle = (x, y, r, c, plus = '') => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${c}"${plus}/>`;
const ligne = (d, c, w = 1.6, plus = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${plus}/>`;
const AMB = '#FFB347', SAR = '#4FD1C5', ROS = '#FF5D73', CLR = '#E9E7F2';
const demi = (x, y, r, gauche, droite) => cercle(x, y, r, droite) + `<path d="M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}Z" fill="${gauche}"/>`;
const fuseau = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 0C-3 -7 3 -7 4 0Z" fill="${CLR}"/><path d="M-11 -2H-5M5 -2H11" stroke="${AMB}" stroke-width="4"/></g>`;

const DESSIN_SEGMENT = {
  relatifs: () => demi(0, -2, 24, '#F2994A', '#3E4C7A') + cercle(-9, -10, 4, '#D97B2B') + cercle(-13, 5, 3, '#D97B2B') + cercle(9, -7, 4.5, '#2E3A63') + cercle(12, 8, 2.6, '#2E3A63') + signe('+430', -13, 35, AMB, 9.5) + signe('−180', 13, 35, '#9DB4F2', 9.5),
  fractions() { const o = [14, 23.5, 36]; return o.map(r => cercle(0, 0, r, 'none', ` stroke="${CLR}" stroke-opacity=".5" stroke-width="1"`)).join('') + cercle(0, 0, 8, '#E8A668') + ligne('M-7.6 -2H7.6M-7.4 3H7.4', '#B06B34', 2) + cercle(0, -14, 3, '#F4D35E') + cercle(-23.5, 0, 3, CLR) + cercle(36, 0, 4.2, '#B9A58E') + ligne('M0 -23.5A23.5 23.5 0 0 0 -23.5 0', SAR, 2) + ligne('M0 -36A36 36 0 0 1 36 0', AMB, 2); },
  puissances: () => ligne('M-26 24C-8 21 4 10 12 -2', CLR, 1.2, ' stroke-dasharray="2 4"') + cercle(-27, 25, 3.4, '#5AA9E6') + `<g transform="translate(12 -8) rotate(35)"><path d="M-15 -4C-9 7 9 7 15 -4Z" fill="${CLR}"/><path d="M-15 -4H15" stroke="${AMB}" stroke-width="2"/><path d="M0 -4V-14" stroke="${CLR}" stroke-width="1.6"/><circle cy="-15" r="2" fill="${AMB}"/><path d="M-5 5H5V11H-5Z" fill="#A3A8CC"/><path d="M5 8L25 15M-5 8L-22 18" stroke="${CLR}" stroke-width="1.4"/></g>`,
  arithmetique() { // rectangle de 23 colonnes et 73 lignes ; motif inventé, à l'échelle
    let s = '', t = 5; const a = .92, C = [CLR, AMB, SAR, ROS];
    for (let y = 0; y < 73; y++) for (let x = 0; x < 12; x++) { t = (t * 37 + 11) % 1009; if (t % 100 < 34) { const c = C[Math.floor(y / 19)]; for (const q of new Set([x, 22 - x])) s += `<path d="M${n2(q * a - 10.6)} ${n2(y * a - 33.6)}h.8v.8h-.8z" fill="${c}"/>`; } }
    const grille = face([[-12.6, -35.6], [12.6, -35.6], [12.6, 35.6], [-12.6, 35.6]], '#070B1C', ` stroke="${CLR}" stroke-width=".8"`) + s;
    return `<g transform="translate(0 -4) scale(.92)">${grille}</g>` + signe('23', 0, 39, CLR, 8.5) + signe('73', 20, 1, CLR, 8.5);
  },
  expressions: () => ligne('M-40 20C-20 -22 20 -30 42 -14', CLR, 1.2, ' stroke-dasharray="3 4"') + cercle(4, -8, 17, '#3E66E0') + ligne('M-11 -13C-3 -10 10 -10 19 -14M-12 -3C-2 1 12 1 20 -3', '#7C9BF5', 2) + ligne('M4 -33V-27M4 11V17M-21 -8H-15M23 -8H29', AMB, 2) + signe('x', -20, 30, AMB, 20),
  programmes: () => ligne('M-38 -22C-20 -20 -8 -12 0 0', SAR, 2) + ligne('M0 0C3 5 5 8 6 14', AMB, 2) + ligne('M6 14V20', ROS, 2) + '<path d="M-41 32C-20 27 20 27 41 32L24 44H-24Z" fill="#B9BCD0"/>' + `<g transform="translate(6 13)"><path d="M-6 -12H6L9 -5L6 1H-6L-9 -5Z" fill="${CLR}"/><path d="M-9 2H9V8H-9Z" fill="${AMB}"/><path d="M-9 7L-14 16M9 7L14 16M-17 16H-11M11 16H17" stroke="${CLR}" stroke-width="1.6"/></g>` + signe('63', -12, -24, SAR, 9) + signe('64', 11, -5, AMB, 9) + signe('66', 25, 12, ROS, 9),
  scratch() { // morse : J ·−−−  P ·−−·  L ·−··
    let s = ''; ['.---', '.--.', '.-..'].forEach((m, i) => { let y = -30; for (const c of m) { const h = c === '.' ? 5 : 13; s += `<rect x="${-27 + i * 9}" y="${y}" width="5" height="${h}" rx="1.5" fill="${AMB}"/>`; y += h + 4; } });
    return '<path d="M-50 -50H50V50H-50Z" fill="#8C4A2F"/>' + s + cercle(20, 4, 20, '#3B4061', ` stroke="${CLR}" stroke-width="3"`) + polygone(12, 20).map(([x, y]) => ligne(`M${n2(20 + x * .92)} ${n2(4 + y * .92)}L${n2(20 + x * 1.14)} ${n2(4 + y * 1.14)}`, CLR, 2.4)).join('') + polygone(6, 13).map(([x, y]) => ligne(`M20 4L${n2(20 + x)} ${n2(4 + y)}`, '#A3A8CC', 2)).join('') + cercle(20, 4, 4, AMB);
  },
  pourcentages() { let r = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = i % 2 ? 33 : 38; r += ligne(`M${n2(28 * Math.cos(a))} ${n2(28 * Math.sin(a) - 1)}L${n2(q * Math.cos(a))} ${n2(q * Math.sin(a) - 1)}`, AMB, 2.4); } return r + cercle(0, -1, 25, '#FFC861') + cercle(0, -1, 21, '#FFDB8F') + signe('99,8', 0, 3, '#7A3E00', 15) + signe('%', 0, 15, '#7A3E00', 11); },
  fonctions() { const g = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(-30)"><ellipse rx="${r}" ry="${n2(r * .42)}" fill="${CLR}" opacity=".55"/><ellipse rx="${n2(r * .45)}" ry="${n2(r * .26)}" fill="${AMB}"/></g>`; return ligne('M-31 -30V28H34', '#A3A8CC', 1.4) + ligne('M-31 28L30 -22', SAR, 2.2) + g(-16, 15.7, 5) + g(-1, 3.4, 6) + g(18, -12.2, 7) + ligne('M-16 28V15.7M18 28V-12.2', CLR, 1, ' stroke-dasharray="2 3"'); },
  graphiques: () => cercle(0, -14, 20, '#FFC861') + cercle(-6, -11, 5, '#0B1026') + ligne('M-26 -11H-13M1 -11H26', CLR, 1, ' stroke-dasharray="2 3"') + ligne('M-32 18H-15L-10 31H4L9 18H32', SAR, 2.6),
  statistiques() { let s = '', t = 3; const h = () => (t = (t * 131 + 57) % 2003) / 2003; for (let i = 0; i < 150; i++) { const a = h() * 6.283, r = Math.sqrt(h()), x = 38 * r * Math.cos(a), y = 21 * r * Math.sin(a) * (i % 3 ? .35 : 1); s += cercle(x, y, .5 + h() * .9, [CLR, AMB, '#9DB4F2'][i % 3]); } return `<ellipse rx="40" ry="23" fill="#070B1C" stroke="${CLR}" stroke-opacity=".6"/><ellipse rx="34" ry="5" fill="${AMB}" opacity=".22"/>` + s; },
  probabilites: () => '<path d="M-42 -26L34 -8L42 14L36 30L-42 -22Z" fill="#FF5D73" opacity=".28"/>' + ligne('M-42 -25L38 6', ROS, 1.4, ' stroke-dasharray="3 3"') + cercle(24, 22, 11, '#4C8FE0') + '<path d="M17 16c5 -4 8 1 5 4s-6 2 -5 -4zM26 24c4 -2 6 1 4 4s-6 0 -4 -4z" fill="#69C08A"/>' + face([[-27, -23], [-18, -27], [-9, -22], [-8, -13], [-16, -8], [-26, -12]], '#A59C94') + cercle(-19, -18, 2.4, '#7F766F') + cercle(-13, -14, 1.6, '#7F766F') + signe('3,1 %', -12, 24, CLR, 11),
  droites() { const S0 = [-24, 18], J = [26, 18], T = [1, 18 - 50 * Math.sqrt(3) / 2]; let s = ligne(trace([S0, J, T]), SAR, 1.8) + ligne(`M1 18V${n2(T[1])}`, CLR, 1, ' stroke-dasharray="2 3"') + cercle(...S0, 8, '#FFC861') + cercle(...J, 5, '#E8A668'); polygone(9, 6).forEach(([x, y], i) => { s += cercle(T[0] + x * (i % 3 + 1) / 2.4, T[1] + y * .6, 1.5, CLR); }); return s; },
  pythagore: () => ligne('M-24 26V-28M-24 26H30', CLR, 5) + ligne('M-24 26V-28M-24 26H30', '#5B6189', 2) + ligne('M-24 17H-15V26', AMB, 1.8) + ligne('M-24 -28L30 26', SAR, 1.6, ' stroke-dasharray="4 3"') + cercle(-24, 26, 5, AMB) + ligne('M4 -28c8 2 10 8 10 14M10 -33c12 3 16 11 16 21M17 -38c14 4 20 14 21 27', '#9DB4F2', 2) + signe('4', -33, 3, CLR, 11) + signe('4', 3, 39, CLR, 11),
  thales: () => face([[-22, -24], [-22, 24], [36, 0]], AMB, ' opacity=".2"') + ligne('M-22 -24L36 0L-22 24', AMB, 1.4) + cercle(-24, 0, 24, '#FFC861') + cercle(17, 0, 7.6, '#8C90AD') + cercle(36, 0, 4, '#4C8FE0') + ligne('M17 -7.6V7.6M-22 -24V24', CLR, 1.2, ' stroke-dasharray="2 2"'),
  agrandissements() { let t = ''; for (let i = 0; i < 11; i++) t += cercle(-30 + (i + .5) * 60 / 11, 31, 60 / 22, '#4C8FE0'); return decoupe('<circle cy="-5" r="30"/>', cercle(0, -5, 30, '#E8B98A') + [[-27, 7, '#C98452'], [-14, 6, '#F3DCC0'], [-5, 8, '#B96F42'], [9, 5, '#F3DCC0'], [16, 7, '#C98452']].map(([y, h, c]) => `<path d="M-40 ${y}H40V${y + h}H-40Z" fill="${c}"/>`).join('') + '<ellipse cx="12" cy="11" rx="7" ry="4" fill="#A8432A"/>') + t; },
  trigonometrie: () => `<ellipse cy="28" rx="26" ry="7" fill="none" stroke="${CLR}" stroke-opacity=".6"/>` + cercle(0, 28, 4, '#FFC861') + ligne('M-26 28L0 -26L26 28', SAR, 1.6) + ligne('M0 24V-26', CLR, 1.1, ' stroke-dasharray="2 3"') + ligne('M-5.2 -15.2A12 12 0 0 0 0 -14', ROS, 2.2) + cercle(-26, 28, 3, '#4C8FE0') + cercle(26, 28, 3, '#4C8FE0') + '<path d="M0 -38l3 8.6 9 .2-7.2 5.4 2.6 8.6L0 -20.4l-7.4 5.2 2.6-8.6L-12 -29.2l9-.2z" fill="#FFB347"/>',
  transformations() { const r = 9.4; let s = ''; for (const [q, t] of CASES) { const [x, y] = place(q, t, r); s += face(polygone(6, r * .93).map(p => [p[0] + x, p[1] + y]), q === 0 && t === -1 ? ROS : q === 1 && t === 0 ? AMB : '#E2BC5A'); } const a = place(0, -1, r), b = place(1, 0, r); return s + ligne(`M${n2(a[0])} ${n2(a[1])}L${n2(b[0])} ${n2(b[1])}`, '#0B1026', 2.4) + cercle(...b, 2.4, '#0B1026'); }
};
/* Cases d'un pavage hexagonal, en coordonnées axiales : d'abord l'anneau de six, puis celui de douze. */
const anneau = R => { const D = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], C = []; let q = 0, t = -R; for (const [dq, dt] of D) for (let i = 0; i < R; i++) { C.push([q, t]); q += dq; t += dt; } return C; };
const CASES = [...anneau(1), ...anneau(2)], place = (q, t, r) => [r * 1.5 * q, r * Math.sqrt(3) * (t + q / 2)];

/* Trois états, dans l'ordre de la fabrication : béryllium brut, poli, doré. */
function dessinSegment(id, etat) {
  if (etat < 1) return face(HEXA, 'none', ' stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 4" opacity=".5"') + signe('?', 0, 9, 'currentColor', 26);
  const [bord, fond] = [0, ['#5B6078', '#2A2F49'], ['#C9D2E4', '#121A40'], ['#F2B63C', '#121A40']][etat], P = HEXA.map(p => p.map(v => v * .87));
  let facettes = ''; [-.3, -.4, -.2, .3, .45, .2].forEach((k, i) => { facettes += face([HEXA[i], HEXA[(i + 1) % 6], P[(i + 1) % 6], P[i]], teinte(bord, k)); });
  return facettes + face(P, fond) + decoupe(`<path d="${trace(P)}"/>`, `<g class="${etat === 1 ? 'segment-brut' : ''}" transform="scale(.86)">${DESSIN_SEGMENT[id]()}</g>`)
    + (etat === 3 ? `<path d="${trace(P)}" fill="none" stroke="#FFE2B5" stroke-width="1.4"/>` : '');
}
const SEGMENTS = {
  relatifs: { nom: 'Mercure', texte: "430 °C le jour, −180 °C la nuit. L'écart se calcule : 430 − (−180) = 610 degrés.", source: 'NASA, Mercury Facts' },
  fractions: { nom: 'Le ballet des lunes', texte: "Pendant que Ganymède fait un tour de Jupiter, Europe en fait 2 et Io 4. Pendant un tour d'Io, Europe fait donc 1/2 tour et Ganymède 1/4.", source: 'ESA, The orbits of the Galilean moons' },
  puissances: { nom: 'Voyager 1', texte: "Le 18 novembre 2026, la sonde était à 2,59 × 10¹⁰ km de la Terre. Son signal met un jour entier à nous parvenir.", source: 'NASA/JPL, novembre 2026' },
  arithmetique: { nom: "Message d'Arecibo", texte: "En 1974, un message de 1 679 signaux part vers les étoiles. 1 679 = 23 × 73, deux nombres premiers : si on ne le laisse pas sur une seule ligne, il n'entre que dans un rectangle de 23 sur 73.", source: 'Icarus, 1975, « The Arecibo message of November, 1974 »' },
  expressions: { nom: 'Neptune', texte: "En 1846, Le Verrier calcule où doit se trouver une planète encore inconnue. À Berlin, Galle pointe sa lunette et la trouve presque aussitôt.", source: 'Observatoire de Paris' },
  programmes: { nom: 'Alunissage', texte: "Pour se poser sur la Lune, l'ordinateur du module Apollo enchaîne ses programmes : P63 pour freiner, P64 pour approcher, P66 pour la descente finale.", source: 'D. Eyles, ibiblio.org/apollo' },
  scratch: { nom: 'Roues de Curiosity', texte: "Sur Mars, les roues du robot impriment en boucle les lettres JPL, en morse. Grâce à ce motif, il vérifie la distance qu'il a vraiment parcourue.", source: 'NASA/JPL, « Rover Leaves Tracks in Morse Code »' },
  pourcentages: { nom: 'Le Soleil', texte: "Il contient 99,8 % de la masse du système solaire. Tout le reste, planètes comprises, se partage 0,2 %.", source: 'NASA, Sun Facts' },
  fonctions: { nom: 'Fuite des galaxies', texte: "En 1929, Edwin Hubble compare la distance et la vitesse des galaxies : deux fois plus loin, deux fois plus vite. C'est une fonction linéaire.", source: 'NASA, Cosmic Times, 1929' },
  graphiques: { nom: 'Transit', texte: "Une planète passe devant son étoile et la courbe de lumière se creuse. La profondeur du creux renseigne sur la taille de la planète.", source: 'NASA, Exoplanets' },
  statistiques: { nom: 'Gaia', texte: "De 2014 à 2025, ce télescope a observé environ deux milliards d'astres. Pour s'y retrouver, il faut des effectifs, des moyennes et des médianes.", source: 'ESA, Gaia factsheet' },
  probabilites: { nom: 'Astéroïde 2024 YR4', texte: "Début 2025, la probabilité qu'il touche la Terre en 2032 monte à 3,1 %, puis tombe presque à 0. L'astéroïde n'a pas changé de route : c'est nous qui en savons plus.", source: 'NASA ; Smithsonian Magazine, février 2025' },
  droites: { nom: 'Troyens de Jupiter', texte: "Le Soleil, Jupiter et ces astéroïdes forment un triangle équilatéral. Dans un tel triangle, hauteurs, médianes et médiatrices sont confondues.", source: 'NASA, mission Lucy' },
  pythagore: { nom: 'LIGO', texte: "Deux tunnels perpendiculaires de 4 km captent, en 2015, la première onde gravitationnelle. D'un bout à l'autre : √(4² + 4²) = √32, environ 5,7 km.", source: 'NIST ; LIGO Caltech' },
  thales: { nom: 'Éclipse totale', texte: "Le Soleil est environ 400 fois plus large que la Lune, et environ 400 fois plus loin. C'est une configuration de Thalès : la Lune le cache tout juste.", source: 'NASA, Space Place' },
  agrandissements: { nom: 'Jupiter', texte: "Son diamètre vaut environ 11 fois celui de la Terre. Son volume vaut donc environ 11³ = 1 331 fois le sien ; la NASA donne 1 321.", source: 'NASA, Jupiter Fact Sheet' },
  trigonometrie: { nom: '61 du Cygne', texte: "En 1838, Bessel mesure un angle de 0,314 seconde, moins d'un dix-millième de degré. Il en déduit la distance d'une étoile : environ 10 années-lumière.", source: 'ESA, « Seeing and measuring farther »' },
  transformations: { nom: 'James Webb', texte: "Dix-huit hexagones de même taille pavent le miroir de ce télescope, comme ta collection. Une translation amène l'un sur l'autre.", source: "NASA, Webb's Mirrors" }
};
/* Le miroir : les six étapes de géométrie forment l'anneau intérieur, les douze autres l'anneau extérieur. */
function miroir(mondes, etat) {
  const r = 50, ids = [...mondes.filter(m => m.etapes.length === 6), ...mondes.filter(m => m.etapes.length !== 6)].flatMap(m => m.etapes); let s = '';
  CASES.forEach(([q, t], i) => { const [x, y] = place(q, t, r), id = ids[i]; if (!id) return; const e = etat(id); s += `<g transform="translate(${n2(x)} ${n2(y)}) scale(${n2(r / 47 * .97)})">${e ? dessinSegment(id, e) : face(HEXA, '#10173A', ' stroke="#5B6189" stroke-width="1.6" stroke-dasharray="4 4"')}</g>`; });
  const bras = ['M0 0L0 -300', 'M0 0L-150 235', 'M0 0L150 235'].map(d => ligne(d, '#5B6189', 5)).join('');
  return `<svg class="ensemble" viewBox="-250 -240 500 480" aria-hidden="true">${bras}${s}${face(polygone(6, 40), '#0B1026', ' stroke="#5B6189" stroke-width="3"')}${cercle(0, 0, 13, '#A3A8CC')}</svg>`;
}
return { objets: SEGMENTS, dessin: dessinSegment, ensemble: miroir };
})();
