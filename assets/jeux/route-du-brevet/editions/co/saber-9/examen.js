/* =====================================================================
   ÉDITION COLOMBIENNE · Saber 9 : format du simulacro
   ---------------------------------------------------------------------
   Tout ce qui dépend de l'examen est ici ; la banque (generateurs.js) et le moteur n'en savent rien. Un autre examen colombien
   (Saber 11) demande un autre dossier, avec son examen.js et son mondes.js.
   Source : Guía de orientación Saber 9, Icfes, 2025. Mathématiques : 24 questions à choix, quatre propositions, une seule bonne
   réponse ; composante « aleatorio » : 39 % (13 % de représentation et modélisation, 26 % de résolution de problèmes), soit
   environ neuf questions sur 24, dont trois de représentation. Le guide nomme la moyenne, la médiane, le mode, les combinaisons et les
   permutations, mais ni les quartiles ni la dispersion : les diagrammes de caja restent dans les étapes, pas dans le simulacro. La durée est un choix du jeu, pas une donnée officielle.
   ===================================================================== */
const EXAMEN = { id: 'saber-9', nom: 'Saber 9', cle: 'ruta-saber:9', secondes: 20 * 60, choixSeulement: true };
/* Même format que le plan français (mondes.js) : une case par question. */
const PLAN_BREVET = [
  { nom: 'Tablas de frecuencias', gens: ['rep.tabla', 'rep.intervalos'] },
  { nom: 'Lectura de gráficas', gens: ['rep.barras', 'rep.circular'] },
  { nom: 'Representación de datos', gens: ['rep.afirmacion', 'rep.sector'] },
  { nom: 'Medidas de tendencia central', gens: ['med.promedio', 'med.mediana', 'med.tabla', 'med.falta', 'med.agrupados'] },
  { nom: 'Principio multiplicativo', gens: ['con.menu', 'con.clave', 'con.fila', 'con.espacio'] },
  { nom: 'Permutaciones y combinaciones', gens: ['con.podio', 'con.parejas', 'con.pares'] },
  { nom: 'Probabilidad de un evento', gens: ['pro.balotas', 'pro.complemento', 'pro.union', 'pro.dados'] },
  { nom: 'Probabilidad experimental', gens: ['pro.cantidad', 'pro.frecuencia'] },
  { nom: 'Eventos sucesivos', gens: ['pro.reemplazo', 'pro.sinreemplazo'] }
];
