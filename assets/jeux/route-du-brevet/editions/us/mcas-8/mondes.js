/* =====================================================================
   ÉDITION DU MASSACHUSETTS · MCAS, grade 8 : mondes, étapes et questions fixes, en anglais
   ---------------------------------------------------------------------
   Même format que mondes.js (voir son en-tête). Les quatre mondes suivent les quatre domaines de l'épreuve de mathématiques (« reporting
   categories »). Seul « functions » est écrit : les autres sont annoncés, sans date (OUVERTURE : false).
   Références : Massachusetts Curriculum Framework for Mathematics, 2017, grade 8, domaine 8.F (F.A.1 à F.B.5).
   L'id d'une question fixe est unique dans son étape, ne change jamais et ne se réutilise pas.
   Faits cités par les lieux de l'archipel, tous pris sur le site du National Park Service (nps.gov) :
   - Georges Island, Fort Warren, nœud des ferries : boha/learn/historyculture/facts-geor.htm ;
   - Spectacle Island, point le plus haut du port, 157 pieds, déblais du Central Artery/Tunnel : boha/historyculture/facts-spec.htm ;
   - Peddocks Island, quatre buttes reliées par des tombolos, yourtes : boha/learn/historyculture/facts-pedd.htm ;
   - Bumpkin Island, langue de sable découverte à marée basse, jusqu'à Hull : boha/historyculture/facts-bump.htm ;
   - Boston Light, 1716, lentille de Fresnel, un éclat toutes les 10 s : places/boston-light.htm ;
   - Highland Light, premier phare de Cape Cod, déplacé en 1996 : places/highland-light.htm.
   Marée moyenne à Boston, environ 9,5 pieds (2,996 - 0,103 = 2,893 m) : tidesandcurrents.noaa.gov/benchmarks/8443970.html.
   ===================================================================== */
