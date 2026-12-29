/* =====================================================================
   ÉDITION COLOMBIENNE · « Números y variación » (1/3) : réels, proportionnalité, puissances
   ---------------------------------------------------------------------
   Même contrat que generateurs.js, auquel ce fichier s'ajoute. Références : Estándares Básicos de Competencias (8.° et 9.°), Derechos
   Básicos de Aprendizaje de 8.° et 9.°, et la composante « numérico-variacional » du guide d'orientation Saber 9 (Icfes, 2025).
   Toutes les données des énoncés sont inventées, sauf les rares faits cités dans saber-9/mondes.js avec leur source.
   ===================================================================== */
const Dec = x => tq(x, 'dec');
const Pa = x => (Q.de(x).negatif ? `(${tq(x)})` : tq(x));
/* Polynôme en LaTeX, du plus haut degré au terme constant : pol([1, -5, 6]) = x^2 - 5x + 6. */
const pol = (cs, v = 'x') => {
  let s = '';
  cs.forEach((c, i) => {
    c = Q.de(c); if (c.nul) return;
    const g = cs.length - 1 - i, a = c.abs(), t = (g && a.egal(1) ? '' : tq(a)) + (g > 1 ? `${v}^${g}` : g ? v : '');
    s += s ? ` ${c.negatif ? '-' : '+'} ${t}` : (c.negatif ? '-' : '') + t;
  });
  return s || '0';
};
/* Fractions simples, pour les parts d'une finca, d'un chemin, d'une bourse. */
const PARTES = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]];
const potencia = (b, k) => `${b}^{${k}}`;
const suiteDiv = n => Array.from({ length: n }, (_, i) => i + 1).filter(k => n % k === 0);
/* Plan repéré commun, droite y = ax + b coupée au cadre, et courbe lisse d'une fonction ; « n » : points entiers dits à voix haute (figRepere, m1-base.js). */
const PLANO = { x: { min: -5, max: 5, pas: 1, ecrit: 1 }, y: { min: -4, max: 4, pas: 1, ecrit: 1 } };
const enteros = (f, X, Y) => { const n = []; for (let x = X.min; x <= X.max; x++) { const y = +f(x).toFixed(9); if (y >= Y.min && y <= Y.max && Number.isInteger(y)) n.push([x, y]); } return n; };
function recta(a, b, { x: X, y: Y } = PLANO) {
  const f = x => a * x + b, [u, v] = [Y.min, Y.max].map(y => (y - b) / a).concat(X.min, X.max).sort((s, t) => s - t).slice(1, 3);
  return { p: [[u, f(u)], [v, f(v)]], droit: true, n: enteros(f, X, Y) };
}
function curva(f, { x: X, y: Y } = PLANO, k = 160) {
  const h = (X.max - X.min) / k, p = [], dentro = x => f(x) >= Y.min && f(x) <= Y.max;
  const borde = (fuera, den) => { for (let i = 0; i < 40; i++) { const m = (fuera + den) / 2; if (dentro(m)) den = m; else fuera = m; } return [den, f(den)]; }; // là où la courbe croise le bord du cadre
  for (let i = 0; i <= k; i++) {
    const x = X.min + i * h, a = x - h;
    if (i && dentro(x) !== dentro(a)) p.push(dentro(x) ? borde(a, x) : borde(x, a));
    if (dentro(x)) p.push([x, f(x)]);
  }
  return { p, droit: true, n: enteros(f, X, Y) };
}

