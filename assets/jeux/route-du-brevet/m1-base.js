/* ===================== La Route du Brevet · moteur 1/4 : base ===================== */

/* ---------- Réglages du jeu ---------- */
const NB_VIES = 3;                      // torches / boucliers par partie
const NB_ETAPE = 5;                     // questions par île ou planète
const NB_DEFI = 6;                      // questions du défi d'un monde
const NB_JOUR = 5;                      // énigmes du jour
const DUREE_EPREUVE = 20 * 60;          // secondes : partie 1 du brevet (automatismes)
const DATE_BREVET = '2027-06-28';       // épreuve de mathématiques du DNB 2027 (10 h – 12 h)
const CLE = 'route-du-brevet:v1';
const INTERVALLES = [0, 1, 3, 7, 14, 30]; // jours avant de revoir une compétence, selon sa boîte
const dureeChrono = q => (q.type === 'qcm' || q.type === 'vf' ? 30 : 60);

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduit = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const tactile = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const hasard = a => a[Math.floor(Math.random() * a.length)];
const melange = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const echap = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LETTRES = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
const enLettres = n => LETTRES[n] || String(n);
const ORDINAUX = ['', 'première', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième'];
const f1 = n => Math.round(n * 10) / 10;
const pl = n => (n > 1 ? 's' : '');
function graine(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hache(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const jourISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const veille = () => { const d = new Date(); d.setDate(d.getDate() - 1); return jourISO(d); };
function joursAvant(iso) { const a = new Date(); a.setHours(0, 0, 0, 0); return Math.round((new Date(iso + 'T00:00:00') - a) / 864e5); }
const virgule = (x, n = 1) => { const r = Math.round(x * 10 ** n) / 10 ** n; return Number.isInteger(r) ? String(r) : r.toFixed(n).replace('.', ','); };
const dateFr = (t, format) => new Intl.DateTimeFormat('fr-FR', format).format(new Date(t)).replace(/^1 /, '1er ').replace(' ', '\u00A0'); // « 1er janvier », sans coupure après le jour
const dateCourte = t => dateFr(t, { day: 'numeric', month: 'short' });
const dateLongue = t => dateFr(t, { dateStyle: 'long' });
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const dureeTexte = s => `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;

/* ---------- Typographie française et mathématiques ---------- */
function typo(s) {
  return String(s)
    .replace(/'/g, '\u2019')
    .replace(/ ([;!?])/g, '\u202F$1')
    .replace(/ :/g, '\u00A0:')
    .replace(/« /g, '«\u00A0').replace(/ »/g, '\u00A0»')
    .replace(/(\d) (cm²|cm³|m²|m³|cm|mm|km\/h|km|kg|min|m|g|h|s|€|%|°C)(?![\p{L}\d])/gu, '$1\u00A0$2')
    .replace(/\b(\d+)(er|re|e)\b/g, '$1<sup>$2</sup>');
}
function texRepli(t) {
  const R = [
    [/\\left|\\right/g, ''], [/\\text\{([^{}]*)\}/g, '$1'],
    [/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)'], [/\((\w+)\)\/\((\w+)\)/g, '$1/$2'],
    [/\\sqrt\{([^{}]*)\}/g, '√($1)'], [/\\widehat\{([^{}]*)\}/g, 'angle $1'],
    [/\^\{([^{}]*)\}/g, '<sup>$1</sup>'], [/\^(\w)/g, '<sup>$1</sup>'],
    [/\\times/g, '×'], [/\\div/g, '÷'], [/\\neq/g, '≠'], [/\\approx/g, '≈'], [/\\leqslant/g, '≤'], [/\\geqslant/g, '≥'],
    [/\\parallel/g, '∥'], [/\\in\b/g, '∈'], [/\\perp/g, '⊥'], [/\\cdot/g, '·'], [/\\(arccos|arcsin|arctan|cos|sin|tan)\b/g, '$1'], [/\\mapsto/g, '↦'],
    [/\{,\}/g, ','], [/\\,/g, '\u202F'], [/\\;/g, ' '], [/\\%/g, '%'], [/[{}]/g, '']
  ];
  let s = t; for (const [a, b] of R) s = s.replace(a, b); return s;
}
/* Coupe « a = b = c » après chaque relation (=, ≈, <…) écrite hors des accolades : « a = », « b = », « c ». */
function bouts(t) {
  let n = 0, i = 0; const l = [], r = /[{}]|\\left|\\right|(?:=|<|>|\\to|\\approx|\\neq|\\leqslant|\\geqslant)(?= )/g;
  for (let m; (m = r.exec(t));) { if (m[0] === '{' || m[0] === '\\left') n++; else if (m[0] === '}' || m[0] === '\\right') n--; else if (!n) { l.push(t.slice(i, r.lastIndex) + '{}'); i = r.lastIndex; } }
  return [...l, t.slice(i)];
}
/* Une formule courte (44 signes de LaTeX au plus) forme un bloc, coupé seulement s'il est plus large que la carte. Une suite d'égalités
   se coupe après un signe =, jamais au milieu d'un calcul ; les lecteurs d'écran la reçoivent en entier.
   suite : signe ou unité qui suit la formule et ne doit pas passer seul à la ligne. */
function formule(t, suite) {
  const rendu = (x, output) => window.katex.renderToString(x, { throwOnError: false, output }).replace(/<mi mathvariant="script">C<\/mi>/g, '<mi>𝒞</mi>'); /* MathML actuel : la lettre ronde elle-même, l'attribut est abandonné */
  const bloc = x => `<span class="m-nb">${x}</span>`, court = t.length <= 44, l = bouts(t), h = rendu(t, 'htmlAndMathml');
  if (l.length < (court ? 3 : 2)) return court ? bloc(h + suite) : h + suite;
  const coupe = h.slice(0, h.indexOf('<span class="katex-html"')) + '</span>' + l.map((x, i) => bloc(rendu(x, 'html') + (i === l.length - 1 ? suite : ''))).join('');
  return court ? bloc(coupe) : coupe;
}
function tex(t, suite = '') {
  if (window.katex) { try { return formule(t, suite); } catch (e) { /* repli */ } }
  return `<span class="tex-repli">${texRepli(t)}</span>${suite}`;
}
const UNITE = /^ (cm²|cm³|m²|m³|cm|mm|km\/h|km|kg|min|m|g|h|s|€|%|°C)(?![\p{L}\d])/u;
const SUITE = /^[\u00A0\u202F°%.,;:!?)»][^ <]*/;
const fmt = s => {
  const p = String(s).split(/(\$[^$]+\$)/g).map((x, i) => (i % 2 ? x.slice(1, -1) : typo(i && UNITE.test(x) ? '\u00A0' + x.slice(1) : x)));
  return p.map((x, i) => (i % 2 ? tex(x, (p[i + 1].match(SUITE) || [''])[0]) : i ? x.replace(SUITE, '') : x)).join('');
};
/* Texte à dire ou à copier, sans balise. KaTeX garde chaque formule en trois exemplaires (MathML, source LaTeX, dessin) : une seule écriture
   en ligne les remplace, tirée de la source ; les exposants y restent des exposants (x², 10⁻³). */
const EXPOSANTS = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '+': '⁺', n: 'ⁿ' };
const enLigne = t => texRepli(t).replace(/<sup>(.*?)<\/sup>/g, (m, e) => ([...e].every(c => EXPOSANTS[c]) ? [...e].map(c => EXPOSANTS[c]).join('') : `^(${e})`)).replace(/<[^>]+>/g, '');
const brut = s => {
  const t = document.createElement('template'); t.innerHTML = String(s).replace(/\$([^$]+)\$/g, (m, x) => echap(enLigne(x)));
  t.content.querySelectorAll('.katex').forEach(k => { const source = k.querySelector('annotation'); k.replaceWith(source ? enLigne(source.textContent) : ''); });
  t.content.querySelectorAll('[aria-hidden="true"]').forEach(e => e.remove());
  t.content.querySelectorAll('p, li, div, h3, h4, br, button').forEach(e => e.after(' '));
  return t.content.textContent.replace(/\s+/g, ' ').trim();
};

/* ---------- État et sauvegarde ---------- */
/* Forme et contrôle de la sauvegarde : etat.js.
   Le jeu peut être ouvert dans plusieurs onglets, et chacun enregistre l'état entier : un onglet resté en arrière effacerait
   ce que les autres ont enregistré. Chacun retient donc le dernier texte lu ou écrit, et relit la sauvegarde si elle a changé
   depuis : avant d'enregistrer un résultat (relire), et quand on revient à lui (rattraper, dans m4-interface.js). */
let texteConnu = null;
let ailleurs = '';                      // ce qu'un autre onglet a fait et que l'écran ne montre pas encore : 'ecrit' ou 'efface'
function charger() {
  let brut = null;
  try { texteConnu = localStorage.getItem(CLE); brut = JSON.parse(texteConnu); } catch (e) { /* stockage indisponible ou sauvegarde illisible */ }
  return validerEtat(brut, { univers: Object.keys(UNIVERS), mondes: MONDES.map(m => m.id) });
}
let S = charger();
function relire() {
  let texte; try { texte = localStorage.getItem(CLE); } catch (e) { return; }
  if (texte === texteConnu) return;
  S = charger(); if (ailleurs !== 'efface') ailleurs = texte === null ? 'efface' : 'ecrit';
}
function sauver() { try { const texte = JSON.stringify(S); localStorage.setItem(CLE, texte); texteConnu = texte; } catch (e) { /* navigation privée */ } }
function oublier() { try { localStorage.removeItem(CLE); texteConnu = null; } catch (e) { /* navigation privée */ } }
const U = () => UNIVERS[S.univers];

/* ---------- Mondes, étapes, compétences ---------- */
const ETAPES = [];
for (const m of MONDES) for (const e of m.etapes) { e.monde = m.id; ETAPES.push(e); }
const monde = id => MONDES.find(m => m.id === id);
const etape = id => ETAPES.find(e => e.id === id);
function mondeOuvert(m) { const o = OUVERTURE[m.id]; if (o === undefined || o === true) return true; if (!o) return false; return joursAvant(o) <= 0; }
const jouable = e => !!e && !e.bientot && Array.isArray(e.items) && e.items.length > 0 && mondeOuvert(monde(e.monde));
const etapesJouables = m => m.etapes.filter(jouable);
/* comp : ce que suit la révision espacée, soit un générateur (« frac.somme »), soit une question de cours (« fixe:thales:3 ») ou de
   raisonnement (« plus:thales:12 »), désignée par son étape et son numéro : une question ratée est celle qui revient. */
function itemsEtape(e) {
  return (e.items || []).filter(it => !it.gen || GEN[it.gen]).map(it => {
    const commun = { poids: it.poids || 1, e, horsPlan: !!it.horsPlan, aide: it.aide };
    return it.gen ? { ...commun, gen: it.gen, comp: it.gen } : { ...commun, fixe: it, comp: `${it.horsPlan ? 'plus' : 'fixe'}:${e.id}:${it.id}` };
  });
}
/* Compétences du brevet travaillées dans une étape : sans « Pour aller plus loin », qui reste facultatif. Dans les bilans (barres,
   estimation), les questions de cours d'une étape comptent ensemble pour une seule compétence, « fixe:thales ». */
const groupe = c => (/^(fixe|plus):/.test(c) ? c.split(':', 2).join(':') : c);
const compsEtape = e => [...new Set(itemsEtape(e).filter(it => !it.horsPlan).map(it => groupe(it.comp)))];
const COURS = {};
for (const e of ETAPES) for (const it of itemsEtape(e)) if (it.fixe && !it.horsPlan) (COURS[groupe(it.comp)] = COURS[groupe(it.comp)] || []).push(it.comp);
/* Suivi d'une compétence de bilan. Pour un groupe : la moyenne de ses questions, à revoir dès qu'une seule est ratée. Les sauvegardes
   d'avant décembre 2026 suivaient l'étape entière sous « fixe:thales » : ce résultat ancien compte encore dans la moyenne. */
function suivi(c) {
  const ancien = S.comp[c], vues = (COURS[c] || []).map(x => S.comp[x]).filter(s => s && s.n);
  if (!vues.length) return ancien;
  const tout = ancien && ancien.n ? [...vues, ancien] : vues, n = tout.reduce((t, s) => t + s.n, 0);
  return { n, ew: tout.reduce((t, s) => t + s.ew * s.n, 0) / n, dr: vues.every(s => s.dr) ? 1 : 0, b: vues.reduce((t, s) => t + s.b, 0) / COURS[c].length };
}
const GEN_ETAPE = {};
for (const e of ETAPES) for (const it of e.items || []) if (it.gen && !GEN_ETAPE[it.gen]) GEN_ETAPE[it.gen] = e.id;
function nomComp(c) {
  const [genre, id] = c.split(':'), e = id && etape(id);
  return e ? `${e.titre} : ${genre === 'plus' ? 'raisonnement' : 'questions de cours'}` : NOMS_GEN[c] || c;
}

const progE = id => S.etapes[id] || { etoiles: 0, meilleur: 0, essais: 0, faite: false };
const progM = id => S.mondes[id] || { etoiles: 0, meilleur: 0, essais: 0, relique: false };
const nbReliques = () => MONDES.filter(m => progM(m.id).relique).length;
const finaleOuverte = () => nbReliques() === MONDES.length;
const defiOuvert = m => etapesJouables(m).length > 0 && etapesJouables(m).every(e => progE(e.id).faite);
const etoilesFinale = () => { const n = S.finale.meilleure || 0; return n >= 16 ? 3 : n >= 12 ? 2 : n >= 10 ? 1 : 0; };
const totalEtoiles = () => ETAPES.filter(jouable).reduce((t, e) => t + progE(e.id).etoiles, 0) + MONDES.reduce((t, m) => t + progM(m.id).etoiles, 0) + etoilesFinale();
const maxEtoiles = () => 3 * (ETAPES.filter(jouable).length + MONDES.length + 1);
const deLieu = nom => /^(Île|Î)/.test(nom) ? `de l'${nom}` : /^L['’]/.test(nom) ? `de l${nom.slice(1)}` : /^Le /.test(nom) ? `du ${nom.slice(3)}` : /^La /.test(nom) ? `de la ${nom.slice(3)}` : /^[AEIOUYÉÈÊÎÔ]/i.test(nom) ? `d'${nom}` : `de ${nom}`;
const nomEtape = e => e.lieux[S.univers].nom;
const nomMonde = m => m.lieux[S.univers].nom;
const nomDefi = m => m.defi[S.univers].nom;

/* Notes et mentions (barèmes du brevet) */
const mentionDe = n => (n >= 18 ? 'tbf' : n >= 16 ? 'tb' : n >= 14 ? 'b' : n >= 12 ? 'ab' : n >= 10 ? 'admis' : '');
const MENTIONS = { admis: 'Obtenu sans mention', ab: 'Mention Assez bien', b: 'Mention Bien', tb: 'Mention Très bien', tbf: 'Mention Très bien' };

/* ---------- Icônes ---------- */
const ICONE = {
  etoile: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.4l2.9 6.2 6.8.8-5 4.6 1.4 6.7L12 17.3l-6.1 3.4 1.4-6.7-5-4.6 6.8-.8z"/></svg>',
  son: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.2h3.6L12.5 5v14l-4.9-4.2H4z"/><path d="M15.6 8.6a4.8 4.8 0 0 1 0 6.8M18.2 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  muet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.2h3.6L12.5 5v14l-4.9-4.2H4z"/><path d="M15.8 9.4l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  journal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 5.2c2.7-1 5.5-.9 8.5.9v13.3c-3-1.8-5.8-1.9-8.5-.9zM20.5 5.2c-2.7-1-5.5-.9-8.5.9v13.3c3-1.8 5.8-1.9 8.5-.9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 9.2c1.4-.3 2.8-.1 4 .5M6 12.4c1.4-.3 2.8-.1 4 .5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  croix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  v: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  pouce: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11l3.4-7.4c1.5 0 2.5 1.1 2.5 2.6v3.4h4.6c1.3 0 2.2 1.2 1.9 2.4l-1.5 6.2c-.2.9-1 1.5-1.9 1.5H8zM8 11H4v8.7h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sablier: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12M6 21h12M7.2 3c0 5 4.8 6 4.8 9s-4.8 4-4.8 9M16.8 3c0 5-4.8 6-4.8 9s4.8 4 4.8 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9.4 18.6c1.1-1.7 4.1-1.7 5.2 0z" fill="currentColor"/></svg>',
  verrou: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="1.5" fill="currentColor"/><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  suppr: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5h11v13H9l-6-6.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  gauche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  droite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  feu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c3.6 3.7 6.2 7 6.2 11a6.2 6.2 0 0 1-12.4 0c0-2.6 1.3-4.4 2.6-6 .3 1.8 1.1 2.9 2.2 3.3C10.3 8 10.9 5.2 12 2.5z" fill="currentColor"/></svg>'
};
const VIE = {
  archipel: '<svg viewBox="0 0 26 34" class="vie" aria-hidden="true"><path class="fumee" d="M13 12c-2-2 2-4 0-6s2-4 0-6"/><path class="flamme" d="M13 1.5C16.5 5 18.2 7.8 17.6 10.6 17.1 12.9 15.1 14 13 14S8.9 12.9 8.4 10.6C7.8 7.9 9.6 6.2 10.4 3.9 11.2 5.6 12.2 5.2 13 1.5Z"/><path class="coeur" d="M13 6C14.7 8.4 15.3 9.8 14.8 11.2 14.5 12.1 13.8 12.6 13 12.6S11.5 12.1 11.2 11.3C10.8 10 11.6 8.6 13 6Z"/><path class="coupe" d="M7.5 13.6H18.5L16.3 17.6H9.7Z"/><path class="manche" d="M11 17.6H15L14 32.5H12Z"/></svg>',
  galaxie: '<svg viewBox="0 0 28 32" class="vie" aria-hidden="true"><path class="bouclier" d="M14 2.5l10.5 3.8v8.6c0 6.6-4.6 11.8-10.5 14.6C8.1 26.7 3.5 21.5 3.5 14.9V6.3z"/><path class="eclat" d="M14 7.5l5.8 2.2v5.2c0 3.9-2.5 7-5.8 8.9z"/><path class="fissure" d="M12 6l3 6-3 4 3 5-2 6"/></svg>'
};

/* ---------- Glyphes des mondes et des étapes (repère centré, ±20) ---------- */
const G = (attrs, corps) => `<g ${attrs}>${corps}</g>`;
const TRAIT = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const GLYPHE = {
  pythagore: '<g transform="scale(1.42) translate(0 -1)" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"><path d="M-4 4H4V12H-4Z" fill="currentColor" fill-opacity=".2"/><path d="M-4 4V-2H-10V4Z" fill="currentColor" fill-opacity=".2"/><path d="M4 4L-4 -2L2 -10L10 -4Z" fill="currentColor" fill-opacity=".34"/><path d="M-4 4H4L-4 -2Z" fill="currentColor" fill-opacity=".72"/></g>',
  thales: '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M0 -14L-14 12H14Z" fill="currentColor" fill-opacity=".14"/><path d="M0 -14L-7 -1H7Z" fill="currentColor" fill-opacity=".5" stroke="none"/><path d="M-10.5 -1H10.5"/><path d="M-1.8 -3.4L1 -1L-1.8 1.4" stroke-width="1.3"/><path d="M-1.8 9.6L1 12L-1.8 14.4" stroke-width="1.3"/></g>',
  puissances: '<g fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><rect x="-14" y="9" width="5.5" height="3" fill-opacity=".35"/><rect x="-6.8" y="6" width="5.5" height="6" fill-opacity=".5"/><rect x=".4" y="0" width="5.5" height="12" fill-opacity=".68"/><rect x="7.6" y="-12" width="5.5" height="24" fill-opacity=".88"/><path d="M-16 12.6H16" fill="none" stroke-width="1.5"/></g>',
  droites: (() => {
    const R = 13, V = [-95, 160, 35].map(d => d * Math.PI / 180).map(a => [R * Math.cos(a), 1 + R * Math.sin(a)]);
    let s = '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><circle cx="0" cy="1" r="13" stroke-width="1.2"/>';
    s += `<path d="M${V.map(v => f1(v[0]) + ' ' + f1(v[1])).join('L')}Z" fill="currentColor" fill-opacity=".2"/>`;
    for (let i = 0; i < 3; i++) { const a = V[i], b = V[(i + 1) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1], l = Math.hypot(m[0], m[1]); s += `<path d="M0 1L${f1(m[0] / l * R)} ${f1(1 + m[1] / l * R)}" stroke-dasharray="2 2" stroke-width="1.2"/>`; }
    return s + '<circle cx="0" cy="1" r="1.9" fill="currentColor" stroke="none"/></g>';
  })(),
  finale: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M0 -17V-13.5"/><circle cx="0" cy="-11" r="2.6" fill="currentColor"/><path d="M-1.4 -8.8L-9 12"/><path d="M1.4 -8.8L8 9.5"/><path d="M8 9.5L9.2 13" stroke-width="1.3"/><path d="M-13 13.5Q0 20 13 13.5" stroke-dasharray="2.4 2.4" stroke-width="1.3"/></g>',
  nombres: G(TRAIT + ' stroke-width="1.6"', '<rect x="-15" y="-13" width="30" height="26" rx="1.5"/><path d="M-15 -6.5H15M-15 0H15M-15 6.5H15" stroke-width="1"/><g fill="currentColor" stroke="none"><circle cx="-10" cy="-6.5" r="2.7"/><circle cx="-4.6" cy="-6.5" r="2.7"/><circle cx="9" cy="-6.5" r="2.7"/><circle cx="-10" cy="0" r="2.7"/><circle cx="4" cy="0" r="2.7"/><circle cx="9.4" cy="0" r="2.7"/><circle cx="-10" cy="6.5" r="2.7"/><circle cx="-4.6" cy="6.5" r="2.7"/><circle cx=".8" cy="6.5" r="2.7"/><circle cx="9.4" cy="6.5" r="2.7"/></g>'),
  relatifs: G(TRAIT + ' stroke-width="1.6"', '<path d="M-16 5H16M-12.5 1.5L-16 5L-12.5 8.5M12.5 1.5L16 5L12.5 8.5"/><path d="M-8 2.6V7.4M8 2.6V7.4" stroke-width="1.2"/><path d="M0 1V9" stroke-width="2"/><path d="M-12 -8H-4" stroke-width="2.4"/><path d="M4 -8H12M8 -12V-4" stroke-width="2.4"/>'),
  fractions: G('stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"', '<path d="M0 0V-14A14 14 0 1 1 -14 0Z" fill="currentColor" fill-opacity=".42"/><circle r="14" fill="none"/><path d="M0 -14V14M-14 0H14" fill="none" stroke-width="1.2"/>'),
  racines: G(TRAIT + ' stroke-width="1.8"', '<path d="M-17 3L-13 1L-7 12L0 -12H16"/><rect x="2" y="-6" width="11" height="11" fill="currentColor" fill-opacity=".3" stroke-width="1.3"/>'),
  litteral: G(TRAIT + ' stroke-width="1.7"', '<circle cx="-8" cy="0" r="7.5"/><path d="M-0.5 0H16M10 0V6.5M14.5 0V5"/><path d="M-11 -3L-5 3M-5 -3L-11 3" stroke-width="1.6"/>'),
  equations: G(TRAIT + ' stroke-width="2.1"', '<path d="M-16 -6L-6 6M-6 -6L-16 6"/><path d="M-1 -3.5H8M-1 3.5H8"/><circle cx="13.5" cy="0" r="2.6" fill="currentColor" stroke="none"/>'),
  programmes: G(TRAIT + ' stroke-width="1.5"', '<rect x="-16" y="-15" width="12" height="8" rx="1"/><rect x="-6" y="-4" width="12" height="8" rx="1" fill="currentColor" fill-opacity=".3"/><rect x="4" y="7" width="12" height="8" rx="1"/><path d="M-10 -7V0H-6M0 4V11H4"/>'),
  scratch: G('fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"', '<path d="M-15 -11H-8Q-7 -7 -3 -7Q1 -7 2 -11H15V-1H-15Z" fill-opacity=".3"/><path d="M-15 2H-8Q-7 6 -3 6Q1 6 2 2H15V12H-15Z" fill-opacity=".6"/>'),
  proportions: G(TRAIT + ' stroke-width="1.6"', '<path d="M0 -13V12M-7 12.5H7M-14 -9H14"/><circle cx="0" cy="-13.5" r="1.8" fill="currentColor"/><path d="M-14 -9L-18 2M-14 -9L-10 2M14 -9L10 2M14 -9L18 2"/><path d="M-19 2Q-14 7 -9 2ZM9 2Q14 7 19 2Z" fill="currentColor" fill-opacity=".35"/>'),
  pourcentages: G(TRAIT + ' stroke-width="2"', '<circle cx="-7.5" cy="-7.5" r="4.6"/><circle cx="7.5" cy="7.5" r="4.6"/><path d="M11.5 -12.5L-11.5 12.5"/>'),
  fonctions: G(TRAIT, '<path d="M-16 12H16M-11 16V-16" stroke-width="1.4"/><path d="M-16 10L15 -12" stroke-width="2.1"/><circle cx="2" cy="-1.4" r="2.4" fill="currentColor" stroke="none"/>'),
  graphiques: G(TRAIT, '<path d="M-16 12H16M-11 16V-16" stroke-width="1.4"/><path d="M-14 8C-7 -14 2 12 15 -11" stroke-width="2.1"/>'),
  hasard: '<g transform="rotate(-12)"><rect x="-13" y="-13" width="26" height="26" rx="5" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.7"/><g fill="currentColor"><circle cx="-6.2" cy="-6.2" r="2.6"/><circle cx="6.2" cy="6.2" r="2.6"/><circle r="2.6"/><circle cx="6.2" cy="-6.2" r="2.6"/><circle cx="-6.2" cy="6.2" r="2.6"/></g></g>',
  statistiques: G('fill="currentColor" stroke="currentColor" stroke-width="1.2"', '<rect x="-14" y="1" width="6" height="11" fill-opacity=".4"/><rect x="-5" y="-9" width="6" height="21" fill-opacity=".65"/><rect x="4" y="-3" width="6" height="15" fill-opacity=".5"/><path d="M-17 12.5H17" fill="none" stroke-width="1.5"/><path d="M-17 -1H17" fill="none" stroke-dasharray="2.6 2.2" stroke-width="1.4"/>'),
  probabilites: G('stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"', '<path d="M-8 -14H8M-6 -14V-9C-13 -6 -15 2 -12 8C-9 13.5 9 13.5 12 8C15 2 13 -6 6 -9V-14" fill="none"/><circle cx="-4.5" cy="5" r="3.3" fill="currentColor"/><circle cx="4.5" cy="5.5" r="3.3" fill="currentColor" fill-opacity=".35"/><circle cx="0" cy="-1.5" r="3.3" fill="currentColor" fill-opacity=".7"/>'),
  geometrie: G('stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"', '<path d="M-14 14V-15L15 14ZM-9 9V-3L3 9Z" fill="currentColor" fill-opacity=".35" fill-rule="evenodd"/><path d="M-14 9H-11M-14 4H-12M-14 -1H-11M-14 -6H-12" fill="none" stroke-width="1.1"/>'),
  agrandissements: G('stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"', '<path d="M-15 13L1 -15L17 13Z" fill="none"/><path d="M-15 13L-7 -1L1 13Z" fill="currentColor" fill-opacity=".45"/>'),
  trigo: G(TRAIT + ' stroke-width="1.6"', '<path d="M-15 12H15V-13Z"/><path d="M10 12V7H15" stroke-width="1.2"/><path d="M-6 12A9 9 0 0 0 -8.1 6.2" stroke-width="1.5"/>'),
  transformations: G('stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"', '<path d="M0 -16V16" stroke-dasharray="3 2.5" fill="none"/><path d="M-4 -9L-15 -3L-6 10Z" fill="currentColor" fill-opacity=".55"/><path d="M4 -9L15 -3L6 10Z" fill="currentColor" fill-opacity=".15"/>')
};
const glyphe = nom => GLYPHE[nom] || GLYPHE.finale;
const svgGlyphe = (nom, cls = '') => `<svg viewBox="-20 -20 40 40" class="glyphe ${cls}" aria-hidden="true">${glyphe(nom)}</svg>`;
const etoilesHTML = n => `<span class="etoiles-html" role="img" aria-label="${n} étoile${pl(n)} sur 3">${[0, 1, 2].map(i => ICONE.etoile.replace('<svg', `<svg class="${i < n ? '' : 'vide'}"`)).join('')}</span>`;

/* ---------- Figures géométriques des énoncés ---------- */
const V2 = (x, y) => ({ x, y });
const plus = (a, b) => V2(a.x + b.x, a.y + b.y), moins = (a, b) => V2(a.x - b.x, a.y - b.y), fois = (a, k) => V2(a.x * k, a.y * k);
const norme = a => Math.hypot(a.x, a.y), unite = a => fois(a, 1 / norme(a)), entre = (a, b, t) => plus(a, fois(moins(b, a), t));
const PT = p => `${f1(p.x)} ${f1(p.y)}`;
const trait = (a, b, cls = 'trait') => `<path class="${cls}" d="M${PT(a)}L${PT(b)}"/>`;
const etiq = (p, t, dx, dy) => `<text x="${f1(p.x + dx)}" y="${f1(p.y + dy)}">${t}</text>`;
const point = p => `<circle class="pt" cx="${f1(p.x)}" cy="${f1(p.y)}" r="2.6"/>`;
function angleDroit(H, u, v, s = 10) { const a = plus(H, fois(u, s)), b = plus(a, fois(v, s)), c = plus(H, fois(v, s)); return `<path class="code" d="M${PT(a)}L${PT(b)}L${PT(c)}"/>`; }
function egaux(m, dir, n = 2) { const nr = V2(-dir.y, dir.x); let s = ''; for (let i = 0; i < n; i++) { const c = plus(m, fois(dir, (i - (n - 1) / 2) * 4.5)); s += `<path class="code" d="M${PT(plus(c, plus(fois(nr, 6.5), fois(dir, 2.5))))}L${PT(plus(c, plus(fois(nr, -6.5), fois(dir, -2.5))))}"/>`; } return s; }
function arcCode(A, d1, d2, r, codage = true) {
  const a1 = Math.atan2(d1.y, d1.x); let da = Math.atan2(d2.y, d2.x) - a1;
  while (da <= -Math.PI) da += 2 * Math.PI; while (da > Math.PI) da -= 2 * Math.PI;
  const am = a1 + da / 2, dm = V2(Math.cos(am), Math.sin(am));
  return `<path class="code" d="M${PT(plus(A, fois(d1, r)))}A${r} ${r} 0 0 ${da > 0 ? 1 : 0} ${PT(plus(A, fois(d2, r)))}"/>${codage ? `<path class="code" d="M${PT(plus(A, fois(dm, r - 4.5)))}L${PT(plus(A, fois(dm, r + 4.5)))}"/>` : ''}`;
}
const figSVG = (vb, corps) => `<svg class="fig" viewBox="${vb}" role="img" aria-label="Figure de l’énoncé">${corps}</svg><p class="fig-note">La figure n’est pas en vraie grandeur.</p>`;
function figDroite(type) {
  const A = V2(118, 30), B = V2(26, 180), C = V2(294, 180), u = unite(moins(C, B));
  const H = plus(B, fois(u, (A.x - B.x) * u.x + (A.y - B.y) * u.y)), I = entre(B, C, .5);
  let ligne = '', codes = '';
  if (type === 'hauteur') { const v = unite(moins(A, H)); ligne = trait(A, plus(H, fois(v, -18)), 'acc'); codes = angleDroit(H, u, v); }
  else if (type === 'mediane') { const d = unite(moins(I, A)); ligne = trait(A, plus(I, fois(d, 18)), 'acc'); codes = egaux(entre(B, I, .5), u) + egaux(entre(I, C, .5), u); }
  else if (type === 'mediatrice') { let n = V2(u.y, -u.x); if (n.y > 0) n = fois(n, -1); ligne = trait(plus(I, fois(n, 166)), plus(I, fois(n, -18)), 'acc'); codes = angleDroit(I, u, n) + egaux(entre(B, I, .5), u) + egaux(entre(I, C, .5), u); }
  else { const ab = norme(moins(B, A)), ac = norme(moins(C, A)), D = entre(B, C, ab / (ab + ac)), d = unite(moins(D, A)); ligne = trait(A, plus(D, fois(d, 18)), 'acc'); codes = arcCode(A, unite(moins(B, A)), d, 36) + arcCode(A, d, unite(moins(C, A)), 36); }
  return figSVG('0 0 320 210', `<path class="trait" d="M${PT(A)}L${PT(B)}L${PT(C)}Z"/>${ligne}${codes}${[A, B, C].map(point).join('')}${etiq(A, 'A', -4, -15)}${etiq(B, 'B', -14, 6)}${etiq(C, 'C', 14, 6)}`);
}
function figThales(tM, tN) {
  const A = V2(150, 26), B = V2(34, 190), C = V2(292, 190), M = entre(A, B, tM), N = entre(A, C, tN), d = unite(moins(N, M));
  return figSVG('0 0 320 212', `<path class="trait" d="M${PT(A)}L${PT(B)}L${PT(C)}Z"/>${trait(plus(M, fois(d, -22)), plus(N, fois(d, 22)), 'acc-plein')}${[A, B, C, M, N].map(point).join('')}${etiq(A, 'A', 0, -14)}${etiq(B, 'B', -14, 6)}${etiq(C, 'C', 14, 6)}${etiq(M, 'M', -17, -13)}${etiq(N, 'N', 17, -13)}`);
}
function figPapillon() {
  const A = V2(160, 122), B = V2(56, 198), C = V2(292, 198), k = .58, M = plus(A, fois(moins(A, B), k)), N = plus(A, fois(moins(A, C), k));
  return figSVG('0 0 340 216', `${trait(M, B)}${trait(N, C)}${trait(B, C)}${trait(M, N, 'acc-plein')}${[A, B, C, M, N].map(point).join('')}${etiq(A, 'A', 0, 20)}${etiq(B, 'B', -14, 6)}${etiq(C, 'C', 14, 6)}${etiq(M, 'M', 15, -6)}${etiq(N, 'N', -15, -6)}`);
}
/* Triangle ABC, M milieu de [BC], N sur [AM] avec AN = p/k AM ; le triangle ABN est coloré. */
function figAires({ p, k }) {
  const A = V2(118, 30), B = V2(26, 180), C = V2(294, 180), M = entre(B, C, .5), N = entre(A, M, p / k), u = unite(moins(C, B));
  return figSVG('0 0 320 212', `<path class="forme depart" d="M${PT(A)}L${PT(B)}L${PT(N)}Z"/><path class="trait" d="M${PT(A)}L${PT(B)}L${PT(C)}Z"/>${trait(A, M)}${egaux(entre(B, M, .5), u)}${egaux(entre(M, C, .5), u)}${[A, B, C, M, N].map(point).join('')}${etiq(A, 'A', -4, -15)}${etiq(B, 'B', -14, 6)}${etiq(C, 'C', 14, 6)}${etiq(M, 'M', 0, 21)}${etiq(N, 'N', 14, 8)}`);
}
/* Pavé droit en perspective cavalière, avec une tige qui relie deux sommets opposés. */
function figPave() {
  const P = ([x, y, z]) => V2(34 + 186 * x + 72 * z, 184 - 100 * y - 54 * z), arete = (a, b, cls) => trait(P(a), P(b), cls), D = [0, 0, 0], E = [1, 1, 1];
  const visibles = [[D, [1, 0, 0]], [[1, 0, 0], [1, 1, 0]], [[1, 1, 0], [0, 1, 0]], [[0, 1, 0], D], [[1, 0, 0], [1, 0, 1]], [[1, 1, 0], E], [[0, 1, 0], [0, 1, 1]], [[1, 0, 1], E], [E, [0, 1, 1]]];
  const cachees = [[D, [0, 0, 1]], [[0, 0, 1], [1, 0, 1]], [[0, 0, 1], [0, 1, 1]]];
  return figSVG('0 0 320 212', `${cachees.map(([a, b]) => arete(a, b, 'trait cache')).join('')}${visibles.map(([a, b]) => arete(a, b)).join('')}${arete(D, E, 'acc-plein')}${point(P(D))}${point(P(E))}`);
}
/* ---------- Trigonométrie ---------- */
const figDite = (vb, corps, alt) => figSVG(vb, corps).replace('Figure de l’énoncé', alt);
/* Mesure d'un angle : arc sans trait de codage, et texte sur la bissectrice, assez loin du sommet pour ne toucher aucun côté. */
function angleMesure(A, d1, d2, t, r = 28) {
  const b = unite(plus(d1, d2)), demi = Math.acos(d1.x * b.x + d1.y * b.y), d = Math.max(r + 17, (19 * Math.abs(b.y) + 11 * Math.abs(b.x)) / Math.tan(demi));
  return arcCode(A, d1, d2, r, false) + (t ? `<text class="nb" x="${f1(A.x + b.x * d)}" y="${f1(A.y + b.y * d)}">${t}</text>` : '');
}
/* Triangle rectangle : s = sommets, l'angle droit d'abord ; a = mesure de l'angle au deuxième sommet (le dessin la ramène entre 30° et 60° pour rester lisible) ;
   r = rotation, miroir ; angle = texte écrit dans cet angle ('' : arc seul ; absent : rien) ; cotes = { AB: '5 cm' }. */
function figRectangle({ s, a, r = 0, miroir, angle, cotes = {} }) {
  const b = Math.min(60, Math.max(30, a)) * Math.PI / 180, t = r * Math.PI / 180, brut = [V2(0, 0), V2(Math.cos(b), 0), V2(0, -Math.sin(b))].map(p => V2(miroir ? -p.x : p.x, p.y)).map(p => V2(p.x * Math.cos(t) - p.y * Math.sin(t), p.x * Math.sin(t) + p.y * Math.cos(t)));
  const x = brut.map(p => p.x), y = brut.map(p => p.y), l = Math.max(...x) - Math.min(...x), h = Math.max(...y) - Math.min(...y), k = Math.min(194 / l, 166 / h), H = h * k + 72;
  const P = brut.map(p => V2((p.x - Math.min(...x)) * k + (320 - l * k) / 2, (p.y - Math.min(...y)) * k + 36)), G = fois(P.reduce(plus), 1 / 3), [X, Y, Z] = P, vers = (p, q) => unite(moins(q, p));
  const nomme = P.map((p, i) => { const d = vers(G, p); return etiq(p, s[i], d.x * 17, d.y * 17); }).join('');
  const longueurs = [[0, 1, 2], [0, 2, 1], [1, 2, 0]].map(([i, j, o]) => {
    const c = cotes[[s[i], s[j]].sort().join('')]; if (!c) return '';
    const m = entre(P[i], P[j], .5), d = vers(P[i], P[j]); let n = V2(-d.y, d.x); if (n.x * (P[o].x - m.x) + n.y * (P[o].y - m.y) > 0) n = fois(n, -1);
    return `<text class="nb" x="${f1(m.x + n.x * (11 + 3.9 * c.length))}" y="${f1(m.y + n.y * 16)}">${c}</text>`;
  }).join('');
  const alt = [`Triangle ${s.slice().sort().join('')} rectangle en ${s[0]}.`, angle === undefined ? '' : `L’angle en ${s[1]} est marqué${angle && angle !== '?' ? ` : ${angle}` : ''}.`, ...Object.entries(cotes).map(([c, v]) => `${c} = ${v}.`)].filter(Boolean).join(' ');
  return figDite(`0 0 320 ${f1(H)}`, `<path class="trait" d="M${P.map(PT).join('L')}Z"/>${angleDroit(X, vers(X, Y), vers(X, Z), 12)}${angle === undefined ? '' : angleMesure(Y, vers(Y, X), vers(Y, Z), angle)}${P.map(point).join('')}${nomme}${longueurs}`, alt);
}
/* Quart de cercle de rayon 1 : M est à a degrés de l'axe horizontal. */
function figCercle({ a }) {
  const O = V2(62, 196), k = 150, t = a * Math.PI / 180, M = V2(O.x + k * Math.cos(t), O.y - k * Math.sin(t)), I = V2(O.x + k, O.y), J = V2(O.x, O.y - k);
  return figDite('0 0 270 226', `<path class="axe" d="M${O.x - 14} ${O.y}H${I.x + 34}m-7 -4l7 4l-7 4M${O.x} ${O.y + 14}V${J.y - 30}m-4 7l4 -7l4 7"/><path class="trait" d="M${PT(I)}A${k} ${k} 0 0 0 ${PT(J)}"/>${trait(M, V2(M.x, O.y), 'trait cache')}${trait(M, V2(O.x, M.y), 'trait cache')}${trait(O, M, 'acc-plein')}${angleMesure(O, V2(1, 0), unite(moins(M, O)), `${a}°`)}${point(M)}${etiq(M, 'M', 14, -11)}${etiq(O, 'O', -13, 14)}<text class="nb" x="${I.x}" y="${O.y + 17}">1</text><text class="nb" x="${O.x - 14}" y="${J.y}">1</text>`,
    `Quart de cercle de centre O et de rayon 1, dans un repère. Le rayon [OM] fait un angle de ${a}° avec l’axe horizontal.`);
}
/* Grande roue : r = rayon et h = hauteur du centre, écrits avec leur unité. */
function figRoue({ r, h }) {
  const O = V2(196, 100), k = 78, sol = 196, u = V2(Math.cos(-.5), Math.sin(-.5)), q = c => V2(O.x + (k + 13) * Math.cos(c), O.y + (k + 13) * Math.sin(c)), a = q(.9), b = q(.35), d = V2(Math.sin(.35), -Math.cos(.35)), n = V2(-d.y, d.x);
  return figDite('0 0 320 212', `<path class="trait" d="M20 ${sol}H312"/><circle class="trait" cx="${O.x}" cy="${O.y}" r="${k}"/>${trait(O, plus(O, fois(u, k)), 'acc-plein')}<text class="nb" x="${O.x + 22}" y="${O.y - 32}">${r}</text><path class="trait cache" d="M${O.x} ${O.y}H66"/><path class="code" d="M78 ${O.y + 2}V${sol - 2}M74 ${O.y + 10}L78 ${O.y + 2}L82 ${O.y + 10}M74 ${sol - 10}L78 ${sol - 2}L82 ${sol - 10}"/><text class="nb" x="46" y="${(O.y + sol) / 2}">${h}</text><path class="code" d="M${PT(a)}A${k + 13} ${k + 13} 0 0 0 ${PT(b)}M${PT(plus(plus(b, fois(d, -9)), fois(n, 5)))}L${PT(b)}L${PT(plus(plus(b, fois(d, -9)), fois(n, -5)))}"/>${point(O)}<circle class="pt-acc" cx="${O.x}" cy="${O.y + k}" r="6"/><text class="titre" x="${O.x - 40}" y="${O.y + k + 6}">départ</text>`,
    `Grande roue de rayon ${r}. Son centre est à ${h} du sol. Le départ se fait au point le plus bas.`);
}
/* Une visée : a = angle, d = distance au pied, h = hauteur des yeux. */
function figVisee({ a, d, h }) {
  const sol = 194, y = 154, E = V2(66, y), P = V2(276, y), S = V2(276, y - 210 * Math.tan(Math.min(31, Math.max(20, a)) * Math.PI / 180)), v = unite(moins(S, E));
  return figDite('0 0 320 224', `<path class="trait" d="M24 ${sol}H312M276 ${sol}V${f1(S.y)}M66 ${y}V${sol}"/>${trait(E, P, 'trait cache')}${trait(E, S, 'acc-plein')}${angleDroit(P, V2(-1, 0), V2(0, -1))}${angleMesure(E, V2(1, 0), v, `${a}°`, 34)}${point(E)}${point(S)}<text class="nb" x="34" y="${(y + sol) / 2}">${h}</text><text class="nb" x="171" y="${sol + 18}">${d}</text><text class="titre" x="66" y="${y - 16}">yeux</text><text class="titre" x="270" y="${f1(S.y - 14)}">sommet</text>`,
    `Visée du sommet. L’angle avec l’horizontale mesure ${a}°. Le pied est à ${d}, les yeux sont à ${h} du sol.`);
}
/* Deux visées d'une falaise, depuis A puis depuis B, plus proche : a et b = angles, d = distance AB. */
function figVisees({ a, b, d }) {
  const y = 172, H = V2(284, y), S = V2(284, y - 126), B = V2(158, y), A = V2(26, y), dr = V2(1, 0);
  return figDite('0 0 320 212', `<path class="trait" d="M10 ${y}H312M${PT(H)}L${PT(S)}"/>${trait(A, S)}${trait(B, S, 'acc-plein')}${angleDroit(H, V2(-1, 0), V2(0, -1))}${angleMesure(A, dr, unite(moins(S, A)), `${a}°`, 40)}${angleMesure(B, dr, unite(moins(S, B)), `${b}°`)}${[A, B, H, S].map(point).join('')}${etiq(A, 'A', 0, 18)}${etiq(B, 'B', 0, 18)}${etiq(H, 'H', 0, 18)}${etiq(S, 'S', 0, -15)}<text class="nb" x="92" y="${y + 18}">${d}</text>`,
    `Falaise verticale [SH]. Les points A, B et H sont alignés au sol, AB = ${d}. Depuis A, l’angle de visée du sommet S est de ${a}° ; depuis B, il est de ${b}°.`);
}
/* Droite graduée : reperes = nombres écrits (ASCII), n = intervalles entre deux repères, k = rang du point A. */
function figGraduee({ reperes, n, k }) {
  const x0 = 24, x1 = 316, y = 62, total = (reperes.length - 1) * n, x = i => x0 + (x1 - x0) * i / total, ecrit = t => t.replace('-', '−');
  let s = `<path class="trait" d="M6 ${y}H334M327 ${y - 5}L334 ${y}L327 ${y + 5}"/>`;
  for (let i = 0; i <= total; i++) { const h = i % n ? 5 : 10; s += `<path class="trait" d="M${x(i)} ${y - h}V${y + h}"/>`; if (i % n === 0) s += `<text class="nb" x="${x(i)}" y="${y + 27}">${ecrit(reperes[i / n])}</text>`; }
  const g = Math.floor(k / n), alt = `Droite graduée. Nombres écrits : ${reperes.map(ecrit).join(' ; ')}. Il y a ${n} intervalles égaux entre deux nombres écrits. Le point A est ${k % n} graduation${k % n > 1 ? 's' : ''} après ${ecrit(reperes[g])}.`;
  return `<svg class="fig" viewBox="0 0 340 104" role="img" aria-label="${alt}">${s}<circle class="pt-acc" cx="${x(k)}" cy="${y}" r="5"/>${etiq(V2(x(k), y), 'A', 0, -26)}</svg>`;
}
/* Quadrillage : { formes: [{ p: sommets, c: place du repère, t: repère }], axe: { x } ou { y }, points: { nom: [x, y] } }, en carreaux. */
function figQuadrillage({ formes, axe, points = {} }) {
  const C = 20, M = 12, { w, h } = QUAD, W = w * C + 2 * M, H = h * C + 2 * M, X = v => M + v * C;
  let s = ''; for (let i = 0; i <= w; i++) s += `M${X(i)} ${M}V${H - M}`; for (let j = 0; j <= h; j++) s += `M${M} ${X(j)}H${W - M}`;
  s = `<path class="quad" d="${s}"/>`;
  if (axe) s += axe.x !== undefined ? `<path class="acc" d="M${X(axe.x)} 2V${H - 2}"/><text class="halo" x="${X(axe.x) + 17}" y="${M + 11}">(d)</text>` : `<path class="acc" d="M2 ${X(axe.y)}H${W - 2}"/><text class="halo" x="${M + 15}" y="${X(axe.y) - 12}">(d)</text>`;
  for (const f of formes) s += `<path class="forme${f.t === 'F' || f.t === '1' && formes.length === 2 ? ' depart' : ''}" d="M${f.p.map(([x, y]) => `${X(x)} ${X(y)}`).join('L')}Z"/><text class="repere" x="${f1(X(f.c[0]))}" y="${f1(X(f.c[1]))}">${f.t}</text>`;
  for (const [nom, [x, y]] of Object.entries(points)) s += `${point(V2(X(x), X(y)))}<text class="halo" x="${X(x) + (x < w ? 10 : -10)}" y="${X(y) - 10}">${nom}</text>`;
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Figure de l’énoncé, sur quadrillage">${s}</svg>`;
}
/* Polygone régulier MNP… de centre O (pas de A, B, C, D : ce sont les lettres des propositions), parcouru dans le sens des aiguilles d'une montre, avec la flèche du sens de rotation. */
function figPolygone({ n }) {
  const O = V2(130, 118), S = Array.from({ length: n }, (_, i) => (i - (n % 2 ? 0 : .5)) * 2 * Math.PI / n - Math.PI / 2).map(a => V2(Math.cos(a), Math.sin(a)));
  const P = S.map(u => plus(O, fois(u, 84))), a = V2(O.x + 34 * Math.cos(-2.3), O.y + 34 * Math.sin(-2.3)), b = V2(O.x + 34 * Math.cos(-.7), O.y + 34 * Math.sin(-.7));
  return `<svg class="fig" viewBox="0 0 260 236" role="img" aria-label="Polygone régulier de centre O ; la flèche tourne dans le sens des aiguilles d’une montre"><path class="trait" d="M${P.map(PT).join('L')}Z"/>${P.map(point).join('')}${point(O)}<text x="${O.x}" y="${O.y + 17}">O</text>${S.map((u, i) => etiq(plus(O, fois(u, 101)), 'MNPQRSTU'[i], 0, 0)).join('')}<path class="code" d="M${PT(a)}A34 34 0 0 1 ${PT(b)}M${PT(b)}l-10 -1M${PT(b)}l.5 -10"/></svg>`;
}
/* ---------- Graphiques ---------- */
const nbFr = v => String(v).replace('-', '−').replace('.', ',');
const lettres = (x, y, t, cls) => `<text class="${cls}" x="${f1(x)}" y="${f1(y)}">${t}</text>`;
const enCarreaux = (n, plus, moins) => `${Math.abs(n)} carreau${Math.abs(n) > 1 ? 'x' : ''} ${n < 0 ? moins : plus}`;
const ditAxe = (A, nom) => `Axe ${nom}${A.titre ? `, ${A.titre}` : ''} : de ${nbFr(A.min)} à ${nbFr(A.max)}, un carreau vaut ${nbFr(A.pas)}.`;
/* Tracé d'une courbe : droit = segments ; sinon, arcs qui passent par tous les nœuds (bezier, generateurs.js). */
const cheminCourbe = ({ p, droit, repos }, P) => (droit ? `M${p.map(P).map(PT).join('L')}` : `M${PT(P(p[0]))}${bezier(p, repos).map(([, b, c, d]) => `C${[b, c, d].map(P).map(PT).join(' ')}`).join('')}`);
const pointsCourbe = (c, P) => (c.droit ? c.p.slice(1).map((b, i) => [c.p[i], c.p[i], b, b]) : bezier(c.p, c.repos)).map(a => a.map(P)).flatMap(([a, b, d, e]) => Array.from({ length: 13 }, (_, k) => entre(entre(entre(a, b, k / 12), entre(b, d, k / 12), k / 12), entre(entre(b, d, k / 12), entre(d, e, k / 12), k / 12), k / 12)));
/* Place d'une étiquette de courbe : près d'un de ses bouts, là où elle gêne le moins. */
function placeNom(pts, tous, demi, gauche, W, H) {
  let mieux = null, score = -1;
  for (const e of [pts[0], pts[pts.length - 1], pts[Math.floor(pts.length * .12)], pts[Math.floor(pts.length * .88)]]) for (let a = 0; a < 16; a++) {
    const q = V2(e.x + Math.cos(a * Math.PI / 8) * (demi + 8), e.y + Math.sin(a * Math.PI / 8) * 17); if (q.x < gauche + demi + 2 || q.x > W - demi - 2 || q.y < 10 || q.y > H - 10) continue;
    const s = Math.min(...tous.map(t => Math.hypot(Math.max(0, Math.abs(t.x - q.x) - demi), t.y - q.y))); if (s > score + .5) { score = s; mieux = q; }
  }
  return mieux || pts[0];
}
/* Repère quadrillé. x et y : { min, max, pas (valeur d'un carreau), ecrit (un nombre tous les … carreaux), titre } ;
   courbes : [{ p: nœuds, droit, n: nœuds à décrire, t: nom, acc, bouts }] ; points : { nom: [x, y] }.
   norme: true : carreaux carrés, pour un repère orthonormé (même pas sur les deux axes). */
function figRepere({ x: X, y: Y, courbes = [], points = {}, norme = false }) {
  const W = 340, croise = X.min < 0, crans = (A, base) => Array.from({ length: Math.round((A.max - A.min) / A.pas) + 1 }, (_, i) => +(A.min + i * A.pas).toFixed(6)).filter(v => Math.round((v - base) / A.pas) % A.ecrit === 0);
  const x0 = croise ? 0 : X.min, gx = crans(X, x0), gy = crans(Y, 0), nx = Math.round((X.max - X.min) / X.pas), ny = Math.round((Y.max - Y.min) / Y.pas);
  const G = croise ? 12 : 13 + 8.5 * Math.max(...gy.map(v => nbFr(v).length)), bord = v => Object.values(points).some(p => p[1] === v), haut = Y.titre ? 38 : bord(Y.max) ? 26 : 18, bas = X.titre ? 48 : !croise ? 28 : bord(Y.min) ? 26 : 12, c = (W - G - 20) / nx, k = croise || norme ? c : Math.min(c, 190 / ny);
  const P = ([x, y]) => V2(G + (x - X.min) / X.pas * c, haut + (Y.max - y) / Y.pas * k), A = P([X.min, Y.min]), B = P([X.max, Y.max]), O = P([x0, 0]), H = f1(A.y + bas);
  let s = ''; for (let i = 0; i <= nx; i++) s += `M${f1(A.x + i * c)} ${f1(B.y)}V${f1(A.y)}`; for (let j = 0; j <= ny; j++) s += `M${f1(A.x)} ${f1(B.y + j * k)}H${f1(B.x)}`;
  s = `<path class="quad" d="${s}"/><path class="axe" d="M${f1(A.x)} ${f1(O.y)}H${f1(B.x + 13)}m-7 -4l7 4l-7 4M${f1(O.x)} ${f1(A.y)}V${f1(B.y - 13)}m-4 7l4 -7l4 7"/>`;
  /* Les nombres : d'abord leur halo, sous les courbes ; puis eux-mêmes, par-dessus, pour rester lisibles sans couper une courbe. */
  const nombres = net => [...gx.filter(v => v || !croise).map(v => lettres(P([v, 0]).x, O.y + 14, nbFr(v), 'gr' + net)), ...gy.filter(v => v).map(v => lettres(O.x - 6, P([0, v]).y, nbFr(v), 'gr gauche' + net)), lettres(O.x - 6, O.y + (croise ? 13 : 0), '0', 'gr gauche' + net)].join('');
  s += nombres('');
  for (const g of courbes) s += `<path class="courbe${g.acc ? ' seconde' : ''}" d="${cheminCourbe(g, P)}"/>${g.bouts ? [g.p[0], g.p[g.p.length - 1]].map(n => point(P(n))).join('') : ''}`;
  if (courbes.length) s += nombres(' net');
  if (Y.titre) s += lettres(2, 11, Y.titre, 'titre debut'); if (X.titre) s += lettres(W - 4, O.y + 36, X.titre, 'titre gauche');
  const tous = courbes.flatMap(g => pointsCourbe(g, P));
  for (const g of courbes) if (g.t) {
    const q = placeNom(pointsCourbe(g, P), tous, g.t.length > 1 ? 4 * g.t.length : 11, croise ? 0 : O.x, W, croise ? A.y : O.y); tous.push(q);
    s += g.t.length > 1 ? lettres(q.x, q.y, g.t, `titre nom${g.acc ? ' seconde' : ''}`) : `<text class="nom${g.acc ? ' seconde' : ''}" x="${f1(q.x)}" y="${f1(q.y)}"><tspan class="cal">C</tspan><tspan class="ind" dy="5">${g.t}</tspan></text>`;
  }
  for (const [nom, p] of Object.entries(points)) { const q = P(p); s += `<circle class="pt-acc" cx="${f1(q.x)}" cy="${f1(q.y)}" r="4.5"/>${lettres(q.x + 12, q.y + (p[1] < 0 ? 13 : -12), nom, 'nom')}`; }
  const alt = [ditAxe(X, 'horizontal'), ditAxe(Y, 'vertical'), ...courbes.map(g => `${g.t ? (g.t.length > 1 ? g.t : `Courbe de ${g.t}`) : 'La courbe'} passe par ${(g.n || g.p).map(([x, y]) => `(${nbFr(+x.toFixed(2))} ; ${nbFr(+y.toFixed(2))})`).join(', ')}.`),
    ...Object.entries(points).map(([nom, [x, y]]) => `Point ${nom} : depuis l’origine, ${enCarreaux(x / X.pas, 'vers la droite', 'vers la gauche')} et ${enCarreaux(y / Y.pas, 'vers le haut', 'vers le bas')}.`)].join(' ');
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${norme ? 'Repère orthonormé' : 'Graphique'}. ${alt}">${s}</svg>`;
}
/* Quatre petits graphiques numérotés : y = grandeur en ordonnée, v = noms des allures (ALLURES, generateurs.js) ; x = grandeur en abscisse. */
function figVignettes({ x = 'temps', y, v }) {
  const s = v.map((nom, i) => {
    const a = ALLURES[nom], gx = i % 2 * 178 + 14, gy = Math.floor(i / 2) * 142 + 115, P = ([u, w]) => (a.echange ? V2(gx + w * 13, gy - u * 8.4) : V2(gx + u * 13, gy - w * 8.4));
    return `<path class="axe" d="M${gx} ${gy}H${gx + 142}m-6 -4l6 4l-6 4M${gx} ${gy}V${gy - 90}m-4 6l4 -6l4 6"/>${a.rond ? `<circle class="courbe" cx="${P(a.p[0]).x}" cy="${P(a.p[0]).y}" r="33"/>` : `<path class="courbe" d="${cheminCourbe(a, P)}"/>`}${lettres(gx - 8, gy - 102, y, `${y.length > 1 ? 'titre ' : ''}debut`)}${lettres(gx + 142, gy + 14, x, `${x.length > 1 ? 'titre ' : ''}gauche`)}<circle class="numero" cx="${gx + 138}" cy="${gy - 100}" r="12"/>${lettres(gx + 138, gy - 100, i + 1, 'titre num')}`;
  }).join('');
  return `<svg class="fig" viewBox="0 0 340 284" role="img" aria-label="Quatre graphiques, avec ${x === 'temps' ? 'le temps' : x} en abscisse et ${y} en ordonnée. ${v.map((nom, i) => `Graphique ${i + 1} : ${ALLURES[nom].dit}.`).join(' ')}">${s}</svg>`;
}
/* Diagramme en barres : cats = noms, v = valeurs, pas = valeur d'un carreau, ecrit = un nombre tous les … carreaux, min = début de l'axe vertical. */
function figBarres({ cats, v, pas, ecrit, x, y, min = 0 }) {
  const W = 340, max = Math.max(...v) + pas, n = Math.round((max - min) / pas), k = Math.min(26, 200 / n), G = 14 + 8.5 * nbFr(max).length, haut = 34, bas = haut + n * k, large = (W - G - 12) / cats.length;
  let g = '', s = ''; for (let i = 0; i <= n; i++) { g += `M${G} ${f1(bas - i * k)}H${W - 12}`; if (i % ecrit === 0) s += lettres(G - 6, bas - i * k, nbFr(min + i * pas), 'gr gauche'); }
  cats.forEach((c, i) => { const h = (v[i] - min) / pas * k, m = G + (i + .5) * large; s += `<rect class="barre" x="${f1(m - large * .31)}" y="${f1(bas - h)}" width="${f1(large * .62)}" height="${f1(h)}"/>${lettres(m, bas + 15, c, 'gr')}`; });
  return `<svg class="fig" viewBox="0 0 ${W} ${f1(bas + (x ? 48 : 28))}" role="img" aria-label="Diagramme en barres. ${ditAxe({ min, max, pas, titre: y }, 'vertical')} ${x ? `En bas, ${x}. ` : ''}${cats.map((c, i) => `Barre ${c} : ${(v[i] - min) / pas} carreau${(v[i] - min) / pas > 1 ? 'x' : ''} de haut.`).join(' ')}"><path class="quad" d="${g}"/>${s}<path class="axe" d="M${G} ${f1(bas)}H${W - 12}M${G} ${f1(bas)}V${haut - 6}"/>${lettres(2, 11, y, 'titre debut')}${x ? lettres(W - 12, bas + 36, x, 'titre gauche') : ''}</svg>`;
}
/* Diagramme circulaire : parts = [[nom, angle en degrés], …], à partir du haut, dans le sens des aiguilles d'une montre. */
function figSecteurs({ parts }) {
  const O = V2(170, 118), r = 88, dir = a => { const t = (a - 90) * Math.PI / 180; return V2(Math.cos(t), Math.sin(t)); }; let a = 0, s = '';
  parts.forEach(([nom, g], i) => {
    const m = dir(a + g / 2), p = plus(O, fois(dir(a), r)), q = plus(O, fois(dir(a + g), r)), t = plus(O, fois(m, r * (g < 60 ? .74 : .6))), e = plus(O, fois(m, r + 13));
    s += `<path class="secteur s${i}" d="M${PT(O)}L${PT(p)}A${r} ${r} 0 ${g > 180 ? 1 : 0} 1 ${PT(q)}Z"/>${lettres(t.x, t.y, `${g}°`, 'gr net')}${lettres(e.x, e.y, nom, `titre${m.x > .2 ? ' debut' : m.x < -.2 ? ' gauche' : ''}`)}`; a += g;
  });
  return `<svg class="fig" viewBox="0 0 340 236" role="img" aria-label="Diagramme circulaire. ${parts.map(([nom, g]) => `${nom} : ${g} degrés.`).join(' ')}">${s}</svg>`;
}
/* ---------- Scripts Scratch ----------
   { s: instructions, def: [nom du bloc, instructions], dessins: [{ s, dit }] } ; format des instructions : generateurs.js.
   Les blocs sont du texte dans des listes imbriquées : ils se lisent à voix haute, s'agrandissent et passent à la ligne. */
const SR = t => `<span class="sr">${t}</span>`;
const FLECHE = { droite: 'M4.5 14.5A7 7 0 1 1 16 13.6M12.4 14.2l3.8 .4l.2 -4', gauche: 'M15.5 14.5A7 7 0 1 0 4 13.6M7.6 14.2l-3.8 .4l-.2 -4' };
const icSc = d => `<svg class="sc-ic" viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
const DRAPEAU = icSc('<path d="M5 18V3" fill="none" stroke="#111" stroke-width="1.8" stroke-linecap="round"/><path d="M5 3.5C8 1.5 11 6 16.5 3.5V11.5C11 14 8 9.5 5 11.5Z" fill="#2F9E44" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/>');
const SIGNE = { '+': 'plus', '-': 'moins', '*': 'fois', '<': 'est plus petit que', '>': 'est plus grand que', '=': 'est égal à' };
const signe = o => `<span aria-hidden="true">${{ '-': '−', '<': '&lt;', '>': '&gt;' }[o] || o}</span>${SR(SIGNE[o])}`;
/* Une expression : ovale blanc pour ce qui est écrit, ovale de couleur pour une variable, une réponse ou un calcul. */
function exprSc(e) {
  if (e === TROU) return `<span class="sc-val sc-trou"><span aria-hidden="true">. . . .</span>${SR('nombre à compléter')}</span>`;
  if (typeof e === 'number') return `<span class="sc-val">${nbFr(e)}</span>`;
  if (typeof e === 'string') return `<span class="sc-rond ${e === 'réponse' ? 'sc-capteur' : 'sc-variable'}">${e}</span>`;
  if (e.t) return `<span class="sc-val">${e.t}</span>`;
  if (e[0] === 'alea') return `<span class="sc-rond sc-calcul">nombre aléatoire entre ${exprSc(e[1])} et ${exprSc(e[2])}</span>`;
  return `<span class="sc-rond sc-calcul">${SR('(')}${exprSc(e[1])} ${signe(e[0])} ${exprSc(e[2])}${SR(')')}</span>`;
}
const condSc = ([o, a, b]) => `<span class="sc-test"><span>${exprSc(a)} ${signe(o)} ${exprSc(b)}</span></span>`;
const menuSc = v => `<span class="sc-menu">${v}</span>`;
const virage = (sens, a) => ['mouvement', `tourner ${icSc(`<path d="${FLECHE[sens]}" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)}${SR(`à ${sens}`)} de ${exprSc(a)} degrés`];
/* Blocs simples : [catégorie, texte]. Mots de Scratch 3 en français. */
const BLOCS = {
  drapeau: () => ['evenement sc-chapeau', `quand ${DRAPEAU}${SR('le drapeau vert')} est cliqué`],
  stylo: () => ['stylo', 'stylo en position d’écriture'],
  avancer: n => ['mouvement', `avancer de ${exprSc(n)} pas`],
  droite: a => virage('droite', a), gauche: a => virage('gauche', a),
  orienter: a => ['mouvement', `s’orienter à ${exprSc(a)}`],
  aller: (x, y) => ['mouvement', `aller à x : ${exprSc(x)} y : ${exprSc(y)}`],
  ajouterX: n => ['mouvement', `ajouter ${exprSc(n)} à x`], ajouterY: n => ['mouvement', `ajouter ${exprSc(n)} à y`],
  mettre: (v, e) => ['variable', `mettre ${menuSc(v)} à ${exprSc(e)}`],
  ajouter: (v, e) => ['variable', `ajouter ${exprSc(e)} à ${menuSc(v)}`],
  dire: e => ['apparence', `dire ${exprSc(e)}`],
  demander: t => ['capteur', `demander <span class="sc-val">${t}</span> et attendre`],
  bloc: nom => ['perso', nom]
};
const listeSc = (s, cls = '') => `<ol class="script${cls}" role="list">${s.map(blocSc).join('')}</ol>`;
const boucle = (tete, corps, fin) => `<li class="sc sc-controle sc-c"><div class="sc-tete">${tete}</div>${corps}<div class="sc-pied">${SR(fin)}</div></li>`;
function blocSc([nom, u, v, w]) {
  if (nom === 'repeter') return boucle(`répéter ${exprSc(u)} fois`, listeSc(v, ' sc-dans'), 'fin de la boucle');
  if (nom === 'jusqua') return boucle(`répéter jusqu’à ce que ${condSc(u)}`, listeSc(v, ' sc-dans'), 'fin de la boucle');
  if (nom === 'si') return boucle(`si ${condSc(u)} alors`, listeSc(v, ' sc-dans') + (w ? `<div class="sc-tete">sinon</div>${listeSc(w, ' sc-dans')}` : ''), 'fin du bloc si');
  const [cat, t] = BLOCS[nom](u, v); return `<li class="sc sc-${cat}">${t}</li>`;
}
/* Tracés du lutin, tous à la même échelle : un seul (la figure à obtenir) ou quatre, numérotés. Le point marque le départ ; le chevron, le sens. */
function tracesSc(dessins, def) {
  const seul = dessins.length === 1, L = seul ? 340 : 166, H = seul ? 180 : 122, haut = seul ? 14 : 34, T = dessins.map(d => tortue(d.s, def).p);
  const B = T.map(p => [0, 1].map(k => [Math.min(...p.map(q => q[k])), Math.max(...p.map(q => q[k]))])), k = Math.min(...B.map(([x, y]) => Math.min((L - 28) / (x[1] - x[0] || 1), (H - haut - 14) / (y[1] - y[0] || 1))));
  const s = T.map((p, i) => {
    const [x, y] = B[i], gx = seul ? 0 : i % 2 * 174, gy = seul ? 0 : Math.floor(i / 2) * 130, P = p.map(q => V2(gx + L / 2 + (q[0] - (x[0] + x[1]) / 2) * k, gy + haut + (H - haut - 14) / 2 + (q[1] - (y[0] + y[1]) / 2) * k));
    const m = entre(P[0], P[1], .55), d = unite(moins(P[1], P[0])), n = V2(-d.y, d.x), aile = c => plus(plus(m, fois(d, -7)), fois(n, c));
    return `${seul ? '' : `<rect class="cadre" x="${gx + 1}" y="${gy + 1}" width="${L - 2}" height="${H - 2}" rx="6"/>${lettres(gx + 9, gy + 14, `Figure ${i + 1}`, 'titre num debut')}`}<path class="courbe" d="M${P.map(PT).join('L')}"/><path class="chevron" d="M${PT(aile(6))}L${PT(m)}L${PT(aile(-6))}"/>${point(P[0]).replace('2.6', '4.6')}`;
  }).join('');
  return `<svg class="fig sc-traces" viewBox="0 0 340 ${seul ? H : 2 * H + 8}" role="img" aria-label="${seul ? `Figure à obtenir : ${dessins[0].dit}.` : dessins.map((d, i) => `Figure ${i + 1} : ${d.dit}.`).join(' ')}">${s}</svg>`;
}
function figScript({ s, def, dessins }) {
  const pile = (nom, corps) => `<div role="group" aria-label="${nom}">${corps}</div>`;
  return `<div class="sc-planche"><div class="sc-piles">${def ? pile(`Définition du bloc ${def[0]}`, `<ol class="script" role="list"><li class="sc sc-perso sc-chapeau">définir <span class="sc-nom">${def[0]}</span></li>${def[1].map(blocSc).join('')}</ol>`) : ''}${pile('Script', listeSc(s))}</div></div>${dessins ? tracesSc(dessins, def) : ''}`;
}
/* SVG d'une figure, donnée par son nom ou par { nom, …données } quand elle dépend du tirage. */
const figureHTML = fig => { const f = fig && FIGURES[fig.nom || fig]; return f ? f(fig) : ''; };
const FIGURES = { script: figScript, repere: figRepere, vignettes: figVignettes, barres: figBarres, secteurs: figSecteurs, quadrillage: figQuadrillage, polygone: figPolygone, hauteur: () => figDroite('hauteur'), mediane: () => figDroite('mediane'), mediatrice: () => figDroite('mediatrice'), bissectrice: () => figDroite('bissectrice'), thales: () => figThales(.45, .45), 'thales-np': () => figThales(.34, .53), papillon: figPapillon, aires: figAires, pave: figPave, graduee: figGraduee, rectangle: figRectangle, cercle: figCercle, roue: figRoue, visee: figVisee, visees: figVisees };

/* ---------- Sons (synthétisés, aucun fichier) ---------- */
const Son = (() => {
  let ctx = null, sortie = null, geste = false;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { geste = true; }, { capture: true, passive: true });
  function ac() {
    if (!S.son || !geste) return null;
    try {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); sortie = ctx.createGain(); sortie.gain.value = .16; sortie.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => { /* page quittée avant le premier son */ });
      return ctx;
    } catch (e) { return null; }
  }
  function note(f, t, d, type = 'triangle', g = .5, f2 = 0) {
    const c = ac(); if (!c) return;
    const t0 = c.currentTime + t, o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + .015); v.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(v); v.connect(sortie); o.start(t0); o.stop(t0 + d + .05);
  }
  const timbre = () => (S.univers === 'galaxie' ? 'sine' : 'triangle');
  return {
    clic() { note(S.univers === 'galaxie' ? 1320 : 740, 0, .06, 'square', .05); },
    touche() { note(S.univers === 'galaxie' ? 1680 : 980, 0, .035, 'square', .025); },
    bon() { const w = timbre(); note(659.25, 0, .2, w, .5); note(987.77, .09, .32, w, .45); },
    faux() { note(196, 0, .34, 'sawtooth', .16, 110); note(146.8, .03, .36, 'square', .08, 98); },
    refus() { note(260, 0, .12, 'square', .06); note(220, .1, .14, 'square', .05); },
    tic() { note(1400, 0, .04, 'square', .04); },
    depart() { if (S.univers === 'galaxie') note(140, 0, .9, 'sawtooth', .07, 520); else note(330, 0, .5, 'triangle', .2, 440); },
    relique() { const w = timbre(); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * .11, .55, w, .38)); note(1567.98, .5, 1, 'sine', .16); },
    etape() { const w = timbre(); [523.25, 659.25, 783.99].forEach((f, i) => note(f, i * .1, .4, w, .32)); },
    deverrou() { note(98, 0, 1.4, 'sine', .4, 196); [392, 523.25, 659.25, 783.99].forEach((f, i) => note(f, .45 + i * .14, .8, timbre(), .28)); },
    tresor() { const w = timbre(); [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => note(f, i * .12, .7, w, .3)); note(1567.98, .8, 1.6, 'sine', .18); note(196, 0, 2, 'sine', .25); }
  };
})();

