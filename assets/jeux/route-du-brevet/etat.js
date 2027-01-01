/* ===================== La Route du Brevet · sauvegarde : forme et validation =====================
   La sauvegarde vit dans le navigateur (localStorage) : elle peut être abîmée, venir d'une version
   ancienne ou avoir été modifiée à la main. validerEtat reconstruit donc un état neuf à partir des
   seuls champs connus, chacun contrôlé (type, bornes, cohérence) ; tout le reste est abandonné, et un
   champ fautif reprend sa valeur de départ sans emporter les autres. Ce contrôle protège le jeu d'une
   sauvegarde illisible ; il ne prouve pas que les résultats sont sincères.
   Champ ajouté à ETAT0 = champ à ajouter ici, sinon il ne survit pas au rechargement (t_etat.mjs le vérifie). */
const NOM_MAX = 28;                     // caractères du nom du joueur
const ETAT0 = () => ({
  univers: 'archipel', nom: '', son: true, chrono: false, confort: false, tiers: false, clavierAppareil: false, anime: true,
  etapes: {}, mondes: {}, comp: {}, raison: {},
  finale: { essais: 0, meilleure: 0, faite: false, annoncee: false, date: 0 },
  blancs: [], jour: { date: '', bonnes: 0, n: 0 }, serie: { n: 0, dernier: '' },
  position: 'depart', positions: {}, vue: 'route', vu: false
});
/* univers et mondes : identifiants connus ; t : instant présent (ms). */
function validerEtat(brut, { univers, mondes, t = Date.now() }) {
  const objet = x => (x !== null && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const bool = (x, defaut = false) => (typeof x === 'boolean' ? x : defaut);
  const reel = (x, min, max, defaut = min) => (Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : defaut);
  const entier = (x, min, max, defaut = min) => Math.round(reel(x, min, max, defaut));
  const compteur = x => entier(x, 0, 1e6);
  const parmi = (x, liste, defaut) => (liste.includes(x) ? x : defaut);
  /* Identifiant bien formé, même inconnu : une étape retirée puis remise garde sa progression. */
  const estId = x => typeof x === 'string' && /^[a-z0-9][a-z0-9.:-]{0,39}$/i.test(x);
  const jour = x => (typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && Number.isFinite(Date.parse(x)) ? x : '');
  const table = (x, lire) => Object.fromEntries(Object.entries(objet(x)).filter(([k, v]) => estId(k) && v !== null && typeof v === 'object' && !Array.isArray(v)).slice(0, 600).map(([k, v]) => [k, lire(v)]));

  const s = objet(brut), z = ETAT0(), f = objet(s.finale), j = objet(s.jour), r = objet(s.serie);
  const resultat = v => ({ etoiles: entier(v.etoiles, 0, 3), meilleur: entier(v.meilleur, 0, 20), essais: compteur(v.essais) });
  const nJour = entier(j.n, 0, 20);
  return {
    univers: parmi(s.univers, univers, z.univers),
    nom: typeof s.nom === 'string' ? s.nom.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, NOM_MAX) : '',
    son: bool(s.son, true), chrono: bool(s.chrono), confort: bool(s.confort), tiers: bool(s.tiers), clavierAppareil: bool(s.clavierAppareil), anime: bool(s.anime, true),
    etapes: table(s.etapes, v => ({ ...resultat(v), faite: bool(v.faite) })),
    mondes: table(s.mondes, v => ({ ...resultat(v), relique: bool(v.relique) })),
    comp: table(s.comp, v => {
      const n = compteur(v.n);
      return { b: entier(v.b, 0, 5), due: reel(v.due, 0, t + 31 * 864e5), n, ok: entier(v.ok, 0, n), der: reel(v.der, 0, t), dr: v.dr === 0 ? 0 : 1, ew: reel(v.ew, 0, 1) };
    }),
    raison: table(s.raison, v => ({ faite: bool(v.faite), date: reel(v.date, 0, t) })),
    finale: { essais: compteur(f.essais), meilleure: reel(f.meilleure, 0, 20), faite: bool(f.faite), annoncee: bool(f.annoncee), date: reel(f.date, 0, t) },
    blancs: (Array.isArray(s.blancs) ? s.blancs : []).map(objet)
      .filter(b => Number.isFinite(b.t) && b.t > 0 && Number.isInteger(b.n) && b.n > 0 && b.n <= 20 && Number.isInteger(b.bonnes) && b.bonnes >= 0 && b.bonnes <= b.n)
      .slice(-12).map(b => ({ t: Math.min(b.t, t), bonnes: b.bonnes, n: b.n, tiers: bool(b.tiers) })),
    jour: jour(j.date) ? { date: j.date, bonnes: entier(j.bonnes, 0, nJour), n: nJour } : z.jour,
    serie: jour(r.dernier) ? { n: compteur(r.n), dernier: r.dernier } : z.serie,
    position: estId(s.position) ? s.position : z.position,
    positions: Object.fromEntries(Object.entries(objet(s.positions)).filter(([k, v]) => mondes.includes(k) && estId(v))),
    vue: parmi(s.vue, ['route', ...mondes], z.vue),
    vu: bool(s.vu)
  };
}