Object.assign(GEN, {
  /* =========== NÚMEROS REALES =========== */
  'rea.mayor'() {
    const n = R.choix([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19]), r = Math.sqrt(n), mayor = R.vrai();
    const vecinos = (lado, d, m) => Array.from({ length: m }, (_, i) => new Q(lado > 0 ? Math.ceil(r * d) + i : Math.floor(r * d) - i, d)).filter(v => !v.entier).map(v => ({ v, frac: d < 10, tex: d < 10 ? Fr(v) : Dec(v) }));
    const lado = s => ({ dec: vecinos(s, 10, 4), frac: [...vecinos(s, 2, 2), ...vecinos(s, 4, 3)] }), si = lado(mayor ? 1 : -1), no = lado(mayor ? -1 : 1);
    let ops;
    do {
      const f = R.ent(1, 2); ops = [R.choix(R.vrai() ? si.dec : si.frac), ...R.melange(no.frac).slice(0, f), ...R.melange(no.dec).slice(0, 3 - f)];
    } while (ops.length < 4 || ops.some((a, i) => ops.some((b, j) => i < j && a.v.egal(b.v))));
    const cuadrado = ({ v, frac, tex }) => (frac ? L`\left(${tex}\right)^2 = ${Fr(v.fois(v))} = ${Dec(v.fois(v))}` : `${tex}^2 = ${Dec(v.fois(v))}`), signo = o => (o.v.v > r ? '>' : '<');
    return {
      type: 'qcm', q: L`¿Cuál de estos números es ${mayor ? 'mayor' : 'menor'} que $\sqrt{${n}}$?`, o: ops.map(o => `$${o.tex}$`),
      pieges: ['', ...ops.slice(1).map(o => L`$${cuadrado(o)}$, que es ${mayor ? 'menor' : 'mayor'} que $${n}$: este número es ${mayor ? 'menor' : 'mayor'} que $\sqrt{${n}}$.`)],
      e: L`Todos son positivos, así que basta comparar sus cuadrados con $${n}$, el cuadrado de $\sqrt{${n}}$. Aquí, $${cuadrado(ops[0])}$ y $${Dec(ops[0].v.fois(ops[0].v))} ${signo(ops[0])} ${n}$. Los cuadrados de los otros tres números son ${mayor ? 'menores' : 'mayores'} que $${n}$.`
    };
  },
  'rea.raiz'() {
    const p = R.vrai(.3) ? 3 : 2, k = p === 3 ? R.ent(2, 5) : R.ent(3, 14), N = R.ent(k ** p + 1, (k + 1) ** p - 1), raiz = p === 3 ? L`\sqrt[3]{${N}}` : L`\sqrt{${N}}`, enContexto = R.vrai();
    const q = !enContexto ? L`¿Cuál es el mayor número entero que es menor que $${raiz}$?`
      : p === 2 ? L`Un patio cuadrado tiene un área de $${N}$ m². ¿Cuántos metros completos mide cada lado?` : L`Un tanque en forma de cubo tiene un volumen de $${N}$ m³. ¿Cuántos metros completos mide cada arista?`;
    return {
      type: 'num', rep: new Q(k), forme: 'entier', unite: enContexto ? 'm' : undefined, q, pieges: fautes(k,
        [k + 1, L`$${k + 1}^${p} = ${(k + 1) ** p}$, que es mayor que $${N}$: ya te pasaste.`],
        p === 3 && [Math.floor(Math.sqrt(N)), L`Se buscó un número que al cuadrado se acerque a $${N}$. Aquí se multiplica tres veces por sí mismo: $${k} \times ${k} \times ${k} = ${k ** 3}$.`],
        [Math.floor(N / p), p === 2 ? L`Se dividió $${N}$ entre $2$. Aquí se busca un número que, multiplicado por sí mismo, dé $${N}$.` : L`Se dividió $${N}$ entre $3$. Aquí se busca un número que, elevado al cubo, dé $${N}$.`],
        enContexto && p === 2 && [Math.floor(N / 4), L`Dividir entre $4$ sirve con el perímetro. El área de un cuadrado es lado por lado.`],
        [k - 1, L`Es menor, pero no es el mayor posible: $${k}^${p} = ${k ** p}$ todavía es menor que $${N}$.`]),
      e: L`$${k}^${p} = ${k ** p}$ y $${k + 1}^${p} = ${(k + 1) ** p}$. Como $${N}$ está entre $${k ** p}$ y $${(k + 1) ** p}$, el número buscado está entre $${k}$ y $${k + 1}$: su parte entera es $${k}$.`
    };
  },
  'rea.distancia'() {
    const clima = R.vrai(), a = new Q(-R.ent(clima ? 2 : 3, clima ? 11 : 19), 2), mismoLado = !clima && R.vrai(.35); let b; do { b = mismoLado ? new Q(-R.ent(1, 15), 2) : new Q(R.ent(1, clima ? 26 : 15), 2); } while (b.cmp(a) <= 0 || (a.entier && b.entier && R.vrai(.8)));
    const rep = b.moins(a), restas = b.abs().moins(a.abs());
    return {
      type: 'num', rep, forme: 'libre', unite: clima ? '°C' : undefined, pieges: fautes(rep,
        [mismoLado ? a.abs().plus(b.abs()) : restas, mismoLado ? 'Se sumaron las dos distancias a cero. Pero los dos números están del mismo lado del cero.' : 'Se restaron las distancias a cero. Pero el cero está entre los dos números: esas distancias se suman.'],
        [rep.neg(), clima ? 'El valor es correcto, pero el signo no: la temperatura subió.' : 'Una distancia nunca es negativa: se toma el valor absoluto de la diferencia.'],
        [a.abs(), clima ? L`Eso es lo que subió hasta llegar a $0$ °C. Después siguió subiendo.` : L`Esa es la distancia entre $${tq(a)}$ y $0$.`], [b.abs(), clima ? L`Eso es lo que subió a partir de $0$ °C. Pero comenzó bajo cero.` : L`Esa es la distancia entre $${tq(b)}$ y $0$.`]),
      q: clima ? L`Al amanecer, la temperatura en el páramo era de $${tq(a)}$ °C. Al mediodía era de $${tq(b)}$ °C. ¿Cuántos grados subió?` : L`En la recta numérica, ¿cuál es la distancia entre $${tq(a)}$ y $${tq(b)}$?`,
      e: L`Se resta el menor del mayor: $${tq(b)} - ${Pa(a)} = ${tq(b)} + ${tq(a.abs())} = ${tq(rep)}$.${mismoLado ? '' : L` En la recta: $${tq(a.abs())}$ para llegar a $0$ y $${tq(b)}$ más.`}`
    };
  },
  'rea.finca'() {
    const a = new Q(...R.choix(PARTES)), b = new Q(...R.choix(PARTES)), uno = new Q(1), queda = uno.moins(a), platano = queda.fois(b), libre = queda.fois(uno.moins(b)), sinSembrar = R.vrai(), rep = sinSembrar ? libre : platano, mal = uno.moins(a).moins(b);
    return {
      type: 'num', rep, forme: 'libre', ecr: 'frac', pieges: fautes(rep,
        sinSembrar ? !mal.negatif && !mal.nul && [mal, L`Se restó $${Fr(b)}$ de toda la finca. Pero ese $${Fr(b)}$ se refiere a lo que quedaba después del café.`] : [b, L`$${Fr(b)}$ es la parte de lo que quedaba, no de toda la finca.`],
        sinSembrar ? [platano, 'Esa es la parte sembrada con plátano. Se pide la parte sin sembrar.'] : [libre, 'Esa es la parte que quedó sin sembrar. Se pide la parte con plátano.'],
        [queda, 'Eso es lo que quedaba después de sembrar el café, antes de sembrar el plátano.'],
        [a.fois(b), L`Se tomó $${Fr(b)}$ de la parte sembrada con café. Hay que tomarlo de lo que quedaba.`], [a.plus(platano), 'Esa es toda la parte sembrada, con café y con plátano.'], [a, 'Esa es la parte sembrada con café.']),
      q: L`Una familia sembró $${Fr(a)}$ de su finca con café. De lo que quedaba, sembró $${Fr(b)}$ con plátano. ¿Qué fracción de toda la finca ${sinSembrar ? 'quedó sin sembrar' : 'está sembrada con plátano'}?`,
      e: L`Después del café queda $1 - ${Fr(a)} = ${Fr(queda)}$ de la finca. ` + (sinSembrar ? L`De esa parte, $1 - ${Fr(b)} = ${Fr(uno.moins(b))}$ sigue libre: $${Fr(queda)} \times ${Fr(uno.moins(b))} = ${Fr(rep)}$.` : L`El plátano ocupa $${Fr(b)}$ de esa parte: $${Fr(queda)} \times ${Fr(b)} = ${Fr(rep)}$.`)
    };
  },
  'rea.irracional'() {
    const n = R.choix([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17, 18, 20, 24, 27]), k = R.ent(4, 12), [a, b] = R.choix([[2, 3], [3, 4], [5, 2], [4, 5], [7, 3]]), [p, f] = R.choix([['27', [3, 11]], ['45', [5, 11]], ['6', [2, 3]], ['18', [2, 11]], ['142857', [1, 7]]]), [c, d] = R.choix([[5, 3], [7, 6], [11, 9], [4, 7]]);
    const [bien, porque] = R.vrai(.75) ? [L`$\sqrt{${n}}$`, L`$${n}$ no es el cuadrado de un número entero, y entonces $\sqrt{${n}}$ no se puede escribir como fracción de enteros`] : [L`$0{,}1010010001\ldots$, con un cero más en cada grupo`, 'sus cifras siguen una regla, pero ningún bloque se repite siempre igual: no es periódico'];
    const mal = R.melange([
      [L`$\sqrt{${k * k}}$`, L`$\sqrt{${k * k}} = ${k}$: es un número entero.`],
      [L`$\dfrac{22}{7}$`, L`Es una fracción de enteros, o sea, un número racional. Se usa como aproximación de $\pi$, pero no es igual a $\pi$.`],
      ['$3{,}1416$', L`Tiene solo cuatro cifras decimales: es la fracción $\dfrac{31\,416}{10\,000}$. Es una aproximación de $\pi$, no es $\pi$.`],
      [L`$0{,}\overline{${p}}$`, L`Es un decimal infinito, pero periódico: es igual a $\dfrac{${f[0]}}{${f[1]}}$.`],
      [L`$\sqrt{\dfrac{${a * a}}{${b * b}}}$`, L`$\sqrt{\dfrac{${a * a}}{${b * b}}} = \dfrac{${a}}{${b}}$: es una fracción de enteros.`],
      [L`$-\dfrac{${c}}{${d}}$`, 'Es una fracción de enteros: es racional, aunque sea negativo y su expansión decimal sea infinita.']
    ]).slice(0, 3);
    return { type: 'qcm', q: '¿Cuál de estos números es irracional?', o: [bien, ...mal.map(m => m[0])], pieges: ['', ...mal.map(m => m[1])], e: `Es irracional el que no se puede escribir como fracción de enteros. En este caso, ${porque}. Los otros tres son racionales.` };
  },
  'rea.recta'() {
    const n = R.choix([2, 3, 4, 5, 6, 8]), s = R.ent(-3, 3), tramos = n > 5 ? 2 : 3; let k; do { k = R.ent(1, tramos * n - 1); } while (k % n === 0);
    const j = k % n, base = s + Math.floor(k / n), rep = new Q(base * n + j, n), marcas = new Q(1, n);
    return {
      type: 'num', rep, forme: 'libre', ecr: 'frac', fig: { nom: 'graduee', reperes: Array.from({ length: tramos + 1 }, (_, i) => String(s + i)), n, k }, pieges: fautes(rep,
        n !== 10 && [new Q(base).plus(new Q(j, 10)), L`Cada parte no vale una décima: la unidad está dividida en $${n}$ partes iguales, no en $10$.`],
        base < 0 && [new Q(base).moins(new Q(j, n)), L`Ese número está a la izquierda de $${base}$. Hacia la derecha, los números aumentan.`],
        n > 2 && [new Q(base).plus(new Q(j, n - 1)), L`Se contaron las marcas entre los dos enteros. Lo que cuenta son las partes: hay $${n}$.`],
        [new Q(base).plus(new Q(n - j, n)), L`Se contaron las partes desde $${base + 1}$ hacia la izquierda. Desde $${base}$ hasta A hay $${j}$.`], [new Q(j, n), L`Eso es lo que hay entre $${base}$ y A. Falta sumar $${base}$.`], [new Q(base + 1).plus(new Q(j, n)), L`A está entre $${base}$ y $${base + 1}$.`]),
      q: '¿Qué número representa el punto A?', e: L`Entre dos enteros consecutivos hay $${n}$ partes iguales: cada una vale $${Fr(marcas)}$. A está $${j}$ ${pl(j, 'parte', 'partes')} a la derecha de $${base}$: $${base} + ${Fr(new Q(j, n))} = ${Fr(rep)}$.`
    };
  },
  'rea.orden'() {
    const [n, frs, decs] = R.choix([[2, [[7, 5], [3, 2], [4, 3]], ['1.45', '1.3']], [3, [[7, 4], [5, 3], [9, 5]], ['1.7', '1.85']], [5, [[9, 4], [7, 3], [11, 5]], ['2.3', '2.15']], [6, [[5, 2], [12, 5], [7, 3]], ['2.6', '2.45']], [7, [[8, 3], [5, 2], [11, 4]], ['2.6', '2.7']]]), neg = R.vrai(.4), sg = neg ? '-' : '';
    const it = [{ val: Q.lire(Math.sqrt(n).toFixed(7)), tex: L`\sqrt{${n}}`, dec: L`\sqrt{${n}} \approx ${Dec(Q.lire(Math.sqrt(n).toFixed(2)))}` },
      ...R.melange(frs).slice(0, 2).map(([a, b]) => { const v = new Q(a, b), d = decimales(v); return { val: v, tex: Fr(v), dec: d ? L`${Fr(v)} = ${Dec(v)}` : L`${Fr(v)} \approx ${Dec(Q.lire(v.v.toFixed(2)))}` }; }),
      ...R.melange(decs).slice(0, 1).map(t => ({ val: Q.lire(t), tex: Dec(Q.lire(t)), dec: '' }))].map(x => ({ ...x, val: neg ? x.val.neg() : x.val, tex: sg + x.tex }));
    const tri = it.slice().sort((x, y) => x.val.cmp(y.val)), al = tri.map(x => x.val).reverse();
    return {
      type: 'ordre', items: R.melange(it.map(({ val, tex }) => ({ val, tex }))), pieges: [[al, neg ? 'Se ordenaron según su distancia a cero. Entre dos números negativos, el menor es el que está más lejos de cero.' : 'Es el orden contrario: se pide de menor a mayor.']],
      q: 'Ordena estos números de menor a mayor.',
      e: L`Se comparan sus expresiones decimales: ${it.filter(x => x.dec).map(x => `$${x.dec}$`).join('; ')}. ${neg ? 'Entre dos números negativos, el menor es el que está más lejos de cero. ' : ''}Entonces, $${tri.map(x => x.tex).join(' < ')}$.`
    };
  },
  'rea.generatriz'() {
    const tipo = R.ent(1, 3), d = R.ent(1, 8); let c, m, tex, cuenta, rep, mal;
    if (tipo === 1) { rep = new Q(d, 9); tex = L`0{,}\overline{${d}}`; cuenta = [10, 1, `${d}{,}${`${d}`.repeat(3)}\\ldots`, d, 9]; mal = [[new Q(d, 10), L`$${Fr(new Q(d, 10))}$ es $0{,}${d}$, con una sola cifra decimal. Aquí el $${d}$ se repite sin fin.`], [new Q(d, 90), L`Así se obtendría $0{,}0${d}${d}${d}\ldots$, diez veces menor.`], [new Q(d, 99), L`Con $99$ en el denominador, el período tendría dos cifras: $0{,}0${d}0${d}\ldots$`]]; }
    else if (tipo === 2) { do { m = R.ent(12, 87); } while (m % 11 === 0); rep = new Q(m, 99); tex = L`0{,}\overline{${m}}`; cuenta = [100, 1, `${m}{,}${`${m}`.repeat(2)}\\ldots`, m, 99]; mal = [[new Q(m, 100), L`$${Fr(new Q(m, 100))}$ es $0{,}${m}$, con dos cifras decimales. Aquí el bloque $${m}$ se repite sin fin.`], [new Q(m, 90), 'El período tiene dos cifras: el denominador es $99$, no $90$.'], [new Q(m, 999), 'El período tiene dos cifras: el denominador tiene dos nueves, no tres.']]; }
    else { do { c = R.ent(1, 8); } while (c === d); m = 10 * c + d; rep = new Q(m - c, 90); tex = L`0{,}${c}\overline{${d}}`; cuenta = [100, 10, `${m}{,}${`${d}`.repeat(3)}\\ldots`, m - c, 90, `${c}{,}${`${d}`.repeat(3)}\\ldots`]; mal = [[new Q(m, 90), L`Falta restar la parte que no se repite: $${m} - ${c} = ${m - c}$.`], [new Q(m, 99), L`Así se obtiene $0{,}\overline{${m}}$, donde se repiten las dos cifras. Aquí solo se repite el $${d}$.`], [new Q(m, 100), L`Ese es el decimal finito $0{,}${m}$. Aquí el $${d}$ se repite sin fin.`]]; }
    const [A, B, xA, dif, den, xB] = cuenta, xs = B === 1 ? 'x' : `${B}x`;
    return {
      type: 'num', rep, forme: 'irreductible', ecr: 'frac', pieges: fautes(rep, ...mal), q: L`Escribe $${tex}$ como una fracción irreducible.`,
      e: L`Sea $x = ${tex}$. Entonces $${A}x = ${xA}$${xB ? L` y $${xs} = ${xB}$` : ''}. Al restar $${xs}$, desaparece la parte infinita: $${den}x = ${dif}$ y $x = \dfrac{${dif}}{${den}}${pgcdN(dif, den) > 1 ? ` = ${Fr(rep)}` : ''}$.`
    };
  },

  /* =========== PROPORCIONALIDAD =========== */
  'prp.sombra'() {
    const [h, s] = R.choix([['2', '1.5'], ['2', '2.5'], ['3', '2'], ['1.5', '2'], ['1.8', '1.2'], ['2', '1.6'], ['2.5', '2']]).map(Q.lire), alta = R.vrai(.65); let S, H;
    do { S = new Q(R.ent(20, 72)); H = S.fois(h).div(s); } while (!H.entier || H.cmp(30) < 0 || H.cmp(60) > 0 || H.egal(S));
    const [dato, rep, m, k] = alta ? [S, H, h, s] : [H, S, s, h], razon = m.div(k); // rep = dato × m ÷ k
    return {
      type: 'num', rep, forme: 'libre', unite: 'm', pieges: fautes(rep,
        [dato.fois(k).div(m), 'La razón se usó al revés. Compara: en el poste, ¿cuál es mayor, la altura o la sombra?'], [dato.plus(m).moins(k), L`Se sumó o se restó la misma diferencia que en el poste, $${tq(m.moins(k).abs())}$ m. Pero las medidas son proporcionales: se multiplican, no se suman.`],
        [dato.fois(m), L`Se multiplicó por $${tq(m)}$, pero falta dividir entre $${tq(k)}$.`], [dato.div(k), L`Se dividió entre $${tq(k)}$, pero falta multiplicar por $${tq(m)}$.`]),
      q: L`A cierta hora, un poste de $${tq(h)}$ m de altura proyecta una sombra de $${tq(s)}$ m. ${alta ? L`A esa misma hora, la sombra de una palma de cera mide $${tq(S)}$ m. ¿Cuál es la altura de la palma?` : L`Cerca del poste hay una palma de cera de $${tq(H)}$ m de altura. ¿Cuánto mide su sombra a esa misma hora?`}`,
      e: L`A la misma hora, la altura y la sombra son directamente proporcionales. En el poste, ${alta ? 'la altura es' : 'la sombra es'} $${tq(m)} \div ${tq(k)} = ${tq(razon)}$ veces ${alta ? 'la sombra' : 'la altura'}. En la palma también: $${tq(dato)} \times ${tq(razon)} = ${tq(rep)}$ m.`
    };
  },
  'prp.directa'() {
    const C = R.choix([
      { u: R.ent(30, 45), un: 'libra', la: 'una', de: 'libras', que: 'tazas', q: (a, y, b) => L`Con $${a}$ libras de café se preparan $${y}$ tazas. ¿Cuántas tazas se preparan con $${b}$ libras?` },
      { u: 1000 * R.ent(18, 28), un: 'libra', la: 'una', de: 'libras', que: 'pesos', q: (a, y, b) => L`En una tienda, $${a}$ libras de café cuestan $${y}$ pesos. ¿Cuánto cuestan $${b}$ libras?` },
      { u: R.ent(14, 22), un: 'galón', la: 'un', de: 'galones', que: 'km', q: (a, y, b) => L`Con $${a}$ galones de gasolina, una chiva recorre $${y}$ km. ¿Cuántos kilómetros recorre con $${b}$ galones?` },
      { u: 100 * R.ent(18, 32), un: 'metro', la: 'un', de: 'metros', que: 'pesos', q: (a, y, b) => L`Para adornar una pollera de cumbia se compran $${a}$ metros de cinta y se pagan $${y}$ pesos. ¿Cuánto cuestan $${b}$ metros de la misma cinta?` }
    ]), a = R.ent(3, 6); let b; do { b = R.ent(4, 12); } while (b <= a || b % a === 0);
    const y = C.u * a, rep = C.u * b;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: C.que, pieges: fautes(rep,
        [C.u, `Ese es el valor para ${C.la} ${C.la === 'una' ? 'sola' : 'solo'} ${C.un}.`], [C.u * (b - a), L`Eso corresponde solo a $${b - a}$ ${pl(b - a, C.un, C.de)}, la diferencia entre $${b}$ y $${a}$.`], [y * b, L`Se multiplicó por $${b}$, pero falta dividir entre $${a}$.`],
        [y + (b - a), 'Se sumó la misma cantidad a los dos valores. En la proporcionalidad directa se multiplica por el mismo número.'], [2 * y, L`Al pasar de $${a}$ a $${b}$, la cantidad no se duplica exactamente.`]),
      q: C.q(tq(a), tq(y), tq(b)), e: L`El valor para ${C.la} ${C.un} es $${tq(y)} \div ${a} = ${tq(C.u)}$. Para $${b}$ ${C.de}: $${tq(C.u)} \times ${b} = ${tq(rep)}$.`
    };
  },
  'prp.inversa'() {
    const C = R.choix([
      { w: [3, 12], u: 'días', q: (w, d, v) => L`$${w}$ recolectores de café tardan $${d}$ días en recoger una cosecha. Si todos trabajan al mismo ritmo, ¿cuántos días tardan $${v}$ recolectores?`, total: 'jornadas de trabajo', menos: 'Con menos recolectores se tarda más, no menos.', mas: 'Con más recolectores se tarda menos, no más.' },
      { w: [2, 8], u: 'horas', q: (w, d, v) => L`$${w}$ llaves iguales llenan un tanque en $${d}$ horas. ¿En cuántas horas lo llenan $${v}$ llaves como esas?`, total: 'horas para una sola llave', menos: 'Con menos llaves se tarda más, no menos.', mas: 'Con más llaves se tarda menos, no más.' },
      { w: [4, 15], u: 'días', q: (w, d, v) => L`En una finca, el alimento alcanza para $${w}$ caballos durante $${d}$ días. ¿Para cuántos días alcanza si hay $${v}$ caballos?`, total: 'raciones de un día', menos: 'Con menos caballos el alimento dura más, no menos.', mas: 'Con más caballos el alimento dura menos, no más.' }
    ]); let w, v, d, rep; do { w = R.ent(...C.w); v = R.ent(...C.w); rep = R.ent(3, 24); d = v * rep / w; } while (w === v || !Number.isInteger(d) || d < 3 || d > 30 || d === rep);
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: C.u, pieges: fautes(rep,
        [new Q(d * v, w), `Se usó una proporcionalidad directa. ${v < w ? C.menos : C.mas}`], [w * d, L`Eso es $${w} \times ${d}$, el total de ${C.total}. Falta repartirlo entre $${v}$.`], d + w - v > 0 && [d + w - v, 'Se compensó con una suma. En la proporcionalidad inversa, lo que no cambia es el producto.'], [new Q(d, v), L`Falta tener en cuenta los $${w}$ del comienzo.`]),
      q: C.q(w, d, v), e: L`Las dos cantidades son inversamente proporcionales: su producto no cambia. En total hay $${w} \times ${d} = ${w * d}$ ${C.total}. Entre $${v}$: $${w * d} \div ${v} = ${rep}$ ${C.u}.`
    };
  },
  'prp.tabla'() {
    const inversa = R.vrai(.6); let x, y;
    if (inversa) { const P = R.choix([24, 36, 48, 60, 72, 90, 120]), div = suiteDiv(P).filter(k => k > 1 && k < 25); x = R.melange(div).slice(0, 3); y = x.map(k => P / k); } else { const k = R.ent(3, 9); x = R.melange([2, 3, 4, 5, 6, 7, 8, 10, 12]).slice(0, 3); y = x.map(a => a * k); }
    const orden = [0, 1].sort((i, j) => x[i] - x[j]); x = [...orden.map(i => x[i]), x[2]]; y = [...orden.map(i => y[i]), y[2]];
    const rep = y[2], k = new Q(y[0], x[0]);
    return {
      type: 'num', rep: new Q(rep), forme: 'libre', pieges: fautes(rep,
        inversa ? [k.fois(x[2]), 'Se multiplicó siempre por el mismo número: eso es una proporcionalidad directa. Aquí, el producto es constante.'] : [new Q(x[0] * y[0], x[2]), 'Se mantuvo constante el producto: eso es una proporcionalidad inversa. Aquí, el cociente es constante.'],
        y[1] + x[2] - x[1] > 0 && [y[1] + x[2] - x[1], 'Se sumó la misma diferencia en las dos filas. La proporcionalidad se ve en los productos o en los cocientes, no en las diferencias.'], y[1] - (x[2] - x[1]) > 0 && [y[1] - (x[2] - x[1]), 'Se compensó una diferencia con otra. En la proporcionalidad inversa, lo que no cambia es el producto.'],
        inversa ? [x[0] * y[0], L`Ese es el producto constante. Falta dividirlo entre $${x[2]}$.`] : [k, L`Esa es la constante de proporcionalidad. Falta multiplicarla por $${x[2]}$.`]),
      q: L`En esta tabla, $x$ e $y$ son ${inversa ? 'inversamente' : 'directamente'} proporcionales.${tabla([['$x$', ...x.map(t => `$${t}$`)], ['$y$', `$${y[0]}$`, `$${y[1]}$`, '?']])}¿Qué valor falta?`,
      e: inversa ? L`El producto es constante: $${x[0]} \times ${y[0]} = ${x[1]} \times ${y[1]} = ${x[0] * y[0]}$. Entonces, el valor que falta es $${x[0] * y[0]} \div ${x[2]} = ${rep}$.` : L`El cociente es constante: $${y[0]} \div ${x[0]} = ${y[1]} \div ${x[1]} = ${tq(k)}$. Entonces, el valor que falta es $${x[2]} \times ${tq(k)} = ${rep}$.`
    };
  },
  'prp.descuento'() {
    const [cosa, min, max] = R.choix([['Una mochila wayuu', 12, 24], ['Un sombrero vueltiao', 10, 30], ['Una ruana de lana', 14, 28], ['Unos tenis', 16, 40]]), P = 10000 * R.ent(min, max), sube = R.vrai(.3), p = R.choix(sube ? [5, 10, 15, 20] : [10, 15, 20, 25, 30, 40]), d = P * p / 100, rep = sube ? P + d : P - d;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: 'pesos', pieges: fautes(rep,
        [d, sube ? 'Eso es lo que aumenta. Se pide el nuevo precio.' : 'Eso es lo que se descuenta. Se pide lo que se paga.'], [sube ? P - d : P + d, sube ? 'Se restó el aumento. El precio sube.' : 'Se sumó el descuento. El precio baja.'],
        P % p === 0 && [sube ? P + P / p : P - P / p, L`Se dividió el precio entre $${p}$. El $${p}$ % se calcula multiplicando por $\dfrac{${p}}{100}$.`], [sube ? P + p : P - p, L`Se ${sube ? 'sumaron' : 'restaron'} $${p}$ pesos, no el $${p}$ %.`]),
      q: L`${cosa} ${/Unos/.test(cosa) ? 'cuestan' : 'cuesta'} $${tq(P)}$ pesos. ${sube ? L`El precio sube un $${p}$ %. ¿Cuál es el nuevo precio?` : L`En una feria, el precio tiene un descuento del $${p}$ %. ¿Cuánto se paga?`}`,
      e: L`El $${p}$ % de $${tq(P)}$ es $${tq(P)} \times \dfrac{${p}}{100} = ${tq(d)}$. El precio ${sube ? 'final es' : 'que se paga es'} $${tq(P)} ${sube ? '+' : '-'} ${tq(d)} = ${tq(rep)}$ pesos. También se puede multiplicar por $${Dec(new Q(sube ? 100 + p : 100 - p, 100))}$.`
    };
  },
  'prp.aleacion'() {
    let M, c; do { M = R.choix([120, 150, 160, 180, 200, 240, 250, 300, 350, 400]); c = R.choix([15, 20, 25, 30, 35, 40, 45]); } while (M * c % 100 || M * c / 100 === c);
    const cobre = M * c / 100, oro = M - cobre, frente = new Q(100 * cobre, oro);
    return {
      type: 'num', rep: new Q(c), forme: 'entier', unite: '%', pieges: fautes(c,
        [100 - c, 'Ese es el porcentaje de oro. Se pide el de cobre.'], [cobre, 'Esos son los gramos de cobre. Falta compararlos con la masa total.'], [frente, L`Se comparó el cobre con el oro. Un porcentaje de la pieza compara con toda la pieza, $${M}$ g.`], [new Q(M, cobre), 'Se dividió al revés: la parte se divide entre el total.']),
      q: L`La tumbaga es una aleación de oro y cobre. Una pieza de tumbaga de $${M}$ g contiene $${oro}$ g de oro; el resto es cobre. ¿Qué porcentaje de la pieza es cobre?`,
      e: L`Hay $${M} - ${oro} = ${cobre}$ g de cobre. Respecto del total: $\dfrac{${cobre}}{${M}} = ${Dec(new Q(c, 100))}$, es decir, el $${c}$ %.`
    };
  },
  'prp.escala'() {
    const E = R.choix([25000, 50000, 100000, 200000, 250000, 500000]); let d, rep; do { d = new Q(R.ent(4, 24), 2); rep = d.fois(E).div(100000); } while (rep.cmp(1) < 0 || decimales(rep).dec.length > 2);
    return {
      type: 'num', rep, forme: 'libre', unite: 'km', pieges: fautes(rep,
        [rep.fois(10), L`Hay un error de un factor $10$ en la conversión: $1$ km son $100\,000$ cm.`], [rep.fois(100), L`Se dividió entre $1000$, como si $1$ km tuviera $1000$ cm. Un kilómetro tiene $1000$ m, y cada metro, $100$ cm.`], [rep.div(10), L`Se dividió demasiado: $1$ km son $100\,000$ cm, no $1\,000\,000$.`], [d.fois(E), 'Esos son los centímetros reales. Falta convertirlos a kilómetros.'], [new Q(E).div(d).div(100000), 'Se dividió la escala entre la distancia. Cada centímetro del mapa representa la misma longitud: se multiplica.']),
      q: L`En un mapa a escala $1:${tq(E)}$, dos pueblos están a $${tq(d)}$ cm en línea recta. ¿A cuántos kilómetros están en la realidad?`,
      e: L`Cada centímetro del mapa representa $${tq(E)}$ cm, es decir, $${tq(new Q(E, 100000))}$ km, porque $1$ km son $100\,000$ cm. Entonces: $${tq(d)} \times ${tq(new Q(E, 100000))} = ${tq(rep)}$ km.`
    };
  },
  'prp.reparto'() {
    let h; do { h = [R.ent(1, 4), R.ent(2, 6), R.ent(4, 9)]; } while (h[0] >= h[1] || h[1] >= h[2]); const T = somme(h), u = 1000 * R.ent(8, 20) * (T % 3 ? 3 : 1), S = u * T, i = R.choix([0, 1, 2]), rep = u * h[i];
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: 'pesos', pieges: fautes(rep,
        [new Q(S, 3), 'Eso sería repartir en partes iguales. Pero no trabajaron el mismo tiempo.'], [u, 'Eso es lo que corresponde a una sola hora de trabajo.'], [new Q(S, h[i]), L`Se dividió el total entre $${h[i]}$. Hay que dividirlo entre todas las horas trabajadas, $${T}$.`], ...[0, 1, 2].filter(j => j !== i).map(j => [u * h[j], L`Eso es lo que recibe quien trabajó $${h[j]}$ ${pl(h[j], 'hora', 'horas')}.`])),
      q: L`Tres amigos hicieron tamales para vender. Trabajaron $${h[0]}$, $${h[1]}$ y $${h[2]}$ horas, y ganaron $${tq(S)}$ pesos. Se reparten el dinero de manera proporcional a las horas trabajadas. ¿Cuánto recibe quien trabajó $${h[i]}$ ${pl(h[i], 'hora', 'horas')}?`,
      e: L`En total trabajaron $${h.join(' + ')} = ${T}$ horas. Cada hora vale $${tq(S)} \div ${T} = ${tq(u)}$ pesos. Quien trabajó $${h[i]}$ recibe $${tq(u)} \times ${h[i]} = ${tq(rep)}$ pesos.`
    };
  },
  'prp.sucesivos'() {
    const p = R.choix([10, 20, 30, 40, 50]), P = 10000 * R.choix([10, 20, 30, 40, 50]), alto = P * (100 + p) / 100, rep = alto * (100 - p) / 100, bajo = P * (100 - p) / 100;
    return {
      type: 'num', rep: new Q(rep), forme: 'entier', unite: 'pesos', pieges: fautes(rep,
        [P, L`El aumento y la rebaja no se compensan: el segundo $${p}$ % se calcula sobre un precio más alto.`], [alto, 'Ese es el precio después del aumento. Falta la rebaja.'], [bajo, 'Se aplicó la rebaja al precio inicial, sin el aumento.'], [alto * p / 100, 'Eso es lo que se rebaja al final. Se pide el precio.']),
      q: L`Un tiple cuesta $${tq(P)}$ pesos. Su precio sube un $${p}$ % y, un mes después, baja un $${p}$ %. ¿Cuál es el precio final?`,
      e: L`Después del aumento: $${tq(P)} \times ${Dec(new Q(100 + p, 100))} = ${tq(alto)}$ pesos. La rebaja se calcula sobre ese valor: $${tq(alto)} \times ${Dec(new Q(100 - p, 100))} = ${tq(rep)}$ pesos. El tiple termina costando menos que al comienzo.`
    };
  },

  /* =========== POTENCIAS Y NOTACIÓN CIENTÍFICA =========== */
  'cie.exponente'() {
    const a = R.choix([2, 3, 5, 7, 10]), forma = R.ent(1, 3); let m, n, p, rep, q, e, mal;
    if (forma === 1) {
      do { m = R.ent(2, 8); n = R.ent(2, 7); p = R.ent(2, 9); rep = m + n - p; } while (Math.abs(rep) < 2);
      q = L`\dfrac{${potencia(a, m)} \times ${potencia(a, n)}}{${potencia(a, p)}}`; e = L`En un producto de potencias de la misma base se suman los exponentes; en un cociente se restan: $${m} + ${n} - ${p} = ${rep}$.`;
      mal = [[m * n - p, 'Se multiplicaron los exponentes del producto. Al multiplicar potencias de la misma base, los exponentes se suman.'], [m + n + p, 'Se sumaron los tres exponentes. El del denominador se resta.'], [m + n, L`Falta dividir entre $${potencia(a, p)}$.`], [-rep, 'El signo está al revés: al exponente del numerador se le resta el del denominador.']];
    } else if (forma === 2) {
      do { m = R.ent(2, 5); n = R.ent(2, 4); p = R.ent(2, 9); rep = m * n - p; } while (Math.abs(rep) < 2 || m * n === m + n);
      q = L`\dfrac{\left(${potencia(a, m)}\right)^{${n}}}{${potencia(a, p)}}`; e = L`En una potencia de una potencia se multiplican los exponentes; en un cociente se restan: $${m} \times ${n} - ${p} = ${rep}$.`;
      mal = [[m + n - p, L`Se sumaron $${m}$ y $${n}$. $\left(${potencia(a, m)}\right)^{${n}}$ es $${potencia(a, m)}$ multiplicado $${n}$ veces por sí mismo: los exponentes se multiplican.`], [m ** n - p, L`Se calculó $${m}^{${n}}$. Los exponentes $${m}$ y $${n}$ se multiplican entre sí.`], [m * n + p, 'Se sumó el exponente del denominador. En un cociente se resta.'], [m * n, L`Falta dividir entre $${potencia(a, p)}$.`]];
    } else {
      do { m = R.ent(2, 9); n = R.ent(2, 9); rep = n - m; } while (Math.abs(rep) < 2);
      q = L`${potencia(a, -m)} \times ${potencia(a, n)}`; e = L`Se suman los exponentes, con su signo: $-${m} + ${n} = ${rep}$.`;
      mal = [[m + n, L`Se ignoró el signo de $-${m}$.`], [-m * n, 'Se multiplicaron los exponentes. En un producto de potencias de la misma base, se suman.'], [-rep, 'El valor es correcto, pero el signo no.'], [-m - n, 'Solo uno de los dos exponentes es negativo.']];
    }
    return { type: 'gabarit', q: L`Escribe $${q}$ como una sola potencia de $${a}$.`, gabarit: `<span class="g-base">${a}</span><sup>[[0]]</sup>`, champs: [{ rep: new Q(rep), forme: 'entier', court: true, nom: 'Exponente' }], repTex: potencia(a, rep), pieges: fautes([rep], ...mal.map(([v, t]) => [[v], t])), e };
  },
  'cie.negativa'() {
    if (R.vrai(.35)) {
      const [p, q] = R.choix([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 2], [3, 2]]), rep = new Q(q * q, p * p), f = L`\left(\dfrac{${p}}{${q}}\right)`;
      return { type: 'num', rep, forme: 'libre', ecr: 'frac', q: L`¿Cuánto vale $${f}^{-2}$?`, pieges: fautes(rep, [new Q(p * p, q * q), L`Ese es $${f}^2$. El signo menos del exponente pide invertir la fracción.`], [new Q(-p * p, q * q), 'Un exponente negativo no vuelve negativo el número: indica que se toma el inverso.'], [new Q(-2 * p, q), 'Se multiplicó la fracción por el exponente.'], [new Q(q, p), L`Ese es el inverso de la fracción. Falta elevarlo al cuadrado.`], [new Q(2 * q, p), 'Se multiplicó el inverso por $2$. Hay que elevarlo al cuadrado.']), e: L`Un exponente negativo indica el inverso: $${f}^{-2} = \left(\dfrac{${q}}{${p}}\right)^2 = ${Fr(rep)}$.` };
    }
    const [a, k] = R.choix([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [4, 2], [5, 2], [6, 2], [7, 2], [10, 3]]), N = a ** k, rep = new Q(1, N);
    return {
      type: 'num', rep, forme: 'libre', ecr: 'frac', q: L`¿Cuánto vale $${potencia(a, -k)}$?`, pieges: fautes(rep,
        [-N, 'Un exponente negativo no vuelve negativo el número: indica que se toma el inverso.'], [-a * k, L`Se multiplicó $${a}$ por $-${k}$. Un exponente cuenta factores, no multiplica.`], [N, L`Ese es $${potencia(a, k)}$. Con el exponente negativo se toma el inverso.`], [new Q(1, a * k), L`Se calculó $${a} \times ${k}$ en el denominador. Es $${potencia(a, k)}$.`], [new Q(-1, N), 'El inverso está bien, pero es positivo.']),
      e: L`Un exponente negativo indica el inverso: $${potencia(a, -k)} = \dfrac{1}{${potencia(a, k)}} = ${Fr(rep)}$.`
    };
  },
  'cie.escribir'() {
    const m = Q.lire(R.choix(['1.2', '3.45', '7', '2.08', '9.1', '4.56', '6.3', '1.05', '8.2', '5.07'])), k = R.choix([-6, -5, -4, -3, 4, 5, 6, 7, 8]), N = m.fois(new Q(10).puiss(k)), ceros = k > 0 ? k - decimales(m).dec.length : k + 1;
    return {
      type: 'gabarit', sci: true, q: L`Escribe $${Dec(N)}$ en notación científica.`, gabarit: '[[0]]<span class="g-op">×</span><span class="g-base">10</span><sup>[[1]]</sup>', champs: [{ rep: m, forme: 'libre' }, { rep: new Q(k), forme: 'entier', court: true }], valeur: N, repTex: L`${tq(m)} \times 10^{${k}}`,
      pieges: fautes([m, k],
        [[m, -k], k > 0 ? L`Con un exponente negativo, el número sería menor que $1$. Este es muy grande.` : L`Con un exponente positivo, el número sería grande. Este es menor que $1$.`],
        [[m, ceros], k > 0 ? L`$${ceros}$ es el número de ceros del final. El exponente cuenta los lugares que se corre la coma.` : L`Hay $${-ceros}$ ${pl(-ceros, 'cero', 'ceros')} después de la coma, pero la coma se corre un lugar más para quedar detrás de la primera cifra distinta de cero.`],
        ...[k - 1, k + 1].map(x => [[m, x], L`La coma está bien puesta, pero falla la cuenta de los lugares: $${tq(m)} \times 10^{${x}} = ${Dec(m.fois(new Q(10).puiss(x)))}$.`])),
      e: L`La coma se pone detrás de la primera cifra distinta de cero: $${tq(m)}$. Se corrió $${Math.abs(k)}$ lugares hacia la ${k > 0 ? 'izquierda' : 'derecha'}, así que $${Dec(N)} = ${tq(m)} \times 10^{${k}}$.`
    };
  },
  'cie.desarrollar'() {
    const m = Q.lire(R.choix(['1.5', '3.2', '7.4', '2.06', '4.18', '6', '9.3', '8.05'])), k = R.choix([-5, -4, -3, -2, 3, 4, 5, 6]), val = x => m.fois(new Q(10).puiss(x)), rep = val(k), nd = decimales(m).dec.length;
    return {
      type: 'num', rep, forme: k > 0 ? 'entier' : 'decimal', ecr: 'dec', q: L`Escribe $${tq(m)} \times 10^{${k}}$ sin potencias de $10$.`, pieges: fautes(rep,
        [val(k - 1), k > 0 ? 'Falta correr la coma un lugar más.' : 'La coma se corrió un lugar de más: hay un cero de más.'], [val(k + 1), k > 0 ? L`Hay un cero de más: la coma se corre $${k}$ lugares${nd ? ', contando las cifras decimales' : ''}.` : L`La coma se corre $${-k}$ lugares hacia la izquierda. Aquí se corrió uno menos.`],
        [val(-k), k > 0 ? 'Con un exponente positivo, el número es mayor que $1$.' : 'Con un exponente negativo, el número es menor que $1$.'], k < 0 && [val(k).neg(), 'El exponente negativo no vuelve negativo el número.'], k > 0 && nd > 0 && [val(k + nd), L`Se escribieron $${k}$ ceros después de las cifras. Lo que se corre $${k}$ lugares es la coma.`]),
      e: L`${k > 0 ? 'Exponente positivo' : 'Exponente negativo'}: la coma se corre $${Math.abs(k)}$ lugares hacia la ${k > 0 ? 'derecha' : 'izquierda'}. Entonces, $${tq(m)} \times 10^{${k}} = ${Dec(rep)}$.`
    };
  },
  'cie.comparar'() {
    const s = R.choix([-1, 1]), k = R.ent(3, 7); let ms; do { ms = R.melange(['1.2', '2.5', '3.8', '4.1', '5.6', '7.3', '8.9', '9.4']).slice(0, 4).map(Q.lire); } while (new Set(ms.map(m => m.v)).size < 4);
    const ex = [s * k, s * k, s * (k + 1), s * (k - 1)], it = ms.map((m, i) => ({ m, x: ex[i], val: m.fois(new Q(10).puiss(ex[i])), tex: L`${tq(m)} \times 10^{${ex[i]}}` })), tri = it.slice().sort((a, b) => a.val.cmp(b.val));
    const porFactor = it.slice().sort((a, b) => a.m.cmp(b.m)).map(x => x.val), alReves = it.slice().sort((a, b) => Math.abs(a.x) - Math.abs(b.x) || a.m.cmp(b.m)).map(x => x.val);
    return {
      type: 'ordre', items: R.melange(it.map(({ val, tex }) => ({ val, tex }))), q: 'Ordena estos números de menor a mayor.',
      pieges: fautes(tri.map(x => x.val), [porFactor, L`Se ordenaron según el primer factor. Lo primero que se compara es el exponente de $10$.`], s < 0 && [alReves, L`Se ordenaron como si los exponentes fueran positivos: $10^{-${k + 1}}$ es menor que $10^{-${k}}$.`], [tri.map(x => x.val).reverse(), 'Es el orden contrario: se pide de menor a mayor.']),
      e: L`Los números están en notación científica: se comparan primero los exponentes${s < 0 ? L`, y $${-k - 1} < ${-k} < ${-k + 1}$` : ''}. Cuando el exponente es el mismo, se compara el primer factor. Entonces, $${tri.map(x => x.tex).join(' < ')}$.`
    };
  },
  'cie.producto'() {
    const cociente = R.vrai(.4), diez = k => new Q(10).puiss(k); let a, b, m, n, bruto, ex, mant, aj;
    do {
      a = R.ent(2, 9); b = R.ent(2, 8); m = R.nz(-5, 8); n = R.nz(-6, 6); bruto = cociente ? new Q(a, b) : new Q(a * b); ex = cociente ? m - n : m + n; aj = bruto.cmp(10) >= 0 ? 1 : bruto.cmp(1) < 0 ? -1 : 0; mant = bruto.fois(diez(-aj));
    } while (a === b || !decimales(bruto) || decimales(mant).dec.length > 2 || Math.abs(ex + aj) < 2);
    const op = cociente ? L`\div` : L`\times`, malos = cociente ? m + n : m * n;
    return {
      type: 'gabarit', sci: true, q: L`Calcula $(${a} \times 10^{${m}}) ${op} (${b} \times 10^{${n}})$. Escribe el resultado en notación científica.`,
      gabarit: '[[0]]<span class="g-op">×</span><span class="g-base">10</span><sup>[[1]]</sup>', champs: [{ rep: mant, forme: 'libre' }, { rep: new Q(ex + aj), forme: 'entier', court: true }], valeur: mant.fois(diez(ex + aj)), repTex: L`${tq(mant)} \times 10^{${ex + aj}}`,
      pieges: fautes([mant, ex + aj],
        aj !== 0 && [[mant, ex], L`El primer factor está bien, pero falta ajustar el exponente: $${tq(bruto)} = ${tq(mant)} \times 10^{${aj}}$.`], aj !== 0 && [[mant, ex - aj], 'El ajuste del exponente se hizo al revés.'],
        [[mant, malos + aj], cociente ? 'Los exponentes se sumaron. En un cociente se restan.' : 'Los exponentes se multiplicaron. En un producto se suman.'], [[bruto, malos], cociente ? 'Los exponentes se sumaron. En un cociente se restan.' : 'Los exponentes se multiplicaron. En un producto se suman.'],
        !cociente && [[a + b, ex], L`Los exponentes están bien, pero $${a}$ y $${b}$ se multiplican, no se suman.`]),
      e: L`Se operan por separado los números y las potencias: $(${a} ${op} ${b}) \times 10^{${m} ${cociente ? '-' : '+'} ${Pa(n)}} = ${tq(bruto)} \times 10^{${ex}}$.` + (aj ? L` Como $${tq(bruto)} = ${tq(mant)} \times 10^{${aj}}$, el resultado es $${tq(mant)} \times 10^{${ex + aj}}$.` : '')
    };
  },
  'cie.veces'() {
    const [grande, chico, mG, eG, mC, eC, v] = R.choix([
      ['Una hormiga mide', 'un ácaro del polvo mide', R.choix([4, 6, 8]), -3, R.choix([2, 4]), -4, '¿Cuántos ácaros en fila igualan el largo de la hormiga?'], ['Una bacteria mide', 'un virus mide', R.choix([2, 4, 6]), -6, R.choix([2, 5, 8]), -8, '¿Cuántos virus en fila igualan el largo de la bacteria?'],
      ['Un grano de polen mide', 'una bacteria mide', R.choix([3, 6, 9]), -5, R.choix([2, 3]), -6, '¿Cuántas bacterias en fila igualan el ancho del grano de polen?'], ['Una sonda espacial recorrió', 'otra recorrió', R.choix([6, 8, 9]), R.ent(8, 9), R.choix([2, 3, 4]), 6, '¿Por cuánto hay que multiplicar la segunda distancia para obtener la primera?']
    ]), sonda = eG > 0, u = sonda ? 'km' : 'm', cien = new Q(10).puiss(eG - eC), rep = new Q(mG, mC).fois(cien);
    return {
      type: 'num', rep, forme: 'libre', pieges: fautes(rep,
        [new Q(mG, mC), L`Se dividieron solo los primeros factores. Falta $10^{${eG}} \div 10^{${eC}} = 10^{${eG - eC}}$.`], [cien, 'Se compararon solo las potencias de $10$. Faltan los primeros factores.'], [cien.fois(mG * mC), 'Los primeros factores se multiplicaron. Para saber cuántas veces cabe una medida en la otra, se divide.'], [rep.div(10), 'Falta un factor $10$: revisa la resta de los exponentes.'], [rep.fois(10), 'Sobra un factor $10$: revisa la resta de los exponentes.'], [new Q(mG - mC), 'Se restaron los primeros factores. Para saber cuántas veces cabe una medida en la otra, se divide.']),
      q: L`${grande} $${mG} \times 10^{${eG}}$ ${u} y ${chico} $${mC} \times 10^{${eC}}$ ${u}. ${v}`,
      e: L`Se divide: $\dfrac{${mG}}{${mC}} \times \dfrac{10^{${eG}}}{10^{${eC}}} = ${tq(new Q(mG, mC))} \times 10^{${eG - eC}} = ${tq(rep)}$.`
    };
  },
  'cie.suma'() {
    let a, b, k, d; do { a = R.ent(2, 9); b = R.ent(1, 9); k = R.ent(4, 9); d = 1; } while (a * 10 + b >= 100 || a === b);
    const rep = new Q(10 * a + b, 10), valeur = rep.fois(new Q(10).puiss(k)), menos = R.vrai(.35), r2 = menos ? new Q(10 * a - b, 10) : rep, val2 = menos ? r2.fois(new Q(10).puiss(k)) : valeur, op = menos ? '-' : '+', baja = r2.cmp(1) < 0;
    return {
      type: 'gabarit', sci: true, q: L`Calcula $${a} \times 10^{${k}} ${op} ${b} \times 10^{${k - d}}$. Escribe el resultado en notación científica.`,
      gabarit: '[[0]]<span class="g-op">×</span><span class="g-base">10</span><sup>[[1]]</sup>', champs: [{ rep: baja ? r2.fois(10) : r2, forme: 'libre' }, { rep: new Q(baja ? k - 1 : k), forme: 'entier', court: true }], valeur: val2, repTex: L`${tq(baja ? r2.fois(10) : r2)} \times 10^{${baja ? k - 1 : k}}`,
      pieges: fautes([baja ? r2.fois(10) : r2, baja ? k - 1 : k],
        [[menos ? a - b : a + b, 2 * k - 1], 'Se sumaron los exponentes. Eso se hace en un producto, no en una suma.'], [[menos ? a - b : a + b, k], L`Los dos términos no tienen la misma potencia de $10$: $${b} \times 10^{${k - 1}} = ${tq(new Q(b, 10))} \times 10^{${k}}$.`], [[menos ? a - b : a + b, k - 1], L`Los dos términos no tienen la misma potencia de $10$: $${a} \times 10^{${k}} = ${10 * a} \times 10^{${k - 1}}$.`], [[a * b, 2 * k - 1], 'Se multiplicaron los dos números.']),
      e: L`Primero se escriben los dos términos con la misma potencia de $10$: $${b} \times 10^{${k - 1}} = ${tq(new Q(b, 10))} \times 10^{${k}}$. Entonces: $(${a} ${op} ${tq(new Q(b, 10))}) \times 10^{${k}} = ${tq(r2)} \times 10^{${k}}$.${baja ? L` En notación científica, $${tq(r2.fois(10))} \times 10^{${k - 1}}$.` : ''}`
    };
  }
});

