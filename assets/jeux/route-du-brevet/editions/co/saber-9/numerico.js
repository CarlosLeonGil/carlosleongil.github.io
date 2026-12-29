/* =====================================================================
   ÉDITION COLOMBIENNE · Saber 9 : les huit étapes du monde « Números y variación »
   ---------------------------------------------------------------------
   Même format que mondes.js, qui est chargé juste après. Notions nommées par le guide d'orientation Saber 9 (Icfes, 2025) : nombres réels,
   proportionnalité directe et inverse, équations linéaires et quadratiques, systèmes 2 × 2, fonctions linéaires, quadratiques et exponentielles.
   La notation scientifique vient des Estándares (8.° et 9.°) : elle a son étape, mais pas de place dans le simulacro.
   Le parcours de l'univers « colombia » se fait en chiva, par de vraies routes, de Medellín à la Sierra Nevada del Cocuy.
   Faits cités par les lieux et les questions :
   - Piedra del Peñol, 220 m : colombia.travel/es/medellin/sube-la-piedra-de-guatape ;
   - palma de cera, la plus haute des palmes et arbre national (Ley 61 de 1985) : reporte.humboldt.org.co, ficha 406, 2020 ;
   - Mariquita, Alto de Letras, 80 km, de 600 à 3 700 m : colombia.travel/es/colombia-in-expodubai/la-subida-mas-larga-del-mundo ;
   - « escarabajos » : surnom né à l'Alto de Letras pendant la Vuelta a Colombia de 1952, pour Ramón Hoyos : elcolombiano.com/deportes ;
   - Tatacoa, fossiles d'environ douze millions d'années : muyinteresante.okdiario.com (Purussaurus neivensis) ;
   - Bochica et le Tequendama : semana.com/…/692535 ; Guatavita : Juan Rodríguez Freyle, El carnero, cité par sogeocol.edu.co/documentos/la_lag_guat.pdf ;
   - buchón de agua, doublement en 6 à 18 jours : ask.ifas.ufl.edu/AG385 ; Chicamocha, près de 2 000 m de profondeur : colombia.travel/es/socorro ;
   - Cocuy, plus grande masse glaciaire du pays, neige interdite aux visiteurs : elespectador.com/turismo/guia-completa-para-hacer-senderismo-… ;
     sacrée pour le peuple U'wa : lasillavacia.com/historias/silla-nacional/la-pelea-de-los-u-wa/ ;
   - tejo, terrain de 19,5 m : radionacional.co/noticia/cultura/asi-se-juega-tejo-deporte-autoctono-colombia.
   ===================================================================== */
