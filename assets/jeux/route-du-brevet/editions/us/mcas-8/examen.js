/* =====================================================================
   ÉDITION DU MASSACHUSETTS · MCAS, mathématiques, grade 8 : format de l'entraînement
   ---------------------------------------------------------------------
   Tout ce qui dépend de l'examen est ici ; la banque (generateurs.js) et le moteur n'en savent rien. Un autre niveau (grade 10) demande
   un autre dossier, avec son examen.js et son mondes.js.
   Sources : MCAS 2023 Technical Report et RICAS Grade 8 Mathematics fact sheet (même épreuve, au Rhode Island) : deux sessions, la première
   sans calculatrice ; 40 questions communes, 54 points ; parts des quatre domaines, à 5 points près : nombres et équations 40 %, fonctions
   20 %, géométrie 30 %, statistiques et probabilités 10 %. Fonctions : huit questions sur 40 dans les sujets publiés de 2024 et de 2026.
   Le MCAS mêle questions à choix et réponses à écrire : l'entraînement aussi. Sa durée est un choix du jeu, pas une donnée officielle.
   ===================================================================== */
const EXAMEN = { id: 'mcas-8', nom: 'Grade 8 MCAS', cle: 'mcas-trail:8', secondes: 20 * 60, mention: 'Trial version, not affiliated with the Massachusetts Department of Elementary and Secondary Education (DESE). All questions are original.' };
/* Même format que le plan français (mondes.js) : une case par question. */
const PLAN_BREVET = [
  { nom: 'What is a function?', gens: ['fun.relation', 'fun.missing'] },
  { nom: 'Inputs and outputs', gens: ['fun.rule', 'fun.square', 'fun.input', 'fun.graph'] },
  { nom: 'Slope and rate of change', gens: ['rate.points', 'rate.table', 'rate.graph', 'rate.next'] },
  { nom: 'Compare functions', gens: ['rate.compare', 'rate.linear'] },
  { nom: 'Build a linear model', gens: ['model.initial', 'model.fee', 'model.expression'] },
  { nom: 'Use a linear model', gens: ['model.total', 'model.solve', 'model.graph'] },
  { nom: 'Graph stories', gens: ['story.which', 'story.fastest'] },
  { nom: 'Read a graph', gens: ['story.speed', 'story.stop', 'story.tide'] }
];
