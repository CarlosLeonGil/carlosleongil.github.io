/* =====================================================================
   AMBIANCE « COLOMBIA » · cartes : le pays, puis chaque région, sur leur relief réel
   ---------------------------------------------------------------------
   Les fonctions du moteur qui changent selon l'univers sont enveloppées : l'univers « colombia » passe par ici, les autres
   par la fonction d'origine. Le relief est dessiné dans .carte-fond, sous la carte : il ne se redessine pas quand un lieu bouge.
   ===================================================================== */
const esColombia = () => S.univers === 'colombia';

/* ---------- Relief ---------- */
const VALOR = Object.fromEntries(Array.from({ length: 92 }, (_, i) => String.fromCharCode(35 + i)).filter(c => !"'<\\`".includes(c)).map((c, i) => [c, i]));
const puntos = r => {
  const v = k => VALOR[r[k]], P = [[v(0) * 88 + v(1), v(2) * 88 + v(3)]];
  for (let i = 4; i < r.length; i += 2) { const [x, y] = P[P.length - 1]; P.push([x + v(i) - 44, y + v(i + 1) - 44]); }
  return P;
};
/* Contour adouci : la courbe passe au milieu de chaque côté et prend chaque sommet pour point de contrôle. */
const trazo = (capa, abierto) => capa.split(' ').filter(Boolean).map(r => {
  const P = puntos(r), n = P.length, m = (a, b) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
  if (abierto) return `M${P[0].join(' ')}${P.slice(1, -1).map((p, i) => `Q${p.join(' ')} ${m(p, P[i + 2])}`).join('')}L${P[n - 1].join(' ')}`;
  return `M${m(P[n - 1], P[0])}${P.map((p, i) => `Q${p.join(' ')} ${m(p, P[(i + 1) % n])}`).join('')}Z`;
}).join('');
/* Pisos térmicos : couleur de chaque feuille de papier, des terres chaudes aux neiges (seuils de l'IDEAM, en mètres). */
const PISOS = [[0, 'Cálido', '#2C8A50'], [800, 'Templado', '#93B24A'], [1800, 'Frío', '#E6C255'], [2800, 'Muy frío', '#D88F4C'], [3500, 'Extremadamente frío', '#96707F'], [4500, 'Nival', '#FFFFFF']];
const TINTA = {
  mar: '#58BFC0', p100: '#3BA6B1', p200: '#3BA6B1', p1000: '#268B9F', p1500: '#268B9F', p2500: '#1A6E88', p3000: '#1A6E88', tierra: '#DFE5CC', colombia: '#3D9656',
  orinoquia: '#CDBB55', amazonia: '#1C7A4C', caribe: '#7FB35F', pacifico: '#10624A', islas: '#7FB35F', h100: '#1A7350', h300: '#2C8A50', ...Object.fromEntries(PISOS.slice(1).map(([h, , c]) => ['h' + h, c]))
};
/* Cadrages : longitude et latitude du centre, puis unités de la carte par degré. */
const CUADROS = {
  route: { paysage: [-73.3, 4.2, 36], portrait: [-73.3, 4.2, 41] },
  aleatorio: { paysage: [-76.9, 6.95, 150], portrait: [-76.85, 6.9, 205] },
  numerico: { paysage: [-73.6, 5.15, 130], portrait: [-73.9, 4.95, 100] }
};
const formato = D => (D.w > D.h ? 'paysage' : 'portrait');
const cuadro = (v, D) => (CUADROS[v] || CUADROS.route)[formato(D)];
const proyecta = (v, D) => { const [lon, lat, e] = cuadro(v, D); return ([a, b]) => [f1(D.w / 2 + (a - lon) * e), f1(D.h / 2 + (lat - b) * e)]; };
/* Un groupe SVG placé pour que les unités d'un relief (u par degré, coin nord-ouest) tombent juste sur la carte. */
const colocar = (R, v, D) => { const [, , e] = cuadro(v, D), [x, y] = proyecta(v, D)([R.lon, R.lat]); return `transform="translate(${x} ${y}) scale(${Math.round(e / R.u * 1e4) / 1e4})"`; };
/* Une région a ses terres et ses fonds marins, ou seulement ses altitudes (les Andes) : elle est alors posée sur le relief du pays, qui continue autour de son cadre. */
function relieve(v, D) {
  const R = RELIEVE[v] || RELIEVE.pais, P = RELIEVE.pais, B = R.capas.tierra ? R : P, id = `co-${v}-${formato(D)}`, pais = v === 'route';
  const grupo = (Z, f) => {
    const C = Z.capas, e = cuadro(v, D)[2] / Z.u, n = x => f1(x / e), hoja = (k, dx, dy, o) => `<path d="${trazo(C[k])}" transform="translate(${n(dx)} ${n(dy)})" fill="#04231D" fill-opacity="${o}" fill-rule="evenodd"/><path d="${trazo(C[k])}" fill="${TINTA[k]}" fill-rule="evenodd"/>`;
    const niveles = () => Object.keys(C).filter(k => /^h\d/.test(k)).map(k => (k === 'h300' && pais ? `<path d="${trazo(C[k])}" fill="#fff" fill-opacity=".09" fill-rule="evenodd"/>` : hoja(k, 1, 1.5, k === 'h100' ? .12 : .24))).join('');
    return `<g ${colocar(Z, v, D)}>${f({ C, n, hoja, niveles })}</g>`;
  };
  const marco = B !== R && ((Z, d = 0) => { const [o, s, e, n] = [R.marco[0] + d, R.marco[1] + d, R.marco[2] - d, R.marco[3] - d]; return `M${(o - Z.lon) * Z.u} ${(Z.lat - n) * Z.u}H${(e - Z.lon) * Z.u}V${(Z.lat - s) * Z.u}H${(o - Z.lon) * Z.u}Z`; });
  const fondos = ({ C, n, hoja }) => Object.keys(C).filter(k => /^p\d/.test(k)).map(k => `<path d="${trazo(C[k])}" fill="${TINTA[k]}" fill-rule="evenodd" stroke="#A9E6DE" stroke-opacity=".28" stroke-width="${n(.8)}"/>`).join('') + hoja('tierra', 1.4, 2, .2) + hoja('colombia', 2.6, 3.6, .38);
  const suelos = `<g clip-path="url(#${id})"><g transform="${B === P ? '' : `translate(${(P.lon - B.lon) * B.u} ${(B.lat - P.lat) * B.u}) scale(${B.u / P.u})`}">${['orinoquia', 'amazonia', 'caribe', 'pacifico'].map(k => `<path d="${trazo(P.capas[k])}" fill="${TINTA[k]}"/>`).join('')}</g></g>`;
  const rios = ({ C, n }) => ['rios', 'atrato', 'cauca', 'magdalena'].filter(k => C[k]).map(k => `<path d="${trazo(C[k], true)}" fill="none" stroke="#9BE3E0" stroke-width="${n(k === 'atrato' ? 3 : 1.5)}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<svg viewBox="0 0 ${D.w} ${D.h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><clipPath id="${id}"><path d="${trazo(B.capas.colombia)}"/></clipPath>${marco ? `<clipPath id="${id}-f"><path d="M-999 -999H9999V9999H-999Z${marco(B, .04)}" clip-rule="evenodd"/></clipPath><clipPath id="${id}-d"><path d="${marco(R)}"/></clipPath>` : ''}</defs>
    ${grupo(B, z => fondos(z) + suelos + (marco ? `<g clip-path="url(#${id}-f)">${z.niveles()}</g>` : z.niveles() + rios(z)))}${marco ? grupo(R, z => `<g clip-path="url(#${id}-d)">${z.niveles()}</g>`) + grupo(B, rios) : ''}${grupo(B, ({ C, hoja }) => (C.islas ? hoja('islas', 1, 1.5, .3) : ''))}</svg>`;
}
/* Fond de la carte. D'une vue à l'autre, les deux reliefs glissent et grandissent ensemble : même projection, donc même endroit à chaque instant. */
function ponerFondo(D) {
  const caja = $('#ecran-carte .carte-fond'), clave = `${vue}:${formato(D)}`, vieja = caja.lastElementChild;
  if (vieja && vieja.dataset.clave === clave) return;
  const nueva = document.createElement('div'); nueva.className = 'relieve'; Object.assign(nueva.dataset, { clave, vista: vue, w: D.w, h: D.h }); nueva.innerHTML = relieve(vue, D);
  const mover = vieja && vieja.dataset.vista !== vue && vieja.dataset.clave.endsWith(formato(D)) && !reduit() && nueva.animate;
  if (!mover) return caja.replaceChildren(nueva);
  /* escala : pixels par degré dans chaque vue (les deux cartes peuvent ne pas avoir la même hauteur). */
  const [a, b, e] = cuadro(vieja.dataset.vista, D), [c, d, g] = cuadro(vue, D), escala = (w, h, u) => Math.min(caja.clientWidth / w, caja.clientHeight / h) * u, m = escala(D.w, D.h, g), k = m / escala(+vieja.dataset.w, +vieja.dataset.h, e), tx = m * (a - c), ty = m * (d - b), o = { duration: 850, easing: 'cubic-bezier(.55,0,.2,1)' };
  caja.replaceChildren(vieja, nueva);
  vieja.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${tx}px,${ty}px) scale(${k})` }], { ...o, fill: 'forwards' });
  nueva.animate([{ transform: `translate(${-tx / k}px,${-ty / k}px) scale(${1 / k})`, opacity: 0 }, { opacity: 1, offset: .75 }, { transform: 'translate(0,0) scale(1)', opacity: 1 }], o).onfinish = () => { if (vieja.parentNode) vieja.remove(); };
}

/* ---------- Lieux ----------
   en : longitude et latitude du lieu réel (le point de la carte) ; paysage et portrait : centre de son diorama. */
const SITIOS = {
  route: {
    depart: { en: [-75.57, 6.25] },                                                                       // Medellín
    numerico: { en: [-75.49, 4.64], escena: 'cocora', paysage: [226, 486], portrait: [500, 176] },        // valle de Cocora
    aleatorio: { en: [-77.25, 5.75], escena: 'costa', paysage: [150, 268], portrait: [76, 432] },         // golfo de Tribugá
    espacial: { en: [-67.98, 3.46], escena: 'rio', paysage: [846, 330], portrait: [506, 716] },           // cerros de Mavecure
    finale: { en: [-73.69, 10.84], escena: 'sierra', paysage: [262, 92], portrait: [104, 118] }           // pico Cristóbal Colón
  },
  aleatorio: {
    depart: { en: [-75.57, 6.25] },
    tablas: { en: [-77.3, 5.78], escena: 'ballena', paysage: [196, 494], portrait: [96, 640] },           // golfo de Tribugá
    medidas: { en: [-76.54, 5.5], escena: 'lluvia', paysage: [806, 506], portrait: [500, 706] },          // Lloró
    conteo: { en: [-76.92, 8.08], escena: 'delta', paysage: [770, 214], portrait: [500, 262] },           // bocas del Atrato
    probabilidad: { en: [-77.18, 8.43], escena: 'tortugas', paysage: [236, 104], portrait: [100, 112] },   // playa de Playona
    defi: { en: [-77.2, 7.82], escena: 'salto', paysage: [96, 300], portrait: [94, 366] }                 // Parque Los Katíos
  },
  /* Les Andes : de Medellín à la Sierra Nevada del Cocuy, par la route ; corto : nom du lieu sur une carte en hauteur, où la place manque. */
  numerico: {
    depart: { en: [-75.5658, 6.2476] },
    reales: { en: [-75.18, 6.22], escena: 'penol', corto: 'El Peñol', paysage: [140, 74], portrait: [232, 62] },
    proporcion: { en: [-75.49, 4.64], escena: 'palmas', corto: 'Cocora', paysage: [80, 406], portrait: [92, 768] },
    lineal: { en: [-75.33, 5.05], escena: 'letras', corto: 'Alto de Letras', paysage: [80, 236], portrait: [84, 226] },
    cientifica: { en: [-75.17, 3.23], escena: 'tatacoa', corto: 'La Tatacoa', paysage: [196, 544], portrait: [292, 838] },
    ecuaciones: { en: [-74.3, 4.575], escena: 'tequendama', corto: 'Tequendama', paysage: [470, 544], portrait: [494, 770] },
    sistemas: { en: [-73.78, 4.98], escena: 'guatavita', corto: 'Guatavita', paysage: [598, 394], portrait: [518, 594] },
    exponencial: { en: [-73.75, 5.47], escena: 'fuquene', corto: 'Fúquene', paysage: [712, 258], portrait: [508, 420] },
    cuadratica: { en: [-73, 6.79], escena: 'chicamocha', corto: 'Chicamocha', paysage: [424, 72], portrait: [404, 62] },
    defi: { en: [-72.33, 6.41], escena: 'cocuy', corto: 'El Cocuy', paysage: [880, 148], portrait: [520, 216] }
  }
};
const sitio = id => (SITIOS[vue] || {})[id.startsWith('defi:') ? 'defi' : id];
const lieuxVueMoteur = lieuxVue;
lieuxVue = D => {
  const L = lieuxVueMoteur(D); if (!esColombia()) return L;
  const P = proyecta(vue, D);
  return L.map(p => { const s = sitio(p.id), [x, y] = s[formato(D)], [px, py] = P(s.en); return { ...p, x, y, px, py, escena: s.escena, corto: s.corto }; });
};

/* ---------- Route et voyage ----------
   Le condor vole d'un lieu à l'autre ; la pirogue suit le cours réel de l'Atrato, puis la côte du golfe d'Urabá ; dans les Andes, une chiva
   suit la route, et sa position se lit en même temps sur le graphique de l'altitude. */
const ATRATO = () => { const R = RELIEVE.aleatorio, P = puntos(R.capas.atrato.split(' ').sort((a, b) => b.length - a.length)[0]).map(([x, y]) => [R.lon + x / R.u, R.lat - y / R.u]); return P[0][1] > P[P.length - 1][1] ? P.reverse() : P; };
const camino = (v, id) => { const R = RELIEVE[v]; return puntos(RELIEVE.rutas[v].tramos[id]).map(([x, y]) => [R.lon + x / R.u, R.lat - y / R.u]).slice(1, -1); };
const MODO = { aleatorio: 'rio', numerico: 'camino' };
const TRAMOS = {
  aleatorio: {
    conteo: () => { const P = ATRATO(), k = P.reduce((m, p, i) => (Math.hypot(p[0] + 76.54, p[1] - 5.5) < Math.hypot(P[m][0] + 76.54, P[m][1] - 5.5) ? i : m), 0); return P.slice(k).filter(p => p[1] < 8.07); },
    probabilidad: () => [[-76.9, 8.13], [-76.93, 8.24], [-77.06, 8.36]],
    defi: () => [[-77.05, 8.34], [-76.92, 8.2], [-76.96, 8.02], [-77.08, 7.87]]
  },
  numerico: Object.fromEntries(Object.keys(RELIEVE.rutas.numerico.tramos).map(id => [id, () => camino('numerico', id)]))
};
/* Suite de points de la route : { p: [[x, y, mode]…], i: { lieu: rang } }. */
function itinerario(D, L) {
  const P = proyecta(vue, D), T = TRAMOS[vue] || {}, M = MODO[vue], p = [[...P(SITIOS[vue].depart.en), M === 'camino' ? M : 'vuelo']], i = { depart: 0 };
  for (const l of L) {
    const [ax, ay] = p[p.length - 1], b = [l.px, l.py], id = l.id.startsWith('defi:') ? 'defi' : l.id;
    if (T[id]) for (const q of T[id]()) p.push([...P(q), M]);
    else { const c = [(ax + b[0]) / 2 - (b[1] - ay) * .16, (ay + b[1]) / 2 + (b[0] - ax) * .16]; for (let t = .05; t < .99; t += .05) p.push([f1((1 - t) ** 2 * ax + 2 * t * (1 - t) * c[0] + t * t * b[0]), f1((1 - t) ** 2 * ay + 2 * t * (1 - t) * c[1] + t * t * b[1]), 'vuelo']); }
    p.push([...b, T[id] ? M : 'vuelo']); i[l.id] = p.length - 1;
  }
  return { p, i };
}
function rutaSVG(D, L) {
  const { p } = itinerario(D, L); let h = '', d = `M${p[0][0]} ${p[0][1]}`;
  p.forEach(([x, y, m], k) => { if (!k) return; d += `L${x} ${y}`; if (k === p.length - 1 || p[k + 1][2] !== m) { h += `<path class="ruta sombra ${m}" d="${d}"/><path class="ruta ${m}" d="${d}"/>${m === 'camino' ? `<path class="ruta eje" d="${d}"/>` : ''}`; d = `M${x} ${y}`; } });
  return `<g aria-hidden="true">${h}</g>`;
}
const VIAJEROS = `<g class="v-vuelo"><g class="v-sombra" opacity=".3">${FAUNA.condor().replace(/fill="#[0-9A-F]+"/gi, 'fill="#04231D"').replace(/stroke="#[0-9A-F]+"/gi, 'stroke="none"')}</g><g class="v-cuerpo">${FAUNA.condor()}</g></g><g class="v-rio"><g class="v-cuerpo">${CANOA()}</g></g><g class="v-camino">${en(0, -12, CHIVA())}</g>`;
/* Place le voyageur : l'ombre du condor reste en bas à droite, quelle que soit sa direction ; la chiva, vue de côté, se tourne vers la gauche ou la droite et ne penche qu'un peu. */
function moverViajero(g, [x, y, modo], ang, k) {
  const giro = f1(ang * 180 / Math.PI + 90);
  g.dataset.modo = modo; g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
  if (modo === 'camino') {
    if (Math.abs(Math.cos(ang)) > .3) g.dataset.lado = Math.cos(ang) < 0 ? -1 : 1;
    const lado = +(g.dataset.lado || 1), cuesta = Math.max(-14, Math.min(14, Math.atan2(Math.sin(ang), Math.abs(Math.cos(ang)) + .8) * 180 / Math.PI));
    return $('.v-camino', g).setAttribute('transform', `rotate(${f1(lado * cuesta)}) scale(${f1(lado * k * 42) / 100} ${f1(k * 42) / 100})`);
  }
  $('.v-sombra', g).setAttribute('transform', `translate(${f1(9 * k)} ${f1(15 * k)}) rotate(${giro}) scale(${f1(k * 46) / 100})`);
  $$('.v-cuerpo', g).forEach((c, i) => c.setAttribute('transform', `rotate(${giro}) scale(${f1(k * (i ? 60 : 50)) / 100})`));
}
const voyagerMoteur = voyager;
voyager = (id, fin) => {
  if (!esColombia()) return voyagerMoteur(id, fin);
  const g = $('#navire'), D = DISPOS[quelleDispo()], L = lieuxVue(D), salida = positionCourante(), { p, i } = itinerario(D, L), a = i[salida] ?? 0, b = i[id];
  const llegar = () => { fixerPosition(id); sauver(); };
  if (!g || reduit() || a === b || b === undefined) { llegar(); return fin(); }
  const via = a < b ? p.slice(a, b + 1) : p.slice(b, a + 1).reverse(), largo = [0]; for (let k = 1; k < via.length; k++) largo.push(largo[k - 1] + Math.hypot(via[k][0] - via[k - 1][0], via[k][1] - via[k - 1][1]));
  const total = largo[largo.length - 1], k = +g.dataset.k, t0 = performance.now(), duree = Math.min(via[1][2] === 'camino' ? 2200 : 1500, 650 + total * 1.6), km = kilometros(salida), km2 = kilometros(id); let ang = null, j = 1;
  const pas = t => {
    const u = Math.min(1, (t - t0) / duree), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2, s = e * total;
    while (j < via.length - 1 && largo[j] < s) j++;
    const [x0, y0] = via[j - 1], [x1, y1, m] = via[j], f = largo[j] > largo[j - 1] ? (s - largo[j - 1]) / (largo[j] - largo[j - 1]) : 1, meta = Math.atan2(y1 - y0, x1 - x0);
    ang = ang === null ? meta : ang + Math.atan2(Math.sin(meta - ang), Math.cos(meta - ang)) * .18;
    moverViajero(g, [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, a < b ? m : via[j - 1][2]], ang, k);
    marcarAltura(km + (km2 - km) * e);
    if (u < 1) requestAnimationFrame(pas); else { llegar(); setTimeout(fin, 120); }
  };
  requestAnimationFrame(pas);
};

/* ---------- Dessin ---------- */
const enAnillo = (R, g) => `translate(${f1(Math.cos(g * Math.PI / 180) * R)} ${f1(Math.sin(g * Math.PI / 180) * R)})`;
/* Étiquette : sur téléphone, le texte est plus grand (nom et sous-titre : ambiente.css) et la bande de papier plus haute. */
const BANDA = { paysage: [20, 37, 46], portrait: [25, 48, 59] };
const TALLA = () => (mundoGrande() ? .8 : 1);
const rotulo = (nom, sous, y, [a, b] = BANDA[quelleDispo()]) => `<g class="etiquette" data-y="${y}"><rect class="tira-sombra"/><rect class="tira"/><text class="nom" y="${y + a}">${txtSVG(nom)}</text><text class="sous" y="${y + b}">${txtSVG(sous)}</text></g>`;
function lugar(p) {
  const u = U(), R = 62, t = TALLA(), estrecho = quelleDispo() === 'portrait'; let nom, sous, cls = '', borde = '', velo = false;
  if (p.type === 'finale') { const ab = finaleOuverte(); velo = !ab; cls = `finale${ab ? '' : ' verrou'}${S.finale.faite ? ' fait' : ''}`; nom = estrecho ? u.finale.corto : u.finale.nom; sous = ab ? u.finale.titre : cap(u.finale.requis(enLettres(MONDES.length))); }
  else if (p.type === 'monde' || p.type === 'ferme') {
    const m = monde(p.id), es = etapesJouables(m), faits = es.filter(e => progE(e.id).faite).length; velo = p.type === 'ferme'; cls = `monde${velo ? ' verrou' : ''}${progM(m.id).relique ? ' fait' : ''}`; nom = nomMonde(m); sous = !velo ? m.titre : estrecho ? 'En construcción' : `${m.titre}: en construcción`;
    if (!velo) borde = es.map((_, i) => `<circle class="progres-pt${i < faits ? ' plein' : ''}" r="4.6" transform="${enAnillo(R, -90 + (i - (es.length - 1) / 2) * 13)}"/>`).join('');
  } else if (p.type === 'defi') { const m = monde(vue), pr = progM(m.id), ab = defiOuvert(m) || pr.relique; velo = !ab; cls = `defi${ab ? '' : ' verrou'}${pr.relique ? ' fait' : ''}`; nom = nomDefi(m); sous = estrecho && p.corto ? 'Desafío' : `Desafío: ${m.relique}`; if (pr.essais) borde = estrellas(pr.etoiles, R); }
  else { const e = etape(p.id), pr = progE(e.id); velo = p.type === 'bientot'; cls = velo ? 'bientot' : pr.faite ? 'fait' : ''; nom = nomEtape(e); sous = velo ? `${e.titre}: pronto` : tituloMapa(e); if (pr.essais) borde = estrellas(pr.etoiles, R); }
  if (estrecho && p.corto) nom = p.corto;
  return `<g ${attrsLieu(p, 'diorama ' + cls)}><g${t < 1 ? ` transform="scale(${t})"` : ''}><circle class="zone" r="78"/><circle class="anneau" r="69"/>${diorama(p.escena, R, / fait$/.test(cls) || cls === 'fait' ? PAPEL.sol : PAPEL.crema)}${velo ? `<circle class="velo" r="56"/>${p.type === 'defi' || p.type === 'finale' ? cadenas(40) : ''}` : ''}${borde}</g>${rotulo(nom, sous, 50 * t)}</g>`;
}
const estrellas = (n, R) => [0, 1, 2].map(i => `<path class="etoile${i < n ? ' pleine' : ''}" transform="${enAnillo(R, -90 + (i - 1) * 17)}" d="${brancheEtoile(9, 4)}"/>`).join('');
/* Un fil relie chaque diorama au point réel de la carte ; dans un grand monde, le point porte le rang de l'étape, repris sur le graphique de l'altitude. */
const hilo = (p, k) => {
  const d = Math.hypot(p.px - p.x, p.py - p.y) || 1, r = 62 * TALLA(), l = `M${f1(p.x + (p.px - p.x) / d * r)} ${f1(p.y + (p.py - p.y) / d * r)}L${p.px} ${p.py}`;
  return `<path class="hilo-sombra" d="${l}"/><path class="hilo" d="${l}"/>${mundoGrande() ? `<circle class="alfiler" cx="${p.px}" cy="${p.py}" r="9"/><text class="rango" x="${p.px}" y="${f1(p.py + 4.2)}">${k + 1}</text>` : `<circle class="alfiler" cx="${p.px}" cy="${p.py}" r="4.6"/>`}`;
};
/* Toponymes : [texte, longitude, latitude, genre]. Les villes ont leur point ; leur nom se place à côté (décalage en unités de la carte). */
const TOPONIMOS = {
  route: [['Mar Caribe', -76.1, 12.48, 'agua'], ['Océano Pacífico', -80.7, 1.9, 'agua'], ['Venezuela', -66.2, 7.9], ['Brasil', -67.2, .26], ['Perú', -73.6, -3.9], ['Ecuador', -78.1, -1.3]],
  aleatorio: [['Océano Pacífico', -78.3, 5.02, 'agua'], ['Golfo de Urabá', -77.03, 8.72, 'costa'], ['Panamá', -78.75, 8.16], ['Medellín', -75.57, 6.25, 'ciudad', 0, 36], ['Quibdó', -76.66, 5.69, 'ciudad', 34, 3]],
  numerico: [['Medellín', -75.5658, 6.2476, 'ciudad', -38, 5], ['Honda', -74.7414, 5.2047, 'ciudad', 26, -5], ['Bogotá', -74.0817, 4.6097, 'ciudad', 32, 8], ['Llanos Orientales', -71.55, 4.55]]
};
const TOPONIMOS_PORTRAIT = {
  route: [['Mar Caribe', -72.6, 13.7, 'agua'], ['Perú', -72.9, -3.36], ['Brasil', -66.96, .05], ['Venezuela', -67.9, 7.25]],
  aleatorio: [['Océano Pacífico', -77.72, 4.98, 'agua'], ['Golfo de Urabá', -76.7, 8.94, 'costa'], ['Panamá', -78.08, 7.82], ['Medellín', -75.57, 6.25, 'ciudad', -6, 42], ['Quibdó', -76.66, 5.69, 'ciudad', 40, 4]],
  numerico: [['Medellín', -75.5658, 6.2476, 'ciudad', -44, -10], ['Bogotá', -74.0817, 4.6097, 'ciudad', 40, 20]]
};
const toponimos = D => {
  const P = proyecta(vue, D), T = D.w > D.h ? TOPONIMOS : TOPONIMOS_PORTRAIT;
  return `<g class="toponimos" aria-hidden="true">${T[vue].map(([t, lon, lat, g = '', dx = 0, dy = 0]) => { const [x, y] = P([lon, lat]); return `${g === 'ciudad' ? `<circle cx="${x}" cy="${y}" r="3.4"/>` : ''}<text class="${g}" x="${f1(x + dx)}" y="${f1(y + dy)}">${t}</text>`; }).join('')}</g>`;
};
/* Coupe d'ouest en est vers 4,85° N : la légende des couleurs est le graphique de l'altitude. A et H : largeur et hauteur du graphique ; L : largeur des nombres. */
function perfilSVG(x, y, { A, H, L, corto }) {
  const V = [...RELIEVE.perfil].map(c => VALOR[c] / 87 * 5400), X = i => f1(i / (V.length - 1) * A), Y = v => f1(H - v / 5400 * H), dentro = V.map((v, i) => `L${X(i)} ${Y(v)}`).join(''), arriba = corto ? 34 : 40;
  return `<g class="leyenda${corto ? ' corta' : ''}" transform="translate(${x} ${y})" aria-hidden="true">${[['tira-sombra', 3], ['tira', 0]].map(([c, d]) => `<rect class="${c}" x="-13" y="${d - arriba}" width="${A + L + 26}" height="${H + arriba + 16}" rx="6"/>`).join('')}<text class="l-titre" y="${corto ? -12 : -22}">Pisos térmicos</text>${corto ? '' : '<text class="l-sous" y="-8">corte a los 4,85° N, clasificación de Caldas</text>'}
    <clipPath id="co-perfil"><path d="M0 ${H}${dentro}L${A} ${H}Z"/></clipPath><rect y="${H - 1}" width="${X(45)}" height="8" fill="#3BA6B1"/><rect x="${X(45)}" y="${H - 1}" width="${f1(A - X(45))}" height="8" fill="#10624A"/>
    <g clip-path="url(#co-perfil)">${PISOS.map(([h, , c], i) => `<rect x="0" width="${A}" y="${Y(PISOS[i + 1] ? PISOS[i + 1][0] : 5400)}" height="${f1(Y(h) - Y(PISOS[i + 1] ? PISOS[i + 1][0] : 5400) + .4)}" fill="${c}"/>`).join('')}</g><path class="l-curva" d="M0 ${Y(V[0])}${dentro}"/>
    ${PISOS.slice(1).map(([h]) => `<path class="l-nivel" d="M0 ${Y(h)}H${A + 5}"/><text class="l-num" x="${A + 9}" y="${f1(+Y(h) + 4)}">${nbFr(h)} m</text>`).join('')}</g>`;
}
/* Le même graphique pour la route des Andes : l'altitude en fonction de la distance, comme la « altimetría » d'une étape cycliste. Les points de passage
   sont reliés par des segments ; la chiva avance sur la carte et, au même moment, sur la courbe. */
const kilometros = id => { const R = RELIEVE.rutas[vue], k = R ? Object.keys(R.tramos).indexOf(id.startsWith('defi:') ? 'defi' : id) : -1; return k < 0 ? 0 : R.perfil[R.hitos[k]][0]; };
const alturaEn = km => { const P = RELIEVE.rutas[vue].perfil, k = Math.max(1, P.findIndex(p => p[0] >= km)), [a, u] = P[k - 1], [b, v] = P[k]; return u + (v - u) * (b > a ? Math.min(1, (km - a) / (b - a)) : 1); };
const ALTI = { tope: 5000 };
function altimetriaSVG(x, y, { A, H, L, corto }) {
  const { perfil, hitos } = RELIEVE.rutas[vue], total = perfil[perfil.length - 1][0], X = km => f1(km / total * A), Y = v => f1(H - v / ALTI.tope * H), d = perfil.map(([km, v]) => `L${X(km)} ${Y(v)}`).join(''), arriba = corto ? 34 : 42,
    cima = km => Math.min(...perfil.filter(p => Math.abs(X(p[0]) - X(km)) < 5).map(p => +Y(p[1]))); // un número se pone encima de la curva que tiene alrededor: en el Chicamocha, el fondo del cañón está entre dos bordes
  Object.assign(ALTI, { X, Y });
  return `<g class="leyenda altimetria${corto ? ' corta' : ''}" transform="translate(${x} ${y})" aria-hidden="true">${[['tira-sombra', 3], ['tira', 0]].map(([c, e]) => `<rect class="${c}" x="-13" y="${e - arriba}" width="${A + L + 26}" height="${H + arriba + (corto ? 14 : 24)}" rx="6"/>`).join('')}<text class="l-titre" y="${corto ? -12 : -24}">Altimetría de la ruta</text>${corto ? '' : '<text class="l-sous" y="-9">altitud en función de la distancia recorrida</text>'}<text class="l-altura" x="${A + L}" y="${corto ? -12 : -24}"></text>
    <clipPath id="co-alti"><path d="M0 ${H}${d}L${A} ${H}Z"/></clipPath><g clip-path="url(#co-alti)">${PISOS.map(([h, , c], i) => { const s = PISOS[i + 1] ? PISOS[i + 1][0] : ALTI.tope; return `<rect width="${A}" y="${Y(s)}" height="${f1(Y(h) - Y(s) + .4)}" fill="${c}"/>`; }).join('')}</g><path class="l-curva" d="M0 ${H}${d}"/><path class="l-eje" d="M0 ${H}H${A + 5}"/>
    ${(corto ? [2000, 4000] : [1000, 2000, 3000, 4000]).map(h => `<path class="l-nivel" d="M0 ${Y(h)}H${A + 5}"/><text class="l-num" x="${A + 9}" y="${f1(+Y(h) + 4)}">${nbFr(h)} m</text>`).join('')}${hitos.map((h, i) => `<text class="l-hito" x="${X(perfil[h][0])}" y="${f1(cima(perfil[h][0]) - 6)}">${i + 1}</text>`).join('')}${corto ? '' : `<text class="l-num" x="${A}" y="${H + 15}" text-anchor="end">distancia</text>`}<g class="l-aqui"><path/><circle r="4.4"/></g></g>`;
}
function marcarAltura(km) {
  const g = $('#carte .altimetria'); if (!g) return;
  const v = alturaEn(km), x = ALTI.X(km), y = ALTI.Y(v), H = ALTI.Y(0);
  $('.l-aqui path', g).setAttribute('d', `M${x} ${y}V${H}`); $('.l-aqui circle', g).setAttribute('transform', `translate(${x} ${y})`); $('.l-altura', g).textContent = `${nbFr(Math.round(v / 10) * 10)} m`;
}
function dibujarMapa() {
  if (vue !== 'route' && (!monde(vue) || !CUADROS[vue])) vue = 'route';
  const nomD = quelleDispo(), D = { ...DISPOS[nomD] }, L = lieuxVue(D), svg = $('#carte'), ruta = itinerario(D, L), aqui = ruta.p[ruta.i[positionCourante()] ?? 0];
  svg.setAttribute('viewBox', `0 0 ${D.w} ${D.h}`);
  svg.setAttribute('aria-label', vue === 'route' ? 'Mapa de Colombia: la ruta' : `Mapa: ${nomMonde(monde(vue))}`);
  ponerFondo(D);
  const titulo = nomD === 'paysage' ? `<g class="titulo" transform="translate(${D.w - 34} 56)" aria-hidden="true"><rect class="tira-sombra"/><rect class="tira"/><text class="titre-carte">${txtSVG(vue === 'route' ? U().titreCarte : nomMonde(monde(vue)))}</text><text class="sous-titre-carte" y="24">${txtSVG(vue === 'route' ? U().indice : `${monde(vue).titre}. ${U().indiceMonde}`)}</text></g>` : '';
  svg.innerHTML = `${toponimos(D)}${rutaSVG(D, L)}<g aria-hidden="true">${L.map(hilo).join('')}</g>${vue === 'route' ? (nomD === 'paysage' ? perfilSVG(690, 526, { A: 232, H: 84, L: 46 }) : perfilSVG(26, 766, { A: 172, H: 108, L: 60, corto: true })) : RELIEVE.rutas[vue] ? (nomD === 'paysage' ? altimetriaSVG(676, 524, { A: 250, H: 84, L: 46 }) : altimetriaSVG(30, 978, { A: 466, H: 66, L: 74, corto: true })) : ''}${titulo}${L.map(lugar).join('')}<g id="navire" data-k="${nomD === 'paysage' ? 1 : 1.1}" aria-hidden="true">${VIAJEROS}</g>`;
  moverViajero($('#navire'), aqui, -Math.PI / 4, nomD === 'paysage' ? 1 : 1.1); marcarAltura(kilometros(positionCourante()));
  svg.dataset.dispo = nomD; svg.dataset.vue = vue;
  $$('.lieu', svg).forEach(g => {
    g.addEventListener('click', e => { e.stopPropagation(); ouvrirFiche(g.dataset.id); });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrirFiche(g.dataset.id); } });
  });
  if (ficheId) $(`.lieu[data-id="${ficheId}"]`, svg)?.classList.add('choisi');
  ajusterEtiquettes();
}
const dessinerCarteMoteur = dessinerCarte;
dessinerCarte = () => { if (esColombia()) return dibujarMapa(); $('#ecran-carte .carte-fond').replaceChildren(); dessinerCarteMoteur(); };
/* La bande de papier d'une étiquette prend la largeur de son texte ; le moteur la ramène ensuite dans la carte. */
const ponerTira = (g, x, y, w, h) => { for (const [c, dy] of [['tira', 0], ['tira-sombra', 2.6]]) { const r = $('.' + c, g); for (const [k, v] of Object.entries({ x, y: y + dy, width: w, height: h, rx: 5 })) r.setAttribute(k, f1(v)); } };
const ajusterEtiquettesMoteur = ajusterEtiquettes;
ajusterEtiquettes = () => {
  if (esColombia()) for (const e of $$('#carte .lieu .etiquette')) {
    let w = 0; try { w = Math.max(...$$('text', e).map(t => t.getComputedTextLength())); } catch (x) { continue; } if (!w) continue;
    ponerTira(e, -w / 2 - 12, +e.dataset.y, w + 24, BANDA[quelleDispo()][2]);
  }
  const t = esColombia() && $('#carte .titulo');
  if (t) { let w = 0; try { w = Math.max(...$$('text', t).map(x => x.getComputedTextLength())); } catch (x) { /* carte cachée */ } if (w) ponerTira(t, -w - 18, -44, w + 36, 82); }
  ajusterEtiquettesMoteur();
};