/* ---------- Particules ---------- */
const FX = (() => {
  const cv = $('#fx'), cx = cv.getContext('2d'); let parts = [], raf = 0, dpr = 1;
  function taille() { dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  function boucle() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.vie < p.max);
    for (const p of parts) {
      p.vie++; p.vx *= .985; p.vy = p.vy * .985 + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.globalAlpha = Math.max(0, 1 - p.vie / p.max); cx.fillStyle = cx.strokeStyle = p.c;
      if (p.forme === 'etincelle') { cx.lineWidth = 1.7; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 2.6, p.y - p.vy * 2.6); cx.stroke(); }
      else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2); cx.restore(); }
    }
    cx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(boucle); else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function gerbe(x, y, o = {}) {
    if (reduit()) return;
    const n = o.n || 50, cols = o.couleurs || ['#F7DE8E', '#D9AE4E', '#FFF3C4', '#E8892B'];
    for (let i = 0; i < n; i++) {
      const a = o.cone ? -Math.PI / 2 + (Math.random() - .5) * o.cone : Math.random() * Math.PI * 2, v = (o.vitesse || 5) * (.35 + Math.random() * .9);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.gravite ?? .12, vie: 0, max: 45 + Math.random() * 45, c: hasard(cols), t: 2 + Math.random() * 4, r: Math.random() * 6.3, vr: (Math.random() - .5) * .3, forme: o.forme || 'paillette' });
    }
    if (!raf) raf = requestAnimationFrame(boucle);
  }
  return { taille, gerbe };
})();
function gerbeSur(el, o = {}) {
  if (!el) return; const r = el.getBoundingClientRect();
  const base = S.univers === 'galaxie' ? { couleurs: ['#FFB347', '#4FD1C5', '#FFE2B5', '#FFFFFF'], forme: 'etincelle', gravite: .03, vitesse: 7 } : {};
  FX.gerbe(r.left + r.width / 2, r.top + r.height / 2, Object.assign(base, o));
}

