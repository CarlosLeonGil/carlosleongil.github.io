/* ===================== La Route du Brevet · mode Raisonnement : les situations =====================
   Une situation par monde : une question ouverte de Lina, onze ans, qui habite un phare. L'élève la résout
   comme un exercice de la partie 2 du brevet (rédaction, calculatrice permise), en cinq étapes, puis il
   explique sa réponse à Lina sans mot savant.
   Le jeu vérifie les résultats et les choix, jamais la rédaction : c'est l'élève qui relit sa copie.

   Format d'une situation (textes : même mise en forme que les questions, « $…$ » pour le LaTeX) :
     id, monde, titre, notions
     enonce [phrases], question       ce que l'élève a sous les yeux d'un bout à l'autre
     pari { o: 4 réponses qui couvrent tous les cas, juste: rang, retour }
     comprendre [{ id, q, o: [[réponse, retour, 1 si juste], …] }]
     lecture                          une question de plus, posée quand le dessin est terminé
     demarches [{ id, ok, t, s, f, aides }]   quatre démarches, dont deux valables (ok: 1, avec trois indices)
     propriete                        (facultatif) propriété hors programme, donnée au moment de rédiger, comme dans un sujet
     hypothese                        (facultatif) ce que l'énoncé ne dit pas et que l'élève peut supposer, rappelé au même moment
     amorces [débuts de phrase], symboles
     resultats [{ id, type: 'nombre' | 'choix' | 'liste' | 'proba', label, o, unites, quand(r) }]
     verdict(r)                       [[ton, texte, copie], …] ; ton : 1 juste, 0 à revoir, 2 neutre ;
                                      copie (facultatif) : rang de celle qui fait la même erreur
     copies [{ nom, l: lignes, err: rang de la première ligne fausse, juste: retour sur les lignes d'avant, e }]
     classique                        rang de la copie dont l'erreur est la plus répandue, montrée à qui ne veut pas chercher
     lina [{ q, bon, conseil }]       cinq questions sur la copie ; bon : ce qu'une réponse complète doit dire
     modeles { id de démarche: { t, l: [[rubrique, texte], …] } }
     feynman { q, interdits: [[mot, motif]], exemple }   motif : appliqué au texte sans accents ni majuscules
     etsi { q, consigne, bilan }      variation à manipuler
     histoire { t, p: [paragraphes], source }
   Le dessin à manipuler, l'illustration et la variation de chaque situation sont dans ateliers.js, sous le même id.
   Contrôles : t_situations.mjs vérifie la forme et refait chaque calcul par une autre voie. */
/* Plus petit diviseur de v, à part 1. */
const petitDiviseur = v => { for (let k = 2; k * k <= v; k++) if (v % k === 0) return k; return v; };
const euler = (n, c = 41) => n * n + n + c;
const milliers = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const proche = (x, y, marge = .01) => Math.abs(x - y) <= marge * Math.abs(y);

