/* =====================================================================
   AMBIANCE « COLOMBIA » · animaux et lieux en papier découpé
   ---------------------------------------------------------------------
   Dessins originaux, en SVG. Une scène tient dans un disque de rayon 56 centré en (0, 0) ; le découpage « co-disco » est défini une fois
   pour toutes dans la page (ambiente.js). Les groupes .anima ne bougent que si la feuille de style le demande (lieu choisi, mouvement permis).
   ===================================================================== */
const PAPEL = {
  noche: '#0A2A25', selva: '#0F5A43', monte: '#17704B', hoja: '#2C8A50', brote: '#5FA24B', lima: '#A9B84A', sol: '#F7C548', miel: '#EAB54A',
  arcilla: '#B9583C', coral: '#E98A5B', durazno: '#F6BE96', crema: '#FBF5E6', arena: '#EBCF97', espuma: '#EAF7F2',
  agua1: '#BFE9E2', agua2: '#5CC4C0', agua3: '#2F9FAE', agua4: '#1F7D95', agua5: '#155F7A', orquidea: '#A62B77', lila: '#D9A5D6', tinta: '#0B3B31'
};
/* Une feuille de papier : son ombre portée, puis sa forme. */
const papel = (d, c, dy = 1.8, extra = '') => `<path d="${d}" transform="translate(0 ${dy})" fill="#04231D" fill-opacity=".22"/><path d="${d}" fill="${c}"${extra}/>`;
const trazos = (d, c, w = 1, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const en = (x, y, s, k = 1, g = 0, extra = '') => `<g transform="translate(${f1(x)} ${f1(y)})${g ? ` rotate(${f1(g)})` : ''}${k !== 1 ? ` scale(${k})` : ''}"${extra}>${s}</g>`;
const espejo = s => s + `<g transform="scale(-1 1)">${s}</g>`;
/* Bords découpés : dôme de feuillage, vagues, nuage, ligne de collines. */
function follaje(x0, x1, y, r, sd, base = 60) {
  const a = graine(sd); let d = `M${x0} ${base}V${f1(y)}`, x = x0, h = y;
  while (x < x1) { const w = r * (.8 + a() * .9), z = y + (a() - .5) * r * .9; d += `Q${f1(x + w / 2)} ${f1(Math.min(h, z) - w * .62)} ${f1(x + w)} ${f1(z)}`; x += w; h = z; }
  return d + `V${base}Z`;
}
function olas(x0, x1, y, l, h, base = 60) { let d = `M${x0} ${base}V${y}`; for (let x = x0; x < x1; x += l) d += `q${l / 2} ${-h} ${l} 0`; return d + `V${base}Z`; }
function colinas(P, base = 60) { let d = `M${P[0][0]} ${base}L${P[0][0]} ${P[0][1]}`; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], m = f1((a + c) / 2); d += `C${m} ${b} ${m} ${e} ${c} ${e}`; } return d + `V${base}Z`; }
const nube = (x, y, k = 1, c = PAPEL.crema) => en(x, y, papel('M-18 6C-25 6 -26 -3 -19 -4C-19 -11 -9 -14 -5 -8C0 -15 12 -12 11 -4C19 -6 24 5 16 6Z', c, 1.6), k);
/* Palmier : tronc courbé et palmes retombantes. */
function palma(x, y, h, inclina = 0, k = 1, c = PAPEL.hoja, tronco = '#8A6A46') {
  const tx = inclina * h * .34, P = [];
  for (const [g, l] of [[-172, 1], [-150, 1.1], [-122, 1], [-94, .8], [-62, 1], [-32, 1.1], [-8, 1]]) {
    const a = g * Math.PI / 180, L = 16 * k * l, px = Math.cos(a) * L, py = Math.sin(a) * L * .6, cae = 6 * k * Math.abs(Math.cos(a)) + 1.5 * k;
    P.push(`<path d="M0 0Q${f1(px * .55)} ${f1(py - 5 * k)} ${f1(px)} ${f1(py + cae)}Q${f1(px * .5)} ${f1(py + 1.2 * k)} 0 ${f1(1.6 * k)}Z" fill="${c}"/>`);
  }
  return en(x, y, trazos(`M0 0Q${f1(tx * .2)} ${f1(-h * .55)} ${f1(tx)} ${f1(-h)}`, tronco, f1(2.6 * k)) + en(tx, -h, P.join('')));
}
/* Grande feuille de bananier ou d'héliconia, du pied (0, 0) vers le haut. */
const hojaAncha = (x, y, h, g, c, nervio) => en(x, y, papel(`M0 0C${-h * .3} ${-h * .3} ${-h * .26} ${-h * .8} 0 ${-h}C${h * .26} ${-h * .8} ${h * .3} ${-h * .3} 0 0Z`, c, 1.4) + trazos(`M0 -1V${-h * .93}` + [.22, .37, .52, .67].map(t => `M0 ${f1(-h * t)}L${f1(h * .12)} ${f1(-h * (t + .1))}M0 ${f1(-h * t)}L${f1(-h * .12)} ${f1(-h * (t + .1))}`).join(''), nervio, .7), 1, g);