/* ---------- Ciel étoilé (univers Galaxie) ---------- */
const Ciel = (() => {
  const cv = $('#ciel'), cx = cv.getContext('2d'); let etoiles = [], raf = 0, dpr = 1, dernier = 0;
  function dessiner(t) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); const fixe = reduit();
    for (const s of etoiles) { cx.globalAlpha = s.a * (fixe ? 1 : .6 + .4 * Math.sin(t / 1000 * s.f + s.p)); cx.fillStyle = s.c; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.2832); cx.fill(); }
    cx.globalAlpha = 1;
  }
  function taille() {
    dpr = Math.min(2, window.devicePixelRatio || 1); const w = innerWidth, h = innerHeight; cv.width = w * dpr; cv.height = h * dpr;
    const cols = ['#FFFFFF', '#FFF1D6', '#D6E4FF', '#FFD9EC'];
    etoiles = Array.from({ length: Math.round(w * h / 4200) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.pow(Math.random(), 3) * 1.5 + .35, a: .35 + Math.random() * .65, f: .4 + Math.random() * 1.6, p: Math.random() * 6.3, c: hasard(cols) }));
    dessiner(performance.now());
  }
  function boucle(t) { raf = requestAnimationFrame(boucle); if (t - dernier < 66) return; dernier = t; dessiner(t); }
  return { taille, demarrer() { if (raf) return; if (reduit()) { dessiner(0); return; } raf = requestAnimationFrame(boucle); }, arreter() { cancelAnimationFrame(raf); raf = 0; } };
})();
