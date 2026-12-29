/* =====================================================================
   ÉDITION COLOMBIENNE · « Números y variación » (2/3) : équations et systèmes
   ---------------------------------------------------------------------
   Suite de generateurs-numeros.js (Dec, Pa, pol, recta y sont définis). Équations du premier et du second degré, systèmes 2 × 2 par substitution,
   par réduction et sur un graphique : ce que nomme le guide Saber 9 (Icfes, 2025), et la factorisation, qui y conduit.
   Règles du tejo (mecha, 3 points ; embocinada, 6 ; partie en 27 points) : radionacional.co/noticia/cultura/asi-se-juega-tejo-deporte-autoctono-colombia.
   ===================================================================== */
/* Terme avec son signe, pour allonger une somme : mas(-3, 'x') = « - 3x ». */
const mas = (c, v = '') => { c = Q.de(c); return c.nul ? '' : ` ${c.negatif ? '-' : '+'} ${v && c.abs().egal(1) ? '' : tq(c.abs())}${v}`; };
const ecu2 = (a, b, c) => `${pol([a, 0])}${mas(b, 'y')} = ${tq(c)}`; // ax + by = c
const sistema = (e1, e2) => L`\begin{cases} ${e1} \\ ${e2} \end{cases}`;
const parOrd = (x, y) => `(${tq(x)}, ${tq(y)})`;
/* c × v, sans « 1 × » ; et pu + qv avec des nombres. */
const prod = (c, v) => (c === 1 ? `${v}` : c === -1 ? `-${Pa(v)}` : L`${c} \times ${Pa(v)}`);
const combina = (p, q, u, v) => `${prod(p, u)} ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? Pa(v) : prod(Math.abs(q), v)}`;

/* Problèmes du premier degré : l'énoncé, l'équation juste, trois équations fausses avec leur raison, puis la question et ses erreurs.
   Servent à « ecu.plantear » (quelle équation ?) et à « ecu.problema » (quelle valeur ?). */
const PROBLEMAS = [
  () => {
    const k = R.ent(2, 4), nom = { 2: 'doble', 3: 'triple', 4: 'cuádruple' }[k], x = R.ent(3, 15), b = R.ent(2, 12), r = k * x - b;
    return { x, ok: r > 0 && b !== x, txt: L`Al ${nom} de un número se le restan $${b}$ y se obtiene $${r}$.`, sea: 'el número', ec: `${k}x - ${b} = ${r}`,
      mal: [[`${k}(x - ${b}) = ${r}`, `Aquí se resta primero y se multiplica después. El enunciado habla del ${nom} del número: primero se multiplica.`], [`${b} - ${k}x = ${r}`, L`La resta está al revés: los $${b}$ se le quitan al ${nom} del número.`], [L`\dfrac{x}{${k}} - ${b} = ${r}`, `El ${nom} se obtiene multiplicando, no dividiendo.`]],
      preg: '¿Cuál es el número?', pieges: [[new Q(r - b, k), L`Se restó $${b}$ de $${r}$. Para despejar, se suma en los dos lados.`], [r + b, L`Ese es el ${nom} del número. Falta dividir entre $${k}$.`], [new Q(r, k).plus(b), L`Se dividió entre $${k}$ antes de sumar $${b}$. El orden importa.`]], sol: L`$${k}x = ${r} + ${b} = ${r + b}$ y $x = ${r + b} \div ${k} = ${x}$` };
  },
  () => {
    const x = R.ent(6, 40), S = 3 * x + 3;
    return { x, ok: true, txt: L`La suma de tres números enteros consecutivos es $${S}$.`, sea: 'el menor de los tres', ec: `x + (x + 1) + (x + 2) = ${S}`,
      mal: [[`3x = ${S}`, 'Así, los tres números serían iguales. Son consecutivos: cada uno supera en $1$ al anterior.'], [`x(x + 1)(x + 2) = ${S}`, 'Se multiplicaron los tres números. El enunciado habla de su suma.'], [`x + (x + 2) + (x + 4) = ${S}`, 'Esos números van de dos en dos. Los consecutivos van de uno en uno.']],
      preg: '¿Cuál es el menor de los tres?', pieges: [[x + 1, 'Ese es el número del medio.'], [x + 2, 'Ese es el mayor de los tres.'], [new Q(S - 1, 3), L`Se restó $1$ en vez de $1 + 2 = 3$.`], [S - 3, L`Falta dividir entre $3$.`]], sol: L`$3x + 3 = ${S}$, luego $3x = ${S - 3}$ y $x = ${S - 3} \div 3 = ${x}$` };
  },
  () => {
    const [ella, el] = R.choix([['Sara', 'Mateo'], ['Valentina', 'Samuel'], ['Luisa', 'Emilio']]), x = R.ent(6, 18), n = R.ent(3, 9), S = 3 * x + 2 * n;
    return { x, ok: true, txt: L`${ella} tiene el doble de la edad de ${el}. Dentro de $${n}$ años, sus edades sumarán $${S}$.`, sea: `la edad actual de ${el}`, ec: `(2x + ${n}) + (x + ${n}) = ${S}`,
      mal: [[`2x + x = ${S}`, L`Esa es la suma de las edades de hoy. Los $${S}$ años corresponden a la suma dentro de $${n}$ años.`], [`2x + x + ${n} = ${S}`, L`Los $${n}$ años pasan para los dos: hay que sumarlos dos veces.`], [`2(x + ${n}) + (x + ${n}) = ${S}`, L`El doble se refiere a las edades de hoy. Dentro de $${n}$ años, ${ella} ya no tendrá el doble de la edad de ${el}.`]],
      preg: `¿Cuántos años tiene ${el} hoy?`, unite: 'años', pieges: [[2 * x, `Esa es la edad de ${ella}.`], [new Q(S, 3), L`Faltó tener en cuenta los $${n}$ años que pasan.`], [new Q(S - n, 3), L`Los $${n}$ años pasan para los dos: se restan dos veces.`], [x + n, L`Esa es la edad que tendrá dentro de $${n}$ años.`]], sol: L`$3x + ${2 * n} = ${S}$, luego $3x = ${S - 2 * n}$ y $x = ${S - 2 * n} \div 3 = ${x}$` };
  },
  () => {
    const x = R.ent(4, 20), k = R.ent(2, 9), P = 4 * x + 2 * k;
    return { x, ok: k !== x, txt: L`El zócalo de una casa de Guatapé es un rectángulo que mide $${k}$ dm más de largo que de ancho. Su perímetro es $${P}$ dm.`, sea: 'el ancho, en decímetros', ec: `2x + 2(x + ${k}) = ${P}`,
      mal: [[`x + (x + ${k}) = ${P}`, 'Esa es la suma de dos lados. El perímetro suma los cuatro.'], [`x(x + ${k}) = ${P}`, 'Ese producto es el área, no el perímetro.'], [`2x + (x + ${k}) = ${P}`, 'Falta uno de los dos lados largos.']],
      preg: '¿Cuánto mide el ancho?', unite: 'dm', pieges: [[x + k, 'Ese es el largo.'], [new Q(P - k, 2), 'Se usaron solo dos lados. El perímetro suma los cuatro.'], [new Q(P - k, 4), L`Hay dos lados largos: los $${k}$ dm se restan dos veces.`], [new Q(P, 4), 'Así se calcula el lado de un cuadrado. Aquí el largo y el ancho son distintos.']], sol: L`$4x + ${2 * k} = ${P}$, luego $4x = ${P - 2 * k}$ y $x = ${P - 2 * k} \div 4 = ${x}$` };
  },
  () => {
    const [cosa, cosas, min] = R.choix([['empanada', 'empanadas', 5], ['arepa de choclo', 'arepas de choclo', 12], ['oblea', 'obleas', 8]]), x = 500 * R.ent(min, min + 8), n = R.ent(3, 6), B = R.choix([20000, 50000, 100000]), V = B - n * x;
    return { x, ok: V > 0 && V !== n * x && V !== x, txt: L`Con un billete de $${tq(B)}$ pesos, Camilo paga $${n}$ ${cosas} y le devuelven $${tq(V)}$ pesos.`, sea: `el precio de una ${cosa}`, ec: `${tq(B)} - ${n}x = ${tq(V)}`,
      mal: [[`${n}x = ${tq(V)}`, 'Esos pesos son los que le devuelven, no los que gasta.'], [`${n}x - ${tq(B)} = ${tq(V)}`, 'La resta está al revés: el gasto se le quita al billete.'], [`${tq(B)} - x = ${tq(V)}`, L`Así pagaría una sola ${cosa}, no $${n}$.`]],
      preg: `¿Cuánto cuesta una ${cosa}?`, unite: 'pesos', pieges: [[n * x, L`Eso cuestan las $${n}$ ${cosas} juntas.`], [new Q(V, n), 'Se dividió lo que le devuelven. Hay que dividir lo que gasta.'], [new Q(B, n), 'Se dividió el billete completo, sin restar lo que le devuelven.'], [new Q(B + V, n), 'Se sumó lo que le devuelven. Hay que restarlo.']], sol: L`$${n}x = ${tq(B)} - ${tq(V)} = ${tq(n * x)}$ y $x = ${tq(n * x)} \div ${n} = ${tq(x)}$` };
  },
  () => {
    const x = 5 * R.ent(8, 16), a = 5 * R.ent(1, 3), b = a + 5 * R.ent(1, 3), S = 3 * x + a + b;
    return { x, ok: true, txt: L`Un arriero reparte $${S}$ kg de carga entre tres mulas. La segunda lleva $${a}$ kg más que la primera y la tercera, $${b}$ kg más que la primera.`, sea: 'la carga de la primera mula, en kilogramos', ec: `x + {(x + ${a})} + {(x + ${b})} = ${S}`,
      mal: [[`3x = ${S}`, 'Así, las tres mulas llevarían lo mismo.'], [`x + ${a} + ${b} = ${S}`, 'La segunda y la tercera también llevan la carga de la primera, además de la diferencia.'], [`x + ${a}x + ${b}x = ${S}`, L`«$${a}$ kg más» es una suma, no una multiplicación.`]],
      preg: '¿Cuántos kilogramos lleva la primera?', unite: 'kg', pieges: [[x + a, 'Esa es la carga de la segunda mula.'], [x + b, 'Esa es la carga de la tercera mula.'], [new Q(S, 3), 'Eso sería repartir la carga en partes iguales.'], [new Q(S - a, 3), L`También hay que restar los $${b}$ kg de más de la tercera.`]], sol: L`$3x + ${a + b} = ${S}$, luego $3x = ${S - a - b}$ y $x = ${S - a - b} \div 3 = ${x}$` };
  }
];
const problema = () => { let p; do { p = R.choix(PROBLEMAS)(); } while (!p.ok); return p; };

