/* =====================================================================
   AMBIANCE « COLOMBIA » · Cuaderno de campo : deux pages par lieu
   ---------------------------------------------------------------------
   À gauche, une lámina de la nature, comme celles de l'Expedición Botánica ; à droite, une huella de la culture ou de l'histoire, dans l'esprit de la
   Comisión Corográfica. Une étape réussie, un défi gagné ou un premier simulacro ouvre les deux pages. Rien n'est enregistré en plus : tout se lit dans
   la sauvegarde. Chaque affirmation a sa source ; une donnée sans source ne s'écrit pas ici.
   Sources, dans l'ordre des lieux :
   - ballena : colombia.travel/es/blog/ballenas-jorobadas-en-el-pacifico-colombiano ; marimba : ich.unesco.org, dossier 01099 (2015) ;
   - rana : R. Ángel Mejía, « Ranas venenosas de Colombia », Medicina & Laboratorio, vol. 12, n.º 1-2, 2006, p. 73-76 (dialnet.unirioja.es/descarga/articulo/8741829.pdf) ;
     San Pacho : ich.unesco.org/es/RL/…00640 ; drapeaux remis aux barrios : colombia.com/turismo/ferias-y-fiestas/fiestas-de-san-pacho ;
   - manatí : Ministerio de Ambiente, « Programa nacional de manejo y conservación de manatíes en Colombia » ; taille : même ministère, Día del Manatí ;
     río Atrato : Corte Constitucional, Sentencia T-622 de 2016 (résumé de l'ANLA : anla.gov.co/wanla/eureka/jurisprudencia/sentencias) ;
   - caná : Parques Nacionales Naturales, guide des tortues marines ; « una de mil » : Ministerio de Ambiente, Día mundial de las tortugas marinas ;
     mola : Banco de la República, publicaciones.banrepcultural.org (molas de protección, Caimán Nuevo et Arquía) ;
   - danta : Ministerio de Ambiente, « Programa nacional para la conservación del género Tapirus en Colombia », 2005 ; chute de Tilupo : whc.unesco.org/es/list/711 ;
     La Antigua : A. Sarcina, Indiana, vol. 35, n.º 2, 2018, p. 243-269 (redalyc.org/journal/2470/247057647011) ;
   - cóndor : Parques Nacionales Naturales, infographie sur le cóndor de los Andes ; mochila : A. Aroca Araújo, « Análisis a una figura tradicional de las
     mochilas arhuacas », Bolema, vol. 21, n.º 30, 2008 ;
   - barranquero : birdsofcolombia.com/pages/highland-motmot, en.wikipedia.org/wiki/Andean_motmot ; zócalos : portafolio.co (641538), elcolombiano.com
     (« Nacho, el zocalista de Guatapé ») ;
   - loro orejiamarillo : elespectador.com/ambiente (« La milagrosa fortuna del loro orejiamarillo »), Ministerio de Ambiente ; poporo : Museo del Oro, pièce O00015 ;
   - chivito : elpais.com.co, en.wikipedia.org/wiki/Buffy_helmetcrest ; escarabajo : elcolombiano.com (« Por qué los ciclistas de Colombia son conocidos como
     los escarabajos »). Le nom du narrateur varie selon les récits : il n'est pas donné ;
   - Purussaurus : elcolombiano.com (« Nuevos monstruos en la Tatacoa »), muyinteresante.okdiario.com (« cocodrilo gigante Purussaurus »),
     en.wikipedia.org/wiki/La_Venta_(Colombia) pour le climat ; Garavito : Banco de la
     República, billet de 20 000 pesos, mathshistory.st-andrews.ac.uk ; tour octogonale : bogota.gov.co (« Observatorio Astronómico, una obra para el pensamiento y la ciencia ») ;
   - inca negro : en.wikipedia.org/wiki/Black_inca, keybiodiversityareas.org (19131) ; Bochica et la mesure de Humboldt : semana.com (692535) ;
   - esmeralda : A. García-Toloza et al., Boletín Geológico y Minero, vol. 135, n.º 4, 2024 ; offrandes : sogeocol.edu.co/documentos/la_lag_guat.pdf ; balsa : Museo del Oro, pièce O11373 ;
   - tingua : datazone.birdlife.org, en.wikipedia.org/wiki/Bogotá_rail ; laguna : keybiodiversityareas.org (14404) ; tiple : elcolombiano.com, Ley 997 de 2005 ;
   - hormiga culona : radionacional.co/regiones/hormiga-culona-santander ; tejo : radionacional.co (« Así se juega tejo »), Ley 613 de 2000 ;
   - oso andino : Ministerio de Ambiente (« El jardinero de los bosques »), WCS Colombia pour le parc ; Zizuma : lasillavacia.com (« La pelea de los U'wa »), semana.com (521617) ;
   - introduction : elcolombiano.com pour l'Expedición Botánica (1783), loc.gov/item/2021670082 pour la Comisión Corográfica (1850).
   ===================================================================== */
