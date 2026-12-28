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
     horsPlan: true (facultatif) : question « Pour aller plus loin », plus
                        exigeante, jamais dans un brevet blanc ni dans l'épreuve
                        finale ; une par partie, à la fin, sans compter dans le
                        score. Chaque étape en a au moins deux
     id (obligatoire) : numéro de la question dans son étape. Le suivi de l'élève
                        s'y rattache (« fixe:thales:3 ») : une nouvelle question
                        prend un numéro jamais utilisé, et un numéro ne change pas
                        quand on déplace, corrige ou retire une question
     aide (avec horsPlan) : « coup de pouce » que l'élève ouvre s'il veut ; il
                        lance la recherche sans donner la méthode entière
     fig (facultatif) : 'hauteur', 'mediane', 'mediatrice', 'bissectrice',
                        'thales', 'thales-np', 'papillon', ou une figure
                        décrite par ses données, { nom, … } : 'repere',
                        'script', 'vignettes', 'barres', 'rectangle' (triangle
                        rectangle), 'cercle' (format dans m1-base.js)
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
          { id: 1, type: 'vf', q: L`Quel que soit le nombre $a$, le nombre $-a$ est négatif.`, rep: false, e: L`Faux : $-a$ est l'opposé de $a$. Pour $a = -3$, on a $-a = 3$, qui est positif.` },
          { id: 2, type: 'vf', q: 'La somme de deux nombres négatifs est toujours négative.', rep: true, e: L`Vrai : par exemple $-3 + (-5) = -8$. On ajoute les distances à zéro et on garde le signe $-$.` },
          { id: 3, type: 'vf', q: 'Le produit de cinq nombres négatifs est positif.', rep: false, e: L`Faux : un nombre impair de facteurs négatifs donne un produit négatif. Par exemple $(-1)^5 = -1$.` },
          { id: 4, type: 'vf', q: L`$-(-7) = -7$`, rep: false, e: L`Faux : l'opposé de $-7$ est $7$, donc $-(-7) = 7$.` },
          { gen: 'rel.enquete', horsPlan: true, aide: "Écris d'abord toutes les façons d'obtenir le produit avec deux entiers. Cherche ensuite celle qui donne la bonne somme, sans oublier les signes." },
          { id: 5, horsPlan: true, aide: 'Que dit le signe du produit ? Et celui de la somme ? Teste avec des nombres de ton choix.',
            q: L`$a$ et $b$ sont deux nombres relatifs. On sait que $a \times b < 0$ et que $a + b > 0$. Que peut-on affirmer ?`,
            o: ['Ils sont de signes contraires, et le positif est le plus éloigné de zéro.', 'Ils sont de signes contraires, et le négatif est le plus éloigné de zéro.', 'Ils sont tous les deux positifs.', L`$a$ est positif et $b$ est négatif.`],
            pieges: ['', L`Leur somme serait alors négative : par exemple, $-5 + 2 = -3$.`, 'Leur produit serait alors positif.', L`C'est possible, mais pas certain : avec $a = -2$ et $b = 5$, le produit est négatif et la somme est positive.`],
            e: L`Le produit est négatif, donc les deux nombres sont de signes contraires. La somme prend le signe de celui qui est le plus éloigné de zéro : elle est positive, donc c'est le positif. Mais rien ne dit lequel des deux, $a$ ou $b$, est positif.` }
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
          { id: 1, type: 'vf', q: L`Il n'existe aucun nombre entre $0{,}3$ et $0{,}4$.`, rep: false, e: L`Faux : il y en a une infinité, par exemple $0{,}35$ ou $\dfrac{1}{3}$.` },
          { id: 2, type: 'vf', q: L`$\dfrac{2}{3} + \dfrac{1}{4} = \dfrac{3}{7}$`, rep: false, e: L`Faux : on n'additionne ni les numérateurs ni les dénominateurs. $\dfrac{2}{3} + \dfrac{1}{4} = \dfrac{8}{12} + \dfrac{3}{12} = \dfrac{11}{12}$.` },
          { id: 3, q: L`Quelle fraction est égale à $0{,}75$ ?`, o: [L`$\dfrac{3}{4}$`, L`$\dfrac{7}{5}$`, L`$\dfrac{75}{10}$`, L`$\dfrac{3}{5}$`], pieges: ['', L`$\dfrac{7}{5}$ est plus grand que $1$, car $7 > 5$. Les chiffres après la virgule ne donnent pas le numérateur et le dénominateur.`, L`$\dfrac{75}{10}$ vaut $7{,}5$. Deux chiffres après la virgule indiquent des centièmes, pas des dixièmes.`, L`$\dfrac{3}{5} = \dfrac{6}{10} = 0{,}6$. Trois quarts, c'est la moitié de la moitié, prise trois fois.`], e: L`$0{,}75 = \dfrac{75}{100} = \dfrac{3}{4}$ (on divise par 25). Attention, $\dfrac{75}{10} = 7{,}5$.` },
          { gen: 'frac.reste', horsPlan: true, aide: 'La seconde fraction porte sur ce qui reste, pas sur le livre entier. Quelle fraction du livre reste-t-il samedi soir, puis dimanche soir ? Un dessin en barre aide beaucoup.' },
          { id: 4, horsPlan: true, aide: L`Combien manque-t-il à chacune de ces fractions pour faire $1$ ?`,
            q: L`Laquelle de ces deux fractions est la plus grande : $\dfrac{2026}{2027}$ ou $\dfrac{2027}{2028}$ ?`,
            o: [L`$\dfrac{2027}{2028}$, car il lui manque moins pour faire $1$`, L`$\dfrac{2026}{2027}$, car ses parts sont plus grandes`, 'Elles sont égales, car il manque une part à chacune', 'On ne peut pas savoir sans poser les divisions'],
            pieges: ['', L`Ses parts sont bien plus grandes, mais il y en a une de moins. Compare plutôt ce qui manque à chaque fraction pour faire $1$.`, L`Il manque bien une part à chacune, mais ces parts n'ont pas la même taille : $\dfrac{1}{2027}$ pour l'une et $\dfrac{1}{2028}$ pour l'autre.`, L`Un raisonnement suffit : chaque fraction est très proche de $1$. Laquelle en est la plus proche ?`],
            e: L`Il manque $\dfrac{1}{2027}$ à la première pour faire $1$, et $\dfrac{1}{2028}$ à la seconde. Or $\dfrac{1}{2028} < \dfrac{1}{2027}$, car plus on partage, plus les parts sont petites. La seconde fraction est donc plus proche de $1$ : c'est la plus grande.` }
        ]
      },
      {
        id: 'puissances', titre: 'Puissances', niveau: '4e et 3e', glyphe: 'puissances',
        lieux: {
          archipel: { nom: "Île de l'Échiquier", recit: L`Un inventeur demanda un jour à son roi un grain de riz sur la première case d'un échiquier, deux sur la deuxième, quatre sur la troisième… Le roi accepta en riant, avant de comprendre ce que vaut $2^{63}$.` },
          galaxie: { nom: 'Dekaton', planete: 'geante', recit: "Sur Dekaton, tout se compte en puissances de dix, des atomes jusqu'aux galaxies. Ses portes ne cèdent qu'à qui manie les exposants sans trembler." }
        },
        items: [{ gen: 'pui.dix', poids: 2 }, { gen: 'pui.sci', poids: 2 }, { gen: 'pui.sci.produit' }, { gen: 'pui.valeur', poids: 2 },
          { id: 1, q: L`Combien vaut $2^5$ ?`,
                  o: [L`$32$`, L`$10$`, L`$25$`, L`$7$`],
                  pieges: ['', L`C'est $2 \times 5$. L'exposant compte les facteurs, il ne multiplie pas.`, L`C'est $5^2$. La base et l'exposant ont été échangés.`, L`C'est $2 + 5$. L'exposant indique combien de fois $2$ est utilisé comme facteur.`], 
                  e: L`$2^5 = 2 \times 2 \times 2 \times 2 \times 2 = 32$. L'exposant compte les facteurs : ce n'est pas $2 \times 5$.` },
                { id: 2, q: L`Combien vaut $(-3)^2$ ?`,
                  o: [L`$9$`, L`$-9$`, L`$-6$`, L`$6$`],
                  pieges: ['', L`C'est la valeur de $-3^2$, sans parenthèses. Ici, le signe est aussi élevé au carré.`, L`C'est $-3 \times 2$. Un carré, c'est un nombre multiplié par lui-même.`, L`C'est $3 \times 2$. Un carré, c'est un nombre multiplié par lui-même.`], 
                  e: L`$(-3)^2 = (-3) \times (-3) = 9$ : le produit de deux nombres négatifs est positif. À ne pas confondre avec $-3^2$, où seul 3 est élevé au carré.` },
                { id: 3, q: L`Combien vaut $-3^2$ ?`,
                  o: [L`$-9$`, L`$9$`, L`$-6$`, L`$6$`],
                  pieges: ['', L`C'est la valeur de $(-3)^2$. Sans parenthèses, le signe moins n'est pas élevé au carré.`, L`C'est $-3 \times 2$. Un carré, c'est un nombre multiplié par lui-même.`, L`C'est $3 \times 2$. Un carré, c'est un nombre multiplié par lui-même, et il reste le signe moins.`], 
                  e: L`Sans parenthèses, l'exposant ne porte que sur 3 : $-3^2 = -(3 \times 3) = -9$. Avec des parenthèses, $(-3)^2 = 9$.` },
                { id: 4, q: L`Lequel de ces nombres est négatif ?`,
                  o: [L`$(-2)^3$`, L`$(-2)^4$`, L`$(-2)^2$`, L`$2^{-3}$`],
                  pieges: ['', L`Il y a quatre facteurs négatifs, un nombre pair : le produit est positif.`, L`Il y a deux facteurs négatifs, un nombre pair : le produit est positif.`, L`L'exposant est négatif, mais le nombre est positif : $2^{-3}$ est l'inverse de $2^3$.`], 
                  e: L`$(-2)^3 = (-2) \times (-2) \times (-2) = -8$ : un nombre impair de facteurs négatifs donne un produit négatif. $(-2)^4 = 16$ et $(-2)^2 = 4$ sont positifs, et $2^{-3} = \dfrac{1}{8}$ aussi : un exposant négatif ne rend pas le nombre négatif.` },
                { id: 5, q: L`Combien vaut $10^{-3}$ ?`,
                  o: [L`$0{,}001$`, L`$-1\,000$`, L`$-0{,}001$`, L`$0{,}000\,1$`],
                  pieges: ['', L`C'est l'opposé de $10^3$. Un exposant négatif donne l'inverse, pas l'opposé.`, L`La distance à zéro est juste, mais l'inverse d'un nombre positif est positif.`, L`C'est $10^{-4}$. Pour $10^{-3}$, le chiffre 1 est au troisième rang après la virgule.`], 
                  e: L`$10^{-3} = \dfrac{1}{10^3} = \dfrac{1}{1\,000} = 0{,}001$. Un exposant négatif signifie « inverse », pas « négatif ».` },
                { id: 6, q: L`Combien vaut $10^5 \times 10^{-2}$ ?`,
                  o: [L`$10^{3}$`, L`$10^{7}$`, L`$10^{-10}$`, L`$100^{3}$`],
                  pieges: ['', L`Le signe de l'exposant $-2$ a été oublié : $5 + (-2)$ ne vaut pas $7$.`, L`Les exposants ont été multipliés. Pour un produit de puissances de 10, on les additionne.`, L`L'exposant est juste, mais les bases ne se multiplient pas : tous les facteurs restent des 10.`], 
                  e: L`On additionne les exposants : $10^5 \times 10^{-2} = 10^{5 + (-2)} = 10^3$. Vérification : $100\,000 \times 0{,}01 = 1\,000$.` },
                { id: 7, q: L`Combien vaut $\dfrac{10^7}{10^3}$ ?`,
                  o: [L`$10^{4}$`, L`$10^{10}$`, L`$10^{21}$`, L`$1^{4}$`],
                  pieges: ['', L`Les exposants ont été additionnés : cela convient à un produit, pas à un quotient.`, L`Les exposants ont été multipliés. Pour un quotient, on les soustrait.`, L`L'exposant est juste, mais les bases ne se simplifient pas entre elles : il reste quatre facteurs 10.`], 
                  e: L`Trois des sept facteurs 10 du numérateur se simplifient avec ceux du dénominateur : il en reste $7 - 3 = 4$, d'où $10^4$.` },
                { id: 8, q: L`Pour tout nombre $a$, le produit $a^3 \times a^4$ est égal à :`,
                  o: [L`$a^{7}$`, L`$a^{12}$`, L`$2a^{7}$`, L`$2a^{12}$`],
                  pieges: ['', L`Les exposants ont été multipliés. C'est la règle de $\left(a^3\right)^4$, pas celle d'un produit.`, L`L'exposant est juste, mais il n'y a pas de facteur $2$ : on multiplie les deux puissances, on ne les ajoute pas.`, L`Les exposants s'additionnent, et il n'y a pas de facteur $2$ : on multiplie les deux puissances, on ne les ajoute pas.`], 
                  e: L`$a^3 \times a^4 = (a \times a \times a) \times (a \times a \times a \times a)$ : cela fait 7 facteurs $a$, donc $a^7$. On additionne les exposants, on ne les multiplie pas.` },
                { id: 9, q: L`Combien vaut $\left(10^2\right)^3$ ?`,
                  o: [L`$10^{6}$`, L`$10^{5}$`, L`$10^{8}$`, L`$10^{9}$`],
                  pieges: ['', L`Les exposants ont été additionnés. C'est la règle de $10^2 \times 10^3$.`, L`C'est $2^3 = 8$ qui a servi d'exposant. Ici, $10^2$ est répété trois fois comme facteur.`, L`C'est $3^2 = 9$ qui a servi d'exposant. Ici, $10^2$ est répété trois fois comme facteur.`], 
                  e: L`$\left(10^2\right)^3 = 10^2 \times 10^2 \times 10^2 = 10^{2+2+2} = 10^6$ : cette fois, on multiplie les exposants.` },
                { id: 10, q: L`L'écriture scientifique de $45\,000$ est :`,
                  o: [L`$4{,}5 \times 10^{4}$`, L`$45 \times 10^{3}$`, L`$4{,}5 \times 10^{3}$`, L`$0{,}45 \times 10^{5}$`],
                  pieges: ['', L`Cette écriture vaut bien $45\,000$, mais $45$ n'est pas compris entre 1 et 10.`, L`Ce nombre vaut $4\,500$. Compte les rangs dont la virgule se déplace, pas les zéros.`, L`Cette écriture vaut bien $45\,000$, mais $0{,}45$ est plus petit que 1.`], 
                  e: L`Une écriture scientifique a la forme $a \times 10^n$ avec $1 \leqslant a < 10$. Ici, $45\,000 = 4{,}5 \times 10\,000 = 4{,}5 \times 10^4$. Attention : $45 \times 10^3$ et $0{,}45 \times 10^5$ valent bien $45\,000$, mais ce ne sont pas des écritures scientifiques.` },
                { id: 11, q: L`L'écriture scientifique de $0{,}003\,2$ est :`,
                  o: [L`$3{,}2 \times 10^{-3}$`, L`$3{,}2 \times 10^{3}$`, L`$32 \times 10^{-4}$`, L`$3{,}2 \times 10^{-2}$`],
                  pieges: ['', L`Ce nombre vaut $3\,200$. Pour un nombre plus petit que 1, l'exposant est négatif.`, L`Cette écriture vaut bien $0{,}003\,2$, mais $32$ n'est pas compris entre 1 et 10.`, L`Ce nombre vaut $0{,}032$. Il y a deux zéros après la virgule, mais elle se déplace de trois rangs.`], 
                  e: L`Pour passer de $0{,}003\,2$ à $3{,}2$, on multiplie par $1\,000$ ; on compense en multipliant par $10^{-3}$. Ainsi $0{,}003\,2 = 3{,}2 \times 10^{-3}$.` },
                { id: 12, q: L`Combien vaut $7^0$ ?`,
                  o: [L`$1$`, L`$0$`, L`$7$`, L`On ne peut pas le calculer`],
                  pieges: ['', L`C'est $7 \times 0$. L'exposant ne multiplie pas : il compte des facteurs.`, L`C'est $7^1$. En passant de $7^1$ à $7^0$, on divise encore une fois par 7.`, L`On peut lui donner une valeur : $7^2 = 49$, $7^1 = 7$, et l'on divise par 7 à chaque étape.`], 
                  e: L`Par convention, $a^0 = 1$ pour tout $a \neq 0$. C'est la seule valeur compatible avec les règles : $\dfrac{7^3}{7^3} = 7^{3-3} = 7^0$, et ce quotient vaut évidemment 1.` },
                { id: 13, q: L`On pose 1 grain de riz sur la 1re case d'un échiquier, 2 sur la 2e, 4 sur la 3e, et l'on double à chaque case. Combien de grains sur la 10e case ?`,
                  o: [L`$2^9 = 512$`, L`$2^{10} = 1\,024$`, L`$2 \times 10 = 20$`, L`$10^2 = 100$`],
                  pieges: ['', L`C'est le nombre de grains de la 11e case : la première case porte 1 grain, donc on ne double que 9 fois.`, L`On ajouterait 2 grains à chaque case. Ici, on double : on multiplie par 2.`, L`La base et l'exposant sont échangés : on multiplie par 2 à chaque case, pas par 10.`], 
                  e: L`Sur la case 1, il y a $2^0$ grain ; sur la case 2, $2^1$ ; sur la case 3, $2^2$… et sur la case $n$, $2^{n-1}$. Sur la 10e case : $2^9 = 512$. Sur la 64e : $2^{63}$, soit environ $9{,}2 \times 10^{18}$ grains !` },
          { gen: 'pui.chiffres', horsPlan: true, aide: L`$2 \times 5 = 10$. Combien de fois peux-tu former ce produit avec les facteurs dont tu disposes ? Que reste-t-il ?` },
          { id: 14, horsPlan: true, aide: L`$30 = 3 \times 10$ et $20 = 2 \times 10$. Regroupe les facteurs de chaque nombre en dix paquets égaux.`,
            q: L`On compare $2^{30}$ et $3^{20}$. Quelle réponse est juste et bien justifiée ?`,
            o: [L`$3^{20}$ est le plus grand, car $9^{10} > 8^{10}$.`, L`$3^{20}$ est le plus grand, car $3 > 2$.`, L`$2^{30}$ est le plus grand, car $30 > 20$.`, L`Ils sont égaux, car $2 \times 30 = 3 \times 20$.`],
            pieges: ['', L`C'est bien le plus grand, mais cette raison ne suffit pas : $3 > 2$ aussi dans $3^2$ et $2^5$, et pourtant $9 < 32$.`, L`Un exposant plus grand ne suffit pas : par exemple, $2^3 = 8$ est plus petit que $3^2 = 9$.`, L`$2^{30}$ est un produit de trente facteurs égaux à $2$, et non $2 \times 30$.`],
            e: L`On écrit les deux nombres avec le même exposant : $2^{30} = (2^3)^{10} = 8^{10}$ et $3^{20} = (3^2)^{10} = 9^{10}$. Un produit de dix facteurs égaux à $9$ est plus grand qu'un produit de dix facteurs égaux à $8$.` }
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
          { id: 1, type: 'vf', q: 'Un nombre entier divisible par 2 et par 4 est toujours divisible par 8.', rep: false, e: 'Faux : 12 est divisible par 2 et par 4, mais pas par 8. Un seul contre-exemple suffit.' },
          { id: 2, type: 'vf', q: '1 est un nombre premier.', rep: false, e: "Faux : un nombre premier a exactement deux diviseurs, 1 et lui-même. Or 1 n'en a qu'un." },
          { id: 3, type: 'vf', q: 'La somme de deux nombres impairs est toujours paire.', rep: true, e: L`Vrai : $(2a + 1) + (2b + 1) = 2(a + b + 1)$, qui est un multiple de 2.` },
          { id: 4, type: 'vf', q: L`$\sqrt{9 + 16} = \sqrt{9} + \sqrt{16}$`, rep: false, e: L`Faux : $\sqrt{9 + 16} = \sqrt{25} = 5$, alors que $\sqrt{9} + \sqrt{16} = 3 + 4 = 7$.` },
          { gen: 'ari.partage', horsPlan: true, aide: "Le nombre cherché doit-il diviser les deux nombres de l'énoncé, ou être un multiple des deux ?" },
          { id: 5, horsPlan: true, aide: "Des exemples ne suffisent pas pour prouver « toujours ». Comment écrire trois nombres entiers qui se suivent quand on ne connaît pas le premier ?",
            q: '« La somme de trois nombres entiers qui se suivent est toujours un multiple de 3. » Quel argument le prouve ?',
            o: [L`$n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)$`, L`$1 + 2 + 3 = 6$, $4 + 5 + 6 = 15$ et $7 + 8 + 9 = 24$`, 'Parmi trois nombres entiers qui se suivent, il y a toujours un multiple de 3.', 'On ajoute trois nombres, donc la somme est un multiple de 3.'],
            pieges: ['', "Ces trois exemples sont justes, mais ils ne disent rien des autres cas. On en aurait une infinité à vérifier.", "C'est vrai, mais cela prouve que leur produit est un multiple de 3. Pour la somme, il faut un autre argument.", L`Avec cet argument, $1 + 2 + 4 = 7$ serait aussi un multiple de $3$.`],
            e: L`Si $n$ est le premier, les deux suivants sont $n + 1$ et $n + 2$. Leur somme est $3(n + 1)$ : c'est $3$ fois un nombre entier. La lettre $n$ représente n'importe quel entier : tous les cas sont traités d'un seul coup.` }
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
          { id: 1, type: 'vf', q: L`L'équation $x^2 = 49$ a pour seule solution $7$.`, rep: false, e: L`Faux : $(-7)^2 = 49$ aussi. Cette équation a deux solutions, $7$ et $-7$.` },
          { id: 2, type: 'vf', q: L`Pour tout nombre $x$, $(x + 3)^2 = x^2 + 9$.`, rep: false, e: L`Faux : $(x + 3)^2 = x^2 + 6x + 9$. Contre-exemple : pour $x = 1$, $(1 + 3)^2 = 16$ mais $1^2 + 9 = 10$.` },
          { id: 3, type: 'vf', q: L`$2x \times 3x = 6x$`, rep: false, e: L`Faux : $2x \times 3x = 2 \times 3 \times x \times x = 6x^2$.` },
          { gen: 'eq.carre', horsPlan: true, aide: "Dessine le carré de départ dans le carré agrandi. Note $x$ le côté de départ : comment s'écrivent les deux aires ?" },
          { id: 4, horsPlan: true, aide: L`Développe $3(x + 2)$, puis compare les deux membres de chaque équation.`,
            q: "Laquelle de ces équations n'a aucune solution ?",
            o: [L`$3(x + 2) = 3x + 5$`, L`$3(x + 2) = 3x + 6$`, L`$3(x + 2) = 2x + 6$`, L`$3(x + 2) = 0$`],
            pieges: ['', 'En développant, on trouve la même expression des deux côtés : tous les nombres sont solutions.', L`Elle a une solution : $0$. Avoir $0$ pour solution, ce n'est pas la même chose que n'avoir aucune solution.`, L`Elle a une solution : $-2$, car $-2 + 2 = 0$.`],
            e: L`On développe : $3(x + 2) = 3x + 6$. L'équation $3x + 6 = 3x + 5$ demanderait que $6 = 5$ : c'est faux, quel que soit $x$. Elle n'a donc aucune solution.` }
        ]
      },
      {
        id: 'programmes', titre: 'Programmes de calcul', niveau: '4e et 3e', glyphe: 'programmes',
        lieux: {
          archipel: { nom: 'Île des Recettes', recit: "Les cuisiniers de l'île suivent des recettes de nombres : choisis un nombre, multiplie, ajoute… Et si tu écrivais la recette avec une lettre ?" },
          galaxie: { nom: 'Algora', planete: 'anneaux', recit: "Les robots d'Algora exécutent des programmes de calcul. Prévois leur résultat, puis écris leur formule." }
        },
        items: [
          { gen: 'pc.valeur', poids: 2 }, { gen: 'pc.expression', poids: 2 }, { gen: 'lit.valeur' },
          { gen: 'pc.egalite', horsPlan: true, aide: 'Appelle $x$ le nombre de départ. Qu’obtient-on avec chaque programme ?' },
          { id: 1, horsPlan: true, aide: 'Appelle $x$ le nombre de départ et écris ce que l’on obtient après les trois premières étapes.',
            q: 'On veut qu’un programme de calcul donne toujours le triple du nombre de départ. Il commence ainsi :<ol class="programme"><li>Choisir un nombre.</li><li>Lui ajouter 4.</li><li>Multiplier le résultat par 3.</li></ol>Quelle étape faut-il ajouter à la fin ?',
            o: ['Soustraire 12.', 'Soustraire 4.', 'Soustraire 3.', 'Soustraire le nombre choisi au départ.'],
            pieges: ['', L`Le $4$ ajouté au début a ensuite été multiplié par $3$. Avec $1$, on obtiendrait $(1 + 4) \times 3 - 4 = 11$, et non $3$.`, L`Soustraire $3$ n'annule pas une multiplication par $3$. Avec $1$, on obtiendrait $(1 + 4) \times 3 - 3 = 12$, et non $3$.`, L`On obtiendrait $3(x + 4) - x = 2x + 12$ : ce n'est pas le triple de $x$.`],
            e: L`Après les trois premières étapes, on a $3(x + 4) = 3x + 12$. Pour obtenir $3x$, quel que soit $x$, il faut soustraire $12$.` }
        ]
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
          { gen: 'scr.compteur', horsPlan: true, aide: 'Fais un tableau : une ligne par passage dans la boucle, une colonne pour « i » et une pour « total ».' },
          { gen: 'scr.echange', horsPlan: true, aide: 'Exécute les instructions une par une et note, après chacune, la valeur de toutes les variables.' },
          { id: 1, type: 'vf', q: "Les instructions « mettre score à 5 » et « ajouter 5 à score » ont toujours le même effet.", rep: false, e: L`Faux : « mettre » efface l'ancienne valeur, « ajouter » s'en sert. Si « score » vaut $10$, la première donne $5$ et la seconde $15$.` },
          { id: 2, type: 'vf', q: 'Ce script trace un triangle équilatéral.', fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', 3, [['avancer', 50], ['droite', 60]]]] }, rep: false, e: L`Faux : $60$° est bien l'angle entre deux côtés du triangle, mais le lutin doit tourner de $180 - 60 = 120$ degrés après chaque côté. On le vérifie avec le tour complet : $3 \times 120 = 360$.` },
          { id: 3, type: 'vf', q: 'À la fin de ce script, le lutin a retrouvé sa position et sa direction de départ.', fig: { nom: 'script', s: [['drapeau'], ['repeter', 4, [['avancer', 50], ['droite', 90]]]] }, rep: true, e: L`Vrai : il a fait le tour d'un carré et tourné de $4 \times 90 = 360$ degrés. C'est ce qui permet de répéter ce motif pour tracer une rosace.` },
          { id: 4, type: 'vf', q: "Quand la condition d'un bloc « si… alors » est fausse, le script s'arrête.", rep: false, e: "Faux : seules les instructions placées dans le bloc sont sautées. Le script continue avec l'instruction qui suit le bloc." },
          { id: 5, type: 'vf', q: 'Deux scripts commencent par « quand le drapeau vert est cliqué ». Un clic sur le drapeau les lance tous les deux en même temps.', rep: true, e: "Vrai : chaque script attend le même évènement. C'est ainsi que plusieurs lutins agissent en même temps." },
          { id: 6, type: 'vf', q: 'Ce script simule 100 lancers de pile ou face. À la fin, le lutin dit forcément 50.', fig: { nom: 'script', s: [['drapeau'], ['mettre', 'pile', 0], ['repeter', 100, [['mettre', 'tirage', ['alea', 1, 2]], ['si', ['=', 'tirage', 1], [['ajouter', 'pile', 1]]]]], ['dire', 'pile']] }, rep: false, e: L`Faux : à chaque lancer, la probabilité d'obtenir « pile » est $\dfrac{1}{2}$, mais le nombre de « pile » varie d'une simulation à l'autre. Il est souvent proche de $50$, rarement égal à $50$.` },
          { id: 7, q: "Emma voulait tracer un triangle équilatéral. Quelle correction suffit ?", fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', 3, [['avancer', 50], ['droite', 60]]]] },
            o: ['Remplacer 60 par 120', 'Remplacer 3 par 6', 'Remplacer 60 par 180', 'Remplacer 50 par 60'],
            pieges: ['', "Avec 6 passages, le lutin ferme la figure, mais il trace un hexagone régulier.", L`Avec $180$°, le lutin fait demi-tour après chaque côté : il va et vient sur le même segment.`, "La longueur des côtés change, pas les angles : la figure reste ouverte."],
            e: L`Pour trois côtés, le lutin doit tourner trois fois du même angle et faire un tour complet : $360 \div 3 = 120$ degrés à chaque fois.` },
          { id: 8, q: "Dans la boucle de ce script, on échange les deux instructions. Qu'obtient-on ?", fig: { nom: 'script', s: [['drapeau'], ['stylo'], ['repeter', 4, [['avancer', 50], ['droite', 90]]]] },
            o: ['Un carré de même côté, tracé à un autre endroit', 'Exactement le même carré, au même endroit', 'Une ligne ouverte', 'Rien : le lutin tourne sur place'],
            pieges: ['', "Le lutin tourne avant de tracer son premier côté : il ne part plus dans la même direction.", L`Les quatre côtés et les quatre virages de $90$° sont toujours là : la figure se ferme.`, 'Le lutin avance encore à chaque passage, juste après avoir tourné.'],
            e: L`Le lutin trace toujours quatre côtés de $50$ pas en tournant de $90$° entre deux côtés : c'est un carré. Mais comme il tourne d'abord, le carré est placé autrement.` },
          { id: 9, q: "Un jeu ajoute 1 à « score » à chaque bonne réponse. À la deuxième partie, le score ne repart pas de zéro. Quelle instruction faut-il placer au début du script ?",
            o: ['mettre score à 0', 'ajouter 0 à score', 'dire 0', 'mettre score à 1'],
            pieges: ['', "Ajouter 0 ne change rien : l'ancien score est conservé.", "Le lutin afficherait 0, mais la variable garderait son ancienne valeur.", "Le joueur commencerait la partie avec un point d'avance."],
            e: "Une variable garde sa valeur d'une partie à l'autre. Il faut donc lui donner sa valeur de départ au début du script : c'est l'initialisation." },
          { id: 10, q: "Un script demande un âge, en nombre entier d'années. Quelle condition est vraie pour toutes les personnes de 18 ans ou plus, et seulement pour elles ?",
            o: [L`réponse $> 17$`, L`réponse $> 18$`, L`réponse $= 18$`, L`réponse $< 18$`],
            pieges: ['', L`Pour une personne de 18 ans, « $18 > 18$ » est faux : elle serait oubliée.`, 'Cette condition est vraie à 18 ans, mais fausse à 19 ans, 20 ans, etc.', 'Cette condition est vraie pour les moins de 18 ans.'],
            e: L`Scratch n'a pas de bloc « supérieur ou égal ». Pour un nombre entier, être au moins égal à $18$ revient à être strictement plus grand que $17$.` },
          { id: 11, q: "Où que soit le lutin, quelle instruction le fait toujours monter de 10 pas ?",
            o: ['ajouter 10 à y', 'ajouter 10 à x', 'mettre y à 10', L`ajouter $-10$ à y`],
            pieges: ['', L`$x$ est l'abscisse : le lutin se déplacerait vers la droite.`, L`« Mettre » place le lutin à la hauteur $10$. S'il était plus haut, il descendrait.`, L`Ajouter un nombre négatif à $y$ fait descendre le lutin.`],
            e: L`L'ordonnée $y$ indique la hauteur. L'augmenter de $10$ fait monter le lutin de $10$ pas, quelle que soit sa position.` },
          { id: 12, q: "On veut lancer un dé jusqu'à obtenir un 6. On ne sait pas à l'avance combien de lancers il faudra. Quel bloc convient ?",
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
          { id: 1, type: 'vf', q: L`$18\,\%$ de $50$ et $50\,\%$ de $18$, c'est le même nombre.`, rep: true, e: L`Vrai : $\dfrac{18}{100} \times 50 = \dfrac{50}{100} \times 18 = 9$. Prendre la moitié de $18$ est plus rapide.` },
          { id: 2, type: 'vf', q: 'Une hausse de 10 % suivie d’une baisse de 10 % ramène au prix de départ.', rep: false, e: L`Faux : on multiplie par $1{,}1$ puis par $0{,}9$, soit par $0{,}99$. On perd $1\,\%$ du prix de départ.` },
          { gen: 'prop.retour', horsPlan: true, aide: 'Choisis un prix simple, par exemple 100 €, et suis-le étape par étape.' },
          { id: 3, horsPlan: true, aide: "Choisis une longueur de montée commode, par exemple 30 km, puis calcule la durée de chaque trajet.",
            q: 'Un cycliste monte un col à 10 km/h, puis redescend par la même route à 30 km/h. À quelle vitesse constante aurait-il parcouru la même distance totale dans le même temps ?',
            o: ['15 km/h', '20 km/h', '40 km/h', 'On ne peut pas le savoir sans la longueur de la montée.'],
            pieges: ['', "C'est la moyenne des deux vitesses. Or le cycliste passe trois fois plus de temps à monter qu'à descendre.", 'Les deux vitesses ont été ajoutées. Il ne roule jamais à plus de 30 km/h.', 'Essaie avec deux longueurs différentes : le résultat est le même.'],
            e: L`Avec une montée de $30$ km, il met $3$ h pour monter et $1$ h pour descendre : $60$ km en $4$ h, soit $60 \div 4 = 15$ km/h. Si la montée est deux fois plus longue, la distance et la durée doublent toutes les deux : le résultat ne change pas. On l'appelle souvent « vitesse moyenne du trajet » : c'est la distance totale parcourue divisée par la durée totale, sans tenir compte du sens du déplacement.` }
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
          { id: 1, type: 'vf', q: 'Par une fonction, un même nombre peut avoir deux images différentes.', rep: false, e: L`Faux : une fonction associe à chaque nombre une seule image. En revanche, un nombre peut avoir plusieurs antécédents.` },
          { id: 2, type: 'vf', q: 'Par une fonction, un même nombre peut avoir plusieurs antécédents.', rep: true, e: L`Vrai : par la fonction $x \mapsto x^2$, le nombre $9$ a deux antécédents, $3$ et $-3$.` },
          { id: 3, q: L`Un taxi demande $4$ € de prise en charge, puis $2$ € par kilomètre. La fonction qui donne le prix en fonction de la distance est :`, o: ['affine, mais pas linéaire', 'linéaire', 'ni affine ni linéaire', 'constante'], pieges: ['', L`Une fonction linéaire donnerait $0$ € pour $0$ km. Ici, on paie déjà la prise en charge.`, L`Le prix s'écrit $2x + 4$ : c'est bien la forme $ax + b$ d'une fonction affine.`, L`Avec une fonction constante, le prix ne dépendrait pas de la distance.`], e: L`Pour $x$ kilomètres, le prix est $2x + 4$, de la forme $ax + b$ avec $b \neq 0$. Le prix n'est pas proportionnel à la distance : à $0$ km, on paie déjà $4$ €.` },
          { id: 4, type: 'num', q: L`La fonction $f$ est définie par $f(x) = x^2 - 1$. Calcule $f(-3)$.`, rep: '8', forme: 'entier', pieges: [[-10, L`C'est $-3^2 - 1$. Quand on remplace $x$ par $-3$, on garde des parenthèses : $(-3)^2$ est positif.`], [-7, L`$(-3)^2$ a été remplacé par le double de $-3$. Un carré, c'est un nombre multiplié par lui-même.`], [16, L`C'est $(-3 - 1)^2$. L'exposant ne porte que sur $x$ : on calcule le carré avant de soustraire $1$.`], [9, 'C’est le carré seul. Il reste à soustraire 1.'], [5, L`Le carré a été compté comme un double, sans le signe : $(-3)^2 = (-3) \times (-3)$.`]], e: L`$f(-3) = (-3)^2 - 1 = 9 - 1 = 8$. Attention : $(-3)^2 = 9$, alors que $-3^2 = -9$.` },
          { id: 5, q: L`L'écriture $f(3) = 7$ signifie :`, o: [L`$7$ est l'image de $3$ par $f$`, L`$3$ est l'image de $7$ par $f$`, L`$7$ a pour antécédent $f$`, L`$f$ vaut $\dfrac{7}{3}$`], pieges: ['', L`Les rôles sont échangés : le nombre de départ est entre les parenthèses, l'image est après le signe égal.`, L`$f$ est le nom de la fonction, pas un nombre. L'antécédent de $7$ est ici $3$.`, L`$f(3)$ n'est pas un produit : les parenthèses signifient « image de $3$ par $f$ ».`], e: L`On lit « $f$ de $3$ égale $7$ » : la fonction transforme $3$ en $7$. $7$ est l'image de $3$, et $3$ est un antécédent de $7$.` },
          { id: 6, type: 'vf', q: 'Une fonction affine est toujours linéaire.', rep: false, e: L`Faux : c'est l'inverse. Une fonction linéaire $x \mapsto ax$ est affine (avec $b = 0$), mais $x \mapsto 2x + 1$ est affine sans être linéaire.` },
          { id: 7, type: 'vf', q: "La représentation graphique d'une fonction linéaire passe par l'origine du repère.", rep: true, e: L`Vrai : $f(0) = a \times 0 = 0$, donc le point $(0\,;\,0)$ est sur la droite.` },
          { gen: 'fon.points', horsPlan: true, aide: L`De combien $x$ augmente-t-il entre les deux nombres donnés ? Et de combien varie $f(x)$ ?` },
          { id: 8, horsPlan: true, aide: L`Calcule les images de $1$ et de $2$ par chacune des fonctions.`,
            q: "Quand on double un nombre, son image double toujours. Pour laquelle de ces fonctions est-ce vrai ?",
            o: [L`$f(x) = -3x$`, L`$f(x) = 2x + 1$`, L`$f(x) = x^2$`, L`$f(x) = x + 2$`],
            pieges: ['', L`$f(1) = 3$ et $f(2) = 5$ : l'image n'a pas doublé. Le terme $+ 1$, lui, ne double pas.`, L`$f(1) = 1$ et $f(2) = 4$ : l'image est multipliée par $4$, et non par $2$.`, L`$f(1) = 3$ et $f(2) = 4$ : l'image n'a pas doublé. Ajouter $2$, ce n'est pas doubler.`],
            e: L`Pour tout nombre $x$, l'image de $2x$ est $-3 \times 2x = 2 \times (-3x)$ : c'est le double de l'image de $x$. Toutes les fonctions linéaires ont cette propriété, car elles traduisent une situation de proportionnalité.` }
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
          { gen: 'lec.droite', horsPlan: true, aide: L`Où la droite coupe-t-elle l'axe vertical ? Et de combien $f(x)$ varie-t-il quand $x$ augmente de $1$ ou de $2$ ?` },
          { gen: 'lec.croisement', horsPlan: true, aide: L`Aux points communs des deux courbes, les images $f(x)$ et $g(x)$ sont égales. Où lit-on $x$ ?` },
          { id: 1, trier: true, fig: { nom: 'vignettes', x: 'x', y: 'y', v: ['cercle', 'verticale', 'vagues', 'couchee'] }, q: 'Lequel de ces tracés peut être la courbe d’une fonction ?',
            o: ['Graphique 3', 'Graphique 1', 'Graphique 2', 'Graphique 4'],
            pieges: ['', 'Une droite verticale coupe ce cercle en deux points : un même nombre aurait deux images.', 'Tous les points de ce trait ont la même abscisse : un seul nombre aurait une infinité d’images.', 'Une droite verticale peut couper ce tracé en deux points : un même nombre aurait deux images.'],
            e: 'Par une fonction, chaque nombre a au plus une image. Une droite verticale ne peut donc jamais couper la courbe en deux points : seul le graphique 3 convient. En revanche, une droite horizontale peut couper une courbe plusieurs fois.' },
          { id: 2, fig: { nom: 'barres', cats: ['2025', '2026'], v: [100, 105], pas: 1, ecrit: 5, min: 95, y: 'Nombre d’adhérents' }, q: 'Un club affiche ce diagramme. Entre 2025 et 2026, comment le nombre d’adhérents a-t-il évolué ?',
            o: [L`Il a augmenté de $5\,\%$.`, 'Il a doublé.', L`Il a augmenté de $50\,\%$.`, L`Il a augmenté de $105\,\%$.`],
            pieges: ['', L`La seconde barre est deux fois plus haute, mais l'axe vertical commence à $95$. Lis les nombres, pas la hauteur des barres.`, L`Lis les deux valeurs sur l'axe vertical, puis compare l'augmentation à la valeur de départ.`, L`$105$ est le nombre d'adhérents en 2026, pas l'augmentation.`],
            e: L`On lit $100$ adhérents, puis $105$. L'augmentation est de $5$ adhérents pour $100$ au départ, soit $5\,\%$. L'axe vertical ne commence pas à $0$ : le dessin exagère la différence.` },
          { id: 3, fig: { nom: 'repere', x: { min: 0, max: 60, pas: 10, ecrit: 1, titre: 'Temps (min)' }, y: { min: 0, max: 6, pas: 1, ecrit: 1, titre: 'Distance au départ (km)' }, courbes: [{ p: [[0, 0], [60, 5]], droit: true, t: 'Ana' }, { p: [[20, 0], [50, 6]], droit: true, t: 'Luis', acc: true }] },
            q: 'Ana et Luis suivent la même route depuis le même point de départ. Que se passe-t-il au moment où les deux droites se croisent ?',
            o: ['Luis rattrape Ana.', 'Ana et Luis vont à la même vitesse.', 'Ana et Luis se croisent en sens contraires.', 'Ana et Luis sont partis depuis la même durée.'],
            pieges: ['', 'Une même vitesse se verrait à une même pente. Or la droite de Luis est plus pentue.', 'Les deux distances augmentent : ils avancent tous les deux dans le même sens.', 'Luis est parti 20 minutes après Ana : sa droite commence plus loin sur l’axe du temps.'],
            e: 'Un point commun aux deux droites donne le même instant et la même distance : Ana et Luis sont alors au même endroit de la route. Comme Luis va plus vite, il est en train de rattraper Ana. L’égalité des vitesses, elle, se verrait à des droites parallèles.' },
          { id: 4, q: L`On connaît la courbe d'une fonction $f$. Où lit-on les solutions de l'équation $f(x) = 0$ ?`,
            o: ["Là où la courbe coupe l'axe des abscisses", "Là où la courbe coupe l'axe des ordonnées", "Au point le plus bas de la courbe", "À l'origine du repère"],
            pieges: ['', L`Sur l'axe des ordonnées, l'abscisse est nulle : on y lit $f(0)$, l'image de $0$.`, "Le point le plus bas donne la plus petite valeur de la fonction, qui n'est pas forcément nulle.", "La courbe ne passe pas forcément par l'origine."],
            e: L`On cherche les nombres $x$ dont l'image est $0$, donc les points de la courbe d'ordonnée $0$. Ils sont sur l'axe des abscisses, et ce sont leurs abscisses qui répondent à la question.` },
          { id: 5, q: L`Une droite « descend » de gauche à droite et coupe l'axe des ordonnées au point $(0\,;\,3)$. Elle représente la fonction $x \mapsto ax + b$. Que sait-on de $a$ et de $b$ ?`,
            o: [L`$a < 0$ et $b = 3$`, L`$a > 0$ et $b = 3$`, L`$a = 3$ et $b < 0$`, L`$a < 0$ et $b = -3$`],
            pieges: ['', L`Avec $a > 0$, la droite monterait de gauche à droite.`, L`Tu as échangé les rôles : $a$ indique la pente, et $b$ est l'image de $0$.`, L`Le signe de $a$ ne change pas celui de $b$ : ici, l'image de $0$ est $3$.`],
            e: L`L'image de $0$ est $a \times 0 + b = b$, et on la lit sur l'axe des ordonnées, donc $b = 3$. Quand $x$ augmente, $f(x)$ diminue, donc $a$ est négatif.` },
          { id: 6, type: 'vf', q: 'Une droite horizontale peut couper la courbe d’une fonction en plusieurs points.', rep: true, e: 'Vrai : tous ces points ont la même ordonnée. Le nombre correspondant a alors plusieurs antécédents, ce qui est permis. C’est une droite verticale qui ne peut pas couper la courbe plusieurs fois.' },
          { id: 7, type: 'vf', q: L`La courbe d'une fonction $f$ passe par le point $(4\,;\,0)$. On en déduit que l'image de $0$ est $4$.`, rep: false, e: L`Faux : l'abscisse est le nombre de départ et l'ordonnée est son image. On en déduit que $f(4) = 0$, c'est-à-dire que l'image de $4$ est $0$.` },
          { id: 8, type: 'vf', q: 'Sur un graphique qui donne la distance parcourue en fonction du temps, un segment horizontal montre que l’on avance à vitesse constante.', rep: false, e: 'Faux : le temps passe, mais la distance ne change pas. On est donc à l’arrêt. Une vitesse constante, mais non nulle, donne un segment qui monte régulièrement.' },
          { id: 9, type: 'vf', q: L`Une lecture graphique donne toujours la valeur exacte de l'image d'un nombre.`, rep: false, e: L`Faux : on lit avec la précision du tracé, donc on obtient en général une valeur approchée. Pour une valeur exacte, il faut un calcul, avec l'expression de la fonction. Dans ce jeu, les valeurs demandées tombent juste sur le quadrillage.` },
          { id: 10, type: 'vf', q: L`Si l'on change l'échelle de l'axe des ordonnées, l'image de $3$ par la fonction change.`, rep: false, e: L`Faux : la courbe paraît plus étirée ou plus aplatie, mais les nombres lus sur les axes restent les mêmes. Le dessin change, pas la fonction.` }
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
          { id: 1, type: 'vf', q: L`Dans la série $2$ ; $5$ ; $8$ ; $9$ ; $11$, on remplace $11$ par $100$. La médiane change.`, rep: false, e: L`Faux : la valeur du milieu reste $8$. La moyenne, elle, augmente beaucoup : la médiane est moins sensible aux valeurs extrêmes.` },
          { id: 2, type: 'num', q: L`Un élève a obtenu $12$ et $15$ à deux contrôles de même coefficient. Quelle note doit-il avoir au troisième pour obtenir une moyenne de $14$ ?`, rep: '15', forme: 'libre', pieges: [['14.5', L`C'est la note qui donnerait une moyenne de $14$ avec la seule moyenne des deux premières, $13{,}5$. Or cette moyenne compte pour deux notes.`], [14, L`Avec $14$, la moyenne reste au-dessous de $14$, car les deux premières notes ont une moyenne de $13{,}5$. Il faut compenser.`], [42, 'C’est la somme des trois notes. Il reste à enlever les deux premières.'], ['13.5', 'C’est la moyenne des deux premières notes. On cherche la troisième.'], [16, 'La moyenne serait alors un peu supérieure à 14. Cherche la somme que doivent faire les trois notes.']], e: L`Pour une moyenne de $14$ sur trois notes, la somme doit valoir $3 \times 14 = 42$. Il manque $42 - 12 - 15 = 15$.` },
          { id: 3, type: 'vf', q: "La médiane d'une série est toujours égale à sa moyenne.", rep: false, e: L`Faux : pour la série $1$ ; $2$ ; $9$, la médiane vaut $2$ et la moyenne $4$.` },
          { gen: 'sta.groupes', horsPlan: true, aide: "Une moyenne, c'est un total partagé en parts égales. Reviens aux totaux de points : effectif × moyenne." },
          { id: 4, type: 'num', horsPlan: true, aide: 'Calcule la somme des cinq nombres, puis range-les dans l’ordre croissant. Que sais-tu du troisième ? Et du quatrième ?',
            q: L`Cinq nombres entiers, tous supérieurs ou égaux à $1$, ont pour moyenne $6$ et pour médiane $8$. Quelle est la plus grande valeur que puisse prendre le plus grand d'entre eux ?`, rep: '12', forme: 'entier',
            pieges: [[26, L`C'est ce que l'on trouve avec quatre nombres égaux à $1$. Mais la médiane serait alors $1$, et non $8$.`], [20, L`Un nombre a été oublié : le quatrième. Il vient après la médiane, donc il est au moins égal à $8$.`], [19, L`Avec $1$ ; $1$ ; $1$ ; $8$ ; $19$, la somme est juste, mais la médiane est $1$.`], [11, L`Avec $1$ ; $1$ ; $8$ ; $9$ ; $11$, tout est juste, mais on peut faire mieux : deux nombres peuvent être égaux.`], [10, L`Avec $1$ ; $2$ ; $8$ ; $9$ ; $10$, tout est juste, mais on peut faire mieux : deux nombres peuvent être égaux.`], [30, "C'est la somme des cinq nombres. Il faut en retirer les quatre autres."]],
            e: L`La somme des cinq nombres est $5 \times 6 = 30$. Rangés dans l'ordre, le troisième est $8$, donc le quatrième vaut au moins $8$ et les deux premiers au moins $1$. Pour que le dernier soit le plus grand possible, on prend les plus petites valeurs permises, $1\,;\,1\,;\,8\,;\,8$. Il reste $30 - 18 = 12$.` }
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
          { id: 1, type: 'vf', q: L`La probabilité d'un évènement peut être égale à $1{,}2$.`, rep: false, e: L`Faux : une probabilité est toujours comprise entre $0$ (évènement impossible) et $1$ (évènement certain).` },
          { id: 2, type: 'vf', q: 'Une pièce équilibrée est tombée cinq fois de suite sur pile. Au lancer suivant, elle a plus de chances de tomber sur face.', rep: false, e: L`Faux : la pièce n'a pas de mémoire. Chaque lancer est indépendant des précédents, et la probabilité de face reste $\dfrac{1}{2}$.` },
          { id: 3, q: 'On lance deux pièces équilibrées. Quelle est la probabilité d’obtenir deux fois face ?', o: [L`$\dfrac{1}{4}$`, L`$\dfrac{1}{2}$`, L`$\dfrac{1}{3}$`, L`$\dfrac{3}{4}$`], pieges: ['', L`C'est la probabilité d'obtenir face avec une seule pièce.`, L`Il y a trois résultats (deux faces, deux piles, une de chaque), mais ils n'ont pas les mêmes chances : « une de chaque » arrive de deux façons.`, L`C'est la probabilité d'obtenir au moins une fois pile, l'évènement contraire.`], e: L`Les quatre issues PP, PF, FP et FF sont équiprobables. Une seule est favorable : $\dfrac{1}{4}$.` },
          { gen: 'pro.aumoins', horsPlan: true, aide: "Décris avec des mots l'évènement contraire de « obtenir au moins une boule rouge »." },
          { id: 4, horsPlan: true, aide: 'Imagine un dé bleu et un dé vert. Pour chaque somme, compte les couples (dé bleu ; dé vert) qui la donnent.',
            q: 'On lance deux dés équilibrés à six faces et on ajoute les deux nombres obtenus. Quelle somme a le plus de chances de sortir ?',
            o: ['7', '6', '12', 'Toutes les sommes ont la même probabilité.'],
            pieges: ['', L`Cinq couples donnent $6$, de $(1\,;\,5)$ à $(5\,;\,1)$. Une autre somme en a davantage.`, L`Un seul couple donne $12$, c'est $(6\,;\,6)$. La plus grande somme est aussi l'une des plus rares.`, 'Un seul couple donne 2, alors que cinq couples donnent 6. Les sommes ne sont donc pas équiprobables.'],
            e: L`Il y a $6 \times 6 = 36$ couples équiprobables. Six d'entre eux donnent $7$, car à chaque nombre du premier dé correspond un seul nombre du second, de $(1\,;\,6)$ à $(6\,;\,1)$. Aucune autre somme n'en a autant. La probabilité d'obtenir $7$ est $\dfrac{6}{36} = \dfrac{1}{6}$.` }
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
          { id: 1, fig: 'hauteur',
                  q: L`Sur la figure, la droite en pointillés est :`,
                  o: [L`la hauteur issue de $A$`, L`la médiane issue de $A$`, L`la médiatrice de $[BC]$`, L`la bissectrice de l'angle $\widehat{BAC}$`],
                  pieges: ['', L`Une médiane passe par le milieu du côté opposé. Rien ne l'indique sur la figure.`, L`Une médiatrice coupe le segment en son milieu. Ici, seul l'angle droit est codé.`, L`Une bissectrice partage l'angle en deux angles égaux. Aucun codage ne l'indique ici.`], 
                  e: L`Elle passe par le sommet $A$ et coupe la droite $(BC)$ à angle droit (voir le codage) : c'est une hauteur. Rien n'indique qu'elle passe par le milieu de $[BC]$.` },
                { id: 2, fig: 'mediatrice',
                  q: L`Sur la figure, la droite en pointillés est :`,
                  o: [L`la médiatrice de $[BC]$`, L`la hauteur issue de $A$`, L`la médiane issue de $A$`, L`la bissectrice de l'angle $\widehat{BAC}$`],
                  pieges: ['', L`Une hauteur passe par un sommet. Cette droite ne passe pas par $A$.`, L`Une médiane passe par un sommet. Cette droite passe par le milieu de $[BC]$, mais pas par $A$.`, L`Une bissectrice passe par le sommet de l'angle qu'elle partage. Cette droite ne passe pas par $A$.`], 
                  e: L`Elle coupe $[BC]$ en son milieu et à angle droit (deux codages). Elle ne passe pas par $A$ : ce n'est donc ni une hauteur, ni une médiane.` },
                { id: 3, fig: 'mediane',
                  q: L`Sur la figure, la droite en pointillés est :`,
                  o: [L`la médiane issue de $A$`, L`la hauteur issue de $A$`, L`la médiatrice de $[BC]$`, L`la bissectrice de l'angle $\widehat{BAC}$`],
                  pieges: ['', L`Une hauteur est perpendiculaire au côté opposé. Aucun angle droit n'est codé ici.`, L`Une médiatrice est perpendiculaire au segment. Ici, seul le milieu est codé.`, L`Une bissectrice partage l'angle en deux angles égaux. Le codage porte ici sur les longueurs.`], 
                  e: L`Elle relie le sommet $A$ au milieu du côté opposé (codage des longueurs égales), sans angle droit : c'est une médiane.` },
                { id: 4, fig: 'bissectrice',
                  q: L`Sur la figure, la droite en pointillés est :`,
                  o: [L`la bissectrice de l'angle $\widehat{BAC}$`, L`la médiane issue de $A$`, L`la hauteur issue de $A$`, L`la médiatrice de $[BC]$`],
                  pieges: ['', L`Une médiane passe par le milieu du côté opposé. Le codage porte ici sur les angles, pas sur les longueurs.`, L`Une hauteur est perpendiculaire au côté opposé. Aucun angle droit n'est codé ici.`, L`Une médiatrice est perpendiculaire au segment, en son milieu. Le codage porte ici sur les angles en $A$.`], 
                  e: L`Elle partage l'angle $\widehat{BAC}$ en deux angles de même mesure (codage des arcs) : c'est la bissectrice de cet angle.` },
                { id: 5, q: L`La médiatrice d'un segment $[AB]$ est la droite :`,
                  o: [L`perpendiculaire à $[AB]$ et passant par son milieu`, L`passant par le milieu de $[AB]$`, L`perpendiculaire à $[AB]$`, L`perpendiculaire à $[AB]$ et passant par $A$`],
                  pieges: ['', L`Il manque une condition : une infinité de droites passent par ce milieu. Laquelle choisir ?`, L`Il manque une condition : une infinité de droites sont perpendiculaires à $[AB]$. Par quel point faut-il passer ?`, L`Elle est bien perpendiculaire à $[AB]$, mais elle doit être à égale distance de $A$ et de $B$ : elle ne passe pas par une extrémité.`], 
                  e: L`Il faut les deux conditions à la fois. Une seule ne suffit pas : une infinité de droites passent par le milieu de $[AB]$, et une infinité de droites sont perpendiculaires à $[AB]$.` },
                { id: 6, q: L`Le point $M$ est sur la médiatrice de $[AB]$. On peut affirmer que :`,
                  o: [L`$MA = MB$`, L`$M$ est le milieu de $[AB]$`, L`$MA = AB$`, L`le triangle $MAB$ est rectangle en $M$`],
                  pieges: ['', L`Le milieu est un point de la médiatrice parmi d'autres. $M$ peut être n'importe lequel.`, L`Ce serait vrai pour un triangle équilatéral. La médiatrice compare $MA$ et $MB$, pas $AB$.`, L`L'angle droit est entre la médiatrice et $[AB]$, au milieu du segment, et non en $M$.`], 
                  e: L`Tout point de la médiatrice est à égale distance des deux extrémités du segment : $MA = MB$. Le milieu de $[AB]$ n'est que l'un de ces points.` },
                { id: 7, q: L`Les trois médiatrices d'un triangle se coupent en un point. Ce point est :`,
                  o: [L`le centre du cercle circonscrit au triangle`, L`le centre du cercle inscrit dans le triangle`, L`le centre de gravité du triangle`, L`l'orthocentre du triangle`],
                  pieges: ['', L`C'est le point de concours des bissectrices, à égale distance des trois côtés.`, L`C'est le point de concours des médianes.`, L`C'est le point de concours des hauteurs.`], 
                  e: L`Ce point est sur les trois médiatrices, donc à égale distance des trois sommets : c'est le centre du cercle qui passe par $A$, $B$ et $C$, le cercle circonscrit.` },
                { id: 8, q: L`Les trois hauteurs d'un triangle se coupent en un point appelé :`,
                  o: [L`l'orthocentre`, L`le centre de gravité`, L`le centre du cercle circonscrit`, L`le centre du cercle inscrit`],
                  pieges: ['', L`C'est le point de concours des médianes.`, L`C'est le point de concours des médiatrices, à égale distance des trois sommets.`, L`C'est le point de concours des bissectrices, à égale distance des trois côtés.`], 
                  e: L`C'est l'orthocentre. « Ortho » signifie « droit », comme dans « orthogonal » : les hauteurs sont perpendiculaires aux côtés.` },
                { id: 9, q: L`Les trois médianes d'un triangle se coupent en un point appelé :`,
                  o: [L`le centre de gravité`, L`l'orthocentre`, L`le centre du cercle circonscrit`, L`le centre du cercle inscrit`],
                  pieges: ['', L`C'est le point de concours des hauteurs.`, L`C'est le point de concours des médiatrices, à égale distance des trois sommets.`, L`C'est le point de concours des bissectrices, à égale distance des trois côtés.`], 
                  e: L`C'est le centre de gravité : un triangle découpé dans du carton tient en équilibre sur la pointe d'un crayon placée exactement en ce point.` },
                { id: 10, q: L`Le triangle $ABC$ est rectangle en $A$. Son orthocentre est :`,
                  o: [L`le sommet $A$`, L`le milieu de $[BC]$`, L`un point situé hors du triangle`, L`le centre de gravité du triangle`],
                  pieges: ['', L`C'est le centre du cercle circonscrit, où se coupent les médiatrices. L'orthocentre est le point commun aux hauteurs.`, L`C'est le cas quand le triangle a un angle obtus. Ici, deux côtés sont eux-mêmes des hauteurs.`, L`Le centre de gravité est le point commun aux médianes. L'orthocentre est le point commun aux hauteurs.`], 
                  e: L`La droite $(AB)$ passe par $B$ et est perpendiculaire à $(AC)$ : c'est la hauteur issue de $B$. De même, $(AC)$ est la hauteur issue de $C$. Ces deux hauteurs se coupent en $A$.` },
                { id: 11, q: L`Le pied d'une hauteur peut-il se trouver en dehors du côté opposé ?`,
                  o: [L`Oui, quand le triangle a un angle obtus`, L`Non, jamais`, L`Oui, mais seulement dans un triangle rectangle`, L`Oui, mais seulement dans un triangle équilatéral`],
                  pieges: ['', L`C'est vrai si les trois angles sont aigus. Dessine un triangle très penché, avec un angle obtus.`, L`Dans un triangle rectangle, deux hauteurs sont des côtés : leur pied est un sommet, donc une extrémité du côté.`, L`Dans un triangle équilatéral, chaque hauteur tombe au milieu du côté opposé.`], 
                  e: L`Dans un triangle qui a un angle obtus, les hauteurs issues des deux autres sommets coupent le prolongement du côté opposé : leur pied est en dehors du triangle.` },
                { id: 12, q: L`Dans un triangle équilatéral $ABC$, la hauteur issue de $A$ est aussi :`,
                  o: [L`la médiane issue de $A$, la médiatrice de $[BC]$ et la bissectrice de $\widehat{BAC}$`, L`seulement la médiane issue de $A$`, L`seulement la médiatrice de $[BC]$`, L`aucune autre droite remarquable`],
                  pieges: ['', L`C'est bien la médiane, mais pas seulement : elle est perpendiculaire à $[BC]$ en son milieu.`, L`C'est bien la médiatrice, mais pas seulement : elle passe aussi par le sommet $A$.`, L`Les trois côtés sont égaux : plie le triangle le long de cette hauteur, les deux moitiés se superposent.`], 
                  e: L`Le triangle équilatéral est symétrique par rapport à cette droite : elle passe par $A$, coupe $[BC]$ en son milieu à angle droit et partage l'angle $\widehat{BAC}$ en deux. Les quatre droites sont confondues.` },
          { gen: 'dro.aires', horsPlan: true, aide: L`Compare d'abord les aires des triangles $ABM$ et $ACM$ : ils ont des bases de même longueur. Et leurs hauteurs ?` },
          { id: 13, horsPlan: true, aide: "Que sait-on des distances entre un point de la médiatrice d'un segment et les extrémités de ce segment ?",
            q: L`Dans un triangle $ABC$, les médiatrices de $[AB]$ et de $[BC]$ se coupent en $O$. Quel argument prouve que $O$ est aussi sur la médiatrice de $[AC]$ ?`,
            o: [L`$OA = OB$ et $OB = OC$, donc $OA = OC$.`, L`$O$ est à la même distance des trois côtés.`, 'On le voit sur une figure bien faite.', 'Chaque médiatrice passe par le milieu d’un côté.'],
            pieges: ['', "C'est la propriété du point d'intersection des bissectrices. Une médiatrice donne des distances égales aux sommets, pas aux côtés.", "Une figure aide à deviner la propriété. Elle ne montre qu'un seul triangle, et à l'épaisseur du trait près.", "C'est vrai, mais cela ne suffit pas : trois droites qui passent par les milieux des côtés ne se coupent pas toujours en un même point."],
            e: L`Un point de la médiatrice de $[AB]$ est à la même distance de $A$ et de $B$, donc $OA = OB$. De même, $OB = OC$. Donc $OA = OC$. Le point $O$ est à la même distance de $A$ et de $C$ : il est sur la médiatrice de $[AC]$. C'est ainsi que l'on prouve que les trois médiatrices se coupent en un même point.` }
        ]
      },
      {
        id: 'pythagore', titre: 'Théorème de Pythagore', niveau: '4e', glyphe: 'pythagore',
        lieux: {
          archipel: { nom: "Île de l'Angle Droit", recit: "Ici, chaque sentier tourne à angle droit. Le temple ne s'ouvre qu'à qui sait relier les trois côtés d'un triangle rectangle." },
          galaxie: { nom: 'Orthos', planete: 'anneaux', recit: "Les anneaux d'Orthos se croisent à angle droit. Le portail de la cité n'obéit qu'aux pilotes qui maîtrisent la loi des carrés." }
        },
        items: [{ gen: 'pyth.hyp', poids: 2 }, { gen: 'pyth.cote', poids: 2 }, { gen: 'pyth.reciproque' },
          { id: 1, q: L`Le triangle $ABC$ est rectangle en $A$. Son hypoténuse est :`,
                  o: [L`$[BC]$`, L`$[AB]$`, L`$[AC]$`, L`son plus petit côté`],
                  pieges: ['', L`$[AB]$ a pour extrémité $A$, le sommet de l'angle droit : c'est un côté de l'angle droit.`, L`$[AC]$ a pour extrémité $A$, le sommet de l'angle droit : c'est un côté de l'angle droit.`, L`C'est au contraire le plus long côté, celui qui fait face à l'angle droit.`], 
                  e: L`L'hypoténuse est le côté opposé à l'angle droit. L'angle droit est en $A$, donc l'hypoténuse est $[BC]$ : c'est aussi le plus long côté.` },
                { id: 2, q: L`Le triangle $EFG$ est rectangle en $F$. Quelle égalité est vraie ?`,
                  o: [L`$EG^2 = EF^2 + FG^2$`, L`$EF^2 = EG^2 + FG^2$`, L`$FG^2 = EF^2 + EG^2$`, L`$EG = EF + FG$`],
                  pieges: ['', L`Cette égalité ferait de $[EF]$ l'hypoténuse. Or $[EF]$ touche l'angle droit, en $F$.`, L`Cette égalité ferait de $[FG]$ l'hypoténuse. Or $[FG]$ touche l'angle droit, en $F$.`, L`Le théorème porte sur les carrés des longueurs. Aller tout droit de $E$ à $G$ est plus court que passer par $F$.`], 
                  e: L`L'hypoténuse $[EG]$ est opposée à l'angle droit en $F$ : son carré est égal à la somme des carrés des deux autres côtés. Et surtout pas $EG = EF + FG$ : dans un triangle, un côté est toujours plus court que la somme des deux autres.` },
                { id: 3, q: L`Les côtés de l'angle droit d'un triangle rectangle mesurent 6 cm et 8 cm. Son hypoténuse mesure :`,
                  o: [L`10 cm`, L`14 cm`, L`100 cm`, L`$\sqrt{28}$ cm`],
                  pieges: ['', L`C'est $6 + 8$. Le théorème ajoute les carrés des longueurs, pas les longueurs.`, L`C'est le carré de l'hypoténuse. Il reste à prendre la racine carrée.`, L`C'est $\sqrt{64 - 36}$. Pour l'hypoténuse, on ajoute les carrés : elle doit être plus longue que 8 cm.`], 
                  e: L`$6^2 + 8^2 = 36 + 64 = 100$, donc l'hypoténuse mesure $\sqrt{100} = 10$ cm. On n'additionne pas les longueurs (14), et 100 est le carré de l'hypoténuse, pas sa longueur.` },
                { id: 4, q: L`Un triangle rectangle a une hypoténuse de 13 cm et un côté de 5 cm. Le troisième côté mesure :`,
                  o: [L`12 cm`, L`8 cm`, L`$\sqrt{194}$ cm`, L`144 cm`],
                  pieges: ['', L`C'est $13 - 5$. Le théorème porte sur les carrés des longueurs.`, L`C'est $\sqrt{169 + 25}$. Les 13 cm sont déjà l'hypoténuse : aucun côté ne peut être plus long.`, L`C'est le carré de la longueur cherchée. Il reste à prendre la racine carrée.`], 
                  e: L`Pour un côté de l'angle droit, on soustrait : $13^2 - 5^2 = 169 - 25 = 144$, donc ce côté mesure $\sqrt{144} = 12$ cm. Il est bien plus court que l'hypoténuse.` },
                { id: 5, q: L`Un triangle a des côtés de 8 cm, 15 cm et 17 cm. Que peut-on affirmer ?`,
                  o: [L`Il est rectangle, et l'angle droit fait face au côté de 17 cm`, L`Il n'est pas rectangle, car $8 + 15 \neq 17$`, L`Il est rectangle, et l'angle droit est entre les côtés de 15 cm et de 17 cm`, L`On ne peut rien affirmer sans figure`],
                  pieges: ['', L`Il faut comparer les carrés des longueurs, pas les longueurs.`, L`L'angle droit fait toujours face au plus long côté. Ici, il est donc entre les deux autres.`, L`Les trois longueurs suffisent : on compare $17^2$ à $8^2 + 15^2$.`], 
                  e: L`Le plus long côté mesure 17 cm : $17^2 = 289$ et $8^2 + 15^2 = 64 + 225 = 289$. L'égalité est vérifiée donc, d'après la réciproque du théorème de Pythagore, le triangle est rectangle ; l'angle droit fait face au plus long côté.` },
                { id: 6, q: L`Un triangle a des côtés de 4 cm, 5 cm et 6 cm. Que peut-on affirmer ?`,
                  o: [L`Il n'est pas rectangle`, L`Il est rectangle, car ses côtés sont trois entiers consécutifs, comme 3, 4 et 5`, L`Il est rectangle, et l'angle droit fait face au côté de 6 cm`, L`On ne peut pas conclure`],
                  pieges: ['', L`Le triangle de côtés 3, 4 et 5 est rectangle parce que $9 + 16 = 25$, pas parce que ces nombres se suivent.`, L`Le plus long côté est le bon candidat, mais il faut vérifier l'égalité des carrés. Compare $36$ et $16 + 25$.`, L`Les trois longueurs suffisent : l'égalité des carrés est vraie ou fausse.`], 
                  e: L`On compare le carré du plus long côté à la somme des carrés des deux autres : $6^2 = 36$, mais $4^2 + 5^2 = 16 + 25 = 41$. Pas d'égalité : le triangle n'est pas rectangle (s'il l'était, le théorème de Pythagore donnerait l'égalité).` },
                { id: 7, q: L`Combien vaut $\sqrt{9 + 16}$ ?`,
                  o: [L`$5$`, L`$7$`, L`$25$`, L`$12{,}5$`],
                  pieges: ['', L`C'est $\sqrt{9} + \sqrt{16}$. La racine d'une somme n'est pas la somme des racines.`, L`C'est la somme sous la racine. Il reste à prendre la racine carrée.`, L`C'est la moitié de 25. Prendre la racine carrée, ce n'est pas diviser par 2.`], 
                  e: L`On calcule d'abord sous la racine : $9 + 16 = 25$, et $\sqrt{25} = 5$. Piège classique : $\sqrt{9} + \sqrt{16} = 7$. La racine d'une somme n'est pas la somme des racines. Heureusement : sinon, l'hypoténuse serait égale à la somme des deux autres côtés !` },
                { id: 8, q: L`La diagonale d'un carré de côté 1 m mesure :`,
                  o: [L`$\sqrt{2}$ m, soit environ 1,41 m`, L`2 m`, L`1 m`, L`1,5 m`],
                  pieges: ['', L`C'est la longueur de deux côtés mis bout à bout. La diagonale est un raccourci.`, L`La diagonale est l'hypoténuse d'un triangle rectangle : elle est plus longue qu'un côté.`, L`L'ordre de grandeur est bon, mais $1{,}5^2 = 2{,}25$ alors que le carré de la diagonale vaut 2.`], 
                  e: L`La diagonale coupe le carré en deux triangles rectangles isocèles : $d^2 = 1^2 + 1^2 = 2$, donc $d = \sqrt{2} \approx 1{,}41$ m. Plus long qu'un côté, plus court que deux côtés mis bout à bout.` },
                { id: 9, q: L`Une échelle de 5 m est appuyée contre un mur vertical, son pied posé à 3 m du mur sur un sol horizontal. À quelle hauteur touche-t-elle le mur ?`,
                  o: [L`4 m`, L`2 m`, L`$\sqrt{34}$ m`, L`8 m`],
                  pieges: ['', L`C'est $5 - 3$. Le théorème porte sur les carrés des longueurs.`, L`Les carrés ont été ajoutés. L'échelle est l'hypoténuse : la hauteur ne peut pas dépasser 5 m.`, L`C'est $5 + 3$. La hauteur ne peut pas dépasser la longueur de l'échelle.`], 
                  e: L`Le mur, le sol et l'échelle forment un triangle rectangle dont l'échelle est l'hypoténuse : $h^2 = 5^2 - 3^2 = 25 - 9 = 16$, donc $h = 4$ m. $\sqrt{34} \approx 5{,}8$ m est impossible : ce serait plus haut que la longueur de l'échelle elle-même !` },
                { id: 10, q: L`Parmi ces triangles, lequel est rectangle ? (longueurs des côtés en cm)`,
                  o: [L`9 ; 12 ; 15`, L`2 ; 3 ; 4`, L`5 ; 6 ; 7`, L`1 ; 2 ; 3`],
                  pieges: ['', L`Compare $4^2 = 16$ à $2^2 + 3^2 = 13$. Des nombres qui se suivent ne suffisent pas.`, L`Compare $7^2 = 49$ à $5^2 + 6^2 = 61$. Des nombres qui se suivent ne suffisent pas.`, L`L'égalité $1 + 2 = 3$ porte sur les longueurs, pas sur leurs carrés : les trois points sont alignés.`], 
                  e: L`$15^2 = 225$ et $9^2 + 12^2 = 81 + 144 = 225$ : égalité, il est donc rectangle. Pour les autres, $16 \neq 13$ et $49 \neq 61$ ; quant à 1 ; 2 ; 3, ce n'est même pas un vrai triangle, car $1 + 2 = 3$ : il est aplati.` },
          { gen: 'pyth.espace', horsPlan: true, aide: 'Commence par la diagonale du fond de la boîte. Son carré suffit : inutile de chercher sa valeur exacte.' },
          { id: 11, horsPlan: true, aide: "Imagine que l'angle entre les côtés de 5 cm et de 6 cm soit droit. Quel serait le carré du troisième côté ?",
            q: 'Un triangle a des côtés de 5 cm, 6 cm et 9 cm. Que peut-on dire de l’angle formé par les côtés de 5 cm et de 6 cm ?',
            o: ['Il est obtus.', 'Il est aigu.', 'Il est droit.', 'On ne peut rien dire sans le mesurer.'],
            pieges: ['', L`Si l'angle était aigu, le troisième côté serait plus court qu'avec un angle droit : son carré serait plus petit que $5^2 + 6^2 = 61$. Or $9^2 = 81$.`, L`Avec un angle droit, le carré du troisième côté serait $5^2 + 6^2 = 61$. Or $9^2 = 81$.`, L`Les trois longueurs fixent la forme du triangle, donc ses angles. Compare $9^2$ à $5^2 + 6^2$.`],
            e: L`Avec un angle droit, le carré du troisième côté serait $5^2 + 6^2 = 61$. Ici, ce carré est $9^2 = 81$ : le troisième côté est plus long. Pour éloigner les extrémités des côtés de $5$ cm et de $6$ cm, il a fallu ouvrir l'angle : il est obtus.` }
        ]
      },
      {
        id: 'thales', titre: 'Théorème de Thalès', niveau: '3e', glyphe: 'thales',
        lieux: {
          archipel: { nom: 'Île des Ombres', recit: "On raconte qu'un sage de Milet mesura une pyramide grâce à sa seule ombre. Ses énigmes cachent toutes des droites parallèles… et des rapports égaux." },
          galaxie: { nom: 'Milet-Prime', planete: 'desert', recit: 'Les deux soleils de Milet-Prime projettent des ombres parallèles. Les anciens y ont caché leurs codes dans des rapports de longueurs.' }
        },
        items: [{ gen: 'thales.longueur', poids: 2 }, { gen: 'thales.cote', poids: 2 },
          { id: 1, fig: 'thales',
                  q: L`Sur la figure, $M \in [AB]$, $N \in [AC]$ et $(MN) \parallel (BC)$. Quelle égalité est vraie ?`,
                  o: [L`$\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$`, L`$\dfrac{AM}{MB} = \dfrac{AN}{NC} = \dfrac{MN}{BC}$`, L`$\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{BC}{MN}$`, L`$\dfrac{AB}{AM} = \dfrac{AN}{AC} = \dfrac{BC}{MN}$`],
                  pieges: ['', L`Les deux premiers rapports comparent $AM$ à $MB$. Mais $\dfrac{MN}{BC}$ compare les triangles entiers : il faut $AB$ et $AC$.`, L`Le dernier rapport est à l'envers : le petit triangle doit rester au numérateur partout.`, L`Un seul rapport a le petit triangle au numérateur. Il faut garder le même ordre dans les trois.`], 
                  e: L`Le petit triangle $AMN$ est une réduction du grand triangle $ABC$ : chaque côté du petit, divisé par le côté qui lui correspond dans le grand, donne le même rapport. On écrit les deux triangles dans le même ordre : $\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$.` },
                { id: 2, fig: 'thales',
                  q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = 3$ cm, $AB = 6$ cm et $BC = 8$ cm. Combien mesure $[MN]$ ?`,
                  o: [L`4 cm`, L`16 cm`, L`5 cm`, L`2,25 cm`],
                  pieges: ['', L`La longueur a été multipliée par 2 au lieu d'être divisée. $[MN]$ est dans le petit triangle.`, L`C'est $8 - 3$. Le théorème donne des rapports égaux, pas des différences égales.`, L`C'est $\dfrac{3 \times 6}{8}$. On cherche $MN = 8 \times \dfrac{3}{6}$.`], 
                  e: L`$\dfrac{MN}{BC} = \dfrac{AM}{AB} = \dfrac{3}{6} = \dfrac{1}{2}$ : le petit triangle est deux fois plus petit, donc $MN = \dfrac{8}{2} = 4$ cm.` },
                { id: 3, fig: 'thales',
                  q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = 2$ cm, $AB = 5$ cm et $AN = 3$ cm. Combien mesure $[AC]$ ?`,
                  o: [L`7,5 cm`, L`6 cm`, L`1,2 cm`, L`$\dfrac{10}{3}$ cm`],
                  pieges: ['', L`On a ajouté à $AN$ la différence entre $AB$ et $AM$. Le théorème donne des rapports égaux, pas des écarts égaux.`, L`Le rapport est à l'envers : $AC$ doit être plus grand que $AN$.`, L`C'est $\dfrac{2 \times 5}{3}$. Les longueurs $AM$ et $AN$ sont toutes les deux dans le petit triangle : elles vont au même étage.`], 
                  e: L`$\dfrac{AN}{AC} = \dfrac{AM}{AB} = \dfrac{2}{5}$, donc $AC = \dfrac{5 \times 3}{2} = 7{,}5$ cm. Contrôle rapide : $AC$ doit être plus grand que $AN$.` },
                { id: 4, q: L`Dans un triangle $ABC$, $M \in [AB]$ et $N \in [AC]$. Pour appliquer le théorème de Thalès, il faut savoir que :`,
                  o: [L`$(MN)$ et $(BC)$ sont parallèles`, L`$(MN)$ et $(BC)$ sont perpendiculaires`, L`$M$ est le milieu de $[AB]$`, L`le triangle $ABC$ est rectangle`],
                  pieges: ['', L`Deux droites perpendiculaires se coupent. Pour que $AMN$ soit une réduction de $ABC$, les côtés $[MN]$ et $[BC]$ doivent avoir la même direction.`, L`C'est un cas particulier : le théorème vaut pour toutes les positions de $M$ sur $[AB]$.`, L`Cette hypothèse est celle du théorème de Pythagore.`], 
                  e: L`L'hypothèse clé est le parallélisme de $(MN)$ et $(BC)$. Le triangle n'a pas besoin d'être rectangle (c'est le théorème de Pythagore qui l'exige), et $M$ peut être n'importe où sur $[AB]$.` },
                { id: 5, fig: 'thales',
                  q: L`Sur la figure, $AM = 4$, $AB = 10$, $AN = 6$ et $AC = 15$ (en cm). Les droites $(MN)$ et $(BC)$ sont-elles parallèles ?`,
                  o: [L`Oui, car $\dfrac{AM}{AB} = \dfrac{AN}{AC}$`, L`Non, car $AM \neq AN$`, L`Non, car $10 - 4 \neq 15 - 6$`, L`On ne peut pas savoir sans mesurer les angles`],
                  pieges: ['', L`$AM = AN$ n'est pas nécessaire. Ce sont les rapports qu'il faut comparer.`, L`Ce sont les différences qui ont été comparées. Il faut comparer les rapports.`, L`Les longueurs suffisent : la réciproque du théorème de Thalès utilise les rapports, pas les angles.`], 
                  e: L`$\dfrac{AM}{AB} = \dfrac{4}{10} = 0{,}4$ et $\dfrac{AN}{AC} = \dfrac{6}{15} = 0{,}4$. Les rapports sont égaux et les points sont alignés dans le même ordre : d'après la réciproque du théorème de Thalès, $(MN) \parallel (BC)$.` },
                { id: 6, fig: 'thales-np',
                  q: L`Sur la figure, $AM = 3$, $AB = 9$, $AN = 2$ et $AC = 5$ (en cm). Les droites $(MN)$ et $(BC)$ sont-elles parallèles ?`,
                  o: [L`Non, car $\dfrac{AM}{AB} \neq \dfrac{AN}{AC}$`, L`Oui, car $M$ et $N$ sont sur les côtés du triangle`, L`Oui, car les deux rapports sont inférieurs à 1`, L`On ne peut pas conclure`],
                  pieges: ['', L`Être sur les côtés ne suffit pas : on peut placer $M$ et $N$ n'importe où. Compare les rapports.`, L`Ils sont inférieurs à 1 parce que $M$ et $N$ sont entre les extrémités. Il faut qu'ils soient égaux.`, L`Les quatre longueurs suffisent : on calcule les deux rapports et on les compare.`], 
                  e: L`$\dfrac{AM}{AB} = \dfrac{3}{9} \approx 0{,}33$ et $\dfrac{AN}{AC} = \dfrac{2}{5} = 0{,}4$. Si les droites étaient parallèles, le théorème de Thalès imposerait l'égalité de ces rapports. Elles ne le sont donc pas.` },
                { id: 7, fig: 'papillon',
                  q: L`Sur la figure, $M$, $A$, $B$ sont alignés, ainsi que $N$, $A$, $C$, et $(MN) \parallel (BC)$. On sait que $AM = 2$ cm, $AB = 6$ cm et $BC = 9$ cm. Combien mesure $[MN]$ ?`,
                  o: [L`3 cm`, L`27 cm`, L`4,5 cm`, L`5 cm`],
                  pieges: ['', L`La longueur a été multipliée par 3 au lieu d'être divisée. $AM$ est plus petit que $AB$, donc $MN$ est plus petit que $BC$.`, L`C'est la moitié de 9. Le rapport est $\dfrac{2}{6}$, et non $\dfrac{1}{2}$.`, L`On a enlevé à $BC$ la différence entre $AB$ et $AM$. Le théorème donne des rapports égaux, pas des écarts égaux.`], 
                  e: L`C'est la configuration « papillon » : le théorème s'applique de la même façon. $\dfrac{MN}{BC} = \dfrac{AM}{AB} = \dfrac{2}{6} = \dfrac{1}{3}$, donc $MN = \dfrac{9}{3} = 3$ cm.` },
                { id: 8, fig: 'thales',
                  q: L`Sur la figure, $(MN) \parallel (BC)$, $AM = 4$ cm, $MB = 2$ cm et $BC = 9$ cm. Combien mesure $[MN]$ ?`,
                  o: [L`6 cm`, L`18 cm`, L`4,5 cm`, L`7 cm`],
                  pieges: ['', L`C'est $9 \times \dfrac{4}{2}$. Le théorème compare $AM$ au côté entier $AB$, pas à $MB$.`, L`C'est $9 \times \dfrac{2}{4}$. Le théorème compare $AM$ au côté entier $AB$.`, L`C'est $9 - 2$. Le théorème donne des rapports égaux, pas des différences égales.`], 
                  e: L`Attention : le théorème compare $AM$ à $AB$, pas à $MB$. Ici $AB = 4 + 2 = 6$ cm, donc $\dfrac{MN}{9} = \dfrac{4}{6}$ et $MN = 6$ cm.` },
                { id: 9, q: L`Dans une configuration de Thalès, $\dfrac{AM}{AB} = \dfrac{3}{4}$. Le triangle $AMN$ est alors :`,
                  o: [L`une réduction du triangle $ABC$, de rapport $\dfrac{3}{4}$`, L`un agrandissement du triangle $ABC$, de rapport $\dfrac{4}{3}$`, L`une réduction du triangle $ABC$, de rapport $\dfrac{1}{4}$`, L`un triangle de même aire que $ABC$`],
                  pieges: ['', L`C'est $ABC$ qui est un agrandissement de $AMN$, de rapport $\dfrac{4}{3}$. Ici, on part de $ABC$.`, L`$\dfrac{1}{4}$ est ce qui manque : $MB$ est le quart de $AB$. Mais $AM$ en est les trois quarts.`, L`Les longueurs sont plus petites, donc l'aire aussi. Seuls les angles restent les mêmes.`], 
                  e: L`Toutes les longueurs de $AMN$ s'obtiennent en multipliant celles de $ABC$ par $\dfrac{3}{4}$, un nombre inférieur à 1 : c'est une réduction. C'est $ABC$ qui est un agrandissement de $AMN$, de rapport $\dfrac{4}{3}$.` },
                { id: 10, q: L`Un triangle est une réduction d'un autre triangle, de rapport $\dfrac{1}{2}$. Son aire est :`,
                  o: [L`4 fois plus petite`, L`2 fois plus petite`, L`8 fois plus petite`, L`la même`],
                  pieges: ['', L`Ce sont les longueurs qui sont 2 fois plus petites. L'aire dépend de deux dimensions.`, L`Diviser par 8 convient à un volume, qui a trois dimensions. Une aire en a deux.`, L`Les angles sont conservés, mais pas l'aire : le triangle est plus petit.`], 
                  e: L`Dans une réduction de rapport $k$, les longueurs sont multipliées par $k$ et les aires par $k^2$ : ici, $\left(\dfrac{1}{2}\right)^2 = \dfrac{1}{4}$. Pense à un carré de côté 2 réduit en un carré de côté 1 : son aire passe de 4 à 1.` },
                { id: 11, q: L`Au même instant, un bâton vertical de 1 m projette une ombre de 2 m, et un arbre une ombre de 12 m. Quelle est la hauteur de l'arbre ?`,
                  o: [L`6 m`, L`24 m`, L`11 m`, L`13 m`],
                  pieges: ['', L`L'ombre a été multipliée par 2. Regarde le bâton : l'objet est plus petit que son ombre.`, L`On a enlevé 1 m, l'écart entre le bâton et son ombre. C'est le rapport qui est le même, pas l'écart.`, L`On a ajouté 1 m, l'écart entre le bâton et son ombre. C'est le rapport qui est le même, pas l'écart.`], 
                  e: L`Les rayons du soleil sont parallèles : les deux triangles « objet et ombre » sont proportionnels. Ici, la hauteur vaut la moitié de l'ombre, donc l'arbre mesure $\dfrac{12}{2} = 6$ m. C'est la méthode que la légende prête à Thalès pour mesurer une pyramide.` },
          { gen: 'thales.equation', horsPlan: true, aide: L`Note $x$ la longueur $AM$. Comment s'écrit alors la longueur $AB$ ?` },
          { id: 12, horsPlan: true, aide: "Trace une diagonale du quadrilatère : elle le partage en deux triangles. Que dit Thalès de la droite qui joint les milieux de deux côtés d'un triangle ?",
            q: 'On dessine un quadrilatère quelconque, dont les côtés ne se croisent pas, puis on joint les milieux de ses côtés, dans l’ordre. Quelle figure obtient-on ?',
            o: ['Toujours un parallélogramme', 'Toujours un rectangle', 'Un parallélogramme, mais seulement si la figure de départ en est un', 'Rien de particulier'],
            pieges: ['', "Essaie avec un rectangle : en joignant les milieux de ses côtés, on obtient un losange, qui n'est en général pas un rectangle.", 'Dessine un quadrilatère très irrégulier et joins les milieux : les côtés opposés sont quand même parallèles.', 'Dessine deux ou trois quadrilatères très différents et joins les milieux : une même propriété apparaît à chaque fois.'],
            e: L`Une diagonale partage le quadrilatère en deux triangles. Dans chacun, la droite qui joint les milieux de deux côtés est parallèle à cette diagonale, et le segment obtenu mesure la moitié de celle-ci : c'est Thalès, avec le rapport $\dfrac{1}{2}$. La figure a donc deux côtés opposés parallèles et de même longueur : c'est un parallélogramme.` }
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
          { id: 1, type: 'vf', q: 'Deux rectangles qui ont le même périmètre ont forcément la même aire.', rep: false, e: L`Faux : un rectangle de $5$ cm sur $1$ cm et un carré de $3$ cm de côté ont tous deux un périmètre de $12$ cm, mais leurs aires sont $5$ cm² et $9$ cm².` },
          { id: 2, type: 'vf', q: "Si l'on double toutes les longueurs d'un cube, son volume double.", rep: false, e: L`Faux : les volumes sont multipliés par $k^3 = 2^3 = 8$.` },
          { id: 3, type: 'vf', q: 'Dans une réduction de rapport 0,5, les aires sont divisées par 4.', rep: true, e: L`Vrai : elles sont multipliées par $0{,}5^2 = 0{,}25 = \dfrac{1}{4}$.` },
          { gen: 'agr.cone', horsPlan: true, aide: 'Le liquide forme lui-même un petit cône : c’est une réduction du verre. Que devient un volume dans une réduction ?' },
          { id: 4, horsPlan: true, aide: "Calcule l'aire de chaque terrain. Puis demande-toi ce qui se passe quand on ajoute à un côté du carré ce que l'on retire à l'autre.",
            q: 'Avec 40 m de clôture, on veut entourer un terrain rectangulaire dont l’aire soit la plus grande possible. Quelles dimensions choisir ?',
            o: ['10 m sur 10 m', '12 m sur 8 m', '15 m sur 5 m', "Peu importe : avec la même clôture, l'aire est toujours la même."],
            pieges: ['', L`L'aire serait de $12 \times 8 = 96$ m². On peut faire mieux.`, L`L'aire serait de $15 \times 5 = 75$ m². On peut faire mieux.`, L`Le périmètre est le même, mais pas l'aire : $12 \times 8 = 96$ m² et $15 \times 5 = 75$ m².`],
            e: L`Si l'on allonge de $d$ mètres un côté du carré de $10$ m, l'autre raccourcit d'autant. L'aire devient $(10 + d)(10 - d) = 100 - d^2$ : elle est plus petite que $100$ m² dès que $d$ n'est pas nul. À périmètre égal, c'est donc le carré qui a la plus grande aire.` }
        ]
      },
      {
        id: 'trigonometrie', titre: 'Trigonométrie', niveau: '3e', glyphe: 'trigo',
        lieux: {
          archipel: { nom: 'Île des Angles', recit: "Les falaises de l'île sont trop hautes pour une corde. Ici, on les mesure sans y grimper : un angle, une distance, et le bon rapport fait le reste." },
          galaxie: { nom: 'Trigona', planete: 'glace', recit: 'Personne n’escalade les pics de glace de Trigona. Depuis ton module, un angle et une distance suffisent pour connaître leur hauteur.' }
        },
        items: [
          { gen: 'tri.cotes' }, { gen: 'tri.cosinus', poids: 2 }, { gen: 'tri.rapport' }, { gen: 'tri.choisir' }, { gen: 'tri.longueur', poids: 2 }, { gen: 'tri.diviser', poids: 2 }, { gen: 'tri.angle', poids: 2 },
          { gen: 'tri.pythagore' }, { gen: 'tri.complementaire' }, { gen: 'tri.ordre' }, { gen: 'tri.pente' }, { gen: 'tri.hauteur' },
          { id: 1, type: 'vf', q: "On agrandit un triangle rectangle : toutes ses longueurs sont multipliées par 3. Le cosinus de chacun de ses angles aigus est aussi multiplié par 3.", rep: false,
            e: L`Faux : le côté adjacent et l'hypoténuse sont tous deux multipliés par 3, donc leur quotient ne change pas. Le cosinus dépend de l'angle, pas de la taille du triangle. C'est pour cela qu'une calculatrice donne le cosinus d'un angle sans connaître le triangle.` },
          { id: 2, type: 'vf', q: L`Dans un triangle rectangle, l'angle passe de $30$° à $60$°. Son sinus double.`, rep: false,
            e: L`Faux : $\sin(30°) = 0{,}5$, dont le double est $1$. Mais un sinus ne peut pas valoir $1$ dans un triangle rectangle : le côté opposé serait aussi long que l'hypoténuse. En fait, $\sin(60°) \approx 0{,}87$. Le sinus n'est pas proportionnel à l'angle.` },
          { id: 3, type: 'vf', fig: { nom: 'rectangle', s: ['A', 'B', 'C'], a: 36, r: 0 }, q: L`Dans le triangle $ABC$, rectangle en $A$, on a $\sin(\widehat{ABC}) = \cos(\widehat{ACB})$.`, rep: true,
            e: L`Vrai : ces deux quotients sont égaux à $\dfrac{AC}{BC}$. Le côté $[AC]$ est opposé à l'angle $\widehat{ABC}$, et adjacent à l'angle $\widehat{ACB}$. C'est pour cela que $\sin(30°) = \cos(60°)$.` },
          { id: 4, q: L`En calculant $\cos(\widehat{ABC})$ dans un triangle rectangle en $A$, Lina trouve $1{,}25$. Que peut-on en dire ?`,
            o: ["Il y a une erreur : ce cosinus est forcément plus petit que 1", "C'est possible si l'hypoténuse est très longue", L`L'angle $\widehat{ABC}$ mesure $1{,}25$°`, L`L'angle $\widehat{ABC}$ est plus grand qu'un angle droit`],
            pieges: ['', "Si l'hypoténuse s'allonge, le quotient « adjacent sur hypoténuse » devient plus petit, pas plus grand.", "Le cosinus d'un angle est un quotient de longueurs. Ce n'est pas la mesure de l'angle.", L`L'angle droit est en $A$. Les deux autres angles du triangle sont donc aigus.`],
            e: L`$\cos(\widehat{ABC}) = \dfrac{AB}{BC}$, et l'hypoténuse $[BC]$ est le plus long côté : le quotient est plus petit que 1. Lina l'a sans doute calculé à l'envers : $\dfrac{BC}{AB} = 1{,}25$ donne $\dfrac{AB}{BC} = 0{,}8$.` },
          { id: 5, q: L`On sait que $\cos(60°) = 0{,}5$. Qu'est-ce que cela signifie ?`,
            o: [L`Si un triangle rectangle a un angle de $60$°, le côté adjacent à cet angle mesure la moitié de l'hypoténuse`, L`Si un triangle rectangle a un angle de $60$°, le côté adjacent à cet angle mesure $0{,}5$ cm`, L`Si un triangle rectangle a un angle de $60$°, son autre angle aigu en est la moitié`, L`Si un triangle rectangle a un angle de $60$°, ses deux petits côtés sont égaux`],
            pieges: ['', "Un cosinus n'est pas une longueur : c'est un quotient de deux longueurs, sans unité.", L`L'autre angle mesure bien $30$°, mais le cosinus compare des longueurs, pas des angles.`, L`Les deux petits côtés sont égaux quand les angles aigus mesurent $45$°.`],
            e: L`$\cos(60°)$ est le quotient du côté adjacent par l'hypoténuse. Il vaut $0{,}5$ dans tous les triangles rectangles qui ont un angle de $60$°, petits ou grands : si l'hypoténuse mesure $10$ cm, le côté adjacent mesure $5$ cm.` },
          { id: 6, q: L`Dans un triangle $ABC$, quand peut-on écrire $\cos(\widehat{ABC}) = \dfrac{AB}{BC}$ ?`,
            o: [L`Quand le triangle est rectangle en $A$`, 'Dans tous les triangles', L`Quand le triangle est rectangle en $B$`, L`Quand le triangle est rectangle en $C$`],
            pieges: ['', "Le côté adjacent et l'hypoténuse n'existent que dans un triangle rectangle. Cherche où doit être l'angle droit.", L`Si l'angle droit est en $B$, l'angle $\widehat{ABC}$ mesure $90$° : ce n'est plus un angle aigu.`, L`Si l'angle droit est en $C$, l'hypoténuse est $[AB]$ : le quotient serait $\dfrac{BC}{AB}$.`],
            e: L`Dans ce quotient, $BC$ joue le rôle de l'hypoténuse. L'angle droit doit donc lui faire face : il est en $A$. Avant d'écrire un cosinus, un sinus ou une tangente, on cite toujours le triangle rectangle utilisé.` },
          { id: 7, q: "On connaît les longueurs de deux côtés d'un triangle rectangle et on cherche la troisième. Quel outil est le plus direct ?",
            o: ['Le théorème de Pythagore', 'Le cosinus', 'Le théorème de Thalès', "La somme des angles d'un triangle"],
            pieges: ['', "On pourrait calculer un angle, puis la longueur. Mais ce détour oblige à arrondir : une égalité entre les trois longueurs suffit.", 'Il faudrait deux droites parallèles et un second triangle.', 'Elle ne donne que des angles, jamais de longueur.'],
            e: "Le théorème de Pythagore relie les trois longueurs d'un triangle rectangle. Le cosinus, le sinus et la tangente relient deux longueurs et un angle : on les utilise quand un angle est connu ou cherché." },
          { id: 8, q: L`Un triangle rectangle a un angle de $45$°. Que vaut la tangente de cet angle ?`,
            o: ['1', '0,5', '45', 'On ne peut pas savoir sans connaître les longueurs'],
            pieges: ['', L`$45$° est la moitié de $90$°, mais la tangente n'est pas proportionnelle à l'angle. Dessine le triangle : que dire de ses petits côtés ?`, L`$45$ est la mesure de l'angle en degrés. La tangente est un quotient de longueurs.`, "Le quotient ne dépend pas de la taille du triangle. Dessine-le : il a une propriété particulière."],
            e: L`L'autre angle aigu mesure aussi $45$° : le triangle est isocèle. Le côté opposé et le côté adjacent ont la même longueur, donc leur quotient vaut $1$.` },
          { id: 9, q: L`Une échelle de $4$ m est posée contre un mur vertical. Elle fait un angle de $75$° avec le sol. Sans calculatrice, quelle hauteur est plausible ?`,
            o: ['Un peu moins de 4 m', 'Un peu plus de 4 m', 'Environ 2 m', 'Environ 1 m'],
            pieges: ['', "L'échelle est l'hypoténuse du triangle rectangle : elle est plus longue que la hauteur atteinte.", L`Une échelle qui monte à la moitié de sa longueur fait un angle de $30$° avec le sol, puisque $\sin(30°) = 0{,}5$. Celle-ci est bien plus raide.`, "C'est plutôt la distance entre le mur et le pied de l'échelle."],
            e: L`Avec un angle de $75$°, l'échelle est presque verticale : la hauteur est un peu plus petite que sa longueur. Le calcul le confirme : $4 \times \sin(75°) \approx 4 \times 0{,}97 = 3{,}88$ m. Prévoir un ordre de grandeur permet de repérer une erreur de touche.` },
          { id: 10, q: L`Avec sa calculatrice, Nino calcule le cosinus de $60$° et lit environ $-0{,}95$. Que s'est-il passé ?`,
            o: ["Sa calculatrice n'est pas réglée en degrés", "Rien d'anormal : c'est la bonne valeur", 'Il suffit de retirer le signe moins', L`Un angle de $60$° est trop grand pour avoir un cosinus`],
            pieges: ['', "Dans un triangle rectangle, un cosinus est un quotient de longueurs : il ne peut pas être négatif.", L`$0{,}95$ ne convient pas non plus : $\cos(60°) = 0{,}5$.`, L`Tous les angles aigus ont un cosinus, et $60$° est un angle aigu.`],
            e: L`Elle est réglée en radians, une autre unité d'angle que tu découvriras au lycée. Avant un exercice, teste-la : en degrés, elle doit afficher $0{,}5$ pour le cosinus de $60$.` },
          { id: 11, q: L`On sait que $\cos(\widehat{ABC}) = 0{,}3$. Avec une calculatrice réglée en degrés, comment obtenir la mesure de l'angle $\widehat{ABC}$ ?`,
            o: [L`Avec la touche $\arccos$ (ou $\cos^{-1}$) appliquée à $0{,}3$`, L`Avec la touche $\cos$ appliquée à $0{,}3$`, L`En calculant $\dfrac{1}{\cos(0{,}3)}$`, L`En calculant $0{,}3 \times 90$`],
            pieges: ['', L`On obtiendrait le cosinus d'un angle de $0{,}3$°. Or $0{,}3$ est déjà le cosinus : on cherche l'angle.`, L`Sur la touche, l'exposant $-1$ ne veut pas dire « inverse du nombre » : il signale que l'on revient du cosinus à l'angle.`, "Le cosinus n'est pas proportionnel à l'angle, et il diminue quand l'angle augmente."],
            e: L`La touche $\cos$ part d'un angle et donne un quotient. La touche $\arccos$ fait le chemin inverse : c'est comme chercher un antécédent de $0{,}3$. On trouve $\widehat{ABC} \approx 73$°, un grand angle aigu, ce qui est cohérent avec un petit cosinus.` },
          { gen: 'tri.identite', horsPlan: true, aide: "Dessine un triangle rectangle qui convient. Tu peux choisir sa taille : seuls les quotients comptent. Quel théorème donne le côté qui manque ?" },
          { gen: 'tri.roue', horsPlan: true, aide: "De quel angle la roue a-t-elle tourné ? Place la nacelle, puis trace un triangle rectangle dont le rayon est l'hypoténuse et dont un côté est vertical." },
          { gen: 'tri.aire', horsPlan: true, aide: "Une aire de triangle demande une hauteur. Trace-la : dans quel triangle rectangle est-elle un côté ?" },
          { gen: 'tri.visees', horsPlan: true, aide: L`Que peux-tu dire du triangle $BHS$, avec son angle de $45$° ? Note $h$ la hauteur et exprime $AH$ en fonction de $h$.` },
          { id: 12, horsPlan: true, fig: { nom: 'cercle', a: 50 }, aide: L`Le rayon $[OM]$ mesure $1$. Dans quel triangle rectangle est-il l'hypoténuse ?`,
            q: L`Dans un repère orthonormé d'origine $O$, on trace le cercle de centre $O$ et de rayon $1$. Sur la figure, $M$ est un point de ce cercle et le rayon $[OM]$ forme un angle de $50$° avec l'axe horizontal. Quelles sont les coordonnées de $M$ ?`,
            o: [L`Abscisse $\cos(50°)$, ordonnée $\sin(50°)$`, L`Abscisse $\sin(50°)$, ordonnée $\cos(50°)$`, L`Abscisse $\cos(50°)$, ordonnée $\tan(50°)$`, L`Abscisse $1$, ordonnée $50$`],
            pieges: ['', "Les deux coordonnées sont échangées. L'abscisse se lit sur l'axe horizontal : c'est le côté adjacent à l'angle.", L`La tangente de $50$° est plus grande que $1$, alors que $M$ est à moins de $1$ de l'axe horizontal.`, L`$1$ est la distance $OM$ et $50$ la mesure de l'angle. L'ordonnée de $M$ se lit sur l'axe vertical.`],
            e: L`Le rayon est l'hypoténuse d'un triangle rectangle. Comme elle mesure $1$, le côté adjacent mesure $1 \times \cos(50°)$ : c'est l'abscisse de $M$. Le côté opposé mesure $1 \times \sin(50°)$ : c'est son ordonnée. Au lycée, c'est ainsi que l'on définit le cosinus et le sinus d'un angle quelconque, même obtus.` },
          { id: 13, horsPlan: true, aide: L`Écris $\cos(\widehat{B})$ et $\sin(\widehat{B})$ avec les longueurs $AB$, $AC$ et $BC$, puis calcule la somme de leurs carrés.`,
            q: L`Dans tout triangle $ABC$ rectangle en $A$, la somme des carrés du cosinus et du sinus de l'angle $\widehat{B}$ est égale à $1$. Quel argument le prouve ?`,
            o: [L`On divise par $BC^2$ chaque terme de l'égalité de Pythagore`, L`Le cosinus et le sinus ont pour somme $1$ : il suffit d'élever au carré`, "On l'a vérifié à la calculatrice pour dix angles différents", L`Les deux angles aigus du triangle ont pour somme $90$°`],
            pieges: ['', L`Cette somme n'est pas égale à $1$ : pour $60$°, on trouve environ $0{,}5 + 0{,}87 = 1{,}37$. De plus, le carré d'une somme n'est pas la somme des carrés.`, "Des exemples rendent la propriété crédible, mais ne la prouvent pas pour tous les angles.", "C'est vrai, mais cela porte sur les angles. Il faut une égalité entre les longueurs."],
            e: L`En divisant l'égalité de Pythagore par $BC^2$, on obtient $\left(\dfrac{AB}{BC}\right)^2 + \left(\dfrac{AC}{BC}\right)^2 = 1$. Or $\dfrac{AB}{BC} = \cos(\widehat{B})$ et $\dfrac{AC}{BC} = \sin(\widehat{B})$. Cette égalité, valable pour tout angle aigu, est le théorème de Pythagore écrit autrement.` },
          { id: 14, horsPlan: true, aide: L`Dessine un triangle équilatéral de côté $2$ et trace une hauteur. Que mesurent les angles et les côtés des deux moitiés ?`,
            q: L`Quelle est la valeur exacte de $\sin(60°)$ ?`,
            o: [L`$\dfrac{\sqrt{3}}{2}$`, L`$0{,}87$`, L`$\dfrac{2}{3}$`, L`$\sqrt{3}$`],
            pieges: ['', L`C'est une valeur approchée au centième. La valeur exacte s'écrit avec une racine carrée.`, L`$60$° représente les deux tiers d'un angle droit, mais le sinus n'est pas proportionnel à l'angle.`, L`$\sqrt{3}$ est plus grand que $1$ : c'est la hauteur du triangle de côté $2$. Il reste à la diviser par l'hypoténuse.`],
            e: L`Une hauteur partage un triangle équilatéral de côté $2$ en deux triangles rectangles. L'hypoténuse mesure $2$, un côté mesure $1$ et le carré de la hauteur vaut $2^2 - 1^2 = 3$. La hauteur mesure donc $\sqrt{3}$ ; elle est en face d'un angle de $60$°, d'où $\sin(60°) = \dfrac{\sqrt{3}}{2}$.` }
        ]
      },
      { id: 'transformations', titre: 'Transformations', niveau: '3e', glyphe: 'transformations',
        lieux: {
          archipel: { nom: 'Île des Reflets', recit: 'Le lagon renvoie chaque palmier, chaque voile, chaque étoile. Mais certaines images ne sont pas des reflets : elles ont glissé, ou tourné. À toi de les démasquer.' },
          galaxie: { nom: 'Symétra', planete: 'anneaux', recit: 'Les satellites de Symétra tournent, glissent et se répondent comme dans un miroir. Retrouve qui est l’image de qui.' }
        },
        items: [
          { gen: 'tra.image', poids: 4 }, { gen: 'tra.reconnaitre', poids: 2 }, { gen: 'tra.coordonnees' }, { gen: 'tra.mesure' }, { gen: 'tra.rotation', poids: 2 },
          { gen: 'tra.homothetie', horsPlan: true, aide: 'Une homothétie agrandit ou réduit la figure. Que devient une longueur ? Et une aire ?' },
          { id: 1, q: L`$A$ et $B$ sont deux points distincts, symétriques par rapport au point $O$. Laquelle de ces affirmations est vraie ?`,
            o: [L`$O$ est le milieu de $[AB]$.`, L`$A$ est le milieu de $[OB]$.`, L`$OA = 2 \times OB$`, L`Le triangle $OAB$ est rectangle en $O$.`],
            pieges: ['', L`C'est $O$, le centre de symétrie, qui est au milieu, pas un des deux points.`, L`Une symétrie conserve les longueurs : $O$ est à la même distance de $A$ et de $B$.`, L`Les points $A$, $O$ et $B$ sont alignés : ils ne forment pas un triangle.`], 
                  e: L`Par une symétrie de centre $O$, $O$ est le milieu du segment qui joint un point à son image.` },
          { id: 2, q: L`$A$ et $B$ sont deux points distincts, symétriques par rapport à la droite $(d)$. Que représente $(d)$ pour le segment $[AB]$ ?`,
            o: ['Sa médiatrice', 'Une droite parallèle à ce segment', 'Une médiane', 'Une droite passant par une de ses extrémités'],
            pieges: ['', L`Elle le coupe à angle droit. Si l'on plie la feuille le long de $(d)$, le point $A$ vient sur $B$.`, L`Une médiane relie un sommet d'un triangle au milieu du côté opposé. Ici, il n'y a pas de triangle.`, L`Les points $A$ et $B$ sont de part et d'autre de $(d)$, à la même distance : elle passe entre les deux.`], 
                  e: L`La droite $(d)$ coupe $[AB]$ en son milieu et à angle droit : c'est sa médiatrice.` },
          { id: 3, q: 'Laquelle de ces figures a toujours un centre de symétrie ?',
            o: ['Un parallélogramme', 'Un triangle équilatéral', 'Un trapèze isocèle', 'Un triangle isocèle'],
            pieges: ['', L`Il a trois axes de symétrie, mais pas de centre : après un demi-tour, il pointe vers le bas.`, L`Il a un axe de symétrie, mais pas de centre : après un demi-tour, la grande base passe en haut.`, L`Il a un axe de symétrie, mais pas de centre : après un demi-tour, il pointe vers le bas.`], 
                  e: 'Les diagonales d’un parallélogramme se coupent en leur milieu : ce point est son centre de symétrie. Un triangle n’en a jamais, même équilatéral.' },
          { id: 4, q: 'Combien d’axes de symétrie possède un rectangle qui n’est pas un carré ?', o: ['2', '4', '1', '0'],
            pieges: ['', L`Les diagonales ont été comptées. Plie une feuille le long d'une diagonale : les bords ne se superposent pas.`, L`Il y en a un dans chaque direction : on peut plier dans la longueur ou dans la largeur.`, L`Plie une feuille en deux, bord contre bord : les deux moitiés se superposent.`], e: 'Il en a deux : les médiatrices de ses côtés. Ses diagonales ne sont pas des axes de symétrie ; elles le sont seulement pour un carré ou un losange.' },
          { id: 5, type: 'vf', q: 'Par une symétrie centrale, l’image d’une droite est toujours une droite qui lui est parallèle.', rep: true, e: 'Vrai : c’est une propriété de la symétrie centrale. Si la droite passe par le centre, elle est sa propre image.' },
          { id: 6, type: 'vf', q: L`La translation qui transforme $A$ en $B$ transforme $C$ en $D$. Si $A$, $B$ et $C$ ne sont pas alignés, alors $ABCD$ est un parallélogramme.`, rep: false,
            e: L`Faux : c'est $ABDC$ qui est un parallélogramme. $[AB]$ et $[CD]$ sont parallèles, de même longueur et parcourus dans le même sens : $D$ est donc relié à $B$, et non à $A$.` },
          { id: 7, type: 'vf', horsPlan: true, aide: 'Fais l’essai avec un carré de 1 cm de côté.', q: L`Par une homothétie de rapport $3$, l'aire d'une figure est multipliée par 3.`, rep: false, e: L`Faux : les longueurs sont multipliées par 3, donc l'aire est multipliée par $3^2 = 9$.` }
        ]
      }
    ]
  }
];

