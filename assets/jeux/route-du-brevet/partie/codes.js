/* ===================== Garder sa partie (1/3) : codes =====================
   Rien n'est envoyé : la partie est écrite dans un code que l'élève garde. Ni son nom ni ses réglages n'y figurent (le tiers-temps
   dirait quelque chose de lui).
   - Code court, à recopier : série de jours, épreuve finale, étoiles des étapes et des mondes, problèmes rédigés.
   - Lien, montré en QR code : le code court, un point, puis les brevets blancs et le suivi des révisions.
   Chaque partie est un entier écrit en base mixte, premier champ en poids faible. ORDRE (ordre.js) ne fait que s'allonger : un code
   ancien se lit donc toujours, ce qu'il ignore valant zéro. Un code n'est pas une preuve : il peut se prêter ou se fabriquer. */
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';      // sans 0, O, 1 ni I, que l'on confond en recopiant
const CODE_JOUR0 = Date.UTC(2026, 8, 1), CODE_JOURS = 2048, CODE_SERIE = 512, CODE_BLANCS = 12, CODE_VUES = [1, 2, 4, 8], CODE_SOMME = 32749;
const CODE_BOITES = [0, 1, 3, 7, 14, 30];                 // INTERVALLES du moteur (t_partie.mjs vérifie l'égalité)
const rangJour = iso => Math.round((Date.parse(iso + 'T00:00:00Z') - CODE_JOUR0) / 864e5);
const isoRang = r => new Date(CODE_JOUR0 + r * 864e5).toISOString().slice(0, 10);
const isoLocal = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const midi = r => Date.parse(isoRang(r) + 'T12:00:00');   // heure locale
const borne = (x, max) => Math.min(max, Math.max(0, Math.round(x) || 0));

class CodeErreur extends Error { constructor(motif) { super(motif); this.motif = motif; } }
/* Le même parcours des champs sert à écrire (champ(valeur, base)) et à lire (champ(base)). */
function ecrivain() { let n = 0n, m = 1n; return { champ(v, base) { n += BigInt(borne(v, base - 1)) * m; m *= BigInt(base); }, fin: () => n }; }
function lecteur(n) { return { champ(base) { const b = BigInt(base), v = Number(n % b); n /= b; return v; }, fin() { if (n) throw new CodeErreur('recent'); } }; }
/* Somme de contrôle : poids tous distincts et premiers avec le module, donc une lettre fausse ou deux lettres voisines échangées se voient toujours. */
function somme(t) { let s = 7, p = 1; for (const c of t) { s = (s + (ALPHABET.indexOf(c) + 1) * p) % CODE_SOMME; p = p * 37 % CODE_SOMME; } return ALPHABET[s >> 10] + ALPHABET[s >> 5 & 31] + ALPHABET[s & 31]; }
/* Décale chaque lettre selon sa place : sans cela, un code aurait de longues suites de 2 ou de Z, pénibles à recopier. Ce n'est pas un secret. */
const decaler = (t, sens) => [...t].map((c, i) => ALPHABET[ALPHABET.indexOf(c) + sens * (9 + 13 * i + 5 * (i * i >> 1)) & 31]).join('');
/* Première lettre : l'édition du jeu. Longueur : un multiple de quatre. */
function emballer(n, lettre) {
  let t = ''; while (n) { t = ALPHABET[Number(n & 31n)] + t; n >>= 5n; }
  while (t.length < 4 || (t.length + 4) % 4) t = ALPHABET[0] + t;
  t = lettre + decaler(t, 1); return t + somme(t);
}
function deballer(t, lettre) {
  if (/[01IO]/.test(t)) throw new CodeErreur('lettres');
  if (t.length < 8 || t.length % 4 || /[^2-9A-Z]/.test(t)) throw new CodeErreur('longueur');
  const corps = t.slice(0, -3); if (somme(corps) !== t.slice(-3)) throw new CodeErreur('faute');
  if (corps[0] !== lettre) throw new CodeErreur('edition');
  let n = 0n; for (const c of decaler(corps.slice(1), -1)) n = n << 5n | BigInt(ALPHABET.indexOf(c)); return n;
}

function codeCourt(s, ordre) {
  const e = ecrivain(), jour = s.serie.dernier ? rangJour(s.serie.dernier) : 0, finie = s.jour.date && s.jour.date === s.serie.dernier;
  e.champ(s.serie.dernier ? s.serie.n : 0, CODE_SERIE); e.champ(jour, CODE_JOURS); e.champ(finie ? s.jour.bonnes : 0, 6);
  e.champ(s.finale.meilleure * 9 / 20, 10);
  for (const x of ordre.resultats) {
    const [genre, id] = x.split(':');
    if (genre === 'r') e.champ(s.raison[id] && s.raison[id].faite ? 1 : 0, 2);
    else { const v = (genre === 'e' ? s.etapes : s.mondes)[id]; e.champ(v && (v.faite || v.relique) ? Math.max(1, v.etoiles) : 0, 4); }
  }
  return emballer(e.fin(), ordre.lettre);
}
function codeSuivi(s, ordre, t) {
  const e = ecrivain(), auj = rangJour(isoLocal(t)); e.champ(auj, CODE_JOURS);
  const blancs = s.blancs.filter(b => b.n === 9).slice(-CODE_BLANCS); e.champ(blancs.length, CODE_BLANCS + 1);
  for (const b of blancs) { e.champ(rangJour(isoLocal(b.t)), CODE_JOURS); e.champ(b.bonnes, 10); }
  for (const id of ordre.suivis) {
    const c = s.comp[id]; e.champ(c && c.n ? 1 : 0, 2); if (!c || !c.n) continue;
    e.champ(c.b, 6); e.champ(Math.ceil((c.due - t) / 864e5), CODE_BOITES[c.b] + 1); e.champ(c.dr, 2); e.champ(c.ew * 4, 5);
    e.champ(CODE_VUES.filter(v => c.n >= v).length - 1, 4);
  }
  return emballer(e.fin(), ordre.lettre);
}
const codeLong = (s, ordre, t) => `${codeCourt(s, ordre)}.${codeSuivi(s, ordre, t)}`;
const parQuatre = code => code.match(/.{4}/g).join('-');