const PAGINAS = [
  { id: 'tablas', donde: 'Chocó', lamina: { escena: 'ballena', nombre: 'Ballena jorobada', sub: 'Megaptera novaeangliae', texto: 'Huye del invierno polar y nada unos 8500 km para tener su cría en aguas cálidas. Entre julio y octubre se deja ver frente a Nuquí, en el golfo de Tribugá.', fuente: 'Colombia Travel' },
    huella: { escena: 'marimba', nombre: 'Marimba de chonta', sub: 'Litoral Pacífico', texto: 'Tablas de palma de chonta que cantan encima de tubos de guadua, del más largo al más corto. Acompaña los cantos y bailes de las comunidades afrocolombianas. Es patrimonio de la humanidad.', fuente: 'Unesco' } },
  { id: 'medidas', donde: 'Chocó', lamina: { escena: 'lluvia', nombre: 'Rana kokoi', sub: 'Phyllobates aurotaenia', texto: 'Negra, con dos franjas amarillas, anaranjadas o verdes. Vive en los bosques bajos donde nacen el Atrato y el San Juan. Su piel tiene batracotoxina: se mira y no se toca.', fuente: 'R. Ángel Mejía, «Ranas venenosas de Colombia», Medicina & Laboratorio, 2006' },
    huella: { escena: 'sanpacho', nombre: 'San Pacho', sub: 'Quibdó, Chocó', texto: 'Del 3 de septiembre al 5 de octubre, los doce barrios franciscanos de Quibdó celebran a San Francisco de Asís. Cada barrio recibe su bandera; el último día, todas se arrían. Es patrimonio de la humanidad desde 2012.', fuente: 'Unesco; Colombia.com' } },
  { id: 'conteo', donde: 'Golfo de Urabá', lamina: { escena: 'delta', nombre: 'Manatí antillano', sub: 'Trichechus manatus', texto: 'En Colombia hay dos especies de manatíes. Esta vive en ríos y ciénagas del norte, como los del Atrato. Un adulto mide entre 2,8 y 3,5 m.', fuente: 'Ministerio de Ambiente' },
    huella: { escena: 'atrato', nombre: 'El Atrato, río con derechos', sub: 'Sentencia T-622 de 2016', texto: 'La Corte Constitucional lo reconoció como sujeto de derechos: hay que protegerlo, conservarlo, mantenerlo y restaurarlo. Un delegado del Gobierno y uno de las comunidades son sus guardianes. Aquí firma con su propio cauce.', fuente: 'Corte Constitucional; ANLA' } },
  { id: 'probabilidad', donde: 'Chocó', lamina: { escena: 'tortugas', nombre: 'Tortuga caná', sub: 'Dermochelys coriacea', texto: 'En lugar de un caparazón duro tiene una piel gruesa. Come aguamalas y entierra unos cien huevos en cada nido. De mil crías, apenas una llega a la edad adulta.', fuente: 'Parques Nacionales Naturales; Ministerio de Ambiente' },
    huella: { escena: 'mola', nombre: 'Mola', sub: 'Pueblo gunadule', texto: 'Las mujeres gunadule superponen telas de colores, las recortan y las cosen, capa por capa. Algunas molas, de dibujo geométrico, protegen a quien las lleva. El laberinto de esta página es inventado.', fuente: 'Banco de la República' } },
  { id: 'defi:aleatorio', donde: 'Chocó y Antioquia', lamina: { escena: 'salto', nombre: 'Danta centroamericana', sub: 'Tapirus bairdii', texto: 'En Colombia vive solo en el noroccidente: el alto Sinú y el Chocó. Aquí bebe al pie del salto de Tilupo, de 100 m de altura, en el Parque Los Katíos.', fuente: 'Ministerio de Ambiente; Unesco' },
    huella: { escena: 'antigua', nombre: 'Santa María de la Antigua', sub: 'Darién, 1510', texto: 'Fue la primera ciudad española en tierra firme de América, y duró apenas unos catorce años. La selva la cubrió. Sus restos están en Unguía, cerca del golfo de Urabá, y los arqueólogos los estudian.', fuente: 'A. Sarcina, revista Indiana, 2018' } },
  { id: 'reales', donde: 'Antioquia', lamina: { escena: 'penol', nombre: 'Barranquero', sub: 'Momotus aequatorialis', texto: 'Mide unos 47 cm, y dos plumas de su cola terminan en forma de raqueta. Vive entre los 1350 y los 3000 m de altitud. Cava su nido en la tierra, como un túnel.', fuente: 'Birds of Colombia; Wikipedia' },
    huella: { escena: 'zocalos', nombre: 'Zócalos de Guatapé', sub: 'Guatapé, Antioquia', texto: 'La parte baja de las fachadas lleva figuras en relieve, de muchos colores: flores, la Piedra, formas geométricas. Es una tradición de familias que empezó a comienzos del siglo XX.', fuente: 'Portafolio; El Colombiano' } },
  { id: 'proporcion', donde: 'Quindío', lamina: { escena: 'palmas', nombre: 'Loro orejiamarillo', sub: 'Ognorhynchus icterotis', texto: 'Hace su nido solo en troncos secos de palma de cera que siguen en pie. En Roncesvalles, Tolima, se contaron 81 poco antes de 1998. En 2019 ya eran 998.', fuente: 'El Espectador; Ministerio de Ambiente' },
    huella: { escena: 'poporo', nombre: 'Poporo quimbaya', sub: 'Pueblo quimbaya', texto: 'Recipiente de oro y cobre, de 23,5 cm de alto, hecho para guardar cal en los rituales. Con él empezó, en 1939, la colección del Museo del Oro.', fuente: 'Museo del Oro, Banco de la República' } },
  { id: 'lineal', donde: 'Caldas y Tolima', lamina: { escena: 'letras', nombre: 'Chivito de los Nevados', sub: 'Oxypogon stuebelii', texto: 'Este colibrí de unos 12 cm vive solo en los páramos del Nevado del Ruiz y sus alrededores. En vez de quedarse en el aire, se agarra a la flor del frailejón para beber su néctar.', fuente: 'El País de Cali; Wikipedia' },
    huella: { escena: 'escarabajo', nombre: 'Los escarabajos', sub: 'Vuelta a Colombia, 1952', texto: 'Ramón Hoyos, de 19 años, subía el Alto de Letras cuando un narrador gritó: «¡No es un humano, es un escarabajo en bicicleta!». Desde entonces, así se llama a los ciclistas colombianos.', fuente: 'El Colombiano' } },
  { id: 'cientifica', donde: 'Huila', lamina: { escena: 'tatacoa', nombre: 'El gran Purussaurus', sub: 'Purussaurus neivensis', texto: 'Caimán gigante, de casi 7 m. Vivió aquí hace unos 12 millones de años, cuando el clima era más húmedo y había bosques. Sus fósiles aparecen en las rocas de La Venta.', fuente: 'El Colombiano; Muy Interesante; Wikipedia' },
    huella: { escena: 'garavito', nombre: 'Julio Garavito', sub: '1865-1920', texto: 'Matemático y astrónomo, dirigió el Observatorio de Bogotá, una torre octogonal terminada en 1803. Ideó un método para hallar la latitud y calculó tablas de la Luna. Un cráter de la cara oculta lleva su nombre.', fuente: 'Banco de la República; Alcaldía de Bogotá' } },
  { id: 'ecuaciones', donde: 'Cundinamarca', lamina: { escena: 'tequendama', nombre: 'Inca negro', sub: 'Coeligena prunellei', texto: 'Colibrí casi negro, con una mancha blanca a cada lado del pecho. Vive solo en Colombia, en la vertiente occidental de la cordillera Oriental, y visita siempre el mismo circuito de flores.', fuente: 'Key Biodiversity Areas; Wikipedia' },
    huella: { escena: 'bochica', nombre: 'La vara de Bochica', sub: 'Pueblo muisca', texto: 'Cuentan que las aguas inundaron la sabana, y que Bochica rompió la roca con su vara dorada para dejarlas salir. En 1801 Humboldt midió el salto: 177 m. Hoy se habla de unos 157 m.', fuente: 'Semana' } },
  { id: 'sistemas', donde: 'Cundinamarca', lamina: { escena: 'esmeralda', nombre: 'Esmeralda', sub: '$\\text{Be}_3\\text{Al}_2\\text{Si}_6\\text{O}_{18}$', texto: 'Es berilo, teñido de verde por un poco de cromo y de vanadio. Cristaliza en prismas de seis caras. En Colombia sale de dos franjas de la cordillera Oriental: la de Muzo y la de Chivor.', fuente: 'Boletín Geológico y Minero, 2024' },
    huella: { escena: 'balsa', nombre: 'Balsa muisca', sub: 'Pueblo muisca', texto: 'De oro y cobre, mide apenas 19,5 cm. Muestra al cacique y a su gente en la ceremonia de la laguna, de donde viene la leyenda de El Dorado. Apareció en 1969 en una cueva de Pasca.', fuente: 'Museo del Oro, Banco de la República' } },
  { id: 'exponencial', donde: 'Cundinamarca y Boyacá', lamina: { escena: 'fuquene', nombre: 'Tingua bogotana', sub: 'Rallus semiplumbeus', texto: 'Camina escondida entre los juncos, de los 2000 a los 4100 m de altitud. Está en peligro: la laguna de Fúquene, uno de sus refugios, ha perdido cerca del 70 % de su superficie.', fuente: 'BirdLife International; Key Biodiversity Areas' },
    huella: { escena: 'tiple', nombre: 'Tiple', sub: 'Música andina', texto: 'Hijo de la vihuela, tiene doce cuerdas en cuatro grupos de tres. Con él suenan el bambuco y el pasillo. La Ley 997 de 2005 lo declaró patrimonio cultural y artístico de la Nación.', fuente: 'El Colombiano; Ley 997 de 2005' } },
  { id: 'cuadratica', donde: 'Santander', lamina: { escena: 'chicamocha', nombre: 'Hormiga culona', sub: 'Atta laevigata', texto: 'Las reinas salen a volar entre marzo y junio. En Santander se comen tostadas y con sal: es una herencia del pueblo guane.', fuente: 'Radio Nacional de Colombia' },
    huella: { escena: 'tejo', nombre: 'Tejo', sub: 'Herencia del turmequé muisca', texto: 'En una cancha de 19,5 m se lanza un disco de metal de unos 680 g hacia una caja de greda, donde unas mechas explotan al recibir el golpe. Gana quien llega primero a 27 puntos. Es el deporte nacional desde 2000.', fuente: 'Radio Nacional de Colombia; Ley 613 de 2000' } },
  { id: 'defi:numerico', donde: 'Boyacá y Arauca', lamina: { escena: 'cocuy', nombre: 'Oso andino', sub: 'Tremarctos ornatus', texto: 'Es el único oso nativo de Suramérica. Pesa entre 70 y 195 kg. Come frutos y lleva sus semillas lejos: por eso lo llaman el jardinero de los bosques.', fuente: 'Ministerio de Ambiente' },
    huella: { escena: 'zizuma', nombre: 'Zizuma', sub: 'Pueblo u’wa', texto: 'Así llaman los u’wa a esta sierra. «El Cocuy es nuestro templo», dicen. Desde 2017 los caminantes llegan hasta el borde de la nieve, y nadie la pisa.', fuente: 'La Silla Vacía; Semana' } },
  { id: 'simulacro', donde: 'Magdalena, Cesar y La Guajira', lamina: { escena: 'condor', nombre: 'Cóndor de los Andes', sub: 'Vultur gryphus', texto: 'Con las alas abiertas mide unos 3,3 m. Pone un solo huevo cada dos o tres años: por eso cada cría cuenta.', fuente: 'Parques Nacionales Naturales' },
    huella: { escena: 'mochila', nombre: 'Mochila arhuaca', sub: 'Pueblo arhuaco', texto: 'Las mujeres la tejen en espiral: empiezan por el centro de la base y suben, siempre de izquierda a derecha. Cada figura tradicional tiene nombre y sentido. Por respeto, las de esta página son inventadas.', fuente: 'A. Aroca Araújo, revista Bolema, 2008' } }
];
const mundoDe = id => (id === 'simulacro' ? 'final' : id.startsWith('defi:') ? id.slice(5) : etape(id).monde);
const lugarDe = id => (id === 'simulacro' ? SITIOS.route.finale : SITIOS[mundoDe(id)][id.startsWith('defi:') ? 'defi' : id]);
const nombreLugar = id => (id === 'simulacro' ? 'Sierra Nevada de Santa Marta' : id.startsWith('defi:') ? nomDefi(monde(id.slice(5))) : nomEtape(etape(id)));
const paginaAbierta = ({ id }) => (id === 'simulacro' ? S.blancs.length > 0 : id.startsWith('defi:') ? !!progM(id.slice(5)).relique : !!progE(id).faite);
const pista = ({ id }) => (id === 'simulacro' ? 'Termina un simulacro para abrir estas dos páginas.' : id.startsWith('defi:') ? 'Gana el desafío para abrir estas dos páginas.' : `Supera la etapa «${etape(id).titre}» para abrir estas dos páginas.`);
/* Page ouverte : la dernière découverte, ou celle que l'élève a choisie. */
let paginaVista = '';
const DUDA = '<circle r="58" class="hueco"/><path d="M-13 -11C-13 -32 17 -31 16 -11C15 2 1 1 1 14" class="duda"/><circle cx="1" cy="27" r="4.600" class="duda-pt"/>';
const svgDuda = `<svg class="medallon" viewBox="-64 -63 128 129" aria-hidden="true">${DUDA}</svg>`;
/* Le pays en petit, et le lieu à ses vraies coordonnées. */
function ubicacion([lon, lat]) {
  const R = RELIEVE.pais, X = (lon - R.lon) * R.u, Y = (R.lat - lat) * R.u;
  return `<svg class="ubica" viewBox="1640 880 1080 1450" aria-hidden="true"><path d="${trazo(R.capas.colombia)}"/><circle cx="${f1(X)}" cy="${f1(Y)}" r="150" class="halo"/><circle cx="${f1(X)}" cy="${f1(Y)}" r="66"/></svg>`;
}
function hojaHTML(p, tipo, n) {
  const h = p[tipo], lam = tipo === 'lamina', si = paginaAbierta(p);
  return `<article class="hoja ${tipo}${si ? '' : ' oculta'}"><p class="hoja-n">${fmt(`${lam ? 'Lámina' : 'Huella'} ${n}`)}</p>${si ? `<div class="hoja-img">${medallon(h.escena)}</div>
    <h4>${fmt(h.nombre)}</h4><p class="hoja-sub"${lam && !h.sub.startsWith('$') ? ' lang="la"' : ''}>${fmt(h.sub)}</p><p class="hoja-txt">${fmt(h.texto)}</p><p class="hoja-fuente">${fmt(`Fuente: ${h.fuente}.`)}</p>`
    : `<div class="hoja-img">${svgDuda}</div><p class="hoja-txt">${fmt(lam ? 'Un ser vivo o una piedra de este lugar.' : 'Un objeto, una fiesta o un personaje de este lugar.')}</p>`}</article>`;
}
function pliegoHTML(i) {
  const p = PAGINAS[i], s = lugarDe(p.id), si = paginaAbierta(p);
  return `<div class="libro-cab">${ubicacion(s.en)}<p class="libro-lugar" aria-live="polite"><strong>${fmt(nombreLugar(p.id))}</strong><span>${fmt(si ? `${p.donde}. ${coordenadas(s.en)}` : pista(p))}</span></p>
      <div class="libro-pasos"><button class="btn-ic" data-paso="-1" aria-label="Páginas anteriores"${i ? '' : ' disabled'}>${ICONE.gauche}</button><button class="btn-ic" data-paso="1" aria-label="Páginas siguientes"${i < PAGINAS.length - 1 ? '' : ' disabled'}>${ICONE.droite}</button></div></div>
    <div class="pliego">${hojaHTML(p, 'lamina', i + 1)}${hojaHTML(p, 'huella', i + 1)}</div>`;
}
/* Une feuille tourne vraiment : au recto l'ancienne page, au verso la nouvelle ; la page d'en face reste en place jusqu'à ce que la feuille la recouvre.
   Pages l'une sous l'autre (téléphone) : la nouvelle double page arrive sans feuille. */