/* Ouvrir un monde à une date (AAAA-MM-JJ), ou true pour l'ouvrir tout de suite. */
const OUVERTURE = { nombres: true, litteral: true, proportions: true, hasard: true, geometrie: true };

/* Plan du brevet blanc : 9 questions, comme la partie 1 de l'épreuve.
   Chaque case pioche dans une liste d'étapes (ou de générateurs, en une ou plusieurs listes : chacune a la même chance qu'une étape).
   ou : une fois sur deux, au hasard, une autre case prend sa place (Thalès, une épreuve sur deux).
   Trois cases de proportions, fonctions et données : les sujets de 2026 leur donnent deux à cinq questions sur huit ou neuf.
   Jamais de vrai ou faux : la partie 1 n'en pose pas.
   Trigonométrie : seul le cosinus figure dans la liste des automatismes, donc dans la partie 1. */
const PLAN_BREVET = [
  { nom: 'Fractions et nombres relatifs', etapes: ['fractions', 'relatifs'] },
  { nom: 'Puissances, racines et arithmétique', etapes: ['puissances', 'arithmetique'] },
  { nom: 'Calcul littéral', gens: ['lit.reduire', 'lit.developper', 'lit.double', 'lit.identite', 'lit.factoriser', 'lit.traduire', 'pc.expression'] },
  { nom: 'Équation', gens: ['eq.lineaire', 'eq.probleme'] },
  { nom: 'Proportionnalité et pourcentages', etapes: ['pourcentages'] },
  { nom: 'Fonctions et graphiques', etapes: ['fonctions', 'graphiques'] },
  { nom: 'Statistiques et probabilités', etapes: ['statistiques', 'probabilites'] },
  { nom: "Géométrie ou suite d'instructions", etapes: ['pythagore', 'droites', 'agrandissements', 'transformations'], gens: [['scr.polygone', 'scr.figure', 'scr.deplacement', 'pc.valeur'], ['tri.cosinus']] },
  { nom: 'Thalès', etapes: ['thales'], ou: { nom: 'Nombres et calculs', etapes: ['fractions', 'relatifs', 'puissances', 'arithmetique'] } }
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
    indiceMonde: 'Touche une île ou la bouteille à la mer.',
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
    message: 'Bouteille à la mer', messageOuvrir: 'Ouvrir la bouteille',
    messageRecit: "Une bouteille flotte près du rivage. À l'intérieur, une question de Lina, onze ans, qui habite un phare. Elle ne veut pas seulement la réponse : elle veut comprendre.",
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
    indiceMonde: 'Touche une planète ou le signal de la Terre.',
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
    message: 'Signal de la Terre', messageOuvrir: 'Écouter le signal',
    messageRecit: "Un signal faible arrive de la Terre. C'est une question de Lina, onze ans, qui habite un phare. Elle ne veut pas seulement la réponse : elle veut comprendre.",
    grades: { admis: "Cadet de l'espace", ab: 'Pilote', b: 'Lieutenant', tb: 'Commandant', tbf: 'Amiral galactique' }, nomChamp: 'Ton indicatif de pilote (facultatif)'
  }
};
