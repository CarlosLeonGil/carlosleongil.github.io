/* =====================================================================
   ÉDITION COLOMBIENNE · « Números y variación » (3/3) : fonctions linéaires, exponentielles et quadratiques
   ---------------------------------------------------------------------
   Suite de generateurs-numeros.js (Dec, Pa, pol, PLANO, recta, curva) et de generateurs-ecuaciones.js (mas, parOrd). Le guide Saber 9 (Icfes, 2025)
   demande de relier énoncé, table, graphique et équation pour ces trois familles de fonctions.
   Loi « 1 °C de moins tous les 300 m environ » (lin.caldas) et croissance du buchón (exp.duplica) : sources dans saber-9/mondes.js.
   ===================================================================== */
const PAREJA = '<span class="g-par">(</span>[[0]]<span class="g-par">,</span>[[1]]<span class="g-par">)</span>';
/* Cadre plus haut que bas, pour les exponentielles. */
const PLANO_ALTO = { x: { min: -5, max: 5, pas: 1, ecrit: 1 }, y: { min: -1, max: 7, pas: 1, ecrit: 1 } };
/* (x - 3), (x + 3) ou x si h = 0 ; puis a(x - h)² + k. */
const canonica = (a, h, k) => `${a === 1 ? '' : a === -1 ? '-' : a}${h ? `(${pol([1, -h])})` : 'x'}^2${mas(k)}`;