Object.assign(NOMS_GEN, {
  'rea.mayor': 'Comparar con una raíz', 'rea.raiz': 'Parte entera de una raíz', 'rea.distancia': 'Distancia en la recta', 'rea.finca': 'Fracción de lo que queda', 'rea.irracional': 'Números irracionales', 'rea.recta': 'Leer en la recta numérica', 'rea.orden': 'Ordenar números reales', 'rea.generatriz': 'De decimal periódico a fracción',
  'prp.sombra': 'Alturas y sombras', 'prp.directa': 'Proporcionalidad directa', 'prp.inversa': 'Proporcionalidad inversa', 'prp.tabla': 'Tablas de proporcionalidad', 'prp.descuento': 'Descuentos y aumentos', 'prp.aleacion': 'Calcular un porcentaje', 'prp.escala': 'Escala de un mapa', 'prp.reparto': 'Reparto proporcional', 'prp.sucesivos': 'Porcentajes sucesivos',
  'cie.exponente': 'Propiedades de las potencias', 'cie.negativa': 'Exponentes negativos', 'cie.escribir': 'Escribir en notación científica', 'cie.desarrollar': 'Leer la notación científica', 'cie.comparar': 'Comparar potencias de 10', 'cie.producto': 'Producto en notación científica', 'cie.veces': '¿Cuántas veces más grande?', 'cie.suma': 'Suma en notación científica'
});