Object.assign(GEN, {
  /* =========== ECUACIONES =========== */
  'ecu.lineal'() {
    let a, b, c, d, x; do { a = R.nz(-6, 9); c = R.nz(-5, 8); x = R.nz(-6, 8); b = R.nz(-15, 15); d = a * x + b - c * x; } while (Math.abs(a - c) < 2 || d === 0 || Math.abs(d) > 40 || a === -c || (a < 0 && c < 0));
    const A = a - c, B = d - b;
    return {
      type: 'num', rep: new Q(x), forme: 'libre', q: L`Resuelve la ecuación $${pol([a, b])} = ${pol([c, d])}$.`, pieges: fautes(x,
        [new Q(d + b, A), L`Al pasar $${b}$ al otro lado, no cambió de signo. En realidad, se ${b > 0 ? `resta $${b}$` : `suma $${-b}$`} en los dos lados.`], [new Q(B, a + c), L`Al pasar $${pol([c, 0])}$ al otro lado, no cambió de signo.`], [-x, 'Revisa los signos de la última división.'], [B, L`Falta dividir entre $${A}$.`], [B - A, L`Se restó $${A}$ en lugar de dividir: $${pol([A, 0])}$ es $${A}$ por $x$.`]),
      e: L`Se agrupan los términos con $x$ en un lado y los números en el otro: $${pol([a, 0])}${mas(-c, 'x')} = ${d}${mas(-b)}$, es decir, $${pol([A, 0])} = ${B}$. Se divide entre $${A}$: $x = \dfrac{${B}}{${A}} = ${x}$.`
    };
  },
  'ecu.parentesis'() {
    let a, b, c, d, x; do { a = R.choix([-4, -3, -2, 2, 3, 4, 5, 6]); b = R.nz(-7, 7); c = R.nz(-4, 8); x = R.nz(-6, 8); d = a * (x + b) - c * x; } while (Math.abs(a - c) < 2 || d === 0 || Math.abs(d) > 45);
    const A = a - c, B = d - a * b;
    return {
      type: 'num', rep: new Q(x), forme: 'libre', q: L`Resuelve la ecuación $${a}(${pol([1, b])}) = ${pol([c, d])}$.`, pieges: fautes(x,
        [new Q(d - b, A), L`Se multiplicó $${a}$ por $x$, pero no por $${b}$. El factor multiplica todo el paréntesis.`], a < 0 && [new Q(d + a * b, A), L`Revisa el signo: $${a} \times ${Pa(b)} = ${a * b}$.`], a > 0 && [new Q(d + a * b, A), L`Al pasar $${a * b}$ al otro lado, no cambió de signo.`], [-x, 'Revisa los signos de la última división.'], [B, L`Falta dividir entre $${A}$.`]),
      e: L`Se multiplica todo el paréntesis: $${pol([a, a * b])} = ${pol([c, d])}$. Se agrupan los términos: $${pol([A, 0])} = ${B}$. Entonces, $x = \dfrac{${B}}{${A}} = ${x}$.`
    };
  },
  'ecu.fraccion'() {
    if (R.vrai()) {
      let a, b, c, x; do { a = R.ent(2, 7); b = R.nz(-9, 9); c = R.nz(-5, 7); x = a * c - b; } while (x === 0 || Math.abs(x) > 40);
      return {
        type: 'num', rep: new Q(x), forme: 'libre', q: L`Resuelve la ecuación $\dfrac{${pol([1, b])}}{${a}} = ${c}$.`, pieges: fautes(x,
          [c - b, L`Se ignoró el denominador. Primero se multiplican los dos lados por $${a}$.`], [a * c + b, L`Al pasar $${b}$ al otro lado, no cambió de signo.`], [a * (c - b), L`Se multiplicó por $${a}$ después de restar. El denominador $${a}$ divide a todo el numerador: se quita primero.`], [new Q(c, a).moins(b), L`Se dividió entre $${a}$. Para quitar un denominador se multiplica.`]),
        e: L`Se multiplican los dos lados por $${a}$: $${pol([1, b])} = ${a} \times ${Pa(c)} = ${a * c}$. Entonces, $x = ${a * c}${mas(-b)} = ${x}$.`
      };
    }
    const [p, q] = R.choix([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 2], [5, 2], [5, 3]]), t = R.nz(-4, 6), x = q * t, b = R.nz(-9, 12), c = p * t + b;
    return {
      type: 'num', rep: new Q(x), forme: 'libre', q: L`Resuelve la ecuación $\dfrac{${p}}{${q}}x${mas(b)} = ${c}$.`, pieges: fautes(x,
        [new Q(p * t * p, q), L`Se multiplicó por $\dfrac{${p}}{${q}}$. Para despejar $x$ se divide entre esa fracción, o sea, se multiplica por $\dfrac{${q}}{${p}}$.`], [new Q((c + b) * q, p), L`Al pasar $${b}$ al otro lado, no cambió de signo.`], [p * t * q, L`Falta dividir entre $${p}$.`], [p * t, L`Eso vale $\dfrac{${p}}{${q}}x$. Falta despejar $x$.`], [t, L`Falta multiplicar por $${q}$.`]),
      e: L`Primero, $\dfrac{${p}}{${q}}x = ${c}${mas(-b)} = ${p * t}$. Luego se multiplica por la fracción inversa: $x = ${Pa(p * t)} \times \dfrac{${q}}{${p}} = ${x}$.`
    };
  },
  'ecu.plantear'() {
    const p = problema();
    return { type: 'qcm', q: `${p.txt} Sea $x$ ${p.sea}. ¿Cuál ecuación representa la situación?`, o: [p.ec, ...p.mal.map(m => m[0])].map(t => `$${t}$`), pieges: ['', ...p.mal.map(m => m[1])], e: `La ecuación traduce el enunciado paso a paso: $${p.ec}$. Al resolverla, ${p.sol}. Con ese valor, el enunciado se cumple.` };
  },
  'ecu.problema'() {
    const p = problema();
    return { type: 'num', rep: new Q(p.x), forme: 'entier', unite: p.unite, q: `${p.txt} ${p.preg}`, pieges: fautes(p.x, ...p.pieges), e: `Sea $x$ ${p.sea}. El enunciado se traduce así: $${p.ec}$. Entonces, ${p.sol}.` };
  },
  'ecu.caida'() {
    const t = R.ent(2, 7), h = 5 * t * t, intro = 'Desde lo alto de una cascada se suelta una piedra. Sin tener en cuenta el aire, en $t$ segundos cae unos $5t^2$ metros.';
    if (R.vrai(.65)) return {
      type: 'num', rep: new Q(t), forme: 'libre', unite: 's', q: L`${intro} Si la cascada mide $${h}$ m, ¿cuánto tarda la piedra en llegar abajo?`, pieges: fautes(t,
        [t * t, L`Ese es el valor de $t^2$. Falta sacar la raíz cuadrada.`], [-t, L`$t = -${t}$ también cumple la ecuación, pero un tiempo de caída no puede ser negativo.`], [new Q(h, 10), L`Se dividió $${h}$ entre $5$ y luego entre $2$. Para deshacer un cuadrado se saca la raíz cuadrada.`], [h / t, L`Compara con el enunciado: si $t = ${h / t}$, la piedra caería $5 \times ${h / t}^2$ metros, mucho más de $${h}$.`]),
      e: L`Se resuelve $5t^2 = ${h}$: $t^2 = ${h} \div 5 = ${t * t}$. Como $t$ es positivo, $t = \sqrt{${t * t}} = ${t}$ segundos.`
    };
    return {
      type: 'num', rep: new Q(h), forme: 'libre', unite: 'm', q: L`${intro} Si tarda $${t}$ segundos en llegar abajo, ¿cuánto mide la cascada?`, pieges: fautes(h,
        [25 * t * t, L`Se elevó al cuadrado $5t$. En $5t^2$, el exponente solo afecta a $t$.`], [10 * t, L`Se calculó $5 \times ${t} \times 2$. El cuadrado de $${t}$ es $${t} \times ${t} = ${t * t}$.`], [t * t, L`Falta multiplicar por $5$.`], [5 * t, L`Falta elevar $${t}$ al cuadrado.`]),
      e: L`$5t^2 = 5 \times ${t}^2 = 5 \times ${t * t} = ${h}$ metros.`
    };
  },
  'ecu.factores'() {
    let a, b, k; do { a = R.nz(-7, 9); b = R.nz(-9, 9); k = R.choix([1, 1, 2, 3, 4]); } while (new Q(-b, k).egal(a) || new Q(b, k).egal(a) || (k > 1 && pgcdN(b, k) > 1));
    const r = new Q(-b, k), sol = (u, v) => L`$x = ${tq(u, 'frac')}$ o $x = ${tq(v, 'frac')}$`;
    const op = [[a, r, ''], [-a, r.neg(), 'Los signos están al revés: se busca el valor que anula cada factor, no el número que aparece en él.'], k > 1 ? [a, -b, L`Falta dividir entre $${k}$: de $${pol([k, b])} = 0$ se obtiene $${pol([k, 0])} = ${-b}$.`] : [a, r.neg(), L`Para el segundo factor: si $x = ${b}$, entonces $${pol([1, b])} = ${2 * b}$, y no $0$.`]];
    return {
      type: 'qcm', q: L`¿Cuáles son las soluciones de la ecuación $(${pol([1, -a])})(${pol([k, b])}) = 0$?`, o: [...op.map(([u, v]) => sol(u, v)), L`Solo $x = ${a}$`], pieges: ['', op[1][2], op[2][2], L`Falta el otro factor: el producto también es cero cuando $${pol([k, b])} = 0$.`],
      e: L`Un producto es cero cuando alguno de sus factores es cero. De $${pol([1, -a])} = 0$ se obtiene $x = ${a}$; de $${pol([k, b])} = 0$, $x = ${tq(r, 'frac')}$.`
    };
  },
  'ecu.trinomio'() {
    let p, q; do { p = R.nz(-8, 6); q = R.nz(-5, 9); } while (p >= q || p === -q || Math.abs(p * q) > 48); const s = p + q, m = p * q;
    return {
      type: 'num', rep: new Q(q), forme: 'libre', q: L`La ecuación $${pol([1, -s, m])} = 0$ tiene dos soluciones. ¿Cuál es la mayor?`, pieges: fautes(q,
        [p, L`$${p}$ es la otra solución, la menor.`], [-p, L`Los signos están al revés. La factorización es $(${pol([1, -p])})(${pol([1, -q])})$, y cada factor se anula en $${p}$ y en $${q}$.`], [-q, 'El signo está al revés: se busca el valor que anula el factor.'], [s, 'Esa es la suma de las dos soluciones.'], [m, 'Ese es el producto de las dos soluciones.']),
      e: L`Se buscan dos números cuyo producto sea $${m}$ y cuya suma sea $${-s}$: son $${-p}$ y $${-q}$. Entonces, $${pol([1, -s, m])} = (${pol([1, -p])})(${pol([1, -q])})$. Las soluciones son $${p}$ y $${q}$. La mayor es $${q}$.`
    };
  },
  'ecu.factorizar'() {
    const forma = R.ent(1, 4), F = (a, b) => `(${pol([a, b])})`, A = (a, b) => `(${a === 1 ? '' : `${a}*`}x${b < 0 ? '-' : '+'}${Math.abs(b)})`;
    let dado, rep, repTex, mal, e;
    if (forma === 1) { // factor común
      let k, a, b; do { k = R.ent(2, 6); a = R.ent(1, 5); b = R.nz(-7, 7); } while (pgcdN(a, b) > 1 || (a === 1 && Math.abs(b) === 1));
      dado = pol([k * a, k * b, 0]); rep = `${k}*x*${A(a, b)}`; repTex = `${k}x${F(a, b)}`; e = L`El factor común de los dos términos es $${k}x$: $${pol([k * a, 0, 0])} = ${k}x \times ${pol([a, 0])}$ y $${pol([k * b, 0])} = ${k}x \times ${Pa(b)}$. Entonces, $${dado} = ${repTex}$.`;
      mal = [[`${k}*x*${A(a, k * b)}`, L`Al sacar el factor $${k}x$, el segundo término también se divide entre $${k}$.`], [`${k}*x*${A(a, -b)}`, 'Revisa el signo del paréntesis: multiplica de nuevo para comprobar.']];
    } else if (forma === 2) { // diferencia de cuadrados
      let a, b; do { a = R.ent(1, 4); b = R.ent(2, 9); } while (pgcdN(a, b) > 1);
      dado = pol([a * a, 0, -b * b]); rep = `${A(a, b)}*${A(a, -b)}`; repTex = `${F(a, b)}${F(a, -b)}`; e = L`Es una diferencia de cuadrados: $${pol([a * a, 0, 0])} = ${a === 1 ? 'x^2' : `(${a}x)^2`}$ y $${b * b} = ${b}^2$. Como $u^2 - v^2 = (u + v)(u - v)$, se obtiene $${repTex}$.`;
      mal = [[`${A(a, -b)}^2`, L`$${F(a, -b)}^2 = ${pol([a * a, -2 * a * b, b * b])}$: aparece un término en $x$ que aquí no está.`], [`${A(a, b)}^2`, L`$${F(a, b)}^2 = ${pol([a * a, 2 * a * b, b * b])}$: aparece un término en $x$ que aquí no está.`]];
    } else if (forma === 3) { // trinomio cuadrado perfecto
      const b = R.nz(-9, 9);
      dado = pol([1, 2 * b, b * b]); rep = `${A(1, b)}^2`; repTex = `${F(1, b)}^2`; e = L`Es un trinomio cuadrado perfecto: $${b * b} = ${Math.abs(b)}^2$ y $${pol([2 * b, 0])} = 2 \times x \times ${Pa(b)}$. Entonces, $${dado} = ${repTex}$.`;
      mal = [[`${A(1, -b)}^2`, L`Con ese signo, el término en $x$ sería $${pol([-2 * b, 0])}$.`], [`${A(1, b)}*${A(1, -b)}`, L`Ese producto es $${pol([1, 0, -b * b])}$, una diferencia de cuadrados.`], [`${A(1, b * b)}^2`, L`Se tomó $${b * b}$ en lugar de su raíz cuadrada.`]];
    } else { // x² + bx + c
      let p, q; do { p = R.nz(-8, 8); q = R.nz(-8, 8); } while (p >= q || p === -q || Math.abs(p * q) > 40);
      dado = pol([1, p + q, p * q]); rep = `${A(1, p)}*${A(1, q)}`; repTex = `${F(1, p)}${F(1, q)}`; e = L`Se buscan dos números cuyo producto sea $${p * q}$ y cuya suma sea $${p + q}$: son $${p}$ y $${q}$. Entonces, $${dado} = ${repTex}$.`;
      mal = [[`${A(1, -p)}*${A(1, -q)}`, L`El producto de los números está bien, pero su suma sería $${-p - q}$, no $${p + q}$.`], [`${A(1, p)}*${A(1, -q)}`, L`Revisa los signos: el producto de los dos números debe ser $${p * q}$.`], [`${A(1, -p)}*${A(1, q)}`, L`Revisa los signos: el producto de los dos números debe ser $${p * q}$.`]];
    }
    return { type: 'expr', forme: 'factorisee', rep, repTex, q: L`Factoriza $${dado}$.`, pieges: fautes(rep, ...mal), e };
  },
  'ecu.soluciones'() {
    const k = R.ent(2, 9), c = k * k, T = [
      { s: `x^2 + ${c} = 0`, d: L`$x^2 = -${c}$ no tiene soluciones reales, porque un cuadrado nunca es negativo.` }, { s: `x^2 - ${c} = 0`, d: L`$x^2 = ${c}$ tiene dos soluciones: $${k}$ y $-${k}$.` },
      { s: `x^2 + ${c}x = 0`, d: L`$x(x + ${c}) = 0$ tiene dos soluciones: $0$ y $-${c}$.` }, { s: `x^2 + ${2 * k}x + ${c} = 0`, d: L`$(x + ${k})^2 = 0$ tiene una sola solución: $-${k}$.` }
    ], [i, preg] = R.choix([[0, 'no tiene soluciones reales'], [0, 'no tiene soluciones reales'], [3, 'tiene una sola solución real'], [1, 'tiene dos soluciones opuestas'], [2, 'tiene a $0$ como solución']]), orden = [i, ...[0, 1, 2, 3].filter(j => j !== i)];
    return { type: 'qcm', q: `¿Cuál de estas ecuaciones ${preg}?`, o: orden.map(j => `$${T[j].s}$`), pieges: ['', ...orden.slice(1).map(j => T[j].d)], e: T[i].d };
  },
  'ecu.discriminante'() {
    let p, q, r, s; do { p = R.ent(1, 3); q = R.nz(-5, 5); r = R.ent(1, 2); s = R.nz(-6, 6); } while (p * r < 2 || p * r > 5 || p * s + q * r === 0 || pgcdN(p, q) > 1 || pgcdN(r, s) > 1 || Math.abs(q * s) > 15 || p * s === q * r); // (px + q)(rx + s)
    const a = p * r, b = p * s + q * r, c = q * s, D = b * b - 4 * a * c, w = Math.sqrt(D), [x1, x2] = [new Q(-q, p), new Q(-s, r)].sort((u, v) => u.cmp(v));
    return {
      type: 'num', rep: new Q(D), forme: 'entier', q: L`Para resolver $${pol([a, b, c])} = 0$ con la fórmula general, primero se calcula el discriminante $b^2 - 4ac$. ¿Cuánto vale?`, pieges: fautes(D,
        [b * b + 4 * a * c, L`Revisa el signo: $4ac = 4 \times ${a} \times ${Pa(c)} = ${4 * a * c}$, y ese producto se resta.`], b < 0 && [-b * b - 4 * a * c, L`Revisa el cuadrado: $(${b})^2 = ${b * b}$, un número positivo.`], [w, L`Esa es la raíz cuadrada del discriminante, que se usa en el paso siguiente.`], [b * b - a * c, L`Falta el factor $4$: se resta $4ac$, no $ac$.`], [2 * b - 4 * a * c, L`$${Pa(b)}^2$ es $${Pa(b)} \times ${Pa(b)}$, no $${Pa(b)} \times 2$.`]),
      e: L`Aquí, $a = ${a}$, $b = ${b}$ y $c = ${c}$: $${Pa(b)}^2 - 4 \times ${a} \times ${Pa(c)} = ${b * b} ${c > 0 ? '-' : '+'} ${Math.abs(4 * a * c)} = ${D}$. Como es positivo, hay dos soluciones: $x = \dfrac{${-b} \pm ${w}}{${2 * a}}$, es decir, $${Fr(x1)}$ y $${Fr(x2)}$.`
    };
  },
  'ecu.lote'() {
    let x, k; do { x = R.ent(4, 15); k = R.ent(2, 9); } while (x === k); const A = x * (x + k), r = Math.round(Math.sqrt(A));
    return {
      type: 'num', rep: new Q(x), forme: 'entier', unite: 'm', q: L`Un lote rectangular mide $${k}$ m más de largo que de ancho. Su área es $${A}$ m². ¿Cuánto mide el ancho?`, pieges: fautes(x,
        [x + k, 'Ese es el largo.'], [-x - k, 'Es la otra solución de la ecuación, pero una longitud no puede ser negativa.'], [r, L`Se buscó un número que multiplicado por sí mismo dé $${A}$. Pero el lote no es cuadrado.`], [new Q(A - k, 2), 'Se resolvió como si el área fuera una suma. El área de un rectángulo es largo por ancho.'], [new Q(A, k), L`Se dividió el área entre $${k}$, que no es una de las dimensiones: es su diferencia.`]),
      e: L`Sea $x$ el ancho. Entonces, $x(x + ${k}) = ${A}$, es decir, $x^2 + ${k}x - ${A} = 0$, o $(x - ${x})(x + ${x + k}) = 0$. Las soluciones son $${x}$ y $-${x + k}$. El ancho es positivo: $${x}$ m.`
    };
  },
  'ecu.cuadrado'() {
    const a = R.nz(-9, 9), b = 2 * a, rep = a * a;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', q: L`¿Qué número hay que sumar a $${pol([1, b, 0])}$ para obtener un trinomio cuadrado perfecto?`, pieges: fautes(rep,
        [b * b, L`Se elevó al cuadrado $${b}$. Primero se toma la mitad: $${a}$.`], [a, L`$${a}$ es la mitad de $${b}$. Falta elevarla al cuadrado.`], [-rep, L`Con $-${rep}$, el término constante no sería un cuadrado.`], [Math.abs(b), L`Compara con $(x + a)^2 = x^2 + 2ax + a^2$: el último término es el cuadrado de $a$.`], [2 * Math.abs(b), 'Se duplicó el coeficiente. Hay que tomar la mitad y elevarla al cuadrado.']),
      e: L`En $(x + a)^2 = x^2 + 2ax + a^2$, el coeficiente de $x$ es $2a$. Aquí $2a = ${b}$, luego $a = ${a}$ y falta $a^2 = ${rep}$: $${pol([1, b, rep])} = (${pol([1, a])})^2$.`
    };
  },

  /* =========== SISTEMAS DE ECUACIONES =========== */
  'sis.pareja'() {
    let x, y, a, b, c, d, ops; const cumple = (u, v, p, q, r) => p * u + q * v === r;
    do {
      x = R.nz(-4, 6); y = R.nz(-4, 6); a = R.ent(1, 4); b = R.nz(-3, 4); c = R.nz(-3, 4); d = R.nz(-4, 3); const r = a * x + b * y, s = c * x + d * y;
      ops = [[x, y], [x + b, y - a], [x - d, y + c], [y, x]];
    } while (a * d - b * c === 0 || x === y || Math.abs(ops[1][0]) > 9 || Math.abs(ops[2][0]) > 9 || Math.abs(ops[1][1]) > 9 || Math.abs(ops[2][1]) > 9 || new Set(ops.map(String)).size < 4 || cumple(y, x, a, b, a * x + b * y) && cumple(y, x, c, d, c * x + d * y));
    const r = a * x + b * y, s = c * x + d * y, calc = combina, val = (p, q, u, v) => p * u + q * v, falla = ([u, v]) => (cumple(u, v, a, b, r) ? [c, d, s, 'primera', 'segunda'] : cumple(u, v, c, d, s) ? [a, b, r, 'segunda', 'primera'] : [a, b, r, '', 'primera']);
    return {
      type: 'qcm', q: L`¿Cuál pareja $(x, y)$ es solución del sistema $${sistema(ecu2(a, b, r), ecu2(c, d, s))}$?`, o: ops.map(([u, v]) => `$${parOrd(u, v)}$`),
      pieges: ['', ...ops.slice(1).map((o, i) => { const [p, q, t, si, no] = falla(o); return `${i === 2 ? 'Los valores de $x$ y de $y$ están intercambiados. ' : ''}${si ? `Cumple la ${si} ecuación, pero no la ${no}` : `No cumple la ${no} ecuación`}: $${calc(p, q, ...o)} = ${val(p, q, ...o)}$, y debe dar $${t}$.`; })],
      e: L`La solución cumple las dos ecuaciones a la vez. Con $x = ${x}$ e $y = ${y}$: $${calc(a, b, x, y)} = ${r}$, y también $${calc(c, d, x, y)} = ${s}$.`
    };
  },
  'sis.resolver'() {
    let x, y, a, b, c, d; const reduccion = R.vrai();
    do { x = R.nz(-5, 7); y = R.nz(-5, 7); a = R.ent(1, 5); b = reduccion ? R.nz(-4, 4) : R.choix([1, -1]); c = R.nz(-4, 5); d = reduccion ? -b : R.nz(-5, 5); } while (a * d - b * c === 0 || x === y || a + c === 0 || Math.abs(d) < 1 || (!reduccion && Math.abs(d) < 2) || c - d * a * b === 0);
    const r = a * x + b * y, s = c * x + d * y, q = L`Resuelve el sistema $${sistema(ecu2(a, b, r), ecu2(c, d, s))}$.`; let e;
    if (reduccion) { const A = a + c; e = L`Los términos con $y$ son opuestos: al sumar las dos ecuaciones, desaparecen. Queda $${pol([A, 0])} = ${r + s}$, luego $x = ${x}$. En la primera ecuación: $${prod(a, x)}${mas(b, 'y')} = ${r}$, luego $${Math.abs(b) === 1 ? '' : L`${pol([b, 0], 'y')} = ${r - a * x}$ e $`}y = ${y}$.`; }
    else { const m = -a * b, n = r * b, K = c + d * m; e = L`De la primera ecuación se despeja $y$: $y = ${pol([m, n])}$. Se reemplaza en la segunda: $${pol([c, 0])} ${d < 0 ? '-' : '+'} ${Math.abs(d)}(${pol([m, n])}) = ${s}$, es decir, $${pol([K, d * n])} = ${s}$. Entonces, $x = ${x}$ e $y = ${prod(m, x)}${mas(n)} = ${y}$.`; }
    return {
      type: 'gabarit', q, gabarit: '<span class="g-par">x =</span>[[0]]<span class="g-par">; y =</span>[[1]]', champs: [{ rep: new Q(x), forme: 'libre', court: true, nom: 'Valor de x' }, { rep: new Q(y), forme: 'libre', court: true, nom: 'Valor de y' }], repTex: L`x = ${x};\ y = ${y}`,
      pieges: fautes([x, y], [[y, x], L`Los valores están intercambiados: $x = ${x}$ e $y = ${y}$.`], [[x, -y], L`$x$ está bien. Revisa el signo de $y$ al reemplazar en la primera ecuación.`], [[-x, y], L`Revisa el signo de $x$: reemplaza tu pareja en las dos ecuaciones.`], [[-x, -y], 'Los dos signos están al revés: reemplaza tu pareja en las dos ecuaciones.']), e
    };
  },
  'sis.problema'() {
    const [A, As, B, Bs] = R.choix([['empanada', 'empanadas', 'jugo', 'jugos'], ['arepa', 'arepas', 'chocolate', 'chocolates'], ['buñuelo', 'buñuelos', 'café', 'cafés'], ['almojábana', 'almojábanas', 'aguapanela', 'aguapanelas']]), un = n => (/a$/.test(n) ? 'una' : 'un');
    let u, v, a, b, c, d; do { u = 500 * R.ent(4, 9); v = 500 * R.ent(5, 13); a = R.ent(1, 4); b = R.ent(1, 4); c = R.ent(1, 5); d = R.ent(1, 4); } while (a * d - b * c === 0 || u === v || (a === c && b === d) || a + b < 3 || c + d < 3);
    const r = a * u + b * v, s = c * u + d * v, primero = R.vrai(), rep = primero ? u : v, otro = primero ? v : u, nr = primero ? A : B, no = primero ? B : A, cosas = (n, m) => L`$${n}$ ${pl(n, A, As)} y $${m}$ ${pl(m, B, Bs)}`, det = a * d - b * c, D = primero ? r * d - b * s : a * s - c * r, g = primero ? pgcdN(b, d) : pgcdN(a, c), [m1, m2] = (primero ? [d, b] : [c, a]).map(t => t / g), V = primero ? 'x' : 'y', W = primero ? 'y' : 'x', k = Math.abs(det) / g, T = Math.abs(D) / g;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: 'pesos', q: L`En una tienda, ${cosas(a, b)} cuestan $${tq(r)}$ pesos. En la misma tienda, ${cosas(c, d)} cuestan $${tq(s)}$ pesos. ¿Cuánto cuesta ${un(nr)} ${nr}?`, pieges: fautes(rep,
        [otro, `Ese es el precio de ${un(no)} ${no}.`], [u + v, `Eso cuestan juntos ${un(A)} ${A} y ${un(B)} ${B}.`], [new Q(r, a + b), L`Se dividió el primer total entre $${a + b}$, como si todo costara lo mismo.`], [new Q(s, c + d), L`Se dividió el segundo total entre $${c + d}$, como si todo costara lo mismo.`], [Math.abs(r - s), 'Esa es la diferencia entre los dos totales.']),
      e: L`Sean $x$ el precio de ${un(A)} ${A} e $y$ el de ${un(B)} ${B}: $${sistema(ecu2(a, b, r), ecu2(c, d, s))}$. ` + (m1 === m2 ? L`Los coeficientes de $${W}$ son iguales: basta restar las dos ecuaciones. Queda ` : L`Para eliminar $${W}$, se multiplica ${m1 === 1 ? '' : L`la primera ecuación por $${m1}$`}${m1 !== 1 && m2 !== 1 ? ' y ' : ''}${m2 === 1 ? '' : L`la segunda${m1 === 1 ? ' ecuación' : ''} por $${m2}$`}, y se restan las dos. Queda `) + (k === 1 ? L`$${V} = ${tq(T)}$ pesos.` : L`$${k}${V} = ${tq(T)}$. Entonces, $${V} = ${tq(T)} \div ${k} = ${tq(rep)}$ pesos.`)
    };
  },
  'sis.plantear'() {
    const [txt, xs, ys, p, q, n, T] = R.choix([
      () => { const y = R.ent(4, 15), x = R.otro(5, 20, y); return [L`En una finca hay gallinas y conejos: en total, $${x + y}$ cabezas y $${2 * x + 4 * y}$ patas.`, 'el número de gallinas', 'el de conejos', 2, 4, x + y, 2 * x + 4 * y]; },
      () => { const y = R.ent(2, 8), x = R.otro(3, 9, y), [p, q] = R.choix([[2, 5], [3, 4], [2, 3], [3, 5]]); return [L`Un collar tiene $${x + y}$ esmeraldas: unas de $${p}$ quilates y otras de $${q}$ quilates. En total suman $${p * x + q * y}$ quilates.`, L`el número de esmeraldas de $${p}$ quilates`, L`el de esmeraldas de $${q}$ quilates`, p, q, x + y, p * x + q * y]; },
      () => { const y = R.ent(15, 50), x = R.otro(20, 60, y), [p, q] = R.choix([[12, 8], [15, 10], [20, 12]]); return [L`En un festival de tiple se vendieron $${x + y}$ boletas: las de adulto a $${p}$ mil pesos y las de niño a $${q}$ mil pesos. En total se recaudaron $${p * x + q * y}$ mil pesos.`, 'el número de boletas de adulto', 'el de boletas de niño', p, q, x + y, p * x + q * y]; }
    ])();
    const s1 = 'x + y';
    return {
      type: 'qcm', q: `${txt} Sea $x$ ${xs}, y sea $y$ ${ys}. ¿Cuál sistema representa la situación?`,
      o: [[`${s1} = ${n}`, `${p}x + ${q}y = ${T}`], [`${s1} = ${n}`, `${q}x + ${p}y = ${T}`], [`${s1} = ${T}`, `${p}x + ${q}y = ${n}`], [`${s1} = ${n}`, `${p + q}(x + y) = ${T}`]].map(([a, b]) => `$${sistema(a, b)}$`),
      pieges: ['', L`Los coeficientes están intercambiados: $${p}$ multiplica a $x$, y $${q}$ multiplica a $y$.`, L`Los totales están intercambiados: $${n}$ es el número total de elementos.`, L`Así, cada elemento valdría $${p} + ${q} = ${p + q}$. Cada grupo tiene su propio valor.`],
      e: L`La primera ecuación cuenta los elementos: $x + y = ${n}$. La segunda suma lo que aporta cada grupo: $${p}x + ${q}y = ${T}$.`
    };
  },
  'sis.tejo'() {
    let m, b; do { m = R.ent(1, 7); b = R.ent(1, 4); } while (m === b || 3 * m + 6 * b > 27 || m + b < 4); const n = m + b, T = 3 * m + 6 * b, pide = R.vrai(), rep = pide ? b : m, quien = R.choix(['Nicolás', 'Daniela', 'Jairo', 'Paula']);
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', q: L`En el tejo, una mecha vale $3$ puntos y una embocinada, $6$. Con $${n}$ jugadas de esos dos tipos, ${quien} sumó $${T}$ puntos. ¿Cuántas ${pide ? 'embocinadas' : 'mechas'} hizo?`, pieges: fautes(rep,
        [pide ? m : b, `Ese es el número de ${pide ? 'mechas' : 'embocinadas'}.`], [new Q(T, pide ? 6 : 3), L`Se dividió $${T}$ entre $${pide ? 6 : 3}$, como si todas las jugadas fueran ${pide ? 'embocinadas' : 'mechas'}.`], [T - 3 * n, L`Esos son los puntos de más respecto de $${n}$ mechas. Cada embocinada aporta $3$ puntos de más.`], [n, 'Ese es el número total de jugadas.'], [new Q(T, 9), 'Se supuso que hay tantas mechas como embocinadas.'], [new Q(n, 2), 'Se supuso que hay tantas mechas como embocinadas.']),
      e: L`Sean $x$ el número de mechas e $y$ el de embocinadas: $${sistema(`x + y = ${n}`, `3x + 6y = ${T}`)}$. Si las $${n}$ jugadas fueran mechas, habría $3 \times ${n} = ${3 * n}$ puntos. Sobran $${T} - ${3 * n} = ${T - 3 * n}$, y cada embocinada aporta $3$ de más: hay $${T - 3 * n} \div 3 = ${b}$ ${pl(b, 'embocinada', 'embocinadas')}${pide ? '' : L` y $${n} - ${b} = ${m}$ ${pl(m, 'mecha', 'mechas')}`}.`
    };
  },
  'sis.grafico'() {
    let x, y, m, k, b, c, ops; const en = (u, v) => Math.abs(u) <= 5 && Math.abs(v) <= 4;
    do { x = R.nz(-3, 3); y = R.nz(-3, 3); m = R.choix([1, -1, 2, -2]); k = R.choix([1, -1, 2, -2, .5, -.5]); b = y - m * x; c = y - k * x; ops = [[x, y], [y, x], [0, b], [0, c]]; } while (m === k || x === y || !en(0, b) || !en(0, c) || c % 1 !== 0 || b === c || b === 0 || c === 0 || new Set(ops.map(String)).size < 4);
    return {
      type: 'qcm', fig: { nom: 'repere', ...PLANO, courbes: [recta(m, b), { ...recta(k, c), acc: true }] }, q: 'Las dos rectas representan las ecuaciones de un sistema. ¿Cuál es la solución $(x, y)$ del sistema?', o: ops.map(([u, v]) => `$${parOrd(u, v)}$`),
      pieges: ['', 'Las coordenadas están intercambiadas: primero se lee la abscisa, en el eje horizontal.', L`Ese es el punto donde una de las rectas corta el eje $y$. No está en la otra recta.`, L`Ese es el punto donde una de las rectas corta el eje $y$. No está en la otra recta.`],
      e: L`La solución corresponde al punto que pertenece a las dos rectas, es decir, al punto donde se cortan. En el eje horizontal se lee $x = ${x}$; en el vertical, $y = ${y}$. La solución es $${parOrd(x, y)}$.`
    };
  },
  'sis.sustituir'() {
    let a, b, m, n, x, c; do { a = R.ent(2, 7); b = R.choix([-5, -4, -3, -2, 2, 3, 4, 5]); m = R.nz(-4, 5); n = R.nz(-9, 9); x = R.nz(-4, 5); c = a * x + b * (m * x + n); } while (a + b * m === 0 || Math.abs(m) === 1 || Math.abs(c) > 60 || a === b);
    const D = pol([m, n]), par = `${b < 0 ? '-' : '+'} ${Math.abs(b)}(${D})`;
    return {
      type: 'qcm', q: L`Para resolver el sistema $${sistema(`y = ${D}`, ecu2(a, b, c))}$, se reemplaza $y$ en la segunda ecuación. ¿Qué ecuación se obtiene?`,
      o: [`${a}x ${par} = ${c}`, `${a}x${mas(b * m, 'x')}${mas(n)} = ${c}`, `${a}x ${b < 0 ? '-' : '+'} (${D}) = ${c}`, `${a}(${D})${mas(b, 'y')} = ${c}`].map(t => `$${t}$`),
      pieges: ['', L`Falta el paréntesis: $${b}$ multiplica a toda la expresión $${D}$, también a $${n}$.`, L`Desapareció el coeficiente $${b}$ de $y$.`, L`$${D}$ es el valor de $y$, no el de $x$.`],
      e: L`Se escribe $${D}$, entre paréntesis, en lugar de $y$: $${a}x ${par} = ${c}$. Queda una ecuación con una sola incógnita, cuya solución es $x = ${x}$.`
    };
  },
  'sis.cuantas'() {
    let a, b, c; do { a = R.ent(1, 4); b = R.nz(-4, 4); c = R.nz(-6, 9); } while (pgcdN(pgcdN(a, b), c) > 1 || Math.abs(a) === Math.abs(b) && Math.abs(b) === Math.abs(c)); const k = R.choix([2, 3, -2, 4]), tipo = R.ent(0, 2);
    const e1 = ecu2(a, b, c), e2 = tipo === 0 ? ecu2(k * a, k * b, k * c + R.choix([-3, -1, 1, 5])) : tipo === 1 ? ecu2(k * a, k * b, k * c) : ecu2(k * a, -k * b, k * c), T = ['Ninguna', 'Infinitas', 'Una sola'];
    const razon = [
      [L`Los coeficientes de $x$ y de $y$ de la segunda ecuación son los de la primera multiplicados por $${k}$, pero el número de la derecha no: las rectas son paralelas y distintas.`, 'Las rectas son paralelas.'],
      [L`La segunda ecuación es la primera multiplicada por $${k}$: las dos representan la misma recta, y todos sus puntos son soluciones.`, 'Las dos ecuaciones representan la misma recta.'],
      [L`Los coeficientes de $x$ y de $y$ no son proporcionales: las rectas no son paralelas y se cortan en un solo punto.`, 'Las dos rectas se cortan en un punto.']][tipo];
    const orden = [tipo, ...[0, 1, 2].filter(i => i !== tipo)], por = { 0: 'No habría soluciones si las rectas fueran paralelas y distintas. ', 1: 'Habría infinitas soluciones si las dos ecuaciones representaran la misma recta. ', 2: 'Habría una sola solución si las rectas se cortaran en un punto. ' };
    return { type: 'qcm', q: L`¿Cuántas soluciones tiene el sistema $${sistema(e1, e2)}$?`, o: [...orden.map(i => T[i]), 'Dos'], pieges: ['', ...orden.slice(1).map(i => por[i] + razon[1]), 'Dos rectas distintas no se pueden cortar en dos puntos. Y si son la misma recta, tienen infinitos puntos en común.'], e: razon[0] };
  },
  'sis.determinante'() {
    let a, b, c, d; do { [a, b, c, d] = [0, 0, 0, 0].map(() => R.nz(-5, 7)); } while (a * d - b * c === 0 || [a, b, c, d].filter(v => v < 0).length > 2 || new Set([a, b, c, d]).size < 3); const rep = a * d - b * c;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', q: L`Calcula el determinante $\begin{vmatrix} ${a} & ${b} \\ ${c} & ${d} \end{vmatrix}$.`, pieges: fautes(rep,
        [a * d + b * c, 'Se sumaron los productos de las dos diagonales. Hay que restarlos.'], [-rep, 'La resta está al revés: primero va la diagonal que baja desde la izquierda.'], [a * b - c * d, 'Se multiplicaron las filas. Se multiplican las diagonales.'], [a * c - b * d, 'Se multiplicaron las columnas. Se multiplican las diagonales.'], [a * d, 'Falta restar el producto de la otra diagonal.']),
      e: L`Se multiplican las diagonales y se restan los resultados: $${a} \times ${Pa(d)} - ${Pa(b)} \times ${Pa(c)} = ${a * d} - ${Pa(b * c)} = ${rep}$. Como no es cero, un sistema con estos coeficientes tiene una sola solución.`
    };
  },
  'sis.suma'() {
    let a, b, x, y; do { a = R.ent(3, 8); b = R.ent(2, 7); x = R.ent(-3, 8); y = R.ent(-3, 8); } while (a <= b || x === y || x === 0 || y === 0 || x + y === 0 || a === b); const r = a * x + b * y, s = b * x + a * y, suma = R.vrai(.65), rep = suma ? x + y : x - y, k = suma ? a + b : a - b, t = suma ? r + s : r - s;
    return {
      type: 'num', rep: new Q(rep), forme: 'libre', q: L`Los números $x$ e $y$ cumplen $${sistema(ecu2(a, b, r), ecu2(b, a, s))}$. ¿Cuánto vale $x ${suma ? '+' : '-'} y$?`, pieges: fautes(rep,
        k !== 1 && [t, L`Ese es el valor de $${k}(x ${suma ? '+' : '-'} y)$. Falta dividir entre $${k}$.`], [x, L`Ese es el valor de $x$. Se pide $x ${suma ? '+' : '-'} y$.`], [y, L`Ese es el valor de $y$. Se pide $x ${suma ? '+' : '-'} y$.`], [suma ? x - y : x + y, L`Ese es el valor de $x ${suma ? '-' : '+'} y$.`], [-rep, 'La resta está al revés.']),
      e: k === 1 ? L`Al restar las dos ecuaciones se obtiene directamente $x - y = ${t}$. No hizo falta calcular $x$ ni $y$.`
        : L`Al ${suma ? 'sumar' : 'restar'} las dos ecuaciones, los dos coeficientes quedan con el mismo valor: $${k}x${mas(suma ? k : -k, 'y')} = ${t}$, es decir, $${k}(x ${suma ? '+' : '-'} y) = ${t}$. Entonces, $x ${suma ? '+' : '-'} y = ${t} \div ${k} = ${rep}$. No hizo falta calcular $x$ ni $y$.`
    };
  }
});