/* ---------- Animaux ---------- */
const FAUNA = {
  /* Baleine à bosse qui saute, le ventre tourné vers la droite ; (0, 0) à la surface de l'eau. */
  ballena: () => en(0, 4, `<path d="M-12 -26C-25 -26 -36 -16 -41 -1C-37 0 -33 -2 -31 -4C-29 -2 -25 -4 -24 -7C-20 -7 -15 -11 -11 -14Z" fill="#DDE8E6"/><path d="M-12 -26C-25 -26 -36 -16 -41 -1C-34 -13 -24 -20 -12 -20Z" fill="#2B5163"/>`
    + papel('M-14 8C-17 -14 -16 -36 -10 -51C-7 -59 -2 -65 4 -65C10 -64 13 -55 14 -47C16 -30 16 -10 15 8Z', '#2B5163', 1.4)
    + '<path d="M5 -64C11 -61 13 -53 14 -46C16 -30 16 -10 15 8H0C3 -10 3 -28 0 -42C-1 -51 1 -59 5 -64Z" fill="#EDF3F0"/>'
    + trazos('M4 -56C6 -36 7 -14 5 6M8 -56C10 -36 11 -14 9.5 6M11.5 -50C13 -34 13.6 -14 12.8 6M1.4 -44C3.4 -28 3.6 -12 2 4', '#9FB9BC', .8)
    + '<path d="M14 -27C25 -31 38 -26 46 -13C41 -10 37 -12 34 -14C32 -11 27 -12 25 -14C21 -12 17 -13 14 -15Z" fill="#2B5163"/><path d="M14 -24C26 -26 38 -22 46 -13C41 -10 37 -12 34 -14C32 -11 27 -12 25 -14C21 -12 17 -13 14 -15Z" fill="#DDE8E6"/>'
    + '<circle cx="-5.4" cy="-37" r="1.25" fill="#0C2029"/>' + [[-3, -60], [-6, -55], [-8.4, -50], [-1.4, -56], [-4.4, -50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.05" fill="#547E90"/>`).join('')),
  /* Tortue luth (caná) vue de dessus, tête en haut. */
  tortuga: (c = '#2F4B58', l = '#8FB0B6') => espejo('<path d="M8 -15C22 -24 37 -17 42 3C36 -1 32 -2 29 -2C26 -5 19 -6 11 -4Z" fill="' + c + '"/><path d="M8 15C15 16 19 22 18 29C12 29 7 25 4 20Z" fill="' + c + '"/>')
    + `<path d="M0 -34C5 -34 7 -29 6 -25C5 -21 3 -19 0 -19C-3 -19 -5 -21 -6 -25C-7 -29 -5 -34 0 -34Z" fill="${c}"/>`
    + papel('M0 -23C11 -22 16 -8 14 4C12 16 5 24 0 33C-5 24 -12 16 -14 4C-16 -8 -11 -22 0 -23Z', c, 1.4)
    + trazos('M0 -21V31M-5 -20C-8 -6 -6 12 -.8 28M5 -20C8 -6 6 12 .8 28M-9.5 -16C-13 -4 -10 12 -2 25M9.5 -16C13 -4 10 12 2 25', l, .9)
    + [[20, -14], [27, -11], [34, -6], [-20, -14], [-27, -11], [-34, -6], [-2.4, -28], [2.4, -28], [3, -6], [-3, 4], [7, 2], [-8, -4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${l}"/>`).join(''),
  /* Lamantin vu de dessus, tête en haut. */
  manati: (c = '#8FA39F') => espejo(`<path d="M9 -10C16 -10 20 -4 21 3C16 3 11 0 8 -3Z" fill="${c}"/>`) + papel('M0 -27C6 -27 8 -23 9 -18C14 -10 13 6 7 15C6 18 7 20 9 23C13 30 8 36 0 36C-8 36 -13 30 -9 23C-7 20 -6 18 -7 15C-13 6 -14 -10 -9 -18C-8 -23 -6 -27 0 -27Z', c, 1.4) + '<circle cx="-4" cy="-21" r=".9" fill="#23302E"/><circle cx="4" cy="-21" r=".9" fill="#23302E"/>' + trazos('M-3 -25.4Q0 -24 3 -25.4M-7 14Q0 17 7 14', '#6E827E', .8),
  /* Rana kokoe (Phyllobates aurotaenia) vue de dessus, tête en haut : noire, deux bandes dorées. */
  rana: (c = '#17242A', p = '#22343B', l = '#E9B23A') => espejo(trazos('M6 -5C13 -8 16 -13 20 -11M20 -11L25 -15M20 -11L26 -11M20 -11L25 -7', p, 2.5) + trazos('M6 9C14 4 21 6 22 11C22 15 15 16 13 19L20 24M13 19L15 26M13 19L22 20', p, 3.1) + [[25, -15], [26, -11], [25, -7], [20, 24], [15, 26], [22, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${p}"/>`).join('') + [[14, 6.6], [19, 7], [12, -8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#63C3B4"/>`).join(''))
    + papel('M0 -20C6 -20 10 -15 10 -10C12 -3 11 6 8 12C5 17 -5 17 -8 12C-11 6 -12 -3 -10 -10C-10 -15 -6 -20 0 -20Z', c, 1.4) + espejo(trazos('M1.6 -18.6C7 -16 8.4 -8 8.2 0C8 6 6.4 10 4.6 12.6', l, 2.3) + '<circle cx="8.6" cy="-12.6" r="2.7" fill="#0B1216"/><circle cx="9.4" cy="-13.6" r=".9" fill="#fff"/>'),
  /* Tapir d'Amérique centrale (danta), de profil, tourné vers la droite ; pieds en y = 20. */
  danta: () => '<path d="M-17 6L-14.6 20H-10L-9 8ZM10 6L12.4 20H17L16 6Z" fill="#241B19"/>' + papel('M-27 2C-29 -11 -16 -18 -1 -17C8 -17 13 -20 20 -20C27 -20 32 -15 36 -10C40 -7 42 -3 41 1C40 3 37.4 1.6 36.6 -.6C33 1.4 28 2.4 23 3C21 6 19.6 8 19 10L20.4 20H15.2L12 9.6C4 11.4 -8 11.4 -15 9.6L-17.2 20H-22.4L-23 8C-26 7 -27 5 -27 2Z', '#40322D', 1.4)
    + '<path d="M23 -3C28 -4 33 -5 36.6 -.6C33 1.4 28 2.4 23 3C21 6 19.6 8 19 10C16 7 17 -1 23 -3Z" fill="#CBB497"/><path d="M15 -19C13 -25 17 -27 20 -24C21 -22 21 -20 20 -18ZM21 -19C21 -24 25 -25 26.6 -22C27 -20 26 -18 25 -17Z" fill="#40322D"/>' + trazos('M15.8 -25Q17.6 -26.6 19.6 -24.8M22.2 -23.6Q24.4 -24.6 26.2 -22.6', '#F3EAD6', 1.1) + '<circle cx="28.6" cy="-10" r="1.2" fill="#120D0B"/>',
  /* Condor des Andes vu de dessus, tête en haut ; envergure 120. */
  condor: () => espejo('<path d="M3 -8C14 -15 26 -17 38 -13C48 -11 55 -8 61 -2C57 -3 54 -3 51 -4C55 0 57 3 58 7C54 4 51 2 48 0C51 4 52 8 52 12C48 7 45 4 42 2C44 6 44 10 43 13C39 7 36 5 33 5C26 8 14 9 4 8Z" fill="#1C2527"/><path d="M8 -4C18 -7 30 -8 38 -5C36 -1 34 2 32 4C24 6 14 7 7 6Z" fill="#E9EEEA"/>' + trazos('M14 -4L13 6M20 -5.4L19.4 6M26 -6L25.6 5.6M32 -6L31.4 4.2', '#A9B6B2', .7))
    + '<path d="M-5 8L-9 24C-3 27 3 27 9 24L5 8Z" fill="#1C2527"/>' + papel('M0 -13C5 -13 7 -6 6 2C5 9 3 13 0 14C-3 13 -5 9 -6 2C-7 -6 -5 -13 0 -13Z', '#263234', 1) + '<path d="M-4.6 -11.5Q0 -8 4.6 -11.5Q3.6 -15.4 0 -15.4Q-3.6 -15.4 -4.6 -11.5Z" fill="#F4F6F2"/><path d="M0 -21C2.4 -21 3 -18 2.6 -14.6H-2.6C-3 -18 -2.4 -21 0 -21Z" fill="#C98374"/><path d="M-1 -20.6L0 -24L1 -20.6Z" fill="#F3E3C0"/>',
  /* Dauphin rose (bufeo), de profil, qui saute vers la droite. */
  delfin: () => papel('M-31 12C-27 -7 -8 -18 10 -15C16 -14 21 -11 23 -8C30 -7 38 -6 44 -3C39 .4 31 1.4 25 1C19 8 4 5 -8 8C-15 10 -20 14 -23 20C-29 18 -35 20 -42 17C-37 14 -33 15 -31 12Z', '#E99BA8', 1.4) + '<path d="M44 -3C39 .4 31 1.4 25 1C19 8 4 5 -8 8C-13 9.4 -17 11.6 -20 14.6C-8 4 10 3 22 -1C30 -2 38 -2 44 -3Z" fill="#F6C6CB"/><path d="M4 2C5 10 0 16 -7 19C-8 12 -6 6 -3 3ZM-6 -14C-10 -19 -16 -20 -20 -18C-17 -15 -16 -11 -15 -9Z" fill="#D9808F"/><circle cx="19" cy="-5.6" r="1.2" fill="#4A2530"/>' + trazos('M43 -2.6C37 -1.6 31 -1.8 26 -2.8', '#C06C7B', .9)
};

/* ---------- Scènes ---------- */
const mar = (y, tonos, sd = 1) => tonos.map((c, i) => papel(olas(-64 - i * 5, 64, y + i * 11, 15 + i * 3, 2.6 + i * .5), c, 1.6, '')).join('');
const cielo = tonos => tonos.map((c, i) => (i ? `<circle cy="34" r="${[0, 74, 58, 43, 29][i]}" fill="${c}"/>` : `<rect x="-60" y="-60" width="120" height="120" fill="${c}"/>`)).join('');
const ESCENAS = {
  /* Golfe de Tribugá : la baleine saute devant la serranía del Baudó. */
  ballena: () => cielo(['#F0A27E', '#F5BC8E', '#F9D5A2', '#FCE8BF']) + '<circle cx="24" cy="-14" r="10" fill="#FFF3D0"/>'
    + papel(colinas([[-60, 2], [-44, -8], [-26, -2], [-8, -9], [10, -3], [30, -12], [46, -5], [60, -9]]), '#5B9B7A') + papel(follaje(-60, 60, 5, 9, 4), '#1C6B4C')
    + papel(olas(-64, 64, 10, 14, 2.4), PAPEL.agua3) + `<g class="anima salta">${en(-2, 30, FAUNA.ballena(), .86, 16)}</g>`
    + papel('M-34 33C-33 26 -26 27 -25 31C-23 22 -14 21 -13 28C-10 19 0 18 2 26C6 18 16 20 16 28C21 22 29 25 27 31C33 28 37 32 35 37L30 44H-30Z', PAPEL.espuma, 1.2)
    + `<g class="anima ola">${papel(olas(-72, 72, 35, 17, 3), PAPEL.agua4)}</g><g class="anima ola2">${papel(olas(-76, 76, 47, 20, 3.4), PAPEL.agua5)}</g>`,
  /* Côte du Pacífico : la forêt descend jusqu'à la mer, une queue de baleine au couchant. */
  costa: () => cielo(['#E9805E', '#F19E6C', '#F7C084', '#FCE0A6']) + '<circle cx="-8" cy="6" r="15" fill="#FFF3D0"/>' + papel(olas(-64, 64, 10, 13, 1.8), '#E59A6E', 0) + papel(olas(-64, 64, 15, 15, 2.2), '#3BA6B1', 0)
    + papel('M60 -34C44 -40 34 -26 30 -14C22 -10 18 2 12 14C24 18 44 16 60 18Z', '#0F4F3C') + papel(follaje(26, 64, -18, 9, 21, 20), '#17704B') + papel(follaje(14, 64, 0, 9, 27, 18), '#2C8A50') + palma(20, 15, 30, -.5, .8, '#2C8A50') + palma(34, 17, 40, -.34, .95, '#1C6B4C')
    + `<g class="anima hunde">${en(-20, 26, '<path d="M0 26C-4 13 -4 6 -7 0C-17 -2 -30 -5 -39 -15C-27 -18 -12 -16 -3 -8L0 -5L3 -8C12 -16 27 -18 39 -15C30 -5 17 -2 7 0C4 6 4 13 0 26Z" fill="#17404F"/>' + trazos('M-32 -13Q-18 -10 -8 -2M32 -13Q18 -10 8 -2', '#4B7687', .9), .8)}</g>` + en(-20, 36, papel('M-20 8C-19 1 -12 2 -11 6C-7 0 3 0 4 6C10 1 18 3 18 9Z', PAPEL.espuma, 0))
    + `<g class="anima ola">${papel(olas(-72, 72, 38, 17, 3), PAPEL.agua4)}</g><g class="anima ola2">${papel(olas(-76, 76, 48, 20, 3.4), PAPEL.agua5)}</g>`,
  /* Lloró : la pluie sur la forêt, une grenouille kokoe sur sa feuille. */
  lluvia: () => cielo(['#7FA3A6', '#8FB2B2', '#A3C3BF', '#BBD5CD']) + papel(colinas([[-60, -4], [-38, -16], [-14, -6], [10, -18], [34, -8], [60, -16]]), '#5E9C86') + papel(follaje(-60, 60, 4, 10, 11), '#2F7F5D') + papel(follaje(-60, 60, 18, 12, 23), '#17644A')
    + nube(-26, -34, 1.35, '#D9E3DF') + nube(22, -40, 1.6, '#EDF2EE') + `<g class="anima llueve">${trazos(Array.from({ length: 26 }, (_, i) => { const x = -58 + (i * 37) % 118, y = -30 + (i * 23) % 62; return `M${x} ${y}l-2.6 9`; }).join(''), '#E8F6F4', 1.3, ' opacity=".85"')}</g>`
    + hojaAncha(-46, 66, 62, 24, '#1C7A4E', '#5FB07A') + hojaAncha(50, 64, 56, -26, '#1C7A4E', '#5FB07A') + en(4, 30, papel('M-44 10C-34 -12 -6 -20 16 -16C32 -13 42 -4 46 6C32 16 10 22 -10 21C-26 20 -38 16 -44 10Z', '#4E9F4B', 2.4) + trazos('M-43 10C-20 6 10 0 45 6M-20 6L-14 -10M0 3L6 -16M20 2L27 -10M-12 6L-14 19M8 4L10 20M26 3L30 13', '#A9D07A', .9)) + `<g class="anima respira">${en(3, 27, FAUNA.rana(), .98, 52)}</g>`,
  /* Bouches de l'Atrato : sept bouches principales ; le delta dessine un arbre, l'eau choisit à chaque bifurcation. */
  delta: () => '<rect x="-60" y="-60" width="120" height="120" fill="#17704B"/>'
    + [[-50, 14], [-30, 38], [-44, 50], [36, 38], [52, 18], [28, 54], [-52, 32], [48, 52], [-12, 8], [16, 12], [-28, 14], [32, 16], [-16, 28], [22, 30], [-46, -6], [50, -4]].map(([x, y], i) => papel(`M${x - 7} ${y + 4}C${x - 11} ${y} ${x - 8} ${y - 6} ${x - 3} ${y - 5}C${x - 1} ${y - 10} ${x + 7} ${y - 9} ${x + 7} ${y - 4}C${x + 12} ${y - 3} ${x + 11} ${y + 4} ${x + 6} ${y + 4}Z`, i % 2 ? '#2C8A50' : '#115C41', 1)).join('')
    + (() => { const T = 'M3 62C1 52 5 44 3 34', B = 'M3 34C0 22 -24 24 -30 10M3 34C4 24 2 18 3 8M3 34C8 22 26 24 33 10', C = 'M-30 10C-34 0 -45 -4 -47 -34M-30 10C-27 0 -30 -8 -29 -34M3 8C0 -2 -13 -6 -13 -34M3 8C4 -4 3 -12 3 -34M3 8C7 -2 18 -6 18 -34M33 10C30 0 33 -10 33 -34M33 10C37 0 47 -4 48 -34'; return trazos(T + B + C, '#0C4A3A', 8.4, ' opacity=".35" transform="translate(0 1.6)"') + trazos(T, PAPEL.agua2, 9) + trazos(B, PAPEL.agua2, 6.4) + trazos(C, PAPEL.agua2, 4.4); })()
    + papel('M-60 -60H60V-24C52 -20 44 -27 33 -22C24 -18 14 -26 3 -21C-8 -17 -18 -26 -29 -21C-38 -17 -50 -25 -60 -20Z', PAPEL.agua2, 0) + papel('M-60 -60H60V-32C46 -27 34 -34 18 -29C2 -25 -14 -34 -30 -29C-44 -25 -52 -32 -60 -28Z', PAPEL.agua3, 0) + papel('M-60 -60H60V-43C42 -38 26 -45 8 -40C-10 -36 -28 -45 -60 -39Z', PAPEL.agua4, 0)
    + `<g class="anima nada">${en(26, -41, FAUNA.manati('#A9BBB6'), .4, 68)}</g><g class="anima remonta">${en(3, 47, CANOA(), .46, 4)}</g>` + trazos('M-46 -46q5 -3 10 0M-14 -51q5 -3 10 0', '#CDEFEA', 1.1, ' opacity=".7"'),
  /* Playona : les tortues caná naissent sur la plage et courent vers la mer. */
  tortugas: () => '<rect x="-60" y="-60" width="120" height="120" fill="#E9C48C"/>' + papel('M-60 -60H60V-14C46 -6 34 -16 18 -10C2 -4 -10 -16 -26 -9C-40 -3 -50 -10 -60 -6Z', '#F8E9C9', 0) + papel('M-60 -60H60V-20C46 -12 34 -22 18 -16C2 -10 -10 -22 -26 -15C-40 -9 -50 -16 -60 -12Z', PAPEL.agua2, 0) + `<g class="anima ola">${papel('M-70 -60H70V-31C48 -24 34 -33 18 -28C2 -23 -10 -34 -26 -27C-40 -21 -52 -28 -70 -24Z', PAPEL.agua3, 0)}</g>` + papel('M-60 -60H60V-45C40 -38 24 -46 4 -41C-14 -37 -34 -46 -60 -39Z', PAPEL.agua4, 0)
    + en(28, 34, papel('M-19 4C-20 -6 -8 -11 2 -9C13 -8 20 -2 19 5C16 12 -14 13 -19 4Z', '#D3A465', 0) + [[-9, 1], [-2, -3], [5, 0], [-3, 4], [10, 4], [3, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.1" fill="#FBF5E6"/>`).join(''))
    + trazos('M20 24C14 14 8 12 5 4M10 30C-2 26 -10 20 -13 10M8 40C-10 42 -24 38 -32 24M30 22C32 12 30 8 31 0', '#C8965A', 1.2, ' stroke-dasharray="1.4 2.6"')
    + [[4, -1, -18], [-15, 5, -22], [-34, 18, -28], [31, -5, 6]].map(([x, y, g], i) => `<g class="anima corre" style="--d:${i * .25}s">${en(x, y, FAUNA.tortuga('#33454C', '#B9CDCB'), .27, g)}</g>`).join('') + `<g class="anima nada">${en(-26, -38, FAUNA.tortuga('#20485A', '#7FB3BC'), .5, 28)}</g>`,
  /* Chute de Tilupo, dans Los Katíos ; une danta boit au bassin. */
  salto: () => '<rect x="-60" y="-60" width="120" height="120" fill="#BFE3D3"/>' + papel(follaje(-60, 60, -36, 12, 7), '#5FA27C') + papel('M-60 -34C-44 -40 -30 -36 -13 -38L-10 34H-60Z', '#0F4F3C') + papel('M60 -36C44 -42 30 -36 14 -38L12 34H60Z', '#0F4F3C')
    + `<rect x="-14" y="-38" width="29" height="76" fill="#CFEDEA"/>` + `<g class="anima cae">${trazos('M-9 -36V-8M-9 2V30M-3 -30V-4M-3 6V34M3 -36V-14M3 -4V24M9 -34V-2M9 8V32', '#FFFFFF', 3)}${trazos('M-6 -36V-20M-6 -10V20M0 -30V0M0 10V30M6 -20V10M12 -30V-6M12 6V30', '#8FD0D2', 1.4)}</g>`
    + papel(follaje(-62, -10, -26, 9, 31, 30), '#17704B') + papel(follaje(12, 62, -24, 9, 37, 30), '#17704B') + papel(follaje(-62, -15, 0, 10, 41, 40), '#2C8A50') + papel(follaje(17, 62, 2, 10, 43, 40), '#2C8A50')
    + papel('M-20 36C-18 27 -8 28 -6 32C-3 24 7 25 8 32C12 27 20 30 20 37L10 42H-14Z', '#F4FBF8', 0) + papel(olas(-64, 64, 37, 16, 2.2), PAPEL.agua3) + papel(olas(-70, 64, 47, 18, 2.4), PAPEL.agua4) + papel('M-60 60V34C-46 30 -30 34 -20 42C-16 48 -22 60 -28 60Z', '#0C4535') + en(-31, 25, FAUNA.danta(), .56) + hojaAncha(52, 64, 44, -20, '#5FA24B', '#B5CF78') + hojaAncha(38, 66, 36, 8, '#3B8F50', '#A9D07A'),
  /* Sierra Nevada de Santa Marta : de la plage aux neiges. */
  sierra: () => cielo(['#7CC3D6', '#97D0DC', '#B7DFE3', '#D8EEE9']) + papel('M-60 14L-42 -8L-30 -2L-14 -30L-6 -24L2 -42L10 -34L16 -39L28 -16L36 -20L60 10V60H-60Z', '#7C8FA6') + '<path d="M-22 -16L-14 -30L-6 -24L2 -42L10 -34L16 -39L25 -22L18 -24L13 -17L7 -25L1 -15L-5 -19L-10 -11L-15 -18Z" fill="#fff"/>' + papel(colinas([[-60, 8], [-36, -4], [-12, 8], [12, -3], [36, 6], [60, -4]]), '#4F8F7A') + nube(-34, 0, 1, '#FFFFFF') + nube(32, 4, 1.15, '#FFFFFF') + papel(follaje(-60, 60, 16, 9, 13), '#1C7A4E')
    + papel('M-60 60V30C-30 24 10 34 60 26V60Z', '#F0D9A6') + papel(olas(-66, 66, 40, 15, 2.4), PAPEL.agua2) + papel(olas(-72, 66, 50, 18, 2.8), PAPEL.agua3) + palma(-40, 36, 34, .5, 1.05) + palma(44, 35, 30, -.6, .95) + `<g class="anima planea">${en(-22, -36, FAUNA.condor(), .34, -8)}</g>`,
  /* Condor au-dessus des neiges et du páramo. */
  condor: () => cielo(['#5FA9C8', '#83C1D5', '#AEDAE2', '#DDF0EC']) + papel('M-60 26L-40 6L-28 14L-10 -8L4 8L16 -2L38 20L60 12V60H-60Z', '#7C8FA6') + '<path d="M-22 7L-10 -8L4 8L16 -2L27 9L20 7L14 13L6 11L-1 18L-9 9L-15 15Z" fill="#fff"/>' + papel(colinas([[-60, 30], [-30, 24], [2, 36], [34, 26], [60, 32]]), '#A98B4E') + papel(colinas([[-60, 46], [-24, 38], [14, 50], [60, 40]]), '#7D8A45')
    + `<g class="anima planea">${en(0, -13, FAUNA.condor(), .8, -14)}</g>`,
  /* Vallée de Cocora : palmes de cire devant un nevado. */
  cocora: () => cielo(['#8FD0DA', '#A9DADF', '#C6E6E2', '#E3F2E4']) + papel('M-60 10L-34 -14L-22 -8L-4 -34L10 -22L22 -30L44 -6L60 -10V60H-60Z', '#8C86A5') + '<path d="M-14 -20L-4 -34L10 -22L22 -30L32 -19L25 -21L19 -15L11 -20L4 -13L-3 -20L-8 -14Z" fill="#fff"/>' + nube(30, -44, .8) + papel(colinas([[-60, 0], [-34, 10], [-6, -2], [22, 8], [60, -6]]), '#4E9A6B') + palma(-12, 6, 34, 0, .5, '#2F7F5D', '#C9CFC0') + palma(20, 12, 40, 0, .55, '#2F7F5D', '#C9CFC0') + papel(colinas([[-60, 18], [-30, 24], [0, 14], [30, 26], [60, 16]]), '#6FB05A') + palma(-34, 26, 58, .04, .72, '#1C6B4C', '#DDE0D2') + palma(38, 28, 66, -.04, .78, '#1C6B4C', '#DDE0D2') + papel(colinas([[-60, 38], [-20, 30], [16, 42], [60, 34]]), '#A9C25A') + palma(4, 40, 74, .03, .9, '#14573F', '#EEF0E4'),
  /* Río Inírida : les cerros de Mavecure, un bufeo et la flor de Inírida. */
  rio: () => cielo(['#F3B98C', '#F6CDA0', '#F9DFB8', '#FCEFD2']) + papel('M-46 12C-44 -14 -36 -26 -26 -26C-16 -26 -10 -12 -8 12ZM8 12C10 -8 16 -18 24 -18C34 -18 40 -4 42 12Z', '#7A6A6E') + trazos('M-32 -22C-34 -10 -35 0 -35 10M-22 -22C-20 -10 -19 0 -18 10M20 -14C18 -4 18 4 17 10M30 -14C32 -4 33 4 34 10', '#94838A', 1.4) + papel(follaje(-60, 60, 10, 10, 17), '#17644A') + papel(follaje(-60, 60, 19, 8, 19), '#0F4F3C')
    + papel(olas(-64, 64, 24, 15, 1.8), '#5D8F86') + `<g class="anima salta">${en(-4, 22, FAUNA.delfin(), .74, -10)}</g>` + papel(olas(-70, 64, 34, 17, 2), '#467A74') + papel('M-60 60V46C-40 40 -14 48 10 47C30 46 46 40 60 43V60Z', '#EED9AC', 1.4) + [[-40, 60, 27, -8], [-26, 62, 20, 5], [30, 62, 24, -5], [43, 60, 30, 8], [-50, 62, 18, -14]].map(([x, y, h, g]) => en(x, y, INIRIDA(h), 1, g)).join('')
};
/* Flor de Inírida (Guacamaya superba) : bractées rouges en étoile, au bout d'une longue tige. */
function INIRIDA(h) { const p = k => Array.from({ length: k }, (_, i) => { const a = -Math.PI / 2 + (i - (k - 1) / 2) * (Math.PI * 1.25 / (k - 1)); return [Math.cos(a), Math.sin(a)]; }); return trazos(`M0 0V${-h}M0 0Q-5 -7 -8 -9M0 0Q5 -8 8 -10`, '#3B7A46', 1.3) + en(0, -h, p(9).map(([x, y]) => `<path d="M${f1(-y * 1.7)} ${f1(x * 1.7)}L${f1(x * 9)} ${f1(y * 9)}L${f1(y * 1.7)} ${f1(-x * 1.7)}Z" fill="#D8402F"/>`).join('') + p(6).map(([x, y]) => `<path d="M${f1(-y * 1.4)} ${f1(x * 1.4)}L${f1(x * 6)} ${f1(y * 6)}L${f1(y * 1.4)} ${f1(-x * 1.4)}Z" fill="#F0694E"/>`).join('') + '<circle r="2.4" fill="#FBE6B0"/>'); }
/* Pirogue vue de dessus, proue en haut. */
function CANOA() { return trazos('M-6 22C-9 30 -11 36 -16 42M6 22C9 30 11 36 16 42', '#EAF7F2', 1.6, ' opacity=".7"') + papel('M0 -26C7 -14 7 14 0 25C-7 14 -7 -14 0 -26Z', '#9A6238', 1.6) + '<path d="M0 -19C4 -10 4 10 0 18C-4 10 -4 -10 0 -19Z" fill="#5E3A20"/>' + trazos('M-12 8L9 -4', '#E9CFA0', 1.8) + '<circle cy="4" r="6" fill="#F4DDA2"/><circle cy="4" r="2.7" fill="#D9A95A"/>'; }
/* Disque complet : l'ombre du trou, la scène, puis l'anneau de papier. */
const diorama = (n, R = 62, aro = PAPEL.crema) => `<circle r="${R}" cy="2.6" fill="#04231D" fill-opacity=".3"/><circle r="${R}" fill="${aro}"/><g clip-path="url(#co-disco)">${ESCENAS[n]()}<circle r="58" cy="-1.6" cx="-.8" fill="none" stroke="#04231D" stroke-opacity=".28" stroke-width="7"/></g>`;
