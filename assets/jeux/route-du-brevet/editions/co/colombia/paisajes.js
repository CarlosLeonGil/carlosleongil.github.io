/* =====================================================================
   AMBIANCE « COLOMBIA » · paysages des questions, du lever du jour à la nuit
   ---------------------------------------------------------------------
   Les lignes de crête sont celles qu'on voit vraiment depuis un point du pays (panoramas de relieve.js). Un élément qui porte data-c change de
   couleur avec l'heure ; les éléments d'un groupe .vivo gardent la leur, teintée par la lumière. Une question fait avancer la journée d'un pas.
   La scène ne bouge qu'après une bonne réponse : l'élève réfléchit devant une image fixe.
   Un paysage : sol = chemin du soleil ; dibujo ; et, s'il le faut, horas (rang dans HORAS à chaque question), cielo (ce qui s'ajoute aux étoiles),
   paso (ce qui avance d'une question à l'autre) ; un élément data-p="k" n'apparaît qu'à partir de la question k (0 pour la première).
   ===================================================================== */
const mezcla = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/* cielo : du halo du soleil au bord du ciel ; bruma : couleur du lointain ; monte : relief le plus proche ; luz : teinte et force de la lumière. */
const HORAS = [
  { cielo: ['#FFF3D0', '#FFE0AE', '#FBC69B', '#EFA79A', '#CF98A4'], sol: '#FFF9E6', bruma: '#F3C4A8', monte: '#2C5D50', agua: ['#F1C3A4', '#BBA19D', '#6F929A'], arena: '#E8C69C', nube: '#FFEBD6', luz: ['#F2A07E', .16], noche: 0 },
  { cielo: ['#FFFFFF', '#EAF7EE', '#CFEDE8', '#B2E0E1', '#94D0DA'], sol: '#FFFDF0', bruma: '#CBE8E1', monte: '#1D6D4E', agua: ['#90D9D3', '#50B7BB', '#248B9D'], arena: '#F3DDAE', nube: '#FFFFFF', luz: ['#FFFFFF', 0], noche: 0 },
  { cielo: ['#FFFFFF', '#DDF3F1', '#B9E5E8', '#95D5E0', '#72C3D7'], sol: '#FFFFFF', bruma: '#BEE4E2', monte: '#1A774B', agua: ['#7DD4D0', '#3BAAB4', '#1A7F96'], arena: '#F8E6BC', nube: '#FFFFFF', luz: ['#FFFFFF', 0], noche: 0 },
  { cielo: ['#FFFBE6', '#FDF1C9', '#F5E6B8', '#DDE0C0', '#B8D6CA'], sol: '#FFF8DC', bruma: '#E6E2C1', monte: '#3B7749', agua: ['#CFDDB8', '#7DBCA8', '#3C8E8F'], arena: '#F3DBA2', nube: '#FFFBEC', luz: ['#F2CF6B', .14], noche: 0 },
  { cielo: ['#FFEBB0', '#FFC96F', '#FA9A58', '#E36C53', '#AC455E'], sol: '#FFF1C9', bruma: '#EE935F', monte: '#41344D', agua: ['#FBB069', '#C4635D', '#6A3A58'], arena: '#C98C62', nube: '#FFC591', luz: ['#5B2F52', .46], noche: 0 },
  { cielo: ['#41677F', '#2D4F6D', '#1E3A58', '#152C49', '#0D1E36'], sol: '#F7F2DC', bruma: '#2B4A63', monte: '#0B2A2A', agua: ['#33607A', '#1E435D', '#112B42'], arena: '#59626B', nube: '#36546E', luz: ['#0A2036', .66], noche: 1 },
  /* 6 : la nuit qui tombe, pour les lieux qui se jouent sous les étoiles (horas). */
  { cielo: ['#C9808A', '#84608F', '#514A83', '#30386D', '#1B2852'], sol: '#F7F2DC', bruma: '#6A5688', monte: '#1D2440', agua: ['#8A7096', '#4C4C7C', '#26305A'], arena: '#7E6670', nube: '#6D5F8E', luz: ['#1C1F4C', .58], noche: .62 }
];
const AN = 1600, AL = 1000;
const suave = P => { const m = (a, b) => `${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}`; return `L${P[0].map(f1).join(' ')}${P.slice(1, -1).map((p, i) => `Q${p.map(f1).join(' ')} ${m(p, P[i + 2])}`).join('')}L${P[P.length - 1].map(f1).join(' ')}`; };
const pieza = (d, c, extra = '') => `<path d="${d}" data-c="${c}"${extra}/>`;
/* Crêtes d'un panorama, de la plus lointaine à la plus proche ; nieve : part de la hauteur au-dessus de laquelle il y a de la neige. */
function cordillera(clave, base, alto, nieve = 0) {
  const C = RELIEVE.panoramas[clave].map(s => [...s].map((c, i, t) => [i * AN / (t.length - 1), base - VALOR[c] / 87 * alto])), n = C.length;
  return C.map((P, k) => {
    let s = pieza(`M-9 ${AL}${suave([[-9, P[0][1]], ...P, [AN + 9, P[P.length - 1][1]]])}V${AL}Z`, `m${Math.round(k * 3 / Math.max(1, n - 1))}`);
    if (nieve && k >= n - 2) { // les sommets blancs : ce qui dépasse la limite des neiges, au bord inférieur découpé en dents
      const lim = base - nieve * alto; let g = []; const fin = () => { if (g.length > 1) s += pieza(`M${f1(g[0][0])} ${f1(lim)}${suave(g)}L${f1(g[g.length - 1][0])} ${f1(lim)}${g.slice().reverse().map(([x, y], i) => `L${f1(x)} ${f1(Math.min(lim + (i % 2 ? 9 : -7), y + 46 + (i % 3) * 6))}`).join('')}Z`, 'nieve'); g = []; };
      for (const p of P) if (p[1] < lim) g.push(p); else fin(); fin();
    }
    return s;
  }).reverse().join('');
}
const selva = (x0, x1, y, r, sd, c) => pieza(follaje(x0, x1, y, r, sd, AL + 9), c);
const banda = (y, l, h, c, cls = '') => `<g class="${cls}">${pieza(olas(-180, AN + 180, y, l, h, AL + 9), c)}</g>`;
const vivo = s => `<g class="vivo">${s}</g>`;
const ESPUMA = 'M-34 33C-33 26 -26 27 -25 31C-23 22 -14 21 -13 28C-10 19 0 18 2 26C6 18 16 20 16 28C21 22 29 25 27 31C33 28 37 32 35 37L30 44H-30Z';
const COLA = () => papel('M0 34C-4 18 -4 8 -7 1C-18 -2 -33 -5 -43 -17C-30 -20 -13 -18 -3 -9L0 -6L3 -9C13 -18 30 -20 43 -17C33 -5 18 -2 7 1C4 8 4 18 0 34Z', '#2B5163', 1.4) + trazos('M-36 -15Q-20 -11 -8 -2M36 -15Q20 -11 8 -2', '#547E90', .9);
const garza = (x, y, k) => en(x, y, espejo('<path d="M0 0C-6 -9 -17 -13 -30 -9C-21 -8 -13 -4 -6 4Z" fill="#FBF5E6"/>') + '<path d="M-2 -3C-2 -9 2 -9 2 -3L1.4 9H-1.4Z" fill="#FBF5E6"/>', k);
/* Palétuvier : un bouquet de feuilles sur des racines en arceaux. */
const mangle = (x, y, k, sd) => en(x, y, trazos([-34, -24, -13, -4, 6, 16, 27, 36].map((a, i) => `M${f1(a * .14)} -40Q${f1(a * .9)} ${-38 + i % 3 * 3} ${a} ${2 + i % 2 * 3}`).join(''), '#6B4B36', 2.6) + trazos('M0 -38V-62M0 -50L-14 -66M0 -48L16 -64', '#6B4B36', 4) + papel(copa(56, 46, sd), '#1C6B4C') + en(4, 6, papel(copa(38, 28, sd + 3), '#2C8A50'), 1), k);
const copa = (a, b, sd) => { const r = graine(sd), n = 11, P = Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, q = .88 + r() * .24; return [Math.cos(t) * a * q, -86 + Math.sin(t) * b * q]; }); let d = `M${f1((P[0][0] + P[n - 1][0]) / 2)} ${f1((P[0][1] + P[n - 1][1]) / 2)}`; P.forEach((p, i) => { const s = P[(i + 1) % n]; d += `Q${f1(p[0] * 1.24)} ${f1(-86 + (p[1] + 86) * 1.24)} ${f1((p[0] + s[0]) / 2)} ${f1((p[1] + s[1]) / 2)}`; }); return d + 'Z'; };