const RAISONNEMENTS = [
  /* ==================================================================================== NOMBRES */
  {
    id: 'milliard', monde: 'nombres', titre: "Compter jusqu'à un milliard", notions: 'grands nombres, durées, conversions',
    enonce: [
      "Lina veut compter à voix haute, de 1 jusqu'à un milliard.",
      "Elle dit un nombre par seconde. Elle ne s'arrête jamais, ni pour manger, ni pour dormir."
    ],
    question: 'Combien de temps lui faudra-t-il ?',
    pari: {
      o: ["Moins d'un mois", 'Entre un mois et dix ans', 'Entre dix ans et cent ans', 'Plus de cent ans'], juste: 2,
      retour: "Il faut presque 32 ans. Notre intuition range « mille, million, milliard » comme trois marches égales. En réalité, un million de secondes dure moins de douze jours, et un milliard mille fois plus."
    },
    comprendre: [
      { id: 'mot', q: 'Combien de millions y a-t-il dans un milliard ?', o: [
        ['Dix', "Le nombre dix millions s'écrit 10 000 000, avec sept zéros. Un milliard en a neuf."],
        ['Cent', "Le nombre cent millions s'écrit 100 000 000, avec huit zéros. Un milliard en a neuf."],
        ['Mille', L`Oui : mille millions, c'est-à-dire $1\,000\,000\,000$, ou $10^9$.`, 1]] },
      { id: 'modele', q: 'Un nombre par seconde, sans jamais dormir : est-ce réaliste ?', o: [
        ["Oui, l'énoncé décrit ce qui se passera.", "Essaie de dire 873 562 419 en une seconde. Et personne ne tient un mois sans dormir."],
        ['Non, mais cela permet de faire un premier calcul.', "Oui. On simplifie la réalité pour pouvoir calculer : c'est un modèle. Il donne ici une durée plus courte que la vraie, car il faut plusieurs secondes pour prononcer un grand nombre.", 1],
        ["Non, donc le calcul n'apprendrait rien.", "Il apprend au contraire beaucoup : si le compte est déjà interminable sans jamais dormir, il l'est plus encore avec des nuits de sommeil."]] }
    ],
    lecture: { id: 'lecture', q: 'Pourquoi faut-il diviser à chaque flèche, et non multiplier ?', o: [
      ['Parce que chaque unité est plus grande que la précédente : il en faut moins.', 'Oui. Plus on mesure avec une grande unité, plus le nombre est petit.', 1],
      ['Parce que la durée diminue à chaque flèche.', "La durée ne change pas : elle est seulement exprimée dans une autre unité."],
      ['Parce que le nombre de départ est très grand.', "La taille du nombre n'y est pour rien : pour convertir 90 minutes en heures, on divise aussi."]] },
    demarches: [
      { id: 'chaine', ok: 1, t: "Convertir d'unité en unité", s: 'Des secondes aux minutes, aux heures, aux jours, puis aux années.',
        f: "Bon choix. Écris l'unité après chaque nombre : c'est ton garde-fou.",
        aides: ['À un nombre par seconde, combien de secondes faut-il en tout ?', 'Divise par 60 pour obtenir des minutes, puis encore par 60 pour obtenir des heures.', 'Divise ensuite par 24, puis par 365. Que mesure le dernier nombre ?'] },
      { id: 'dix', t: "Partir d'un million, puis multiplier par 10", s: 'Un million de secondes dure environ 11,6 jours. Donc un milliard…',
        f: "Passer par le million est une bonne idée, mais un milliard vaut mille millions, et non dix. Avec 1 000 à la place de 10, cette démarche serait juste." },
      { id: 'annee', ok: 1, t: "Compter les secondes d'une année, puis diviser", s: L`$60 \times 60 \times 24 \times 365 = \dots$`,
        f: "Bon choix : il ne restera qu'une division à faire.",
        aides: ['Combien de secondes dans une heure ? Et dans un jour ?', "Multiplie les secondes d'un jour par 365.", 'Combien de fois une année entière tient-elle dans un milliard de secondes ?'] },
      { id: 'essai', t: 'Compter pendant une minute, puis deviner', s: "En une minute, j'arrive à 60. Un milliard, c'est donc très long.",
        f: "Essaie tout de même : c'est un bon moyen de sentir le rythme. Mais « très long » ne répond pas à la question. Il faut un calcul." }
    ],
    amorces: ['Un milliard de nombres, à un par seconde, cela fait ', 'Je divise par ', 'Une année compte ', 'Je suppose que Lina ', 'Il lui faudra donc '],
    symboles: '×÷=≈',
    resultats: [{ id: 'duree', type: 'nombre', label: 'Il lui faudra environ', unites: ['jours', 'mois', 'années', 'siècles'] }],
    verdict({ duree: v, duree_u: u }) {
      const ans = v * { jours: 1 / 365, mois: 1 / 12, années: 1, siècles: 100 }[u];
      if (ans >= 31 && ans <= 32.5) return u === 'jours' || u === 'mois'
        ? [[1, "C'est la bonne durée."], [2, `Mais qui se représente autant de ${u} ? Convertis en années : ta réponse sera plus parlante.`]]
        : [[1, "C'est la bonne durée. Reste à savoir si ta copie le prouve."]];
      if (proche(ans, 761, .02)) return [[0, "Tu as sans doute divisé des heures par 365. Il faut d'abord passer aux jours : une journée compte 24 h.", 0]];
      if (proche(ans, 1902.6, .02)) return [[0, 'Il manque une division par 60. Des secondes aux heures, il faut diviser deux fois : une fois pour les minutes, une fois pour les heures.']];
      if (proche(ans, 1 / 31.536, .06)) return [[0, "C'est la durée qu'il faut pour atteindre un million. Or un milliard vaut mille millions."]];
      if (proche(ans, 10 / 31.536, .06)) return [[0, 'Tu as sans doute compté dix millions pour un milliard. Il en faut mille.', 1]];
      if (proche(ans, 11.4, .03) || proche(ans, 19, .03)) return [[0, "Une minute compte 60 secondes et une heure 60 minutes, et non 100. Les durées ne se comptent pas comme l'argent."]];
      if (proche(v, 31.7, .03)) return [[0, `Le nombre est bon, mais pas l'unité. Relis ta dernière division : que comptait-elle, des ${u} ?`]];
      if (proche(ans, 3.17, .03) || proche(ans, 317, .03)) return [[0, 'Recompte les zéros : un milliard en a neuf.']];
      return [[0, "Ce n'est pas la bonne durée. Reprends dans l'ordre : les secondes, les minutes, les heures, les jours, les années, en écrivant chaque unité."]];
    },
    copies: [
      { nom: 'Copie A', err: 3, l: [
        L`Un nombre par seconde : il faut $1\,000\,000\,000$ s.`, L`$1\,000\,000\,000 \div 60 \approx 16\,666\,667$ min.`, L`$16\,666\,667 \div 60 \approx 277\,778$ h.`, L`$277\,778 \div 365 \approx 761$, donc environ 761 ans.`],
        juste: ["C'est exact : un milliard de nombres, un milliard de secondes.", 'Une minute compte 60 secondes : la division est la bonne.', 'Une heure compte 60 minutes : cette ligne est juste aussi.'],
        e: L`277 778 est un nombre d'heures, et l'on divise par un nombre de jours. Il manque une étape : $277\,778 \div 24 \approx 11\,574$ jours, puis $11\,574 \div 365 \approx 31{,}7$ ans.` },
      { nom: 'Copie B', err: 1, l: [
        L`Un million de secondes : $1\,000\,000 \div 86\,400 \approx 11{,}6$ jours.`, 'Un milliard, c’est dix millions.', L`$10 \times 11{,}6 = 116$ jours.`, 'Il lui faudra donc environ quatre mois.'],
        juste: [L`C'est exact : une journée compte $24 \times 3\,600 = 86\,400$ secondes.`],
        e: L`Un milliard, c'est mille millions. La démarche était bonne : $1\,000 \times 11{,}6 = 11\,600$ jours, soit presque 32 ans. Un seul mot mal compris a tout changé.` },
      { nom: 'Copie C', err: 2, l: [
        L`Une année compte $60 \times 60 \times 24 \times 365 = 31\,536\,000$ s.`, L`$1\,000\,000\,000 \div 31\,536\,000 \approx 31{,}7$.`, 'Il lui faudra donc 31 ans et 7 mois.'],
        juste: ["C'est exact, et bien présenté.", 'Le calcul est juste : 31,7 années.'],
        e: L`0,7 année n'est pas 7 mois, car une année compte 12 mois et non 10 : $0{,}7 \times 12 = 8{,}4$. Il faut environ 31 ans et 8 mois.` }
    ],
    classique: 2,
    lina: [
      { q: 'Combien de secondes, en tout ?', bon: 'Une seconde par nombre, donc un milliard de secondes. Le nombre de départ et son unité doivent être écrits.', conseil: 'Écris le nombre de secondes, et dis pourquoi.' },
      { q: 'Tu crois que je ne dors jamais ?', bon: "On doit lire que Lina garde le même rythme, jour et nuit. C'est une simplification : une copie honnête l'écrit.", conseil: 'Écris ce que tu supposes : un nombre par seconde, sans pause.' },
      { q: 'Pourquoi tu divises par 60 ?', bon: "Chaque nombre du calcul a sa raison : 60 secondes dans une minute, 60 minutes dans une heure, 24 heures dans un jour, 365 jours dans une année.", conseil: "Dis d'où viennent 60, 24 et 365." },
      { q: "31,7 quoi ?", bon: "Chaque résultat porte son unité, jusqu'au dernier : 31,7 années.", conseil: "Ajoute l'unité après chaque nombre." },
      { q: "Alors, j'aurai fini à quel âge ?", bon: 'La dernière phrase répond à la question, avec des mots. Lina a onze ans : elle finirait à plus de quarante-deux ans.', conseil: 'Termine par une phrase qui répond à la question, pas par un nombre seul.' }
    ],
    modeles: {
      chaine: { t: "D'unité en unité", l: [
        ["L'hypothèse", 'Je suppose que Lina garde le même rythme, un nombre par seconde, jour et nuit.'],
        ['Le départ', L`Il y a un milliard de nombres à dire. Il lui faut donc $1\,000\,000\,000$ secondes.`],
        ['Le calcul', L`Une minute compte 60 s : $1\,000\,000\,000 \div 60 \approx 16\,666\,667$ min. Une heure compte 60 min : $16\,666\,667 \div 60 \approx 277\,778$ h. Un jour compte 24 h : $277\,778 \div 24 \approx 11\,574$ jours. Une année compte 365 jours : $11\,574 \div 365 \approx 31{,}7$ ans.`],
        ['La réponse à la question', 'Il faudra presque 32 ans à Lina. Elle a onze ans : elle finirait à plus de quarante-deux ans.']] },
      annee: { t: "Par les secondes d'une année", l: [
        ["L'hypothèse", 'Je suppose que Lina garde le même rythme, un nombre par seconde, jour et nuit. Il lui faut donc un milliard de secondes.'],
        ['Une année en secondes', L`Une heure compte $60 \times 60 = 3\,600$ s. Un jour compte $24 \times 3\,600 = 86\,400$ s. Une année compte $365 \times 86\,400 = 31\,536\,000$ s.`],
        ['Le calcul', L`$1\,000\,000\,000 \div 31\,536\,000 \approx 31{,}7$ : une année tient presque 32 fois dans un milliard de secondes.`],
        ['La réponse à la question', 'Il faudra presque 32 ans à Lina. Elle a onze ans : elle finirait à plus de quarante-deux ans.']] }
    },
    feynman: {
      q: "Un million, un milliard… c'est presque pareil, non ?",
      interdits: [['zéro', /\bzeros?\b/], ['chiffre', /\bchiffres?\b/], ['puissance', /\bpuissances?\b/]],
      exemple: "Si tu disais un nombre par seconde, il te faudrait douze jours pour atteindre un million : moins que les vacances de Noël. Pour atteindre un milliard, il te faudrait trente-deux ans : tu aurais plus de quarante ans. C'est la différence entre une marche d'escalier et une tour de mille marches."
    },
    etsi: {
      q: 'Et si Lina dormait ?',
      consigne: "Dire « huit cent douze millions… » prend plusieurs secondes, et il faut bien dormir. Change le rythme et les heures de veille : combien d'années faut-il ?",
      bilan: "Deux fois plus de secondes par nombre, deux fois plus d'années : les deux grandeurs sont proportionnelles. Avec les heures de veille, c'est l'inverse : deux fois moins d'heures par jour, deux fois plus d'années."
    },
    histoire: {
      t: "Ils l'ont fait, jusqu'à un million",
      p: ["En 2007, l'États-Unien Jeremy Harper a compté à voix haute jusqu'à un million. Il lui a fallu 89 jours, seize heures par jour, sans sortir de chez lui. En 2025, la Nigériane Favour Ogechi Ani est allée jusqu'à 1 070 000, en 70 jours.",
        'Au rythme de Jeremy Harper, un milliard demanderait plus de 240 ans.'],
      source: 'Guinness World Records'
    }
  },

  /* ============================================================================ CALCUL LITTÉRAL */
  {
    id: 'euler', monde: 'litteral', titre: "La formule d'Euler", notions: 'nombres premiers, factorisation, contre-exemple',
    enonce: [
      L`Dans un vieux carnet, Lina trouve une formule : $n^2 + n + 41$.`,
      L`Avec $n = 0$, elle obtient 41. Avec $n = 1$, elle obtient 43. Puis 47, 53, 61, 71, 83, 97, 113 et 131.`,
      'Ces dix résultats sont tous des nombres premiers.'
    ],
    question: 'La formule donne-t-elle un nombre premier pour tous les nombres entiers 0, 1, 2, 3, 4… ?',
    pari: {
      o: ['Oui, toujours', L`Non, elle échoue avant $n = 20$`, L`Non, elle échoue entre $n = 20$ et $n = 100$`, L`Non, elle échoue seulement après $n = 100$`], juste: 2,
      retour: L`Elle réussit quarante fois de suite, puis elle échoue avec $n = 40$. Quarante réussites, de quoi convaincre n'importe qui ! Mais « pour tous les nombres » en promet une infinité, et un seul échec rompt la promesse.`
    },
    comprendre: [
      { id: 'premier', q: "Comment montrer qu'un nombre n'est pas premier ?", o: [
        ['Montrer qu’il est impair.', 'Beaucoup de nombres impairs sont premiers : 41, 43, 47… Être impair ne décide de rien.'],
        ["L'écrire comme un produit de deux nombres entiers plus grands que 1.", L`Oui. Par exemple $91 = 7 \times 13$, donc 91 a d'autres diviseurs que 1 et lui-même.`, 1],
        ["Montrer qu'il est très grand.", "La taille ne décide de rien : il existe des nombres premiers aussi grands que l'on veut."]] },
      { id: 'dix', q: 'Dix essais, dix nombres premiers. Que sait Lina, exactement ?', o: [
        ['Que la formule marche pour tous les nombres.', 'Dix essais ne disent rien du onzième. « Tous les nombres », cela fait une infinité de cas : aucune liste ne les épuise.'],
        ['Que la formule marche pour ces dix nombres.', "Oui, et rien de plus. C'est un indice, pas une preuve.", 1],
        ["Rien du tout.", "Elle sait tout de même quelque chose : pour ces dix nombres, c'est vérifié. Pour les autres, elle ne sait pas encore."]] },
      { id: 'non', q: 'Que faudrait-il pour pouvoir répondre « non » ?', o: [
        [L`Un seul nombre $n$ pour lequel le résultat n'est pas premier.`, "Oui. Un seul suffit, car la formule devait marcher pour tous. C'est un contre-exemple.", 1],
        [L`Beaucoup de nombres $n$ pour lesquels cela échoue.`, 'Un seul suffit. « Tous les cygnes sont blancs » devient faux au premier cygne noir.'],
        ['Une erreur dans les dix calculs de Lina.', 'Ses dix calculs sont justes. Il faut chercher ailleurs, parmi les nombres qu’elle n’a pas essayés.']] }
    ],
    lecture: { id: 'lecture', q: L`Quand $n = 40$, combien de carreaux en tout ?`, o: [
      [L`$40 \times 41$`, "C'est le rectangle sans la bande. Ajoute-la : elle fait une rangée de plus."],
      [L`$41 \times 41$`, "Oui : 41 rangées de 41 carreaux. Or un nombre premier de carreaux ne se range qu'en une seule ligne. Le dessin te souffle la réponse ; il reste à l'écrire avec des calculs.", 1],
      [L`$40 + 41$`, "On compte les carreaux, pas les côtés. Combien de rangées, et combien de carreaux dans chacune ?"]] },
    demarches: [
      { id: 'encore', t: 'Essayer dix nombres de plus', s: L`$n = 10$, $n = 11$, $n = 12$…`,
        f: L`Tu trouverais encore dix nombres premiers, et tu ne saurais toujours pas pour les suivants. Cherche plutôt un nombre qui fait échouer la formule.` },
      { id: 'n40', ok: 1, t: L`Remplacer $n$ par 40, puis factoriser`, s: L`$40^2 + 40 + 41 = \dots$`,
        f: "Bon choix : c'est le dessin, écrit en calculs.",
        aides: [L`Dans $40 \times 40 + 40$, quel est le facteur commun ?`, L`Tu arrives à $40 \times 41 + 41$ : quarante fois 41, puis encore une fois 41.`, L`Combien de fois 41 en tout ? Que peux-tu dire de ce nombre, et donc de la formule ?`] },
      { id: 'parite', t: 'Regarder si le résultat est pair ou impair', s: L`$n^2 + n$ est toujours pair, donc…`,
        f: 'La remarque est vraie : le résultat est toujours impair. Mais impair ne veut pas dire premier : 9, 15 et 21 sont impairs.' },
      { id: 'n41', ok: 1, t: L`Remplacer $n$ par 41, puis factoriser`, s: L`$41^2 + 41 + 41 = \dots$`,
        f: 'Bon choix : 41 apparaît alors dans les trois termes.',
        aides: [L`Dans $41 \times 41 + 41 + 41$, quel est le facteur commun ?`, L`Mets 41 en facteur : que reste-t-il dans la parenthèse ?`, 'Ton résultat est un produit. Que peux-tu dire de ce nombre, et donc de la formule ?'] }
    ],
    amorces: ['Je choisis n = ', 'La formule donne ', 'Je factorise : ', "Ce nombre n'est pas premier, car ", 'Un seul exemple suffit, car '],
    symboles: '×²=()',
    resultats: [
      { id: 'rep', type: 'choix', label: 'La formule donne toujours un nombre premier :', o: ['Oui', 'Non'] },
      { id: 'n', type: 'nombre', label: L`Un nombre $n$ qui la fait échouer :`, quand: r => r.rep === 'Non' }
    ],
    verdict({ rep, n }) {
      if (rep === 'Oui') return [[0, L`Même quarante essais réussis ne prouvent pas « toujours ». Que devenait la bande de 41 carreaux quand $n$ valait 40 ?`, 0]];
      if (!Number.isInteger(n) || n < 0) return [[0, L`« Non » est la bonne réponse, mais $n$ doit être un nombre entier : 0, 1, 2, 3…`]];
      if (n > 1e6) return [[2, "« Non » est la bonne réponse. Choisis un exemple plus petit qu'un million : le jeu ne vérifie pas au-delà."]];
      const v = euler(n), d = petitDiviseur(v);
      if (d === v) return [[0, L`« Non » est la bonne réponse, mais cet exemple ne le montre pas : pour $n = ${milliers(n)}$, la formule donne ${milliers(v).replace(/\\,/g, ' ')}, qui est premier.${n < 40 ? L` Elle réussit pour tous les nombres jusqu'à 39 : cherche plus loin.` : ''}`]];
      return [[1, L`Pour $n = ${milliers(n)}$, la formule donne $${milliers(v)} = ${milliers(d)} \times ${milliers(v / d)}$ : ce nombre n'est pas premier. Un seul échec suffit, ta réponse est la bonne.`]];
    },
    copies: [
      { nom: 'Copie A', err: 2, l: [
        L`Pour $n = 0$, 1, 2 et 3, on obtient 41, 43, 47 et 53.`, 'Ces quatre nombres sont premiers.', L`Donc, pour tout nombre entier $n$, la formule donne un nombre premier.`],
        juste: ['Les quatre calculs sont justes.', "C'est vrai : leurs seuls diviseurs sont 1 et eux-mêmes."],
        e: "Quatre exemples ne prouvent pas une phrase qui commence par « pour tout ». Quarante non plus : ici, la formule réussit quarante fois avant d'échouer." },
      { nom: 'Copie B', err: 3, l: [
        L`$n^2 + n = n(n + 1)$ : c'est le produit de deux nombres entiers qui se suivent.`, L`L'un des deux est pair, donc $n^2 + n$ est pair.`, "En ajoutant 41, on obtient toujours un nombre impair.", 'Donc le résultat est toujours premier.'],
        juste: ['La factorisation est juste.', "C'est vrai : de deux nombres entiers qui se suivent, l'un est toujours pair.", 'Un nombre pair plus 41 donne bien un nombre impair.'],
        e: "Trois lignes excellentes, puis une phrase retournée. Un nombre premier plus grand que 2 est impair, mais un nombre impair n'est pas forcément premier : 9, 15, 21… La réciproque est fausse." },
      { nom: 'Copie C', err: 1, l: [
        L`J'essaie $n = 40$.`, L`$40^2 = 80$, donc $40^2 + 40 + 41 = 161$.`, L`$161 = 7 \times 23$, donc 161 n'est pas premier.`, 'La formule ne donne donc pas toujours un nombre premier.'],
        juste: ["C'est même le meilleur choix possible : 40 est le premier nombre qui fait échouer la formule."],
        e: L`$40^2$ vaut $40 \times 40 = 1\,600$, et non $40 \times 2$. La conclusion est vraie, mais cette copie ne prouve rien : 161 n'est pas le résultat de la formule. Le bon calcul donne $1\,600 + 40 + 41 = 1\,681 = 41 \times 41$.` }
    ],
    classique: 0,
    lina: [
      { q: 'Quel nombre tu as essayé ?', bon: L`La copie dit quel nombre remplace $n$, par exemple « je choisis $n = 40$ ».`, conseil: 'Commence par dire quel nombre tu choisis.' },
      { q: 'Et la formule donne combien ?', bon: L`Le calcul est écrit en entier, avec le nombre choisi : $40^2 + 40 + 41 = 1\,681$, ou $41^2 + 41 + 41 = 1\,763$.`, conseil: L`Écris le calcul en remplaçant $n$ par ton nombre.` },
      { q: "Comment tu sais qu'il n'est pas premier ?", bon: L`Un produit le montre : $1\,681 = 41 \times 41$, ou $1\,763 = 41 \times 43$. « Ça se voit » ne suffit pas.`, conseil: 'Écris ton résultat comme un produit de deux nombres plus grands que 1.' },
      { q: 'Un seul exemple, ça suffit ?', bon: 'Il faut le dire : la formule devait marcher pour tous les nombres, donc un seul échec suffit pour répondre non.', conseil: 'Explique pourquoi un seul nombre suffit.' },
      { q: "Alors, elle marche toujours, ma formule ?", bon: "La dernière phrase répond à la question : non, elle ne donne pas toujours un nombre premier.", conseil: 'Termine par une phrase qui répond à la question posée.' }
    ],
    modeles: {
      n40: { t: L`Avec $n = 40$`, l: [
        ['Le choix', L`Je choisis $n = 40$.`],
        ['Le calcul', L`$40^2 + 40 + 41 = 40 \times 40 + 40 \times 1 + 41 = 40 \times 41 + 41 = 41 \times 41$.`],
        ['Ce que cela prouve', L`$41 \times 41$ est un produit de deux nombres entiers plus grands que 1. Pour $n = 40$, le résultat n'est donc pas premier.`],
        ['La réponse à la question', 'Un seul contre-exemple suffit : la formule ne donne pas un nombre premier pour tous les nombres entiers.']] },
      n41: { t: L`Avec $n = 41$`, l: [
        ['Le choix', L`Je choisis $n = 41$, pour que 41 soit dans les trois termes.`],
        ['Le calcul', L`$41^2 + 41 + 41 = 41 \times 41 + 41 \times 1 + 41 \times 1 = 41 \times (41 + 1 + 1) = 41 \times 43$.`],
        ['Ce que cela prouve', L`$41 \times 43$ est un produit de deux nombres entiers plus grands que 1. Pour $n = 41$, le résultat n'est donc pas premier.`],
        ['La réponse à la question', 'Un seul contre-exemple suffit : la formule ne donne pas un nombre premier pour tous les nombres entiers.']] }
    },
    feynman: {
      q: "J'ai essayé vingt nombres et ça marche à chaque fois. Donc c'est toujours vrai !",
      interdits: [['contre-exemple', /contre[ -]?exemples?/], ['démontrer', /\bdemontr\w*|\bdemonstrations?\b/], ['nombre premier', /\bnombres? premiers?\b/]],
      exemple: "Imagine un grand sac de billes : tu en sors vingt, toutes rouges, et tu annonces que tout le sac est rouge. Il suffit pourtant d'une seule bille bleue au fond pour que ce soit faux. Ta formule, c'est ce sac : la bille bleue s'y cache à la quarante et unième place."
    },
    etsi: {
      q: 'Et si on changeait le 41 ?',
      consigne: 'Remplace 41 par un autre nombre et regarde les résultats. Trouve trois nombres pour lesquels toutes les cases sont premières, sauf la dernière.',
      bilan: L`La dernière case échoue toujours : pour $n = c - 1$, la formule $n^2 + n + c$ donne exactement $c \times c$. Aucun nombre ne donne donc une formule parfaite. Ceux qui tiennent jusque-là sont 2, 3, 5, 11, 17 et 41, et il n'y en a pas d'autre.`
    },
    histoire: {
      t: 'Celui que personne ne croyait',
      p: [L`Leonhard Euler a signalé cette suite de quarante nombres premiers dans une lettre publiée en 1774. Avec 41, la formule tient aussi longtemps que possible : elle n'échoue qu'en arrivant à $41 \times 41$. Un nombre plus grand que 41 en est-il capable, lui aussi ?`,
        "En 1952, Kurt Heegner, un Berlinois spécialiste de radio, publie la preuve que non. On n'y croit pas. C'est seulement à la fin des années 1960, quelques années après sa mort, que l'on reconnaît qu'il avait raison."],
      source: 'Euler, Nouveaux mémoires de l’Académie de Berlin, 1774'
    }
  },

  /* ================================================================= PROPORTIONNALITÉ, FONCTIONS */
  {
    id: 'bougie', monde: 'proportions', titre: 'La bougie du phare', notions: 'proportionnalité, fonction affine, équation',
    enonce: [
      'Le phare est privé de courant. À 19 h, la gardienne allume une bougie neuve, haute de 24 cm.',
      'À 21 h, la bougie ne mesure plus que 18 cm.',
      'Le bateau de ravitaillement passera à 4 h du matin.'
    ],
    question: 'La bougie éclairera-t-elle encore la fenêtre à son passage ?',
    pari: {
      o: ["Elle s'éteindra avant minuit", 'Elle s’éteindra entre minuit et 4 h', 'Elle s’éteindra entre 4 h et 8 h', "Elle brûlera encore après 8 h"], juste: 1,
      retour: "La bougie s'éteint à 3 h, une heure avant le passage du bateau. Une si petite différence, l'œil ne la voit pas : seul le calcul départage."
    },
    comprendre: [
      { id: 'varie', q: "Dans cette situation, qu'est-ce qui change en fonction de quoi ?", o: [
        ["Le temps écoulé change en fonction de l'heure d'arrivée du bateau.", "L'heure du bateau est fixée : 4 h. Cherche plutôt ce que la gardienne a mesuré, et à quels moments."],
        ['La hauteur de la bougie change en fonction du temps écoulé.', "Oui. À chaque instant correspond une seule hauteur : c'est une fonction.", 1],
        ['La vitesse de combustion change en fonction de la hauteur.', "Rien dans l'énoncé ne parle d'une vitesse qui change. Cherche ce que la gardienne a mesuré."]] },
      { id: 'hypothese', q: 'On ne connaît que deux mesures. Que faut-il supposer pour prévoir la suite ?', o: [
        ['Rien : deux mesures suffisent.', "Elles décrivent ce qui s'est passé de 19 h à 21 h. Si le vent se levait ensuite, la bougie pourrait brûler plus vite. Il faut donc supposer quelque chose sur la suite."],
        ['La hauteur de la bougie est proportionnelle au temps écoulé.', "Attention : si c'était le cas, la bougie mesurerait 0 cm au moment où on l'allume. Et elle grandirait avec le temps !"],
        ['La bougie brûle toujours à la même vitesse.', "Oui. C'est une hypothèse : l'énoncé ne la donne pas. Tu devras donc l'écrire dans ta rédaction.", 1]] }
    ],
    lecture: { id: 'lecture', q: "Que représente le point où la droite coupe l'axe horizontal ?", o: [
      ["L'heure affichée par la montre quand la bougie s'éteint.", "L'axe ne donne pas l'heure de la montre : il compte les heures à partir de 19 h."],
      ['La hauteur de la bougie au départ.', "La hauteur de départ se lit sur l'axe vertical, quand le temps écoulé est 0."],
      ["Le temps écoulé depuis 19 h quand la bougie s'éteint.", 'Oui : à cet instant, la hauteur vaut 0. Tu devines sans doute déjà la réponse. Il reste à la prouver par un calcul.', 1]] },
    demarches: [
      { id: 'hauteur', t: 'Faire un tableau de proportionnalité entre le temps et la hauteur', s: 'En 2 h : 18 cm. Donc en 9 h…',
        f: "Regarde ton graphique : la droite ne passe pas par l'origine. La hauteur n'est donc pas proportionnelle au temps. Une autre grandeur l'est : laquelle ?" },
      { id: 'brule', ok: 1, t: 'Raisonner sur la longueur brûlée', s: 'Chercher ce qui brûle en une heure, puis le temps nécessaire pour tout brûler.',
        f: 'Bon choix. À vitesse constante, la longueur brûlée est proportionnelle au temps, alors que la hauteur ne l’est pas.',
        aides: ['Quelle longueur a brûlé entre 19 h et 21 h ? Et en une heure ?', "Quelle longueur doit brûler en tout ? Combien d'heures faut-il ?", 'À partir de quelle heure faut-il compter ces heures ?'] },
      { id: 'graphique', t: 'Lire la réponse sur le graphique', s: "Prolonger la droite et lire où elle coupe l'axe.",
        f: 'Très utile pour conjecturer, puis pour vérifier. Mais une lecture graphique est approchée, et ici on te demande une preuve. Choisis une démarche par le calcul, et garde le graphique comme contrôle.' },
      { id: 'fonction', ok: 1, t: 'Écrire la hauteur comme une fonction du temps', s: L`Trouver $f(t)$, puis résoudre $f(t) = 0$.`,
        f: "Bon choix. La hauteur part de 24 cm et baisse régulièrement : c'est une fonction affine.",
        aides: [L`Que vaut la hauteur quand $t = 0$ ? De combien baisse-t-elle chaque heure ?`, L`Écris $f(t)$. Que vaut $f(t)$ quand la bougie s'éteint ?`, L`La valeur de $t$ trouvée se compte à partir de quelle heure ?`] }
    ],
    hypothese: "Tu peux supposer que la bougie brûle toujours à la même vitesse. C'est une hypothèse : écris-la dans ta copie.",
    amorces: ['Je suppose que ', 'Entre 19 h et 21 h, ', 'Chaque heure, ', "La bougie s'éteint quand ", 'Je réponds à la question : '],
    symboles: '−×÷=',
    resultats: [
      { id: 'heure', type: 'liste', label: "La bougie s'éteint à", o: [21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7].map(h => [h, h === 0 ? 'minuit' : `${h} h`]) },
      { id: 'eclaire', type: 'choix', label: 'Elle éclaire encore au passage du bateau :', o: ['Oui', 'Non'] }
    ],
    verdict({ heure: h, eclaire }) {
      const apres = h >= 4 && h < 12, v = [
        h === 3 ? [1, "3 h du matin : c'est la bonne heure. Reste à savoir si ta copie le prouve."]
          : h === 5 ? [0, 'Tu as sans doute trouvé 8 h de combustion, puis compté à partir de 21 h. Or ces 8 h correspondent aux 24 cm : à quelle heure la bougie mesurait-elle 24 cm ?', 0]
            : h === 0 ? [0, L`Tu as sans doute calculé $18 \div 6 = 3$ et ajouté 3 heures. Que compte ce 3, exactement ?`, 1]
              : [0, "Ce n'est pas la bonne heure. Reprends dans l'ordre : la longueur brûlée en une heure, le temps pour brûler toute la bougie, puis l'heure à partir de laquelle compter."]];
      if (h !== 4 && (eclaire === 'Oui') !== apres) v.push([0, `Tes deux réponses se contredisent : une bougie éteinte à ${h === 0 ? 'minuit' : `${h} h`} ${apres ? 'éclaire encore' : "n'éclaire plus"} à 4 h. Relis toujours ta conclusion à côté de ton calcul.`]);
      return v;
    },
    copies: [
      { nom: 'Copie A', err: 3, l: [
        L`De 19 h à 21 h, la bougie perd $24 - 18 = 6$ cm.`, 'Je suppose que la vitesse est constante : elle perd 3 cm par heure.', L`$24 \div 3 = 8$, donc les 24 cm brûlent en 8 h.`, '21 h + 8 h = 29 h, soit 5 h du matin. Elle éclaire donc encore à 4 h.'],
        juste: ['La longueur brûlée est bien 6 cm, en 2 h.', L`L'hypothèse est écrite, et $6 \div 2 = 3$.`, "C'est exact : il faut 8 h pour brûler les 24 cm. Mais à partir de quand ?"],
        e: L`La bougie mesurait 24 cm à 19 h, pas à 21 h. Il faut donc compter 8 h à partir de 19 h : 3 h du matin. On peut aussi partir de 21 h, mais avec les 18 cm restants : $18 \div 3 = 6$, et six heures après 21 h, il est 3 h du matin. Les deux calculs se confirment.` },
      { nom: 'Copie B', err: 2, l: [
        'De 19 h à 21 h, la bougie perd 6 cm.', L`Il reste 18 cm, et $18 \div 6 = 3$.`, 'Elle brûle donc encore pendant 3 h.', "21 h + 3 h = 24 h : elle s'éteint à minuit. À 4 h, elle est éteinte."],
        juste: [L`C'est exact : $24 - 18 = 6$.`, 'Le calcul est juste. Que compte ce 3 ?'],
        e: L`Le 3 ne compte pas des heures : il compte des périodes de 2 h, puisque 6 cm brûlent en 2 h. Il reste donc $3 \times 2 = 6$ h. Remarque bien : la conclusion « elle est éteinte » est vraie, mais le raisonnement qui y mène est faux.` },
      { nom: 'Copie C', err: 1, l: [
        'Au bout de 2 h, la bougie mesure 18 cm.', L`En 1 h, cela fait donc $18 \div 2 = 9$ cm.`, L`De 19 h à 4 h, il y a 9 h, et $9 \times 9 = 81$ cm.`, 'Il reste de la bougie à 4 h.'],
        juste: ["C'est bien ce que dit l'énoncé."],
        e: "Diviser par 2 suppose que la hauteur est proportionnelle au temps. Or au bout de 0 h, la bougie mesure 24 cm, pas 0. C'est la longueur brûlée qui est proportionnelle au temps. Le résultat aurait dû alerter : une bougie de 24 cm n'atteint pas 81 cm en brûlant." }
    ],
    classique: 2,
    lina: [
      { q: 'Et si elle brûle plus vite, plus tard ?', bon: "La copie écrit l'hypothèse : la bougie brûle toujours à la même vitesse. Sans elle, rien ne permet de prévoir la suite.", conseil: "Écris l'hypothèse : la bougie brûle toujours à la même vitesse." },
      { q: "D'où vient ce 3 ?", bon: L`On voit les 6 cm brûlés en 2 h, puis $6 \div 2 = 3$ cm par heure.`, conseil: "Montre d'où viennent les 3 cm par heure : quelle longueur a brûlé, et en combien de temps ?" },
      { q: 'Pourquoi 8 h ?', bon: L`Une phrase l'explique, avec le calcul $24 \div 3 = 8$ ou l'équation $24 - 3t = 0$.`, conseil: "Explique le 8 : une phrase, puis le calcul ou l'équation." },
      { q: 'Tu comptes à partir de quand ?', bon: "Les 8 h se comptent à partir de 19 h, quand la bougie était entière. Si tu pars de 21 h, il ne reste que 18 cm, donc 6 h.", conseil: "Précise l'heure à partir de laquelle tu comptes." },
      { q: 'Et le bateau, alors ?', bon: 'La dernière phrase parle du bateau et de 4 h. Elle ne donne pas seulement un nombre.', conseil: 'Termine par une phrase qui répond à la question, avec le bateau.' }
    ],
    modeles: {
      brule: { t: 'Par la longueur brûlée', l: [
        ["L'hypothèse", 'Je suppose que la bougie brûle toujours à la même vitesse.'],
        ["Ce que donne l'énoncé", L`De 19 h à 21 h, donc en 2 h, elle a perdu $24 - 18 = 6$ cm.`],
        ['Le raisonnement', L`La longueur brûlée est proportionnelle au temps : la bougie perd $6 \div 2 = 3$ cm par heure. Pour brûler ses 24 cm, il lui faut $24 \div 3 = 8$ heures.`],
        ['Le retour à la situation', "Allumée à 19 h, elle s'éteint 8 h plus tard, à 3 h du matin."],
        ['La réponse à la question', "À 4 h, la bougie est éteinte depuis une heure : elle n'éclairera pas la fenêtre au passage du bateau."]] },
      fonction: { t: 'Par une fonction', l: [
        ["L'hypothèse", 'Je suppose que la bougie brûle toujours à la même vitesse.'],
        ['Les notations', L`Je note $t$ le temps écoulé depuis 19 h, en heures, et $f(t)$ la hauteur de la bougie, en centimètres.`],
        ['Le raisonnement', L`$f(0) = 24$ et $f(2) = 18$. La bougie perd $(24 - 18) \div 2 = 3$ cm par heure, donc $f(t) = 24 - 3t$. Elle s'éteint quand $24 - 3t = 0$, soit $3t = 24$ et $t = 8$.`],
        ['Le retour à la situation', "Elle s'éteint 8 h après 19 h, à 3 h du matin."],
        ['La réponse à la question', "À 4 h, la bougie est éteinte depuis une heure : elle n'éclairera pas la fenêtre au passage du bateau."]] }
    },
    feynman: {
      q: "Comment tu sais qu'elle s'éteindra à 3 h, alors que personne n'a regardé ?",
      interdits: [['fonction', /\bfonctions?\b/], ['proportionnel', /\bproportion\w*/], ['coefficient', /\bcoefficients?\b/]],
      exemple: "Toutes les deux heures, la bougie raccourcit de 6 cm, comme si on lui coupait une tranche. Dans 24 cm, il y a quatre tranches, donc elle tient quatre fois deux heures. Huit heures après 19 h, il est 3 h du matin."
    },
    etsi: {
      q: "Et si on voulait qu'elle tienne ?",
      consigne: "Trouve deux façons d'éclairer la fenêtre jusqu'à 4 h, en ne changeant qu'une seule chose à la fois.",
      bilan: L`Une seule relation commande tout : $\text{durée} = \text{hauteur} \div \text{vitesse}$. Il faut 9 h de lumière à partir de 19 h : 27 cm à 3 cm par heure, ou 24 cm qui brûlent un peu moins vite. On peut aussi garder la même bougie et l'allumer une heure plus tard.`
    },
    histoire: {
      t: 'Les bougies du roi Alfred',
      p: ["Avant les horloges, on a mesuré le temps avec des bougies. Au IX<sup>e</sup> siècle, le roi Alfred d'Angleterre en faisait brûler six par jour, l'une après l'autre : quatre heures par bougie.",
        "Son hypothèse est la tienne : une bougie brûle toujours à la même vitesse. Mais les courants d'air la rendaient fausse. Alfred fit donc construire une lanterne en bois et en corne, pour que son hypothèse redevienne vraie."],
      source: 'Asser, Vie du roi Alfred, chapitre 104'
    }
  },

  /* ====================================================================================== HASARD */
  {
    id: 'leibniz', monde: 'hasard', titre: 'Le pari de Leibniz', notions: 'probabilités, issues équiprobables',
    enonce: [
      "On lance deux dés équilibrés, un rouge et un bleu, et l'on additionne les deux nombres obtenus.",
      "En 1714, le grand savant Leibniz écrit dans une lettre qu'il est aussi facile d'obtenir 12 que d'obtenir 11, car chacun ne peut se faire que d'une seule manière."
    ],
    question: 'Leibniz a-t-il raison ?',
    pari: {
      o: ['Oui, 11 et 12 ont la même chance', 'Non, 11 est plus facile à obtenir', 'Non, 12 est plus facile à obtenir', "On ne peut pas le savoir sans essayer"], juste: 1,
      retour: "11 a deux fois plus de chances que 12. L'œil voit une seule paire, 5 et 6, et oublie qu'il y a deux dés. Leibniz, l'un des plus grands esprits de son siècle, s'y est trompé : tu es en bonne compagnie."
    },
    comprendre: [
      { id: 'issue', q: 'Rouge 5 et bleu 6, puis rouge 6 et bleu 5 : est-ce le même résultat ?', o: [
        ['Oui, car la somme est la même.', 'La somme est la même, mais les dés ne montrent pas la même chose : chacun a changé de face.'],
        ['Non, ce sont deux résultats différents qui ont la même somme.', 'Oui. Une même somme peut donc venir de plusieurs lancers différents.', 1],
        ['Cela dépend : avec deux dés de la même couleur, ce serait le même.', 'La couleur aide à voir la différence, mais elle ne change rien au hasard. Deux dés blancs restent deux dés, et ils tombent comme avant.']] },
      { id: 'sommes', q: 'La somme peut aller de 2 à 12, soit onze valeurs. Ont-elles toutes la même chance ?', o: [
        ['Oui, une chance sur onze chacune.', "Pour obtenir 2, il faut deux fois 1. Pour obtenir 7, beaucoup de lancers conviennent : essaie d'en citer trois."],
        ["Non, certaines s'obtiennent de plus de façons que d'autres.", 'Oui. Avant de calculer une probabilité, il faut trouver des résultats qui ont tous la même chance.', 1],
        ['On ne peut pas le dire sans lancer les dés.', "Les dés sont équilibrés : chaque face a la même chance. Cela suffit pour raisonner avant de lancer."]] }
    ],
    lecture: { id: 'lecture', q: 'Combien de cases compte ce tableau, et ont-elles toutes la même chance ?', o: [
      ['11 cases, une par somme.', "Tu comptes les sommes, pas les cases. Il y a six lignes et six colonnes."],
      ['36 cases, et celles du milieu sortent plus souvent.', "Ce sont les sommes du milieu qui sortent plus souvent, parce qu'elles occupent plus de cases. Chaque case, seule, a la même chance que les autres."],
      ['36 cases, toutes avec la même chance.', "Oui : six faces rouges et, pour chacune, six faces bleues. C'est ce qui permet de compter.", 1]] },
    demarches: [
      { id: 'tableau', ok: 1, t: 'Compter les cases du tableau', s: 'Les 36 cases ont toutes la même chance.',
        f: "Bon choix. Quand toutes les issues ont la même chance, une probabilité s'obtient en comptant.",
        aides: ["Combien de cases le tableau compte-t-il ? D'où vient ce nombre ?", 'Combien donnent 11 ? Lesquelles, exactement ?', 'Écris les deux probabilités avec le même dénominateur, puis compare-les.'] },
      { id: 'onze', t: 'Compter les sommes possibles', s: L`De 2 à 12, il y a onze sommes, donc $\dfrac{1}{11}$ chacune.`,
        f: "On ne peut faire ce calcul que si toutes les issues ont la même chance. Ici, 7 occupe six cases du tableau et 12 une seule." },
      { id: 'lancers', t: 'Lancer deux dés vingt fois et compter', s: 'Je note combien de fois sortent 11 et 12.',
        f: "Plus d'une fois sur deux, vingt lancers ne donnent aucun 12 : tu ne pourrais rien conclure. Garde l'idée pour la fin : le jeu lancera les dés des milliers de fois." },
      { id: 'arbre', ok: 1, t: 'Dessiner un arbre, le dé rouge puis le bleu', s: 'Six branches, puis encore six au bout de chacune.',
        f: "Bon choix. Inutile de dessiner tous les chemins : compte-les, puis suis ceux qui mènent à 11 et à 12.",
        aides: ["Six branches pour le dé rouge, puis six pour le bleu : combien de chemins en tout ?", 'Quels chemins donnent 11 ? Commence par le dé rouge.', 'Écris les deux probabilités avec le même dénominateur, puis compare-les.'] }
    ],
    amorces: ['Il y a en tout ', 'Elles ont toutes la même chance, car ', 'Pour obtenir 11, ', 'Pour obtenir 12, ', 'Leibniz '],
    symboles: '×=<>',
    resultats: [
      { id: 'p11', type: 'proba', label: "La probabilité d'obtenir 11 est" },
      { id: 'p12', type: 'proba', label: "La probabilité d'obtenir 12 est" },
      { id: 'rep', type: 'choix', label: 'Leibniz a raison :', o: ['Oui', 'Non'] }
    ],
    verdict({ p11: a, p12: b, rep }) {
      const est = (x, y) => Math.abs(x - y) < .0009, v = [], ok11 = est(a, 2 / 36), ok12 = est(b, 1 / 36), arrondi = (x, y) => Math.round(y * 100) / 100 === x;
      if (ok11 && ok12) v.push([1, "Tes deux probabilités sont justes : 11 a deux fois plus de chances que 12."]);
      else if ((ok11 || arrondi(a, 2 / 36)) && (ok12 || arrondi(b, 1 / 36))) v.push([2, "Tu y es, à l'arrondi près. Donne plutôt deux fractions : elles sont exactes, et faciles à comparer."]);
      else if (est(a, 1 / 36) && ok12) v.push([0, "C'est exactement l'argument de Leibniz : tu as compté 5 et 6 une seule fois. Rouge 5 et bleu 6, ou rouge 6 et bleu 5 : combien de cases ?", 0]);
      else if (est(a, 1 / 11) || est(b, 1 / 11)) v.push([0, "Tu as compté onze sommes. Mais elles n'ont pas toutes la même chance : ce sont les 36 cases qui l'ont.", 1]);
      else if (est(a, 1 / 21) || est(b, 1 / 21) || est(a, 2 / 21)) v.push([0, "Tu as compté 21 paires, sans distinguer les deux dés. Elles n'ont pas toutes la même chance : la paire 5 et 6 sort deux fois plus souvent que le double 6."]);
      else if (est(a, 2 / 12) || est(b, 1 / 12)) v.push([0, L`Tu as compté $6 + 6 = 12$ faces. Mais on lance les deux dés ensemble : pour chaque face rouge, il y a six faces bleues.`]);
      else if (a > 1 || b > 1) v.push([0, 'Une probabilité ne dépasse jamais 1. Écris-la comme une fraction : les cas qui conviennent sur tous les cas possibles.']);
      else v.push([0, `${ok11 ? "La probabilité d'obtenir 11 est juste, pas celle de 12." : ok12 ? "La probabilité d'obtenir 12 est juste, pas celle de 11." : 'Ces probabilités ne sont pas les bonnes.'} Reprends le tableau : combien de cases en tout, et combien conviennent ?`]);
      if ((rep === 'Oui') !== est(a, b)) v.push([0, `Ta conclusion ne va pas avec tes deux nombres : ils sont ${est(a, b) ? 'égaux' : 'différents'}. Relis toujours ta conclusion à côté de tes calculs.`]);
      return v;
    },
    copies: [
      { nom: 'Copie A', err: 2, l: [
        'Pour obtenir 11, il faut un 5 et un 6.', 'Pour obtenir 12, il faut un 6 et un 6.', "Chacune de ces sommes ne se fait donc que d'une seule façon.", '11 et 12 ont la même chance.'],
        juste: ["C'est vrai : il n'y a pas d'autre paire.", "C'est vrai aussi : seul le double 6 convient."],
        e: "Un 5 et un 6 se font de deux façons : rouge 5 et bleu 6, ou rouge 6 et bleu 5. Le double 6, lui, n'a qu'une façon. Cette copie reprend l'argument de Leibniz, presque mot pour mot : on peut être un génie et compter trop vite." },
      { nom: 'Copie B', err: 1, l: [
        'La somme peut valoir 2, 3, 4, et ainsi de suite jusqu’à 12 : onze valeurs.', L`Chaque valeur a donc une probabilité de $\dfrac{1}{11}$.`, '11 et 12 ont la même probabilité : Leibniz a raison.'],
        juste: ['Le compte est juste : onze valeurs possibles.'],
        e: "On ne divise par le nombre d'issues que si elles ont toutes la même chance. Or 7 s'obtient de six façons, et 12 d'une seule. Les bonnes issues sont les 36 cases du tableau." },
      { nom: 'Copie C', err: 1, l: [
        "J'ai lancé les deux dés 36 fois : 11 est sorti 2 fois et 12 est sorti 1 fois.", L`Donc la probabilité de 11 est $\dfrac{2}{36}$ et celle de 12 est $\dfrac{1}{36}$.`, '11 a deux fois plus de chances que 12 : Leibniz se trompe.'],
        juste: ["C'est une expérience : on peut la croire sur parole."],
        e: "Les valeurs sont justes, mais par chance : en recommençant, la copie aurait sans doute trouvé autre chose. Ce que l'on observe est une fréquence, et elle change à chaque série de lancers. La probabilité, elle, se calcule en comptant les cas possibles." }
    ],
    classique: 0,
    lina: [
      { q: 'Il y a combien de lancers possibles ?', bon: L`On lit 36, et d'où vient ce nombre : six faces rouges et, pour chacune, six faces bleues, donc $6 \times 6 = 36$.`, conseil: "Écris qu'il y a 36 issues, et dis pourquoi." },
      { q: 'Et ils ont tous la même chance ?', bon: "Oui, parce que les dés sont équilibrés. C'est cette phrase qui donne le droit de compter.", conseil: 'Écris que les 36 issues ont la même chance, et pourquoi.' },
      { q: "5 et 6, ou 6 et 5, c'est pas pareil ?", bon: 'La copie nomme les deux issues qui donnent 11 : rouge 5 et bleu 6, rouge 6 et bleu 5.', conseil: 'Nomme les deux issues qui donnent 11, avec la couleur des dés.' },
      { q: 'Et pour 12 ?', bon: L`Une seule issue convient, le double 6 : la probabilité est $\dfrac{1}{36}$, deux fois plus petite que celle de 11.`, conseil: 'Dis combien d’issues donnent 12, puis compare les deux probabilités.' },
      { q: 'Alors, il a raison, Leibniz ?', bon: 'La dernière phrase lui répond : non, 11 est deux fois plus probable que 12.', conseil: 'Termine par une phrase qui répond à la question : Leibniz a-t-il raison ?' }
    ],
    modeles: {
      tableau: { t: 'Avec le tableau', l: [
        ['Les issues', L`Le dé rouge a 6 faces et, pour chacune, le dé bleu en a 6 : il y a $6 \times 6 = 36$ issues. Les dés sont équilibrés, donc elles ont toutes la même chance.`],
        ['Obtenir 11', L`Deux issues conviennent : rouge 5 et bleu 6, rouge 6 et bleu 5. La probabilité est $\dfrac{2}{36}$.`],
        ['Obtenir 12', L`Une seule issue convient : rouge 6 et bleu 6. La probabilité est $\dfrac{1}{36}$.`],
        ['La réponse à la question', L`$\dfrac{2}{36} > \dfrac{1}{36}$ : obtenir 11 est deux fois plus probable qu'obtenir 12. Leibniz se trompe : il a compté une seule fois les deux façons de faire 11.`]] },
      arbre: { t: 'Avec un arbre', l: [
        ["L'arbre", L`Six branches pour le dé rouge et, au bout de chacune, six branches pour le dé bleu : $6 \times 6 = 36$ chemins, tous avec la même chance puisque les dés sont équilibrés.`],
        ['Obtenir 11', L`Deux chemins : 5 puis 6, et 6 puis 5. La probabilité est $\dfrac{2}{36} = \dfrac{1}{18}$.`],
        ['Obtenir 12', L`Un seul chemin : 6 puis 6. La probabilité est $\dfrac{1}{36}$.`],
        ['La réponse à la question', L`$\dfrac{2}{36} > \dfrac{1}{36}$ : obtenir 11 est deux fois plus probable qu'obtenir 12. Leibniz se trompe.`]] }
    },
    feynman: {
      q: "5 et 6, ou 6 et 5, c'est la même chose ! Pourquoi tu comptes deux fois ?",
      interdits: [['probabilité', /\bprobab\w*/], ['issue', /\bissues?\b/], ['équiprobable', /\bequiprobab\w*/]],
      exemple: "Prends un dé rouge et un dé bleu : rouge 5 et bleu 6, ou rouge 6 et bleu 5, tu vois bien que ce sont deux lancers différents. Pour faire 12, il n'y a que le double 6. Et si tu peignais les deux dés en blanc, ils ne le sauraient pas : ils continueraient à tomber comme avant."
    },
    etsi: {
      q: 'Et si on lançait vraiment les dés ?',
      consigne: "Le jeu lance les deux dés à ta place. Commence par 100 lancers et recommence plusieurs fois : 11 gagne-t-il toujours contre 12 ? Passe ensuite à 10 000.",
      bilan: 'Avec 100 lancers, 12 gagne parfois : le hasard fait encore ce qu’il veut. Avec 10 000, les barres viennent presque se poser sur les repères : ce sont les probabilités que tu as calculées.'
    },
    histoire: {
      t: "Leibniz n'est pas le seul",
      p: ["Quarante ans plus tard, d'Alembert écrit dans l'Encyclopédie, à l'article « Croix ou pile » : en lançant une pièce deux fois, on a deux chances sur trois d'obtenir au moins une fois croix. Il compte trois cas : croix du premier coup, pile puis croix, pile puis pile.",
        "Ces trois cas ont-ils la même chance ? Tu as maintenant de quoi répondre à d'Alembert."],
      source: 'Leibniz, lettre à Bourguet, 22 mars 1714 ; Encyclopédie, tome IV, 1754'
    }
  },

  /* =================================================================================== GÉOMÉTRIE */
  {
    id: 'phare', monde: 'geometrie', titre: "L'horizon du phare", notions: 'théorème de Pythagore, tangente, unités',
    enonce: [
      'Lina monte en haut du phare. Ses yeux sont à 50 m au-dessus de la mer.',
      'La Terre est une boule de 6 370 km de rayon.',
      "Le ciel est parfaitement clair. Au loin, un bateau s'éloigne."
    ],
    question: 'À quelle distance se trouve le dernier point de la mer que Lina peut voir ?',
    pari: {
      o: ['À moins de 10 km', 'Entre 10 km et 100 km', 'Entre 100 km et 1 000 km', 'À plus de 1 000 km'], juste: 1,
      retour: "Le dernier point visible est à 25 km environ. C'est cinq cents fois la hauteur du phare, et pourtant presque rien à l'échelle de la Terre."
    },
    comprendre: [
      { id: 'cache', q: "Pourquoi ne voit-on pas la mer jusqu'en Amérique ?", o: [
        ['Parce que nos yeux ne portent pas assez loin.', "On voit la Lune, qui est à 380 000 km : ce n'est donc pas l'œil qui manque de portée. Quelque chose cache la mer."],
        ['Parce que la Terre est ronde.', 'Oui. À partir d’un certain point, la mer passe derrière sa propre bosse.', 1],
        ["Parce que l'air est toujours un peu brumeux.", "La brume gêne souvent. Mais même par un temps parfaitement clair, la mer s'arrête à l'horizon."]] },
      { id: 'touche', q: 'Le regard de Lina va en ligne droite. Que fait cette ligne au dernier point visible ?', o: [
        ['Elle entre un peu dans la mer.', 'Lina ne voit pas à travers la Terre. Si la ligne entre dans la mer, le point visé est caché.'],
        ['Elle touche la mer en un seul point, sans y entrer.', "Oui. Une droite qui touche un cercle en un seul point s'appelle une tangente.", 1],
        ['Elle passe au-dessus de la mer sans la toucher.', 'Alors Lina regarde le ciel. On cherche un point de la mer.']] }
    ],
    lecture: { id: 'lecture', q: L`Quelle est la longueur $OC$, du centre de la Terre à l'œil de Lina ?`, o: [
      ['6 370 km', L`C'est $MC$, le rayon de la Terre. Lina, elle, est au-dessus de la mer.`],
      ['6 420 km', 'Tu as ajouté 50 km. Le phare mesure 50 m : convertis avant d’ajouter.'],
      ['6 370,05 km', L`Oui : le rayon plus la hauteur, dans la même unité, car $50$ m $= 0{,}05$ km.`, 1]] },
    demarches: [
      { id: 'mesure', t: "Mesurer sur le dessin et utiliser l'échelle", s: 'Prendre une règle.',
        f: "Le dessin n'est pas à l'échelle : sur un globe de 64 cm de rayon, ce phare ne mesurerait que cinq millièmes de millimètre. Un tel dessin sert à raisonner, pas à mesurer." },
      { id: 'pythagore', ok: 1, t: 'Utiliser le théorème de Pythagore', s: 'Je connais deux côtés du triangle rectangle, je cherche le troisième.',
        f: "Bon choix. Repère d'abord l'hypoténuse : c'est le côté opposé à l'angle droit.",
        aides: [L`Pourquoi le triangle $OMC$ est-il rectangle, et en quel point ?`, L`L'hypoténuse est $[OC]$. Écris l'égalité de Pythagore, puis $OM^2 = \dots$`, "Garde tous les chiffres de la calculatrice jusqu'à la racine carrée, et arrondis seulement à la fin."] },
      { id: 'thales', t: 'Utiliser le théorème de Thalès', s: 'Comparer un petit triangle et un grand.',
        f: "Il faudrait deux droites parallèles. Dans cette figure, il n'y en a pas." },
      { id: 'trigo', ok: 1, t: 'Utiliser la trigonométrie', s: L`Trouver l'angle en $C$, puis la longueur $OM$.`,
        f: "La démarche est juste, mais délicate : l'angle est minuscule, et le moindre arrondi se paie cher. Garde tous les chiffres de la calculatrice.",
        aides: [L`Pourquoi le triangle $OMC$ est-il rectangle, et en quel point ?`, L`$\cos \widehat{C} = \dfrac{MC}{OC}$ : quel angle trouves-tu ?`, L`$\tan \widehat{C} = \dfrac{OM}{MC}$ : tu connais l'angle et $MC$. Garde l'angle en mémoire dans la calculatrice.`] }
    ],
    propriete: 'Tu peux utiliser cette propriété sans la démontrer : la tangente à un cercle en un point est perpendiculaire au rayon qui passe par ce point.',
    amorces: ['Le triangle OMC est rectangle en ', "D'après le théorème de ", '50 m = ', 'Je calcule OM² = ', 'Lina voit la mer '],
    symboles: '²√×−=≈',
    resultats: [{ id: 'd', type: 'nombre', label: "Lina voit la mer jusqu'à environ", unites: ['km', 'm'] }],
    verdict({ d: v, d_u: u }) {
      const km = u === 'm' ? v / 1000 : v;
      if (km >= 25 && km <= 25.5) return [[1, "C'est la bonne distance. Reste à savoir si ta copie le prouve."]];
      if (proche(km, 799.7, .01)) return [[0, 'Tu as sans doute ajouté 50 km au rayon de la Terre. Le phare mesure 50 m, soit 0,05 km.', 0]];
      if (proche(km, 9008.6, .01)) return [[0, L`Tu as sans doute additionné les deux carrés. Or $[OC]$ est l'hypoténuse : $OM^2 = OC^2 - MC^2$.`, 1]];
      if (proche(km, 637, .001)) return [[0, L`637 est la valeur de $OM^2$. Il manque la racine carrée.`]];
      if (proche(km, 79.8, .01) || proche(km, 252.4, .01)) return [[0, L`Vérifie ta conversion : $50$ m $= 0{,}05$ km.`]];
      if (proche(v, 25.2, .02)) return [[0, "Le nombre est bon, mais pas l'unité : tout ton calcul était en kilomètres."]];
      if (km >= 22 && km < 28) return [[0, "Tu y es presque : le calcul a perdu des chiffres en chemin. Garde tous ceux de la calculatrice jusqu'à la fin."]];
      return [[0, L`Ce n'est pas la bonne distance. Reprends dans l'ordre : l'angle droit, les longueurs $MC$ et $OC$ en kilomètres, puis le calcul de $OM$.`]];
    },
    copies: [
      { nom: 'Copie A', err: 1, l: [
        L`Le triangle $OMC$ est rectangle en $M$, car un rayon est perpendiculaire à la tangente.`, L`$MC = 6\,370$ et $OC = 6\,370 + 50 = 6\,420$.`, L`D'après le théorème de Pythagore, $OM^2 = 6\,420^2 - 6\,370^2 = 639\,500$.`, L`$OM \approx 800$ km.`],
        juste: ["C'est exact, et la raison est donnée."],
        e: L`Le rayon est en kilomètres et la hauteur en mètres : $50$ m $= 0{,}05$ km, donc $OC = 6\,370{,}05$ km. Le résultat aurait dû alerter : à 800 km, on verrait l'Espagne depuis La Rochelle.` },
      { nom: 'Copie B', err: 2, l: [
        L`Le triangle $OMC$ est rectangle en $M$, car un rayon est perpendiculaire à la tangente.`, L`$MC = 6\,370$ km et $OC = 6\,370{,}05$ km.`, L`D'après le théorème de Pythagore, $OM^2 = OC^2 + MC^2$.`, L`$OM \approx 9\,009$ km.`],
        juste: ["C'est exact, et la raison est donnée.", 'Les deux longueurs sont justes, dans la même unité.'],
        e: L`L'hypoténuse est $[OC]$, en face de l'angle droit. L'égalité s'écrit donc $OC^2 = OM^2 + MC^2$, et $OM^2 = OC^2 - MC^2$. Un contrôle simple : l'hypoténuse est le plus long côté, et 9 009 dépasse 6 370,05.` },
      { nom: 'Copie C', err: 0, l: [
        L`Sur la figure, l'angle en $M$ a l'air droit, donc le triangle $OMC$ est rectangle en $M$.`, L`$MC = 6\,370$ km et $OC = 6\,370{,}05$ km.`, L`$OM^2 = 6\,370{,}05^2 - 6\,370^2 = 637{,}0025$.`, L`$OM \approx 25{,}2$ km : Lina voit la mer jusqu'à 25 km environ.`],
        juste: [],
        e: "« A l'air droit » n'est pas une preuve : un dessin peut toujours tromper. L'angle est droit parce qu'un rayon est perpendiculaire à la tangente au point de contact. Le résultat est juste, mais la raison manque, et c'est elle que l'on te demande." }
    ],
    classique: 2,
    lina: [
      { q: "Comment tu sais que l'angle est droit ?", bon: L`La copie donne la raison : la droite $(OM)$ est tangente en $M$, donc elle est perpendiculaire au rayon $[MC]$. Le triangle $OMC$ est rectangle en $M$.`, conseil: "Dis pourquoi le triangle est rectangle, et en quel point." },
      { q: 'Pourquoi 6 370,05 ?', bon: L`On voit l'addition du rayon et de la hauteur, avec la conversion : $50$ m $= 0{,}05$ km.`, conseil: 'Montre la conversion de 50 m, puis l’addition.' },
      { q: 'Tu as le droit de faire ce calcul ?', bon: L`Oui, et la copie dit pourquoi : elle nomme le théorème et le triangle, puis écrit $OC^2 = OM^2 + MC^2$, ou la formule de trigonométrie choisie.`, conseil: 'Nomme le théorème ou la formule, et dis dans quel triangle.' },
      { q: "D'où vient ce 25 ?", bon: L`Le calcul est écrit, avec le signe $\approx$ quand on arrondit : $OM^2 = 637{,}0025$, donc $OM \approx 25{,}2$.`, conseil: "Écris le calcul en entier, jusqu'à l'arrondi." },
      { q: "Alors, je vois jusqu'où ?", bon: "La dernière phrase répond avec une unité : Lina voit la mer jusqu'à 25 km environ.", conseil: 'Termine par une phrase, avec une unité.' }
    ],
    modeles: {
      pythagore: { t: 'Avec Pythagore', l: [
        ['La figure', L`Je note $C$ le centre de la Terre, $O$ l'œil de Lina et $M$ le dernier point visible.`],
        ["L'angle droit", L`La droite $(OM)$ est tangente à la Terre en $M$, donc elle est perpendiculaire au rayon $[MC]$. Le triangle $OMC$ est rectangle en $M$.`],
        ['Les longueurs', L`$MC = 6\,370$ km. Comme $50$ m $= 0{,}05$ km, $OC = 6\,370 + 0{,}05 = 6\,370{,}05$ km.`],
        ['Le calcul', L`D'après le théorème de Pythagore, $OC^2 = OM^2 + MC^2$, donc $OM^2 = 6\,370{,}05^2 - 6\,370^2 = 637{,}0025$ et $OM = \sqrt{637{,}0025} \approx 25{,}2$ km.`],
        ['La réponse à la question', "Du haut du phare, Lina voit la mer jusqu'à 25 km environ."]] },
      trigo: { t: 'Avec la trigonométrie', l: [
        ['La figure', L`Je note $C$ le centre de la Terre, $O$ l'œil de Lina et $M$ le dernier point visible.`],
        ["L'angle droit", L`La droite $(OM)$ est tangente à la Terre en $M$, donc elle est perpendiculaire au rayon $[MC]$. Le triangle $OMC$ est rectangle en $M$.`],
        ['Les longueurs', L`$MC = 6\,370$ km. Comme $50$ m $= 0{,}05$ km, $OC = 6\,370 + 0{,}05 = 6\,370{,}05$ km.`],
        ['Le calcul', L`$\cos \widehat{C} = \dfrac{MC}{OC} = \dfrac{6\,370}{6\,370{,}05}$, donc $\widehat{C} \approx 0{,}227°$. Puis $OM = MC \times \tan \widehat{C} \approx 6\,370 \times \tan 0{,}227° \approx 25{,}2$ km.`],
        ['La réponse à la question', "Du haut du phare, Lina voit la mer jusqu'à 25 km environ."]] }
    },
    feynman: {
      q: "Quand un bateau s'en va, pourquoi je vois disparaître la coque avant le mât ?",
      interdits: [['horizon', /\bhorizons?\b/], ['tangente', /\btangent\w*/], ['courbure', /\bcourb\w*/]],
      exemple: "La mer fait une bosse, comme le dessus d'un ballon immense. Quand le bateau passe de l'autre côté, la bosse cache d'abord ses pieds, puis son ventre, et enfin sa tête. Pense à quelqu'un qui descend derrière une colline : son chapeau disparaît en dernier."
    },
    etsi: {
      q: 'Et si le phare était plus haut ?',
      consigne: 'Change la hauteur des yeux de Lina. Combien de fois plus haut faut-il monter pour voir deux fois plus loin ?',
      bilan: L`Quatre fois plus haut : 200 m, pour voir à 50 km. Pour voir trois fois plus loin, il faudrait monter neuf fois plus haut. La distance n'est pas proportionnelle à la hauteur, mais à sa racine carrée, à très peu de chose près.`
    },
    histoire: {
      t: 'Le même triangle, à l’envers',
      p: ["Il y a mille ans, le savant Al-Biruni prend ce triangle dans l'autre sens. Du haut d'une montagne du Pendjab, le regard s'abaisse un peu pour toucher l'horizon. Cet angle et la hauteur de la montagne suffisent pour calculer le rayon de la Terre.",
        "Son résultat est très proche du nôtre. Trop proche ? L'angle est minuscule, à peine plus d'un demi-degré : un soixantième de degré en plus, et le rayon perd près de 400 km. L'historien Raymond Mercier pense qu'Al-Biruni ne l'a pas mesuré, mais calculé à partir d'une valeur déjà connue. La méthode, elle, reste juste.",
        L`Les marins, eux, utilisent une formule rapide : $2{,}1 \times \sqrt{h}$, avec $h$ en mètres et le résultat en milles marins. Pour 50 m, elle donne 27,5 km : un peu plus que toi, car l'air courbe légèrement la lumière.`],
      source: 'Mercier, The History of Cartography, vol. 2, 1992 ; portée géographique des phares'
    }
  }
];
