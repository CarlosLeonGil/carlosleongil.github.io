/* =====================================================================
   LA ROUTE DU BREVET · mondes, étapes, banque de questions fixes
   ---------------------------------------------------------------------
   Chaque étape mélange des générateurs ({ gen: 'frac.somme', poids: 2 })
   et des questions fixes. Une partie tire 5 questions dans cette liste.

   AJOUTER UNE QUESTION FIXE (LaTeX entre $…$, écrit avec L`…`) :
     QCM (par défaut) : { q, o: [bonne, fausse, fausse, fausse], e }
                        la PREMIÈRE proposition est la bonne
                        (l'ordre est mélangé à l'affichage)
     Vrai / faux      : { type: 'vf', q, rep: true | false, e }
     Nombre à saisir  : { type: 'num', q, rep: '3/4', forme, e, unite }
                        forme : 'libre', 'entier', 'decimal', 'irreductible'
     Expression en x  : { type: 'expr', q, rep: 'x^2-9', forme, e }
                        forme : 'libre', 'reduite', 'factorisee'
     horsPlan: true (facultatif) : question « Pour aller plus loin », jamais
                        dans un brevet blanc ni dans l'épreuve finale ; une par
                        partie, à la fin, sans compter dans le score
     fig (facultatif) : 'hauteur', 'mediane', 'mediatrice', 'bissectrice',
                        'thales', 'thales-np', 'papillon', ou une figure
                        décrite par ses données, { nom, … } : 'repere',
                        'script', 'vignettes', 'barres' (format dans m1-base.js)
     pieges : ce que révèle chaque mauvaise réponse ; affiché à l'élève.
                        QCM (obligatoire) : ['', texte 2, texte 3, texte 4]
                        Nombre (facultatif) : [[valeur fausse, texte], …]
     trier: true (facultatif, QCM) : propositions dans l'ordre alphabétique

   Une étape « bientot: true » apparaît sur la carte sans être jouable.
   Ouvrir un monde plus tard : OUVERTURE (en bas du fichier).

   LIENS DIRECTS (à placer sur une page de cours) :
     /fr/jeux/route-du-brevet/?etape=thales        ouvre une étape (id ci-dessous)
     /fr/jeux/route-du-brevet/?monde=geometrie     ouvre un monde
     /fr/jeux/route-du-brevet/?vue=journal         ouvre le journal de bord
     /fr/jeux/route-du-brevet/?univers=galaxie     choisit l'univers
     /fr/jeux/route-du-brevet/?chrono=1            active le mode chrono
   ===================================================================== */