Object.assign(GEN, {
  /* =========== FUNCIÓN LINEAL Y AFÍN =========== */
  'lin.valor'() {
    let a, b, k, rep; do { a = R.nz(-6, 7); b = R.nz(-9, 12); k = R.nz(-6, 7); rep = a * k + b; } while (Math.abs(a) === 1 || k === 1 || rep === 0 || rep === k);
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', q: L`Sea $f(x) = ${pol([a, b])}$. ¿Cuánto vale $f(${k})$?`, pieges: fautes(rep,
        [a * (k + b), L`Se sumó $${b}$ antes de multiplicar. Primero se multiplica $${a}$ por $${k}$.`], [a + k + b, L`Se sumó $${a}$ con $${k}$. En $${pol([a, 0])}$ hay una multiplicación.`], [-a * k + b, L`Revisa el signo: $${a} \times ${Pa(k)} = ${a * k}$.`],
        [a * k, L`Falta ${b > 0 ? L`sumar $${b}$` : L`restar $${-b}$`}.`], [a * k - b, L`El último signo está al revés: hay que ${b > 0 ? L`sumar $${b}$` : L`restar $${-b}$`}.`], [new Q(k - b, a), L`Se resolvió la ecuación $f(x) = ${k}$. Aquí, $${k}$ es el valor de $x$.`]),
      e: L`Se reemplaza $x$ por $${k}$: $${a} \times ${Pa(k)}${mas(b)} = ${a * k}${mas(b)} = ${rep}$.`
    };
  },
  'lin.pendiente'() {
    let p, q, x1, y1, b; do { [p, q] = R.choix([[2, 1], [3, 1], [1, 2], [3, 2], [2, 3], [1, 3], [3, 4], [4, 3], [1, 4]]); if (R.vrai(.45)) p = -p; x1 = R.ent(-4, 4 - q); y1 = R.ent(-3, 3); b = new Q(y1).moins(new Q(p * x1, q)); } while (Math.abs(y1 + p) > 4 || Math.abs(b.v) >= 4 || x1 * (x1 + q) === 0);
    const x2 = x1 + q, y2 = y1 + p, rep = new Q(p, q), sube = p > 0;
    return {
      type: 'num', rep, forme: 'libre', ecr: 'frac', fig: { nom: 'repere', ...PLANO, courbes: [recta(p / q, b.v)], points: { A: [x1, y1], B: [x2, y2] } }, q: '¿Cuál es la pendiente de esta recta?', pieges: fautes(rep,
        [rep.neg(), sube ? 'De izquierda a derecha, la recta sube: su pendiente es positiva.' : 'De izquierda a derecha, la recta baja: su pendiente es negativa.'], [new Q(q, p), 'La división está al revés: la pendiente es lo que cambia $y$ dividido entre lo que cambia $x$.'], [b, 'Ese es el valor de $y$ donde la recta corta el eje vertical.'],
        [new Q(-q, p), 'La división está al revés, y el signo también.'], [p, L`Eso es lo que cambia $y$ entre A y B. Falta dividir entre lo que cambia $x$.`], [q, L`Eso es lo que cambia $x$ entre A y B.`]),
      e: L`De A a B, $x$ aumenta $${q}$, mientras que $y$ ${sube ? 'aumenta' : 'disminuye'} $${Math.abs(p)}$. La pendiente es el cociente entre los dos cambios: $\dfrac{${y2} - ${Pa(y1)}}{${x2} - ${Pa(x1)}} = \dfrac{${p}}{${q}}${q === 1 ? ` = ${p}` : ''}$.`
    };
  },
  'lin.recta'() {
    let a, b; do { a = R.nz(-3, 3); b = R.nz(-3, 3); } while (Math.abs(a) === Math.abs(b) || recta(a, b).n.length < 2); const f = (m, n) => `y = ${pol([m, n])}`;
    return {
      type: 'qcm', fig: { nom: 'repere', ...PLANO, courbes: [recta(a, b)] }, q: '¿Cuál es la ecuación de esta recta?', o: [f(a, b), f(-a, b), f(a, -b), f(b, a)].map(t => `$${t}$`),
      pieges: ['', L`Esa recta ${a > 0 ? 'bajaría' : 'subiría'} de izquierda a derecha, y la de la figura ${a > 0 ? 'sube' : 'baja'}: revisa el signo de la pendiente.`, L`Esa recta cortaría el eje $y$ en $${-b}$. La de la figura lo corta en $${b}$.`, L`Los dos números están intercambiados: el que multiplica a $x$ es la pendiente, y el otro es el valor de $y$ cuando $x = 0$.`],
      e: L`La recta corta el eje $y$ en $${b}$: ese es el término independiente. Cuando $x$ aumenta $1$, $y$ ${a > 0 ? 'aumenta' : 'disminuye'} $${Math.abs(a)}$: la pendiente es $${a}$. La ecuación es $${f(a, b)}$.`
    };
  },
  'lin.tabla'() {
    let a, b; do { a = R.nz(-4, 5); b = R.nz(-7, 9); } while (a === b || Math.abs(a) === 1 || a === -b); const x = R.choix([[-1, 0, 1, 2], [-2, 0, 1, 3], [0, 1, 2, 4], [-1, 0, 2, 3]]), f = v => a * v + b, F = (m, n) => `f(x) = ${pol([m, n])}`;
    const ops = [[a, b], [b, a], [a, -b], [1, b]], falla = ([m, n]) => { const v = x.find(t => m * t + n !== f(t)); return L`Para $x = ${v}$, esa función da $${m * v + n}$, y en la tabla está $${f(v)}$.`; };
    return {
      type: 'qcm', q: L`¿Cuál función corresponde a esta tabla?${tabla([['$x$', ...x.map(v => `$${v}$`)], ['$f(x)$', ...x.map(v => `$${f(v)}$`)]])}`, o: ops.map(o => `$${F(...o)}$`), pieges: ['', ...ops.slice(1).map(falla)],
      e: L`Para $x = 0$ se lee $f(0) = ${b}$. Entre $x = 0$ y $x = 1$, el valor cambia ${x.includes(1) ? L`de $${b}$ a $${f(1)}$` : L`$${a}$, porque entre $x = 0$ y $x = 2$ cambia $${2 * a}$`}: la pendiente es $${a}$. Entonces, $${F(a, b)}$.`
    };
  },
  'lin.modelo'() {
    const C = R.choix([
      () => { const a = 100 * R.ent(8, 14), b = 100 * R.ent(38, 52); return [L`Un taxi cobra $${tq(b)}$ pesos al arrancar y $${tq(a)}$ pesos por cada kilómetro.`, 'el precio $y$, en pesos, de una carrera de $x$ kilómetros', a, b, 'el valor de arranque se paga una sola vez', 'por kilómetro']; },
      () => { const a = 10000 * R.ent(6, 12), b = 10000 * R.ent(15, 30); return [L`Por alquilar una chiva se pagan $${tq(b)}$ pesos fijos y $${tq(a)}$ pesos por cada hora.`, 'el precio $y$, en pesos, de un alquiler de $x$ horas', a, b, 'el valor fijo se paga una sola vez', 'por hora']; },
      () => { const a = 1000 * R.ent(2, 6), b = 10000 * R.ent(2, 5); return [L`Un café internet cobra una inscripción de $${tq(b)}$ pesos y $${tq(a)}$ pesos por cada hora de uso.`, 'el valor total $y$, en pesos, después de $x$ horas', a, b, 'la inscripción se paga una sola vez', 'por hora']; },
      () => { const a = -5 * R.ent(3, 9), b = 100 * R.ent(4, 9); return [L`Un tanque tiene $${tq(b)}$ litros de agua. Al abrir la llave, pierde $${-a}$ litros por minuto.`, 'la cantidad de agua $y$, en litros, después de $x$ minutos', a, b, 'al comienzo está la cantidad inicial', 'por minuto']; }
    ])(), [intro, que, a, b, fijo, por] = C, baja = a < 0, f = (m, n) => `y = ${pol([m, n])}`;
    return {
      type: 'qcm', q: `${intro} ¿Cuál función da ${que}?`, o: (baja ? [L`y = ${tq(b)} - ${-a}x`, L`y = ${tq(b)} + ${-a}x`, L`y = ${-a}x - ${tq(b)}`, L`y = ${-a} - ${tq(b)}x`] : [f(a, b), f(b, a), f(a + b, 0), f(a, -b)]).map(t => `$${t}$`),
      pieges: baja ? ['', 'Con esa función, la cantidad de agua aumentaría.', L`La resta está al revés: con $x = 0$ daría una cantidad negativa.`, L`Los números están intercambiados: lo que cambia cada minuto es $${-a}$ litros.`]
        : ['', L`Los números están intercambiados: el que multiplica a $x$ es el valor ${por}.`, L`Así se pagaría todo ${por}. Pero ${fijo}.`, L`El valor fijo se suma. Con $x = 0$, el total no puede ser negativo.`],
      e: L`Cuando $x = 0$, $y = ${tq(b)}$: ${fijo}. Por cada unidad de $x$, $y$ ${baja ? 'disminuye' : 'aumenta'} $${tq(Math.abs(a))}$: esa es la pendiente${baja ? L`, $${a}$` : ''}. Entonces, $${baja ? L`y = ${tq(b)} - ${-a}x` : f(a, b)}$.`
    };
  },
  'lin.corte'() {
    let a, b, rep; do { a = R.nz(-6, 8); b = R.nz(-12, 12); rep = new Q(-b, a); } while (Math.abs(a) === 1 || (!rep.entier && R.vrai(.6)) || rep.d > 6n || Math.abs(a) === Math.abs(b));
    return {
      type: 'num', rep, forme: 'libre', ecr: 'frac', q: L`¿Para qué valor de $x$ la recta $y = ${pol([a, b])}$ corta el eje $x$?`, pieges: fautes(rep,
        [b, L`Ese es el valor de $y$ donde la recta corta el eje $y$. En el eje $x$, lo que vale cero es $y$.`], [rep.neg(), L`Revisa el signo: de $${pol([a, b])} = 0$ se obtiene $${pol([a, 0])} = ${-b}$.`], [-b, L`Falta dividir entre $${a}$.`], [new Q(-a, b), 'La división está al revés: se divide entre el número que multiplica a $x$.'], [a, 'Esa es la pendiente de la recta.']),
      e: L`En el eje $x$, el valor de $y$ es cero. Se resuelve $${pol([a, b])} = 0$: $${pol([a, 0])} = ${-b}$, luego $x = ${reducS(-b, a)}$.`
    };
  },
  'lin.caldas'() {
    const T = R.ent(83, 97), h = 300 * (100 - T), intro = L`A nivel del mar, el agua hierve a $100$ °C. Al subir, hierve a menos temperatura: en promedio, $1$ °C menos por cada $300$ m de altitud.`;
    if (R.vrai()) return {
      type: 'num', rep: new Q(h), forme: 'entier', unite: 'm', q: L`${intro} Una viajera calienta agua en la montaña, y hierve a $${T}$ °C. ¿A qué altitud está, aproximadamente?`, pieges: fautes(h,
        [100 - T, 'Esa es la diferencia de temperatura, en grados. Falta convertirla en metros.'], [300 * T, L`Se multiplicó $300$ por la temperatura. Lo que cuenta son los grados que faltan para $100$.`], [new Q(300, 100 - T), L`Cada grado corresponde a $300$ m: se multiplica, no se divide.`], [100 * (100 - T), L`Cada grado de menos corresponde a $300$ m, no a $100$ m.`], [300, 'Eso es lo que hay que subir para perder un solo grado.']),
      e: L`Faltan $100 - ${T} = ${100 - T}$ grados para llegar a $100$ °C. Cada grado corresponde a $300$ m: $${100 - T} \times 300 = ${tq(h)}$ m. Así, el sabio Caldas medía la altura de las montañas con un termómetro.`
    };
    return {
      type: 'num', rep: new Q(T), forme: 'entier', unite: '°C', q: L`${intro} ¿A qué temperatura hierve, aproximadamente, a $${tq(h)}$ m de altitud?`, pieges: fautes(T,
        [100 - T, L`Eso es lo que disminuye la temperatura. Falta restarlo de $100$.`], [200 - T, 'La temperatura disminuye al subir: se resta, no se suma.'], [new Q(100 - h / 100), L`Se quitó $1$ °C por cada $100$ m. Es por cada $300$ m.`], [T - 1, 'Se contó un grado de más: revisa la división entre $300$.'], [100 - Math.floor(h / 1000), L`Se quitó $1$ °C por cada kilómetro. Es por cada $300$ m.`]),
      e: L`Se cuenta cuántas veces cabe $300$ en $${tq(h)}$: $${tq(h)} \div 300 = ${100 - T}$. La temperatura disminuye $${100 - T}$ °C: $100 - ${100 - T} = ${T}$ °C. En función de la altitud $h$: $T = 100 - \dfrac{h}{300}$.`
    };
  },
  'lin.subida'() {
    let m, x2, y1; const X = { min: 0, max: 80, pas: 10, ecrit: 2, titre: 'Distancia recorrida (km)' }, Y = { min: 0, max: 4000, pas: 500, ecrit: 2, titre: 'Altitud (m)' };
    do { m = 5 * R.ent(3, 10); x2 = 10 * R.ent(4, 8); y1 = 500 * R.ent(1, 4); } while ((y1 + m * x2) % 500 || y1 + m * x2 > 4000 || y1 + m * x2 - y1 < 1000);
    const y2 = y1 + m * x2, dy = y2 - y1;
    return {
      type: 'num', rep: new Q(m), forme: 'libre', unite: 'm por km', fig: { nom: 'repere', x: X, y: Y, courbes: [{ p: [[0, y1], [x2, y2]], droit: true, bouts: true }] }, q: 'La gráfica muestra la altitud de una chiva durante una subida. ¿Cuántos metros sube, en promedio, por cada kilómetro?', pieges: fautes(m,
        [new Q(y2, x2), L`Se dividió la altitud final entre la distancia. Pero la chiva no salió de $0$ m, sino de $${tq(y1)}$ m.`], [new Q(x2, dy), 'La división está al revés: se piden metros por cada kilómetro.'], [new Q(dy / 500, x2 / 10), L`Se contaron cuadros. Un cuadro vale $10$ km en horizontal y $500$ m en vertical.`], [dy, 'Eso es lo que sube en total. Falta dividir entre los kilómetros.'], [m * 10, L`Eso es lo que sube en $10$ km, un cuadro horizontal.`]),
      e: L`La chiva pasa de $${tq(y1)}$ m a $${tq(y2)}$ m: sube $${tq(y2)} - ${tq(y1)} = ${tq(dy)}$ m en $${x2}$ km. Entonces, $${tq(dy)} \div ${x2} = ${m}$ metros por kilómetro: es la pendiente de la recta.`
    };
  },
  'lin.dospuntos'() {
    let a, b, x1, x2; do { a = R.nz(-5, 5); b = R.nz(-9, 9); x1 = R.nz(-4, 3); x2 = R.nz(-2, 6); } while (x2 - x1 < 2 || Math.abs(a) === Math.abs(b) || Math.abs(a * x1 + b) > 20 || Math.abs(a * x2 + b) > 20 || a === 1); const y1 = a * x1 + b, y2 = a * x2 + b, A = (m, n) => `${m}*x${n < 0 ? '-' : '+'}${Math.abs(n)}`;
    return {
      type: 'expr', forme: 'reduite', rep: A(a, b), repTex: pol([a, b]), q: L`La recta que pasa por $A${parOrd(x1, y1)}$ y $B${parOrd(x2, y2)}$ tiene una ecuación de la forma $y = mx + b$. Escribe $mx + b$.`, pieges: fautes(A(a, b),
        [A(-a, y1 + a * x1), 'Revisa el signo de la pendiente: las dos restas se hacen en el mismo orden.'], [A(a, -b), 'La pendiente está bien. Revisa el signo del término independiente.'], [A(a, y1), L`La pendiente está bien. Pero $${y1}$ es el valor de $y$ cuando $x = ${x1}$, no cuando $x = 0$.`], [A(b, a), 'La pendiente y el término independiente están intercambiados.']),
      e: L`La pendiente es $\dfrac{${y2} - ${Pa(y1)}}{${x2} - ${Pa(x1)}} = \dfrac{${y2 - y1}}{${x2 - x1}} = ${a}$. Como la recta pasa por A, $${a} \times ${Pa(x1)} + b = ${y1}$, luego $b = ${b}$. La ecuación es $y = ${pol([a, b])}$.`
    };
  },
  'lin.tarifas'() {
    let x, a, b, c, d; do { x = R.ent(4, 15); a = 100 * R.ent(8, 12); c = a + 100 * R.ent(2, 5); d = 100 * R.ent(30, 45); b = d + (c - a) * x; } while (b > 9000); // A : b + ax ; B : d + cx
    return {
      type: 'num', rep: new Q(x), forme: 'entier', unite: 'km', q: L`Para una carrera, la empresa A cobra $${tq(b)}$ pesos fijos y $${tq(a)}$ pesos por kilómetro. La empresa B cobra $${tq(d)}$ pesos fijos y $${tq(c)}$ pesos por kilómetro. ¿Para cuántos kilómetros cobran lo mismo?`, pieges: fautes(x,
        [new Q(b - d, a + c), 'Se sumaron los precios por kilómetro. Lo que acerca los dos totales es su diferencia.'], [b - d, 'Esa es la diferencia entre los valores fijos, en pesos. Falta ver en cuántos kilómetros se recupera.'], [c - a, 'Esa es la diferencia por cada kilómetro, en pesos.'], [new Q(b + d, c - a), 'Se sumaron los valores fijos. Lo que hay que compensar es su diferencia.'], [new Q(b, a), 'Se dividió el valor fijo de A entre su precio por kilómetro. Hay que comparar las dos empresas.']),
      e: L`Se busca $x$ tal que $${tq(b)} + ${tq(a)}x = ${tq(d)} + ${tq(c)}x$. Entonces, $${tq(b)} - ${tq(d)} = ${tq(b - d)}$ y $${tq(c)} - ${tq(a)} = ${c - a}$: $${tq(b - d)} \div ${c - a} = ${x}$. Con menos kilómetros conviene B; con más, conviene A.`
    };
  },

  /* =========== FUNCIÓN EXPONENCIAL =========== */
  'exp.valor'() {
    let c, b, k; do { c = R.choix([2, 3, 4, 5, 6, 10]); b = R.choix([2, 2, 3, 3, 5, 10]); k = R.choix([-2, -1, 0, 2, 3, 3, 4]); } while (c === b || (b > 3 && k > 3) || c * b ** Math.abs(k) > 3000); const pot = new Q(b).puiss(k), rep = pot.fois(c);
    return {
      type: 'num', rep, forme: 'libre', ecr: 'frac', q: L`Sea $f(x) = ${c} \times ${b}^x$. ¿Cuánto vale $f(${k})$?`, pieges: fautes(rep,
        [new Q(c * b).puiss(k), L`Se multiplicó $${c}$ por $${b}$ antes de elevar. El exponente solo afecta al $${b}$.`], k === 0 ? [0, L`$${b}^0 = 1$, no $0$.`] : [c * b * k, L`$${b}^{${k}}$ no es $${b} \times ${Pa(k)}$: ${k > 0 ? L`es $${b}$ multiplicado $${k}$ veces` : L`es el inverso de $${b}^{${-k}}$`}.`], k !== 0 && [pot, L`Falta multiplicar por $${c}$.`],
        k < 0 && [-c * b ** -k, 'Un exponente negativo no vuelve negativo el resultado: indica un inverso.'], k < 0 && [c * b ** -k, L`Con exponente negativo se toma el inverso: $${b}^{${k}} = ${Fr(pot)}$.`], k === 0 && [c * b, L`$${b}^0 = 1$, no $${b}$.`], k > 0 && [c + b ** k, L`Entre $${c}$ y la potencia hay una multiplicación, no una suma.`]),
      e: L`Primero se calcula la potencia: $${b}^{${k}} = ${Fr(pot)}$. Luego se multiplica: $${c} \times ${Fr(pot)} = ${Fr(rep)}$.`
    };
  },
  'exp.duplica'() {
    const [T, u, un] = R.choix([[2, 'semanas', 'semana'], [3, 'semanas', 'semana'], [10, 'días', 'día'], [5, 'días', 'día']]), n = R.ent(3, 5), c = R.ent(3, 9), t = n * T, rep = c * 2 ** n;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: 'm²', q: L`El buchón de agua cubre $${c}$ m² de una laguna. La superficie cubierta se duplica cada $${T}$ ${u}. ¿Cuántos metros cuadrados cubrirá dentro de $${t}$ ${u}?`, pieges: fautes(rep,
        [2 * c * n, L`Se multiplicó por $2 \times ${n}$. Duplicar $${n}$ veces es multiplicar por $2^{${n}} = ${2 ** n}$.`], [c * 2 ** (n - 1), 'Falta una duplicación.'], [c * 2 ** (n + 1), 'Hay una duplicación de más.'], [2 * c, L`Eso es después de $${T}$ ${u}, una sola duplicación.`], [2 ** n, L`Falta multiplicar por la superficie inicial, $${c}$ m².`], [c * (n + 1), L`Se sumaron $${c}$ m² en cada período. Pero lo que crece se duplica también.`]),
      e: L`En $${t}$ ${u} hay $${t} \div ${T} = ${n}$ duplicaciones. La superficie se multiplica por $2^{${n}} = ${2 ** n}$: $${c} \times ${2 ** n} = ${rep}$ m².`
    };
  },
  'exp.modelo'() {
    const [b, verbo] = R.choix([[2, 'se duplica'], [3, 'se triplica'], [4, 'se cuadruplica']]), c = 10 * R.ent(2, 9) * R.choix([1, 10]), [intro, u, que] = R.choix([['En un cultivo hay', 'hora', 'bacterias'], ['En un criadero hay', 'mes', 'cachamas'], ['Un video tiene', 'día', 'vistas']]);
    return {
      type: 'qcm', q: L`${intro} $${c}$ ${que}. Ese número ${verbo} cada ${u}. ¿Cuál función da el número de ${que} después de $x$ ${u === 'mes' ? 'meses' : `${u}s`}?`, o: [L`f(x) = ${c} \times ${b}^x`, L`f(x) = ${b} \times ${c}^x`, `f(x) = ${c} + ${b}x`, `f(x) = ${c * b}x`].map(t => `$${t}$`),
      pieges: ['', L`Los números están intercambiados: con $x = 0$, esa función da $${b}$, y al comienzo hay $${c}$.`, L`Esa función suma $${b}$ cada vez. Aquí se multiplica por $${b}$.`, L`Con $x = 0$, esa función da $0$. Además, su crecimiento es lineal: siempre suma lo mismo.`],
      e: L`Al comienzo hay $${c}$. Cada ${u} se multiplica por $${b}$. Después de ${u === 'hora' ? 'una hora' : `un ${u}`} hay $${c} \times ${b}$; después de dos, $${c} \times ${b} \times ${b}$; después de $x$, $${c} \times ${b}^x$.`
    };
  },
  'exp.factor'() {
    const baja = R.vrai(), p = R.choix(baja ? [2, 3, 4, 5, 8, 10, 15, 20, 30] : [2, 4, 5, 6, 8, 10, 15, 20, 25]), rep = new Q(baja ? 100 - p : 100 + p, 100), algo = R.choix(baja ? ['El valor de una moto disminuye', 'La superficie de un nevado disminuye', 'La cantidad de peces de un río disminuye'] : ['La población de un municipio aumenta', 'El número de visitantes de un parque aumenta', 'El dinero de una cuenta de ahorros aumenta']);
    return {
      type: 'num', rep, forme: 'libre', q: L`${algo} un $${p}$ % cada año. ¿Por qué número se multiplica cada año?`, pieges: fautes(rep,
        [new Q(p, 100), baja ? L`Así se calcula solo lo que se pierde. Cada año queda el $${100 - p}$ %.` : L`Así se calcula solo el aumento. Falta contar el $100$ % que ya había.`], [new Q(baja ? 100 + p : 100 - p, 100), baja ? 'Con un factor mayor que $1$, la cantidad aumentaría.' : 'Con un factor menor que $1$, la cantidad disminuiría.'], [baja ? 100 - p : 100 + p, L`Falta dividir entre $100$: $${baja ? 100 - p : 100 + p}$ % es $${Dec(rep)}$.`],
        p < 10 ? [new Q(baja ? 10 - p : 10 + p, 10), L`$${p}$ % es $${Dec(new Q(p, 100))}$, no $${Dec(new Q(p, 10))}$.`] : [new Q(baja ? 1000 - p : 1000 + p, 1000), L`$${p}$ % es $${Dec(new Q(p, 100))}$, no $${Dec(new Q(p, 1000))}$.`], [p, L`Multiplicar por $${p}$ es mucho más que cambiar un $${p}$ %.`]),
      e: L`Cada año, la cantidad pasa del $100$ % al $${baja ? 100 - p : 100 + p}$ % de la anterior: $100 ${baja ? '-' : '+'} ${p} = ${baja ? 100 - p : 100 + p}$. Se multiplica por $\dfrac{${baja ? 100 - p : 100 + p}}{100} = ${Dec(rep)}$. Después de $x$ años, por $${Dec(rep)}^x$.`
    };
  },
  'exp.tabla'() {
    let c, b; do { c = R.ent(1, 6); b = R.choix([2, 3, 4, 5]); } while (c * b ** 3 > 400 || c === b || (c === 1 && b === 2)); const E = [0, 1, 2, 3].map(x => c * b ** x), d = c * b - c, l = [0, 1, 2, 3].map(x => c + d * x), k = R.choix([1, 2, 3].filter(n => n !== 2 * c)), s = [0, 1, 2, 3].map(x => c + k * x * x), q = [0, 1, 2, 3].map(x => 2 * c * b - x * c), fila = t => `$${t.join(L`;\ `)}$`;
    return {
      type: 'qcm', q: L`Cada lista da los valores de una función para $x = 0$, $x = 1$, $x = 2$ y $x = 3$. ¿Cuál puede ser la de una función exponencial?`, o: [E, l, s, q].map(fila),
      pieges: ['', L`Aquí siempre se suma $${d}$: es una función afín.`, L`Los aumentos son $${k}$, $${3 * k}$ y $${5 * k}$, pero no se multiplica siempre por el mismo número: $${s[1]} \div ${s[0]}$ y $${s[2]} \div ${s[1]}$ son distintos.`, L`Aquí siempre se resta $${c}$: es una función afín decreciente.`],
      e: L`En una función exponencial, al sumar $1$ a $x$ se multiplica siempre por el mismo número. Aquí: $${E[1]} \div ${E[0]} = ${E[2]} \div ${E[1]} = ${E[3]} \div ${E[2]} = ${b}$. La función es $f(x) = ${c === 1 ? '' : L`${c} \times `}${b}^x$.`
    };
  },
  'exp.grafica'() {
    const b = R.choix([2, 3]), crece = R.vrai(), f = x => (crece ? b ** x : b ** -x), inv = L`y = \left(\dfrac{1}{${b}}\right)^x`, dir = `y = ${b}^x`, fig = { nom: 'repere', ...PLANO_ALTO, courbes: [curva(f, PLANO_ALTO)] };
    return crece ? {
      type: 'qcm', fig, q: '¿Cuál función corresponde a esta gráfica?', o: [dir, inv, `y = x^${b}`, `y = ${b}x`].map(t => `$${t}$`),
      pieges: ['', L`Esa función decrece: para $x = 1$ vale $\dfrac{1}{${b}}$.`, L`Esa curva pasa por el origen, porque $0^${b} = 0$. La de la figura pasa por $(0, 1)$.`, 'Esa función se representa con una recta que pasa por el origen.'], e: L`La curva pasa por $(0, 1)$ y por $(1, ${b})$. Cada vez que $x$ aumenta $1$, $y$ se multiplica por $${b}$. Es la gráfica de $${dir}$.`
    } : {
      type: 'qcm', fig, q: '¿Cuál función corresponde a esta gráfica?', o: [inv, dir, `y = -${b}^x`, `y = 1 - ${b}x`].map(t => `$${t}$`),
      pieges: ['', L`Esa función crece: para $x = 1$ vale $${b}$.`, L`Esa función solo toma valores negativos: su curva está debajo del eje $x$.`, 'Esa función se representa con una recta, y toma valores negativos.'], e: L`La curva pasa por $(0, 1)$ y por $(-1, ${b})$. Cada vez que $x$ aumenta $1$, $y$ se divide entre $${b}$, es decir, se multiplica por $\dfrac{1}{${b}}$. Es la gráfica de $${inv}$.`
    };
  },
  'exp.dia'() {
    const [k, parte, tex] = R.choix([[1, 'la mitad', '2'], [2, 'la cuarta parte', '4'], [3, 'la octava parte', '8']]), N = 8 * R.ent(3, 7), rep = N - k;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', q: L`En un estanque crecen lotos. La superficie que cubren se duplica cada día, y el día $${N}$ cubren todo el estanque. ¿Qué día cubrían ${parte}?`, pieges: fautes(rep,
        [N / +tex, L`Se dividió $${N}$ entre $${tex}$, como si creciera siempre lo mismo. Pero la superficie se duplica: el día anterior era la mitad.`], [N - 2 ** k, L`Se restaron $${2 ** k}$ días. Cada día hacia atrás divide la superficie entre $2$: ¿cuántas veces hay que hacerlo?`], [k, 'Esos son los días que faltaban para el final. Se pide el número del día.'], [N - k - 1, 'Se retrocedió un día de más.'], [N, 'Ese día ya estaba todo cubierto.'], [N / 2, 'Ese día cubrían una parte muy pequeña: faltaban todavía muchas duplicaciones.']),
      e: L`Se cuenta hacia atrás. El día $${N}$ está todo cubierto; el día $${N - 1}$, la mitad${k > 1 ? L`; el día $${N - 2}$, la cuarta parte` : ''}${k > 2 ? L`; el día $${N - 3}$, la octava parte` : ''}. Un crecimiento exponencial parece lento al comienzo y muy rápido al final.`
    };
  },
  'exp.mitad'() {
    const T = R.choix([4, 5, 6, 8]), n = R.ent(2, 4), k = R.choix([5, 10, 15, 20, 25]), M = k * 2 ** n, t = n * T;
    return {
      type: 'num', rep: new Q(k), forme: 'libre', unite: 'mg', q: L`Una persona toma $${M}$ mg de un medicamento. Cada $${T}$ horas, la cantidad que queda en la sangre se reduce a la mitad. ¿Cuántos miligramos quedan después de $${t}$ horas?`, pieges: fautes(k,
        n > 2 ? [new Q(M, 2 * n), L`Se dividió entre $2 \times ${n}$. Reducir a la mitad $${n}$ veces es dividir entre $2^{${n}} = ${2 ** n}$.`] : [0, 'Después de dos períodos no llega a cero: queda la mitad de la mitad.'], [2 * k, 'Falta un período: hay que reducir a la mitad una vez más.'], [new Q(k, 2), 'Se redujo a la mitad una vez de más.'], [M / 2, L`Eso es lo que queda después de $${T}$ horas, un solo período.`], [new Q(M, t), L`Se dividió entre $${t}$ horas. Lo que cuenta es el número de períodos de $${T}$ horas.`], [M - k, 'Esa es la cantidad que ya se eliminó.']),
      e: L`En $${t}$ horas hay $${t} \div ${T} = ${n}$ períodos. En cada uno queda la mitad: $${M} \div 2^{${n}} = ${M} \div ${2 ** n} = ${k}$ mg.`
    };
  },
  'exp.tiempo'() {
    const b = R.choix([2, 2, 3]), n = b === 2 ? R.ent(4, 7) : R.ent(3, 5), c = R.choix([3, 5, 7, 10]), M = c * b ** n;
    return {
      type: 'num', rep: new Q(n), forme: 'entier', unite: 'horas', q: L`Un cultivo tiene $${c}$ bacterias, y su número se ${b === 2 ? 'duplica' : 'triplica'} cada hora. ¿Después de cuántas horas habrá $${tq(M)}$?`, pieges: fautes(n,
        [b ** n, L`Eso es $${tq(M)} \div ${c}$: el número por el que se multiplicó la cantidad inicial. Falta ver qué potencia de $${b}$ es.`], [new Q(b ** n, b), L`Se dividió entre $${b}$. Aquí la incógnita está en el exponente: $${b}^x = ${b ** n}$.`], [n - 1, L`Con una hora menos habría $${tq(M / b)}$ bacterias.`], [n + 1, L`Con una hora más habría $${tq(M * b)}$ bacterias.`], [new Q(M - c, b), L`Se supuso que cada hora aparecen $${b}$ bacterias más. Pero el número se multiplica.`]),
      e: L`Se busca $x$ tal que $${c} \times ${b}^x = ${tq(M)}$, es decir, $${b}^x = ${b ** n}$. Las potencias de $${b}$ son $${Array.from({ length: n }, (_, i) => b ** (i + 1)).join(L`,\ `)}$: hay que multiplicar $${n}$ veces. Son $${n}$ horas.`
    };
  },

  /* =========== FUNCIÓN CUADRÁTICA =========== */
  'cua.valor'() {
    let a, b, c, k, rep; do { a = R.choix([-3, -2, -1, 1, 2, 3]); b = R.nz(-6, 6); c = R.nz(-9, 9); k = R.vrai(.7) ? R.ent(-5, -2) : R.ent(2, 5); rep = a * k * k + b * k + c; } while (Math.abs(rep) > 80);
    const f = [a, b, c];
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', q: L`Sea $f(x) = ${pol(f)}$. ¿Cuánto vale $f(${k})$?`, pieges: fautes(rep,
        k < 0 && [-a * k * k + b * k + c, L`Revisa el cuadrado: $(${k})^2 = ${k * k}$, un número positivo.`], Math.abs(a) > 1 && [a * a * k * k + b * k + c, L`El exponente solo afecta a $x$: primero se eleva al cuadrado y después se multiplica por $${a}$.`], [2 * a * k + b * k + c, L`$${Pa(k)}^2$ es $${Pa(k)} \times ${Pa(k)}$, no $${Pa(k)} \times 2$.`],
        k < 0 && [a * k * k - b * k + c, L`Revisa el signo del segundo término: $${b} \times ${Pa(k)} = ${b * k}$.`], [a * k * k + b * k, L`Falta el último término, $${c}$.`]),
      e: L`Se reemplaza $x$ por $${k}$: $${a === 1 ? '' : a === -1 ? '-' : L`${a} \times `}${Pa(k)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)} \times ${Pa(k)}${mas(c)} = ${a * k * k}${mas(b * k)}${mas(c)} = ${rep}$.`
    };
  },
  'cua.eje'() {
    if (R.vrai(.4)) { let p, q; do { p = R.ent(-7, 5); q = p + 2 * R.ent(1, 5); } while (p + q === 0 || p === 0 || q === 0 || p + q === 2 * (q - p)); const m = (p + q) / 2; return {
      type: 'num', rep: new Q(m), forme: 'libre', q: L`Una parábola corta el eje $x$ en $x = ${p}$ y en $x = ${q}$. ¿Cuál es la abscisa ($x$) de su vértice?`, pieges: fautes(m,
        [(q - p) / 2, L`Esa es la mitad de la distancia entre los dos puntos. Hay que contarla a partir de $${p}$.`], [p + q, L`Falta dividir entre $2$: el eje de simetría pasa por el punto medio.`], [q - p, 'Esa es la distancia entre los dos puntos.'], [-m, 'El signo está al revés.'], [p * q, 'Se multiplicaron las dos abscisas. El vértice está en la mitad.']),
      e: L`La parábola es simétrica, y su eje pasa por el vértice. Por eso, el vértice está a igual distancia de los dos puntos: $\dfrac{${p} + ${Pa(q)}}{2} = ${m}$.`
    }; }
    let a, h, c, b; do { a = R.choix([1, 1, 2, 3, -1, -2]); h = R.nz(-5, 6); b = -2 * a * h; c = R.nz(-9, 12); } while (Math.abs(b) > 24 || c === h); const y = a * h * h + b * h + c;
    return {
      type: 'num', rep: new Q(h), forme: 'libre', q: L`¿Cuál es la abscisa ($x$) del vértice de la parábola $y = ${pol([a, b, c])}$?`, pieges: fautes(h,
        [-h, L`Revisa el signo: la fórmula es $x = -\dfrac{b}{2a}$, con un signo menos.`], [2 * h, L`Se calculó $-\dfrac{b}{a}$. En el denominador va $2a$.`], a !== 1 && [new Q(-b, 2), L`Falta dividir también entre $a = ${a}$.`], [y, L`Ese es el valor de $y$ en el vértice.`], [c, L`Ese es el valor de $y$ donde la parábola corta el eje $y$.`]),
      e: L`Aquí, $a = ${a}$ y $b = ${b}$. La abscisa del vértice es $-\dfrac{b}{2a} = -\dfrac{${b}}{${2 * a}} = ${h}$.`
    };
  },
  'cua.vertice'() {
    let a, h, k; do { a = R.choix([1, 1, 2, -1, -2, 3]); h = R.nz(-7, 7); k = R.nz(-9, 9); } while (Math.abs(h) === Math.abs(k));
    return {
      type: 'gabarit', q: L`¿Cuáles son las coordenadas del vértice de la parábola $y = ${canonica(a, h, k)}$?`, gabarit: PAREJA, champs: [{ rep: new Q(h), forme: 'libre', court: true, nom: 'Abscisa' }, { rep: new Q(k), forme: 'libre', court: true, nom: 'Ordenada' }], repTex: parOrd(h, k), pieges: fautes([h, k],
        [[-h, k], L`Revisa el signo de la abscisa: $${pol([1, -h])}$ se anula cuando $x = ${h}$.`], [[k, h], 'Las coordenadas están intercambiadas: primero va la abscisa, $x$.'], [[h, -k], L`La abscisa está bien. Para $x = ${h}$, el cuadrado es cero y queda $y = ${k}$.`], [[-h, -k], L`Los dos signos están al revés. Reemplaza $x$ por $${h}$ y calcula $y$.`]),
      e: L`Un cuadrado nunca es negativo: su menor valor es cero, y se alcanza cuando $${pol([1, -h])} = 0$, es decir, $x = ${h}$. En ese punto, $y = ${k}$. El vértice es $${parOrd(h, k)}$${a > 0 ? ', el punto más bajo de la curva' : ', el punto más alto de la curva'}.`
    };
  },
  'cua.grafica'() {
    if (R.vrai(.55)) {
      let a, h, k; do { a = R.choix([1, 1, -1]); h = R.nz(-3, 3); k = R.nz(-3, 3); } while (Math.abs(h) === Math.abs(k) || a * k > 1); const f = (u, v, w) => `$y = ${canonica(u, v, w)}$`;
      return {
        type: 'qcm', fig: { nom: 'repere', ...PLANO, courbes: [curva(x => a * (x - h) ** 2 + k)] }, q: '¿Cuál función corresponde a esta parábola?', o: [f(a, h, k), f(a, -h, k), f(-a, h, k), f(a, k, h)],
        pieges: ['', L`El vértice de esa parábola tiene abscisa $${-h}$: es el valor que anula el paréntesis.`, L`Esa parábola abre hacia ${a > 0 ? 'abajo' : 'arriba'}, porque el cuadrado está multiplicado por $${-a}$.`, L`El vértice de esa parábola es $${parOrd(k, h)}$: las coordenadas están intercambiadas.`],
        e: L`El vértice es $${parOrd(h, k)}$ y la parábola abre hacia ${a > 0 ? 'arriba' : 'abajo'}. En $y = a(x - h)^2 + k$, el vértice es $(h, k)$, y el signo de $a$ dice hacia dónde abre. Entonces, $y = ${canonica(a, h, k)}$.`
      };
    }
    let p, q, a; do { p = R.ent(-4, 2); q = p + R.choix([2, 3, 4]); a = R.choix([1, 1, -1]); } while (q > 4 || p === 0 || q === 0 || p === -q || ((q - p) / 2) ** 2 > 4); const F = (s, u, v) => `$y = ${s < 0 ? '-' : ''}(${pol([1, -u])})(${pol([1, -v])})$`;
    return {
      type: 'qcm', fig: { nom: 'repere', ...PLANO, courbes: [curva(x => a * (x - p) * (x - q))] }, q: '¿Cuál función corresponde a esta parábola?', o: [F(a, p, q), F(a, -p, -q), F(-a, p, q), F(a, p, -q)],
      pieges: ['', L`Esa parábola corta el eje $x$ en $${-p}$ y en $${-q}$: cada factor se anula en el número opuesto al que se ve en el paréntesis.`, L`Esa parábola corta el eje $x$ en los mismos puntos, pero abre hacia ${a > 0 ? 'abajo' : 'arriba'}.`, L`Esa parábola corta el eje $x$ en $${p}$ y en $${-q}$. La de la figura lo corta en $${p}$ y en $${q}$.`],
      e: L`La parábola corta el eje $x$ en $${p}$ y en $${q}$: esos valores anulan los factores $${pol([1, -p])}$ y $${pol([1, -q])}$. Además, abre hacia ${a > 0 ? 'arriba' : 'abajo'}, así que el producto ${a > 0 ? 'no lleva signo menos' : 'lleva un signo menos'}.`
    };
  },
  'cua.ceros'() {
    let p, q, a; do { p = R.ent(-4, 2); q = p + R.choix([2, 4]); a = R.choix([1, 1, -1]); } while (q > 4 || p === 0 || q === 0 || p + q === 0); const m = (p + q) / 2, c = a * p * q, f = x => a * (x - p) * (x - q), sol = (...t) => `$x = ${t.join('$ y $x = ')}$`;
    return {
      type: 'qcm', fig: { nom: 'repere', ...PLANO, courbes: [{ ...curva(f), t: 'f' }] }, q: 'Esta parábola representa una función $f$. ¿Cuáles son las soluciones de la ecuación $f(x) = 0$?', o: [sol(p, q), sol(-q, -p), L`Solo $x = ${m}$`, L`Solo $x = ${c}$`],
      pieges: ['', 'Los signos están al revés: en el eje horizontal, los números negativos están a la izquierda del origen.', L`Esa es la abscisa del vértice. Allí, $f(x) = ${tq(f(m))}$, no $0$.`, L`$${c}$ es el valor de $f(0)$: es donde la curva corta el eje $y$, no el eje $x$.`],
      e: L`Resolver $f(x) = 0$ es buscar los puntos de la curva que están en el eje $x$. La parábola lo corta en $x = ${p}$ y en $x = ${q}$.`
    };
  },
  'cua.leer'() {
    let a, h, k; do { a = R.choix([1, 1, -1]); h = R.nz(-3, 3); k = R.nz(-3, 3); } while (Math.abs(h) === Math.abs(k) || a * k > 1); const f = x => a * (x - h) ** 2 + k, fig = { nom: 'repere', ...PLANO, courbes: [{ ...curva(f), t: 'f' }] }, ex = a > 0 ? 'mínimo' : 'máximo', dentro = [-2, -1, 1, 2].map(d => h + d).filter(x => Math.abs(x) <= 5 && Math.abs(f(x)) <= 4 && x !== 0 && x !== f(x));
    const ceros = -k * a > 0 && Number.isInteger(Math.sqrt(-k * a)) ? [h - Math.sqrt(-k * a), h + Math.sqrt(-k * a)] : [];
    if (R.vrai(.55)) return {
      type: 'num', rep: new Q(k), forme: 'entier', fig, q: `Esta parábola representa una función $f$. ¿Cuál es el valor ${ex} de $f$?`, pieges: fautes(k,
        [h, L`Ese es el valor de $x$ donde se alcanza el ${ex}. Se pide el valor de la función, que se lee en el eje vertical.`], [-k, 'Revisa el signo: debajo del eje horizontal, los valores son negativos; encima, positivos.'], Math.abs(f(0)) <= 4 && [f(0), L`Ese es el valor de $f(0)$, donde la curva corta el eje vertical.`], ...ceros.map(z => [z, L`Para $x = ${z}$, la función vale $0$: no es su valor ${ex}.`]), [k + a, L`Ese es el valor de $f(${h + 1})$. El punto más ${a > 0 ? 'bajo' : 'alto'} de la curva está en $x = ${h}$.`], [0, L`La función no vale $0$ en su vértice.`]),
      e: L`El valor ${ex} se alcanza en el vértice, el punto más ${a > 0 ? 'bajo' : 'alto'} de la curva: $${parOrd(h, k)}$. El valor de $f$ es la segunda coordenada: $${k}$.`
    };
    const x = R.choix(dentro), y = f(x), otro = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].find(t => f(t) === x);
    return {
      type: 'num', rep: new Q(y), forme: 'entier', fig, q: L`Esta parábola representa una función $f$. ¿Cuánto vale $f(${x})$?`, pieges: fautes(y,
        otro !== undefined && [otro, L`Se buscó dónde la función vale $${x}$. Aquí, $${x}$ es el valor de $x$: se busca en el eje horizontal.`], [-y, 'Revisa el signo: debajo del eje horizontal, los valores son negativos; encima, positivos.'], [k, L`Ese es el valor ${ex} de $f$, que se alcanza en $x = ${h}$.`], [f(-x), L`Ese es el valor de $f(${-x})$: revisa el signo de la abscisa.`], [h, L`Esa es la abscisa del vértice.`], [x, L`$${x}$ es el valor de $x$. Falta leer la altura de la curva en ese punto.`]),
      e: L`Se busca $x = ${x}$ en el eje horizontal y se sigue la vertical hasta la curva. El punto está a la altura $${y}$: $f(${x}) = ${y}$.`
    };
  },
  'cua.altura'() {
    /* Entre 10 et 30 m/s : une balle lancée à la main ne va pas plus vite. */
    const vuelve = R.vrai(), k = vuelve ? R.ent(2, 6) : 2 * R.ent(1, 3), m = new Q(k, 2), v = 5 * k, H = new Q(5 * k * k, 4), intro = L`Se lanza una pelota hacia arriba. Después de $t$ segundos, su altura en metros es, aproximadamente, $h = ${v}t - 5t^2$.`;
    if (vuelve) return {
      type: 'num', rep: new Q(k), forme: 'libre', unite: 's', q: `${intro} ¿Después de cuántos segundos vuelve al suelo?`, pieges: fautes(k,
        [m, 'En ese momento está en el punto más alto. Todavía tiene que bajar.'], [0, L`$t = 0$ es el momento del lanzamiento. La ecuación $h = 0$ tiene otra solución.`], [H, 'Esa es la altura máxima, en metros.'], [new Q(v - 5), L`Se restó $5$ de $${v}$. Pero $${v}t$ y $5t^2$ no son términos semejantes.`], [v, L`Eso es $${v}$, el coeficiente de $t$. Falta dividir entre $5$.`]),
      e: L`En el suelo, $h = 0$. Se factoriza: $5t(${k} - t) = 0$, luego $t = 0$, el lanzamiento, o $t = ${k}$, el regreso.`
    };
    return {
      type: 'num', rep: H, forme: 'libre', unite: 'm', q: `${intro} ¿Cuál es la altura máxima que alcanza?`, pieges: fautes(H,
        [k, 'Ese es el tiempo que tarda en volver al suelo, en segundos.'], [k / 2, 'Ese es el momento en que alcanza la altura máxima, en segundos. Falta calcular la altura.'], [v * k / 2, L`Falta restar $5t^2$: $5 \times ${k / 2}^2 = ${5 * k * k / 4}$.`], [v, L`Se tomó el coeficiente de $t$. Primero se busca en qué momento está más alta.`], [v - 5, L`Esa es la altura cuando $t = 1$.`]),
      e: L`La altura es cero para $t = 0$ y para $t = ${k}$. Por simetría, el punto más alto se alcanza en la mitad, para $t = ${k / 2}$. Allí, $${v} \times ${k / 2} - 5 \times ${k / 2}^2 = ${v * k / 2} - ${5 * k * k / 4} = ${5 * k * k / 4}$ metros.`
    };
  },
  'cua.cortes'() {
    const tipo = R.ent(0, 2); let a, b, c, D; do { a = R.choix([1, 1, 2, -1]); b = R.nz(-6, 6); c = R.nz(-9, 9); if (tipo === 1) { const h = R.nz(-5, 5); b = -2 * a * h; c = a * h * h; } D = b * b - 4 * a * c; } while (Math.sign(D) !== [-1, 0, 1][tipo] || Math.abs(D) > 80);
    const T = ['No lo corta', 'En un solo punto', 'En dos puntos', 'En tres puntos'], orden = [tipo, ...[0, 1, 2, 3].filter(i => i !== tipo)], cuenta = L`b^2 - 4ac = ${Pa(b)}^2 - 4 \times ${Pa(a)} \times ${Pa(c)} = ${D}`, por = ['No lo cortaría si el discriminante fuera negativo.', 'Lo cortaría en un solo punto si el discriminante fuera cero.', 'Lo cortaría en dos puntos si el discriminante fuera positivo.', 'Una parábola no puede cortar una recta en más de dos puntos.'];
    return {
      type: 'qcm', q: L`¿En cuántos puntos corta el eje $x$ la parábola $y = ${pol([a, b, c])}$?`, o: orden.map(i => T[i]), pieges: ['', ...orden.slice(1).map(i => (i === 3 ? por[3] : L`${por[i]} Aquí, $${cuenta}$.`))],
      e: L`Se buscan las soluciones de $${pol([a, b, c])} = 0$. El discriminante es $${cuenta}$: ${['es negativo, y la ecuación no tiene soluciones reales', 'es cero, y la ecuación tiene una sola solución', 'es positivo, y la ecuación tiene dos soluciones'][tipo]}.`
    };
  },
  'cua.cerca'() {
    const muro = R.vrai(.6), k = R.ent(3, 12), P = 4 * k, rep = muro ? 2 * k * k : k * k; // muro : x(P - 2x), max en x = k ; sinon carré de côté k
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: 'm²', q: L`Con $${P}$ m de malla se quiere cercar un corral rectangular${muro ? '. Uno de sus lados es la pared de la casa, que no necesita malla' : ''}. ¿Cuál es la mayor área posible?`, pieges: fautes(rep,
        muro ? [k * k, L`Esa es el área de un cuadrado de $${k}$ m de lado, con malla en los cuatro lados. Aquí, la pared reemplaza uno.`] : [2 * k * k, L`Para ese resultado haría falta una pared en uno de los lados.`], muro && [new Q(P * P, 9), 'Se tomaron tres lados iguales. Ese corral no es el de mayor área: prueba con uno más ancho.'], [P * P, L`Se usaron los $${P}$ m para cada lado. La malla se reparte entre los lados.`], [k, 'Esa es la medida de un lado. Se pide el área.'], [4 * k * k, L`Ese es el producto de $${2 * k}$ por $${2 * k}$. Los lados suman más de $${P}$ m.`]),
      e: muro ? L`Si los dos lados iguales miden $x$, el otro mide $${P} - 2x$, y el área es $x(${P} - 2x)$. Esta expresión vale cero para $x = 0$ y para $x = ${2 * k}$: por simetría, es máxima en la mitad, para $x = ${k}$. El área es $${k} \times ${2 * k} = ${rep}$ m².`
        : L`El largo y el ancho suman $${P} \div 2 = ${2 * k}$ m. Si uno mide $x$, el área es $x(${2 * k} - x)$, que vale cero para $x = 0$ y para $x = ${2 * k}$. Por simetría, es máxima en la mitad, para $x = ${k}$: el corral es un cuadrado, y su área es $${k} \times ${k} = ${rep}$ m².`
    };
  },
  'cua.minimo'() {
    let h, c, k; do { h = R.nz(-6, 6); k = R.nz(-9, 9); c = h * h + k; } while (c === 0 || k === h || Math.abs(c) > 40);
    return {
      type: 'num', rep: new Q(k), forme: 'entier', q: L`¿Cuál es el menor valor que puede tomar $${pol([1, -2 * h, c])}$ cuando $x$ es un número real?`, pieges: fautes(k,
        [h, L`Ese es el valor de $x$ con el que se alcanza el mínimo. Se pide el valor de la expresión.`], [c, L`Ese es el valor de la expresión para $x = 0$. Se puede obtener uno menor.`], [c - 4 * h * h, L`Se restó el cuadrado de $${2 * h}$. Para completar el cuadrado se usa la mitad, $${Math.abs(h)}$.`], [c + h * h, L`Se sumó $${h * h}$. Hay que restarlo: $${pol([1, -2 * h, 0])} = (${pol([1, -h])})^2 - ${h * h}$.`], [0, 'La expresión no es un cuadrado perfecto: su mínimo no es cero.']),
      e: L`Se completa el cuadrado: $${pol([1, -2 * h, c])} = (${pol([1, -h])})^2${mas(k)}$. Un cuadrado nunca es negativo, así que el menor valor es $${k}$, y se alcanza para $x = ${h}$.`
    };
  }
});
/* « -8/6 = -4/3 », « -8/4 = -2 » ou « -4/3 » : quotient écrit, puis simplifié s'il le faut. */
function reducS(n, d) { const v = new Q(n, d), s = `\\dfrac{${n}}{${d}}`, t = Fr(v); return pgcdN(n, d) > 1 || d < 0 || v.entier ? `${s} = ${t}` : s; }