const MONDES = [
  {
    id: 'numbers', titre: 'Numbers, Expressions, and Equations', glyphe: 'nombres', relique: 'the Captain’s Compass',
    lieux: {
      archipel: { nom: 'Elizabeth Islands', de: 'of the Elizabeth Islands', recit: 'Irrational numbers, exponents, linear equations, and systems: about 40% of the Grade 8 test.' },
      galaxie: { nom: 'Numeris System', de: 'of the Numeris System', recit: 'Irrational numbers, exponents, linear equations, and systems: about 40% of the Grade 8 test.' }
    },
    defi: { archipel: { nom: 'Tarpaulin Cove Light', recit: '' }, galaxie: { nom: 'Numeris Station', recit: '' } },
    etapes: []
  },
  {
    id: 'functions', titre: 'Functions', glyphe: 'fonctions', relique: 'the Fresnel Lens',
    lieux: {
      archipel: { nom: 'Boston Harbor Islands', de: 'of the Boston Harbor Islands', recit: 'Ferries, tides, and a lighthouse: out here, everything depends on something else. That is what a function is for. About 20% of the Grade 8 test.' },
      galaxie: { nom: 'Functio System', de: 'of the Functio System', recit: 'In this system, every signal in gives exactly one signal out. About 20% of the Grade 8 test.' }
    },
    defi: {
      archipel: { nom: 'Boston Light', recit: 'The oldest light station in the country, first lit in 1716. Its light flashes once every 10 seconds. Mix everything you know about functions to reach the lens at the top.' },
      galaxie: { nom: 'Functio Station', recit: 'The station answers only if you send the right input. Its codes mix rules, slopes, models, and graphs.' }
    },
    etapes: [
      {
        id: 'relation', titre: 'What Is a Function?', niveau: 'Grade 8', glyphe: 'fonctions',
        lieux: {
          archipel: { nom: 'Georges Island', recit: 'Most harbor ferries meet here, at the foot of Fort Warren. Each ticket sends you to exactly one dock: just like a function.' },
          galaxie: { nom: 'Mapra', planete: 'anneaux', recit: 'On Mapra, every key opens exactly one door. Several keys may open the same door, but no key opens two.' }
        },
        items: [
          { gen: 'fun.rule' }, { gen: 'fun.square' }, { gen: 'fun.input' }, { gen: 'fun.relation', poids: 2 }, { gen: 'fun.missing' }, { gen: 'fun.graph', poids: 2 },
          { id: 1, type: 'vf', q: 'A function can have the same output for two different inputs.', rep: true, e: L`True: for $y = x^2$, the inputs $3$ and $-3$ both give the output $9$. What a function cannot do is give two different outputs for the same input.` },
          { id: 2, trier: true, q: 'Which graph does <strong>not</strong> show $y$ as a function of $x$?', fig: { nom: 'vignettes', x: 'x', y: 'y', v: ['bosse', 'couchee', 'constante', 'descend'] }, o: ['Graph 2', 'Graph 1', 'Graph 3', 'Graph 4'],
            pieges: ['', L`On this curve, some outputs come from two inputs, and that is allowed. Each value of $x$ still has only one value of $y$.`, L`Every input has the same output. Each value of $x$ still has only one value of $y$.`, L`Each value of $x$ has only one value of $y$: a line that is not vertical is always the graph of a function.`],
            e: L`Imagine a vertical line that slides across each graph. On Graph 2, it meets the curve twice: the same $x$ has two different values of $y$. This is the vertical line test.` },
          { id: 3, q: 'Which rule describes a function?', o: ['Input: a student. Output: the student’s date of birth.', 'Input: a date. Output: a student born on that date.', 'Input: a color. Output: a car of that color.', 'Input: a number. Output: a multiple of that number.'],
            pieges: ['', 'Several students can be born on the same date. One input would have several outputs.', 'Many cars have the same color. One input would have several outputs.', L`$3$ has many multiples: $3$, $6$, $9$, and so on. One input would have several outputs.`],
            e: 'Each student has exactly one date of birth. Two students may share it: it is still a function.' },
          { id: 4, type: 'num', forme: 'entier', rep: '4', q: L`A function takes a whole number greater than $1$ and gives the number of its divisors. For example, the input $6$ gives the output $4$, because $6$ has the divisors $1$, $2$, $3$, and $6$. How many inputs <strong>less than $10$</strong> give the output $2$?`,
            pieges: [[5, L`Check $9$: it has three divisors, $1$, $3$, and $9$.`], [3, L`Did you forget $2$? It has exactly two divisors, $1$ and $2$.`], [1, 'Several inputs can share the same output. Try all the numbers from 2 to 9.']],
            e: L`The numbers with exactly two divisors are the prime numbers. Less than $10$, they are $2$, $3$, $5$, and $7$: that makes $4$ inputs with the same output.` },
          { gen: 'fun.notation', horsPlan: true, aide: 'f(x) is a name for the output, like y. Look for the input that gives the same output with both rules.' },
          { id: 5, type: 'num', horsPlan: true, forme: 'libre', rep: '-4', aide: 'If the output is equal to the input, you can write the same letter for both.',
            q: L`A function has the rule $y = 3x + 8$. For which input is the output equal to the input?`,
            pieges: [[8, L`The input $8$ gives $3 \times 8 + 8 = 32$, not $8$.`], [4, L`Check the sign: $3 \times 4 + 8 = 20$, not $4$.`], [-2, L`You solved $3x + 8 = -x$. The output must be equal to $x$, not to its opposite.`], [2, L`Subtract $x$ from both sides instead of adding it.`]],
            e: L`Solve $3x + 8 = x$. Subtract $x$ and $8$ from both sides: $2x = -8$, so $x = -4$. Check: $3 \times (-4) + 8 = -4$. On a graph, this is where the line meets the line $y = x$.` }
        ]
      },
      {
        id: 'rate', titre: 'Rate of Change', niveau: 'Grade 8', glyphe: 'graphiques',
        lieux: {
          archipel: { nom: 'Spectacle Island', recit: 'At 157 feet, this is the highest point in the harbor. Much of the hill was built with soil dug up for Boston’s highway tunnels. How steep is the trail? That is a question about slope.' },
          galaxie: { nom: 'Gradia', planete: 'desert', recit: 'Gradia is covered with ramps. Its pilots measure every climb: so many units up for each unit forward.' }
        },
        items: [
          { gen: 'rate.points', poids: 2 }, { gen: 'rate.table' }, { gen: 'rate.graph' }, { gen: 'rate.compare', poids: 2 }, { gen: 'rate.linear' }, { gen: 'rate.next' },
          { id: 1, type: 'vf', q: L`In this table, $y$ is a linear function of $x$.${tabla([['$x$', 0, 1, 2, 3, 4], ['$y$', 0, 1, 4, 9, 16]])}`, rep: false, e: L`False: $x$ always increases by $1$, but $y$ increases by $1$, then $3$, then $5$, then $7$. The rate of change is not constant. This is the function $y = x^2$.` },
          { id: 2, q: L`The equation $y = 4x$ gives the perimeter $y$ of a square with side length $x$, and $y = x^2$ gives its area. Which statement is true?`, o: ['The perimeter is a linear function of the side length, but the area is not.', 'Both are linear functions of the side length.', 'The area is a linear function of the side length, but the perimeter is not.', 'Neither is a linear function of the side length.'],
            pieges: ['', L`Check the area with $x = 1$, $2$, and $3$: it goes from $1$ to $4$ to $9$. The increases are different.`, L`It is the other way around. Compute both for $x = 1$, $2$, and $3$.`, L`Each time the side length increases by $1$, the perimeter increases by exactly $4$.`],
            e: L`When the side length increases by $1$, the perimeter always increases by $4$: its graph is a line. The area increases by $3$ from $x = 1$ to $x = 2$, but by $5$ from $x = 2$ to $x = 3$: its graph is a curve.` },
          { id: 3, q: 'Two ferries travel at constant speeds. The graph shows the distance traveled by Ferry A. Ferry B travels 24 miles in 2 hours. Which ferry is faster?', fig: { nom: 'repere', x: { min: 0, max: 4, pas: .5, ecrit: 2, titre: 'Time (hours)' }, y: { min: 0, max: 32, pas: 4, ecrit: 2, titre: 'Distance (miles)' }, courbes: [{ p: [[0, 0], [3, 30]], droit: true, n: [[0, 0], [2, 20], [3, 30]] }] },
            o: [L`Ferry B: it travels at $12$ miles per hour, and Ferry A at $10$.`, L`Ferry A: it travels $30$ miles, and Ferry B only $24$.`, L`Ferry A: it travels for $3$ hours, and Ferry B for only $2$.`, 'They have the same speed: both graphs are straight lines.'],
            pieges: ['', L`The two distances do not take the same time. Find how far each ferry goes in $1$ hour.`, 'A longer trip is not a faster trip. Find how far each ferry goes in 1 hour.', 'A straight line means a constant speed, not the same speed.'],
            e: L`Compare the rates of change. The line of Ferry A passes through $(2, 20)$, so its speed is $20 \div 2 = 10$ miles per hour. Ferry B travels at $24 \div 2 = 12$ miles per hour.` },
          { id: 4, type: 'vf', q: L`The slope of the line $y = 5 - 2x$ is $5$.`, rep: false, e: L`False: the slope is the number that multiplies $x$, so it is $-2$. The number $5$ is the value of $y$ when $x = 0$. The order of the terms does not matter: $5 - 2x = -2x + 5$.` },
          { gen: 'rate.aligned', horsPlan: true, aide: 'The slope is the same between any two points of a line. Find it with the two points that you know completely.' },
          { id: 5, type: 'num', horsPlan: true, forme: 'libre', unite: 'mph', rep: '4', aide: 'The trail has no given length, so choose an easy one, such as 6 miles. How long does each part take?',
            q: 'Zoe hikes up a trail at 3 miles per hour and comes back down the same trail at 6 miles per hour, without a break. What is her average speed for the whole hike, in miles per hour?',
            pieges: [[4.5, L`This is the average of $3$ and $6$. But Zoe spends twice as much time going up as going down, so the slower speed counts more.`], [9, 'You added the two speeds.'], [3, 'That is the speed on the way up only.'], [2, L`With a trail of $6$ miles, the hike is $12$ miles long: count both ways.`]],
            e: L`Suppose the trail is $6$ miles long. Going up takes $6 \div 3 = 2$ hours, and going down takes $6 \div 6 = 1$ hour. The hike is $12$ miles in $3$ hours: $12 \div 3 = 4$ miles per hour. Any other length gives the same answer.` }
        ]
      },
      {
        id: 'models', titre: 'Linear Models', niveau: 'Grade 8', glyphe: 'equations',
        lieux: {
          archipel: { nom: 'Peddocks Island', recit: 'Four hills joined by narrow bars of sand and gravel, with campsites and yurts for the night. A fixed fee, a price per night: that is a linear model.' },
          galaxie: { nom: 'Lineara', planete: 'glace', recit: 'On Lineara, everything grows at a constant rate. Know where it starts and how fast it changes, and you can predict the rest.' }
        },
        items: [
          { gen: 'model.initial', poids: 2 }, { gen: 'model.total' }, { gen: 'model.solve' }, { gen: 'model.fee', poids: 2 }, { gen: 'model.expression', poids: 2 }, { gen: 'model.graph' },
          { id: 1, q: L`The equation $y = 14x + 25$ gives the cost $y$, in dollars, of renting a paddleboard for $x$ hours. What does the number $14$ mean?`, o: ['Each additional hour costs 14 dollars.', 'Renting the paddleboard costs 14 dollars, no matter how long.', 'The rental lasts 14 hours.', 'The first hour costs 14 dollars in total.'],
            pieges: ['', L`The amount that does not depend on the time is $25$ dollars.`, L`The number of hours is $x$. It can change.`, L`For one hour, the total is $14 \times 1 + 25 = 39$ dollars.`],
            e: L`The number that multiplies $x$ is the rate of change: when $x$ increases by $1$, the cost increases by $14$ dollars.` },
          { id: 2, q: L`The equation $y = 14x + 25$ gives the cost $y$, in dollars, of renting a paddleboard for $x$ hours. What does the number $25$ mean?`, o: ['It is a flat fee of 25 dollars, paid once.', 'Each hour costs 25 dollars.', 'The longest rental is 25 hours.', 'The cheapest rental for one hour costs 25 dollars.'],
            pieges: ['', L`The price of each hour is $14$ dollars, the number that multiplies $x$.`, 'The number 25 is part of the cost, in dollars. It is not a time.', L`For one hour, the total is $14 \times 1 + 25 = 39$ dollars.`],
            e: L`$25$ is the initial value: the value of $y$ when $x = 0$. This part of the cost does not depend on the number of hours.` },
          { id: 3, q: L`A candle is $10$ inches tall and burns down at $2$ inches per hour. Its height after $x$ hours is $y = 10 - 2x$. For $x = 7$, the equation gives $y = -4$. What does this tell you?`, o: ['The model works only until the candle has burned out, after 5 hours.', 'After 7 hours, the candle is 4 inches tall.', 'The equation is wrong from the beginning.', 'The candle starts growing again after 5 hours.'],
            pieges: ['', 'A height cannot be negative, and you cannot simply drop the sign. What happens after 5 hours?', L`Check it for $x = 1$: the height is $8$ inches, which is correct.`, L`For $x = 6$, the equation gives $-2$: the values keep decreasing.`],
            e: L`The height is $0$ when $10 - 2x = 0$, that is, after $5$ hours. After that, there is no candle left. A model is useful only for the inputs that make sense in the situation.` },
          { id: 4, type: 'vf', q: L`At a school fair, one ticket costs &#36;3 and there is no entrance fee. The cost is a linear function of the number of tickets, and its graph passes through the origin.`, rep: true, e: L`True: $x$ tickets cost $y = 3x$ dollars. The rate of change is $3$ and the initial value is $0$: with no ticket, you pay nothing.` },
          { gen: 'model.plans', horsPlan: true, aide: 'Write one expression for the cost at each studio. When are the two expressions equal?' },
          { id: 5, type: 'num', horsPlan: true, forme: 'libre', rep: '-40', aide: 'If both thermometers show the same number, you can write the same letter for both temperatures.',
            q: L`A temperature of $x$ degrees Celsius is equal to $y$ degrees Fahrenheit, with $y = 1.8x + 32$. At one temperature, both thermometers show the same number. What is this number?`,
            pieges: [[40, L`Check the sign: $1.8 \times 40 + 32 = 104$, not $40$.`], [32, L`$32$ degrees Fahrenheit is $0$ degrees Celsius: the two numbers are different.`], [0, L`$0$ degrees Celsius is $32$ degrees Fahrenheit: the two numbers are different.`], [-32, L`That is $0.8x$, not $x$ yet. Divide by $0.8$.`]],
            e: L`Solve $1.8x + 32 = x$. Subtract $x$ and $32$: $0.8x = -32$, so $x = -32 \div 0.8 = -40$. Check: $1.8 \times (-40) + 32 = -72 + 32 = -40$.` }
        ]
      },
      {
        id: 'stories', titre: 'Graph Stories', niveau: 'Grade 8', glyphe: 'graphiques',
        lieux: {
          archipel: { nom: 'Bumpkin Island', recit: 'At low tide, a sand spit appears between this island and Hull. In Boston, the water rises and falls by about nine and a half feet, twice a day. Learn to read the curve of the tide.' },
          galaxie: { nom: 'Chronica', planete: 'ocean', recit: 'The archives of Chronica contain no words, only graphs. Each curve tells what happened, if you know how to read it.' }
        },
        items: [
          { gen: 'story.which', poids: 3 }, { gen: 'story.speed' }, { gen: 'story.stop' }, { gen: 'story.tide', poids: 2 }, { gen: 'story.fastest' },
          { id: 1, type: 'vf', q: 'On a graph of distance from home over time, a horizontal segment means that the person is moving at a constant speed.', rep: false, e: 'False: on a horizontal segment, the distance from home does not change. In most stories, the person has stopped. Moving away at a constant speed gives a straight line that rises.' },
          { id: 2, q: 'The graph shows a ferry’s distance from Long Wharf. Which story matches the graph?', fig: { nom: 'repere', x: { min: 0, max: 60, pas: 10, ecrit: 1, titre: 'Time (minutes)' }, y: { min: 0, max: 8, pas: 1, ecrit: 2, titre: 'Distance (miles)' }, courbes: [{ p: [[0, 0], [20, 3], [30, 3], [60, 7]], droit: true }] },
            o: ['The ferry leaves the wharf, stops at an island, and then moves farther away.', 'The ferry leaves the wharf, stops at an island, and then comes back.', 'The ferry goes uphill, stays on flat water, and then goes uphill again.', 'The ferry comes back to the wharf, stops, and then leaves again.'],
            pieges: ['', 'If the ferry came back, its distance from the wharf would decrease and the graph would go down.', 'The graph is not a picture of the route. The vertical axis shows a distance, not a height.', L`At time $0$, the distance is $0$: the ferry starts at the wharf.`],
            e: L`The distance increases to $3$ miles, does not change for $10$ minutes, and then increases to $7$ miles.` },
          { id: 3, q: 'Water flows out of a tank. The graph of the amount of water falls quickly at first, and then more and more slowly. Which statement is true?', o: ['The function is decreasing and nonlinear.', 'The function is decreasing and linear.', 'The function is increasing and nonlinear.', 'The function is increasing and linear.'],
            pieges: ['', 'A linear function has a constant rate of change. Here, the water flows out more and more slowly.', 'The amount of water gets smaller, so the function decreases.', 'The amount of water gets smaller, and not at a constant rate.'],
            e: 'The amount of water goes down: the function is decreasing. The rate of change is not constant: the graph is a curve, so the function is nonlinear.' },
          { id: 4, type: 'vf', q: 'If the graph of a runner’s speed goes down, then the runner is going back to the start.', rep: false, e: 'False: the vertical axis shows speed. When this graph goes down, the runner is slowing down but may still be moving forward. Always read the names of the axes first.' },
          { gen: 'story.average', horsPlan: true, aide: 'Average speed is the total distance divided by the total time. How far does the boat travel in all?' },
          { id: 5, type: 'num', horsPlan: true, forme: 'libre', unite: 'feet', rep: '4.5', aide: 'Add the fractions for the first three hours. What part of the total rise is that?',
            q: L`Sailors use the “rule of twelfths”: during the six hours after low tide, the water rises by $\dfrac{1}{12}$, $\dfrac{2}{12}$, $\dfrac{3}{12}$, $\dfrac{3}{12}$, $\dfrac{2}{12}$, and $\dfrac{1}{12}$ of the total rise, hour after hour. The total rise is $9$ feet. By how many feet does the water rise during the third and fourth hours together?`,
            pieges: [[3, 'That is the rise if the water went up at a constant rate, 1.5 feet per hour. The water rises fastest in the middle.'], [2.25, L`That is the rise during one of these two hours: $\dfrac{3}{12} \times 9$.`], [6, L`That is the number of twelfths. Now find $\dfrac{6}{12}$ of $9$ feet.`], [9, 'That is the total rise, for all six hours.']],
            e: L`During these two hours, the water rises by $\dfrac{3}{12} + \dfrac{3}{12} = \dfrac{6}{12}$ of the total, which is one half: $9 \div 2 = 4.5$ feet. Half of the rise takes only two hours out of six, so the graph is steepest in the middle.` }
        ]
      }
    ]
  },
  {
    id: 'geometry', titre: 'Geometry', glyphe: 'geometrie', relique: 'the Brass Sextant',
    lieux: {
      archipel: { nom: 'Martha’s Vineyard', de: 'of Martha’s Vineyard', recit: 'Transformations, angles, similar figures, the Pythagorean theorem, and volume: about 30% of the Grade 8 test.' },
      galaxie: { nom: 'Geometra System', de: 'of the Geometra System', recit: 'Transformations, angles, similar figures, the Pythagorean theorem, and volume: about 30% of the Grade 8 test.' }
    },
    defi: { archipel: { nom: 'Gay Head Light', recit: '' }, galaxie: { nom: 'Geometra Station', recit: '' } },
    etapes: []
  },
  {
    id: 'statistics', titre: 'Statistics and Probability', glyphe: 'statistiques', relique: 'the Silver Logbook',
    lieux: {
      archipel: { nom: 'Plum Island', de: 'of Plum Island', recit: 'Scatter plots, lines of fit, and two-way tables: about 10% of the Grade 8 test.' },
      galaxie: { nom: 'Data Belt', de: 'of the Data Belt', recit: 'Scatter plots, lines of fit, and two-way tables: about 10% of the Grade 8 test.' }
    },
    defi: { archipel: { nom: 'Plum Island Light', recit: '' }, galaxie: { nom: 'Data Station', recit: '' } },
    etapes: []
  }
];
const OUVERTURE = { numbers: false, functions: true, geometry: false, statistics: false };
