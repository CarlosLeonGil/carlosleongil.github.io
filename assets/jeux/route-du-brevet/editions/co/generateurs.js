/* =====================================================================
   ÉDITION COLOMBIENNE · générateurs de questions, en espagnol
   ---------------------------------------------------------------------
   Remplace generateurs.js (même contrat : voir l'en-tête de ce fichier). Banque commune à tous les examens colombiens :
   ce sont les étapes (saber-9/mondes.js) et le plan (saber-9/examen.js) qui choisissent, jamais les générateurs.
   En plus du contrat français :
     ecr   : 'frac' (probabilités) ou absent (décimal si possible) : écriture des propositions quand l'examen blanc fait de la
             question un choix multiple (enChoix, adaptations.js). Il faut donc au moins trois erreurs reconnues à presque chaque tirage.
     decimale : notes de 1,0 à 5,0, toujours écrites avec une décimale dans les propositions.
   Tous les énoncés sont écrits pour ce jeu, avec des données inventées : l'Icfes interdit de modifier ses contenus.
   Virgule décimale, comme en Colombie ; jamais de « $ » pour les pesos, qui ouvrirait une formule.
   ===================================================================== */
const R = {
  alea: () => Math.random(),
  ent(a, b) { return a + Math.floor(R.alea() * (b - a + 1)); },
  otro(a, b, y) { let x; do { x = R.ent(a, b); } while (x === y); return x; }, // un entier de a à b, sauf y
  nz(a, b) { return R.otro(a, b, 0); },
  choix(t) { return t[Math.floor(R.alea() * t.length)]; },
  melange(t) { const u = t.slice(); for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(R.alea() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } return u; },
  vrai(p = 0.5) { return R.alea() < p; }
};
const GENS_VF = [];
/* Hasard rejouable : voir generateurs.js. */
function avecGraine(g, f) {
  const hasardDuNavigateur = Math.random;
  Math.random = () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return f(); } finally { Math.random = hasardDuNavigateur; }
}
const tq = (x, m) => texQ(Q.de(x), m);
const Fr = x => tq(x, 'frac');
const pl = (n, s, p) => (n === 1 ? s : p || s + 's');
const somme = t => t.reduce((s, x) => s + x, 0);
const fautes = (rep, ...liste) => liste.filter(Boolean).filter(([v], i, t) => !memeReponse(v, rep) && t.findIndex(([w]) => memeReponse(w, v)) === i);
/* Notes colombiennes, de 1,0 à 5,0 : x en dixièmes, toujours une décimale. */
const nota = x => `${Math.floor(x / 10)}{,}${x % 10}`;
const lista = t => t.join('; ');
const tabla = (filas, titulo = '') => `<table class="donnees">${titulo ? `<caption>${titulo}</caption>` : ''}${filas.map(([t, ...c]) => `<tr><th scope="row">${t}</th>${c.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
/* « 3/12 = 1/4 », ou « 5/12 » si la fraction est déjà irréductible. */
const reduc = (k, n) => L`\dfrac{${k}}{${n}}${pgcdN(k, n) > 1 ? ` = ${Fr(new Q(k, n))}` : ''}`;
const fact = n => (n < 2 ? 1 : n * fact(n - 1));

const GEN = {
  /* =========== TABLAS Y GRÁFICAS =========== */
  'rep.tabla'() {
    const v = Array.from({ length: 5 }, () => R.ent(1, 8)), T = somme(v), k = R.ent(1, 3), intro = `El equipo de fútbol de un colegio registró los goles que marcó en cada partido del torneo.${tabla([['Goles', 0, 1, 2, 3, 4], ['Número de partidos', ...v]])}`;
    if (R.vrai()) {
      const mas = somme(v.slice(k + 1)), rep = v[k] + mas;
      return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
        [mas, `«Al menos ${k}» incluye también los partidos con exactamente ${k} ${pl(k, 'gol', 'goles')}.`], [v[k], `Esos son los partidos con exactamente ${k} ${pl(k, 'gol', 'goles')}. «Al menos ${k}» quiere decir ${k} o más.`],
        [somme(v.slice(0, k + 1)), `Esos son los partidos con ${k} ${pl(k, 'gol', 'goles')} o menos: es «a lo sumo ${k}», no «al menos ${k}».`], [somme(v.slice(0, k)), `Esos son los partidos con menos de ${k} ${pl(k, 'gol', 'goles')}.`],
        [T, 'Ese es el número total de partidos.'], [somme(v.map((x, i) => (i >= k ? i * x : 0))), 'Ese es el número de goles marcados en esos partidos. Se pregunta por el número de partidos.']),
      q: `${intro}¿En cuántos partidos marcó al menos ${k} ${pl(k, 'gol', 'goles')}?`, e: L`«Al menos ${k}» significa ${k} o más. Se suman las frecuencias correspondientes: $${v.slice(k).join(' + ')} = ${rep}$.` };
    }
    const rep = new Q(v[k], T);
    return { type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
      [new Q(v[k], T - v[k]), 'Se compararon esos partidos con los demás. Una frecuencia relativa compara con el total de partidos.'], [new Q(k, 4), 'Se usaron los goles, no el número de partidos. La frecuencia está en la segunda fila.'],
      [new Q(1, 5), 'La tabla tiene cinco columnas, pero no todas representan la misma cantidad de partidos.'], [new Q(1, v[k]), L`El numerador debe ser $${v[k]}$, el número de partidos con ${k} ${pl(k, 'gol', 'goles')}, y el denominador, el total.`],
      [new Q(k, T), 'El numerador debe ser el número de partidos, no el número de goles.'], [new Q(T - v[k], T), 'Esa es la fracción de los demás partidos.'], [v[k], 'Ese es el número de partidos (frecuencia absoluta). Falta compararlo con el total.']),
    q: `${intro}¿Qué fracción de los partidos terminó con exactamente ${k} ${pl(k, 'gol', 'goles')} del equipo?`, e: L`Hubo $${v.join(' + ')} = ${T}$ partidos en total y, en $${v[k]}$ de ellos, el equipo marcó ${k} ${pl(k, 'gol', 'goles')}. La fracción es $${reduc(v[k], T)}$.` };
  },
  'rep.barras'() {
    const S = R.choix([
      { cats: ['Metro', 'Bus', 'A pie', 'Bici', 'Moto'], x: 'Medio de transporte', y: 'Número de estudiantes', d: 'La gráfica muestra cómo llegan al colegio los estudiantes encuestados.', total: '¿Cuántos estudiantes se encuestaron en total?', mas: (a, b) => `¿Cuántos estudiantes más llegan en ${a} que en ${b}?`, en: { Metro: 'metro', Bus: 'bus', Bici: 'bici', Moto: 'moto' } },
      { cats: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'], x: 'Día', y: 'Empanadas vendidas', d: 'La gráfica muestra las empanadas que se vendieron cada día en la tienda escolar.', total: '¿Cuántas empanadas se vendieron en total durante la semana?', mas: (a, b) => `¿Cuántas empanadas más se vendieron el ${a} que el ${b}?`, en: { Lun: 'lunes', Mar: 'martes', 'Mié': 'miércoles', Jue: 'jueves', Vie: 'viernes' } }
    ]), pas = R.choix([2, 5, 10]), total = R.vrai();
    let h, i, j; const pos = S.cats.map((c, n) => n).filter(n => S.en[S.cats[n]]);
    do { h = S.cats.map(() => R.ent(1, 7)); [i, j] = R.melange(pos); } while (h[i] - h[j] < 2 || h[i] === 2 * h[j]);
    const v = h.map(x => x * pas), fig = { nom: 'barres', cats: S.cats, v, pas, ecrit: 2, x: S.x, y: S.y }, T = somme(v), dif = v[i] - v[j];
    if (total) return { type: 'num', fig, rep: new Q(T), forme: 'entier', pieges: fautes(T,
      [somme(h), L`Se contaron los cuadros de la cuadrícula. En el eje vertical, cada cuadro vale $${pas}$, no $1$.`], [Math.max(...v), 'Esa es la altura de la barra más alta. El total es la suma de todas las barras.'],
      [T - v[4], 'Faltó sumar la última barra.'], [5 * Math.max(...v), 'No todas las barras tienen la altura de la más alta.'], [T - v[0], 'Faltó sumar la primera barra.']),
    q: `${S.d} ${S.total}`, e: L`En el eje vertical, cada cuadro vale $${pas}$. Se suman las alturas de las cinco barras: $${v.join(' + ')} = ${T}$.` };
    return { type: 'num', fig, rep: new Q(dif), forme: 'entier', pieges: fautes(dif,
      [h[i] - h[j], L`Esa es la diferencia en cuadros. En el eje vertical, cada cuadro vale $${pas}$, no $1$.`], [v[i] + v[j], '«Cuántos más» pide una diferencia, no una suma.'], [v[i], 'Esa es solo la altura de la primera barra. Falta restar la otra.'], [v[j], 'Esa es la altura de la barra más baja de las dos. Falta calcular la diferencia.']),
    q: `${S.d} ${S.mas(S.en[S.cats[i]], S.en[S.cats[j]])}`, e: L`Se leen las dos barras: $${v[i]}$ y $${v[j]}$. La diferencia es $${v[i]} - ${v[j]} = ${dif}$.` };
  },
  'rep.circular'() {
    const [d, noms] = R.choix([['A los estudiantes de un colegio se les preguntó por su deporte favorito.', ['Fútbol', 'Ciclismo', 'Patinaje', 'Voleibol']], ['A los estudiantes de un colegio se les preguntó por su género musical favorito.', ['Reguetón', 'Vallenato', 'Salsa', 'Rock']]]);
    const deg = R.choix([[180, 90, 54, 36], [144, 108, 72, 36], [126, 108, 90, 36], [162, 90, 72, 36]]), N = R.choix([40, 80, 120, 200]), parts = R.melange(noms).map((t, j) => [t, deg[j]]), i = R.ent(0, 3), [nom, g] = parts[i], fig = { nom: 'secteurs', parts: R.melange(parts) };
    if (R.vrai()) { const p = new Q(g * 100, 360); return { type: 'num', fig, rep: p, forme: 'libre', unite: '%', pieges: fautes(p,
      [g, 'Ese es el ángulo del sector, en grados, y no un porcentaje.'], [new Q(100 * g, 180), 'Se dividió entre 180. El círculo completo mide 360 grados.'], [25, 'Hay cuatro sectores, pero no son iguales.'], [new Q(100).moins(p), 'Ese es el porcentaje de quienes dieron las otras respuestas.'], [360 - g, 'Ese es el ángulo que ocupan los otros sectores.']),
    q: `${d} La gráfica circular muestra los resultados. ¿Qué porcentaje respondió «${nom}»?`, e: L`El círculo completo mide 360 grados y representa el 100 %. El sector «${nom}» ocupa $${reduc(g, 360)}$ del círculo, es decir, $${tq(p)}$ %.` }; }
    const rep = N * g / 360;
    return { type: 'num', fig, rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [g, 'Ese es el ángulo del sector, en grados, y no un número de estudiantes.'], [new Q(N * g, 100), 'Se leyó el ángulo como si fuera un porcentaje. El círculo completo mide 360 grados, no 100.'], [N / 4, 'Hay cuatro sectores, pero no son iguales.'], [N - rep, 'Ese es el número de estudiantes que dieron otra respuesta.'], [new Q(N * g, 180), 'Se dividió entre 180. El círculo completo mide 360 grados.']),
    q: `${d} La gráfica circular muestra las respuestas de los ${N} estudiantes. ¿Cuántos respondieron «${nom}»?`, e: L`El círculo completo mide 360 grados y representa a los ${N} estudiantes. El sector «${nom}» ocupa $${reduc(g, 360)}$ del círculo: $${N} \times \dfrac{${g}}{360} = ${rep}$.` };
  },
  'rep.sector'() {
    let N, f; do { N = R.choix([20, 24, 30, 36, 40, 60, 72, 90]); f = R.ent(2, N / 2); } while (N === 2 * f || N === 4 * f || f === 360 / N);
    const u = 360 / N, rep = f * u;
    return { type: 'num', rep: new Q(rep), forme: 'entier', unite: '°', pieges: fautes(rep,
      [new Q(100 * f, N), 'Ese es el porcentaje de estudiantes. El círculo completo mide 360 grados, no 100.'], [f, 'Ese es el número de estudiantes. Hay que convertirlo en un ángulo.'], [u, 'Ese es el ángulo que le corresponde a un solo estudiante.'], [180 * f / N, 'Se repartieron 180 grados. El círculo completo mide 360.'], [360 - rep, 'Ese es el ángulo del resto del círculo.'], [new Q(360, f), L`Se dividió $360$ entre los estudiantes que eligieron voleibol. Los $360$ grados se reparten entre todos los encuestados.`]),
    q: L`En una encuesta a $${N}$ estudiantes, $${f}$ eligieron el voleibol como deporte favorito. Los resultados se van a representar en una gráfica circular. ¿Cuántos grados debe medir el ángulo del sector «Voleibol»?`, e: L`Los $360$ grados se reparten entre los $${N}$ estudiantes: a cada uno le corresponden $360 \div ${N} = ${u}$ grados. A los $${f}$ que eligieron voleibol les corresponden $${f} \times ${u} = ${rep}$ grados.` };
  },
  'rep.intervalos'() {
    const T = R.choix([20, 25, 50]), u = 100 / T; let v; do { v = Array.from({ length: 3 }, () => R.ent(2, Math.floor(T / 3) + 2)); v.push(T - somme(v)); } while (v[3] < 2 || v[0] === v[1]);
    const k = v[0] + v[1], rep = k * u;
    return { type: 'num', rep: new Q(rep), forme: 'entier', unite: '%', pieges: fautes(rep,
      [k, `Ese es el número de estudiantes. Se pide el porcentaje, y los encuestados no son 100 sino ${T}.`], [v[1] * u, 'Ese es solo el porcentaje del segundo intervalo. Quienes tardan menos de 10 minutos también tardan menos de 20.'], [v[0] * u, 'Ese es solo el porcentaje del primer intervalo.'], [100 - rep, 'Ese es el porcentaje de quienes tardan 20 minutos o más.'], [50, 'Son dos de los cuatro intervalos, pero no todos tienen la misma frecuencia.']),
    q: `La tabla muestra el tiempo que tardan unos estudiantes en llegar al colegio. El intervalo $[10, 20)$ incluye el 10, pero no el 20.${tabla([['Tiempo (min)', '$[0, 10)$', '$[10, 20)$', '$[20, 30)$', '$[30, 40)$'], ['Estudiantes', ...v]])}¿Qué porcentaje de los estudiantes tarda menos de 20 minutos?`,
    e: L`En total hay $${v.join(' + ')} = ${T}$ estudiantes. Tardan menos de 20 minutos los de los dos primeros intervalos: $${v[0]} + ${v[1]} = ${k}$. El porcentaje es $\dfrac{${k}}{${T}} = \dfrac{${rep}}{100}$, es decir, el ${rep} %.` };
  },
  'rep.afirmacion'() {
    const [d, cats, y, elegir] = R.choix([['La gráfica muestra la fruta preferida de un grupo de estudiantes.', ['Mango', 'Lulo', 'Guayaba', 'Mora'], 'Número de estudiantes', 'estudiantes'], ['La gráfica muestra el destino que prefiere un grupo de estudiantes para la salida pedagógica.', ['Museo', 'Parque', 'Río', 'Planetario'], 'Número de estudiantes', 'estudiantes']]);
    const pas = R.choix([2, 5]); let h, b; do { b = R.ent(1, 3); h = [2 * b, b, R.ent(1, 7), R.ent(1, 7)]; } while (h[2] === h[3] || h.slice(2).includes(b) || h.slice(2).includes(2 * b) || 2 * Math.max(...h) >= somme(h) || Math.min(...h) === b);
    const o = R.melange([0, 1, 2, 3]), v = o.map(i => h[i] * pas), nom = i => cats[o.indexOf(i)], M = Math.max(...h), iM = h.indexOf(M), T = somme(v);
    return { type: 'qcm', fig: { nom: 'barres', cats, v, pas, ecrit: 2, x: '', y }, q: `${d} ¿Cuál de las siguientes afirmaciones es verdadera?`,
      o: [`«${nom(0)}» obtuvo el doble de votos que «${nom(1)}».`, `Exactamente ${h[0]} ${elegir} eligieron «${nom(0)}».`, `Más de la mitad de los ${elegir} eligió «${nom(iM)}».`, `«${nom(1)}» fue la opción menos votada.`],
      pieges: ['', L`Son $${h[0]}$ cuadros, pero cada cuadro vale $${pas}$: fueron $${h[0] * pas}$ ${elegir}.`, L`Es la opción más votada, con $${M * pas}$ votos, pero en total hubo $${T}$: la mitad es $${tq(new Q(T, 2))}$.`, `Hay una barra más baja, la de «${nom(h.indexOf(Math.min(...h)))}».`],
      e: L`Se leen las dos barras: «${nom(0)}» obtuvo $${h[0] * pas}$ votos y «${nom(1)}», $${b * pas}$. Como $${h[0] * pas} = 2 \times ${b * pas}$, la afirmación es verdadera.` };
  },
  'rep.doble'() {
    const a = R.ent(4, 15), b = R.ent(4, 15), c = R.ent(4, 15), d = R.ent(4, 15), T = a + b + c + d, porCurso = R.vrai(), k = c, n = porCurso ? c + d : a + c, rep = new Q(k, n);
    return { type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
      [new Q(k, T), porCurso ? 'Se comparó con todos los encuestados. La pregunta solo considera a los estudiantes de noveno.' : 'Se comparó con todos los encuestados. La pregunta solo considera a quienes practican deporte.'],
      [porCurso ? new Q(c, a + c) : new Q(c, c + d), porCurso ? 'Esa es la fracción de estudiantes de noveno entre quienes practican deporte. El grupo de referencia es otro: todo el curso noveno.' : 'Esa es la fracción de deportistas entre los estudiantes de noveno. El grupo de referencia es otro: todos los que practican deporte.'],
      [porCurso ? new Q(c, d) : new Q(c, a), 'Se comparó una casilla con otra. Hay que comparar con el total del grupo.'], [porCurso ? new Q(d, n) : new Q(a, n), 'Esa es la fracción complementaria.'], [new Q(n, T), 'Esa es la fracción que representa el grupo de referencia entre todos los encuestados.']),
    q: `En un colegio se preguntó a los estudiantes de octavo y de noveno si practican algún deporte.${tabla([['Practica deporte', 'Sí', 'No'], ['Octavo', a, b], ['Noveno', c, d]])}${porCurso ? 'Entre los estudiantes de noveno, ¿qué fracción practica deporte?' : 'Entre los estudiantes que practican deporte, ¿qué fracción es de noveno?'}`,
    e: porCurso ? L`El grupo de referencia es el curso noveno: $${c} + ${d} = ${n}$ estudiantes. De ellos, $${c}$ practican deporte: $${reduc(k, n)}$.` : L`El grupo de referencia son los deportistas: $${a} + ${c} = ${n}$ estudiantes. De ellos, $${c}$ son de noveno: $${reduc(k, n)}$.` };
  },

  /* =========== MEDIDAS ESTADÍSTICAS =========== */
  'med.promedio'() {
    const n = R.choix([4, 5]), quien = R.choix(['Valentina', 'Samuel', 'Mariana', 'Emiliano']); let v, s; do { v = Array.from({ length: n }, () => R.ent(22, 50)); s = somme(v); } while (s % n !== 0);
    const t = v.slice().sort((x, y) => x - y), rep = new Q(s / n, 10);
    return { type: 'num', rep, forme: 'libre', decimale: true, pieges: fautes(rep,
      [new Q(s, 10), `Esa es la suma de las notas. Falta dividirla entre el número de notas, ${n}.`], [new Q(t[Math.floor((n - 1) / 2)] + t[Math.floor(n / 2)], 20), 'Esa es la mediana: el valor central de las notas ordenadas. El promedio se calcula con la suma.'],
      [new Q(t[0] + t[n - 1], 20), 'Ese es el punto medio entre la nota más baja y la más alta. El promedio tiene en cuenta todas las notas.'], [new Q(t[n - 1], 10), 'Esa es la nota más alta.'], [new Q(t[n - 1] - t[0], 10), 'Ese es el rango: la nota más alta menos la más baja.']),
    q: L`Estas son las notas de ${quien} en matemáticas: ${lista(v.map(x => `$${nota(x)}$`))}. ¿Cuál es su promedio?`, e: L`Se suman las notas: $${v.map(nota).join(' + ')} = ${nota(s)}$. Se divide entre el número de notas: $${nota(s)} \div ${n} = ${nota(s / n)}$.` };
  },
  'med.mediana'() {
    const n = R.choix([5, 7, 6]), ORD = { 3: 'tercer', 4: 'cuarto' }; let v, t; do { v = Array.from({ length: n }, () => R.ent(1, 24)); t = v.slice().sort((x, y) => x - y); } while (v.join() === t.join());
    const impar = n % 2 === 1, med = impar ? new Q(t[(n - 1) / 2]) : new Q(t[n / 2 - 1] + t[n / 2], 2), s = somme(v);
    return { type: 'num', rep: med, forme: 'libre', pieges: fautes(med,
      [impar ? v[(n - 1) / 2] : new Q(v[n / 2 - 1] + v[n / 2], 2), 'Ese es el valor central en el orden del enunciado. Primero hay que ordenar los datos.'], !impar && [t[n / 2 - 1], `Con ${n} datos hay dos valores centrales: se toma el promedio de los dos.`], !impar && [t[n / 2], `Con ${n} datos hay dos valores centrales: se toma el promedio de los dos.`],
      [new Q(s, n), 'Ese es el promedio. La mediana es el valor que divide los datos ordenados en dos mitades.'], [new Q(t[0] + t[n - 1], 2), 'Ese es el punto medio entre el menor y el mayor. La mediana depende de la posición de los datos ordenados.'], [t[n - 1] - t[0], 'Ese es el rango: el mayor dato menos el menor.']),
    q: L`En un año, los ${n} estudiantes de un club de lectura leyeron estas cantidades de libros: ${lista(v.map(x => `$${x}$`))}. ¿Cuál es la mediana?`,
    e: `Primero se ordenan los datos: ${lista(t.map(x => `$${x}$`))}. ` + (impar ? L`Son ${n} datos, así que la mediana es el que ocupa el ${ORD[(n + 1) / 2]} lugar: $${tq(med)}$.` : L`Son ${n} datos, así que la mediana es el promedio de los que ocupan el ${ORD[n / 2]} y el ${ORD[n / 2 + 1]} lugar: $\dfrac{${t[n / 2 - 1]} + ${t[n / 2]}}{2} = ${tq(med)}$.`) };
  },
  'med.moda'() {
    const c = R.melange([35, 36, 37, 38, 39, 40, 41]).slice(0, 4).map((x, i) => [x, [4, 2, 2, 1][i]]);
    const v = R.melange(c.flatMap(([x, k]) => Array(k).fill(x))), t = v.slice().sort((x, y) => x - y), m = c[0][0];
    return { type: 'num', rep: new Q(m), forme: 'entier', pieges: fautes(m,
      [4, L`Ese es el número de veces que se repite la moda. La moda es el dato mismo: la talla.`], [new Q(t[4]), 'Esa es la mediana: el valor central de los datos ordenados.'], [t[8], 'Esa es la talla más grande. La moda es la que más se repite.'], [t[0], 'Esa es la talla más pequeña. La moda es la que más se repite.'], ...c.slice(1).map(([x, k]) => [x, `La talla ${x} aparece ${k} ${pl(k, 'vez', 'veces')}. Hay otra que se repite más.`])),
    q: L`Una zapatería registró las tallas de los tenis que vendió en la mañana: ${lista(v.map(x => `$${x}$`))}. ¿Cuál es la moda?`, e: L`La moda es el dato que más se repite. La talla $${m}$ aparece 4 veces, más que cualquier otra.` };
  },
  'med.rango'() {
    let v, mx, mn; do { v = Array.from({ length: 7 }, () => R.ent(-7, 9)); mx = Math.max(...v); mn = Math.min(...v); } while (mn >= 0 || mx <= 0 || mx + mn === 0);
    const ab = v.map(Math.abs), rep = mx - mn;
    return { type: 'num', rep: new Q(rep), forme: 'entier', unite: '°C', pieges: fautes(rep,
      [mx + mn, L`Se perdió el signo de $${mn}$. Restar $${mn}$ equivale a sumar $${-mn}$.`], [mx, 'Esa es la temperatura más alta. Falta restar la más baja.'], [Math.max(...ab) - Math.min(...ab), L`No se tuvieron en cuenta los signos: la temperatura más baja es $${mn}$.`], [Math.abs(v[6] - v[0]), 'Esa es la diferencia entre el primer dato y el último. El rango compara el mayor con el menor.'], [mn - mx, 'La resta está al revés: el rango nunca es negativo.'], [7, 'Ese es el número de datos.']),
    q: L`Una estación de montaña registró la temperatura mínima de cada día de una semana, en °C: ${lista(v.map(x => `$${x}$`))}. ¿Cuál es el rango de estos datos?`, e: L`El rango es el mayor dato menos el menor: $${mx} - (${mn}) = ${mx} + ${-mn} = ${rep}$.` };
  },
  'med.tabla'() {
    let v, T, S; do { v = Array.from({ length: 4 }, () => R.ent(1, 9)); T = somme(v); S = somme(v.map((x, i) => i * x)); } while (T > 25 || !decimales(new Q(S, T)) || decimales(new Q(S, T)).dec.length > 1 || 2 * S === 3 * T);
    const rep = new Q(S, T), serie = v.flatMap((x, i) => Array(x).fill(i)), med = new Q(serie[Math.floor((T - 1) / 2)] + serie[Math.floor(T / 2)], 2);
    return { type: 'num', rep, forme: 'libre', pieges: fautes(rep,
      [new Q(S, 4), 'El total de hermanos está bien, pero se dividió entre el número de columnas. Hay que dividirlo entre el número de estudiantes.'], [new Q(3, 2), 'Ese es el promedio de 0, 1, 2 y 3, sin tener en cuenta cuántos estudiantes hay en cada columna.'],
      [S, 'Ese es el total de hermanos. Falta dividirlo entre el número de estudiantes.'], [new Q(T, 4), 'Ese es el promedio de las frecuencias: no se tuvo en cuenta el número de hermanos.'], [med, 'Esa es la mediana. El promedio reparte el total por igual.'], [v.indexOf(Math.max(...v)), 'Esa es la moda: el valor con mayor frecuencia.'], [T, 'Ese es el número de estudiantes.']),
    q: `En un curso se preguntó a cada estudiante cuántos hermanos tiene.${tabla([['Número de hermanos', 0, 1, 2, 3], ['Número de estudiantes', ...v]])}¿Cuál es el promedio de hermanos por estudiante?`, e: L`Total de hermanos: $${v.map((x, i) => L`${x} \times ${i}`).join(' + ')} = ${S}$. Número de estudiantes: $${v.join(' + ')} = ${T}$. El promedio es $\dfrac{${S}}{${T}} = ${tq(rep)}$.` };
  },
  'med.caja'() {
    const pas = R.choix([2, 5]); let h; do { h = [R.ent(1, 3)]; for (let i = 0; i < 4; i++) h.push(h[i] + R.ent(1, 5)); } while (h[4] > 14 || h[2] - h[1] === h[3] - h[2] || h[0] + h[4] === 2 * h[2] || h[1] + h[3] === 2 * h[2]);
    const [a, q1, m, q3, b] = h.map(x => x * pas), fig = { nom: 'cajas', cajas: [{ nom: '', v: [a, q1, m, q3, b] }], min: 0, max: 15 * pas, pas, ecrit: 2, x: 'Tiempo (min)' }, intro = 'El diagrama de caja resume el tiempo, en minutos, que tardó cada estudiante en resolver un acertijo.', t = R.ent(1, 3);
    if (t === 1) return { type: 'num', fig, rep: new Q(m), forme: 'entier', unite: 'min', pieges: fautes(m, [new Q(q1 + q3, 2), 'Ese es el centro de la caja. La mediana es la línea que está dentro de la caja, y no siempre queda en el centro.'], [new Q(a + b, 2), 'Ese es el punto medio entre el mínimo y el máximo. La mediana es la línea que está dentro de la caja.'], [q1, 'Ese es el primer cuartil: el borde izquierdo de la caja.'], [q3, 'Ese es el tercer cuartil: el borde derecho de la caja.'], [h[2], L`Se contaron cuadros. En el eje, cada cuadro vale $${pas}$ minutos.`]),
      q: `${intro} ¿Cuál es la mediana?`, e: L`La mediana es la línea que está dentro de la caja: $${m}$ minutos. La mitad de los estudiantes tardó $${m}$ minutos o menos.` };
    if (t === 2) return { type: 'num', fig, rep: new Q(q3 - q1), forme: 'entier', unite: 'min', pieges: fautes(q3 - q1, [b - a, 'Ese es el rango: el máximo menos el mínimo. El rango intercuartílico es el ancho de la caja.'], [h[3] - h[1], L`Se contaron cuadros. En el eje, cada cuadro vale $${pas}$ minutos.`], [q3 - m, 'Esa es solo la parte derecha de la caja. Va desde el primer cuartil hasta el tercero.'], [m - q1, 'Esa es solo la parte izquierda de la caja. Va desde el primer cuartil hasta el tercero.'], [q3, 'Ese es el tercer cuartil. Falta restar el primero.']),
      q: `${intro} ¿Cuál es el rango intercuartílico?`, e: L`Es el ancho de la caja, es decir, el tercer cuartil menos el primero: $${q3} - ${q1} = ${q3 - q1}$ minutos. Ahí se concentra la mitad central de los datos.` };
    const [c, p] = R.choix([[q1, 75], [q3, 25]]);
    return { type: 'num', fig, rep: new Q(p), forme: 'entier', unite: '%', pieges: fautes(p, [100 - p, L`Ese es el porcentaje que tardó $${c}$ minutos o menos.`], [50, 'El 50 % queda separado por la mediana, la línea que está dentro de la caja.'], [c, 'Ese es un tiempo, no un porcentaje.'], [new Q(100 * (b - c), b - a), 'Se midió el largo en el eje. Cada parte del diagrama reúne el 25 % de los datos, aunque unas sean más largas que otras.']),
      q: L`${intro} ¿Aproximadamente qué porcentaje de los estudiantes tardó $${c}$ minutos o más?`, e: L`Los cuartiles y la mediana dividen los datos en cuatro partes, cada una con cerca del 25 %. El valor $${c}$ es el ${p === 75 ? 'primer cuartil: a su derecha quedan tres partes, el 75 %' : 'tercer cuartil: a su derecha queda una sola parte, el 25 %'}.` };
  },
  'med.falta'() {
    let v, M, x; do { v = Array.from({ length: 3 }, () => R.ent(26, 46)); M = R.choix([30, 35, 38, 40, 42]); x = 4 * M - somme(v); } while (x < 10 || x > 50 || x === M);
    const s = somme(v), rep = new Q(x, 10);
    return { type: 'num', rep, forme: 'libre', decimale: true, pieges: fautes(rep,
      [new Q(M, 10), L`Con $${nota(M)}$, el promedio solo sería $${nota(M)}$ si las tres primeras notas ya tuvieran ese promedio.`], [new Q(4 * M, 10), 'Esa es la suma que deben tener las cuatro notas. Falta restar las tres primeras.'], s % 3 === 0 && [new Q(s, 30), 'Ese es el promedio de las tres primeras notas.'], [new Q(s, 10), 'Esa es la suma de las tres primeras notas.'], 3 * M !== s && [new Q(Math.abs(3 * M - s), 10), 'Esa diferencia corresponde a tres notas, pero el promedio pedido es el de cuatro.'], [new Q(2 * M * 3 - 2 * s, 30), 'Aquí el promedio de las tres primeras notas se contó como una sola nota.']),
    q: L`${R.choix(['Isabella', 'Juan José', 'Salomé', 'Matías'])} obtuvo ${v.map(n => `$${nota(n)}$`).join(', ')} en los tres primeros exámenes. ¿Qué nota debe obtener en el cuarto para que el promedio de los cuatro sea $${nota(M)}$?`, e: L`Para tener un promedio de $${nota(M)}$, las cuatro notas deben sumar $4 \times ${nota(M)} = ${nota(4 * M)}$. Las tres primeras suman $${nota(s)}$. Falta $${nota(4 * M)} - ${nota(s)} = ${nota(x)}$.` };
  },
  'med.agrupados'() {
    let v, T, S; do { v = Array.from({ length: 3 }, () => R.ent(1, 9)); T = somme(v); S = 5 * v[0] + 15 * v[1] + 25 * v[2]; } while (v[0] === v[2] || !decimales(new Q(S, T)) || decimales(new Q(S, T)).dec.length > 1);
    const rep = new Q(S, T);
    return { type: 'num', rep, forme: 'libre', unite: 'min', pieges: fautes(rep,
      [rep.moins(5), 'Se usó el límite inferior de cada intervalo. El representante de un intervalo es su punto medio, la marca de clase.'], [rep.plus(5), 'Se usó el límite superior de cada intervalo. El representante de un intervalo es su punto medio, la marca de clase.'], [15, 'Ese es el promedio de las tres marcas de clase, sin tener en cuenta las frecuencias.'], [new Q(S, 3), 'Se dividió entre el número de intervalos. Hay que dividir entre el número de estudiantes.'], [new Q(T, 3), 'Ese es el promedio de las frecuencias.'], [S, 'Esa es la suma. Falta dividirla entre el número de estudiantes.']),
    q: `La tabla muestra cuánto tiempo dedican al día unos estudiantes a leer.${tabla([['Tiempo (min)', '$[0, 10)$', '$[10, 20)$', '$[20, 30)$'], ['Estudiantes', ...v]])}Usa el punto medio de cada intervalo (la marca de clase) para estimar el promedio.`, e: L`Las marcas de clase son $5$, $15$ y $25$. Suma estimada: $${v[0]} \times 5 + ${v[1]} \times 15 + ${v[2]} \times 25 = ${S}$. Hay $${T}$ estudiantes: $\dfrac{${S}}{${T}} = ${tq(rep)}$ minutos.` };
  },
  'med.grupos'() {
    let n1, n2, a, b, S, T; do { [n1, n2] = R.choix([[10, 30], [30, 10], [20, 30], [30, 20], [24, 16], [16, 24], [15, 10], [10, 15]]); a = R.ent(28, 46); b = R.ent(28, 46); T = n1 + n2; S = n1 * a + n2 * b; } while (Math.abs(a - b) < 4 || S % T);
    const rep = new Q(S / T, 10), mayor = n1 > n2 ? 0 : 1;
    return { type: 'num', rep, forme: 'libre', decimale: true, pieges: fautes(rep,
      [new Q(a + b, 20), L`Ese es el punto medio entre los dos promedios. Pero 9.°${mayor ? 'B' : 'A'} tiene más estudiantes, así que su promedio pesa más.`], [new Q(n2 * a + n1 * b, 10 * T), L`Se intercambiaron los cursos: $${nota(a)}$ es el promedio de los $${n1}$ estudiantes de 9.°A.`], [new Q(S, 10), L`Esa es la suma de todas las notas. Falta dividirla entre los $${T}$ estudiantes.`], [new Q(a + b, 10), 'Se sumaron los dos promedios.']),
    q: L`En un examen, los $${n1}$ estudiantes de 9.°A obtuvieron un promedio de $${nota(a)}$ y los $${n2}$ de 9.°B, un promedio de $${nota(b)}$. ¿Cuál es el promedio de los dos cursos juntos?`, e: L`Se vuelve a la suma de las notas: $${n1} \times ${nota(a)} + ${n2} \times ${nota(b)} = ${tq(new Q(S, 10))}$. En total hay $${T}$ estudiantes: $${tq(new Q(S, 10))} \div ${T} = ${nota(S / T)}$. El resultado está más cerca de $${nota(mayor ? b : a)}$, el promedio del curso más numeroso.` };
  },

  /* =========== TÉCNICAS DE CONTEO =========== */
  'con.menu'() {
    let a, b, c; do { a = R.ent(2, 4); b = R.ent(2, 5); c = R.ent(2, 4); } while (a === b && b === c || a * b * c === a + b + c);
    const rep = a * b * c;
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [a + b + c, 'Se sumaron las opciones. Cada sopa se puede combinar con cada plato fuerte y con cada jugo: se multiplica.'], [a * b, 'Faltó combinar con los jugos.'], [b * c, 'Faltó combinar con las sopas.'], [a * b + c, 'Los jugos también se combinan con todo lo demás: se multiplica, no se suma.'], [3, 'Ese es el número de elecciones que se hacen, no el número de almuerzos.']),
    q: `Un restaurante ofrece almuerzo ejecutivo: se elige una sopa entre ${a}, un plato fuerte entre ${b} y un jugo entre ${c}. ¿Cuántos almuerzos diferentes se pueden pedir?`, e: L`Por cada una de las $${a}$ sopas hay $${b}$ platos fuertes, y por cada uno de ellos, $${c}$ jugos. Por el principio multiplicativo: $${a} \times ${b} \times ${c} = ${rep}$.` };
  },
  'con.clave'() {
    let n, k; do { n = R.ent(3, 6); k = R.choix([2, 3]); } while (n === k);
    const rp = R.vrai(), con = n ** k, sin = k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2), rep = rp ? con : sin, dig = '123456'.slice(0, n).split('').join(', ').replace(/, (\d)$/, ' y $1');
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [rp ? sin : con, rp ? 'Esa sería la respuesta si no se pudieran repetir dígitos. Aquí sí se puede.' : 'Esa sería la respuesta si se pudieran repetir dígitos. Aquí no se puede: después de cada elección queda un dígito menos.'],
      [n * k, `Se multiplicó el número de dígitos por el número de posiciones. Hay que multiplicar las opciones de cada posición.`], [k ** n, L`La base y el exponente están al revés: hay $${n}$ opciones para cada una de las $${k}$ posiciones.`], [sin / fact(k), 'Así no se tiene en cuenta el orden, pero en una clave el orden importa: 12 y 21 son claves distintas.'], [n, 'Esas son las opciones para una sola posición.']),
    q: L`Un candado se abre con una clave de $${k}$ cifras. Cada cifra se elige entre los dígitos ${dig}, y ${rp ? 'los dígitos se pueden repetir' : 'no se pueden repetir dígitos'}. ¿Cuántas claves diferentes hay?`, e: rp ? L`Hay $${n}$ opciones para cada una de las $${k}$ cifras: $${Array(k).fill(n).join(L` \times `)} = ${rep}$.` : L`Hay $${n}$ opciones para la primera cifra y, cada vez, una menos: $${Array.from({ length: k }, (_, i) => n - i).join(L` \times `)} = ${rep}$.` };
  },
  'con.fila'() {
    const n = R.choix([3, 4, 5]), rep = fact(n), d = R.choix([`¿De cuántas maneras diferentes se pueden ubicar ${n} amigos en una fila para una foto?`, `¿De cuántas maneras diferentes se pueden ordenar ${n} libros distintos en un estante?`]);
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [n * n, L`Después de ocupar el primer lugar, ya no quedan $${n}$ opciones para el segundo, sino $${n - 1}$.`], [n ** n, 'Así se podría repetir el mismo elemento en varios lugares.'], [n * (n - 1), 'Esas son las maneras de ocupar solo los dos primeros lugares.'], [n * (n + 1) / 2, 'Se sumaron las opciones de cada lugar. Hay que multiplicarlas.'], [n, 'Esas son las opciones para un solo lugar.'], [fact(n - 1), 'Faltó contar las opciones del primer lugar.']),
    q: d, e: L`Hay $${n}$ opciones para el primer lugar y, cada vez, una menos: $${Array.from({ length: n }, (_, i) => n - i).join(L` \times `)} = ${rep}$. Es el número de permutaciones, $${n}!$.` };
  },
  'con.podio'() {
    const n = R.ent(4, 9), rep = n * (n - 1) * (n - 2);
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [n ** 3, 'Así, una misma persona podría ganar varias medallas.'], [rep / 6, 'Así no se tiene en cuenta el orden, pero no es lo mismo ganar el oro que el bronce.'], [3 * n, 'Se multiplicó el número de ciclistas por el de medallas. Hay que multiplicar las opciones para cada medalla.'], [n * (n - 1), 'Faltó la medalla de bronce.'], [n + (n - 1) + (n - 2), 'Se sumaron las opciones. Hay que multiplicarlas.']),
    q: `En una carrera participan ${n} ciclistas y no hay empates. ¿De cuántas maneras diferentes se pueden repartir las medallas de oro, plata y bronce?`, e: L`Hay $${n}$ opciones para el oro, $${n - 1}$ para la plata y $${n - 2}$ para el bronce: $${n} \times ${n - 1} \times ${n - 2} = ${rep}$. El orden importa.` };
  },
  'con.parejas'() {
    const n = R.ent(4, 10), rep = n * (n - 1) / 2, juego = R.vrai();
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [n * (n - 1), juego ? 'Cada partido se contó dos veces: A contra B y B contra A son el mismo partido.' : 'Cada pareja se contó dos veces: elegir a Ana y a Luis es lo mismo que elegir a Luis y a Ana.'], [n * n, juego ? 'Un equipo no juega contra sí mismo, y cada partido se contó dos veces.' : 'No se puede elegir dos veces a la misma persona, y cada pareja se contó dos veces.'], [2 * n, 'Se multiplicó por 2. Piensa cuántas parejas forma cada uno con los demás.'], [n - 1, juego ? 'Esos son los partidos de un solo equipo.' : 'Esas son las parejas de una sola persona.'], n % 2 === 0 && [n / 2, juego ? 'Esos son los partidos de una sola fecha.' : 'Así cada persona estaría en una sola pareja. Se trata de contar todas las parejas posibles.']),
    q: juego ? `En un torneo intercolegiado hay ${n} equipos y cada uno juega una sola vez contra cada uno de los demás. ¿Cuántos partidos se juegan en total?` : `En un grupo de ${n} estudiantes se eligen dos representantes, con las mismas funciones. ¿Cuántas parejas diferentes se pueden formar?`, e: L`Cada uno se puede emparejar con $${n - 1}$. Así se obtienen $${n} \times ${n - 1} = ${n * (n - 1)}$, pero cada pareja se cuenta dos veces: $${n * (n - 1)} \div 2 = ${rep}$. El orden no importa: es una combinación.` };
  },
  'con.pares'() {
    const n = R.ent(4, 7), rp = R.vrai(), p = Math.floor(n / 2), rep = rp ? p * n : p * (n - 1), dig = Array.from({ length: n }, (_, i) => i + 1).join(', ').replace(/, (\d)$/, ' y $1');
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [rp ? n * n : n * (n - 1), 'Esos son todos los números de dos cifras que se pueden formar, pares e impares.'], [rp ? p * (n - 1) : p * n, rp ? 'Esa sería la respuesta si no se pudieran repetir cifras.' : 'Esa sería la respuesta si se pudieran repetir cifras.'], [p * p, 'Para que el número sea par, basta con que lo sea la última cifra: la primera puede ser impar.'], [p, 'Esas son solo las opciones para la última cifra.'], [p + n, 'Se sumaron las opciones. Hay que multiplicarlas.'], [(n - p) * n, 'Esos son los números impares.']),
    q: `Con los dígitos ${dig} se forman números de dos cifras. ${rp ? 'Las cifras se pueden repetir.' : 'Las cifras no se pueden repetir.'} ¿Cuántos de esos números son pares?`, e: L`Se empieza por la condición: la última cifra debe ser par, y hay $${p}$ opciones. Para la primera cifra ${rp ? L`hay $${n}$ opciones` : L`quedan $${n - 1}$ opciones`}: $${p} \times ${rp ? n : n - 1} = ${rep}$.` };
  },
  'con.espacio'() {
    const m = R.ent(1, 3), d = R.vrai(), rep = 2 ** m * (d ? 6 : 4), c = d ? 6 : 4, cosa = d ? 'un dado de seis caras' : 'una ruleta con cuatro colores';
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [2 * m + c, 'Se sumaron los resultados de cada experimento. Cada resultado de uno se combina con cada resultado de los otros: se multiplican.'], [2 * m * c, L`Con $${m}$ monedas no hay $${2 * m}$ resultados, sino $${Array(m).fill(2).join(L` \times `)} = ${2 ** m}$.`], [2 ** m + c, 'Los resultados de las monedas y los del otro experimento se combinan: se multiplican, no se suman.'], [m * c, 'Cada moneda tiene dos resultados posibles: cara o sello.'], [c, `Esos son solo los resultados ${d ? 'del dado' : 'de la ruleta'}.`], [c * c, 'Una moneda solo tiene dos resultados posibles.']),
    q: `Se ${pl(m, 'lanza una moneda', `lanzan ${m} monedas distintas`)} y se ${d ? 'lanza' : 'hace girar'} ${cosa}. ¿Cuántos resultados tiene el espacio muestral?`, e: L`Cada moneda tiene $2$ resultados y ${d ? 'el dado' : 'la ruleta'}, $${c}$. En un diagrama de árbol, las ramas se multiplican: $${[...Array(m).fill(2), c].join(L` \times `)} = ${rep}$.` };
  },
  'con.comite'() {
    const n = R.ent(5, 8), t = n * (n - 1) * (n - 2), rep = t / 6;
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [t, L`Así se cuentan los comités en orden. Un mismo comité de tres personas aparece $3 \times 2 \times 1 = 6$ veces.`], [n * (n - 1) / 2, 'Ese es el número de parejas. El comité tiene tres personas.'], [t / 3, L`Un mismo comité no se repite $3$ veces, sino $6$: son las maneras de ordenar a tres personas.`], [t / 2, L`Un mismo comité no se repite $2$ veces, sino $6$: son las maneras de ordenar a tres personas.`], [3 * n, 'Se multiplicó el número de personas por el tamaño del comité.'], [n ** 3, 'Así se podría elegir varias veces a la misma persona, y además se cuenta el orden.']),
    q: `De un grupo de ${n} estudiantes se va a elegir un comité ambiental de 3 personas, todas con las mismas funciones. ¿Cuántos comités diferentes se pueden formar?`, e: L`Si el orden importara, habría $${n} \times ${n - 1} \times ${n - 2} = ${t}$ maneras. Cada comité se contó $3 \times 2 \times 1 = 6$ veces, una por cada orden posible. Entonces hay $${t} \div 6 = ${rep}$ comités.` };
  },

  /* =========== PROBABILIDAD =========== */
  'pro.balotas'() {
    const n = [R.ent(1, 9), R.ent(1, 9), R.ent(1, 9)], i = R.ent(0, 2), T = somme(n), k = n[i], rep = new Q(k, T), C = ['roja', 'azul', 'verde'], P = ['rojas', 'azules', 'verdes'], b = n.map((x, j) => `${x} ${pl(x, C[j], P[j])}`);
    return { type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
      [new Q(k, T - k), L`Se compararon las balotas ${P[i]} con las demás. La probabilidad compara con el total, $${T}$.`], [new Q(1, 3), 'Hay tres colores, pero no todos tienen la misma cantidad de balotas.'], [new Q(T - k, T), `Esa es la probabilidad de que la balota no sea ${C[i]}.`], [new Q(1, T), `Esa es la probabilidad de sacar una balota en particular. Hay que contar todas las ${P[i]}.`], [k, L`Ese es el número de casos favorables. Una probabilidad está entre $0$ y $1$: falta dividir entre el total.`]),
    q: `Una bolsa contiene balotas del mismo tamaño: ${b[0]}, ${b[1]} y ${b[2]}. Se saca una al azar. ¿Cuál es la probabilidad de que sea ${C[i]}?`, e: L`Hay $${n.join(' + ')} = ${T}$ balotas y $${k}$ ${pl(k, 'es', 'son')} ${pl(k, C[i], P[i])}. La probabilidad es $${reduc(k, T)}$.` };
  },
  'pro.complemento'() {
    const p = R.choix([15, 20, 30, 35, 40, 45, 60, 65, 70, 80, 85]), rep = 100 - p;
    return { type: 'num', rep: new Q(rep, 100), forme: 'libre', pieges: fautes(new Q(rep, 100),
      [new Q(p, 100), 'Esa es la probabilidad de que llueva.'], [new Q(100 - p), L`Las probabilidades de un evento y de su complemento suman $1$, no $100$: aquí no están escritas como porcentajes.`], [new Q(p - 100, 100), 'La resta está al revés: una probabilidad nunca es negativa.'], [new Q(1, 2), 'Hay dos posibilidades, pero no tienen por qué ser igual de probables.'], [new Q(100, p), 'Ese es el inverso. El complemento se obtiene restando.'], [new Q(100 + p, 100), 'Una probabilidad nunca es mayor que 1.']),
    q: L`Según el pronóstico, la probabilidad de que mañana llueva en el Valle de Aburrá es $${tq(new Q(p, 100), 'dec')}$. ¿Cuál es la probabilidad de que no llueva?`, e: L`«Llueve» y «no llueve» son eventos complementarios: sus probabilidades suman $1$. Entonces $1 - ${tq(new Q(p, 100), 'dec')} = ${tq(new Q(rep, 100), 'dec')}$.` };
  },
  'pro.union'() {
    const n = [R.ent(2, 8), R.ent(2, 8), R.ent(2, 8)], T = somme(n), k = n[0] + n[1], rep = new Q(k, T);
    return { type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
      [new Q(n[0] * n[1], T * T), 'Se multiplicaron las probabilidades. Se hace una sola extracción y basta con que ocurra uno de los dos eventos: se suman.'], [new Q(n[0], T), 'Esa es solo la probabilidad de que sea de lulo. También sirven las de mora.'], [new Q(n[1], T), 'Esa es solo la probabilidad de que sea de mora. También sirven las de lulo.'], [new Q(n[2], T), 'Esa es la probabilidad del complemento: que sea de maracuyá.'], [new Q(2, 3), 'Son dos de los tres sabores, pero no todos tienen la misma cantidad de paletas.'], [new Q(k, 2 * T), 'Al sumar fracciones con el mismo denominador, el denominador no cambia.']),
    q: `Una nevera contiene ${n[0]} paletas de lulo, ${n[1]} de mora y ${n[2]} de maracuyá. Se saca una sin mirar. ¿Cuál es la probabilidad de que sea de lulo o de mora?`, e: L`Una paleta no puede ser de los dos sabores a la vez: los eventos son mutuamente excluyentes y sus probabilidades se suman. $\dfrac{${n[0]}}{${T}} + \dfrac{${n[1]}}{${T}} = ${reduc(k, T)}$.` };
  },
  'pro.reemplazo'() {
    const T = R.choix([4, 5, 6, 8, 10]); let r; do { r = R.ent(2, T - 1); } while (2 * r === T);
    const rep = new Q(r * r, T * T);
    return { type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
      [new Q(r * (r - 1), T * (T - 1)), 'Esa sería la respuesta si no se devolviera la primera balota. Aquí sí se devuelve: la segunda extracción se hace en las mismas condiciones.'], [new Q(r, T), 'Esa es la probabilidad de sacar una balota roja en una sola extracción.'], [new Q(2 * r, T), 'Se sumaron las probabilidades. Que ocurra dos veces es más difícil que una: se multiplican.'], [new Q((T - r) ** 2, T * T), 'Esa es la probabilidad de no sacar ninguna roja.'], [new Q(2 * r, T * T), L`Las parejas de balotas rojas son $${r} \times ${r}$, no $${r} + ${r}$.`]),
    q: `Una bolsa contiene ${T} balotas del mismo tamaño y ${r} de ellas son rojas. Se saca una balota al azar, se devuelve a la bolsa y se saca otra. ¿Cuál es la probabilidad de que las dos sean rojas?`, e: L`Como la primera balota se devuelve, la probabilidad de sacar roja es la misma en las dos extracciones. Los eventos son independientes: $\dfrac{${r}}{${T}} \times \dfrac{${r}}{${T}} = ${reduc(r * r, T * T)}$.` };
  },
  'pro.sinreemplazo'() {
    const T = R.choix([4, 5, 6, 8, 10]), r = R.ent(2, T - 1), rep = new Q(r * (r - 1), T * (T - 1));
    return { type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
      [new Q(r * r, T * T), 'Esa sería la respuesta si se devolviera la primera ficha. Aquí no se devuelve: para la segunda extracción queda una ficha menos.'], [new Q(r * (r - 1), T * T), L`Para la segunda extracción no quedan $${T}$ fichas, sino $${T - 1}$.`], [new Q(r * r, T * (T - 1)), L`Si la primera ficha fue blanca, ya no quedan $${r}$ blancas, sino $${r - 1}$.`], [new Q(r, T), 'Esa es la probabilidad de sacar una ficha blanca en una sola extracción.'], [new Q(r - 1, T - 1), 'Esa es la probabilidad de la segunda extracción, si la primera fue blanca. Falta multiplicar por la de la primera.'], [new Q(2, T), 'No basta con dividir las dos fichas entre el total: cada extracción tiene su probabilidad.']),
    q: `Una caja contiene ${T} fichas del mismo tamaño y ${r} de ellas son blancas. Se sacan al azar dos fichas, una tras otra, sin devolver la primera. ¿Cuál es la probabilidad de que las dos sean blancas?`, e: L`Primera extracción: $\dfrac{${r}}{${T}}$. Si salió blanca, ${r === 2 ? "queda" : "quedan"} $${r - 1}$ ${pl(r - 1, 'blanca')} entre $${T - 1}$ fichas. Se multiplica por las ramas del árbol: $\dfrac{${r}}{${T}} \times \dfrac{${r - 1}}{${T - 1}} = ${reduc(r * (r - 1), T * (T - 1))}$.` };
  },
  'pro.cantidad'() {
    const d = R.choix([3, 4, 5, 6, 8]); let p; do { p = R.ent(1, d - 1); } while (pgcdN(p, d) !== 1 || 2 * p === d);
    const k = R.ent(3, 8), T = d * k, rep = p * k;
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [T - rep, 'Esas son las boletas que no tienen premio.'], [k, L`Eso es $\dfrac{1}{${d}}$ de las boletas.`], [p, L`$\dfrac{${p}}{${d}}$ no quiere decir que haya ${p} ${pl(p, 'boleta premiada', 'boletas premiadas')}: son ${p} de cada ${d}, y hay ${T}.`], [new Q(T, p), 'Se dividió entre el numerador. Hay que calcular la fracción del total.'], [T - d, 'Se restó el denominador. Hay que calcular la fracción del total.'], [T * d, 'No puede haber más boletas premiadas que boletas.']),
    q: L`Para una rifa se vendieron ${T} boletas. Al escoger una al azar, la probabilidad de que tenga premio es $\dfrac{${p}}{${d}}$. ¿Cuántas boletas tienen premio?`, e: L`Las boletas premiadas son $\dfrac{${p}}{${d}}$ del total: $\dfrac{${p}}{${d}} \times ${T} = ${rep}$. Comprobación: $\dfrac{${rep}}{${T}} = \dfrac{${p}}{${d}}$.` };
  },
  'pro.frecuencia'() {
    const n = R.choix([20, 25, 40, 50]), a = R.choix([3, 4, 5, 6, 8, 10]), N = n * a; let k; do { k = R.ent(Math.floor(n / 4), Math.floor(3 * n / 4)); } while (2 * k === n);
    const rep = k * a;
    return { type: 'num', rep: new Q(rep), forme: 'entier', pieges: fautes(rep,
      [N / 2, 'Hay dos resultados posibles, pero el experimento muestra que no son igual de probables.'], [N - rep, 'Esas son las veces que se espera que no caiga con la punta hacia arriba.'], [N - n + k, 'Se sumó la diferencia. Lo que se conserva es la proporción, no la diferencia.'], [k, 'Ese es el resultado de los primeros lanzamientos. Ahora hay más.'], [k + a, L`El número de lanzamientos se multiplicó por $${a}$: aquí también hay que multiplicar, no sumar.`]),
    q: `Al lanzar ${n} veces una tachuela, cayó ${k} veces con la punta hacia arriba. Si se lanza ${N} veces, ¿cuántas veces se espera que caiga así?`, e: L`Con los datos del experimento, la probabilidad se estima en $${reduc(k, n)}$. En $${N}$ lanzamientos se esperan unas $\dfrac{${k}}{${n}} \times ${N} = ${rep}$ veces. Es una estimación: el resultado real puede variar un poco.` };
  },
  'pro.dados'() {
    const s = R.choix([3, 4, 5, 6, 8, 9, 10, 11]), k = 6 - Math.abs(7 - s), rep = new Q(k, 36), par = []; for (let i = 1; i < 7; i++) if (s - i > 0 && s - i < 7) par.push(L`(${i}, ${s - i})`);
    return { type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
      [new Q(1, 11), 'Hay once sumas posibles, de 2 a 12, pero no son igual de probables.'], [new Q(k, 12), L`Con dos dados no hay $12$ resultados, sino $6 \times 6 = 36$ parejas.`], [new Q(Math.ceil(k / 2), 36), 'Las parejas (1, 2) y (2, 1) son resultados distintos: el primer dado no es el segundo.'], [new Q(1, 36), 'Esa es la probabilidad de una sola pareja. Hay que contarlas todas.'], [new Q(s, 36), 'El numerador es el número de parejas que dan esa suma, no la suma misma.'], [new Q(1, 6), 'Esa es la probabilidad de una cara de un solo dado.']),
    q: `Se lanzan dos dados de seis caras y se suman los puntos. ¿Cuál es la probabilidad de que la suma sea ${s}?`, e: L`Hay $6 \times 6 = 36$ parejas igualmente probables. Suman $${s}$ las parejas ${par.map(x => `$${x}$`).join(', ')}: son $${k}$. La probabilidad es $${reduc(k, 36)}$.` };
  },
  'pro.alguna'() {
    const T = R.choix([4, 5, 6, 8, 10]); let r; do { r = R.ent(1, T - 2); } while (2 * r === T);
    const b = T - r, rep = new Q(T * (T - 1) - b * (b - 1), T * (T - 1));
    return { type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
      [new Q(b * (b - 1), T * (T - 1)), 'Esa es la probabilidad del complemento: no sacar ninguna roja.'], [new Q(2 * r, T), 'Se sumaron las probabilidades de las dos extracciones, pero así se cuenta dos veces el caso en que ambas son rojas.'], [new Q(T * T - b * b, T * T), 'Esa sería la respuesta si se devolviera la primera balota.'], [new Q(r * (r - 1), T * (T - 1)), 'Esa es la probabilidad de que las dos sean rojas. «Al menos una» también incluye el caso de una sola.'], [new Q(2 * r * b, T * (T - 1)), 'Esa es la probabilidad de sacar exactamente una roja. «Al menos una» también incluye el caso de dos.'], [new Q(r, T), 'Esa es la probabilidad de sacar una roja en una sola extracción.']),
    q: `Una bolsa contiene ${T} balotas del mismo tamaño: ${r} ${pl(r, 'roja')} y ${b} negras. Se sacan dos al azar, sin devolver la primera. ¿Cuál es la probabilidad de sacar al menos una roja?`, e: L`Es más fácil calcular el complemento, «ninguna roja»: $\dfrac{${b}}{${T}} \times \dfrac{${b - 1}}{${T - 1}} = ${reduc(b * (b - 1), T * (T - 1))}$. Entonces la probabilidad pedida es $1 - ${Fr(new Q(b * (b - 1), T * (T - 1)))} = ${Fr(rep)}$.` };
  }
};