Object.assign(NOMS_GEN, {
  'ecu.lineal': 'Ecuaciones lineales', 'ecu.parentesis': 'Ecuaciones con paréntesis', 'ecu.fraccion': 'Ecuaciones con fracciones', 'ecu.plantear': 'Plantear una ecuación', 'ecu.problema': 'Problemas con una incógnita', 'ecu.caida': 'Ecuaciones de la forma ax² = c', 'ecu.factores': 'Producto igual a cero', 'ecu.trinomio': 'Ecuaciones cuadráticas', 'ecu.factorizar': 'Factorizar', 'ecu.soluciones': 'Número de soluciones', 'ecu.discriminante': 'Fórmula general', 'ecu.lote': 'Problema de área', 'ecu.cuadrado': 'Completar el cuadrado',
  'sis.pareja': 'Comprobar una solución', 'sis.resolver': 'Resolver un sistema', 'sis.problema': 'Problemas con dos incógnitas', 'sis.plantear': 'Plantear un sistema', 'sis.tejo': 'Puntos en el tejo', 'sis.grafico': 'Método gráfico', 'sis.sustituir': 'Método de sustitución', 'sis.cuantas': '¿Cuántas soluciones tiene el sistema?', 'sis.determinante': 'Determinantes', 'sis.suma': 'Sumar o restar ecuaciones'
});