/* Chemin du soleil : vers l'est il se lève devant nous et passe au-dessus ; vers le sud-ouest il se couche devant nous ; vers le sud il traverse. */
const SOLES = {
  este: [[285, 560], [330, 330], [520, 60], [700, -260, 0], [800, 640, 0], [1360, 300]],
  oeste: [[240, 620, 0], [300, -240, 0], [980, 60], [1290, 290], [1470, 535], [1400, 230]],
  sur: [[170, 560], [310, 250], [800, 60], [1300, 250], [1450, 545], [1330, 210]],
  cartel: [[640, 520], [660, 260], [800, 110], [950, 250], [985, 540], [930, 170]],
  desierto: [[1290, 290], [1470, 535], [1520, 700, 0], [1560, 760, 0], [1560, 800, 0], [1560, 820, 0]]
};
/* La Croix du Sud à sa place dans le ciel du sud, d'après les coordonnées de ses cinq étoiles (ascension droite en heures, déclinaison, éclat). */
const CRUZ = [[12.443, -63.1, 7], [12.795, -59.69, 6.4], [12.52, -57.11, 5.8], [12.252, -58.75, 4.6], [12.356, -60.4, 3.4]].map(([a, d, r]) => [-(a - 12.45) * 15 * Math.cos(60 * Math.PI / 180) * 26, -(d + 60) * 26, r]);
const lucero = (x, y, r) => `M${f1(x)} ${f1(y - r)}L${f1(x + r * .28)} ${f1(y - r * .28)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .28)} ${f1(y + r * .28)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .28)} ${f1(y + r * .28)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .28)} ${f1(y - r * .28)}Z`;