Object.assign(NOMS_GEN, {
  'lin.valor': 'Calcular una imagen', 'lin.pendiente': 'Leer una pendiente', 'lin.recta': 'De la recta a la ecuación', 'lin.tabla': 'De la tabla a la función', 'lin.modelo': 'De la situación a la función', 'lin.corte': 'Corte con el eje x', 'lin.caldas': 'El termómetro de Caldas', 'lin.subida': 'Pendiente de una subida', 'lin.dospuntos': 'Recta que pasa por dos puntos', 'lin.tarifas': 'Comparar dos tarifas',
  'exp.valor': 'Calcular con una exponencial', 'exp.duplica': 'Una cantidad que se duplica', 'exp.modelo': 'Reconocer un crecimiento exponencial', 'exp.factor': 'Del porcentaje al factor', 'exp.tabla': 'Reconocer una tabla exponencial', 'exp.grafica': 'Gráficas exponenciales', 'exp.dia': 'Contar hacia atrás', 'exp.mitad': 'Una cantidad que se reduce a la mitad', 'exp.tiempo': '¿Cuánto tiempo hace falta?',
  'cua.valor': 'Calcular con una función cuadrática', 'cua.eje': 'Abscisa del vértice', 'cua.vertice': 'Vértice de una parábola', 'cua.grafica': 'De la parábola a la función', 'cua.ceros': 'Ceros en la gráfica', 'cua.leer': 'Leer una parábola', 'cua.altura': 'Lanzamiento hacia arriba', 'cua.cortes': 'Cortes con el eje x', 'cua.cerca': 'La mayor área posible', 'cua.minimo': 'Valor mínimo'
});