/* Lit un code court, un code long ou un lien entier. Rend un morceau de sauvegarde ; lève CodeErreur (motif) si le texte n'est pas un code. */
function lireCode(texte, ordre, t) {
  const brut = String(texte).replace(/^.*partie=/s, '').toUpperCase().replace(/[^A-Z0-9.]/g, ''), [court, suivi] = brut.split('.');
  const l = lecteur(deballer(court, ordre.lettre)), auj = isoLocal(t), r = { etapes: {}, mondes: {}, comp: {}, raison: {}, blancs: [], jour: null, serie: null };
  const n = l.champ(CODE_SERIE), rang = l.champ(CODE_JOURS), bonnes = l.champ(6), notes = l.champ(10);
  if (n) { const j = isoRang(rang), dernier = j > auj ? auj : j; r.serie = { n, dernier }; if (dernier === auj) r.jour = { date: auj, bonnes: Math.min(5, bonnes), n: 5 }; }
  const note = Math.round(200 * notes / 9) / 10;
  r.finale = { essais: notes ? 1 : 0, meilleure: note, faite: note >= 10, annoncee: note > 0, date: notes ? t : 0 };
  for (const x of ordre.resultats) {
    const [genre, id] = x.split(':');
    if (genre === 'r') { if (l.champ(2)) r.raison[id] = { faite: true, date: t }; continue; }
    const etoiles = l.champ(4); if (!etoiles) continue;
    if (genre === 'e') r.etapes[id] = { etoiles, meilleur: etoiles + 2, essais: 1, faite: true }; else r.mondes[id] = { etoiles, meilleur: etoiles + 3, essais: 1, relique: true };
  }
  l.fin(); if (suivi === undefined) return r;
  const m = lecteur(deballer(suivi, ordre.lettre)), fait = midi(m.champ(CODE_JOURS));
  for (let k = m.champ(CODE_BLANCS + 1); k > 0; k--) { const j = midi(m.champ(CODE_JOURS)); r.blancs.push({ t: Math.min(j, t), bonnes: m.champ(10), n: 9, tiers: false }); }
  for (const id of ordre.suivis) {
    if (!m.champ(2)) continue;
    const b = Math.min(5, m.champ(6)), due = m.champ(CODE_BOITES[b] + 1), dr = m.champ(2), ew = m.champ(5) / 4, vues = CODE_VUES[m.champ(4)];
    r.comp[id] = { b, due: Math.max(0, fait + (due - .5) * 864e5), n: vues, ok: Math.round(ew * vues), der: Math.min(fait, t), dr, ew };
  }
  m.fin(); return r;
}

/* Réunit une partie lue et celle de l'appareil : le meilleur de chaque résultat, donc un ancien code n'efface jamais rien. */
function reunir(s, r) {
  const z = JSON.parse(JSON.stringify(s)), max = (a, b) => Math.max(a || 0, b || 0);
  const meilleur = (a = {}, b, cle) => ({ etoiles: max(a.etoiles, b.etoiles), meilleur: max(a.meilleur, b.meilleur), essais: max(a.essais, b.essais), [cle]: !!(a[cle] || b[cle]) });
  for (const id in r.etapes) z.etapes[id] = meilleur(z.etapes[id], r.etapes[id], 'faite');
  for (const id in r.mondes) z.mondes[id] = meilleur(z.mondes[id], r.mondes[id], 'relique');
  for (const id in r.raison) if (!z.raison[id] || !z.raison[id].faite) z.raison[id] = r.raison[id];
  for (const id in r.comp) if (!z.comp[id] || z.comp[id].n < r.comp[id].n) z.comp[id] = r.comp[id];
  if (r.finale.meilleure > z.finale.meilleure) z.finale = { ...r.finale, essais: max(z.finale.essais, r.finale.essais) };
  if (r.serie && (r.serie.dernier > z.serie.dernier || (r.serie.dernier === z.serie.dernier && r.serie.n > z.serie.n))) z.serie = r.serie;
  if (r.jour && (z.jour.date !== r.jour.date || z.jour.bonnes < r.jour.bonnes)) z.jour = r.jour;
  const cle = b => `${isoLocal(b.t)}:${b.bonnes}:${b.n}`, connus = new Set(z.blancs.map(cle));
  z.blancs = [...z.blancs, ...r.blancs.filter(b => !connus.has(cle(b)))].sort((a, b) => a.t - b.t).slice(-12);
  return z;
}
