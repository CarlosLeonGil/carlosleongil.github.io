/* =====================================================================
   ÉDITION COLOMBIENNE · Saber 9 : format du simulacro
   ---------------------------------------------------------------------
   Tout ce qui dépend de l'examen est ici ; la banque (generateurs*.js) et le moteur n'en savent rien. Un autre examen colombien
   (Saber 11) demande un autre dossier, avec son examen.js et son mondes.js.
   Source : Guía de orientación Saber 9, Icfes, 2025. Mathématiques : 24 questions à choix, quatre propositions, une seule bonne réponse.
   - « Numérico-variacional », 47 % : environ onze questions. Le guide nomme les nombres réels et leurs opérations, la proportionnalité, les équations
     linéaires et quadratiques, les systèmes 2×2 et les représentations des fonctions linéaires, quadratiques et exponentielles.
   - « Aleatorio », 39 % (13 % de représentation et modélisation, 26 % de résolution de problèmes) : environ neuf questions, dont trois de
     représentation. Le guide nomme la moyenne, la médiane, le mode, les combinaisons et les permutations.
   - « Espacial-métrico », 14 % : environ quatre questions, à écrire avec le monde « espacial ».
   Ce que le guide ne nomme pas reste dans les étapes, hors du simulacro : notation scientifique, quartiles et diagrammes de caja.
   La durée est un choix du jeu, pas une donnée officielle : un peu plus de deux minutes par question.
   ===================================================================== */
const EXAMEN = { id: 'saber-9', nom: 'Saber 9', cle: 'ruta-saber:9', secondes: 45 * 60, total: 24, choixSeulement: true };
/* Même format que le plan français (mondes.js) : une case par question. monde : la composante du guide. */
const PLAN_BREVET = [
  { monde: 'numerico', nom: 'Números reales', gens: ['rea.mayor', 'rea.raiz', 'rea.distancia', 'rea.recta'] },
  { monde: 'numerico', nom: 'Operaciones y porcentajes', gens: ['rea.finca', 'prp.descuento'] },
  { monde: 'numerico', nom: 'Proporcionalidad directa', gens: ['prp.directa', 'prp.sombra', 'prp.escala'] },
  { monde: 'numerico', nom: 'Proporcionalidad inversa', gens: ['prp.inversa', 'prp.tabla'] },
  { monde: 'numerico', nom: 'Ecuaciones lineales', gens: ['ecu.lineal', 'ecu.parentesis', 'ecu.fraccion', 'ecu.problema', 'ecu.plantear'] },
  { monde: 'numerico', nom: 'Ecuaciones cuadráticas', gens: ['ecu.factores', 'ecu.trinomio', 'ecu.caida', 'ecu.soluciones'] },
  { monde: 'numerico', nom: 'Solución de un sistema', gens: ['sis.pareja', 'sis.cuantas', 'sis.grafico'] },
  { monde: 'numerico', nom: 'Problemas con dos incógnitas', gens: ['sis.problema', 'sis.plantear', 'sis.tejo'] },
  { monde: 'numerico', nom: 'Función lineal', gens: ['lin.recta', 'lin.tabla', 'lin.modelo', 'lin.pendiente'] },
  { monde: 'numerico', nom: 'Función cuadrática', gens: ['cua.grafica', 'cua.ceros', 'cua.leer'] },
  { monde: 'numerico', nom: 'Función exponencial', gens: ['exp.grafica', 'exp.modelo', 'exp.duplica', 'exp.tabla'] },
  { monde: 'aleatorio', nom: 'Tablas de frecuencias', gens: ['rep.tabla', 'rep.intervalos'] },
  { monde: 'aleatorio', nom: 'Lectura de gráficas', gens: ['rep.barras', 'rep.circular'] },
  { monde: 'aleatorio', nom: 'Representación de datos', gens: ['rep.afirmacion', 'rep.sector'] },
  { monde: 'aleatorio', nom: 'Medidas de tendencia central', gens: ['med.promedio', 'med.mediana', 'med.tabla', 'med.falta', 'med.agrupados'] },
  { monde: 'aleatorio', nom: 'Principio multiplicativo', gens: ['con.menu', 'con.clave', 'con.fila', 'con.espacio'] },
  { monde: 'aleatorio', nom: 'Permutaciones y combinaciones', gens: ['con.podio', 'con.parejas', 'con.pares'] },
  { monde: 'aleatorio', nom: 'Probabilidad de un evento', gens: ['pro.balotas', 'pro.complemento', 'pro.union', 'pro.dados'] },
  { monde: 'aleatorio', nom: 'Probabilidad experimental', gens: ['pro.cantidad', 'pro.frecuencia'] },
  { monde: 'aleatorio', nom: 'Eventos sucesivos', gens: ['pro.reemplazo', 'pro.sinreemplazo'] }
];
