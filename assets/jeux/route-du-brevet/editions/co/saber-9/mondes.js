/* =====================================================================
   ÉDITION COLOMBIENNE · Saber 9 : mondes, étapes et questions fixes, en espagnol
   ---------------------------------------------------------------------
   Même format que mondes.js (voir son en-tête). Les trois mondes suivent les trois composantes de l'épreuve de mathématiques
   (guide d'orientation Saber 9, Icfes, 2025). « numerico » a ses étapes dans numerico.js ; « espacial » est annoncé, sans date (OUVERTURE : false).
   Références : Estándares Básicos de Competencias (pensée aléatoire, 8.° et 9.°) et Derechos Básicos de Aprendizaje, 8.° et 9.°.
   L'id d'une question fixe est unique dans son étape, ne change jamais et ne se réutilise pas.
   Faits cités par les lieux de l'univers « colombia » :
   - Tribugá, baleines de juillet à octobre : colombia.travel/es/blog/ballenas-jorobadas-en-el-pacifico-colombiano ;
   - Lloró, 7 806 mm de pluie par an, moyenne de l'IDEAM pour 1981-2010 : tableau repris par en.wikipedia.org/wiki/Lloró ;
   - Atrato, sept bouches principales : J. D. Vélez-Castaño, G. L. Betancurth-Montes et J. E. Cañón-Barriga, « Erosion and progradation in the Atrato River
     delta », Revista Facultad de Ingeniería Universidad de Antioquia, n.º 99, 2021, p. 83-98 (revistas.udea.edu.co/index.php/ingenieria/article/view/340933) ;
   - tortue caná, une sur mille : Ministerio de Ambiente, Día mundial de las tortugas marinas ; chute de Tilupo, 100 m : whc.unesco.org/es/list/711.
   ===================================================================== */