/* Noms affichés dans le suivi et les révisions. */
const NOMS_GEN = {
  'rep.tabla': 'Leer una tabla de frecuencias', 'rep.barras': 'Leer un diagrama de barras', 'rep.circular': 'Leer una gráfica circular', 'rep.sector': 'Construir una gráfica circular', 'rep.intervalos': 'Datos agrupados en intervalos', 'rep.afirmacion': 'Evaluar afirmaciones sobre una gráfica', 'rep.doble': 'Tablas de doble entrada',
  'med.promedio': 'Promedio', 'med.mediana': 'Mediana', 'med.moda': 'Moda', 'med.rango': 'Rango', 'med.tabla': 'Promedio en una tabla de frecuencias', 'med.caja': 'Diagrama de caja', 'med.falta': 'Encontrar un dato a partir del promedio', 'med.agrupados': 'Promedio de datos agrupados', 'med.grupos': 'Promedio de dos grupos',
  'con.menu': 'Principio multiplicativo', 'con.clave': 'Claves con y sin repetición', 'con.fila': 'Permutaciones', 'con.podio': 'Repartir puestos', 'con.parejas': 'Combinaciones de dos', 'con.pares': 'Contar con una condición', 'con.espacio': 'Tamaño del espacio muestral', 'con.comite': 'Combinaciones de tres',
  'pro.balotas': 'Probabilidad de un evento', 'pro.complemento': 'Evento complementario', 'pro.union': 'Eventos mutuamente excluyentes', 'pro.reemplazo': 'Extracciones con reemplazo', 'pro.sinreemplazo': 'Extracciones sin reemplazo', 'pro.cantidad': 'Encontrar una cantidad a partir de una probabilidad', 'pro.frecuencia': 'Probabilidad experimental', 'pro.dados': 'Suma de dos dados', 'pro.alguna': 'Probabilidad de «al menos una»'
};