const PAISAJES = {
  /* Golfe de Tribugá : la serranía del Baudó, vue de la mer vers l'est. */
  tablas: { sol: 'este', dibujo: () => cordillera('pacifico', 640, 210) + selva(-30, 420, 640, 34, 5, 'f1') + selva(1180, 1640, 632, 36, 8, 'f1') + banda(652, 74, 9, 'a0') + banda(700, 92, 13, 'a1', 'anima ola')
    + vivo(en(168, 700, `<g class="anima salta">${en(-2, 30, FAUNA.ballena(), .86, 16)}</g>${papel(ESPUMA, '#EAF7F2', 1.2)}`, 3)) + vivo(en(1450, 742, `<g class="anima hunde">${COLA()}</g>${en(0, 8, papel(ESPUMA, '#EAF7F2', 1.2), .62)}`, 2)) + banda(806, 118, 18, 'a2', 'anima ola2') + banda(900, 140, 22, 'a3', 'anima ola') },
  /* Lloró : la cordillera Occidental sous l'averse, des farallones del Citará (à gauche) au Tatamá (à droite). */
  medidas: { sol: 'este', gris: .5, dibujo: () => cordillera('citara', 640, 270) + selva(-30, 1640, 640, 40, 3, 'f2') + selva(-30, 1640, 716, 52, 9, 'f1') + banda(790, 96, 9, 'a1') + banda(850, 120, 12, 'a2', 'anima ola')
    + vivo(en(196, 838, CANOAL(), 2.5)) + `<g data-nubes>${nubarron(180, 96, 2.5)}${nubarron(700, 40, 3)}${nubarron(1300, 110, 2.7)}</g>` + vivo(hojaAncha(1500, 1040, 430, -20, '#1C7A4E', '#5FB07A') + hojaAncha(1590, 1050, 360, 6, '#2C8A50', '#8CC48E') + hojaAncha(30, 1060, 330, 16, '#1C7A4E', '#5FB07A') + en(1452, 858, FAUNA.rana(), 3.1, 64)) + `<g class="anima llueve">${trazos(Array.from({ length: 90 }, (_, i) => `M${(i * 97) % 1660} ${(i * 211) % 960}l-15 52`).join(''), '#EAF7F2', 2.6, ' opacity=".55"')}</g>` },
  /* Bouches de l'Atrato : les palétuviers, et la serranía del Darién au sud-ouest. */
  conteo: { sol: 'oeste', cruz: [118, 330], dibujo: () => cordillera('darien', 600, 130) + selva(-30, 640, 612, 30, 12, 'f2') + selva(980, 1640, 610, 32, 15, 'f2') + banda(626, 80, 6, 'a0') + vivo(garza(250, 330, 1.5) + garza(330, 380, 1.05) + garza(1330, 300, 1.2)) + vivo(mangle(-10, 716, 2.3, 4) + mangle(150, 742, 2.6, 11) + mangle(1610, 724, 2.5, 7) + mangle(1450, 752, 2.7, 21))
    + banda(748, 104, 11, 'a1', 'anima ola') + vivo(`<g class="anima nada" opacity=".92"><g transform="translate(160 868) scale(3 1.7) rotate(74)">${FAUNA.manati('#8FA39F')}</g></g>`) + `<g opacity=".55">${banda(872, 120, 10, 'a2')}</g>` + vivo(en(1430, 862, CANOAL(), 2.9)) + banda(906, 130, 15, 'a2', 'anima ola2') },
  /* Playona : la tortue caná remonte la plage ; au loin, la serranía del Darién. */
  probabilidad: { sol: 'oeste', cruz: [150, 330], dibujo: () => cordillera('darien', 600, 150) + selva(-30, 260, 604, 28, 31, 'f2') + banda(612, 84, 6, 'a1') + banda(652, 104, 10, 'a0', 'anima ola') + pieza('M-9 1010V716C160 684 330 742 520 712C760 676 900 740 1120 706C1300 678 1460 730 1610 700V1010Z', 'espuma') + pieza('M-9 1010V734C160 702 330 760 520 730C760 694 900 758 1120 724C1300 696 1460 748 1610 718V1010Z', 'arena')
    + vivo(trazos('M292 782C240 800 226 850 200 930M268 770C214 790 196 846 160 926', '#B98A54', 5, ' stroke-dasharray="3 13" opacity=".8"') + `<g transform="translate(212 806) scale(3.2 2) rotate(58)">${FAUNA.tortuga('#2F4B58', '#8FB0B6')}</g>` + palma(1470, 838, 300, -.32, 5.4, '#2C8A50', '#8A6A46') + palma(1580, 880, 390, -.22, 6, '#1C6B4C', '#7A5B3C') + [[1360, 836, -40], [1412, 884, -30], [1306, 800, -52], [1452, 934, -34], [1330, 912, -46]].map(([x, y, g], i) => `<g class="anima corre" style="--d:${i * .25}s"><g transform="translate(${x} ${y}) scale(.9 .62) rotate(${g})">${FAUNA.tortuga('#33454C', '#B9CDCB')}</g></g>`).join('')) },
  /* Los Katíos : la chute de Tilupo, cent mètres d'eau dans la forêt. */
  'defi:aleatorio': { sol: 'oeste', dibujo: () => selva(-30, 1640, 330, 62, 2, 'f3') + selva(300, 1640, 430, 70, 6, 'f2') + pieza('M-9 1010V210C40 180 80 214 104 196L112 820H-9ZM232 190C280 210 330 178 380 232C420 330 380 520 420 1010H232Z', 'f0') + '<g>' + pieza('M100 190Q168 172 236 190L240 830H98Z', 'agua') + `<g class="anima cae">${trazos('M116 200V420M116 520V700M140 230V560M140 640V800M166 196V360M166 440V760M192 240V520M192 610V800M216 200V440M216 540V720', '#FFFFFF', 11, ' opacity=".9"')}</g></g>` + selva(-30, 104, 470, 50, 14, 'f1') + selva(238, 1640, 610, 56, 18, 'f1') + banda(800, 110, 11, 'a1') + vivo(en(168, 752, papel(ESPUMA, '#F4FBF8', 0), 3)) + banda(868, 130, 15, 'a2', 'anima ola')
    + pieza('M1610 1010V800C1520 778 1330 790 1262 850C1232 884 1240 950 1206 1010Z', 'f0') + vivo(`<g transform="translate(1392 748) scale(-3 3)">${FAUNA.danta()}</g>` + hojaAncha(1596, 1030, 330, -14, '#5FA24B', '#B5CF78') + hojaAncha(20, 1040, 300, 14, '#3B8F50', '#A9D07A')) },
  /* Cordillère centrale, vue de l'ouest : les palmiers de cire et les nevados. */
  andes: { sol: 'este', dibujo: () => cordillera('andes', 640, 400, .8) + pieza(colinas([[-9, 640], [260, 596], [560, 650], [900, 590], [1240, 646], [1610, 584]], AL + 9), 'f2') + vivo([[70, 640, 170], [330, 622, 150], [1330, 636, 160], [1540, 610, 170]].map(([x, y, h]) => palma(x, y, h, .02, 2.2, '#2F7F5D', '#D5DACC')).join('')) + pieza(colinas([[-9, 724], [220, 764], [560, 716], [980, 776], [1330, 726], [1610, 770]], AL + 9), 'f1') + vivo(palma(118, 760, 420, .03, 5, '#1C6B4C', '#E6E8DA') + palma(1476, 752, 460, -.03, 5.2, '#1C6B4C', '#E6E8DA')) + pieza(colinas([[-9, 880], [360, 836], [800, 896], [1240, 840], [1610, 888]], AL + 9), 'pasto') + vivo(palma(246, 880, 560, -.02, 6, '#14573F', '#F1F2E8') + palma(1370, 872, 520, .02, 5.8, '#14573F', '#F1F2E8')) },
  /* Sierra Nevada de Santa Marta, vue de la mer vers le sud : de la plage aux neiges. */
  sierra: { sol: 'sur', dibujo: () => cordillera('sierra', 650, 380, .72) + `<g data-nubes>${nubarron(250, 560, 1.5)}${nubarron(1330, 540, 1.8)}</g>` + selva(-30, 1640, 640, 30, 13, 'f1') + pieza('M-9 1010V704C200 676 480 730 800 700C1120 672 1380 730 1610 690V1010Z', 'arena') + vivo(palma(108, 742, 250, .34, 4.6, '#2C8A50') + palma(232, 720, 190, -.3, 3.6, '#1C6B4C') + palma(1500, 742, 270, -.36, 4.8, '#2C8A50') + palma(1384, 716, 180, .3, 3.4, '#1C6B4C')) + banda(772, 96, 9, 'espuma', 'anima ola') + banda(784, 96, 9, 'a0', 'anima ola') + banda(840, 118, 14, 'a1', 'anima ola2') + banda(912, 136, 18, 'a2', 'anima ola') + vivo(`<g class="anima planea">${en(1450, 205, FAUNA.condor(), 1.35, -20)}</g>`) },
  /* La même Sierra en affiche, pour l'accueil d'un grand écran : on n'en voit que les abscisses 517 à 1083. */
  cartel: { sol: 'cartel', marco: [517, 566], dibujo: () => cordillera('sierra', 650, 380, .72) + `<g data-nubes>${nubarron(620, 566, 1.3)}${nubarron(1010, 540, 1.5)}</g>` + selva(480, 1120, 640, 30, 13, 'f1') + pieza('M480 1010V706C600 690 700 716 800 702C920 688 1010 716 1120 700V1010Z', 'arena')
    + vivo(palma(560, 770, 330, .3, 5.4, '#2C8A50') + palma(676, 730, 220, -.26, 4, '#1C6B4C') + palma(1062, 752, 300, -.3, 5, '#2C8A50')) + banda(772, 96, 9, 'espuma', 'anima ola') + banda(784, 96, 9, 'a0', 'anima ola') + banda(840, 118, 14, 'a1', 'anima ola2') + banda(912, 136, 18, 'a2', 'anima ola') + vivo(en(880, 870, CANOAL(), 2.2)) + vivo(`<g class="anima planea">${en(842, 214, FAUNA.condor(), 2.1, -24)}</g>`) },
  /* Cerros de Mavecure, sur le río Inírida. */
  espacial: { sol: 'este', dibujo: () => cordillera('mavecure', 640, 300) + banda(700, 110, 8, 'a0') + banda(800, 130, 12, 'a1', 'anima ola') + banda(900, 140, 16, 'a2') }
};
/* Pirogue vue de côté, avec son passager au chapeau. */
function CANOAL() { return trazos('M22 -28L34 10', '#E9CFA0', 1.8) + '<path d="M4 -6C2 -18 8 -24 14 -23C20 -22 20 -12 19 -5Z" fill="#C6452B"/><circle cx="13" cy="-28" r="4.4" fill="#7A4B2E"/><path d="M3 -30Q13 -40 23 -30Q13 -27 3 -30Z" fill="#F4DDA2"/>' + trazos('M10 -18L24 -20', '#7A4B2E', 2.6) + papel('M-46 -8C-30 -2 30 -2 48 -10C44 4 34 8 22 8H-24C-36 8 -44 2 -46 -8Z', '#8A5632', 1.6) + trazos('M-42 -5C-26 0 28 0 44 -7', '#5E3A20', 1.4); }
const nubarron = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${pieza('M-66 14C-86 14 -88 -10 -68 -12C-68 -32 -40 -40 -28 -24C-16 -44 22 -44 28 -20C44 -34 70 -22 64 -4C84 -4 84 14 66 14Z', 'nube')}</g>`;

function paisaje(clave, caja = `0 0 ${AN} ${AL}`, ancla = 'xMidYMax') {
  const P = PAISAJES[clave], a = graine(hache(clave)); let e = '', c = '';
  if (P.cielo) for (let i = 0; i < 150; i++) e += lucero(a() * AN, a() * 600, 1 + a() * 2.2);
  for (let i = 0; i < 70; i++) e += lucero(P.marco ? P.marco[0] + a() * P.marco[1] : a() * AN, a() * 560, 1.6 + a() * 3.4);
  for (let i = 0; i < 16; i++) { const lado = P.marco ? P.marco[0] + a() * P.marco[1] : i % 2 ? 1290 + a() * 290 : 20 + a() * 280; c += `<g transform="translate(${f1(lado)} ${f1(560 + a() * 380)})"><g class="cocuyo" style="--d:${f1(a() * 4)}s;--v:${f1(3 + a() * 3)}s"><circle r="17" fill="#D8F26B" opacity=".22"/><circle r="8" fill="#E6F98A" opacity=".5"/><circle r="3.4" fill="#FCFFDC"/></g></g>`; }
  const cruz = P.cruz ? `<g transform="translate(${P.cruz.join(' ')})"><path d="${CRUZ.map(([x, y, r]) => lucero(x, y, r * 1.5)).join('')}" fill="#fff"/></g>` : '';
  return `<svg class="paisaje" viewBox="${caja}" preserveAspectRatio="${ancla} slice" aria-hidden="true" data-clave="${clave}"><rect x="-400" y="-3000" width="2400" height="4400" data-c="c4"/><g class="astro">${[1180, 820, 540, 300].map((r, i) => `<circle r="${r}" data-c="c${3 - i}"/>`).join('')}<g class="disco"><circle r="74" data-c="sol"/></g></g><g class="estrellas"><path d="${e}" fill="#DCE9F2"/>${cruz}${P.cielo ? P.cielo() : ''}</g>${P.dibujo()}<g class="cocuyos">${c}</g></svg>`;
}
/* Peint le paysage à une heure donnée (rang dans HORAS). */
function pintarHora(svg, h) {
  if (!svg || svg.dataset.hora === String(h)) return;
  const P = PAISAJES[svg.dataset.clave], H = HORAS[P.horas ? P.horas[h] : h], g = P.gris || 0, gris = h === 5 ? '#26384A' : h === 4 ? '#8A7C86' : '#9DB3B3', c = x => (g ? mezcla(x, gris, g) : x), [luz, k] = H.luz, [x, y, ve = 1] = SOLES[P.sol][h], bosque = H.monte;
  const T = { sol: H.sol, nieve: mezcla('#FFFFFF', luz, k * .7), arena: mezcla(H.arena, H.arena, 0), nube: g ? mezcla(c(H.nube), gris, .25) : H.nube, espuma: mezcla('#F4FBF8', luz, k * .8), agua: mezcla('#CFEDEA', luz, k), pasto: mezcla(H.monte, '#C9D65B', .42), a0: c(H.agua[0]), a1: c(H.agua[1]), a2: c(H.agua[2]), a3: mezcla(c(H.agua[2]), '#04231D', .22), f0: mezcla(bosque, '#04231D', .5), f1: mezcla(bosque, '#04231D', .2), f2: mezcla(bosque, H.bruma, .16), f3: mezcla(bosque, H.bruma, .45) };
  H.cielo.forEach((t, i) => { T['c' + i] = c(t); }); for (let i = 0; i < 4; i++) T['m' + i] = c(mezcla(H.monte, H.bruma, [.24, .46, .64, .8][i]));
  $$('[data-c]', svg).forEach(e => { e.style.fill = T[e.dataset.c]; });
  $$('.vivo [fill^="#"], .vivo[fill^="#"]', svg).forEach(e => { e.style.fill = k ? mezcla(e.getAttribute('fill'), luz, k) : ''; });
  $$('.vivo [stroke^="#"]', svg).forEach(e => { e.style.stroke = k ? mezcla(e.getAttribute('stroke'), luz, k) : ''; });
  $('.astro', svg).style.transform = `translate(${x}px, ${y}px)`; $('.disco', svg).style.opacity = ve && !g ? 1 : 0;
  svg.style.setProperty('--noche', g && h === 5 ? .25 : H.noche);
  $$('[data-p]', svg).forEach(e => e.classList.toggle('visto', h >= +e.dataset.p)); if (P.paso) P.paso(svg, h);
  svg.dataset.hora = h;
}
/* Bonne réponse : les animaux, la pluie, l'eau bougent une fois, puis s'arrêtent. */
function celebrar(svg) { if (!svg || reduit()) return; svg.classList.remove('pasa'); void svg.getBoundingClientRect(); svg.classList.add('pasa'); }
/* Heure du paysage pendant une partie : cinq questions vont de l'aube au couchant, la question facultative se joue de nuit. */
const horaPartida = p => (p.examen ? 1 : p.i >= p.base ? 5 : Math.round(p.i * 4 / Math.max(1, p.base - 1)));
/* Heure du paysage de l'accueil : celle de l'appareil. */
const horaReal = (h = new Date().getHours()) => (h < 5 || h >= 19 ? 5 : h < 8 ? 0 : h < 11 ? 1 : h < 14 ? 2 : h < 17 ? 3 : 4);