const ETAPES_NUMERICO = [
  {
    id: 'reales', titre: 'Números reales', niveau: '8.° y 9.°', glyphe: 'racines',
    lieux: {
      archipel: { nom: 'Isla de la Recta', recit: 'Un muelle infinito, con un número en cada poste. Entre dos postes siempre cabe otro, y algunos no se dejan escribir como fracción.' },
      galaxie: { nom: 'Continuo', planete: 'glace', recit: 'Un planeta sin huecos: entre dos puntos siempre hay otro. Para aterrizar hay que leer la pista, que es una recta numérica.' },
      colombia: { nom: 'Piedra del Peñol', recit: 'Una roca de más de doscientos metros, con una escalera encajada en su grieta. Los escalones se cuentan con números enteros; la pared, sin un solo hueco, se parece a la recta real.' }
    },
    items: [
      { gen: 'rea.mayor' }, { gen: 'rea.raiz' }, { gen: 'rea.distancia' }, { gen: 'rea.finca' }, { gen: 'rea.irracional' }, { gen: 'rea.recta' }, { gen: 'rea.orden' },
      { id: 1, type: 'vf', q: L`Entre $2{,}1$ y $2{,}2$ hay exactamente nueve números reales.`, rep: false, e: L`Falso: con dos decimales se cuentan nueve, de $2{,}11$ a $2{,}19$. Pero también están $2{,}111$, $2{,}1111$ y muchos más. Entre dos números reales distintos siempre hay infinitos.` },
      { id: 2, q: L`¿Cuánto vale $\sqrt{9 + 16}$?`, o: ['$5$', '$7$', '$25$', '$12{,}5$'],
        pieges: ['', L`Se sumaron $\sqrt{9} = 3$ y $\sqrt{16} = 4$. Pero la raíz de una suma no es la suma de las raíces.`, L`Esa es la suma que está dentro de la raíz. Falta sacar la raíz cuadrada.`, L`Eso es la mitad de $25$. La raíz cuadrada de $25$ es el número positivo que, multiplicado por sí mismo, da $25$.`],
        e: L`Primero se calcula lo que está dentro de la raíz: $9 + 16 = 25$, y $\sqrt{25} = 5$. Por eso la diagonal de un rectángulo de $3$ por $4$ mide $5$ y no $7$: el atajo siempre es más corto que el rodeo.` },
      { id: 3, q: L`¿A cuál de estos conjuntos NO pertenece el número $-4$?`, o: ['Los números naturales', 'Los números enteros', 'Los números racionales', 'Los números reales'],
        pieges: ['', L`Los enteros incluyen los opuestos de los naturales: $-4$ es uno de ellos.`, L`$-4 = \dfrac{-4}{1}$: es una fracción de enteros.`, 'Todos los racionales y todos los irracionales son números reales.'],
        e: L`Los naturales sirven para contar: $1$, $2$, $3$… Ninguno es negativo. En cambio, todo entero es racional, y todo racional es real: cada conjunto contiene al anterior.` },
      { id: 4, type: 'vf', q: L`$\sqrt{2}$ y $\sqrt{8}$ son irracionales; por lo tanto, su producto también es irracional.`, rep: false, e: L`Falso: $\sqrt{2} \times \sqrt{8} = \sqrt{16} = 4$, que es un entero. El producto de dos irracionales puede ser racional.` },
      { gen: 'rea.generatriz', horsPlan: true, aide: L`Llama $x$ al número. Multiplícalo por $10$ o por $100$ hasta que las cifras que se repiten queden alineadas, y resta.` },
      { id: 5, horsPlan: true, aide: L`Piensa en $\dfrac{1}{3} = 0{,}333\ldots$ ¿Qué pasa si multiplicas los dos lados por $3$?`,
        q: L`El número $0{,}999\ldots$ tiene infinitos nueves después de la coma. ¿Cuál afirmación es verdadera?`,
        o: [L`Es igual a $1$.`, L`Es el número más cercano a $1$, sin llegar a $1$.`, L`Le falta $0{,}001$ para llegar a $1$.`, 'No es un número, porque nunca se termina de escribir.'],
        pieges: ['', L`Si fuera menor que $1$, habría otros números entre los dos. ¿Puedes escribir alguno?`, L`Eso le falta a $0{,}999$, que solo tiene tres nueves. Aquí los nueves no se acaban.`, L`$\dfrac{1}{3} = 0{,}333\ldots$ tampoco se termina de escribir, y sí es un número.`],
        e: L`Si se multiplican por $3$ los dos lados de $\dfrac{1}{3} = 0{,}333\ldots$, se obtiene $1 = 0{,}999\ldots$ No es una aproximación: son dos maneras de escribir el mismo número.` },
      { id: 6, type: 'num', horsPlan: true, forme: 'entier', rep: '4', unite: 'm²', aide: 'Dibuja los dos cuadrados. La diagonal parte el primero en dos triángulos: ¿cuántos de esos triángulos caben en el segundo?',
        q: L`Un cuadrado tiene un área de $2$ m². Con su diagonal como lado se construye un segundo cuadrado. ¿Cuál es el área del segundo cuadrado?`,
        pieges: [[8, 'Eso ocurriría si el lado se duplicara. La diagonal es más larga que el lado, pero no llega al doble.'], [2, 'La diagonal es más larga que el lado: el segundo cuadrado es más grande.'], [3, 'Hazlo con un dibujo: el segundo cuadrado se arma con triángulos iguales a la mitad del primero.'], [16, 'El segundo cuadrado no es tan grande. Haz un dibujo y cuenta triángulos.']],
        e: L`La diagonal parte el primer cuadrado en dos triángulos iguales, y el segundo se arma con cuatro de ellos: su área es el doble, $2 \times 2 = 4$ m². El lado del primero mide $\sqrt{2}$ m, un número irracional; su diagonal, exactamente $2$ m. Es la construcción que aparece en el Menón, un diálogo de Platón.` }
    ]
  },
  {
    id: 'proporcion', titre: 'Proporcionalidad', niveau: '8.° y 9.°', glyphe: 'proportions',
    lieux: {
      archipel: { nom: 'Isla de las Sombras', recit: 'A la misma hora, la sombra del faro y la de tu bastón guardan la misma proporción: con un bastón se mide un faro.' },
      galaxie: { nom: 'Razón', planete: 'desert', recit: 'En Razón todo crece en la misma proporción, hasta las sombras. Mide lo pequeño y sabrás cuánto mide lo inmenso.' },
      colombia: { nom: 'Valle de Cocora', recit: 'La palma de cera, árbol nacional de Colombia, es la palma más alta del mundo. ¿Cómo medirla sin treparla? Con su sombra, la tuya y una proporción.' }
    },
    items: [
      { gen: 'prp.sombra', poids: 1.4 }, { gen: 'prp.directa' }, { gen: 'prp.inversa', poids: 1.4 }, { gen: 'prp.tabla' }, { gen: 'prp.descuento' }, { gen: 'prp.aleacion' }, { gen: 'prp.escala' },
      { id: 1, q: '¿En cuál de estos casos las dos cantidades son directamente proporcionales?', o: ['El lado de un cuadrado y su perímetro', 'El lado de un cuadrado y su área', 'La edad de una persona y su estatura', 'La velocidad de una chiva y el tiempo que tarda en un recorrido'],
        pieges: ['', L`Si el lado se duplica, el área se multiplica por $4$: no es proporcional al lado.`, L`A los $40$ años, nadie mide el doble de lo que medía a los $20$.`, 'Si la velocidad se duplica, el tiempo se reduce a la mitad: es una proporcionalidad inversa.'],
        e: L`El perímetro siempre es $4$ veces el lado: el cociente entre los dos no cambia. Si el lado se duplica, el perímetro también.` },
      { id: 2, type: 'vf', q: L`Si $4$ llaves iguales llenan un tanque en $6$ horas, entonces $8$ llaves lo llenan en $12$ horas.`, rep: false, e: L`Falso: con el doble de llaves, el tanque se llena en la mitad del tiempo. Lo que no cambia es el producto: $4 \times 6 = 24$ y $24 \div 8 = 3$ horas.` },
      { id: 3, q: L`El precio de un sombrero vueltiao sube un $25$ % y, después, baja un $20$ %. ¿Cómo queda el precio final, comparado con el inicial?`, o: ['Igual', L`Un $5$ % más alto`, L`Un $5$ % más bajo`, L`Un $45$ % más alto`],
        pieges: ['', L`Los dos porcentajes no se restan: el $20$ % se calcula con el precio que ya había subido.`, L`Haz la cuenta con un precio inicial de $100\,000$ pesos.`, 'Se sumaron los dos porcentajes, pero el segundo cambio es una rebaja.'],
        e: L`Con un precio de $100\,000$ pesos: sube a $125\,000$, y el $20$ % de $125\,000$ es $25\,000$. Queda en $125\,000 - 25\,000 = 100\,000$ pesos. En general, $1{,}25 \times 0{,}8 = 1$.` },
      { id: 4, type: 'vf', q: L`A las $9$ de la mañana, un poste de $4$ m tiene una sombra de $3$ m. Por lo tanto, a las $11$ de la mañana, una palma de $40$ m tiene una sombra de $30$ m.`, rep: false, e: L`Falso: a las $11$, el Sol está más alto y las sombras son más cortas. Las alturas y las sombras son proporcionales solo cuando se miden a la misma hora.` },
      { gen: 'prp.reparto', horsPlan: true, aide: 'Suma las partes. ¿Cuánto dinero corresponde a una sola?' },
      { gen: 'prp.sucesivos', horsPlan: true, aide: 'El segundo porcentaje se calcula con el precio nuevo, no con el inicial.' },
      { id: 5, type: 'num', horsPlan: true, forme: 'entier', rep: '5', unite: 'días', aide: L`¿Cuántos zócalos pinta una sola persona en $5$ días?`,
        q: L`Cinco pintores tardan $5$ días en decorar $5$ zócalos. Al mismo ritmo, ¿cuántos días tardan $10$ pintores en decorar $10$ zócalos?`,
        pieges: [[10, 'Se duplicó todo, también el tiempo. Pero el doble de pintores hace el doble de zócalos en los mismos días.'], [1, L`En un solo día, los $10$ pintores no alcanzan a terminar: cada uno necesita $5$ días para su zócalo.`], ['2,5', L`Eso tardarían en decorar $5$ zócalos. Hay que decorar $10$.`], [20, L`Con más pintores no se tarda más. Piensa en lo que hace cada uno en $5$ días.`]],
        e: L`En $5$ días, cada pintor decora un zócalo: por eso $5$ pintores hacen $5$. En esos mismos $5$ días, $10$ pintores hacen $10$.` }
    ]
  },
  {
    id: 'lineal', titre: 'Funciones lineales y afines', corto: 'Función lineal', niveau: '8.° y 9.°', glyphe: 'fonctions',
    lieux: {
      archipel: { nom: 'Isla de la Cuesta', recit: 'Un solo sendero, siempre con la misma inclinación. Quien conoce el punto de partida y la pendiente sabe a qué altura está en cada paso.' },
      galaxie: { nom: 'Rampa', planete: 'ocean', recit: 'En Rampa, todas las naves despegan en línea recta. Dos puntos bastan para conocer la trayectoria completa.' },
      colombia: { nom: 'Alto de Letras', recit: 'Desde Mariquita, la carretera sube ochenta kilómetros, de la tierra caliente al páramo, y los escarabajos del ciclismo la conocen curva por curva. ¿Cuántos metros se ganan por kilómetro?' }
    },
    items: [
      { gen: 'lin.valor' }, { gen: 'lin.pendiente' }, { gen: 'lin.recta', poids: 1.4 }, { gen: 'lin.tabla', poids: 1.4 }, { gen: 'lin.modelo', poids: 1.4 }, { gen: 'lin.corte' }, { gen: 'lin.caldas' }, { gen: 'lin.subida' },
      { id: 1, q: L`Entre Mariquita y el Alto de Letras hay unos $80$ km de carretera, y se sube de $600$ m a $3700$ m de altitud. En promedio, ¿cuántos metros se suben por cada kilómetro?`, o: [L`Unos $39$ m`, L`Unos $46$ m`, L`Unos $54$ m`, L`Unos $26$ m`],
        pieges: ['', L`Se dividió la altitud de llegada, $3700$, entre $80$. Pero la carretera no empieza a nivel del mar.`, 'Se sumaron las dos altitudes. Lo que se sube es la diferencia.', 'Se dividió al revés. Se piden los metros que se suben por cada kilómetro.'],
        e: L`Se suben $3700 - 600 = 3100$ m en $80$ km: $3100 \div 80 = 38{,}75$, casi $39$ m por kilómetro. Esa es la pendiente media de la carretera.` },
      { id: 2, type: 'vf', q: L`La gráfica de $f(x) = 2x + 3$ pasa por el origen.`, rep: false, e: L`Falso: $f(0) = 3$, así que la recta corta el eje $y$ en $(0, 3)$. Es una función afín. Las que pasan por el origen son las funciones lineales, de la forma $f(x) = mx$.` },
      { id: 3, q: L`¿Cuál de estas rectas es paralela a la recta $y = 3x - 2$?`, o: [L`$y = 3x + 5$`, L`$y = -3x - 2$`, L`$y = 2x - 3$`, L`$y = -\dfrac{1}{3}x + 1$`],
        pieges: ['', L`Su pendiente es $-3$: esta recta baja. Las dos se cortan en $(0, -2)$.`, L`Se intercambiaron los dos números. La pendiente es el número que multiplica a $x$.`, L`Esa recta es perpendicular a $y = 3x - 2$, no paralela.`],
        e: L`Dos rectas paralelas tienen la misma pendiente, es decir, el mismo número multiplicado por $x$. Aquí, la pendiente es $3$ en las dos ecuaciones.` },
      { id: 4, q: L`¿Cuál es la pendiente de la recta $y = 4$?`, o: ['$0$', '$4$', '$1$', 'Esa recta no tiene pendiente.'],
        pieges: ['', L`Esa es la altura a la que la recta corta el eje $y$. La pendiente dice cuánto cambia $y$ cuando $x$ aumenta $1$.`, L`Con pendiente $1$, la recta subiría una unidad por cada unidad hacia la derecha. Esta no sube.`, L`Eso les pasa a las rectas verticales, como $x = 4$. Esta es horizontal.`],
        e: L`Para cualquier valor de $x$, $y$ vale $4$: cuando $x$ aumenta, $y$ no cambia. La recta es horizontal y su pendiente es $0$.` },
      { gen: 'lin.dospuntos', horsPlan: true, aide: L`Empieza por la pendiente: ¿cuánto cambia $y$ cuando $x$ aumenta $1$?` },
      { gen: 'lin.tarifas', horsPlan: true, aide: L`Llama $x$ al número de kilómetros y escribe lo que cobra cada empresa.` },
      { id: 5, type: 'num', horsPlan: true, forme: 'decimal', rep: '22,5', unite: 'km/h', aide: L`Supón que la subida mide $45$ km. ¿Cuánto tarda en subir? ¿Y en bajar?`,
        q: L`Una ciclista sube al Alto de Letras a $15$ km/h y baja por la misma carretera a $45$ km/h. ¿Cuál es su velocidad media en todo el recorrido?`,
        pieges: [[30, L`Ese es el punto medio entre $15$ y $45$. Pero la subida dura mucho más que la bajada, y por eso pesa más.`], [60, 'Las dos velocidades no se suman: no va más rápido que en la bajada.'], [20, 'Estás cerca. Escoge una distancia y calcula el tiempo de subida y el de bajada.'], [25, 'Estás cerca. Escoge una distancia y calcula el tiempo de subida y el de bajada.']],
        e: L`Si la subida mide $45$ km, tarda $45 \div 15 = 3$ horas en subir y $45 \div 45 = 1$ hora en bajar. Son $90$ km en $4$ horas: $90 \div 4 = 22{,}5$ km/h. Con cualquier otra distancia se obtiene lo mismo.` }
    ]
  },
  {
    id: 'cientifica', titre: 'Potencias y notación científica', corto: 'Notación científica', niveau: '8.° y 9.°', glyphe: 'puissances',
    lieux: {
      archipel: { nom: 'Isla de las Potencias', recit: 'En esta isla, cada escalón es diez veces más alto que el anterior. Con pocos pasos se llega a las estrellas; hacia abajo, a lo invisible.' },
      galaxie: { nom: 'Década', planete: 'anneaux', recit: 'Cada anillo de Década está diez veces más lejos que el anterior. Nadie escribe todos los ceros: se cuentan.' },
      colombia: { nom: 'Desierto de la Tatacoa', recit: 'De noche, miles de estrellas; de día, fósiles de hace unos doce millones de años. Para escribir números tan grandes, o tan pequeños, están las potencias de 10.' }
    },
    items: [
      { gen: 'cie.exponente' }, { gen: 'cie.negativa' }, { gen: 'cie.escribir', poids: 1.4 }, { gen: 'cie.desarrollar' }, { gen: 'cie.comparar' }, { gen: 'cie.producto', poids: 1.4 }, { gen: 'cie.veces' },
      { id: 1, type: 'num', forme: 'entier', rep: '500', unite: 's', q: L`La luz recorre unos $3 \times 10^{5}$ km en un segundo. El Sol está a unos $1{,}5 \times 10^{8}$ km de la Tierra. ¿Cuántos segundos tarda en llegar la luz del Sol?`,
        pieges: [[5000, L`Sobra un factor $10$: $1{,}5 \div 3$ es $0{,}5$, no $5$.`], [50, L`Falta un factor $10$: $10^{8} \div 10^{5} = 10^{3}$.`], [2000, L`Se dividió $3$ entre $1{,}5$. Es la distancia la que se divide entre la velocidad.`], [1000, L`Se dividieron solo las potencias de $10$. Falta $1{,}5 \div 3$.`]],
        e: L`Se divide la distancia entre la velocidad: $\dfrac{1{,}5 \times 10^{8}}{3 \times 10^{5}} = 0{,}5 \times 10^{3} = 500$ segundos, un poco más de $8$ minutos. La luz que ves ahora salió del Sol hace unos ocho minutos.` },
      { id: 2, type: 'vf', q: L`$-3^{2} = 9$`, rep: false, e: L`Falso: el exponente solo afecta al $3$, no al signo. $-3^{2} = -(3 \times 3) = -9$. Con paréntesis sí cambia: $(-3)^{2} = 9$.` },
      { id: 3, q: 'Muchos fósiles de la Tatacoa tienen unos doce millones de años. ¿Cómo se escribe doce millones en notación científica?', o: [L`$1{,}2 \times 10^{7}$`, L`$12 \times 10^{6}$`, L`$1{,}2 \times 10^{6}$`, L`$0{,}12 \times 10^{8}$`],
        pieges: ['', L`El valor es correcto, pero en notación científica el primer factor debe ser menor que $10$.`, 'Ese número es un millón doscientos mil.', L`El valor es correcto, pero en notación científica el primer factor no puede ser menor que $1$.`],
        e: L`Doce millones es $12\,000\,000$. La coma se pone después de la primera cifra: se corre $7$ lugares, y queda $1{,}2 \times 10^{7}$.` },
      { id: 4, q: L`¿Cuánto tiempo son, más o menos, mil millones de segundos, es decir, $10^{9}$ segundos?`, o: [L`Unos $32$ años`, L`Unos $12$ días`, L`Unos $3$ años`, L`Unos $300$ años`],
        pieges: ['', 'Eso dura un millón de segundos. Mil millones de segundos son mil veces ese tiempo.', L`Falta un factor $10$. Un año tiene unos $3 \times 10^{7}$ segundos.`, L`Sobra un factor $10$. Un año tiene unos $3 \times 10^{7}$ segundos.`],
        e: L`Un día tiene $24 \times 3600 = 86\,400$ segundos y un año, $365 \times 86\,400 = 31\,536\,000$, más o menos $3{,}15 \times 10^{7}$. Entonces, $\dfrac{10^{9}}{3{,}15 \times 10^{7}} \approx 31{,}7$ años. Un millón de segundos dura menos de doce días: entre un millón y mil millones hay un mundo.` },
      { id: 5, type: 'vf', q: L`$10^{-3}$ es un número negativo.`, rep: false, e: L`Falso: $10^{-3} = \dfrac{1}{1000} = 0{,}001$, que es positivo. Un exponente negativo indica el inverso, no el signo.` },
      { gen: 'cie.suma', horsPlan: true, aide: L`Escribe primero los dos términos con la misma potencia de $10$.` },
      { id: 6, type: 'num', horsPlan: true, forme: 'entier', rep: '19', unite: 'cifras', aide: L`Escribe $4^{10}$ como una potencia de $2$. Un $2$ y un $5$ juntos forman un $10$.`,
        q: L`¿Cuántas cifras tiene el número $4^{10} \times 5^{18}$?`,
        pieges: [[18, L`Esos son los ceros del final. Falta contar la cifra del comienzo.`], [28, 'Se sumaron los exponentes, pero las bases son distintas.'], [20, L`$2^{20}$ y $5^{18}$ no tienen el mismo exponente: solo se forman $18$ dieces.`], [180, 'Los exponentes no se multiplican: las bases son distintas.']],
        e: L`Como $4 = 2^{2}$, $4^{10} = 2^{20}$. Con dieciocho $2$ y dieciocho $5$ se forman dieciocho $10$, y sobran dos $2$: $2^{20} \times 5^{18} = 2^{2} \times 10^{18} = 4 \times 10^{18}$. Es un $4$ seguido de $18$ ceros: $19$ cifras.` }
    ]
  },
  {
    id: 'ecuaciones', titre: 'Ecuaciones lineales y cuadráticas', corto: 'Ecuaciones', niveau: '8.° y 9.°', glyphe: 'equations',
    lieux: {
      archipel: { nom: 'Isla de la Balanza', recit: 'La puerta del templo es una balanza. Lo que hagas en un platillo, hazlo también en el otro: así aparece el número escondido.' },
      galaxie: { nom: 'Equis', planete: 'geante', recit: 'Nadie sabe qué esconde Equis bajo sus nubes. Despeja la incógnita y despejarás el cielo.' },
      colombia: { nom: 'Salto del Tequendama', recit: 'Cuentan los muiscas que Bochica abrió la roca con su vara y despejó el camino de las aguas que inundaban la sabana. Aquí también vas a despejar: esta vez, la incógnita.' }
    },
    items: [
      { gen: 'ecu.lineal' }, { gen: 'ecu.parentesis' }, { gen: 'ecu.fraccion' }, { gen: 'ecu.plantear' }, { gen: 'ecu.problema' }, { gen: 'ecu.caida' }, { gen: 'ecu.factores' }, { gen: 'ecu.trinomio' }, { gen: 'ecu.factorizar' }, { gen: 'ecu.soluciones' }, { gen: 'ecu.discriminante' },
      { id: 1, trier: true, q: L`Camila resolvió la ecuación $3(x - 2) = 5x + 4$. ${tabla([['Línea 1', L`$3x - 6 = 5x + 4$`], ['Línea 2', L`$3x - 5x = 4 + 6$`], ['Línea 3', L`$-2x = 10$`], ['Línea 4', L`$x = 5$`]])} ¿Cuál es la primera línea equivocada?`, o: ['La línea 4', 'La línea 1', 'La línea 2', 'La línea 3'],
        pieges: ['', L`Está bien: el $3$ multiplica a $x$ y a $-2$.`, L`Está bien: se restó $5x$ y se sumó $6$ en los dos lados.`, L`Está bien: $3x - 5x = -2x$ y $4 + 6 = 10$.`],
        e: L`Al dividir $10$ entre $-2$ se obtiene $-5$, no $5$. Se comprueba en la ecuación: $3 \times (-5 - 2) = -21$ y $5 \times (-5) + 4 = -21$.` },
      { id: 2, q: L`Para resolver $x^{2} = 5x$, Andrés dividió los dos lados entre $x$ y obtuvo $x = 5$. ¿Qué ocurrió?`, o: [L`Perdió una solución: $x = 0$.`, L`Nada malo: $5$ es la única solución.`, L`Se equivocó: $5$ no es una solución.`, L`Perdió una solución: $x = -5$.`],
        pieges: ['', L`Prueba con $0$: $0^{2} = 0$ y $5 \times 0 = 0$.`, L`Comprueba: $5^{2} = 25$ y $5 \times 5 = 25$.`, L`$(-5)^{2} = 25$, pero $5 \times (-5) = -25$.`],
        e: L`Solo se puede dividir entre $x$ si $x$ no es $0$, y $0$ es justamente una solución. Es más seguro factorizar: $x^{2} - 5x = x(x - 5)$, que vale $0$ cuando $x$ es $0$ o $5$.` },
      { id: 3, type: 'vf', q: L`La ecuación $x^{2} = 49$ tiene una sola solución.`, rep: false, e: L`Falso: tiene dos, $7$ y $-7$, porque $(-7)^{2} = 49$ también.` },
      { id: 4, q: 'El discriminante de una ecuación cuadrática es negativo. ¿Qué se puede concluir?', o: ['No tiene soluciones reales.', 'Sus dos soluciones son negativas.', 'Tiene una sola solución real.', L`Tiene dos soluciones reales distintas.`],
        pieges: ['', 'El signo del discriminante no es el signo de las soluciones: dice cuántas hay.', L`Eso ocurre cuando el discriminante es $0$.`, 'Eso ocurre cuando el discriminante es positivo.'],
        e: L`En la fórmula general aparece la raíz cuadrada del discriminante, $\sqrt{b^{2} - 4ac}$. Si el discriminante es negativo, esa raíz no es un número real. En la gráfica, la parábola no toca el eje $x$.` },
      { gen: 'ecu.lote', horsPlan: true, aide: L`Llama $x$ al ancho. ¿Cómo se escribe el largo? ¿Y el área?` },
      { gen: 'ecu.cuadrado', horsPlan: true, aide: L`Desarrolla $(x + a)^{2}$ y compara los coeficientes de $x$.` },
      { id: 5, type: 'num', horsPlan: true, forme: 'entier', rep: '74', aide: L`Desarrolla $(a + b)^{2}$. ¿Dónde aparecen la suma de los cuadrados y el producto?`,
        q: L`La suma de dos números es $12$ y su producto es $35$. ¿Cuánto vale la suma de sus cuadrados?`,
        pieges: [[144, L`Ese es el cuadrado de la suma. No es lo mismo que la suma de los cuadrados: falta restar $2ab$.`], [109, L`Se restó el producto una sola vez, y en $(a + b)^{2}$ aparece dos veces.`], [214, L`En $(a + b)^{2}$, el término $2ab$ se suma. Para despejar la suma de los cuadrados hay que restarlo.`], [47, 'Se sumaron los dos datos. Falta relacionarlos con los cuadrados.']],
        e: L`$(a + b)^{2} = a^{2} + 2ab + b^{2}$. Entonces, la suma de los cuadrados es $12^{2} - 2 \times 35 = 144 - 70 = 74$. No hizo falta hallar los números, que son $5$ y $7$: $5^{2} + 7^{2} = 74$.` }
    ]
  },
  {
    id: 'sistemas', titre: 'Sistemas de dos ecuaciones', corto: 'Sistemas 2×2', niveau: '8.° y 9.°', glyphe: 'sistemas',
    lieux: {
      archipel: { nom: 'Isla de los Dos Caminos', recit: 'Dos caminos rectos cruzan la isla, y el cofre está donde se encuentran. ¿Y si los caminos son paralelos?' },
      galaxie: { nom: 'Binaria', planete: 'desert', recit: 'Dos soles, dos trayectorias y un solo punto de encuentro. Para calcularlo necesitas las dos ecuaciones.' },
      colombia: { nom: 'Laguna de Guatavita', recit: 'Cuentan las crónicas que el nuevo cacique, cubierto de polvo de oro, le ofrecía oro y esmeraldas a la laguna. Si solo sabes cuánto pesa todo junto, te falta una pista: dos incógnitas piden dos ecuaciones.' }
    },
    items: [
      { gen: 'sis.pareja' }, { gen: 'sis.resolver', poids: 1.4 }, { gen: 'sis.problema', poids: 1.4 }, { gen: 'sis.plantear' }, { gen: 'sis.tejo' }, { gen: 'sis.grafico' }, { gen: 'sis.sustituir' }, { gen: 'sis.cuantas' }, { gen: 'sis.determinante' },
      { id: 1, type: 'vf', q: L`La ecuación $x + y = 10$ tiene una sola solución.`, rep: false, e: L`Falso: $(4, 6)$, $(7, 3)$ y $(12, -2)$ son soluciones, y hay infinitas más. Todas juntas forman una recta. Para escoger un solo punto de ella hace falta otra ecuación.` },
      { id: 2, q: L`¿Con cuál de estas operaciones desaparece la $y$? $\begin{cases} 3x + 2y = 16 \\ 5x - 2y = 8 \end{cases}$`, o: ['Sumar las dos ecuaciones', 'Restar las dos ecuaciones', L`Multiplicar la primera ecuación por $5$`, L`Dividir la segunda ecuación entre $2$`],
        pieges: ['', L`Al restar, queda $2y - (-2y) = 4y$: la $y$ no desaparece.`, L`Eso serviría para preparar la eliminación de la $x$. La $y$ sigue ahí.`, L`La segunda ecuación quedaría más sencilla, pero la $y$ sigue ahí.`],
        e: L`Los coeficientes de $y$ son opuestos, $2$ y $-2$. Al sumar las dos ecuaciones queda $8x = 24$, es decir, $x = 3$. Después, $3 \times 3 + 2y = 16$ da $y = 3{,}5$.` },
      { id: 3, q: L`Un sistema de dos ecuaciones lineales con dos incógnitas tiene como soluciones $(1, 2)$ y $(3, 5)$. ¿Cuántas soluciones tiene en total?`, o: ['Infinitas', 'Exactamente dos', 'Una sola', 'No se puede saber'],
        pieges: ['', 'Cada ecuación representa una recta. ¿Cuántas rectas pasan por esos dos puntos?', 'Ya se conocen dos soluciones distintas.', 'Sí se puede: por dos puntos distintos pasa una sola recta.'],
        e: L`Cada ecuación representa una recta que pasa por los dos puntos. Como por dos puntos distintos pasa una sola recta, las dos ecuaciones representan la misma, y todos sus puntos son soluciones. Un sistema lineal nunca tiene exactamente dos.` },
      { id: 4, type: 'num', horsPlan: true, forme: 'entier', rep: '60', unite: 'g', aide: 'Suma los tres resultados. ¿Cuántas veces aparece cada figura?',
        q: L`En una balanza se pesan de a dos tres figuras de oro. La rana y el águila pesan $100$ g; el águila y el jaguar, $110$ g; la rana y el jaguar, $90$ g. ¿Cuánto pesa el águila?`,
        pieges: [[40, 'Eso pesa la rana.'], [50, L`Eso pesa el jaguar. Si pensaste en la mitad de $100$, la rana y el águila no pesan lo mismo.`], [150, 'Eso pesan las tres figuras juntas. Falta quitar la rana y el jaguar.'], [55, L`Esa es la mitad de $110$, pero el águila y el jaguar no pesan lo mismo.`]],
        e: L`Al sumar los tres resultados, cada figura se cuenta dos veces: $100 + 110 + 90 = 300$ g. Las tres juntas pesan $300 \div 2 = 150$ g. Sin la rana y el jaguar, queda el águila: $150 - 90 = 60$ g.` },
      { id: 5, type: 'num', horsPlan: true, forme: 'entier', rep: '6', aide: L`¿Cuándo dos rectas no tienen ningún punto en común? Compara los coeficientes de $x$ en las dos ecuaciones.`,
        q: L`¿Para qué valor de $k$ este sistema NO tiene solución? $\begin{cases} 2x + 3y = 5 \\ 4x + ky = 7 \end{cases}$`,
        pieges: [[3, L`Con $k = 3$, las dos rectas no son paralelas: se cortan en un punto.`], [-6, L`Con $k = -6$, una recta sube y la otra baja: se cortan en un punto.`], [10, L`Ese es el doble de $5$. Hay que comparar los coeficientes de $x$ y de $y$.`], [5, L`Se sumó $2$ al coeficiente de $y$. Los coeficientes de dos rectas paralelas son proporcionales.`]],
        e: L`No hay solución cuando las rectas son paralelas y distintas. Como $4$ es el doble de $2$, $k$ debe ser el doble de $3$: $k = 6$. El doble de la primera ecuación dice que $4x + 6y$ vale $10$, y la segunda, que vale $7$: es imposible.` },
      { gen: 'sis.suma', horsPlan: true, aide: 'Suma las dos ecuaciones, o réstalas. Mira bien lo que se pide.' }
    ]
  },
  {
    id: 'exponencial', titre: 'Función exponencial', niveau: '8.° y 9.°', glyphe: 'exponencial',
    lieux: {
      archipel: { nom: 'Isla de los Ecos', recit: 'Cada eco suena la mitad de fuerte que el anterior. En esta isla nada se suma: todo se multiplica.' },
      galaxie: { nom: 'Colonia', planete: 'ocean', recit: 'Una bacteria llegó en la última nave. Se divide cada hora, igual que sus hijas, y ya nadie puede contarlas: solo calcularlas.' },
      colombia: { nom: 'Laguna de Fúquene', recit: 'El buchón de agua tiene una flor preciosa y un defecto: puede duplicarse en pocos días. Si hoy cubre la mitad de la laguna, ¿cuándo la cubrirá toda?' }
    },
    items: [
      { gen: 'exp.valor' }, { gen: 'exp.duplica', poids: 1.4 }, { gen: 'exp.modelo', poids: 1.4 }, { gen: 'exp.factor' }, { gen: 'exp.tabla' }, { gen: 'exp.grafica', poids: 1.4 }, { gen: 'exp.dia' }, { gen: 'exp.mitad' },
      { id: 1, type: 'vf', q: L`Para algún valor de $x$, $2^{x}$ es negativo.`, rep: false, e: L`Falso: cuando $x$ disminuye $1$, $2^{x}$ se reduce a la mitad, y la mitad de un número positivo es positiva. La gráfica se acerca al eje $x$, pero nunca lo toca.` },
      { id: 2, q: 'Te ofrecen dos premios, que se pagan durante $30$ días. Premio A: $1$ peso el primer día, $2$ el segundo, $4$ el tercero, siempre el doble del día anterior. Premio B: un millón de pesos cada día. ¿Cuál afirmación es verdadera?', o: ['El premio A es mucho mayor: su último pago pasa de $500$ millones.', 'El premio B es mucho mayor: son $30$ millones.', 'Los dos premios son casi iguales.', 'El premio A es apenas un poco mayor.'],
        pieges: ['', L`Son $30$ millones, sí. Pero $2^{10}$ pasa de mil, $2^{20}$ pasa de un millón, y todavía faltan días.`, 'Calcula solo el último pago del premio A.', 'Calcula solo el último pago del premio A y compáralo con el total del premio B.'],
        e: L`El día $30$, el premio A paga $2^{29} = 536\,870\,912$ pesos. Lo sorprendente es que el día $10$ paga apenas $2^{9} = 512$: el crecimiento exponencial empieza despacio y después lo deja todo atrás.` },
      { id: 3, q: 'En el brazo de un tiple, los trastes están cada vez más cerca unos de otros. ¿Por qué?', o: ['Cada traste acorta la cuerda en el mismo porcentaje.', 'Cada traste acorta la cuerda en los mismos centímetros.', 'La cuerda es más delgada cerca de la boca.', 'Es solo un adorno: podrían estar a la misma distancia.'],
        pieges: ['', 'Si fueran los mismos centímetros, los trastes estarían todos a la misma distancia.', 'La cuerda tiene el mismo grosor en toda su longitud.', 'Con los trastes a la misma distancia, el tiple sonaría desafinado.'],
        e: L`De un traste al siguiente, la longitud de la cuerda se multiplica por el mismo número, cerca de $0{,}944$. Es una función exponencial: el mismo porcentaje de una cuerda más corta son menos centímetros. Después de $12$ trastes, la cuerda mide la mitad y suena una octava más aguda.` },
      { id: 4, type: 'vf', q: L`Una población que crece un $10$ % cada año se duplica en $10$ años.`, rep: false, e: L`Falso: se duplica antes. Cada $10$ % se calcula con una población más grande. En $8$ años ya se multiplicó por $1{,}1^{8} \approx 2{,}14$.` },
      { gen: 'exp.tiempo', horsPlan: true, aide: 'Haz una tabla, hora por hora. ¿Cuántas veces hay que multiplicar?' },
      { id: 5, type: 'num', horsPlan: true, forme: 'decimal', rep: '102,4', unite: 'mm', aide: 'Cuenta las capas de papel: ¿cuántas hay después de un doblez? ¿Y después de dos? ¿Y de tres?',
        q: L`Una hoja de papel tiene $0{,}1$ mm de grosor. Si se pudiera doblar por la mitad $10$ veces seguidas, ¿cuál sería el grosor final?`,
        pieges: [[1, L`Eso sería el grosor de $10$ hojas. Con cada doblez, el número de capas se duplica.`], [2, L`Diez dobleces no multiplican por $20$: cada uno multiplica por $2$ lo que ya había.`], ['51,2', 'Falta un doblez.'], ['204,8', 'Sobra un doblez.'], [1024, L`Ese es el número de capas. Cada una mide $0{,}1$ mm.`]],
        e: L`Con cada doblez, el grosor se duplica. Después de $10$, hay $2^{10} = 1024$ capas, que miden $0{,}1 \times 1024 = 102{,}4$ mm: más de $10$ cm. Con $42$ dobleces, el papel pasaría de la Luna.` }
    ]
  },
  {
    id: 'cuadratica', titre: 'Función cuadrática', niveau: '8.° y 9.°', glyphe: 'parabola',
    lieux: {
      archipel: { nom: 'Isla de los Arcos', recit: 'Los arcos de la isla suben, se detienen un instante y vuelven a bajar. Todos esconden un cuadrado en su fórmula.' },
      galaxie: { nom: 'Parábola', planete: 'glace', recit: 'Aquí todo lo que se lanza sube, se detiene un instante y vuelve a caer. Calcula el punto más alto.' },
      colombia: { nom: 'Cañón del Chicamocha', recit: 'Un río abrió este cañón de casi dos mil metros de profundidad. Lanza un tejo al aire: su trayectoria es, casi, una parábola, y con una ecuación sabrás dónde cae.' }
    },
    items: [
      { gen: 'cua.valor' }, { gen: 'cua.eje' }, { gen: 'cua.vertice' }, { gen: 'cua.grafica', poids: 1.4 }, { gen: 'cua.ceros', poids: 1.4 }, { gen: 'cua.leer', poids: 1.4 }, { gen: 'cua.altura' }, { gen: 'cua.cortes' },
      { id: 1, type: 'vf', q: L`Toda parábola corta el eje $x$ en al menos un punto.`, rep: false, e: L`Falso: la de $y = x^{2} + 1$ nunca lo corta. Un cuadrado no es negativo, así que $y$ siempre vale por lo menos $1$.` },
      { id: 2, q: 'El lado de un cuadrado se triplica. ¿Qué pasa con su área?', o: [L`Se multiplica por $9$.`, L`Se multiplica por $3$.`, L`Se multiplica por $6$.`, L`Aumenta $9$ unidades.`],
        pieges: ['', 'Eso le pasa al perímetro. El área depende del cuadrado del lado.', L`El cuadrado de $3$ no es $3 \times 2$, sino $3 \times 3$.`, 'El aumento depende del tamaño del cuadrado inicial. Prueba con un lado de 1 y con un lado de 10.'],
        e: L`Con un lado $a$, el área es $a^{2}$. Con un lado $3a$, es $(3a)^{2} = 9a^{2}$. Haz el dibujo: en el cuadrado grande caben $9$ como el pequeño.` },
      { id: 3, q: 'Estas cuatro parábolas se dibujan en el mismo plano. ¿Cuál es la más estrecha?', o: [L`$y = 3x^{2}$`, L`$y = x^{2}$`, L`$y = \dfrac{1}{2}x^{2}$`, L`$y = -2x^{2}$`],
        pieges: ['', L`Compara en $x = 1$: esta apenas llega a $1$. Hay otra que sube más rápido.`, L`Es la más ancha de las cuatro: para $x = 2$ apenas llega a $2$.`, L`El signo dice hacia dónde abre. Para el ancho, compara $2$ con los otros coeficientes.`],
        e: L`Cuanto más grande es el coeficiente de $x^{2}$, sin contar el signo, más rápido se aleja la curva del eje $x$ y más estrecha se ve. Una sorpresa: vistas con la lupa adecuada, todas las parábolas tienen exactamente la misma forma.` },
      { id: 4, type: 'num', forme: 'decimal', rep: '8,5', unite: 'm', q: L`Un tejo sale de la mano a $1$ m del suelo. Cuando ha avanzado $x$ metros, su altura en metros es $h(x) = -0{,}02x^{2} + 0{,}34x + 1$. ¿Cuántos metros ha avanzado cuando llega a su punto más alto?`,
        pieges: [[17, L`Falta el $2$ del denominador: el vértice está en $x = -\dfrac{b}{2a}$.`], ['2,445', 'Esa es la altura máxima. Se pide cuánto ha avanzado.'], [1, 'Esa es la altura a la que sale de la mano.'], ['9,75', L`Esa es la mitad de los $19{,}5$ m de la cancha. Pero el tejo sale a $1$ m del suelo, no desde el suelo.`]],
        e: L`El punto más alto es el vértice: $x = -\dfrac{b}{2a} = \dfrac{-0{,}34}{2 \times (-0{,}02)} = \dfrac{0{,}34}{0{,}04} = 8{,}5$ m. Después baja, y toca el suelo cerca del final de la cancha, que mide $19{,}5$ m.` },
      { gen: 'cua.cerca', horsPlan: true, aide: L`Escribe el área con una sola letra. ¿Para qué valores vale $0$? El máximo está en la mitad.` },
      { gen: 'cua.minimo', horsPlan: true, aide: 'Completa el cuadrado, y recuerda que un cuadrado nunca es negativo.' }
    ]
  }
];
