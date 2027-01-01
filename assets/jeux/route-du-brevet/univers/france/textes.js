/* =====================================================================
   AMBIANCE « FRANCE » · dates, lieux et textes
   ---------------------------------------------------------------------
   Un voyage en ballon le long d'une frise, de 507 à 2024. Les maths restent au centre : aucune question, aucun score, aucune règle ne change.
   Ce fichier complète MONDES et UNIVERS sans toucher à mondes.js : pour ajouter une étape au jeu, lui donner ici une date, un lieu et un récit
   (t_france.mjs le vérifie). Règles d'écriture : README, « Univers France ». Les sources sont dans carnet.js.
   ===================================================================== */
/* an : place sur la frise ; en : longitude et latitude ; ville : le lieu tel qu'on l'écrit sous la date ; sobre : ni lanternes, ni fête, ni musique. */
const FRANCE = {
  periodes: [
    [481, 751, 'Mérovingiens'], [751, 987, 'Carolingiens'], [987, 1328, 'Capétiens'], [1328, 1589, 'Valois'], [1589, 1792, 'Bourbons'],
    [1792, 1804, 'Première République'], [1804, 1815, 'Premier Empire'], [1815, 1848, 'Derniers rois'], [1848, 1852, 'Deuxième République'], [1852, 1870, 'Second Empire'],
    [1870, 1940, 'Troisième République'], [1940, 1944, 'Vichy et l\'Occupation'], [1944, 1946, 'Gouvernement provisoire'], [1946, 1958, 'Quatrième République'], [1958, 2030, 'Cinquième République']
  ],
  mondes: {
    nombres: { de: 481, a: 1589, axe: [450, 1600, 100], style: 'enluminure', embleme: 'puissances' },
    litteral: { de: 1589, a: 1789, axe: [1580, 1790, 10], style: 'gravure', embleme: 'programmes' },
    proportions: { de: 1789, a: 1848, axe: [1788, 1850, 5], style: 'epinal', embleme: 'pourcentages' },
    hasard: { de: 1870, a: 1914, axe: [1868, 1914, 5], style: 'affiche', embleme: 'defi:hasard' },
    geometrie: { de: 1914, a: 2026, axe: [1910, 2030, 10], style: 'moderne', embleme: 'defi:geometrie' }
  },
  lieux: {
    relatifs: { an: 507, en: [0.17, 46.64], ville: 'Vouillé, près de Poitiers', regne: 'Clovis, roi mérovingien' },
    fractions: { an: 843, en: [5.38, 49.16], ville: 'Verdun', regne: 'Charles le Chauve, roi carolingien' },
    puissances: { an: 987, en: [4.03, 49.25], ville: 'Reims', regne: 'Hugues Capet, premier roi capétien' },
    arithmetique: { an: 1230, vers: true, en: [3.62, 49.56], ville: 'Laon', regne: 'Louis IX, roi capétien' },
    'defi:nombres': { an: 1519, en: [1.52, 47.62], ville: 'Chambord', regne: 'François Ier, roi de la branche des Valois' },
    expressions: { an: 1591, en: [-0.81, 46.47], ville: 'Fontenay-le-Comte', regne: 'Henri IV, premier roi Bourbon' },
    programmes: { an: 1642, en: [1.1, 49.44], ville: 'Rouen', regne: 'Louis XIII, roi Bourbon' },
    scratch: { an: 1682, en: [2.12, 48.8], ville: 'Versailles', regne: 'Louis XIV, roi Bourbon' },
    'defi:litteral': { an: 1751, en: [2.35, 48.86], ville: 'Paris', regne: 'Louis XV, roi Bourbon' },
    pourcentages: { an: 1795, en: [2.38, 51.03], ville: 'Dunkerque', regne: 'La Convention, puis le Directoire' },
    fonctions: { an: 1807, en: [5.72, 45.19], ville: 'Grenoble', regne: 'Napoléon Ier, empereur' },
    graphiques: { an: 1812, en: [28.35, 54.32], ville: 'La Bérézina, dans la Biélorussie actuelle', regne: 'Napoléon Ier, empereur' },
    'defi:proportions': { an: 1848, en: [-61.18, 14.74], ville: 'Saint-Pierre, Martinique', regne: 'Deuxième République' },
    statistiques: { an: 1882, en: [6.95, 48.28], ville: 'Saint-Dié, dans les Vosges', regne: 'Troisième République' },
    probabilites: { an: 1899, en: [-1.68, 48.11], ville: 'Rennes', regne: 'Troisième République' },
    'defi:hasard': { an: 1900, en: [2.29, 48.86], ville: 'Paris', regne: 'Troisième République' },
    droites: { an: 1914, en: [2.66, 51.07], ville: 'Furnes, en Belgique', regne: 'Troisième République', sobre: true },
    pythagore: { an: 1937, en: [2.31, 48.87], ville: 'Paris', regne: 'Troisième République, temps du Front populaire' },
    thales: { an: 1943, en: [3.09, 45.78], ville: 'Clermont-Ferrand', regne: 'France occupée, régime de Vichy', sobre: true },
    agrandissements: { an: 1945, en: [-1.03, 45.63], ville: 'Royan', regne: 'Gouvernement provisoire' },
    trigonometrie: { an: 1965, en: [-3.07, 30.78], ville: 'Hammaguir, au Sahara algérien', regne: 'Cinquième République' },
    transformations: { an: 1979, en: [7.75, 48.58], ville: 'Strasbourg', regne: 'Cinquième République' },
    'defi:geometrie': { an: 2024, en: [2.35, 48.85], ville: 'Paris', regne: 'Cinquième République' },
    finale: { an: 2026, en: [2.35, 48.85], ville: 'Paris', regne: 'Cinquième République' }
  }
};
Object.entries({
  nombres: {
    lieu: { nom: 'Le Temps des rois', de: 'du Temps des rois', recit: 'De Clovis à François Ier, plus de mille ans de rois, de moines et de bâtisseurs. Compter, partager, construire : les nombres sont partout, même sans zéro. Chambord garde l\'Abaque d\'or.' },
    defi: { nom: 'Le Château de Chambord', recit: '1519. François Ier fait commencer Chambord. Au centre, deux escaliers s\'enroulent l\'un dans l\'autre : on s\'aperçoit, sans jamais se croiser. Réussis le défi pour emporter l\'Abaque d\'or.' },
    etapes: {
      relatifs: ['Vouillé', '507. Près de Poitiers, Clovis bat les Wisigoths, et son royaume s\'étend vers le sud. Sur la frise, les années se comptent dans les deux sens, avant et après l\'an 1 : comme sur une droite graduée.'],
      fractions: ['Verdun', '843. Trois petits-fils de Charlemagne se partagent son empire. Trois parts, mais pas trois tiers : ici, tout dépend de la taille des morceaux.'],
      puissances: ['Reims', '987. Hugues Capet devient roi. À l\'école de la cathédrale, Gerbert enseigne le calcul sur un abaque : d\'une colonne à la suivante, chaque jeton vaut dix fois plus.'],
      arithmetique: ['Laon', 'Vers 1230. Un voyageur, Villard de Honnecourt, dessine dans son carnet la tour de Laon et ses bœufs de pierre. Il y note aussi comment tracer un carré deux fois plus petit qu\'un autre : une racine carrée se cache dessous.']
    }
  },
  litteral: {
    lieu: { nom: 'Le Siècle des lettres', de: 'du Siècle des lettres', recit: 'De Henri IV à la veille de 1789, les Bourbons règnent, et l\'écriture change le monde : des lettres dans les calculs, une machine qui additionne, un livre qui veut tout expliquer. L\'Encyclopédie garde la Clé de l\'Inconnue.' },
    defi: { nom: 'L\'Encyclopédie', recit: '1751. Diderot et d\'Alembert publient le premier volume de l\'Encyclopédie : tout le savoir, des mathématiques aux métiers. Mêle les tiens pour gagner la Clé de l\'Inconnue.' },
    etapes: {
      expressions: ['Fontenay-le-Comte', '1591. François Viète, né ici et étudiant en droit à Poitiers, publie un petit livre où des lettres remplacent les nombres. Il sait aussi percer les messages secrets du roi d\'Espagne : dans les deux cas, il cherche l\'inconnue.'],
      programmes: ['Rouen', '1642. Blaise Pascal a dix-neuf ans. Pour aider son père, qui aligne des additions d\'impôts, il imagine une machine à calculer. On entre un nombre, on suit la recette, on lit le résultat.'],
      scratch: ['Versailles', '1682. La cour de Louis XIV s\'installe à Versailles. Dans les jardins, un même motif se répète, tourne et recommence : les jardiniers suivent un plan, pas à pas, comme un lutin suit ton script.']
    }
  },
  proportions: {
    lieu: { nom: 'Révolutions et Empire', de: 'du temps des révolutions', recit: 'De 1789 à 1848, tout bascule : le roi tombe, un empereur monte puis chute, l\'esclavage est aboli, rétabli, aboli encore. On mesure la Terre, la chaleur, les pertes. Saint-Pierre garde la Balance d\'Archimède.' },
    defi: { nom: 'Saint-Pierre de la Martinique', recit: '23 mai 1848. À Saint-Pierre, les esclaves se sont soulevés, et l\'abolition est proclamée sans attendre le décret, encore en mer. Pèse tout ce que tu as appris : la Balance d\'Archimède est ici.' },
    etapes: {
      pourcentages: ['Dunkerque', '1795. La Convention crée le mètre, « pour tous les temps, pour tous les peuples ». Pour le connaître, deux savants mesurent la distance de Dunkerque à Barcelone, triangle après triangle. Une même unité, et tout devient proportionnel.'],
      fonctions: ['Grenoble', '1807. Joseph Fourier est préfet de l\'Isère. Entre deux dossiers, il cherche comment la chaleur se répand dans une barre de fer : à chaque instant, à chaque endroit, une température. Une machine à fonctions.'],
      graphiques: ['La Bérézina', 'Novembre 1812. L\'armée de Napoléon quitte la Russie dans le froid. En 1869, l\'ingénieur Minard en fera un graphique : une bande qui s\'amincit à mesure que les hommes tombent. Apprends à lire ce qu\'une courbe raconte.']
    }
  },
  hasard: {
    lieu: { nom: 'La République et la science', de: 'du temps de la République', recit: 'De 1870 à 1914, la République s\'installe : l\'école devient obligatoire, on compte, on enquête, on débat. La tour Eiffel garde l\'Astragale d\'ivoire.' },
    defi: { nom: 'La Tour Eiffel', recit: '1900. Paris reçoit l\'Exposition universelle, et la tour de Gustave Eiffel domine la fête. Soixante-douze noms de savants y sont inscrits. Monte au sommet : l\'Astragale d\'ivoire t\'y attend.' },
    etapes: {
      statistiques: ['L\'école de Saint-Dié', '1882. L\'école devient obligatoire de six à treize ans, pour les filles et pour les garçons. Saint-Dié est la ville natale de Jules Ferry. Dans le registre de l\'instituteur, des âges, des notes, des absences : à toi de les résumer.'],
      probabilites: ['Rennes', '1899. Le capitaine Dreyfus, innocent, est jugé une deuxième fois. Un expert prétend prouver sa culpabilité par un calcul de probabilités. Le mathématicien Henri Poincaré répond : ce calcul est faux.']
    }
  },
  geometrie: {
    lieu: { nom: 'De 1914 à nos jours', de: 'de notre temps', recit: 'Deux guerres mondiales, des droits gagnés, des peuples qui prennent leur indépendance, une Europe qui se construit. Les figures servent à soigner, à rebâtir, à viser le ciel. Notre-Dame garde l\'Équerre de jade.' },
    defi: { nom: 'Notre-Dame de Paris', recit: 'Décembre 2024. Cinq ans après l\'incendie, Notre-Dame rouvre. Charpentiers et tailleurs de pierre ont refait les gestes des bâtisseurs. Toutes les figures du voyage sont là, et l\'Équerre de jade aussi.' },
    etapes: {
      droites: ['Furnes', '1914. Près du front, Marie Curie équipe des voitures d\'appareils à rayons X. Deux clichés, deux droites : là où elles se coupent se trouve l\'éclat à retirer. Sa fille Irène fait ces relevés à Furnes.'],
      pythagore: ['Le Palais de la découverte', '1937. Depuis un an, la loi donne deux semaines de congés payés, et l\'on part à vélo ou en train. À Paris, un musée nouveau montre la science en train de se faire. Quel est le chemin le plus court ?'],
      thales: ['Clermont-Ferrand', '1943. L\'université de Strasbourg s\'est repliée ici. On y enseigne, on y résiste. Jacques Feldbau, mathématicien, est arrêté parce qu\'il est juif et déporté à Auschwitz. Son travail lui a survécu.'],
      agrandissements: ['Royan', '1945. Bombardée, la ville est presque entièrement détruite. Des architectes la redessinent : du plan à la rue, tout change d\'échelle. Cette année-là, les femmes votent pour la première fois.'],
      trigonometrie: ['Hammaguir', '26 novembre 1965. Du Sahara algérien, la fusée Diamant lance le premier satellite français. L\'Algérie est indépendante depuis trois ans. Un angle, une distance : au sol, on calcule l\'altitude.'],
      transformations: ['Strasbourg', '1979. Simone Veil, rescapée d\'Auschwitz, préside le premier Parlement européen élu par les citoyens. Sur le drapeau, douze étoiles en cercle. Passe-t-on de l\'une à l\'autre en tournant, ou en glissant ? Regarde bien leurs pointes.']
    }
  }
}).forEach(([id, t]) => {
  const m = MONDES.find(x => x.id === id); if (!m) return;
  m.lieux.france = t.lieu; m.defi.france = t.defi;
  for (const [e, [nom, recit]] of Object.entries(t.etapes)) { const x = m.etapes.find(y => y.id === e); if (x) x.lieux.france = { nom, recit }; }
});
/* Étapes sobres : le moteur lit les textes au moment de les afficher ; pendant une partie sobre, ils parlent d'essais et non de lanternes (ambiance.js pose l'indicateur). */
const SOBRE = { actif: false };
const selon = (gai, sobre) => ({ enumerable: true, get: () => (SOBRE.actif ? sobre : gai) });
UNIVERS.france = Object.defineProperties({
  nom: 'France', description: 'Une frise en ballon, de Clovis à nos jours',
  accroche: 'La route du brevet de maths, au fil des siècles.',
  histoire: 'Ton ballon suit le fil du temps. Cinq époques, de Clovis à l\'Europe d\'aujourd\'hui, avec des escales et un défi qui garde une relique. À chaque escale, cinq énigmes et trois lanternes : chaque erreur en éteint une. L\'histoire donne le décor, les maths donnent le cap.',
  titreCarte: 'La frise du brevet', demarrer: 'Déplier la frise', reprendre: 'Reprendre le voyage',
  monde: 'chapitre', lieu: 'escale', entrer: 'Atterrir', explorer: 'Ouvrir ce chapitre', retourRoute: 'Frise',
  enigme: 'Énigme', suivante: 'Énigme suivante',
  temps: 'Le temps est écoulé.', succesTitre: 'Étape franchie', defiTitre: 'Relique trouvée', succesRelique: r => `Tu repars avec ${r}.`,
  indice: 'Touche un chapitre pour l\'ouvrir.', indiceMonde: 'Touche une date, ou le phare de Lina.',
  quitter: 'Quitter cette escale ? Les réponses données ici ne seront pas comptées.', bientot: 'Cette date n\'est pas encore sur la frise. Elle arrive bientôt.',
  defiVerrou: n => `Franchis les ${n} escales du chapitre pour atteindre le défi.`,
  finale: { nom: 'Le Panthéon', inconnu: 'Le Panthéon', titre: 'Épreuve finale', requis: n => `Réunis les ${n} reliques`, verrou: 'Les portes sont fermées. Réunis les cinq reliques pour qu\'elles s\'ouvrent.', recit: 'Les cinq reliques sont réunies : le Panthéon ouvre ses portes. Neuf questions, vingt minutes, sans calculatrice ni correction avant la fin, comme le jour J.' },
  deverrou: 'Les cinq reliques sont réunies : le Panthéon ouvre ses portes !', journal: 'Carnet de voyage', defiJour: 'Énigmes du jour',
  tresorTitre: 'Les portes du Panthéon s\'ouvrent',
  tresor: 'Sous la coupole, une boule de métal se balance au bout d\'un fil de 67 mètres. En 1851, Léon Foucault montra ici que la Terre tourne : d\'heure en heure, le pendule semble changer de cap. Ton diplôme t\'attend au pied du fil.',
  diplome: { titre: 'DNB des Siècles', sous: 'Diplôme National des Ballonnistes, épreuve de maths', jury: 'l\'Académie des voyageurs du temps', felicitations: 'avec les félicitations du jury, debout dans la nacelle' },
  relever: 'Relever le défi', ouvrir: 'Ouvrir les portes', sansNom: 'à l\'équipage qui a su lire la frise', venue: 'Venue',
  message: 'Le phare de Lina', messageOuvrir: 'Monter au phare', messageRecit: 'Le phare de Cordouan éclaire l\'estuaire de la Gironde depuis 1611. Lina, onze ans, habite un phare, elle aussi, et pose une question. Elle ne veut pas seulement la réponse : elle veut comprendre.',
  grades: { admis: 'Passager du temps', ab: 'Second de nacelle', b: 'Pilote de ballon', tb: 'Aéronaute', tbf: 'Aéronaute des Siècles' }, nomChamp: 'Ton nom (facultatif)'
}, {
  vie: selon('lanterne', 'essai'), vies: selon('lanternes', 'essais'), uneVie: selon('une lanterne', 'un essai'),
  bravo: selon(['La lanterne brille plus fort.', 'Le ballon prend de l\'altitude.', 'Le vent est avec toi.', 'Le cap est bon.'], ['C\'est juste.', 'Exact.', 'Oui, c\'est cela.']),
  rate: selon(['Une lanterne s\'éteint…', 'Le ballon perd de l\'altitude…', 'Coup de vent contraire.'], ['Ce n\'est pas la bonne réponse.', 'Non, pas tout à fait.']),
  echecTitre: selon('Voyage interrompu', 'À reprendre'),
  echec: selon('Ta dernière lanterne s\'est éteinte. Le ballon te ramène au départ.', 'Tu as utilisé tes trois essais. Relis les corrections, puis recommence quand tu veux.')
});
