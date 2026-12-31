/* ===================== Collection de l'univers Archipel : dix-huit pierres, une couronne =====================
   Une pierre par étape, choisie parce qu'elle montre l'idée mathématique de l'étape. Fonctions pures : aucun accès à la sauvegarde.
   Repère de chaque dessin : carré de -50 à 50. Tout est dessiné pour ce jeu.
   Une affirmation montrée à l'élève a sa source dans le champ `source`. */
const COLLECTION_ARCHIPEL = (() => {
const { teinte, n2, trace, face, polygone, decoupe, taille, signe, arete } = DESSIN;
const DESSIN_PIERRE = {
  relatifs() { // prisme strié, un bout rose, un bout vert, les deux charges
    const g = (x, w, k) => face([[x, -26], [x + w, -26], [x + w, 0], [x, 0]], teinte('#D9437F', k)) + face([[x, 0], [x + w, 0], [x + w, 26], [x, 26]], teinte('#2F9A6B', k));
    let s = face([[-16, -26], [-6, -36], [8, -36], [16, -26]], teinte('#D9437F', .35)) + face([[-16, 26], [-6, 34], [8, 34], [16, 26]], teinte('#2F9A6B', -.3));
    [.22, .02, -.12, .1, -.1, -.28].forEach((k, i) => { s += g(-16 + i * 5.33, 5.4, k); });
    s += '<path d="M-16 -4H16V4H-16Z" fill="#F4E9D8" opacity=".55"/>';
    return `<g transform="rotate(18)">${s}</g>` + signe('+', -14, -22, '#A8265C', 22) + signe('−', 18, 36, '#1D6A49', 22);
  },
  fractions() {
    const P = [[-22, -34], [22, -34], [32, -24], [32, 24], [22, 34], [-22, 34], [-32, 24], [-32, -24]];
    const moitie = (x, w, c) => decoupe(`<rect x="${x}" y="-50" width="${w}" height="100"/>`, taille(P, c, .6));
    return moitie(-50, 58, '#7B48B5') + moitie(8, 50, '#E39A1E') + '<path d="M8 -34V34" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>';
  },
  puissances() { // prisme carré terminé par deux pyramides
    const c = '#C86A1C';
    return face([[-17, -14], [0, -38], [3, -10]], teinte(c, .42)) + face([[17, -14], [0, -38], [3, -10]], teinte(c, .05))
      + face([[-17, -14], [3, -10], [3, 20], [-17, 15]], teinte(c, .22)) + face([[3, -10], [17, -14], [17, 15], [3, 20]], teinte(c, -.18))
      + face([[-17, 15], [3, 20], [0, 39]], teinte(c, -.05)) + face([[17, 15], [3, 20], [0, 39]], teinte(c, -.4)) + `<path d="M-13 -9L-13 10" ${arete}/>`;
  },
  arithmetique() { // octaèdre
    const c = '#C2203F';
    return face([[0, -38], [-32, 3], [-6, 9]], teinte(c, .32)) + face([[0, -38], [-6, 9], [32, -2]], teinte(c, .06)) + face([[0, 38], [-32, 3], [-6, 9]], teinte(c, -.16)) + face([[0, 38], [-6, 9], [32, -2]], teinte(c, -.4))
      + `<path d="M0 -38L-6 9L0 38M-32 3L-6 9L32 -2" ${arete}/>`;
  },
  expressions() { // rhomboèdre transparent posé sur un x : on en voit deux
    const x = (dx, dy, o) => `<path d="M${-7 + dx} ${-8 + dy}L${7 + dx} ${10 + dy}M${7 + dx} ${-8 + dy}L${-7 + dx} ${10 + dy}" stroke="#2B1D12" stroke-width="3.4" stroke-linecap="round" opacity="${o}"/>`;
    return face([[-36, -8], [14, -14], [30, 18], [-20, 24]], '#DDEBEC') + x(-13, 5, .85) + x(5, 3, .5)
      + face([[-36, -8], [14, -14], [30, 18], [-20, 24]], '#BFE0E4', ' opacity=".35"') + face([[-36, -8], [-20, 24], [-20, 36], [-36, 5]], '#8DB9C0') + face([[-20, 24], [30, 18], [30, 30], [-20, 36]], '#A9D0D5')
      + '<path d="M-36 -8L14 -14L30 18L-20 24Z" fill="none" stroke="#fff" stroke-width="1.4"/>';
  },
  programmes: () => taille(polygone(12, 36, Math.PI / 12, 1, .86), '#C4132F'),
  scratch() { // cristal de roche, et le signal que la montre divise par deux
    const c = '#BFD3DC';
    return `<g transform="rotate(-14)">${face([[-18, -10], [-4, -38], [-5, -4]], teinte(c, .6))}${face([[-4, -38], [10, -7], [-5, -4]], teinte(c, .25))}${face([[-4, -38], [18, -12], [10, -7]], teinte(c, -.12))}${face([[-18, -10], [-5, -4], [-5, 34], [-18, 28]], teinte(c, .35))}${face([[-5, -4], [10, -7], [10, 31], [-5, 34]], teinte(c, .05))}${face([[10, -7], [18, -12], [18, 25], [10, 31]], teinte(c, -.25))}</g>`
      + '<path d="M-30 14h6v-12h6v12h6v-12h6v12h12v-12h12v12h14" fill="none" stroke="#2E4F8F" stroke-width="2.4" stroke-linejoin="round"/>';
  },
  pourcentages() { // cabochon : éclats de couleur
    const C = ['#5FC9C2', '#F08A5D', '#86D16B', '#7C8BE8', '#F2C14E', '#E4688F']; let s = '<ellipse rx="37" ry="28" fill="#E9EEF0"/>', t = 7;
    const h = () => (t = (t * 73 + 41) % 997) / 997;
    for (let i = 0; i < 46; i++) { const x = h() * 76 - 38, y = h() * 58 - 29, r = 4 + h() * 7, a = h() * 6; s += face(polygone(3 + i % 3, r, a).map(p => [p[0] + x, p[1] + y]), C[i % 6], ` opacity="${n2(.35 + h() * .45)}"`); }
    return decoupe('<ellipse rx="37" ry="28"/>', s + '<ellipse cx="-12" cy="-13" rx="16" ry="6" fill="#fff" opacity=".6" transform="rotate(-18 -12 -13)"/>');
  },
  fonctions() { // verte d'un côté, rouge de l'autre : la lumière décide
    const P = polygone(16, 35), id = c => taille(P, c, .54);
    return id('#1F8A6D') + decoupe('<path d="M50 -50L-50 50H50Z"/>', id('#A22B4E')) + '<path d="M24.7 -24.7L-24.7 24.7" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>';
  },
  graphiques() { // bandes concentriques, comme des lignes de niveau
    const C = ['#0E5B41', '#2FA876', '#13704F', '#5CC79A', '#0E5B41', '#38B07F', '#17805B', '#7AD6AE', '#0E5B41']; let s = '';
    const bande = (cx, cy, r, k) => trace(Array.from({ length: 26 }, (_, i) => { const a = i * Math.PI / 13; const q = r * (1 + .1 * Math.sin(2 * a + 1) + .06 * Math.cos(3 * a + k)); return [cx + q * Math.cos(a), cy + q * Math.sin(a) * .86]; }));
    C.forEach((c, i) => { s += `<path d="${bande(-7, 3, 58 - i * 6.4, 0)}" fill="${c}"/>`; });
    ['#17805B', '#7AD6AE', '#0E5B41', '#38B07F'].forEach((c, i) => { s += `<path d="${bande(24, -14, 15 - i * 3.6, 1)}" fill="${c}"/>`; });
    return decoupe('<path d="M-36 -8C-32 -30 -8 -36 12 -33C32 -30 40 -14 36 4C33 24 14 35 -8 33C-30 31 -39 12 -36 -8Z"/>', s);
  },
  statistiques: () => taille([[0, -38], [13, -20], [24, -2], [28, 13], [20, 29], [0, 36], [-20, 29], [-28, 13], [-24, -2], [-13, -20]], '#1E4FA8'),
  probabilites() { // deux cubes, l'un sortant de l'autre
    const cube = (x, y, a, c) => face([[x, y], [x - a * .87, y - a * .5], [x, y - a], [x + a * .87, y - a * .5]], teinte(c, .42)) + face([[x, y], [x - a * .87, y - a * .5], [x - a * .87, y + a * .5], [x, y + a]], teinte(c, .02)) + face([[x, y], [x + a * .87, y - a * .5], [x + a * .87, y + a * .5], [x, y + a]], teinte(c, -.34));
    return cube(-7, 2, 32, '#C9A544') + cube(22, 16, 17, '#D3B055') + '<path d="M-29 -9L-29 9M-23 -6L-23 12M-17 -2L-17 16" stroke="#fff" stroke-opacity=".28" stroke-width="1"/>';
  },
  droites() { // croix à 90°
    const c = '#7A4A32', bras = face([[-10, -36], [0, -40], [10, -36], [10, 36], [0, 40], [-10, 36]], c) + face([[-10, -36], [0, -40], [0, 40], [-10, 36]], teinte(c, .2)) + face([[-3, -39], [3, -39], [3, 39], [-3, 39]], teinte(c, .36));
    return `<g transform="rotate(12)">${bras}<g transform="rotate(90)">${bras}</g>${face([[-10, -10], [10, -10], [10, 10], [-10, 10]], teinte(c, .28))}<path d="M10 -18H18V-10" fill="none" stroke="#F3EAD0" stroke-width="2"/></g>`;
  },
  pythagore() { // bloc d'orthose aux deux clivages perpendiculaires, reflet bleuté
    const c = '#C9D3E6';
    return face([[-32, -12], [-14, -30], [34, -30], [16, -12]], teinte(c, .45)) + face([[-32, -12], [16, -12], [16, 32], [-32, 32]], c) + face([[16, -12], [34, -30], [34, 14], [16, 32]], teinte(c, -.28))
      + decoupe('<path d="M-32 -12H16V32H-32Z"/>', '<ellipse cx="-8" cy="8" rx="25" ry="11" fill="#6FA0F0" opacity=".55" transform="rotate(-32 -8 8)"/><ellipse cx="-8" cy="8" rx="15" ry="5" fill="#fff" opacity=".7" transform="rotate(-32 -8 8)"/>') + '<path d="M-32 23H-23V32" fill="none" stroke="#2B1D12" stroke-width="2"/>';
  },
  thales() { // goutte d'ambre et son moucheron
    return '<path d="M2 -39C14 -22 32 -6 30 14C28 31 14 38 -2 37C-20 36 -31 24 -29 8C-27 -9 -10 -18 2 -39Z" fill="#D9860F"/><path d="M0 -26C10 -12 24 -2 23 13C22 26 11 31 -2 30C-15 29 -23 20 -22 9C-20 -5 -8 -11 0 -26Z" fill="#F2AE35"/><path d="M-15 6C-13 -4 -7 -9 -2 -15" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.4" stroke-linecap="round"/>'
      + '<g transform="translate(4 14) rotate(-24)" stroke="#4A2708" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M-4 -3l-6 -6M0 -3l0 -8M4 -3l6 -6M-4 3l-6 6M0 3l0 8M4 3l6 6"/><ellipse rx="8" ry="3.4" fill="#4A2708" stroke="none"/><circle cx="-10" r="2.8" fill="#4A2708" stroke="none"/><path d="M2 -2C10 -9 16 -8 17 -5C14 -1 7 0 2 -2Z" fill="#fff" fill-opacity=".45" stroke-width=".7"/></g>';
  },
  agrandissements() { // poutres de gypse, et un explorateur pour l'échelle
    const poutre = (x, y, a, l, w, c) => `<g transform="translate(${x} ${y}) rotate(${a})">${face([[-w, 0], [0, 3], [0, -l], [-w, -l + 5]], teinte(c, .5))}${face([[0, 3], [w, 0], [w, -l + 5], [0, -l]], teinte(c, -.12))}</g>`;
    return poutre(20, 36, -52, 78, 7, '#C9DDE2') + poutre(-22, 36, 40, 84, 8, '#D3E4E6') + poutre(2, 38, -6, 74, 6, '#BBD3DA') + '<path d="M-38 36H38" stroke="#6E8790" stroke-width="3" stroke-linecap="round"/><g fill="#A8321D"><circle cx="-6" cy="25" r="2"/><path d="M-8.4 28h4.8l.6 7h-6z"/></g>';
  },
  trigonometrie() { // profil exact du brillant de 1919 : table 53 %, couronne 34,5°, culasse 40,75°
    const R = 38, r = .53 * R, h = (R - r) * Math.tan(34.5 * Math.PI / 180), p = R * Math.tan(40.75 * Math.PI / 180), y0 = -11, c = '#CFE6F2';
    const T = [-r, -r / 3, r / 3, r].map(x => [x, y0 - h]), G = [-R, -R / 2, 0, R / 2, R].map(x => [x, y0]), C = [0, y0 + p];
    let s = '';
    [.5, .1, .3, -.12].forEach((k, i) => { s += face([G[i], G[i + 1], C], teinte(c, k - .16)); });
    s += face([G[0], T[0], G[1]], teinte(c, .6)) + face([T[0], T[1], G[1]], teinte(c, .2)) + face([T[1], G[1], G[2]], teinte(c, .75)) + face([T[1], T[2], G[2]], teinte(c, .35)) + face([T[2], G[2], G[3]], teinte(c, .05)) + face([T[2], T[3], G[3]], teinte(c, .5)) + face([T[3], G[3], G[4]], teinte(c, -.1));
    const arc = (a, q) => `<path d="M${n2(-R + q)} ${y0}A${q} ${q} 0 0 ${a < 0 ? 0 : 1} ${n2(-R + q * Math.cos(a))} ${n2(y0 + q * Math.sin(a))}" fill="none" stroke="#A8321D" stroke-width="1.8"/>`;
    return s + `<path d="M${-R} ${y0}H${R}" stroke="#5F8CA3" stroke-width="1"/>` + arc(-34.5 * Math.PI / 180, 13) + arc(40.75 * Math.PI / 180, 10);
  },
  transformations() { // émeraude trapiche : un cœur, six rayons
    const c = '#128A56', P = polygone(6, 38), Q = polygone(6, 11); let s = '';
    [.0, -.14, .06, .24, .16, .1].forEach((k, i) => { s += face([Q[i], P[i], P[(i + 1) % 6], Q[(i + 1) % 6]], teinte(c, k)); });
    P.forEach((p, i) => { s += `<path d="M${n2(Q[i][0])} ${n2(Q[i][1])}L${n2(p[0])} ${n2(p[1])}" stroke="#10261C" stroke-width="3.6"/>`; });
    return s + face(Q, teinte(c, .3), ' stroke="#10261C" stroke-width="2.4"');
  }
};
/* Trois états : prise dans la roche, polie, sertie d'or. */
function dessinPierre(id, etat) {
  const p = DESSIN_PIERRE[id]();
  if (etat < 1) return '<circle r="33" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 4" opacity=".5"/>' + signe('?', 0, 9, 'currentColor', 26);
  if (etat === 1) return `<g class="pierre-brute">${p}</g><path d="M-47 28L-34 14L-24 20L-12 11L2 21L14 12L27 21L38 12L47 27L42 44L-40 45Z" fill="#8A7A66"/><path d="M-47 28L-34 14L-24 20L-30 33ZM2 21L14 12L18 28L6 34ZM38 12L47 27L36 30Z" fill="#A89880"/><path d="M-12 11L2 21L6 34L-10 30Z" fill="#6F614F"/>`;
  if (etat === 2) return p + '<path d="M31 -40l2.2 6.3 6.3 2.2-6.3 2.2-2.2 6.3-2.2-6.3-6.3-2.2 6.3-2.2z" fill="#fff" stroke="#B8892B" stroke-width=".8"/>';
  const griffes = polygone(4, 45, Math.PI / 4).map(([x, y]) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="4.6" fill="#F7DE8E" stroke="#7E5913" stroke-width="1.2"/>`).join('');
  const perles = polygone(28, 45).map(([x, y]) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="1.5" fill="#FBE7A4"/>`).join('');
  return `<circle r="49" fill="#7E5913"/><circle r="47.6" fill="#C99A35"/>${perles}<circle r="41.5" fill="#7E5913"/><circle r="40.4" fill="#2B1D12"/><circle r="40.4" fill="#F3EAD0" opacity=".9"/><g transform="scale(.93)">${p}</g>${griffes}`;
}

const PIERRES = {
  relatifs: { nom: 'Tourmaline', texte: "Chauffe-la : une de ses extrémités se charge positivement, l'autre négativement. Quand elle refroidit, les deux signes s'échangent.", source: 'Histoire de la pyroélectricité, arXiv 2609.23736' },
  fractions: { nom: 'Amétrine', texte: "Un seul cristal de quartz : une part violette, l'améthyste, et une part dorée, la citrine. Pour parler de moitiés, encore faudrait-il que les deux parts soient égales.", source: 'GIA, gia.edu/ametrine' },
  puissances: { nom: 'Zircon', texte: "Un zircon trouvé à Jack Hills, en Australie, a environ 4,4 × 10⁹ ans. C'est le plus vieux morceau de Terre connu.", source: 'Université du Wisconsin, news.wisc.edu' },
  arithmetique: { nom: 'Spinelle', texte: "Le « rubis du Prince Noir », sur une couronne royale britannique, est en fait un spinelle. Méfie-toi des apparences : 91 a l'air premier, mais 91 = 7 × 13.", source: 'GIA, gia.edu/spinel-history-lore' },
  expressions: { nom: "Spath d'Islande", texte: "Pose ce cristal sur une page : chaque lettre apparaît deux fois. Un x dessous, deux x à lire : x + x = 2x.", source: 'Linda Hall Library, Erasmus Bartholin (1669)' },
  programmes: { nom: 'Rubis', texte: "La recette : du corindon, plus une trace de chrome. Garde le programme et change l'ingrédient : avec du fer et du titane, tu obtiens un saphir bleu.", source: 'GIA, gia.edu/ruby et gia.edu/sapphire' },
  scratch: { nom: 'Cristal de roche', texte: "Dans une montre, le quartz vibre 32 768 fois par seconde. Répéter 15 fois « diviser par 2 » : il reste un battement par seconde, car 32 768 = 2¹⁵.", source: 'Wikipédia (en), « Quartz clock »' },
  pourcentages: { nom: 'Opale', texte: "Elle peut contenir jusqu'à 20 % d'eau. Dans une opale de 10 g, cela ferait 2 g d'eau.", source: 'GIA, gia.edu/opal' },
  fonctions: { nom: 'Alexandrite', texte: "Verte au soleil, rouge à la bougie. Sa couleur est fonction de la lumière : à chaque lumière, une seule couleur.", source: 'GIA, gia.edu/alexandrite-description' },
  graphiques: { nom: 'Malachite', texte: "Ses bandes claires et foncées s'emboîtent. Elles ressemblent aux lignes de niveau d'une carte de randonnée.", source: 'minerals.net, « Malachite »' },
  statistiques: { nom: 'Saphir', texte: "On le pèse en carats : 1 carat = 0,2 g. Le mot vient de la graine de caroube, réputée toujours aussi lourde. En 2006, des chercheurs en ont pesé 550 : elles varient autant que les autres graines.", source: 'Turnbull et al., Biology Letters, 2006' },
  probabilites: { nom: 'Pyrite', texte: "À Navajún, en Espagne, la roche cache des cubes aux faces parfaitement planes, que personne n'a taillés. Six faces identiques : la nature aussi fabrique des dés.", source: "Muséum de l'université de Valence" },
  droites: { nom: 'Staurotide', texte: "Deux cristaux se croisent, à 90° ou à 60°. À 90°, les deux bras sont perpendiculaires : en Bretagne, on l'appelle la croisette.", source: 'Le Comptoir géologique, « Staurotide »' },
  pythagore: { nom: 'Pierre de lune', texte: "Elle est faite surtout d'orthose. Ce nom vient du grec orthos, « droit » : le minéral se fend selon deux plans perpendiculaires.", source: 'Wikipédia (en), « Orthoclase »' },
  thales: { nom: 'Ambre', texte: "Frotté, il attire les objets légers. Thalès, qui aurait mesuré les pyramides grâce à leur ombre, s'interrogeait déjà sur l'ambre.", source: 'Diogène Laërce, Vies, I, 24 et 27' },
  agrandissements: { nom: 'Sélénite', texte: "À Naica, au Mexique, des cristaux atteignent 11 m. Pars d'un cristal de 11 cm : sa longueur est multipliée par 100, et son volume par 1 000 000.", source: 'National Geographic, Cave of Crystals' },
  trigonometrie: { nom: 'Diamant', texte: "En 1919, Marcel Tolkowsky calcule les angles d'un diamant bien brillant : 34,5° au-dessus, 40,75° au-dessous. Ce dessin les respecte : mesure-les !", source: 'M. Tolkowsky, Diamond Design, 1919' },
  transformations: { nom: 'Émeraude trapiche', texte: "Quelques mines de Colombie donnent cette émeraude à six rayons. Fais-la tourner d'un sixième de tour, 60° : son dessin se superpose à lui-même.", source: 'GIA, « Emerald Superstar: Trapiche Gemstones »' }
};

/* La couronne : un fleuron par monde, une place par étape, la relique au sommet. Les pierres dessinent un carré, deux triangles, un segment et un hexagone.
   mondes : [{ id, etapes: [id…], relique: bool, glyphe: svg }] ; etat(id) : 0 à 3. */
function couronne(mondes, etat) {
  const L = 960, larg = L / 5, places = { 2: [[0, -38], [0, 38]], 3: polygone(3, 46, -Math.PI / 2), 4: polygone(4, 52, -Math.PI / 2), 6: polygone(6, 56, -Math.PI / 2) }; let s = '';
  mondes.forEach((m, i) => {
    const cx = larg * (i + .5), haut = [0, -34, -58, -34, 0][i], P = places[m.etapes.length] || polygone(m.etapes.length, 58, -Math.PI / 2), k = m.etapes.length > 4 ? .52 : .66;
    s += `<g transform="translate(${n2(cx)} ${250 + haut})"><path d="M-96 ${110 - haut}V40C-96 -20 -58 -58 0 -112C58 -58 96 -20 96 40V${110 - haut}Z" fill="#C99A35" stroke="#7E5913" stroke-width="3"/><path d="M-82 ${100 - haut}V42C-82 -10 -50 -44 0 -92C50 -44 82 -10 82 42V${100 - haut}Z" fill="#E2BC5A" stroke="#F7DE8E" stroke-width="1.5"/>
      <g transform="translate(0 -128)"><circle r="27" fill="${m.relique ? '#F7DE8E' : '#8A6318'}" stroke="#7E5913" stroke-width="3"/><g color="${m.relique ? '#3A2608' : '#C99A35'}" transform="scale(1.05)">${m.glyphe || ''}</g></g>
      ${P.map(([x, y], j) => { const e = etat(m.etapes[j]); return `<g transform="translate(${n2(x)} ${n2(y + 18)}) scale(${k})">${e ? dessinPierre(m.etapes[j], e) : '<circle r="44" fill="#7E5913"/><circle r="38" fill="#5C400E"/>'}</g>`; }).join('')}</g>`;
  });
  let perles = ''; for (let i = 0; i < 32; i++) perles += `<circle cx="${15 + i * 30}" cy="380" r="8" fill="#F3EAD0" stroke="#7E5913" stroke-width="1.5"/>`;
  return `<svg class="ensemble" viewBox="-8 32 976 372" aria-hidden="true">${s}<path d="M0 358H960V400H0Z" fill="#B8892B" stroke="#7E5913" stroke-width="3"/>${perles}</svg>`;
}
return { objets: PIERRES, dessin: dessinPierre, ensemble: couronne };
})();