const MONDES = [
  {
    id: 'numerico', titre: 'Números y variación', glyphe: 'nombres', relique: 'el Ábaco de oro',
    lieux: {
      archipel: { nom: 'Archipiélago de los Números', de: 'del Archipiélago de los Números', recit: 'Ocho islas donde todo se mide, se compara y se despeja. Números, ecuaciones y funciones: este componente reúne casi la mitad de la prueba.' },
      galaxie: { nom: 'Sistema Aritmos', de: 'del Sistema Aritmos', recit: 'En Aritmos, cada órbita obedece una fórmula. Números, ecuaciones y funciones: este componente reúne casi la mitad de la prueba.' },
      colombia: { nom: 'Andes', de: 'de los Andes', recit: 'Tres cordilleras que se recorren en chiva, de Medellín a la nieve del Cocuy. Números, ecuaciones y funciones: este componente reúne casi la mitad de la prueba.' }
    },
    defi: {
      archipel: { nom: 'El Faro de los Números', recit: 'Su luz gira al ritmo de una cuenta secreta. El desafío mezcla números reales, proporciones, ecuaciones y funciones.' },
      galaxie: { nom: 'Estación Aritmos', recit: 'La estación gobierna las órbitas de todo el sistema. Sus códigos mezclan números reales, proporciones, ecuaciones y funciones.' },
      colombia: { nom: 'Sierra Nevada del Cocuy', recit: 'Para el pueblo U’wa, esta nieve es sagrada: se mira, pero no se pisa. Al pie de los glaciares te espera el desafío: números, ecuaciones y funciones, todo mezclado.' }
    },
    etapes: ETAPES_NUMERICO
  },
  {
    id: 'aleatorio', titre: 'Datos y azar', glyphe: 'hasard', relique: 'el Dado de tagua',
    lieux: {
      archipel: { nom: 'Archipiélago del Azar', de: 'del Archipiélago del Azar', recit: 'En estas islas todo se anota y todo se apuesta. El templo guarda el Dado de tagua, tallado en la semilla que llaman marfil vegetal.' },
      galaxie: { nom: 'Cinturón del Azar', de: 'del Cinturón del Azar', recit: 'Un cinturón de asteroides impredecibles. Para cruzarlo hay que resumir los datos y calcular las probabilidades.' },
      colombia: { nom: 'Pacífico', de: 'del Pacífico', recit: 'Ballenas, aguaceros, un río que se abre en siete bocas y tortugas que nacen de noche: en el Chocó hay mucho que contar, y el azar hace el resto.' }
    },
    defi: {
      archipel: { nom: 'El Templo de los Augurios', recit: 'Aquí se leía el futuro en los dados. El desafío mezcla gráficas, medidas, conteo y probabilidad.' },
      galaxie: { nom: 'Estación Aleatoria', recit: 'La estación calcula cada trayectoria entre los asteroides. Sus códigos mezclan gráficas, medidas, conteo y probabilidad.' },
      colombia: { nom: 'Salto de Tilupo', recit: 'En el Parque Los Katíos, el agua cae desde cien metros de altura. Al pie de la cascada te espera el desafío: gráficas, medidas, conteo y probabilidad, todo mezclado.' }
    },
    etapes: [
      {
        id: 'tablas', titre: 'Tablas y gráficas', niveau: '8.° y 9.°', glyphe: 'statistiques',
        lieux: {
          archipel: { nom: 'Isla de los Registros', recit: 'Los sabios de la isla lo dibujan todo: barras, círculos y tablas. Aprende a leer sus registros, y a desconfiar de los que engañan.' },
          galaxie: { nom: 'Grafía', planete: 'anneaux', recit: 'Las sondas de Grafía envían miles de datos en tablas y gráficas. Léelos antes de que saturen la memoria de la nave.' },
          colombia: { nom: 'Golfo de Tribugá', recit: 'Entre julio y octubre, las ballenas jorobadas llegan a estas aguas cálidas para tener sus crías. Cuéntalas desde la orilla y organiza tus avistamientos en tablas y gráficas.' }
        },
        items: [
          { gen: 'rep.tabla', poids: 2 }, { gen: 'rep.barras' }, { gen: 'rep.circular' }, { gen: 'rep.sector' }, { gen: 'rep.intervalos', poids: 2 }, { gen: 'rep.afirmacion', poids: 2 },
          { id: 1, q: 'La gráfica compara las ventas de dos tiendas. Alguien concluye: «La tienda B vende el triple que la tienda A». ¿Por qué es falsa esta conclusión?', fig: { nom: 'barres', cats: ['Tienda A', 'Tienda B'], v: [92, 96], pas: 1, ecrit: 2, x: '', y: 'Ventas', min: 90 },
            o: ['Porque el eje vertical no empieza en 0.', 'Porque la tienda B vende el doble.', 'Porque faltan otras tiendas.', 'Porque las barras deberían ser horizontales.'],
            pieges: ['', L`La tienda A vende $92$ y la tienda B, $96$: tampoco es el doble.`, 'La conclusión solo compara estas dos tiendas. El problema está en cómo se leen las barras.', 'La orientación de las barras no cambia los datos.'],
            e: L`El eje empieza en $90$, así que la altura de las barras exagera la diferencia. En realidad, las ventas son $92$ y $96$: la tienda B vende apenas un $4$ % más.` },
          { id: 2, q: '¿Qué gráfica es la más adecuada para mostrar cómo cambió la temperatura a lo largo de un día?', o: ['Una gráfica de líneas', 'Una gráfica circular', 'Un diagrama de árbol', 'Una tabla de doble entrada'],
            pieges: ['', 'La gráfica circular muestra las partes de un todo. Las temperaturas de un día no son partes de un total.', 'El diagrama de árbol sirve para contar casos posibles.', 'La tabla de doble entrada cruza dos características de un grupo.'],
            e: 'La gráfica de líneas muestra cómo cambia una cantidad con el tiempo: se ve de inmediato cuándo sube y cuándo baja.' },
          { id: 3, type: 'vf', q: 'En una tabla de frecuencias relativas completa, la suma de todas las frecuencias relativas es siempre 1.', rep: true, e: L`Verdadero: cada frecuencia relativa es una parte del total, y todas las partes juntas forman el total, es decir, $1$ (o el 100 %).` },
          { id: 4, q: 'Se quiere saber cuántas horas duermen los estudiantes de un colegio con cursos de 6.° a 11.°. ¿Cuál de estas muestras es la más representativa?', o: ['20 estudiantes elegidos al azar en cada grado', '120 estudiantes de 11.°', 'Los primeros 120 que llegan al colegio en la mañana', '120 estudiantes que quieran responder'],
            pieges: ['', 'Los estudiantes de 11.° pueden tener horarios distintos a los de 6.°: la muestra deja por fuera a los demás grados.', 'Los que llegan primero quizá madrugan más: ese detalle influye justo en lo que se quiere medir.', 'Quienes deciden participar pueden no parecerse a los demás.'],
            e: 'Las cuatro muestras tienen 120 estudiantes. Solo la primera incluye todos los grados y elige al azar: así, ningún grupo queda favorecido de antemano.' },
          { gen: 'rep.doble', horsPlan: true, aide: 'Fíjate en la expresión «Entre los…». Ese grupo, y no todos los encuestados, es el total de la fracción.' },
          { id: 5, type: 'num', horsPlan: true, aide: 'Imagina que el colegio tiene 100 estudiantes. ¿Cuántos son mujeres? ¿Y cuántas de ellas usan la ruta escolar?', forme: 'entier', unite: '%', rep: '42',
            q: 'En un colegio, el 60 % de los estudiantes son mujeres. El 30 % de las mujeres y el 60 % de los hombres usan la ruta escolar. ¿Qué porcentaje de todos los estudiantes usa la ruta escolar?',
            pieges: [[45, L`Ese es el punto medio entre $30$ y $60$. Pero hay más mujeres que hombres, así que su porcentaje pesa más.`], [90, 'Los dos porcentajes no se refieren al mismo grupo: no se pueden sumar.'], [18, 'Ese es el porcentaje de mujeres que usan la ruta, respecto de todo el colegio. Faltan los hombres.'], [24, 'Ese es el porcentaje de hombres que usan la ruta, respecto de todo el colegio. Faltan las mujeres.'], [48, 'Se intercambiaron los porcentajes de las mujeres y de los hombres.']],
            e: L`Si hay $100$ estudiantes, $60$ son mujeres y $40$ son hombres. Usan la ruta el $30$ % de $60$, que son $18$, y el $60$ % de $40$, que son $24$. En total, $18 + 24 = 42$: el $42$ %.` }
        ]
      },
      {
        id: 'medidas', titre: 'Medidas estadísticas', niveau: '8.° y 9.°', glyphe: 'cajas',
        lieux: {
          archipel: { nom: 'Isla del Equilibrio', recit: 'Promedio, mediana, moda, rango: con pocos números, los navegantes de esta isla resumen un cuaderno entero.' },
          galaxie: { nom: 'Mediana', planete: 'geante', recit: 'Mediana gira justo en la mitad del cinturón. Sus habitantes resumen mil mediciones en un solo diagrama de caja.' },
          colombia: { nom: 'Lloró', recit: 'Es uno de los lugares más lluviosos del planeta: casi ocho metros de agua en un año promedio. ¿Qué cuenta ese promedio, y qué se calla?' }
        },
        items: [
          { gen: 'med.promedio' }, { gen: 'med.mediana' }, { gen: 'med.moda', poids: .6 }, { gen: 'med.rango', poids: .6 }, { gen: 'med.tabla' }, { gen: 'med.caja', poids: 2 }, { gen: 'med.falta' }, { gen: 'med.agrupados', poids: 2 },
          { id: 1, q: 'En una empresa, nueve empleados ganan 2 millones de pesos al mes y el gerente gana 22 millones. ¿Qué medida representa mejor el salario de un empleado de la empresa?', o: ['La mediana, que es 2 millones', 'El promedio, que es 4 millones', 'El rango, que es 20 millones', 'El salario más alto, que es 22 millones'],
            pieges: ['', 'El cálculo es correcto, pero nadie gana 4 millones: el salario del gerente aumenta el promedio.', 'El rango mide la dispersión de los datos, no un salario representativo.', 'Ese salario solo lo recibe una persona.'],
            e: L`El promedio es $(9 \times 2 + 22) \div 10 = 4$ millones, el doble de lo que gana casi todo el mundo. La mediana, 2 millones, no se deja afectar por un valor extremo.` },
          { id: 2, type: 'vf', q: 'Si un profesor le suma 0,5 a la nota de todos los estudiantes, el promedio también aumenta 0,5.', rep: true, e: L`Verdadero: con $n$ estudiantes, la suma aumenta $n \times 0{,}5$ y, al dividir entre $n$, el promedio aumenta $0{,}5$. En cambio, el rango no cambia.` },
          { id: 3, q: 'Los diagramas muestran los tiempos de dos equipos en una carrera de 100 metros. ¿Cuál afirmación es verdadera?', fig: { nom: 'cajas', cajas: [{ nom: 'A', v: [13, 14, 15, 16, 17] }, { nom: 'B', v: [11, 13, 15, 18, 20] }], min: 10, max: 21, pas: 1, ecrit: 2, x: 'Tiempo (s)' },
            o: ['Los dos equipos tienen la misma mediana, pero los tiempos de A varían menos.', 'El equipo B es más rápido, porque su caja es más larga.', 'El equipo A tiene más corredores en su caja que B en la suya.', 'Los dos equipos tienen el mismo rango.'],
            pieges: ['', 'El largo de la caja mide la dispersión, no la rapidez. Las medianas son iguales.', 'El diagrama no dice cuántos corredores hay: cada caja reúne cerca de la mitad de los datos de su equipo.', L`El rango de A es $17 - 13 = 4$ segundos y el de B, $20 - 11 = 9$ segundos.`],
            e: L`Las dos medianas son $15$ segundos. La caja de A mide $2$ segundos y la de B, $5$: los tiempos de A están más concentrados.` },
          { id: 4, type: 'num', forme: 'entier', rep: '7', q: L`El promedio de $5$, $9$ y un tercer número es $7$. ¿Cuál es el tercer número?`, pieges: [[21, 'Esa es la suma de los tres números. Falta restar los dos conocidos.'], [14, 'Esa es la suma de los dos números conocidos.'], [6, 'Con 6, la suma sería 20, y 20 no es 3 veces 7.']], e: L`Los tres números suman $3 \times 7 = 21$. El tercero es $21 - 5 - 9 = 7$.` },
          { id: 5, q: L`En los datos $3$; $5$; $6$; $8$; $9$, se cambia el $9$ por $90$. ¿Qué ocurre?`, o: ['El promedio aumenta y la mediana no cambia.', 'El promedio y la mediana aumentan.', 'La mediana aumenta y el promedio no cambia.', 'Ninguna de las dos medidas cambia.'],
            pieges: ['', L`El valor central sigue siendo $6$: la mediana no cambia.`, L`Es al revés: el valor central sigue siendo $6$, pero la suma aumenta.`, 'La suma de los datos aumenta y el número de datos es el mismo: el promedio cambia.'],
            e: L`La mediana sigue siendo $6$, el valor central. La suma pasa de $31$ a $112$, así que el promedio sube de $6{,}2$ a $22{,}4$.` },
          { gen: 'med.grupos', horsPlan: true, aide: 'Un promedio es un total repartido por igual. Vuelve a los totales: número de estudiantes × promedio.' },
          { id: 6, type: 'num', horsPlan: true, forme: 'entier', rep: '12', aide: 'Calcula la suma de los cinco números y ordénalos de menor a mayor. ¿Qué sabes del tercero? ¿Y del cuarto?',
            q: L`Cinco números enteros positivos tienen promedio $6$ y mediana $8$. ¿Cuál es el mayor valor que puede tener el más grande de ellos?`,
            pieges: [[26, L`Eso se obtiene con cuatro números iguales a $1$. Pero entonces la mediana sería $1$, no $8$.`], [19, L`Con $1$; $1$; $1$; $8$; $19$, la suma está bien, pero la mediana es $1$.`], [20, 'Faltó el cuarto número. Está después de la mediana, así que vale por lo menos 8.'], [11, L`Con $1$; $1$; $8$; $9$; $11$ se cumple todo, pero se puede mejorar: los números pueden repetirse.`], [30, 'Esa es la suma de los cinco números.']],
            e: L`Los cinco números suman $5 \times 6 = 30$. Ordenados, el tercero es $8$, el cuarto es por lo menos $8$ y los dos primeros, por lo menos $1$. Para que el último sea lo más grande posible, los otros deben ser lo más pequeños posible: $1$; $1$; $8$; $8$. Quedan $30 - 18 = 12$.` }
        ]
      },
      {
        id: 'conteo', titre: 'Técnicas de conteo', niveau: '8.° y 9.°', glyphe: 'conteo',
        lieux: {
          archipel: { nom: 'Isla de los Caminos', recit: 'Cada sendero se divide en otros, y esos en otros más. Aquí nadie cuenta los caminos uno por uno: hay métodos más rápidos.' },
          galaxie: { nom: 'Ramal', planete: 'desert', recit: 'Las rutas de Ramal se abren como las ramas de un árbol. Para no perderte, cuéntalas antes de despegar.' },
          colombia: { nom: 'Bocas del Atrato', recit: 'Antes de llegar al mar, el Atrato se divide, y sus brazos se vuelven a dividir: el delta tiene siete bocas principales. ¿Cuántos caminos puede seguir una canoa?' }
        },
        items: [
          { gen: 'con.menu' }, { gen: 'con.clave', poids: 2 }, { gen: 'con.fila' }, { gen: 'con.podio' }, { gen: 'con.parejas', poids: 2 }, { gen: 'con.pares' }, { gen: 'con.espacio' },
          { id: 1, q: '¿En cuál de estas situaciones NO importa el orden?', o: ['Elegir 3 sabores para una ensalada de frutas', 'Elegir presidente y vicepresidente del consejo estudiantil', 'Formar un número de 3 cifras', 'Repartir los premios al primer, segundo y tercer puesto'],
            pieges: ['', 'Si se intercambian las dos personas, cambian los cargos: el orden importa.', L`$123$ y $321$ tienen las mismas cifras, pero son números distintos.`, 'No es lo mismo quedar de primero que de tercero.'],
            e: 'Mango, papaya y banano dan la misma ensalada que banano, mango y papaya. Cuando el orden no importa, se cuentan combinaciones.' },
          { id: 2, type: 'vf', q: L`Con $3$ camisas y $4$ pantalones se pueden formar $7$ conjuntos diferentes.`, rep: false, e: L`Falso: cada camisa se combina con cada uno de los pantalones. Hay $3 \times 4 = 12$ conjuntos.` },
          { id: 3, q: L`Se lanza una moneda tres veces. ¿Cuántos resultados tienen exactamente dos caras?`, o: ['$3$', '$2$', '$6$', '$8$'],
            pieges: ['', 'Dos es el número de caras, no el número de resultados.', L`Se multiplicó $2 \times 3$. Escribe los resultados: solo hay que elegir en cuál lanzamiento sale el sello.`, L`Esos son todos los resultados posibles: $2 \times 2 \times 2 = 8$.`],
            e: L`El único sello puede salir en el primer, en el segundo o en el tercer lanzamiento: SCC, CSC y CCS. Son $3$ resultados.` },
          { id: 4, type: 'num', forme: 'entier', rep: '6', q: 'De Medellín a Santa Fe de Antioquia, un ciclista puede elegir entre 2 rutas, y de Santa Fe de Antioquia a otro pueblo, entre 3. ¿De cuántas maneras puede ir de Medellín a ese pueblo pasando por Santa Fe de Antioquia?', pieges: [[5, 'Se sumaron las rutas. Cada ruta del primer tramo se combina con cada ruta del segundo.'], [3, 'Esas son solo las rutas del segundo tramo.'], [2, 'Esas son solo las rutas del primer tramo.'], [9, L`El primer tramo solo tiene $2$ rutas.`]], e: L`Por cada una de las $2$ rutas del primer tramo hay $3$ para el segundo: $2 \times 3 = 6$.` },
          { gen: 'con.comite', horsPlan: true, aide: 'Cuenta primero como si el orden importara. Después piensa cuántas veces contaste el mismo comité.' },
          { id: 5, type: 'num', horsPlan: true, forme: 'entier', rep: '12', aide: 'Cuenta todas las filas posibles. Luego cuenta aquellas en las que Ana y Beto están juntos, como si fueran una sola persona.',
            q: 'Ana, Beto, Camila y David se ubican en una fila. ¿En cuántas filas diferentes Ana y Beto NO quedan uno al lado del otro?',
            pieges: [[24, 'Esas son todas las filas posibles.'], [18, L`Si Ana y Beto forman un bloque, hay $6$ filas, pero dentro del bloque pueden cambiar de lugar: son $12$.`], [6, 'Esas son las filas del bloque con Camila y David, sin intercambiar a Ana y Beto. Además, se pide lo contrario.'], [23, 'Se quitó una sola fila. Hay más filas en las que Ana y Beto quedan juntos.']],
            e: L`En total hay $4 \times 3 \times 2 \times 1 = 24$ filas. Si Ana y Beto están juntos, forman un bloque que se ordena con las otras dos personas de $3 \times 2 \times 1 = 6$ maneras, y dentro del bloque hay $2$ órdenes: $12$ filas. Quedan $24 - 12 = 12$.` }
        ]
      },
      {
        id: 'probabilidad', titre: 'Probabilidad', niveau: '8.° y 9.°', glyphe: 'probabilites',
        lieux: {
          archipel: { nom: 'Isla de las Balotas', recit: 'En esta isla todo se decide con dados y balotas. Los mejores jugadores no confían en la suerte: calculan.' },
          galaxie: { nom: 'Fortuna', planete: 'ocean', recit: 'Fortuna gira al azar entre dos estrellas. Los pilotos calculan sus probabilidades antes de cada maniobra.' },
          colombia: { nom: 'Playona', recit: 'De noche, la tortuga caná sube a esta playa a poner sus huevos. De mil crías, apenas una llegará a la edad adulta: aquí la probabilidad es cosa seria.' }
        },
        items: [
          { gen: 'pro.balotas' }, { gen: 'pro.complemento' }, { gen: 'pro.union' }, { gen: 'pro.reemplazo' }, { gen: 'pro.sinreemplazo', poids: 2 }, { gen: 'pro.cantidad' }, { gen: 'pro.frecuencia' }, { gen: 'pro.dados' },
          { id: 1, type: 'vf', q: 'Una moneda equilibrada cayó cinco veces seguidas en cara. En el siguiente lanzamiento es más probable que caiga en sello.', rep: false, e: L`Falso: la moneda no tiene memoria. Los lanzamientos son independientes y la probabilidad de sello sigue siendo $\dfrac{1}{2}$.` },
          { id: 2, q: 'Se lanzan dos monedas equilibradas. ¿Cuál es la probabilidad de obtener una cara y un sello, en cualquier orden?', o: [L`$\dfrac{1}{2}$`, L`$\dfrac{1}{3}$`, L`$\dfrac{1}{4}$`, L`$\dfrac{3}{4}$`],
            pieges: ['', 'Dos caras, dos sellos, una de cada una: son tres posibilidades, pero no son igual de probables. «Una de cada una» ocurre de dos maneras.', 'Así se cuenta solo uno de los dos órdenes: cara y luego sello, o sello y luego cara.', 'Esa es la probabilidad de obtener al menos una cara.'],
            e: L`Los cuatro resultados CC, CS, SC y SS son igualmente probables. Dos de ellos son favorables: $\dfrac{2}{4} = \dfrac{1}{2}$.` },
          { id: 3, q: '¿Cuál de estos números NO puede ser una probabilidad?', o: ['$1{,}2$', '$0$', L`$\dfrac{7}{9}$`, '$1$'], pieges: ['', 'Es la probabilidad de un evento imposible.', L`Está entre $0$ y $1$: puede ser una probabilidad.`, 'Es la probabilidad de un evento seguro.'], e: L`Una probabilidad siempre está entre $0$ (evento imposible) y $1$ (evento seguro). Como $1{,}2 > 1$, no puede ser una probabilidad.` },
          { id: 4, q: 'Se lanza un dado de seis caras. ¿Cuáles de estos eventos son mutuamente excluyentes?', o: ['«Sale 5» y «sale un número par»', '«Sale 2» y «sale un número par»', '«Sale un número impar» y «sale un número mayor que 4»', '«Sale un múltiplo de 3» y «sale un número par»'],
            pieges: ['', 'Si sale 2, ocurren los dos a la vez.', 'Si sale 5, ocurren los dos a la vez.', 'Si sale 6, ocurren los dos a la vez.'],
            e: 'Dos eventos son mutuamente excluyentes cuando no pueden ocurrir a la vez. El 5 no es par, así que los dos primeros eventos nunca ocurren juntos.' },
          { gen: 'pro.alguna', horsPlan: true, aide: 'Describe con palabras el evento contrario de «al menos una es roja».' },
          { id: 5, horsPlan: true, aide: 'Si el juego se repite 36 veces, ¿cuántas veces se espera que gane cada uno?',
            q: 'Laura y Nicolás lanzan dos dados y multiplican los puntos. Laura gana si el producto es par y Nicolás, si es impar. ¿Es justo el juego?',
            o: ['No: la probabilidad de Laura es el triple de la de Nicolás.', 'Sí: un producto es par o es impar, así que cada uno gana la mitad de las veces.', 'No: Laura tiene el doble de probabilidad de ganar.', 'No: Nicolás tiene más probabilidad de ganar.'],
            pieges: ['', 'Hay dos posibilidades, pero no son igual de probables. ¿Cuándo es impar un producto?', L`El producto es impar en $9$ de las $36$ parejas. Compara $27$ con $9$.`, 'Para que el producto sea impar, los dos números deben ser impares: es menos frecuente.'],
            e: L`El producto es impar solo si los dos números son impares: $3 \times 3 = 9$ parejas de $36$. Es par en las otras $27$. Laura gana con probabilidad $\dfrac{3}{4}$ y Nicolás, con $\dfrac{1}{4}$.` }
        ]
      }
    ]
  },
  {
    id: 'espacial', titre: 'Geometría y medición', glyphe: 'geometrie', relique: 'la Escuadra de plata',
    lieux: {
      archipel: { nom: 'Archipiélago de las Formas', de: 'del Archipiélago de las Formas', recit: 'Figuras, cuerpos, transformaciones y medidas: el componente más breve de la prueba.' },
      galaxie: { nom: 'Sistema Geométrico', de: 'del Sistema Geométrico', recit: 'Figuras, cuerpos, transformaciones y medidas: el componente más breve de la prueba.' },
      colombia: { nom: 'Amazonía y Orinoquía', de: 'de la Amazonía y la Orinoquía', recit: 'Cerros redondos, ríos que serpentean y sabanas hasta el horizonte. Figuras, cuerpos, transformaciones y medidas: el componente más breve de la prueba.' }
    },
    defi: { archipel: { nom: 'El Faro de las Formas', recit: '' }, galaxie: { nom: 'Estación Geométrica', recit: '' }, colombia: { nom: 'Cerros de Mavecure', recit: '' } },
    etapes: []
  }
];
const OUVERTURE = { numerico: true, aleatorio: true, espacial: false };