const dosPaginas = matchMedia('(min-width: 701px)');
function pasarPagina(caja, i, adelante) {
  const [lamV, hueV] = $('.pliego', caja).children; caja.innerHTML = pliegoHTML(i); if (reduit()) return;
  const pliego = $('.pliego', caja), [lam, hue] = pliego.children;
  if (!dosPaginas.matches) { pliego.classList.add('entra'); return; }
  const gira = document.createElement('div'), queda = adelante ? lamV : hueV; gira.className = `gira ${adelante ? 'der' : 'izq'}`; queda.classList.add('queda');
  gira.append(adelante ? hueV : lamV, (adelante ? lam : hue).cloneNode(true)); for (const h of gira.children) h.insertAdjacentHTML('beforeend', '<i class="velo"></i>');
  for (const x of [gira, queda]) x.setAttribute('aria-hidden', 'true');
  pliego.append(queda, gira); gira.addEventListener('animationend', e => { if (e.target === gira) { gira.remove(); queda.remove(); } });
}
function libroHTML() {
  const n = PAGINAS.filter(paginaAbierta).length, i = Math.max(0, PAGINAS.findIndex(p => p.id === paginaVista));
  const grupo = m => { const G = PAGINAS.map((p, k) => [p, k]).filter(([p]) => mundoDe(p.id) === m); return `<div class="indice-grupo"><p>${fmt({ aleatorio: 'Pacífico', numerico: 'Andes', final: 'Sierra Nevada' }[m])}</p><ul>${G.map(([p, k]) => `<li><button data-pagina="${k}" aria-pressed="${k === i}" class="${paginaAbierta(p) ? '' : 'cerrada'}" aria-label="${brut(`${nombreLugar(p.id)}${paginaAbierta(p) ? '' : ', páginas por descubrir'}`)}">${paginaAbierta(p) ? medallon(lugarDe(p.id).escena) : svgDuda}</button></li>`).join('')}</ul></div>`; };
  return `<section class="libro" aria-labelledby="libro-t"><h3 id="libro-t">${fmt(`Páginas descubiertas: ${n} de ${PAGINAS.length}`)}</h3>
    <p class="libro-intro">${fmt('En 1783 la Expedición Botánica empezó a dibujar las plantas del país; en 1850 la Comisión Corográfica salió a recorrer sus caminos. Este cuaderno sigue a las dos: en cada lugar, una página para la naturaleza y otra para la gente.')}</p>
    <div class="indice">${['aleatorio', 'numerico', 'final'].map(grupo).join('')}</div><div class="libro-abierto">${pliegoHTML(i)}</div></section>`;
}
const afficherJournalMoteur = afficherJournal;
afficherJournal = () => {
  afficherJournalMoteur(); if (!esColombia()) return;
  const j = $('#journal');
  $('.j-tete', j).insertAdjacentHTML('afterbegin', `<div class="j-paisaje" aria-hidden="true">${paisaje('andes', '0 250 1600 560', 'xMidYMin')}</div>`); pintarHora($('.j-paisaje', j).firstChild, horaReal());
  if (!paginaVista) paginaVista = (PAGINAS.filter(paginaAbierta).pop() || PAGINAS[0]).id;
  $('.j-progres', j).insertAdjacentHTML('beforebegin', libroHTML());
  $('.libro', j).addEventListener('click', e => {
    const b = e.target.closest('[data-pagina], [data-paso]'); if (!b) return;
    const antes = PAGINAS.findIndex(p => p.id === paginaVista), i = b.dataset.pagina ? +b.dataset.pagina : antes + +b.dataset.paso; if (!PAGINAS[i] || i === antes) return;
    paginaVista = PAGINAS[i].id; pasarPagina($('.libro-abierto', j), i, i > antes);
    $$('[data-pagina]', j).forEach((x, k) => x.setAttribute('aria-pressed', k === i));
    if (b.dataset.paso) ($(`[data-paso="${b.dataset.paso}"]:not(:disabled)`, j) || $('[data-paso]:not(:disabled)', j)).focus();
    Musica.papel();
  });
};
const modaleResultatMoteur = modaleResultat;
modaleResultat = r => {
  modaleResultatMoteur(r); if (!esColombia()) return;
  const defi = r.mode === 'defi', s = (SITIOS[r.m.id] || {})[defi ? 'defi' : r.id], p = r.reussi && r.nouveau && PAGINAS.find(x => x.id === (defi ? 'defi:' : '') + r.id);
  if (s) $('.res-medaille').innerHTML = medallon(s.escena);
  if (!p) return;
  $('.res-etoiles').insertAdjacentHTML('beforebegin', `<button class="res-paginas" type="button">${medallon(p.lamina.escena)}${medallon(p.huella.escena)}<span>${fmt(`Dos páginas nuevas en tu cuaderno: ${p.lamina.nombre} y ${p.huella.nombre}.`)}</span>${ICONE.droite}</button>`);
  $('.res-paginas').addEventListener('click', () => { paginaVista = p.id; fermerModale(); afficherJournal(); $('.libro').scrollIntoView(); });
};