const MONDES = [
  /* ================================================================== */
  {
    id: 'nombres', titre: 'Nombres et calculs', glyphe: 'nombres', relique: "l'Abaque d'or",
    lieux: {
      archipel: { nom: 'Archipel des Nombres', de: "de l'Archipel des Nombres", recit: "Quatre îles où l'on compte, partage et décompose. Le phare au bout de l'archipel garde l'Abaque d'or." },
      galaxie: { nom: 'Système Arithmos', de: 'du Système Arithmos', recit: "Quatre planètes où chaque nombre a son signe, ses parts et ses facteurs. La station du système garde l'Abaque d'or." }
    },
    defi: {
      archipel: { nom: 'Le Phare des Nombres', recit: "Le gardien du phare mélange les énigmes des quatre îles. Réussis son défi pour emporter l'Abaque d'or." },
      galaxie: { nom: 'Station Arithmos', recit: "Le verrou de la station combine les codes des quatre planètes. Force-le pour récupérer l'Abaque d'or." }
    },
    etapes: [
      {
        id: 'relatifs', titre: 'Relatifs et priorités', niveau: '4e', glyphe: 'relatifs',
        lieux: {
          archipel: { nom: 'Île des Signes', recit: "Sur cette île, chaque sentier porte un signe, plus ou moins. Le gardien vérifie que tu sais compter dans les deux sens, et dans le bon ordre." },
          galaxie: { nom: 'Polarité', planete: 'glace', recit: "Les deux pôles de Polarité attirent ou repoussent : chaque nombre a son signe, chaque calcul ses priorités." }
        },
        items: [
          { gen: 'rel.somme' }, { gen: 'rel.produit' }, { gen: 'rel.priorites', poids: 2 }, { gen: 'rel.ordre' }, { gen: 'nom.droite' },
          { type: 'vf', q: L`Quel que soit le nombre $a$, le nombre $-a$ est négatif.`, rep: false, e: L`Faux : $-a$ est l'opposé de $a$. Pour $a = -3$, on a $-a = 3$, qui est positif.` },
          { type: 'vf', q: 'La somme de deux nombres négatifs est toujours négative.', rep: true, e: L`Vrai : par exemple $-3 + (-5) = -8$. On ajoute les distances à zéro et on garde le signe $-$.` },
          { type: 'vf', q: 'Le produit de cinq nombres négatifs est positif.', rep: false, e: L`Faux : un nombre impair de facteurs négatifs donne un produit négatif. Par exemple $(-1)^5 = -1$.` },
          { type: 'vf', q: L`$-(-7) = -7$`, rep: false, e: L`Faux : l'opposé de $-7$ est $7$, donc $-(-7) = 7$.` }
        ]
      },
      {
        id: 'fractions', titre: 'Fractions', niveau: '4e et 3e', glyphe: 'fractions',
        lieux: {
          archipel: { nom: 'Île des Partages', recit: "Ici, on partage tout : le pain, la terre, le trésor. Encore faut-il savoir additionner des parts qui n'ont pas la même taille." },
          galaxie: { nom: 'Fractalis', planete: 'desert', recit: "Fractalis est découpée en zones de tailles inégales. Pour y circuler, il faut manier les fractions sans hésiter." }
        },
        items: [
          { gen: 'frac.somme', poids: 2 }, { gen: 'frac.produit' }, { gen: 'frac.quotient' }, { gen: 'frac.simplifier' },
          { gen: 'frac.quantite' }, { gen: 'frac.priorite' }, { gen: 'frac.decimale' }, { gen: 'frac.ordre' }, { gen: 'frac.ecritures' },
          { type: 'vf', q: L`Il n'existe aucun nombre entre $0{,}3$ et $0{,}4$.`, rep: false, e: L`Faux : il y en a une infinité, par exemple $0{,}35$ ou $\dfrac{1}{3}$.` },
          { type: 'vf', q: L`$\dfrac{2}{3} + \dfrac{1}{4} = \dfrac{3}{7}$`, rep: false, e: L`Faux : on n'additionne ni les numérateurs ni les dénominateurs. $\dfrac{2}{3} + \dfrac{1}{4} = \dfrac{8}{12} + \dfrac{3}{12} = \dfrac{11}{12}$.` },
          { q: L`Quelle fraction est égale à $0{,}75$ ?`, o: [L`$\dfrac{3}{4}$`, L`$\dfrac{7}{5}$`, L`$\dfrac{75}{10}$`, L`$\dfrac{3}{5}$`], pieges: ['', L`$\dfrac{7}{5}$ est plus grand que $1$, car $7 > 5$. Les chiffres après la virgule ne donnent pas le numérateur et le dénominateur.`, L`$\dfrac{75}{10}$ vaut $7{,}5$. Deux chiffres après la virgule indiquent des centièmes, pas des dixièmes.`, L`$\dfrac{3}{5} = \dfrac{6}{10} = 0{,}6$. Trois quarts, c'est la moitié de la moitié, prise trois fois.`], e: L`$0{,}75 = \dfrac{75}{100} = \dfrac{3}{4}$ (on divise par 25). Attention, $\dfrac{75}{10} = 7{,}5$.` }
        ]
      },
      {
        id: 'puissances', titre: 'Puissances', niveau: '4e et 3e', glyphe: 'puissances',
        lieux: {
          archipel: { nom: "Île de l'Échiquier", recit: L`Un inventeur demanda un jour à son roi un grain de riz sur la première case d'un échiquier, deux sur la deuxième, quatre sur la troisième… Le roi accepta en riant, avant de comprendre ce que vaut $2^{63}$.` },
          galaxie: { nom: 'Dekaton', planete: 'geante', recit: "Sur Dekaton, tout se compte en puissances de dix, des atomes jusqu'aux galaxies. Ses portes ne cèdent qu'à qui manie les exposants sans trembler." }
        },
        items: [{ gen: 'pui.dix', poids: 2 }, { gen: 'pui.sci', poids: 2 }, { gen: 'pui.sci.produit' }, { gen: 'pui.valeur', poids: 2 },
          { q: L`Combien vaut $2^5$ ?`,
                  o: [L`$32$`, L`$10$`, L`$25$`, L`$7$`],
                  pieges: ['', L`C'est $2 \times 5$. L'exposant compte les facteurs, il ne multiplie pas.`, L`C'est $5^2$. La base et l'exposant ont été échangés.`, L`C'est $2 + 5$. L'exposant indique combien de fois $2$ est utilisé comme facteur.`], 
                  e: L`$2^5 = 2 \times 2 \times 2 \times 2 \times 2 = 32$. L'exposant compte les facteurs : ce n'est pas $2 \times 5$.` },
                { q: L`Combien vaut $(-3)^2$ ?`,
                  o: [L`$9$`, L`$-9$`, L`$-6$`, L`$6$`],
                  pieges: ['', L`C'est la valeur de $-3^2$, sans parenthèses. Ici, le signe est aussi élevé au carré.`, L`C'est $-3 \times 2$. Un carré, c'est un nombre multiplié par lui-même.`, L`C'est $3 \times 2$. Un carré, c'est un nombre multiplié par lui-même.`], 
                  e: L`$(-3)^2 = (-3) \times (-3) = 9$ : le produit de deux nombres négatifs est positif. À ne pas confondre avec $-3^2$, où seul 3 est élevé au carré.` },
                { q: L`Combien vaut $-3^2$ ?`,
                  o: [L`$-9$`, L`$9$`, L`$-6$`, L`$6$`],
                  pieges: ['', L`C'est la valeur de $(-3)^2$. Sans parenthèses, le signe moins n'est pas élevé au carré.`, L`C'est $-3 \times 2$. Un carré, c'est un nombre multiplié par lui-même.`, L`C'est $3 \times 2$. Un carré, c'est un nombre multiplié par lui-même, et il reste le signe moins.`], 
                  e: L`Sans parenthèses, l'exposant ne porte que sur 3 : $-3^2 = -(3 \times 3) = -9$. Avec des parenthèses, $(-3)^2 = 9$.` },
                { q: L`Lequel de ces nombres est négatif ?`,
                  o: [L`$(-2)^3$`, L`$(-2)^4$`, L`$(-2)^2$`, L`$2^{-3}$`],
                  pieges: ['', L`Il y a quatre facteurs négatifs, un nombre pair : le produit est positif.`, L`Il y a deux facteurs négatifs, un nombre pair : le produit est positif.`, L`L'exposant est négatif, mais le nombre est positif : $2^{-3}$ est l'inverse de $2^3$.`], 
                  e: L`$(-2)^3 = (-2) \times (-2) \times (-2) = -8$ : un nombre impair de facteurs négatifs donne un produit négatif. $(-2)^4 = 16$ et $(-2)^2 = 4$ sont positifs, et $2^{-3} = \dfrac{1}{8}$ aussi : un exposant négatif ne rend pas le nombre négatif.` },
                { q: L`Combien vaut $10^{-3}$ ?`,
                  o: [L`$0{,}001$`, L`$-1\,000$`, L`$-0{,}001$`, L`$0{,}000\,1$`],
                  pieges: ['', L`C'est l'opposé de $10^3$. Un exposant négatif donne l'inverse, pas l'opposé.`, L`La distance à zéro est juste, mais l'inverse d'un nombre positif est positif.`, L`C'est $10^{-4}$. Pour $10^{-3}$, le chiffre 1 est au troisième rang après la virgule.`], 
                  e: L`$10^{-3} = \dfrac{1}{10^3} = \dfrac{1}{1\,000} = 0{,}001$. Un exposant négatif signifie « inverse », pas « négatif ».` },
                { q: L`Combien vaut $10^5 \times 10^{-2}$ ?`,
                  o: [L`$10^{3}$`, L`$10^{7}$`, L`$10^{-10}$`, L`$100^{3}$`],
                  pieges: ['', L`Le signe de l'exposant $-2$ a été oublié : $5 + (-2)$ ne vaut pas $7$.`, L`Les exposants ont été multipliés. Pour un produit de puissances de 10, on les additionne.`, L`L'exposant est juste, mais les bases ne se multiplient pas : tous les facteurs restent des 10.`], 
                  e: L`On additionne les exposants : $10^5 \times 10^{-2} = 10^{5 + (-2)} = 10^3$. Vérification : $100\,000 \times 0{,}01 = 1\,000$.` },
                { q: L`Combien vaut $\dfrac{10^7}{10^3}$ ?`,
                  o: [L`$10^{4}$`, L`$10^{10}$`, L`$10^{21}$`, L`$1^{4}$`],
                  pieges: ['', L`Les exposants ont été additionnés : cela convient à un produit, pas à un quotient.`, L`Les exposants ont été multipliés. Pour un quotient, on les soustrait.`, L`L'exposant est juste, mais les bases ne se simplifient pas entre elles : il reste quatre facteurs 10.`], 
                  e: L`Trois des sept facteurs 10 du numérateur se simplifient avec ceux du dénominateur : il en reste $7 - 3 = 4$, d'où $10^4$.` },
                { q: L`Pour tout nombre $a$, le produit $a^3 \times a^4$ est égal à :`,
                  o: [L`$a^{7}$`, L`$a^{12}$`, L`$2a^{7}$`, L`$2a^{12}$`],
                  pieges: ['', L`Les exposants ont été multipliés. C'est la règle de $\left(a^3\right)^4$, pas celle d'un produit.`, L`L'exposant est juste, mais il n'y a pas de facteur $2$ : on multiplie les deux puissances, on ne les ajoute pas.`, L`Les exposants s'additionnent, et il n'y a pas de facteur $2$ : on multiplie les deux puissances, on ne les ajoute pas.`], 
                  e: L`$a^3 \times a^4 = (a \times a \times a) \times (a \times a \times a \times a)$ : cela fait 7 facteurs $a$, donc $a^7$. On additionne les exposants, on ne les multiplie pas.` },
                { q: L`Combien vaut $\left(10^2\right)^3$ ?`,
                  o: [L`$10^{6}$`, L`$10^{5}$`, L`$10^{8}$`, L`$10^{9}$`],
                  pieges: ['', L`Les exposants ont été additionnés. C'est la règle de $10^2 \times 10^3$.`, L`C'est $2^3 = 8$ qui a servi d'exposant. Ici, $10^2$ est répété trois fois comme facteur.`, L`C'est $3^2 = 9$ qui a servi d'exposant. Ici, $10^2$ est répété trois fois comme facteur.`], 
                  e: L`$\left(10^2\right)^3 = 10^2 \times 10^2 \times 10^2 = 10^{2+2+2} = 10^6$ : cette fois, on multiplie les exposants.` },
                { q: L`L'écriture scientifique de $45\,000$ est :`,
                  o: [L`$4{,}5 \times 10^{4}$`, L`$45 \times 10^{3}$`, L`$4{,}5 \times 10^{3}$`, L`$0{,}45 \times 10^{5}$`],
                  pieges: ['', L`Cette écriture vaut bien $45\,000$, mais $45$ n'est pas compris entre 1 et 10.`, L`Ce nombre vaut $4\,500$. Compte les rangs dont la virgule se déplace, pas les zéros.`, L`Cette écriture vaut bien $45\,000$, mais $0{,}45$ est plus petit que 1.`], 
                  e: L`Une écriture scientifique a la forme $a \times 10^n$ avec $1 \leqslant a < 10$. Ici, $45\,000 = 4{,}5 \times 10\,000 = 4{,}5 \times 10^4$. Attention : $45 \times 10^3$ et $0{,}45 \times 10^5$ valent bien $45\,000$, mais ce ne sont pas des écritures scientifiques.` },
                { q: L`L'écriture scientifique de $0{,}003\,2$ est :`,
                  o: [L`$3{,}2 \times 10^{-3}$`, L`$3{,}2 \times 10^{3}$`, L`$32 \times 10^{-4}$`, L`$3{,}2 \times 10^{-2}$`],
                  pieges: ['', L`Ce nombre vaut $3\,200$. Pour un nombre plus petit que 1, l'exposant est négatif.`, L`Cette écriture vaut bien $0{,}003\,2$, mais $32$ n'est pas compris entre 1 et 10.`, L`Ce nombre vaut $0{,}032$. Il y a deux zéros après la virgule, mais elle se déplace de trois rangs.`], 
                  e: L`Pour passer de $0{,}003\,2$ à $3{,}2$, on multiplie par $1\,000$ ; on compense en multipliant par $10^{-3}$. Ainsi $0{,}003\,2 = 3{,}2 \times 10^{-3}$.` },
                { q: L`Combien vaut $7^0$ ?`,
                  o: [L`$1$`, L`$0$`, L`$7$`, L`On ne peut pas le calculer`],
                  pieges: ['', L`C'est $7 \times 0$. L'exposant ne multiplie pas : il compte des facteurs.`, L`C'est $7^1$. En passant de $7^1$ à $7^0$, on divise encore une fois par 7.`, L`On peut lui donner une valeur : $7^2 = 49$, $7^1 = 7$, et l'on divise par 7 à chaque étape.`], 
                  e: L`Par convention, $a^0 = 1$ pour tout $a \neq 0$. C'est la seule valeur compatible avec les règles : $\dfrac{7^3}{7^3} = 7^{3-3} = 7^0$, et ce quotient vaut évidemment 1.` },
                { q: L`On pose 1 grain de riz sur la 1re case d'un échiquier, 2 sur la 2e, 4 sur la 3e, et l'on double à chaque case. Combien de grains sur la 10e case ?`,
                  o: [L`$2^9 = 512$`, L`$2^{10} = 1\,024$`, L`$2 \times 10 = 20$`, L`$10^2 = 100$`],
                  pieges: ['', L`C'est le nombre de grains de la 11e case : la première case porte 1 grain, donc on ne double que 9 fois.`, L`On ajouterait 2 grains à chaque case. Ici, on double : on multiplie par 2.`, L`La base et l'exposant sont échangés : on multiplie par 2 à chaque case, pas par 10.`], 
                  e: L`Sur la case 1, il y a $2^0$ grain ; sur la case 2, $2^1$ ; sur la case 3, $2^2$… et sur la case $n$, $2^{n-1}$. Sur la 10e case : $2^9 = 512$. Sur la 64e : $2^{63}$, soit environ $9{,}2 \times 10^{18}$ grains !` }
        ]
      },
      {
        id: 'arithmetique', titre: 'Racines et arithmétique', niveau: '3e', glyphe: 'racines',
        lieux: {
          archipel: { nom: 'Île des Premiers', recit: "Les bâtisseurs de cette île n'utilisent que des briques indivisibles : les nombres premiers. Et sous chaque carré dort une racine." },
          galaxie: { nom: 'Primus', planete: 'anneaux', recit: "Sur Primus, chaque nombre se décompose en briques premières, et chaque carré cache sa racine." }
        },
        items: [
          { gen: 'rac.carre', poids: 2 }, { gen: 'rac.encadrer' }, { gen: 'rac.identite' }, { gen: 'ari.premier' }, { gen: 'ari.decomp', poids: 2 }, { gen: 'ari.divisible' }, { gen: 'ari.diviseurs' },
          { type: 'vf', q: 'Un nombre entier divisible par 2 et par 4 est toujours divisible par 8.', rep: false, e: 'Faux : 12 est divisible par 2 et par 4, mais pas par 8. Un seul contre-exemple suffit.' },
          { type: 'vf', q: '1 est un nombre premier.', rep: false, e: "Faux : un nombre premier a exactement deux diviseurs, 1 et lui-même. Or 1 n'en a qu'un." },
          { type: 'vf', q: 'La somme de deux nombres impairs est toujours paire.', rep: true, e: L`Vrai : $(2a + 1) + (2b + 1) = 2(a + b + 1)$, qui est un multiple de 2.` },
          { type: 'vf', q: L`$\sqrt{9 + 16} = \sqrt{9} + \sqrt{16}$`, rep: false, e: L`Faux : $\sqrt{9 + 16} = \sqrt{25} = 5$, alors que $\sqrt{9} + \sqrt{16} = 3 + 4 = 7$.` }
        ]
      }
    ]
  },

  /* ================================================================== */
  {
    id: 'litteral', titre: 'Calcul littéral et équations', glyphe: 'litteral', relique: "la Clé de l'Inconnue",
    lieux: {
      archipel: { nom: "Îles de l'Inconnue", de: "des Îles de l'Inconnue", recit: "Sur ces îles, une lettre remplace un nombre que personne ne connaît encore. La forteresse garde la Clé de l'Inconnue." },
      galaxie: { nom: 'Nébuleuse X', de: 'de la Nébuleuse X', recit: "Dans la nébuleuse X, chaque porte est une équation. La station centrale garde la Clé de l'Inconnue." }
    },
    defi: {
      archipel: { nom: "La Forteresse de l'Inconnue", recit: "Développer, factoriser, résoudre : la forteresse exige tout à la fois. La Clé de l'Inconnue est au sommet." },
      galaxie: { nom: 'Station X', recit: "Le dernier sas de la nébuleuse mélange expressions et équations. Derrière : la Clé de l'Inconnue." }
    },
    etapes: [
      {
        id: 'expressions', titre: 'Expressions et équations', niveau: '4e et 3e', glyphe: 'equations',
        lieux: {
          archipel: { nom: "Île de l'Inconnue", recit: L`Ici, on cherche toujours la même chose : ce que vaut $x$. Le gardien adore les parenthèses, et plus encore les pièges qu'elles cachent.` },
          galaxie: { nom: 'Xénon', planete: 'glace', recit: L`Sur Xénon, chaque porte est une équation. Trouve $x$, et elle s'ouvre.` }
        },
        items: [
          { gen: 'lit.reduire' }, { gen: 'lit.developper' }, { gen: 'lit.double' }, { gen: 'lit.identite' }, { gen: 'lit.factoriser' },
          { gen: 'lit.valeur' }, { gen: 'eq.lineaire', poids: 2 }, { gen: 'eq.produit' }, { gen: 'eq.probleme' }, { gen: 'lit.traduire' },
          { type: 'vf', q: L`L'équation $x^2 = 49$ a pour seule solution $7$.`, rep: false, e: L`Faux : $(-7)^2 = 49$ aussi. Cette équation a deux solutions, $7$ et $-7$.` },
          { type: 'vf', q: L`Pour tout nombre $x$, $(x + 3)^2 = x^2 + 9$.`, rep: false, e: L`Faux : $(x + 3)^2 = x^2 + 6x + 9$. Contre-exemple : pour $x = 1$, $(1 + 3)^2 = 16$ mais $1^2 + 9 = 10$.` },
          { type: 'vf', q: L`$2x \times 3x = 6x$`, rep: false, e: L`Faux : $2x \times 3x = 2 \times 3 \times x \times x = 6x^2$.` }
        ]
      },
      {
        id: 'programmes', titre: 'Programmes de calcul', niveau: '4e et 3e', glyphe: 'programmes',
        lieux: {
          archipel: { nom: 'Île des Recettes', recit: "Les cuisiniers de l'île suivent des recettes de nombres : choisis un nombre, multiplie, ajoute… Et si tu écrivais la recette avec une lettre ?" },
          galaxie: { nom: 'Algora', planete: 'anneaux', recit: "Les robots d'Algora exécutent des programmes de calcul. Prévois leur résultat, puis écris leur formule." }
        },
        items: [{ gen: 'pc.valeur', poids: 2 }, { gen: 'pc.expression', poids: 2 }, { gen: 'lit.valeur' }]
      },
      {
        id: 'scratch', titre: 'Algorithmique et Scratch', niveau: '3e', glyphe: 'scratch',
        lieux: {
          archipel: { nom: 'Île du Code', recit: "Ici, les automates obéissent au doigt et à l'œil : ils font ce qui est écrit, dans l'ordre, et rien d'autre. Pour prévoir où ils iront, mets-toi à leur place, bloc après bloc." },
          galaxie: { nom: 'Codex', planete: 'desert', recit: "Les sondes de Codex exécutent les scripts au pied de la lettre : ni initiative, ni oubli. Avant chaque lancement, prévois ce qu'elles vont tracer, calculer ou dire." }
        },
        items: [
          { gen: 'scr.polygone', poids: 3 }, { gen: 'scr.figure', poids: 3 }, { gen: 'scr.deplacement', poids: 2 }, { gen: 'scr.affectation', poids: 2 }, { gen: 'scr.boucle', poids: 2 }, { gen: 'scr.jusqua', poids: 2 },
          { gen: 'scr.si', poids: 2 }, { gen: 'scr.calcul', poids: 3 }, { gen: 'scr.hasard' }, { gen: 'scr.motif', poids: 2 },
          { gen: 'scr.compteur', horsPlan: true }, { gen: 'scr.echange', horsPlan: true },
          { type: 'vf', q: "Les instructions « mettre score à 5 » et « ajouter 5 à score » ont toujours le même effet.", rep: false, e: L`Faux : « mettre » efface l'ancienne valeur, « ajouter » s'en sert. Si « score » vaut $10$, la première donne $5$ et la seconde $15$.` },
          { type: 'vf', q: 'Ce script trace un triangle équilatéral.', fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', 3, [['avancer', 50], ['droite', 60]]]] }, rep: false, e: L`Faux : $60$° est bien l'angle entre deux côtés du triangle, mais le lutin doit tourner de $180 - 60 = 120$ degrés après chaque côté. On le vérifie avec le tour complet : $3 \times 120 = 360$.` },
          { type: 'vf', q: 'À la fin de ce script, le lutin a retrouvé sa position et sa direction de départ.', fig: { nom: 'script', s: [['drapeau'], ['repeter', 4, [['avancer', 50], ['droite', 90]]]] }, rep: true, e: L`Vrai : il a fait le tour d'un carré et tourné de $4 \times 90 = 360$ degrés. C'est ce qui permet de répéter ce motif pour tracer une rosace.` },
          { type: 'vf', q: "Quand la condition d'un bloc « si… alors » est fausse, le script s'arrête.", rep: false, e: "Faux : seules les instructions placées dans le bloc sont sautées. Le script continue avec l'instruction qui suit le bloc." },
          { type: 'vf', q: 'Deux scripts commencent par « quand le drapeau vert est cliqué ». Un clic sur le drapeau les lance tous les deux en même temps.', rep: true, e: "Vrai : chaque script attend le même évènement. C'est ainsi que plusieurs lutins agissent en même temps." },
          { type: 'vf', q: 'Ce script simule 100 lancers de pile ou face. À la fin, le lutin dit forcément 50.', fig: { nom: 'script', s: [['drapeau'], ['mettre', 'pile', 0], ['repeter', 100, [['mettre', 'tirage', ['alea', 1, 2]], ['si', ['=', 'tirage', 1], [['ajouter', 'pile', 1]]]]], ['dire', 'pile']] }, rep: false, e: L`Faux : à chaque lancer, la probabilité d'obtenir « pile » est $\dfrac{1}{2}$, mais le nombre de « pile » varie d'une simulation à l'autre. Il est souvent proche de $50$, rarement égal à $50$.` },
          { q: "Emma voulait tracer un triangle équilatéral. Quelle correction suffit ?", fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', 3, [['avancer', 50], ['droite', 60]]]] },
            o: ['Remplacer 60 par 120', 'Remplacer 3 par 6', 'Remplacer 60 par 180', 'Remplacer 50 par 60'],
            pieges: ['', "Avec 6 passages, le lutin ferme la figure, mais il trace un hexagone régulier.", L`Avec $180$°, le lutin fait demi-tour après chaque côté : il va et vient sur le même segment.`, "La longueur des côtés change, pas les angles : la figure reste ouverte."],
            e: L`Pour trois côtés, le lutin doit tourner trois fois du même angle et faire un tour complet : $360 \div 3 = 120$ degrés à chaque fois.` },
          { q: "Dans la boucle de ce script, on échange les deux instructions. Qu'obtient-on ?", fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', 4, [['avancer', 50], ['droite', 90]]]] },
            o: ['Un carré de même côté, tracé à un autre endroit', 'Exactement le même carré, au même endroit', 'Une ligne ouverte', 'Rien : le lutin tourne sur place'],
            pieges: ['', "Le lutin tourne avant de tracer son premier côté : il ne part plus dans la même direction.", L`Les quatre côtés et les quatre virages de $90$° sont toujours là : la figure se ferme.`, 'Le lutin avance encore à chaque passage, juste après avoir tourné.'],
            e: L`Le lutin trace toujours quatre côtés de $50$ pas en tournant de $90$° entre deux côtés : c'est un carré. Mais comme il tourne d'abord, le carré est placé autrement.` },
          { q: "Un jeu ajoute 1 à « score » à chaque bonne réponse. À la deuxième partie, le score ne repart pas de zéro. Quelle instruction faut-il placer au début du script ?",
            o: ['mettre score à 0', 'ajouter 0 à score', 'dire 0', 'mettre score à 1'],
            pieges: ['', "Ajouter 0 ne change rien : l'ancien score est conservé.", "Le lutin afficherait 0, mais la variable garderait son ancienne valeur.", "Le joueur commencerait la partie avec un point d'avance."],
            e: "Une variable garde sa valeur d'une partie à l'autre. Il faut donc lui donner sa valeur de départ au début du script : c'est l'initialisation." },
          { q: "Un script demande un âge, en nombre entier d'années. Quelle condition est vraie pour toutes les personnes de 18 ans ou plus, et seulement pour elles ?",
            o: [L`réponse $> 17$`, L`réponse $> 18$`, L`réponse $= 18$`, L`réponse $< 18$`],
            pieges: ['', L`Pour une personne de 18 ans, « $18 > 18$ » est faux : elle serait oubliée.`, 'Cette condition est vraie à 18 ans, mais fausse à 19 ans, 20 ans, etc.', 'Cette condition est vraie pour les moins de 18 ans.'],
            e: L`Scratch n'a pas de bloc « supérieur ou égal ». Pour un nombre entier, être au moins égal à $18$ revient à être strictement plus grand que $17$.` },
          { q: "Où que soit le lutin, quelle instruction le fait toujours monter de 10 pas ?",
            o: ['ajouter 10 à y', 'ajouter 10 à x', 'mettre y à 10', L`ajouter $-10$ à y`],
            pieges: ['', L`$x$ est l'abscisse : le lutin se déplacerait vers la droite.`, L`« Mettre » place le lutin à la hauteur $10$. S'il était plus haut, il descendrait.`, L`Ajouter un nombre négatif à $y$ fait descendre le lutin.`],
            e: L`L'ordonnée $y$ indique la hauteur. L'augmenter de $10$ fait monter le lutin de $10$ pas, quelle que soit sa position.` },
          { q: "On veut lancer un dé jusqu'à obtenir un 6. On ne sait pas à l'avance combien de lancers il faudra. Quel bloc convient ?",
            o: ["répéter jusqu'à ce que…", 'répéter 6 fois', 'si… alors…', 'attendre 6 secondes'],
            pieges: ['', "Ce bloc fait toujours 6 lancers, même si le 6 sort au premier. Et le 6 peut ne pas sortir en 6 lancers.", "Un bloc « si » teste la condition une seule fois : il ne recommence pas.", "Attendre ne lance pas le dé."],
            e: "Le nombre de passages dépend du hasard. La boucle « répéter jusqu'à ce que » recommence tant que la condition est fausse, puis s'arrête dès qu'elle est vraie." }
        ]
      }
    ]
  },

  /* ================================================================== */
  {
    id: 'proportions', titre: 'Proportionnalité et fonctions', glyphe: 'proportions', relique: "la Balance d'Archimède",
    lieux: {
      archipel: { nom: 'Mer des Proportions', de: 'de la Mer des Proportions', recit: "Une mer de marchands et de machines : on y achète, on y solde, on y transforme les nombres. La tour garde la Balance d'Archimède." },
      galaxie: { nom: 'Amas Fonctio', de: "de l'Amas Fonctio", recit: "Commerce interstellaire et générateurs de fonctions : l'amas tourne autour d'une station qui garde la Balance d'Archimède." }
    },
    defi: {
      archipel: { nom: 'La Tour des Balances', recit: "Pourcentages, vitesses, images et antécédents : la tour vérifie que tu sais tout peser." },
      galaxie: { nom: 'Station Fonctio', recit: "Le système de la station calcule en proportions et en fonctions. Ses codes mélangent les deux." }
    },
    etapes: [
      {
        id: 'pourcentages', titre: 'Proportionnalité et pourcentages', niveau: '4e et 3e', glyphe: 'pourcentages',
        lieux: {
          archipel: { nom: 'Île du Marché', recit: "Au grand marché de l'île, les prix montent, baissent et se partagent. Gare aux marchands qui comptent mal leurs pourcentages." },
          galaxie: { nom: 'Mercatora', planete: 'desert', recit: "Mercatora vit du commerce : remises, hausses et conversions s'y calculent en un clin d'œil." }
        },
        items: [
          { gen: 'prop.quatrieme' }, { gen: 'prop.evolution', poids: 2 }, { gen: 'prop.coef' }, { gen: 'prop.pourcentage' }, { gen: 'prop.vitesse' }, { gen: 'prop.echelle' },
          { gen: 'prop.part', poids: 2 }, { gen: 'prop.reconnaitre' }, { gen: 'prop.initial' }, { gen: 'prop.successives' },
          { type: 'vf', q: L`$18\,\%$ de $50$ et $50\,\%$ de $18$, c'est le même nombre.`, rep: true, e: L`Vrai : $\dfrac{18}{100} \times 50 = \dfrac{50}{100} \times 18 = 9$. Prendre la moitié de $18$ est plus rapide.` },
          { type: 'vf', q: 'Une hausse de 10 % suivie d’une baisse de 10 % ramène au prix de départ.', rep: false, e: L`Faux : on multiplie par $1{,}1$ puis par $0{,}9$, soit par $0{,}99$. On perd $1\,\%$ du prix de départ.` }
        ]
      },
      {
        id: 'fonctions', titre: 'Fonctions', niveau: '3e', glyphe: 'fonctions',
        lieux: {
          archipel: { nom: 'Île des Machines', recit: "Chaque machine de l'île transforme un nombre en un autre. Sauras-tu prévoir ce qu'elle produit, et retrouver ce qu'on lui a donné ?" },
          galaxie: { nom: 'Fonctia', planete: 'geante', recit: "Les générateurs de Fonctia transforment chaque nombre entrant. Image, antécédent : tout se lit dans leur formule." }
        },
        items: [
          { gen: 'fon.image', poids: 2 }, { gen: 'fon.antecedent', poids: 2 }, { gen: 'fon.lineaire' }, { gen: 'fon.expression' },
          { type: 'vf', q: 'Par une fonction, un même nombre peut avoir deux images différentes.', rep: false, e: L`Faux : une fonction associe à chaque nombre une seule image. En revanche, un nombre peut avoir plusieurs antécédents.` },
          { type: 'vf', q: 'Par une fonction, un même nombre peut avoir plusieurs antécédents.', rep: true, e: L`Vrai : par la fonction $x \mapsto x^2$, le nombre $9$ a deux antécédents, $3$ et $-3$.` },
          { q: L`Un taxi demande $4$ € de prise en charge, puis $2$ € par kilomètre. La fonction qui donne le prix en fonction de la distance est :`, o: ['affine, mais pas linéaire', 'linéaire', 'ni affine ni linéaire', 'constante'], pieges: ['', L`Une fonction linéaire donnerait $0$ € pour $0$ km. Ici, on paie déjà la prise en charge.`, L`Le prix s'écrit $2x + 4$ : c'est bien la forme $ax + b$ d'une fonction affine.`, L`Avec une fonction constante, le prix ne dépendrait pas de la distance.`], e: L`Pour $x$ kilomètres, le prix est $2x + 4$, de la forme $ax + b$ avec $b \neq 0$. Le prix n'est pas proportionnel à la distance : à $0$ km, on paie déjà $4$ €.` },
          { type: 'num', q: L`La fonction $f$ est définie par $f(x) = x^2 - 1$. Calcule $f(-3)$.`, rep: '8', forme: 'entier', pieges: [[-10, L`C'est $-3^2 - 1$. Quand on remplace $x$ par $-3$, on garde des parenthèses : $(-3)^2$ est positif.`], [-7, L`$(-3)^2$ a été remplacé par le double de $-3$. Un carré, c'est un nombre multiplié par lui-même.`], [16, L`C'est $(-3 - 1)^2$. L'exposant ne porte que sur $x$ : on calcule le carré avant de soustraire $1$.`], [9, 'C’est le carré seul. Il reste à soustraire 1.'], [5, L`Le carré a été compté comme un double, sans le signe : $(-3)^2 = (-3) \times (-3)$.`]], e: L`$f(-3) = (-3)^2 - 1 = 9 - 1 = 8$. Attention : $(-3)^2 = 9$, alors que $-3^2 = -9$.` },
          { q: L`L'écriture $f(3) = 7$ signifie :`, o: [L`$7$ est l'image de $3$ par $f$`, L`$3$ est l'image de $7$ par $f$`, L`$7$ a pour antécédent $f$`, L`$f$ vaut $\dfrac{7}{3}$`], pieges: ['', L`Les rôles sont échangés : le nombre de départ est entre les parenthèses, l'image est après le signe égal.`, L`$f$ est le nom de la fonction, pas un nombre. L'antécédent de $7$ est ici $3$.`, L`$f(3)$ n'est pas un produit : les parenthèses signifient « image de $3$ par $f$ ».`], e: L`On lit « $f$ de $3$ égale $7$ » : la fonction transforme $3$ en $7$. $7$ est l'image de $3$, et $3$ est un antécédent de $7$.` },
          { type: 'vf', q: 'Une fonction affine est toujours linéaire.', rep: false, e: L`Faux : c'est l'inverse. Une fonction linéaire $x \mapsto ax$ est affine (avec $b = 0$), mais $x \mapsto 2x + 1$ est affine sans être linéaire.` },
          { type: 'vf', q: "La représentation graphique d'une fonction linéaire passe par l'origine du repère.", rep: true, e: L`Vrai : $f(0) = a \times 0 = 0$, donc le point $(0\,;\,0)$ est sur la droite.` }
        ]
      },
      {
        id: 'graphiques', titre: 'Lecture graphique', niveau: '3e', glyphe: 'graphiques',
        lieux: {
          archipel: { nom: 'Île des Courbes', recit: "Sur cette île, tout est noté sur du papier quadrillé : les marées, les trajets, les marchandises. Celui qui sait lire une courbe connaît toute l'histoire de l'île." },
          galaxie: { nom: 'Graphis', planete: 'glace', recit: "Les sondes de Graphis n'envoient jamais de phrases, seulement des courbes. À toi de dire ce qu'elles racontent, et de ne pas te laisser tromper par leur forme." }
        },
        items: [
          { gen: 'lec.coordonnees' }, { gen: 'lec.placer' }, { gen: 'lec.image', poids: 2 }, { gen: 'lec.antecedent', poids: 2 }, { gen: 'lec.traduire' }, { gen: 'lec.appartenir' },
          { gen: 'lec.trajet', poids: 2 }, { gen: 'lec.grandeur', poids: 2 }, { gen: 'lec.recit', poids: 2 }, { gen: 'lec.tarifs' }, { gen: 'lec.barres' }, { gen: 'lec.secteurs' },
          { gen: 'lec.droite', horsPlan: true }, { gen: 'lec.croisement', horsPlan: true },
          { trier: true, fig: { nom: 'vignettes', x: 'x', y: 'y', v: ['cercle', 'verticale', 'vagues', 'couchee'] }, q: 'Lequel de ces tracés peut être la courbe d’une fonction ?',
            o: ['Graphique 3', 'Graphique 1', 'Graphique 2', 'Graphique 4'],
            pieges: ['', 'Une droite verticale coupe ce cercle en deux points : un même nombre aurait deux images.', 'Tous les points de ce trait ont la même abscisse : un seul nombre aurait une infinité d’images.', 'Une droite verticale peut couper ce tracé en deux points : un même nombre aurait deux images.'],
            e: 'Par une fonction, chaque nombre a au plus une image. Une droite verticale ne peut donc jamais couper la courbe en deux points : seul le graphique 3 convient. En revanche, une droite horizontale peut couper une courbe plusieurs fois.' },
          { fig: { nom: 'barres', cats: ['2025', '2026'], v: [100, 105], pas: 1, ecrit: 5, min: 95, y: 'Nombre d’adhérents' }, q: 'Un club affiche ce diagramme. Entre 2025 et 2026, comment le nombre d’adhérents a-t-il évolué ?',
            o: [L`Il a augmenté de $5\,\%$.`, 'Il a doublé.', L`Il a augmenté de $50\,\%$.`, L`Il a augmenté de $105\,\%$.`],
            pieges: ['', L`La seconde barre est deux fois plus haute, mais l'axe vertical commence à $95$. Lis les nombres, pas la hauteur des barres.`, L`Lis les deux valeurs sur l'axe vertical, puis compare l'augmentation à la valeur de départ.`, L`$105$ est le nombre d'adhérents en 2026, pas l'augmentation.`],
            e: L`On lit $100$ adhérents, puis $105$. L'augmentation est de $5$ adhérents pour $100$ au départ, soit $5\,\%$. L'axe vertical ne commence pas à $0$ : le dessin exagère la différence.` },
          { fig: { nom: 'repere', x: { min: 0, max: 60, pas: 10, ecrit: 1, titre: 'Temps (min)' }, y: { min: 0, max: 6, pas: 1, ecrit: 1, titre: 'Distance au départ (km)' }, courbes: [{ p: [[0, 0], [60, 5]], droit: true, t: 'Ana' }, { p: [[20, 0], [50, 6]], droit: true, t: 'Luis', acc: true }] },
            q: 'Ana et Luis suivent la même route depuis le même point de départ. Que se passe-t-il au moment où les deux droites se croisent ?',
            o: ['Luis rattrape Ana.', 'Ana et Luis vont à la même vitesse.', 'Ana et Luis se croisent en sens contraires.', 'Ana et Luis sont partis depuis la même durée.'],
            pieges: ['', 'Une même vitesse se verrait à une même pente. Or la droite de Luis est plus pentue.', 'Les deux distances augmentent : ils avancent tous les deux dans le même sens.', 'Luis est parti 20 minutes après Ana : sa droite commence plus loin sur l’axe du temps.'],
            e: 'Un point commun aux deux droites donne le même instant et la même distance : Ana et Luis sont alors au même endroit de la route. Comme Luis va plus vite, il est en train de rattraper Ana. L’égalité des vitesses, elle, se verrait à des droites parallèles.' },
          { q: L`On connaît la courbe d'une fonction $f$. Où lit-on les solutions de l'équation $f(x) = 0$ ?`,
            o: ["Là où la courbe coupe l'axe des abscisses", "Là où la courbe coupe l'axe des ordonnées", "Au point le plus bas de la courbe", "À l'origine du repère"],
            pieges: ['', L`Sur l'axe des ordonnées, l'abscisse est nulle : on y lit $f(0)$, l'image de $0$.`, "Le point le plus bas donne la plus petite valeur de la fonction, qui n'est pas forcément nulle.", "La courbe ne passe pas forcément par l'origine."],
            e: L`On cherche les nombres $x$ dont l'image est $0$, donc les points de la courbe d'ordonnée $0$. Ils sont sur l'axe des abscisses, et ce sont leurs abscisses qui répondent à la question.` },
          { q: L`Une droite « descend » de gauche à droite et coupe l'axe des ordonnées au point $(0\,;\,3)$. Elle représente la fonction $x \mapsto ax + b$. Que sait-on de $a$ et de $b$ ?`,
            o: [L`$a < 0$ et $b = 3$`, L`$a > 0$ et $b = 3$`, L`$a = 3$ et $b < 0$`, L`$a < 0$ et $b = -3$`],
            pieges: ['', L`Avec $a > 0$, la droite monterait de gauche à droite.`, L`Tu as échangé les rôles : $a$ indique la pente, et $b$ est l'image de $0$.`, L`Le signe de $a$ ne change pas celui de $b$ : ici, l'image de $0$ est $3$.`],
            e: L`L'image de $0$ est $a \times 0 + b = b$, et on la lit sur l'axe des ordonnées, donc $b = 3$. Quand $x$ augmente, $f(x)$ diminue, donc $a$ est négatif.` },
          { type: 'vf', q: 'Une droite horizontale peut couper la courbe d’une fonction en plusieurs points.', rep: true, e: 'Vrai : tous ces points ont la même ordonnée. Le nombre correspondant a alors plusieurs antécédents, ce qui est permis. C’est une droite verticale qui ne peut pas couper la courbe plusieurs fois.' },
          { type: 'vf', q: L`La courbe d'une fonction $f$ passe par le point $(4\,;\,0)$. On en déduit que l'image de $0$ est $4$.`, rep: false, e: L`Faux : l'abscisse est le nombre de départ et l'ordonnée est son image. On en déduit que $f(4) = 0$, c'est-à-dire que l'image de $4$ est $0$.` },
          { type: 'vf', q: 'Sur un graphique qui donne la distance parcourue en fonction du temps, un segment horizontal montre que l’on avance à vitesse constante.', rep: false, e: 'Faux : le temps passe, mais la distance ne change pas. On est donc à l’arrêt. Une vitesse constante, mais non nulle, donne un segment qui monte régulièrement.' },
          { type: 'vf', q: L`Une lecture graphique donne toujours la valeur exacte de l'image d'un nombre.`, rep: false, e: L`Faux : on lit avec la précision du tracé, donc on obtient en général une valeur approchée. Pour une valeur exacte, il faut un calcul, avec l'expression de la fonction. Dans ce jeu, les valeurs demandées tombent juste sur le quadrillage.` },
          { type: 'vf', q: L`Si l'on change l'échelle de l'axe des ordonnées, l'image de $3$ par la fonction change.`, rep: false, e: L`Faux : la courbe paraît plus étirée ou plus aplatie, mais les nombres lus sur les axes restent les mêmes. Le dessin change, pas la fonction.` }
        ]
      }
    ]
  },

  /* ================================================================== */
  {
    id: 'hasard', titre: 'Statistiques et probabilités', glyphe: 'hasard', relique: "l'Astragale d'ivoire",
    lieux: {
      archipel: { nom: 'Récifs du Hasard', de: 'des Récifs du Hasard', recit: "Sur ces récifs, on note tout et l'on parie sur tout. Le temple des augures garde l'Astragale d'ivoire, le plus vieux dé du monde." },
      galaxie: { nom: 'Ceinture du Hasard', de: 'de la Ceinture du Hasard', recit: "Une ceinture d'astéroïdes imprévisibles. Pour la traverser, il faut résumer les données et estimer ses chances." }
    },
    defi: {
      archipel: { nom: 'Le Temple des Augures', recit: "Les augures lisaient l'avenir dans les dés. Leur défi mêle statistiques et probabilités." },
      galaxie: { nom: 'Station Aléa', recit: "La station calcule chaque trajectoire au milieu des astéroïdes. Ses codes demandent médianes et probabilités." }
    },
    etapes: [
      {
        id: 'statistiques', titre: 'Statistiques', niveau: '4e et 3e', glyphe: 'statistiques',
        lieux: {
          archipel: { nom: 'Île des Relevés', recit: "Les savants de l'île notent tout : températures, marées, récoltes. Moyenne, médiane, étendue : à toi de résumer leurs carnets." },
          galaxie: { nom: 'Statera', planete: 'anneaux', recit: "Les sondes de Statera envoient des milliers de mesures. Résume-les avant qu'elles ne saturent la mémoire du vaisseau." }
        },
        items: [
          { gen: 'sta.moyenne', poids: 2 }, { gen: 'sta.mediane', poids: 2 }, { gen: 'sta.etendue' }, { gen: 'sta.effectifs', poids: 2 },
          { type: 'vf', q: L`Dans la série $2$ ; $5$ ; $8$ ; $9$ ; $11$, on remplace $11$ par $100$. La médiane change.`, rep: false, e: L`Faux : la valeur du milieu reste $8$. La moyenne, elle, augmente beaucoup : la médiane est moins sensible aux valeurs extrêmes.` },
          { type: 'num', q: L`Un élève a obtenu $12$ et $15$ à deux contrôles de même coefficient. Quelle note doit-il avoir au troisième pour obtenir une moyenne de $14$ ?`, rep: '15', forme: 'libre', pieges: [['14.5', L`C'est la note qui donnerait une moyenne de $14$ avec la seule moyenne des deux premières, $13{,}5$. Or cette moyenne compte pour deux notes.`], [14, L`Avec $14$, la moyenne reste au-dessous de $14$, car les deux premières notes ont une moyenne de $13{,}5$. Il faut compenser.`], [42, 'C’est la somme des trois notes. Il reste à enlever les deux premières.'], ['13.5', 'C’est la moyenne des deux premières notes. On cherche la troisième.'], [16, 'La moyenne serait alors un peu supérieure à 14. Cherche la somme que doivent faire les trois notes.']], e: L`Pour une moyenne de $14$ sur trois notes, la somme doit valoir $3 \times 14 = 42$. Il manque $42 - 12 - 15 = 15$.` },
          { type: 'vf', q: "La médiane d'une série est toujours égale à sa moyenne.", rep: false, e: L`Faux : pour la série $1$ ; $2$ ; $9$, la médiane vaut $2$ et la moyenne $4$.` }
        ]
      },
      {
        id: 'probabilites', titre: 'Probabilités', niveau: '3e', glyphe: 'probabilites',
        lieux: {
          archipel: { nom: 'Île des Dés', recit: "Sur cette île, on joue tout aux dés et aux urnes. Les meilleurs joueurs savent calculer leurs chances." },
          galaxie: { nom: 'Aléa', planete: 'geante', recit: "Aléa tourne au hasard autour de deux étoiles. Les pilotes y estiment leurs chances avant chaque manœuvre." }
        },
        items: [
          { gen: 'pro.urne', poids: 2 }, { gen: 'pro.de', poids: 2 }, { gen: 'pro.contraire' }, { gen: 'pro.contenu' }, { gen: 'pro.deux' },
          { type: 'vf', q: L`La probabilité d'un évènement peut être égale à $1{,}2$.`, rep: false, e: L`Faux : une probabilité est toujours comprise entre $0$ (évènement impossible) et $1$ (évènement certain).` },
          { type: 'vf', q: 'Une pièce équilibrée est tombée cinq fois de suite sur pile. Au lancer suivant, elle a plus de chances de tomber sur face.', rep: false, e: L`Faux : la pièce n'a pas de mémoire. Chaque lancer est indépendant des précédents, et la probabilité de face reste $\dfrac{1}{2}$.` },
          { q: 'On lance deux pièces équilibrées. Quelle est la probabilité d’obtenir deux fois face ?', o: [L`$\dfrac{1}{4}$`, L`$\dfrac{1}{2}$`, L`$\dfrac{1}{3}$`, L`$\dfrac{3}{4}$`], pieges: ['', L`C'est la probabilité d'obtenir face avec une seule pièce.`, L`Il y a trois résultats (deux faces, deux piles, une de chaque), mais ils n'ont pas les mêmes chances : « une de chaque » arrive de deux façons.`, L`C'est la probabilité d'obtenir au moins une fois pile, l'évènement contraire.`], e: L`Les quatre issues PP, PF, FP et FF sont équiprobables. Une seule est favorable : $\dfrac{1}{4}$.` }
        ]
      }
    ]
  },

  /* ================================================================== */
  {
    id: 'geometrie', titre: 'Géométrie et grandeurs', glyphe: 'geometrie', relique: "l'Équerre de jade",
    lieux: {
      archipel: { nom: "Terres d'Euclide", de: "des Terres d'Euclide", recit: "Le continent des figures : chemins concourants, angles droits, ombres parallèles et géants. Le temple garde l'Équerre de jade." },
      galaxie: { nom: 'Système Géometra', de: 'du Système Géometra', recit: "Les planètes de Géometra suivent des orbites parfaitement tracées. Leur station garde l'Équerre de jade." }
    },
    defi: {
      archipel: { nom: "Le Temple d'Euclide", recit: "Le temple d'Euclide mélange toutes les figures du continent. L'Équerre de jade attend celle ou celui qui saura les reconnaître." },
      galaxie: { nom: 'Station Géometra', recit: "La station verrouille ses soutes avec des théorèmes. Pythagore, Thalès, droites remarquables : tout y passe." }
    },
    etapes: [
      {
        id: 'droites', titre: 'Droites remarquables', niveau: '5e', glyphe: 'droites',
        lieux: {
          archipel: { nom: 'Île des Quatre Chemins', recit: 'Quatre chemins traversent cette île et finissent toujours par se croiser en un seul point. Hauteurs, médianes, médiatrices, bissectrices : le gardien veut savoir si tu sais les reconnaître.' },
          galaxie: { nom: 'Concordia', planete: 'glace', recit: 'Sur Concordia, les routes orbitales se rejoignent toujours en un point unique. Encore faut-il savoir lequel : hauteurs, médianes, médiatrices ou bissectrices ?' }
        },
        items: [
          { fig: 'hauteur',
                  q: L`Sur la figure, la droite en pointillés est :`,
                  o: [L`la hauteur issue de $A$`, L`la médiane issue de $A$`, L`la médiatrice de $[BC]$`, L`la bissectrice de l'angle $\widehat{BAC}$`],
                  pieges: ['', L`Une médiane passe par le milieu du côté opposé. Rien ne l'indique sur la figure.`, L`Une médiatrice coupe le segment en son milieu. Ici, seul l'angle droit est codé.`, L`Une bissectrice partage l'angle en deux angles égaux. Aucun codage ne l'indique ici.`], 
                  e: L`Elle passe par le sommet $A$ et coupe la droite $(BC)$ à angle droit (voir le codage) : c'est une hauteur. Rien n'indique qu'elle passe par le milieu de $[BC]$.` },
                { fig: 'mediatrice',
                  q: L`Sur la figure, la droite en pointillés est :`,
                  o: [L`la médiatrice de $[BC]$`, L`la hauteur issue de $A$`, L`la médiane issue de $A$`, L`la bissectrice de l'angle $\widehat{BAC}$`],
                  pieges: ['', L`Une hauteur passe par un sommet. Cette droite ne passe pas par $A$.`, L`Une médiane passe par un sommet. Cette droite passe par le milieu de $[BC]$, mais pas par $A$.`, L`Une bissectrice passe par le sommet de l'angle qu'elle partage. Cette droite ne passe pas par $A$.`], 
                  e: L`Elle coupe $[BC]$ en son milieu et à angle droit (deux codages). Elle ne passe pas par $A$ : ce n'est donc ni une hauteur, ni une médiane.` },
                { fig: 'mediane',
                  q: L`Sur la figure, la droite en pointillés est :`,
                  o: [L`la médiane issue de $A$`, L`la hauteur issue de $A$`, L`la médiatrice de $[BC]$`, L`la bissectrice de l'angle $\widehat{BAC}$`],
                  pieges: ['', L`Une hauteur est perpendiculaire au côté opposé. Aucun angle droit n'est codé ici.`, L`Une médiatrice est perpendiculaire au segment. Ici, seul le milieu est codé.`, L`Une bissectrice partage l'angle en deux angles égaux. Le codage porte ici sur les longueurs.`], 
                  e: L`Elle relie le sommet $A$ au milieu du côté opposé (codage des longueurs égales), sans angle droit : c'est une médiane.` },
                { fig: 'bissectrice',
                  q: L`Sur la figure, la droite en pointillés est :`,
                  o: [L`la bissectrice de l'angle $\widehat{BAC}$`, L`la médiane issue de $A$`, L`la hauteur issue de $A$`, L`la médiatrice de $[BC]$`],
                  pieges: ['', L`Une médiane passe par le milieu du côté opposé. Le codage porte ici sur les angles, pas sur les longueurs.`, L`Une hauteur est perpendiculaire au côté opposé. Aucun angle droit n'est codé ici.`, L`Une médiatrice est perpendiculaire au segment, en son milieu. Le codage porte ici sur les angles en $A$.`], 
                  e: L`Elle partage l'angle $\widehat{BAC}$ en deux angles de même mesure (codage des arcs) : c'est la bissectrice de cet angle.` },
                { q: L`La médiatrice d'un segment $[AB]$ est la droite :`,
                  o: [L`perpendiculaire à $[AB]$ et passant par son milieu`, L`passant par le milieu de $[AB]$`, L`perpendiculaire à $[AB]$`, L`perpendiculaire à $[AB]$ et passant par $A$`],
                  pieges: ['', L`Il manque une condition : une infinité de droites passent par ce milieu. Laquelle choisir ?`, L`Il manque une condition : une infinité de droites sont perpendiculaires à $[AB]$. Par quel point faut-il passer ?`, L`Elle est bien perpendiculaire à $[AB]$, mais elle doit être à égale distance de $A$ et de $B$ : elle ne passe pas par une extrémité.`], 
                  e: L`Il faut les deux conditions à la fois. Une seule ne suffit pas : une infinité de droites passent par le milieu de $[AB]$, et une infinité de droites sont perpendiculaires à $[AB]$.` },
                { q: L`Le point $M$ est sur la médiatrice de $[AB]$. On peut affirmer que :`,
                  o: [L`$MA = MB$`, L`$M$ est le milieu de $[AB]$`, L`$MA = AB$`, L`le triangle $MAB$ est rectangle en $M$`],
                  pieges: ['', L`Le milieu est un point de la médiatrice parmi d'autres. $M$ peut être n'importe lequel.`, L`Ce serait vrai pour un triangle équilatéral. La médiatrice compare $MA$ et $MB$, pas $AB$.`, L`L'angle droit est entre la médiatrice et $[AB]$, au milieu du segment, et non en $M$.`], 
                  e: L`Tout point de la médiatrice est à égale distance des deux extrémités du segment : $MA = MB$. Le milieu de $[AB]$ n'est que l'un de ces points.` },
                { q: L`Les trois médiatrices d'un triangle se coupent en un point. Ce point est :`,
                  o: [L`le centre du cercle circonscrit au triangle`, L`le centre du cercle inscrit dans le triangle`, L`le centre de gravité du triangle`, L`l'orthocentre du triangle`],
                  pieges: ['', L`C'est le point de concours des bissectrices, à égale distance des trois côtés.`, L`C'est le point de concours des médianes.`, L`C'est le point de concours des hauteurs.`], 
                  e: L`Ce point est sur les trois médiatrices, donc à égale distance des trois sommets : c'est le centre du cercle qui passe par $A$, $B$ et $C$, le cercle circonscrit.` },
                { q: L`Les trois hauteurs d'un triangle se coupent en un point appelé :`,
                  o: [L`l'orthocentre`, L`le centre de gravité`, L`le centre du cercle circonscrit`, L`le centre du cercle inscrit`],
                  pieges: ['', L`C'est le point de concours des médianes.`, L`C'est le point de concours des médiatrices, à égale distance des trois sommets.`, L`C'est le point de concours des bissectrices, à égale distance des trois côtés.`], 
                  e: L`C'est l'orthocentre. « Ortho » signifie « droit », comme dans « orthogonal » : les hauteurs sont perpendiculaires aux côtés.` },
                { q: L`Les trois médianes d'un triangle se coupent en un point appelé :`,
                  o: [L`le centre de gravité`, L`l'orthocentre`, L`le centre du cercle circonscrit`, L`le centre du cercle inscrit`],
                  pieges: ['', L`C'est le point de concours des hauteurs.`, L`C'est le point de concours des médiatrices, à égale distance des trois sommets.`, L`C'est le point de concours des bissectrices, à égale distance des trois côtés.`], 
                  e: L`C'est le centre de gravité : un triangle découpé dans du carton tient en équilibre sur la pointe d'un crayon placée exactement en ce point.` },
                { q: L`Le triangle $ABC$ est rectangle en $A$. Son orthocentre est :`,
                  o: [L`le sommet $A$`, L`le milieu de $[BC]$`, L`un point situé hors du triangle`, L`le centre de gravité du triangle`],
                  pieges: ['', L`C'est le centre du cercle circonscrit, où se coupent les médiatrices. L'orthocentre est le point commun aux hauteurs.`, L`C'est le cas quand le triangle a un angle obtus. Ici, deux côtés sont eux-mêmes des hauteurs.`, L`Le centre de gravité est le point commun aux médianes. L'orthocentre est le point commun aux hauteurs.`], 
                  e: L`La droite $(AB)$ passe par $B$ et est perpendiculaire à $(AC)$ : c'est la hauteur issue de $B$. De même, $(AC)$ est la hauteur issue de $C$. Ces deux hauteurs se coupent en $A$.` },
                { q: L`Le pied d'une hauteur peut-il se trouver en dehors du côté opposé ?`,
                  o: [L`Oui, quand le triangle a un angle obtus`, L`Non, jamais`, L`Oui, mais seulement dans un triangle rectangle`, L`Oui, mais seulement dans un triangle équilatéral`],
                  pieges: ['', L`C'est vrai si les trois angles sont aigus. Dessine un triangle très penché, avec un angle obtus.`, L`Dans un triangle rectangle, deux hauteurs sont des côtés : leur pied est un sommet, donc une extrémité du côté.`, L`Dans un triangle équilatéral, chaque hauteur tombe au milieu du côté opposé.`], 
                  e: L`Dans un triangle qui a un angle obtus, les hauteurs issues des deux autres sommets coupent le prolongement du côté opposé : leur pied est en dehors du triangle.` },
                { q: L`Dans un triangle équilatéral $ABC$, la hauteur issue de $A$ est aussi :`,
                  o: [L`la médiane issue de $A$, la médiatrice de $[BC]$ et la bissectrice de $\widehat{BAC}$`, L`seulement la médiane issue de $A$`, L`seulement la médiatrice de $[BC]$`, L`aucune autre droite remarquable`],
                  pieges: ['', L`C'est bien la médiane, mais pas seulement : elle est perpendiculaire à $[BC]$ en son milieu.`, L`C'est bien la médiatrice, mais pas seulement : elle passe aussi par le sommet $A$.`, L`Les trois côtés sont égaux : plie le triangle le long de cette hauteur, les deux moitiés se superposent.`], 
                  e: L`Le triangle équilatéral est symétrique par rapport à cette droite : elle passe par $A$, coupe $[BC]$ en son milieu à angle droit et partage l'angle $\widehat{BAC}$ en deux. Les quatre droites sont confondues.` }
        ]
      },
      {
        id: 'pythagore', titre: 'Théorème de Pythagore', niveau: '4e', glyphe: 'pythagore',
        lieux: {
          archipel: { nom: "Île de l'Angle Droit", recit: "Ici, chaque sentier tourne à angle droit. Le temple ne s'ouvre qu'à qui sait relier les trois côtés d'un triangle rectangle." },
          galaxie: { nom: 'Orthos', planete: 'anneaux', recit: "Les anneaux d'Orthos se croisent à angle droit. Le portail de la cité n'obéit qu'aux pilotes qui maîtrisent la loi des carrés." }
        },
        items: [{ gen: 'pyth.hyp', poids: 2 }, { gen: 'pyth.cote', poids: 2 }, { gen: 'pyth.reciproque' },
          { q: L`Le triangle $ABC$ est rectangle en $A$. Son hypoténuse est :`,
                  o: [L`$[BC]$`, L`$[AB]$`, L`$[AC]$`, L`son plus petit côté`],
                  pieges: ['', L`$[AB]$ a pour extrémité $A$, le sommet de l'angle droit : c'est un côté de l'angle droit.`, L`$[AC]$ a pour extrémité $A$, le sommet de l'angle droit : c'est un côté de l'angle droit.`, L`C'est au contraire le plus long côté, celui qui fait face à l'angle droit.`], 
                  e: L`L'hypoténuse est le côté opposé à l'angle droit. L'angle droit est en $A$, donc l'hypoténuse est $[BC]$ : c'est aussi le plus long côté.` },
                { q: L`Le triangle $EFG$ est rectangle en $F$. Quelle égalité est vraie ?`,
                  o: [L`$EG^2 = EF^2 + FG^2$`, L`$EF^2 = EG^2 + FG^2$`, L`$FG^2 = EF^2 + EG^2$`, L`$EG = EF + FG$`],
                  pieges: ['', L`Cette égalité ferait de $[EF]$ l'hypoténuse. Or $[EF]$ touche l'angle droit, en $F$.`, L`Cette égalité ferait de $[FG]$ l'hypoténuse. Or $[FG]$ touche l'angle droit, en $F$.`, L`Le théorème porte sur les carrés des longueurs. Aller tout droit de $E$ à $G$ est plus court que passer par $F$.`], 
                  e: L`L'hypoténuse $[EG]$ est opposée à l'angle droit en $F$ : son carré est égal à la somme des carrés des deux autres côtés. Et surtout pas $EG = EF + FG$ : dans un triangle, un côté est toujours plus court que la somme des deux autres.` },
                { q: L`Les côtés de l'angle droit d'un triangle rectangle mesurent 6 cm et 8 cm. Son hypoténuse mesure :`,
                  o: [L`10 cm`, L`14 cm`, L`100 cm`, L`$\sqrt{28}$ cm`],
                  pieges: ['', L`C'est $6 + 8$. Le théorème ajoute les carrés des longueurs, pas les longueurs.`, L`C'est le carré de l'hypoténuse. Il reste à prendre la racine carrée.`, L`C'est $\sqrt{64 - 36}$. Pour l'hypoténuse, on ajoute les carrés : elle doit être plus longue que 8 cm.`], 
                  e: L`$6^2 + 8^2 = 36 + 64 = 100$, donc l'hypoténuse mesure $\sqrt{100} = 10$ cm. On n'additionne pas les longueurs (14), et 100 est le carré de l'hypoténuse, pas sa longueur.` },
                { q: L`Un triangle rectangle a une hypoténuse de 13 cm et un côté de 5 cm. Le troisième côté mesure :`,
                  o: [L`12 cm`, L`8 cm`, L`$\sqrt{194}$ cm`, L`144 cm`],
                  pieges: ['', L`C'est $13 - 5$. Le théorème porte sur les carrés des longueurs.`, L`C'est $\sqrt{169 + 25}$. Les 13 cm sont déjà l'hypoténuse : aucun côté ne peut être plus long.`, L`C'est le carré de la longueur cherchée. Il reste à prendre la racine carrée.`], 
                  e: L`Pour un côté de l'angle droit, on soustrait : $13^2 - 5^2 = 169 - 25 = 144$, donc ce côté mesure $\sqrt{144} = 12$ cm. Il est bien plus court que l'hypoténuse.` },
                { q: L`Un triangle a des côtés de 8 cm, 15 cm et 17 cm. Que peut-on affirmer ?`,
                  o: [L`Il est rectangle, et l'angle droit fait face au côté de 17 cm`, L`Il n'est pas rectangle, car $8 + 15 \neq 17$`, L`Il est rectangle, et l'angle droit est entre les côtés de 15 cm et de 17 cm`, L`On ne peut rien affirmer sans figure`],
                  pieges: ['', L`Il faut comparer les carrés des longueurs, pas les longueurs.`, L`L'angle droit fait toujours face au plus long côté. Ici, il est donc entre les deux autres.`, L`Les trois longueurs suffisent : on compare $17^2$ à $8^2 + 15^2$.`], 
                  e: L`Le plus long côté mesure 17 cm : $17^2 = 289$ et $8^2 + 15^2 = 64 + 225 = 289$. L'égalité est vérifiée donc, d'après la réciproque du théorème de Pythagore, le triangle est rectangle ; l'angle droit fait face au plus long côté.` },
                { q: L`Un triangle a des côtés de 4 cm, 5 cm et 6 cm. Que peut-on affirmer ?`,
                  o: [L`Il n'est pas rectangle`, L`Il est rectangle, car ses côtés sont trois entiers consécutifs, comme 3, 4 et 5`, L`Il est rectangle, et l'angle droit fait face au côté de 6 cm`, L`On ne peut pas conclure`],
                  pieges: ['', L`Le triangle de côtés 3, 4 et 5 est rectangle parce que $9 + 16 = 25$, pas parce que ces nombres se suivent.`, L`Le plus long côté est le bon candidat, mais il faut vérifier l'égalité des carrés. Compare $36$ et $16 + 25$.`, L`Les trois longueurs suffisent : l'égalité des carrés est vraie ou fausse.`], 
                  e: L`On compare le carré du plus long côté à la somme des carrés des deux autres : $6^2 = 36$, mais $4^2 + 5^2 = 16 + 25 = 41$. Pas d'égalité : le triangle n'est pas rectangle (s'il l'était, le théorème de Pythagore donnerait l'égalité).` },
                { q: L`Combien vaut $\sqrt{9 + 16}$ ?`,
                  o: [L`$5$`, L`$7$`, L`$25$`, L`$12{,}5$`],
                  pieges: ['', L`C'est $\sqrt{9} + \sqrt{16}$. La racine d'une somme n'est pas la somme des racines.`, L`C'est la somme sous la racine. Il reste à prendre la racine carrée.`, L`C'est la moitié de 25. Prendre la racine carrée, ce n'est pas diviser par 2.`], 
                  e: L`On calcule d'abord sous la racine : $9 + 16 = 25$, et $\sqrt{25} = 5$. Piège classique : $\sqrt{9} + \sqrt{16} = 7$. La racine d'une somme n'est pas la somme des racines. Heureusement : sinon, l'hypoténuse serait égale à la somme des deux autres côtés !` },
                { q: L`La diagonale d'un carré de côté 1 m mesure :`,
                  o: [L`$\sqrt{2}$ m, soit environ 1,41 m`, L`2 m`, L`1 m`, L`1,5 m`],
                  pieges: ['', L`C'est la longueur de deux côtés mis bout à bout. La diagonale est un raccourci.`, L`La diagonale est l'hypoténuse d'un triangle rectangle : elle est plus longue qu'un côté.`, L`L'ordre de grandeur est bon, mais $1{,}5^2 = 2{,}25$ alors que le carré de la diagonale vaut 2.`], 
                  e: L`La diagonale coupe le carré en deux triangles rectangles isocèles : $d^2 = 1^2 + 1^2 = 2$, donc $d = \sqrt{2} \approx 1{,}41$ m. Plus long qu'un côté, plus court que deux côtés mis bout à bout.` },
                { q: L`Une échelle de 5 m est appuyée contre un mur vertical, son pied posé à 3 m du mur sur un sol horizontal. À quelle hauteur touche-t-elle le mur ?`,
                  o: [L`4 m`, L`2 m`, L`$\sqrt{34}$ m`, L`8 m`],
                  pieges: ['', L`C'est $5 - 3$. Le théorème porte sur les carrés des longueurs.`, L`Les carrés ont été ajoutés. L'échelle est l'hypoténuse : la hauteur ne peut pas dépasser 5 m.`, L`C'est $5 + 3$. La hauteur ne peut pas dépasser la longueur de l'échelle.`], 
                  e: L`Le mur, le sol et l'échelle forment un triangle rectangle dont l'échelle est l'hypoténuse : $h^2 = 5^2 - 3^2 = 25 - 9 = 16$, donc $h = 4$ m. $\sqrt{34} \approx 5{,}8$ m est impossible : ce serait plus haut que la longueur de l'échelle elle-même !` },
                { q: L`Parmi ces triangles, lequel est rectangle ? (longueurs des côtés en cm)`,
                  o: [L`9 ; 12 ; 15`, L`2 ; 3 ; 4`, L`5 ; 6 ; 7`, L`1 ; 2 ; 3`],
                  pieges: ['', L`Compare $4^2 = 16$ à $2^2 + 3^2 = 13$. Des nombres qui se suivent ne suffisent pas.`, L`Compare $7^2 = 49$ à $5^2 + 6^2 = 61$. Des nombres qui se suivent ne suffisent pas.`, L`L'égalité $1 + 2 = 3$ porte sur les longueurs, pas sur leurs carrés : les trois points sont alignés.`], 
                  e: L`$15^2 = 225$ et $9^2 + 12^2 = 81 + 144 = 225$ : égalité, il est donc rectangle. Pour les autres, $16 \neq 13$ et $49 \neq 61$ ; quant à 1 ; 2 ; 3, ce n'est même pas un vrai triangle, car $1 + 2 = 3$ : il est aplati.` }
        ]
      },
      {
        id: 'thales', titre: 'Théorème de Thalès', niveau: '3e', glyphe: 'thales',
        lieux: {
          archipel: { nom: 'Île des Ombres', recit: "On raconte qu'un sage de Milet mesura une pyramide grâce à sa seule ombre. Ses énigmes cachent toutes des droites parallèles… et des rapports égaux." },
          galaxie: { nom: 'Milet-Prime', planete: 'desert', recit: 'Les deux soleils de Milet-Prime projettent des ombres parallèles. Les anciens y ont caché leurs codes dans des rapports de longueurs.' }
        },
        items: [{ gen: 'thales.longueur', poids: 2 }, { gen: 'thales.cote', poids: 2 },
          { fig: 'thales',
                  q: L`Sur la figure, $M \in [AB]$, $N \in [AC]$ et $(MN) \parallel (BC)$. Quelle égalité est vraie ?`,
                  o: [L`$\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$`, L`$\dfrac{AM}{MB} = \dfrac{AN}{NC} = \dfrac{MN}{BC}$`, L`$\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{BC}{MN}$`, L`$\dfrac{AB}{AM} = \dfrac{AN}{AC} = \dfrac{BC}{MN}$`],
                  pieges: ['', L`Les deux premiers rapports comparent $AM$ à $MB$. Mais $\dfrac{MN}{BC}$ compare les triangles entiers : il faut $AB$ et $AC$.`, L`Le dernier rapport est à l'envers : le petit triangle doit rester au numérateur partout.`, L`Un seul rapport a le petit triangle au numérateur. Il faut garder le même ordre dans les trois.`], 
                  e: L`Le petit triangle $AMN$ est une réduction du grand triangle $ABC$ : chaque côté du petit, divisé par le côté qui lui correspond dans le grand, donne le même rapport. On écrit les deux triangles dans le même ordre : $\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$.` },
                { fig: 'thales',
                  q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = 3$ cm, $AB = 6$ cm et $BC = 8$ cm. Combien mesure $[MN]$ ?`,
                  o: [L`4 cm`, L`16 cm`, L`5 cm`, L`2,25 cm`],
                  pieges: ['', L`La longueur a été multipliée par 2 au lieu d'être divisée. $[MN]$ est dans le petit triangle.`, L`C'est $8 - 3$. Le théorème donne des rapports égaux, pas des différences égales.`, L`C'est $\dfrac{3 \times 6}{8}$. On cherche $MN = 8 \times \dfrac{3}{6}$.`], 
                  e: L`$\dfrac{MN}{BC} = \dfrac{AM}{AB} = \dfrac{3}{6} = \dfrac{1}{2}$ : le petit triangle est deux fois plus petit, donc $MN = \dfrac{8}{2} = 4$ cm.` },
                { fig: 'thales',
                  q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = 2$ cm, $AB = 5$ cm et $AN = 3$ cm. Combien mesure $[AC]$ ?`,
                  o: [L`7,5 cm`, L`6 cm`, L`1,2 cm`, L`$\dfrac{10}{3}$ cm`],
                  pieges: ['', L`On a ajouté à $AN$ la différence entre $AB$ et $AM$. Le théorème donne des rapports égaux, pas des écarts égaux.`, L`Le rapport est à l'envers : $AC$ doit être plus grand que $AN$.`, L`C'est $\dfrac{2 \times 5}{3}$. Les longueurs $AM$ et $AN$ sont toutes les deux dans le petit triangle : elles vont au même étage.`], 
                  e: L`$\dfrac{AN}{AC} = \dfrac{AM}{AB} = \dfrac{2}{5}$, donc $AC = \dfrac{5 \times 3}{2} = 7{,}5$ cm. Contrôle rapide : $AC$ doit être plus grand que $AN$.` },
                { q: L`Dans un triangle $ABC$, $M \in [AB]$ et $N \in [AC]$. Pour appliquer le théorème de Thalès, il faut savoir que :`,
                  o: [L`$(MN)$ et $(BC)$ sont parallèles`, L`$(MN)$ et $(BC)$ sont perpendiculaires`, L`$M$ est le milieu de $[AB]$`, L`le triangle $ABC$ est rectangle`],
                  pieges: ['', L`Deux droites perpendiculaires se coupent. Pour que $AMN$ soit une réduction de $ABC$, les côtés $[MN]$ et $[BC]$ doivent avoir la même direction.`, L`C'est un cas particulier : le théorème vaut pour toutes les positions de $M$ sur $[AB]$.`, L`Cette hypothèse est celle du théorème de Pythagore.`], 
                  e: L`L'hypothèse clé est le parallélisme de $(MN)$ et $(BC)$. Le triangle n'a pas besoin d'être rectangle (c'est le théorème de Pythagore qui l'exige), et $M$ peut être n'importe où sur $[AB]$.` },
                { fig: 'thales',
                  q: L`Sur la figure, $AM = 4$, $AB = 10$, $AN = 6$ et $AC = 15$ (en cm). Les droites $(MN)$ et $(BC)$ sont-elles parallèles ?`,
                  o: [L`Oui, car $\dfrac{AM}{AB} = \dfrac{AN}{AC}$`, L`Non, car $AM \neq AN$`, L`Non, car $10 - 4 \neq 15 - 6$`, L`On ne peut pas savoir sans mesurer les angles`],
                  pieges: ['', L`$AM = AN$ n'est pas nécessaire. Ce sont les rapports qu'il faut comparer.`, L`Ce sont les différences qui ont été comparées. Il faut comparer les rapports.`, L`Les longueurs suffisent : la réciproque du théorème de Thalès utilise les rapports, pas les angles.`], 
                  e: L`$\dfrac{AM}{AB} = \dfrac{4}{10} = 0{,}4$ et $\dfrac{AN}{AC} = \dfrac{6}{15} = 0{,}4$. Les rapports sont égaux et les points sont alignés dans le même ordre : d'après la réciproque du théorème de Thalès, $(MN) \parallel (BC)$.` },
                { fig: 'thales-np',
                  q: L`Sur la figure, $AM = 3$, $AB = 9$, $AN = 2$ et $AC = 5$ (en cm). Les droites $(MN)$ et $(BC)$ sont-elles parallèles ?`,
                  o: [L`Non, car $\dfrac{AM}{AB} \neq \dfrac{AN}{AC}$`, L`Oui, car $M$ et $N$ sont sur les côtés du triangle`, L`Oui, car les deux rapports sont inférieurs à 1`, L`On ne peut pas conclure`],
                  pieges: ['', L`Être sur les côtés ne suffit pas : on peut placer $M$ et $N$ n'importe où. Compare les rapports.`, L`Ils sont inférieurs à 1 parce que $M$ et $N$ sont entre les extrémités. Il faut qu'ils soient égaux.`, L`Les quatre longueurs suffisent : on calcule les deux rapports et on les compare.`], 
                  e: L`$\dfrac{AM}{AB} = \dfrac{3}{9} \approx 0{,}33$ et $\dfrac{AN}{AC} = \dfrac{2}{5} = 0{,}4$. Si les droites étaient parallèles, le théorème de Thalès imposerait l'égalité de ces rapports. Elles ne le sont donc pas.` },
                { fig: 'papillon',
                  q: L`Sur la figure, $M$, $A$, $B$ sont alignés, ainsi que $N$, $A$, $C$, et $(MN) \parallel (BC)$. On sait que $AM = 2$ cm, $AB = 6$ cm et $BC = 9$ cm. Combien mesure $[MN]$ ?`,
                  o: [L`3 cm`, L`27 cm`, L`4,5 cm`, L`5 cm`],
                  pieges: ['', L`La longueur a été multipliée par 3 au lieu d'être divisée. $AM$ est plus petit que $AB$, donc $MN$ est plus petit que $BC$.`, L`C'est la moitié de 9. Le rapport est $\dfrac{2}{6}$, et non $\dfrac{1}{2}$.`, L`On a enlevé à $BC$ la différence entre $AB$ et $AM$. Le théorème donne des rapports égaux, pas des écarts égaux.`], 
                  e: L`C'est la configuration « papillon » : le théorème s'applique de la même façon. $\dfrac{MN}{BC} = \dfrac{AM}{AB} = \dfrac{2}{6} = \dfrac{1}{3}$, donc $MN = \dfrac{9}{3} = 3$ cm.` },
                { fig: 'thales',
                  q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = 4$ cm, $MB = 2$ cm et $BC = 9$ cm. Combien mesure $[MN]$ ?`,
                  o: [L`6 cm`, L`18 cm`, L`4,5 cm`, L`7 cm`],
                  pieges: ['', L`C'est $9 \times \dfrac{4}{2}$. Le théorème compare $AM$ au côté entier $AB$, pas à $MB$.`, L`C'est $9 \times \dfrac{2}{4}$. Le théorème compare $AM$ au côté entier $AB$.`, L`C'est $9 - 2$. Le théorème donne des rapports égaux, pas des différences égales.`], 
                  e: L`Attention : le théorème compare $AM$ à $AB$, pas à $MB$. Ici $AB = 4 + 2 = 6$ cm, donc $\dfrac{MN}{9} = \dfrac{4}{6}$ et $MN = 6$ cm.` },
                { q: L`Dans une configuration de Thalès, $\dfrac{AM}{AB} = \dfrac{3}{4}$. Le triangle $AMN$ est alors :`,
                  o: [L`une réduction du triangle $ABC$, de rapport $\dfrac{3}{4}$`, L`un agrandissement du triangle $ABC$, de rapport $\dfrac{4}{3}$`, L`une réduction du triangle $ABC$, de rapport $\dfrac{1}{4}$`, L`un triangle de même aire que $ABC$`],
                  pieges: ['', L`C'est $ABC$ qui est un agrandissement de $AMN$, de rapport $\dfrac{4}{3}$. Ici, on part de $ABC$.`, L`$\dfrac{1}{4}$ est ce qui manque : $MB$ est le quart de $AB$. Mais $AM$ en est les trois quarts.`, L`Les longueurs sont plus petites, donc l'aire aussi. Seuls les angles restent les mêmes.`], 
                  e: L`Toutes les longueurs de $AMN$ s'obtiennent en multipliant celles de $ABC$ par $\dfrac{3}{4}$, un nombre inférieur à 1 : c'est une réduction. C'est $ABC$ qui est un agrandissement de $AMN$, de rapport $\dfrac{4}{3}$.` },
                { q: L`Un triangle est une réduction d'un autre triangle, de rapport $\dfrac{1}{2}$. Son aire est :`,
                  o: [L`4 fois plus petite`, L`2 fois plus petite`, L`8 fois plus petite`, L`la même`],
                  pieges: ['', L`Ce sont les longueurs qui sont 2 fois plus petites. L'aire dépend de deux dimensions.`, L`Diviser par 8 convient à un volume, qui a trois dimensions. Une aire en a deux.`, L`Les angles sont conservés, mais pas l'aire : le triangle est plus petit.`], 
                  e: L`Dans une réduction de rapport $k$, les longueurs sont multipliées par $k$ et les aires par $k^2$ : ici, $\left(\dfrac{1}{2}\right)^2 = \dfrac{1}{4}$. Pense à un carré de côté 2 réduit en un carré de côté 1 : son aire passe de 4 à 1.` },
                { q: L`Au même instant, un bâton vertical de 1 m projette une ombre de 2 m, et un arbre une ombre de 12 m. Quelle est la hauteur de l'arbre ?`,
                  o: [L`6 m`, L`24 m`, L`11 m`, L`13 m`],
                  pieges: ['', L`L'ombre a été multipliée par 2. Regarde le bâton : l'objet est plus petit que son ombre.`, L`On a enlevé 1 m, l'écart entre le bâton et son ombre. C'est le rapport qui est le même, pas l'écart.`, L`On a ajouté 1 m, l'écart entre le bâton et son ombre. C'est le rapport qui est le même, pas l'écart.`], 
                  e: L`Les rayons du soleil sont parallèles : les deux triangles « objet et ombre » sont proportionnels. Ici, la hauteur vaut la moitié de l'ombre, donc l'arbre mesure $\dfrac{12}{2} = 6$ m. C'est la méthode que la légende prête à Thalès pour mesurer une pyramide.` }
        ]
      },
      {
        id: 'agrandissements', titre: 'Grandeurs et agrandissements', niveau: '4e et 3e', glyphe: 'agrandissements',
        lieux: {
          archipel: { nom: 'Île des Géants', recit: 'Sur cette île, tout existe en grand et en petit. Quand les longueurs doublent, que deviennent les aires et les volumes ?' },
          galaxie: { nom: 'Scalaris', planete: 'geante', recit: 'Scalaris fabrique des maquettes de vaisseaux à toutes les échelles. Ici, k, k² et k³ font la loi.' }
        },
        items: [
          { gen: 'agr.mesure', poids: 3 }, { gen: 'agr.rapport' }, { gen: 'ang.triangle' }, { gen: 'gra.conversion' }, { gen: 'gra.duree' }, { gen: 'gra.aire' }, { gen: 'gra.volume' },
          { type: 'vf', q: 'Deux rectangles qui ont le même périmètre ont forcément la même aire.', rep: false, e: L`Faux : un rectangle de $5$ cm sur $1$ cm et un carré de $3$ cm de côté ont tous deux un périmètre de $12$ cm, mais leurs aires sont $5$ cm² et $9$ cm².` },
          { type: 'vf', q: "Si l'on double toutes les longueurs d'un cube, son volume double.", rep: false, e: L`Faux : les volumes sont multipliés par $k^3 = 2^3 = 8$.` },
          { type: 'vf', q: 'Dans une réduction de rapport 0,5, les aires sont divisées par 4.', rep: true, e: L`Vrai : elles sont multipliées par $0{,}5^2 = 0{,}25 = \dfrac{1}{4}$.` }
        ]
      },
      { id: 'trigonometrie', titre: 'Trigonométrie', niveau: '3e', glyphe: 'trigo', bientot: true, lieux: { archipel: { nom: 'Île des Angles' }, galaxie: { nom: 'Trigona', planete: 'glace' } } },
      { id: 'transformations', titre: 'Transformations', niveau: '3e', glyphe: 'transformations',
        lieux: {
          archipel: { nom: 'Île des Reflets', recit: 'Le lagon renvoie chaque palmier, chaque voile, chaque étoile. Mais certaines images ne sont pas des reflets : elles ont glissé, ou tourné. À toi de les démasquer.' },
          galaxie: { nom: 'Symétra', planete: 'anneaux', recit: 'Les satellites de Symétra tournent, glissent et se répondent comme dans un miroir. Retrouve qui est l’image de qui.' }
        },
        items: [
          { gen: 'tra.image', poids: 4 }, { gen: 'tra.reconnaitre', poids: 2 }, { gen: 'tra.coordonnees' }, { gen: 'tra.mesure' }, { gen: 'tra.rotation', poids: 2 },
          { gen: 'tra.homothetie', horsPlan: true },
          { q: L`$A$ et $B$ sont deux points distincts, symétriques par rapport au point $O$. Laquelle de ces affirmations est vraie ?`,
            o: [L`$O$ est le milieu de $[AB]$.`, L`$A$ est le milieu de $[OB]$.`, L`$OA = 2 \times OB$`, L`Le triangle $OAB$ est rectangle en $O$.`],
            pieges: ['', L`C'est $O$, le centre de symétrie, qui est au milieu, pas un des deux points.`, L`Une symétrie conserve les longueurs : $O$ est à la même distance de $A$ et de $B$.`, L`Les points $A$, $O$ et $B$ sont alignés : ils ne forment pas un triangle.`], 
                  e: L`Par une symétrie de centre $O$, $O$ est le milieu du segment qui joint un point à son image.` },
          { q: L`$A$ et $B$ sont deux points distincts, symétriques par rapport à la droite $(d)$. Que représente $(d)$ pour le segment $[AB]$ ?`,
            o: ['Sa médiatrice', 'Une droite parallèle à ce segment', 'Une médiane', 'Une droite passant par une de ses extrémités'],
            pieges: ['', L`Elle le coupe à angle droit. Si l'on plie la feuille le long de $(d)$, le point $A$ vient sur $B$.`, L`Une médiane relie un sommet d'un triangle au milieu du côté opposé. Ici, il n'y a pas de triangle.`, L`Les points $A$ et $B$ sont de part et d'autre de $(d)$, à la même distance : elle passe entre les deux.`], 
                  e: L`La droite $(d)$ coupe $[AB]$ en son milieu et à angle droit : c'est sa médiatrice.` },
          { q: 'Laquelle de ces figures a toujours un centre de symétrie ?',
            o: ['Un parallélogramme', 'Un triangle équilatéral', 'Un trapèze isocèle', 'Un triangle isocèle'],
            pieges: ['', L`Il a trois axes de symétrie, mais pas de centre : après un demi-tour, il pointe vers le bas.`, L`Il a un axe de symétrie, mais pas de centre : après un demi-tour, la grande base passe en haut.`, L`Il a un axe de symétrie, mais pas de centre : après un demi-tour, il pointe vers le bas.`], 
                  e: 'Les diagonales d’un parallélogramme se coupent en leur milieu : ce point est son centre de symétrie. Un triangle n’en a jamais, même équilatéral.' },
          { q: 'Combien d’axes de symétrie possède un rectangle qui n’est pas un carré ?', o: ['2', '4', '1', '0'],
            pieges: ['', L`Les diagonales ont été comptées. Plie une feuille le long d'une diagonale : les bords ne se superposent pas.`, L`Il y en a un dans chaque direction : on peut plier dans la longueur ou dans la largeur.`, L`Plie une feuille en deux, bord contre bord : les deux moitiés se superposent.`], e: 'Il en a deux : les médiatrices de ses côtés. Ses diagonales ne sont pas des axes de symétrie ; elles le sont seulement pour un carré ou un losange.' },
          { type: 'vf', q: 'Par une symétrie centrale, l’image d’une droite est toujours une droite qui lui est parallèle.', rep: true, e: 'Vrai : c’est une propriété de la symétrie centrale. Si la droite passe par le centre, elle est sa propre image.' },
          { type: 'vf', q: L`La translation qui transforme $A$ en $B$ transforme $C$ en $D$. Si $A$, $B$ et $C$ ne sont pas alignés, alors $ABCD$ est un parallélogramme.`, rep: false,
            e: L`Faux : c'est $ABDC$ qui est un parallélogramme. $[AB]$ et $[CD]$ sont parallèles, de même longueur et parcourus dans le même sens : $D$ est donc relié à $B$, et non à $A$.` },
          { type: 'vf', horsPlan: true, q: L`Par une homothétie de rapport $3$, l'aire d'une figure est multipliée par 3.`, rep: false, e: L`Faux : les longueurs sont multipliées par 3, donc l'aire est multipliée par $3^2 = 9$.` }
        ]
      }
    ]
  }
];

/* Ouvrir un monde à une date (AAAA-MM-JJ), ou true pour l'ouvrir tout de suite. */
const OUVERTURE = { nombres: true, litteral: true, proportions: true, hasard: true, geometrie: true };

/* Plan du brevet blanc : 9 questions, comme la partie 1 de l'épreuve.
   Chaque case pioche dans une liste d'étapes (ou de générateurs). */
const PLAN_BREVET = [
  { nom: 'Calcul fractionnaire', etapes: ['fractions'] },
  { nom: 'Puissances', etapes: ['puissances'] },
  { nom: 'Racines et arithmétique', etapes: ['arithmetique'] },
  { nom: 'Nombres relatifs', etapes: ['relatifs'] },
  { nom: 'Équation', gens: ['eq.lineaire', 'eq.probleme'] },
  { nom: 'Calcul littéral', gens: ['lit.reduire', 'lit.developper', 'lit.double', 'lit.identite', 'lit.factoriser', 'lit.traduire', 'pc.expression'] },
  { nom: 'Géométrie', etapes: ['pythagore', 'thales', 'droites', 'agrandissements', 'transformations'] },
  { nom: "Thalès ou suite d'instructions", gens: ['thales.longueur', 'thales.cote', 'scr.polygone', 'scr.figure', 'scr.deplacement', 'pc.valeur'] },
  { nom: 'Proportions, statistiques ou probabilités', etapes: ['pourcentages', 'fonctions', 'graphiques', 'statistiques', 'probabilites'] }
];

/* Textes propres à chaque univers. */
const UNIVERS = {
  archipel: {
    nom: 'Archipel', description: 'Carte au trésor, temples et torches',
    accroche: 'La route du brevet de maths, à travers cinq archipels.',
    histoire: "Cinq archipels séparent ton navire de l'Île du Brevet. Dans chacun, des îles à explorer et un défi final qui garde une relique. Réunis les cinq reliques : l'épreuve du brevet t'attend au bout de la route. Dans chaque temple, cinq énigmes, et seulement trois torches : chaque erreur en éteint une.",
    titreCarte: 'Portulan de la Route du Brevet',
    demarrer: 'Déplier la carte', reprendre: 'Reprendre la route',
    monde: 'archipel', lieu: 'île', entrer: 'Accoster', explorer: 'Explorer cet archipel', retourRoute: 'Route',
    enigme: 'Énigme', suivante: 'Énigme suivante',
    vie: 'torche', vies: 'torches', uneVie: 'une torche',
    bravo: ["Le mécanisme s'enclenche.", 'La dalle pivote.', "Le gardien s'incline.", "Une porte s'ouvre."],
    rate: ["Une torche s'éteint…", 'Le sol tremble…', 'Mauvais levier.'],
    temps: 'Le sablier est vide.',
    succesTitre: 'Étape franchie', defiTitre: 'Relique trouvée',
    succesRelique: r => `Tu repars avec ${r}.`,
    echecTitre: 'Expédition interrompue',
    echec: "Ta dernière torche s'est éteinte. Le temple te renvoie à l'entrée.",
    indice: 'Touche un archipel pour le visiter.',
    indiceMonde: "Touche une île pour l'explorer.",
    quitter: 'Quitter le temple ? Les réponses données ici ne seront pas comptées.',
    bientot: "Cette île n'est pas encore cartographiée. Elle arrive bientôt.",
    defiVerrou: n => `Franchis les ${n} îles de l'archipel pour atteindre le défi.`,
    finale: { nom: "L'Île du Brevet", inconnu: "L'Île du Brevet", titre: 'Épreuve finale', requis: n => `Réunis les ${n} reliques`, verrou: "L'île se cache derrière la brume. Réunis les cinq reliques pour qu'elle apparaisse.", recit: "Les cinq reliques brillent : l'Île du Brevet sort de la brume. Neuf questions, vingt minutes, sans calculatrice ni correction avant la fin, comme le jour J." },
    deverrou: "Les cinq reliques sont réunies : l'Île du Brevet sort de la brume !",
    journal: 'Journal de bord', defiJour: 'Énigmes du jour',
    tresorTitre: "Le coffre s'ouvre",
    tresor: "Au fond du coffre repose le compas d'Euclide, et ton diplôme. Avec un compas et une simple règle, les géomètres grecs construisaient milieux, perpendiculaires et parallèles : de quoi bâtir presque toute la géométrie.",
    diplome: { titre: 'DNB des Sept Mers', sous: 'Diplôme National des Boucaniers, épreuve de maths', jury: 'la Guilde des Cartographes', felicitations: 'avec les félicitations du jury des capitaines' },
    relever: 'Relever le défi', ouvrir: 'Ouvrir le coffre',
    sansNom: "à l'équipage qui a su lire la carte",
    venue: 'Venue',
    grades: { admis: 'Moussaillon', ab: 'Quartier-maître', b: 'Second', tb: 'Capitaine', tbf: 'Amiral des Sept Mers' }, nomChamp: 'Ton nom (facultatif)'
  },
  galaxie: {
    nom: 'Galaxie', description: 'Planètes, vaisseau et boucliers',
    accroche: 'La route du brevet de maths, à travers cinq systèmes stellaires.',
    histoire: "Cinq systèmes stellaires séparent ton vaisseau de la station Brevet. Dans chacun, des planètes à explorer et une station qui garde une relique. Réunis les cinq reliques : l'épreuve galactique t'attend au bout de la route. Sur chaque planète, cinq codes, et seulement trois boucliers : chaque erreur en grille un.",
    titreCarte: 'Route du Brevet galactique',
    demarrer: 'Allumer les réacteurs', reprendre: 'Reprendre la mission',
    monde: 'système', lieu: 'planète', entrer: 'Atterrir', explorer: 'Entrer dans ce système', retourRoute: 'Route',
    enigme: 'Code', suivante: 'Code suivant',
    vie: 'bouclier', vies: 'boucliers', uneVie: 'un bouclier',
    bravo: ['Accès autorisé.', 'Code validé.', 'Séquence correcte.', 'Verrou désactivé.'],
    rate: ['Bouclier touché !', 'Code rejeté.', 'Alerte : erreur de calcul.'],
    temps: 'Délai dépassé.',
    succesTitre: 'Planète validée', defiTitre: 'Relique récupérée',
    succesRelique: r => `Tu rapportes ${r} à bord.`,
    echecTitre: 'Mission interrompue',
    echec: 'Boucliers à zéro : retour en orbite.',
    indice: 'Touche un système pour y entrer.',
    indiceMonde: "Touche une planète pour l'explorer.",
    quitter: 'Redécoller maintenant ? Les codes déjà saisis ici ne seront pas comptés.',
    bientot: "Cette planète n'est pas encore cartographiée. Elle arrive bientôt.",
    defiVerrou: n => `Valide les ${n} planètes du système pour débloquer la station.`,
    finale: { nom: 'Station Brevet', inconnu: 'Signal inconnu', titre: 'Épreuve galactique', requis: n => `${n} reliques requises`, verrou: 'Un signal faible, impossible à localiser. Il faut les cinq reliques pour calculer ses coordonnées.', recit: 'Les cinq reliques s’emboîtent : la station Brevet apparaît. Neuf codes, vingt minutes, sans calculatrice ni correction avant la fin, comme le jour J.' },
    deverrou: 'Les cinq reliques sont réunies : la station Brevet apparaît sur les écrans !',
    journal: 'Console de mission', defiJour: 'Codes du jour',
    tresorTitre: "L'archive s'ouvre",
    tresor: "Au cœur de l'archive flottent le compas d'Euclide et ton diplôme. Avec un compas et une simple règle, les géomètres grecs construisaient milieux, perpendiculaires et parallèles : de quoi bâtir presque toute la géométrie.",
    diplome: { titre: 'DNB galactique de maths', sous: 'Diplôme Nébulaire du Brevet', jury: 'le Conseil de la Nébuleuse des Théorèmes', felicitations: 'avec les félicitations du jury galactique' },
    relever: 'Forcer le verrou', ouvrir: "Ouvrir l'archive",
    sansNom: "à l'équipage qui a su lire les étoiles",
    venue: 'Venu',
    grades: { admis: "Cadet de l'espace", ab: 'Pilote', b: 'Lieutenant', tb: 'Commandant', tbf: 'Amiral galactique' }, nomChamp: 'Ton indicatif de pilote (facultatif)'
  }
};
