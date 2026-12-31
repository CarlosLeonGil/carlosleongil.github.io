/* ===================== La Route du Brevet · moteur 2/4 : cartes ===================== */
/* Deux niveaux : la route (cinq mondes et l'épreuve finale), puis chaque monde
   (ses étapes et son défi). La variable « vue » vaut 'route' ou l'id d'un monde. */

let vue = 'route';
const DISPOS = {
  paysage: { w: 1000, h: 640, r: 60, depart: [92, 566], rose: [124, 116], roseR: 58, centre: [520, 330], police: [20, 13.5], x0: 236, x1: 878, yBas: 462, yHaut: 250 },
  portrait: { w: 600, h: 900, r: 56, depart: [470, 854], roseR: 40, centre: [300, 470], police: [22, 15], y0: 712, y1: 124, xG: 162, xD: 438 }
};
const ASTRE_MONDE = { nombres: 'desert', litteral: 'geante', proportions: 'anneaux', hasard: 'ocean', geometrie: 'glace' };
function quelleDispo() { const el = $('#ecran-carte'); const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight; return w / Math.max(h, 1) < .95 ? 'portrait' : 'paysage'; }

/* Lieux de la vue courante : n étapes (ou mondes) puis le défi (ou la finale). */
function lieuxVue(D) {
  const liste = vue === 'route'
    ? MONDES.map(m => ({ id: m.id, type: mondeOuvert(m) ? 'monde' : 'ferme' })).concat([{ id: 'finale', type: 'finale' }])
    : monde(vue).etapes.map(e => ({ id: e.id, type: jouable(e) ? 'etape' : 'bientot' })).concat([{ id: 'defi:' + vue, type: 'defi' }]);
  const n = liste.length - 1, rnd = graine(hache(vue) + (D.w > D.h ? 1 : 2));
  liste.forEach((p, k) => {
    const j = k === n ? 0 : 1;
    if (D.w > D.h) { p.x = D.x0 + k * (D.x1 - D.x0) / n + j * (rnd() - .5) * 34; p.y = (k % 2 ? D.yHaut : D.yBas) + j * (rnd() - .5) * 40; }
    else { p.y = D.y0 - k * (D.y0 - D.y1) / n + j * (rnd() - .5) * 18; p.x = (k % 2 ? D.xD : D.xG) + j * (rnd() - .5) * 36; }
    p.x = f1(p.x); p.y = f1(p.y);
  });
  return liste;
}
/* Dans chaque monde, la question de Lina (mode Raisonnement) flotte à l'écart de la route, jamais verrouillée ;
   sur une carte en hauteur, elle est sous la route, et la carte s'allonge pour lui faire une place. */
function lieuMessage(D) {
  const s = vue !== 'route' && situationMonde(vue); if (!s) return null;
  return { id: 'raison:' + s.id, type: 'message', ...(D.w > D.h ? { x: 98, y: 276 } : { x: 78, y: 900 }) };
}
function positionRose(D, L) {
  if (D.w > D.h) return D.rose;
  const fin = L[L.length - 1];
  return [fin.x > D.w / 2 ? 92 : 508, 86];
}
function courbe(P) {
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], a = P[i], b = P[i + 1], p3 = P[i + 2] || b;
    d += `C${f1(a[0] + (b[0] - p0[0]) / 6)} ${f1(a[1] + (b[1] - p0[1]) / 6)} ${f1(b[0] - (p3[0] - a[0]) / 6)} ${f1(b[1] - (p3[1] - a[1]) / 6)} ${b[0]} ${b[1]}`;
  }
  return d;
}
function courbeFermee(p) {
  const n = p.length; let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < n; i++) { const p0 = p[(i - 1 + n) % n], a = p[i], b = p[(i + 1) % n], p3 = p[(i + 2) % n]; d += `C${f1(a[0] + (b[0] - p0[0]) / 6)} ${f1(a[1] + (b[1] - p0[1]) / 6)} ${f1(b[0] - (p3[0] - a[0]) / 6)} ${f1(b[1] - (p3[1] - a[1]) / 6)} ${f1(b[0])} ${f1(b[1])}`; }
  return d + 'Z';
}
function formeIle(r, sd) {
  const rnd = graine(sd), n = 24, p1 = rnd() * 6.3, p2 = rnd() * 6.3, p3 = rnd() * 6.3, pts = [];
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, k = 1 + .12 * Math.sin(2 * t + p1) + .08 * Math.sin(3 * t + p2) + .05 * Math.sin(5 * t + p3) + (rnd() - .5) * .06; pts.push([Math.cos(t) * r * k * 1.1, Math.sin(t) * r * k * .84]); }
  return courbeFermee(pts);
}
const txtSVG = s => echap(String(s).replace(/'/g, '\u2019').replace(/\b(\d)(re|e)\b/g, (m, d, e) => d + (e === 'e' ? '\u1D49' : '\u02B3\u1D49')));
function brancheEtoile(R, r) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + f1(Math.cos(a) * q) + ' ' + f1(Math.sin(a) * q); } return d + 'Z'; }
function etoilesSVG(n, y, t) { let s = ''; for (let i = 0; i < 3; i++) s += `<path class="etoile${i < n ? ' pleine' : ''}" transform="translate(${f1((i - 1) * t * 1.3)} ${f1(y)})" d="${brancheEtoile(t * .55, t * .23)}"/>`; return s; }
function pointsSVG(faits, total, y, t) { let s = ''; for (let i = 0; i < total; i++) s += `<circle class="progres-pt${i < faits ? ' plein' : ''}" cx="${f1((i - (total - 1) / 2) * t * .95)}" cy="${f1(y - t * .3)}" r="${f1(t * .3)}"/>`; return s; }
function etiquette(nom, sous, extra, r, D) {
  const [t1, t2] = D.police, y1 = r + 18 + t1 * .7, y2 = y1 + t2 + 6, y3 = y2 + t2 * .9 + 6;
  let x = '';
  if (extra && extra.etoiles !== undefined) x = etoilesSVG(extra.etoiles, y3, t2);
  else if (extra && extra.points) x = pointsSVG(extra.points[0], extra.points[1], y3, t2);
  return `<g class="etiquette"><text class="nom" y="${f1(y1)}" font-size="${t1}">${txtSVG(nom)}</text><text class="sous" y="${f1(y2)}" font-size="${t2}">${txtSVG(sous)}</text>${x}</g>`;
}
function ariaLieu(p) {
  const u = U();
  if (p.type === 'message') { const s = situation(p.id.slice(7)); return `${u.message}. Raisonnement : ${s.titre}. ${raisonFaite(s.id) ? 'Terminé.' : 'Question à résoudre.'}`; }
  if (p.type === 'finale') return finaleOuverte() ? `${u.finale.nom}, ${u.finale.titre}${S.finale.faite ? ', réussie' : ''}` : `${u.finale.inconnu} : ${u.finale.requis(enLettres(MONDES.length))}`;
  if (p.type === 'monde' || p.type === 'ferme') { const m = monde(p.id), es = etapesJouables(m); return `${nomMonde(m)}, ${m.titre}. ${es.filter(e => progE(e.id).faite).length} étape${pl(es.length)} franchie${pl(es.length)} sur ${es.length}. ${progM(m.id).relique ? 'Relique trouvée.' : 'Relique à trouver.'}`; }
  if (p.type === 'defi') { const m = monde(vue); return `${nomDefi(m)}, défi ${m.lieux[S.univers].de}. ${progM(m.id).relique ? 'Relique trouvée.' : defiOuvert(m) ? 'Défi ouvert.' : 'Défi verrouillé.'}`; }
  const e = etape(p.id), pr = progE(p.id);
  if (p.type === 'bientot') return `${nomEtape(e)}, ${e.titre} : bientôt disponible.`;
  return `${nomEtape(e)}, ${e.titre}, niveau ${e.niveau}. ${pr.faite ? `Étape franchie, ${pr.etoiles} étoile${pl(pr.etoiles)}.` : 'Étape à franchir.'}`;
}
function attrsLieu(p, cls) { return `class="lieu ${cls}" data-id="${p.id}" data-type="${p.type}" data-x="${p.x}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${echap(ariaLieu(p))}"`; }
function medaille(nom, R, cls = '') { return `<g class="medaille ${cls}"><circle class="fond" r="${f1(R)}"/><g class="glyphe-g" transform="scale(${f1(R * .85 / 20 * 100) / 100})">${glyphe(nom)}</g></g>`; }
function cadenas(R) { return `<g class="cadenas" transform="translate(${f1(-R * .42)} ${f1(-R * .52)}) scale(${f1(R * .035 * 100) / 100})">${ICONE.verrou.replace(/<\/?svg[^>]*>/g, '')}</g>`; }

/* Bouteille à la mer ou signal de la Terre ; nom dessous, ou à côté sur une carte en hauteur. */
function messageLina(p, D) {
  const u = U(), s = situation(p.id.slice(7)), [t1, t2] = D.police, r = 34, cote = D.w < D.h;
  const nom = cote ? `<g class="etiquette cote"><text class="nom" x="52" y="0" font-size="${t1}">${txtSVG(u.message)}</text><text class="sous" x="52" y="${t2 + 7}" font-size="${t2}">${txtSVG(s.titre)}</text></g>` : etiquette(u.message, s.titre, null, r - 10, D);
  return `<g ${attrsLieu(p, 'message' + (raisonFaite(s.id) ? ' fait' : ''))}><circle class="zone" r="${r * 1.3}"/><g class="ra-flotte">${S.univers === 'archipel' ? BOUTEILLE : EMETTEUR}</g>${raisonFaite(s.id) ? '<g class="ra-coche" transform="translate(25 -21)"><circle r="11"/><path d="M-5 .5L-1.4 4.2L5.2 -4"/></g>' : ''}<circle class="anneau" r="${r * 1.24}"/>${nom}</g>`;
}

/* ---------- Archipel ---------- */
function rhumbs(D, rose) {
  let s = '<g class="rhumb" aria-hidden="true">'; const [cx, cy] = D.centre, L = 1900;
  for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; s += `<line class="${i % 4 === 0 ? 'r8' : i % 2 === 0 ? 'r16' : 'r32'}" x1="${cx}" y1="${cy}" x2="${f1(cx + Math.cos(a) * L)}" y2="${f1(cy + Math.sin(a) * L)}"/>`; }
  const [rx, ry] = rose;
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; s += `<line class="${i % 2 === 0 ? 'r8' : 'r16'}" x1="${rx}" y1="${ry}" x2="${f1(rx + Math.cos(a) * L)}" y2="${f1(ry + Math.sin(a) * L)}"/>`; }
  return s + '</g>';
}
function vagues(D, L, rose) {
  const rnd = graine(hache(vue) + (D.w > D.h ? 4242 : 4249)); let s = '<g aria-hidden="true">', n = 0, essais = 0;
  const obst = L.map(p => [p.x, p.y, p.type === 'message' ? 52 : D.r * 1.75]).concat([[D.depart[0], D.depart[1], 48], [rose[0], rose[1], D.roseR * 1.5]]);
  const zones = L.map(p => (p.type === 'message' && D.w < D.h ? [p.x, p.y - 34, p.x + 250, p.y + 34] : [p.x - 150, p.y + (p.type === 'message' ? 30 : D.r), p.x + 150, p.y + D.r + 82]));
  while (n < 40 && essais < 1200) {
    essais++; const x = -160 + rnd() * (D.w + 320), y = -70 + rnd() * (D.h + 140);
    if (obst.some(([ox, oy, r]) => Math.hypot(x - ox, y - oy) < r) || zones.some(([a, b, c, d]) => x > a && x < c && y > b && y < d)) continue;
    n++; const w = 7 + rnd() * 5;
    s += `<path class="vague" d="M${f1(x)} ${f1(y)}q${f1(w / 2)} ${f1(-w / 2.2)} ${f1(w)} 0q${f1(w / 2)} ${f1(-w / 2.2)} ${f1(w)} 0"/>`;
  }
  return s + '</g>';
}
function roseDesVents(x, y, R) {
  const q = v => `${f1(v[0])} ${f1(v[1])}`;
  const pointe = (i, lg, la, rouge) => { const a = i * Math.PI / 8 - Math.PI / 2, t = [Math.cos(a) * lg, Math.sin(a) * lg], g = [Math.cos(a - Math.PI / 2) * la, Math.sin(a - Math.PI / 2) * la]; return `<path class="pointe ${rouge ? 'rouge' : 'sombre'}" d="M0 0L${q(g)}L${q(t)}Z"/><path class="pointe claire" d="M0 0L${q([-g[0], -g[1]])}L${q(t)}Z"/>`; };
  let s = `<g class="rose" transform="translate(${x} ${y})" aria-hidden="true"><circle class="rose-cercle" r="${f1(R * 1.04)}"/><circle class="rose-cercle fin" r="${f1(R * .92)}"/>`;
  for (let i = 1; i < 16; i += 2) s += pointe(i, R * .5, R * .09, true);
  for (let i = 2; i < 16; i += 4) s += pointe(i, R * .72, R * .12, false);
  for (let i = 0; i < 16; i += 4) s += pointe(i, R, R * .16, false);
  s += `<circle r="${f1(R * .07)}" fill="#A8321D"/>`;
  for (const [l, i] of [['N', 0], ['E', 4], ['S', 8], ['O', 12]]) { const a = i * Math.PI / 8 - Math.PI / 2; s += `<text class="rose-lettre" x="${f1(Math.cos(a) * R * 1.25)}" y="${f1(Math.sin(a) * R * 1.25)}" font-size="${f1(R * .28)}">${l}</text>`; }
  return s + '</g>';
}
function terrain(r, sd, reliefsN = 4) {
  const f = k => formeIle(r * k, sd), rnd = graine(sd + 3); let reliefs = '';
  for (let i = 0; i < reliefsN; i++) { const a = rnd() * Math.PI * 2, d = r * (.56 + rnd() * .16), x = Math.cos(a) * d * 1.05, y = Math.sin(a) * d * .78, w = 5 + rnd() * 3; reliefs += `<path class="relief" d="M${f1(x - w)} ${f1(y + 3)}L${f1(x)} ${f1(y - w * .9)}L${f1(x + w)} ${f1(y + 3)}"/>`; }
  return `<path class="haut-fond" d="${f(1.28)}"/><path class="eau eau3" d="${f(1.32)}"/><path class="eau eau2" d="${f(1.22)}"/><path class="eau eau1" d="${f(1.12)}"/><path class="ombre" d="${f(1)}" transform="translate(3 4)"/><path class="terre" d="${f(1)}"/><path class="foret" d="${formeIle(r * .62, sd + 11)}"/>${reliefs}`;
}
function brumeSVG(r, cls = '') { return `<g class="brume ${cls}" filter="url(#brume)"><ellipse rx="${f1(r * 1.3)}" ry="${f1(r * .85)}"/><ellipse cx="${f1(-r * .7)}" cy="${f1(-r * .25)}" rx="${f1(r * .8)}" ry="${f1(r * .5)}"/><ellipse cx="${f1(r * .75)}" cy="${f1(r * .2)}" rx="${f1(r * .85)}" ry="${f1(r * .55)}"/><ellipse cx="${f1(-r * .2)}" cy="${f1(r * .45)}" rx="${f1(r * .95)}" ry="${f1(r * .45)}"/></g>`; }
function ileMonde(p, D) {
  const m = monde(p.id), pr = progM(m.id), r = D.r * 1.02, sd = hache(m.id), rnd = graine(sd + 7), es = etapesJouables(m), faits = es.filter(e => progE(e.id).faite).length;
  let ilots = '';
  for (const a of [-2.55, -.62, .22].map(x => x + (rnd() - .5) * .4)) {
    const d = r * (1.34 + rnd() * .12), x = Math.cos(a) * d * 1.08, y = Math.sin(a) * d * .82, k = .26 + rnd() * .1, sdi = sd + Math.round(a * 100);
    ilots += `<g transform="translate(${f1(x)} ${f1(y)})"><path class="eau eau1" d="${formeIle(r * k * 1.25, sdi)}"/><path class="ombre" d="${formeIle(r * k, sdi)}" transform="translate(2 3)"/><path class="terre" d="${formeIle(r * k, sdi)}"/></g>`;
  }
  if (p.type === 'ferme') return `<g ${attrsLieu(p, 'ile monde verrou')}><circle class="zone" r="${f1(r * 1.6)}"/><g class="brume-ile">${terrain(r, sd)}</g>${brumeSVG(r)}<circle class="anneau" r="${f1(r * 1.5)}"/>${etiquette(nomMonde(m), m.titre, null, r, D)}</g>`;
  return `<g ${attrsLieu(p, 'ile monde' + (pr.relique ? ' fait' : ''))}><circle class="zone" r="${f1(r * 1.6)}"/>${ilots}${terrain(r, sd)}<circle class="anneau" r="${f1(r * 1.5)}"/>${medaille(m.glyphe, r * .42)}${etiquette(nomMonde(m), m.titre, { points: [faits, es.length] }, r, D)}</g>`;
}
function ileEtape(p, D) {
  const e = etape(p.id), pr = progE(e.id), r = D.r, sd = hache(e.id);
  return `<g ${attrsLieu(p, 'ile' + (pr.faite ? ' fait' : ''))}><circle class="zone" r="${f1(r * 1.55)}"/>${terrain(r, sd)}<circle class="anneau" r="${f1(r * 1.45)}"/>${medaille(e.glyphe, r * .4)}${etiquette(nomEtape(e), `${e.titre} (${e.niveau})`, pr.essais ? { etoiles: pr.etoiles } : null, r, D)}</g>`;
}
function ileBientot(p, D) {
  const e = etape(p.id), r = D.r * .9, sd = hache(e.id);
  return `<g ${attrsLieu(p, 'ile bientot')}><circle class="zone" r="${f1(r * 1.55)}"/><g class="brume-ile">${terrain(r, sd, 2)}</g>${brumeSVG(r)}<circle class="anneau" r="${f1(r * 1.45)}"/>${etiquette(nomEtape(e), `${e.titre} : bientôt`, null, D.r, D)}</g>`;
}
function ileDefi(p, D) {
  const m = monde(vue), pr = progM(m.id), r = D.r * 1.05, sd = hache('defi' + m.id), ouvert = defiOuvert(m);
  const corps = ouvert || pr.relique
    ? `${terrain(r, sd)}<g class="temple" transform="translate(0 ${f1(-r * .06)})">${medaille(m.glyphe, r * .44, 'sceau-defi')}</g>`
    : `<g class="brume-ile">${terrain(r, sd)}</g>${brumeSVG(r)}${cadenas(r * .9)}`;
  return `<g ${attrsLieu(p, 'ile defi' + (pr.relique ? ' fait' : '') + (ouvert || pr.relique ? '' : ' verrou'))}><circle class="zone" r="${f1(r * 1.55)}"/>${corps}<circle class="anneau" r="${f1(r * 1.45)}"/>${etiquette(nomDefi(m), `Défi : ${m.relique}`, pr.essais ? { etoiles: pr.etoiles } : null, r, D)}</g>`;
}
function ileFinale(p, D) {
  const u = UNIVERS.archipel, r = D.r * 1.08, sd = 777, ouverte = finaleOuverte(), anim = ouverte && !S.finale.annoncee;
  let corps, nom, sous;
  if (!ouverte) {
    corps = `<g class="brume-ile">${terrain(r, sd)}</g>${brumeSVG(r)}<text class="mystere" y="${f1(r * .32)}" font-size="${f1(r * .95)}">?</text>`;
    nom = u.finale.inconnu; sous = cap(u.finale.requis(enLettres(MONDES.length)));
  } else {
    const k = r * .26, centre = S.finale.faite ? medaille('finale', r * .42) : `<path class="croix" d="M${f1(-k)} ${f1(-k)}L${f1(k)} ${f1(k)}M${f1(k)} ${f1(-k)}L${f1(-k)} ${f1(k)}"/>`;
    corps = `<g class="surgit">${terrain(r, sd)}${centre}</g>${anim ? brumeSVG(r, 'se-dissipe') : ''}`;
    nom = u.finale.nom; sous = u.finale.titre;
  }
  return `<g ${attrsLieu(p, `ile finale${ouverte ? '' : ' verrou'}${S.finale.faite ? ' fait' : ''}${anim ? ' apparition' : ''}`)}><circle class="zone" r="${f1(r * 1.55)}"/>${corps}<circle class="anneau" r="${f1(r * 1.45)}"/>${etiquette(nom, sous, S.finale.essais ? { etoiles: etoilesFinale() } : null, r, D)}</g>`;
}

/* ---------- Galaxie ---------- */
const PALETTES = {
  glace: ['#F2FAFF', '#8EBBEA', '#1F3B70', '#DDF0FF'],
  anneaux: ['#D2F7E7', '#45A889', '#103E36', '#E6FFF5'],
  geante: ['#F6E2FF', '#A475D8', '#321863', '#E9C9FF'],
  desert: ['#FFF0C9', '#E39A3B', '#6A2F0C', '#FFD58A'],
  ocean: ['#E3F6FF', '#3F98D6', '#0D2C57', '#F4FBFF']
};
function astre(pid, type, R, sd, pre) {
  const pal = PALETTES[type] || PALETTES.glace, g = `${pre}-${pid}`.replace(/[^\w-]/g, ''), rnd = graine(sd); let tx = '', ar = '', av = '', lune = '';
  if (type === 'glace') {
    tx += `<ellipse cy="${f1(-R * .86)}" rx="${f1(R * .62)}" ry="${f1(R * .26)}" fill="#fff" opacity=".55"/>`;
    for (let i = 0; i < 7; i++) { const a = rnd() * 6.28, d = rnd() * R * .78, cr = R * (.06 + rnd() * .1); tx += `<circle cx="${f1(Math.cos(a) * d)}" cy="${f1(Math.sin(a) * d)}" r="${f1(cr)}" fill="#163060" fill-opacity=".22" stroke="#fff" stroke-opacity=".35"/>`; }
  } else if (type === 'geante') {
    for (let i = -4; i <= 4; i++) tx += `<ellipse cy="${f1(i * R * .22)}" rx="${f1(R * 1.3)}" ry="${f1(R * .075)}" fill="${i % 2 ? pal[3] : pal[2]}" opacity="${i % 2 ? .3 : .22}"/>`;
    tx += `<ellipse cx="${f1(R * .32)}" cy="${f1(R * .3)}" rx="${f1(R * .24)}" ry="${f1(R * .12)}" fill="#F3C1E0" opacity=".75"/>`;
  } else if (type === 'desert') {
    for (let i = 0; i < 5; i++) { const y = -R * .7 + i * R * .34; tx += `<path d="M${f1(-R * 1.2)} ${f1(y)}Q${f1(-R * .5)} ${f1(y - R * .14)} 0 ${f1(y)}T${f1(R * 1.2)} ${f1(y)}" fill="none" stroke="${pal[3]}" stroke-opacity=".4" stroke-width="${f1(R * .07)}"/>`; }
    lune = `<circle cx="${f1(R * 1.38)}" cy="${f1(-R * .92)}" r="${f1(R * .16)}" fill="#CFC6B8"/><circle cx="${f1(R * 1.44)}" cy="${f1(-R * .88)}" r="${f1(R * .15)}" fill="#0B1026" opacity=".45"/>`;
  } else if (type === 'ocean') {
    for (let i = 0; i < 4; i++) { const a = rnd() * 6.28, d = rnd() * R * .55; tx += `<path d="${formeIle(R * (.22 + rnd() * .14), sd + i)}" transform="translate(${f1(Math.cos(a) * d)} ${f1(Math.sin(a) * d)})" fill="#4FB07A" opacity=".75"/>`; }
    for (let i = 0; i < 3; i++) { const y = -R * .55 + i * R * .5; tx += `<path d="M${f1(-R * 1.1)} ${f1(y)}q${f1(R * .5)} ${f1(-R * .18)} ${f1(R)} 0t${f1(R)} 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${f1(R * .08)}" stroke-linecap="round"/>`; }
  } else {
    for (let i = 0; i < 3; i++) tx += `<ellipse cy="${f1((-.45 + i * .45) * R)}" rx="${f1(R * 1.2)}" ry="${f1(R * .1)}" fill="#fff" opacity=".09"/>`;
    const e = op => `<ellipse rx="${f1(R * 1.85)}" ry="${f1(R * .42)}" fill="none" stroke="${pal[3]}" stroke-width="${f1(R * .09)}" opacity="${op}"/><ellipse rx="${f1(R * 1.6)}" ry="${f1(R * .36)}" fill="none" stroke="${pal[3]}" stroke-width="${f1(R * .04)}" opacity="${op * .7}"/>`;
    ar = `<g transform="rotate(-16)">${e(.5)}</g>`; av = `<g transform="rotate(-16)"><g clip-path="url(#${g}-av)">${e(.85)}</g></g>`;
  }
  return `<defs><radialGradient id="${g}-g" cx="34%" cy="30%" r="78%"><stop offset="0" stop-color="${pal[0]}"/><stop offset=".55" stop-color="${pal[1]}"/><stop offset="1" stop-color="${pal[2]}"/></radialGradient><radialGradient id="${g}-h"><stop offset=".6" stop-color="${pal[1]}" stop-opacity=".4"/><stop offset="1" stop-color="${pal[1]}" stop-opacity="0"/></radialGradient><clipPath id="${g}-c"><circle r="${f1(R)}"/></clipPath><clipPath id="${g}-av"><rect x="${f1(-R * 3)}" y="0" width="${f1(R * 6)}" height="${f1(R * 2)}"/></clipPath></defs><circle r="${f1(R * 1.5)}" fill="url(#${g}-h)"/>${ar}<circle r="${f1(R)}" fill="url(#${g}-g)"/><g clip-path="url(#${g}-c)">${tx}<circle r="${f1(R)}" fill="url(#ombre-astre)"/></g>${av}${lune}`;
}
const hexagone = r => { let d = ''; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; d += (i ? 'L' : 'M') + f1(Math.cos(a) * r) + ' ' + f1(Math.sin(a) * r); } return d + 'Z'; };
const badge = (nom, R, B) => `<g class="badge" transform="translate(${f1(R * .84)} ${f1(-R * .84)})"><path class="hex" d="${hexagone(B)}"/><g class="glyphe-g" transform="scale(${f1(B * .78 / 20 * 100) / 100})">${glyphe(nom)}</g></g>`;
function systemeMonde(p, D) {
  const m = monde(p.id), pr = progM(m.id), R = D.r * .78, es = etapesJouables(m), faits = es.filter(e => progE(e.id).faite).length, rnd = graine(hache(m.id));
  let lunes = '';
  es.forEach((e, i) => { const a = -2.4 + i * (2.2 / Math.max(1, es.length - 1)) + (rnd() - .5) * .2, x = Math.cos(a) * R * 1.95, y = Math.sin(a) * R * .62; lunes += `<circle class="lune${progE(e.id).faite ? ' faite' : ''}" cx="${f1(x)}" cy="${f1(y)}" r="${f1(R * .13)}"/>`; });
  const orbite = `<ellipse class="orbite" rx="${f1(R * 1.95)}" ry="${f1(R * .62)}"/>`;
  if (p.type === 'ferme') return `<g ${attrsLieu(p, 'planete monde verrou')}><circle class="zone" r="${f1(D.r * 1.6)}"/><g class="eteinte">${astre(m.id, ASTRE_MONDE[m.id], R, hache(m.id), 'r')}</g><circle class="anneau" r="${f1(R * 1.5)}"/>${etiquette(nomMonde(m), m.titre, null, D.r, D)}</g>`;
  return `<g ${attrsLieu(p, 'planete monde' + (pr.relique ? ' fait' : ''))}><circle class="zone" r="${f1(D.r * 1.6)}"/>${orbite}${astre(m.id, ASTRE_MONDE[m.id], R, hache(m.id), 'r')}${lunes}<circle class="anneau" r="${f1(R * 1.5)}"/>${badge(m.glyphe, R, D.r * .3)}${etiquette(nomMonde(m), m.titre, { points: [faits, es.length] }, D.r, D)}</g>`;
}
function planeteEtape(p, D) {
  const e = etape(p.id), pr = progE(e.id), lieu = e.lieux.galaxie, type = lieu.planete || 'glace', R = D.r * (type === 'geante' ? .95 : .78);
  return `<g ${attrsLieu(p, 'planete' + (pr.faite ? ' fait' : ''))}><circle class="zone" r="${f1(D.r * 1.55)}"/>${astre(e.id, type, R, hache(e.id), 'm')}<circle class="anneau" r="${f1(R * 1.45)}"/>${badge(e.glyphe, R, D.r * .3)}${etiquette(lieu.nom, `${e.titre} (${e.niveau})`, pr.essais ? { etoiles: pr.etoiles } : null, D.r, D)}</g>`;
}
function planeteBientot(p, D) {
  const e = etape(p.id), lieu = e.lieux.galaxie, R = D.r * .7;
  return `<g ${attrsLieu(p, 'planete bientot')}><circle class="zone" r="${f1(D.r * 1.55)}"/><g class="eteinte">${astre(e.id, lieu.planete || 'glace', R, hache(e.id), 'b')}</g><circle class="signal" r="${f1(R * 1.25)}"/><circle class="anneau" r="${f1(R * 1.45)}"/>${etiquette(lieu.nom, `${e.titre} : bientôt`, null, D.r, D)}</g>`;
}
function structureStation(R, coeur) {
  let rayons = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; rayons += `<path d="M${f1(Math.cos(a) * R * .36)} ${f1(Math.sin(a) * R * .36)}L${f1(Math.cos(a) * R * .8)} ${f1(Math.sin(a) * R * .8)}" stroke="#8E93B8" stroke-width="3"/>`; }
  return `<circle r="${f1(R * 1.3)}" fill="url(#halo-station)"/><g class="station-rot"><circle r="${f1(R * .86)}" fill="none" stroke="#C9CCE6" stroke-width="${f1(R * .14)}"/><circle r="${f1(R * .86)}" fill="none" stroke="#FFB347" stroke-width="2" stroke-dasharray="6 9"/>${rayons}</g><circle r="${f1(R * .4)}" fill="#1B2552" stroke="#C9CCE6" stroke-width="3"/>${coeur}`;
}
function stationDefi(p, D) {
  const m = monde(vue), pr = progM(m.id), R = D.r * .8, ouvert = defiOuvert(m) || pr.relique;
  const coeur = `<g class="glyphe-g coeur-defi${pr.relique ? ' eu' : ''}" transform="scale(${f1(R * .3 / 20 * 100) / 100})">${glyphe(m.glyphe)}</g>`;
  const corps = ouvert ? structureStation(R, coeur) : `<circle class="signal" r="${f1(R)}"/><circle class="signal-onde" r="${f1(R * .8)}"/><circle class="signal-onde" r="${f1(R * .8)}"/>${cadenas(R)}`;
  return `<g ${attrsLieu(p, 'station defi' + (pr.relique ? ' fait' : '') + (ouvert ? '' : ' verrou'))}><circle class="zone" r="${f1(D.r * 1.55)}"/>${corps}<circle class="anneau" r="${f1(R * 1.45)}"/>${etiquette(nomDefi(m), `Défi : ${m.relique}`, pr.essais ? { etoiles: pr.etoiles } : null, D.r, D)}</g>`;
}
function stationFinale(p, D) {
  const u = UNIVERS.galaxie, R = D.r * .82, ouverte = finaleOuverte(), anim = ouverte && !S.finale.annoncee; let corps, nom, sous;
  if (!ouverte) {
    corps = `<circle class="signal" r="${f1(R)}"/><circle class="signal-onde" r="${f1(R * .8)}"/><circle class="signal-onde" r="${f1(R * .8)}"/><circle class="signal-onde" r="${f1(R * .8)}"/><text class="mystere" y="${f1(R * .3)}" font-size="${f1(R * .85)}">?</text>`;
    nom = u.finale.inconnu; sous = cap(u.finale.requis(enLettres(MONDES.length)));
  } else {
    corps = `<g class="surgit">${structureStation(R, `<circle r="${f1(R * .22)}" fill="${S.finale.faite ? '#FFB347' : '#4FD1C5'}"/>`)}</g>`;
    nom = u.finale.nom; sous = u.finale.titre;
  }
  return `<g ${attrsLieu(p, `station finale${ouverte ? '' : ' verrou'}${S.finale.faite ? ' fait' : ''}${anim ? ' apparition' : ''}`)}><circle class="zone" r="${f1(D.r * 1.55)}"/>${corps}<circle class="anneau" r="${f1(R * 1.45)}"/>${etiquette(nom, sous, S.finale.essais ? { etoiles: etoilesFinale() } : null, D.r, D)}</g>`;
}
function grille(D) {
  const [cx, cy] = D.centre; let s = '<g class="grille" aria-hidden="true">';
  for (let r = 120; r <= 840; r += 120) s += `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; s += `<line x1="${f1(cx + Math.cos(a) * 60)}" y1="${f1(cy + Math.sin(a) * 60)}" x2="${f1(cx + Math.cos(a) * 1600)}" y2="${f1(cy + Math.sin(a) * 1600)}"/>`; }
  return s + '</g>';
}

/* ---------- Navire / vaisseau ---------- */
const positionCourante = () => (vue === 'route' ? S.position : (S.positions[vue] || 'depart'));
function fixerPosition(id) { if (vue === 'route') S.position = id; else S.positions[vue] = id; }
function posNavire(id, D, L) { const p = L.find(q => q.id === id); return p ? [p.x - D.r * 1.25, p.y + D.r * .62] : D.depart.slice(); }
function transNavire(x, y, ang, k) { return S.univers === 'galaxie' ? `translate(${f1(x)} ${f1(y)}) rotate(${f1(ang * 180 / Math.PI + 90)}) scale(${k})` : `translate(${f1(x)} ${f1(y)}) scale(${Math.cos(ang) < -.2 ? -k : k} ${k})`; }
function navireSVG(D, L) {
  const [x, y] = posNavire(positionCourante(), D, L), k = D.w > D.h ? 1 : 1.15;
  const forme = S.univers === 'galaxie'
    ? '<g class="vaisseau-forme"><path class="flamme-moteur" d="M-4.5 8L0 21L4.5 8Z"/><path class="coque" d="M0 -17L11 11L0 5.5L-11 11Z"/><path class="cockpit" d="M0 -8L3.2 .5H-3.2Z"/></g>'
    : '<g class="navire-forme"><path class="sillage" d="M-30 16q4 -3 8 0t8 0"/><path class="coque" d="M-17 4H17L11 13H-12Z"/><path class="mat" d="M0 4V-24"/><path class="voile" d="M2 -22C11 -14 12 -6 13 0H2Z"/><path class="voile" d="M-2 -17C-9 -11 -10 -5 -11 0H-2Z"/><path class="pavillon" d="M0 -24L9 -21L0 -18Z"/></g>';
  return `<g id="navire" data-k="${k}" transform="${transNavire(x, y, S.univers === 'galaxie' ? -Math.PI / 4 : 0, k)}" aria-hidden="true">${forme}</g>`;
}
function titreCarte(D) {
  const t = txtSVG(vue === 'route' ? U().titreCarte : nomMonde(monde(vue))), x = D.w * .52, y = 60;
  const filets = S.univers === 'archipel'
    ? '<path class="filet" d="M-170 16H170" stroke-width="1.3"/><path class="filet" d="M-150 21H150" stroke-width=".6"/><path class="filet" d="M0 12L4 16L0 20L-4 16Z" style="fill:#A8321D;stroke:none"/>'
    : '<path class="filet" d="M-160 -18V-24H-148M160 -18V-24H148M-160 16V22H-148M160 16V22H148" stroke-width="1.4"/>';
  const sous = `<text class="sous-titre-carte" y="42" font-size="14">${txtSVG(vue === 'route' ? U().indice : `${monde(vue).titre}. ${U().indiceMonde}`)}</text>`;
  return `<g transform="translate(${f1(x)} ${y})" aria-hidden="true"><text class="titre-carte" font-size="25">${t}</text>${filets}${sous}</g>`;
}
function dessinerCarte() {
  if (vue !== 'route' && !monde(vue)) vue = 'route';
  const nomD = quelleDispo(), D = { ...DISPOS[nomD] }, L = lieuxVue(D), message = lieuMessage(D), svg = $('#carte'), rose = positionRose(D, L);
  if (message && nomD === 'portrait') D.h = 950;
  svg.setAttribute('viewBox', `0 0 ${D.w} ${D.h}`);
  svg.setAttribute('aria-label', vue === 'route' ? 'Carte de la route du brevet' : `Carte : ${nomMonde(monde(vue))}`);
  const defs = '<defs><radialGradient id="or" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#F7DE8E"/><stop offset=".6" stop-color="#C99A35"/><stop offset="1" stop-color="#8A6318"/></radialGradient><filter id="brume" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="ombre-astre" cx="36%" cy="30%" r="80%"><stop offset=".55" stop-color="#050819" stop-opacity="0"/><stop offset="1" stop-color="#050819" stop-opacity=".62"/></radialGradient><radialGradient id="halo-station"><stop offset=".3" stop-color="#4FD1C5" stop-opacity=".35"/><stop offset="1" stop-color="#4FD1C5" stop-opacity="0"/></radialGradient></defs>';
  const route = `<path class="route" d="${courbe([D.depart, ...L.map(p => [p.x, p.y])])}" aria-hidden="true"/>`;
  const rendu = p => {
    if (S.univers === 'archipel') return { monde: ileMonde, ferme: ileMonde, etape: ileEtape, bientot: ileBientot, defi: ileDefi, finale: ileFinale }[p.type](p, D);
    return { monde: systemeMonde, ferme: systemeMonde, etape: planeteEtape, bientot: planeteBientot, defi: stationDefi, finale: stationFinale }[p.type](p, D);
  };
  let s = defs;
  if (S.univers === 'archipel') s += rhumbs(D, rose) + vagues(D, message ? [...L, message] : L, rose) + route + roseDesVents(rose[0], rose[1], D.roseR);
  else s += grille(D) + route;
  s += L.map(rendu).join('') + (message ? messageLina(message, D) : '');
  if (nomD === 'paysage') s += titreCarte(D);
  svg.innerHTML = s + navireSVG(D, L);
  svg.dataset.dispo = nomD; svg.dataset.vue = vue;
  $$('.lieu', svg).forEach(g => {
    g.addEventListener('click', e => { e.stopPropagation(); ouvrirFiche(g.dataset.id); });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrirFiche(g.dataset.id); } });
  });
  if (ficheId) $(`.lieu[data-id="${ficheId}"]`, svg)?.classList.add('choisi');
  ajusterEtiquettes();
  if (vue === 'route' && finaleOuverte() && !S.finale.annoncee && accueilFerme()) { S.finale.annoncee = true; sauver(); setTimeout(() => { toast(U().deverrou, 5200); Son.deverrou(); }, 600); }
}
/* Une étiquette trop longue est réduite, puis décalée pour rester dans la carte. */
function ajusterEtiquettes() {
  const svg = $('#carte'), W = svg.viewBox.baseVal && svg.viewBox.baseVal.width; if (!W) return;
  for (const g of $$('.lieu', svg)) {
    const e = $('.etiquette', g); if (!e) continue;
    e.removeAttribute('transform');
    let bb; try { bb = e.getBBox(); } catch (x) { continue; }
    if (!bb.width) continue;
    const x = +g.dataset.x, k = Math.min(1, (W - 16) / bb.width), w = bb.width * k, c = x + (bb.x + bb.width / 2) * k;
    let dx = 0; if (c - w / 2 < 8) dx = 8 - (c - w / 2); else if (c + w / 2 > W - 8) dx = W - 8 - (c + w / 2);
    if (k < 1 || dx) e.setAttribute('transform', `translate(${f1(dx)} 0)${k < 1 ? ` scale(${Math.floor(k * 1000) / 1000})` : ''}`);
  }
}
function voyager(id, fin) {
  const g = $('#navire'), D = DISPOS[quelleDispo()], L = lieuxVue(D), depart = positionCourante();
  if (!g || reduit() || depart === id) { fixerPosition(id); sauver(); return fin(); }
  const a = posNavire(depart, D, L), b = posNavire(id, D, L), k = +g.dataset.k || 1, ang = Math.atan2(b[1] - a[1], b[0] - a[0]), t0 = performance.now(), duree = 850;
  const pas = t => {
    const x = Math.min(1, (t - t0) / duree), e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    g.setAttribute('transform', transNavire(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, ang, k));
    if (x < 1) requestAnimationFrame(pas); else { fixerPosition(id); sauver(); setTimeout(fin, 110); }
  };
  requestAnimationFrame(pas);
}
/* Changement de niveau, avec un court effet de zoom. */
function changerVue(nouvelle, focus) {
  const svg = $('#carte'), apres = () => {
    vue = nouvelle; S.vue = vue; sauver(); fermerFiche(true); dessinerCarte(); majRetour();
    svg.classList.remove('zoom-sortie'); if (!reduit()) { svg.classList.add('zoom-entree'); setTimeout(() => svg.classList.remove('zoom-entree'), 420); }
    if (vue !== 'route' && quelleDispo() === 'portrait') setTimeout(() => toast(U().indiceMonde, 3200, true), 380);
    const cible = focus ? $(`#carte .lieu[data-id="${focus}"]`) : $('#carte .lieu');
    setTimeout(() => { if (!ficheId) cible?.focus({ preventScroll: true }); }, 60);
  };
  if (reduit()) return apres();
  svg.classList.add('zoom-sortie'); setTimeout(apres, 260);
}
const retourRoute = () => { if (vue !== 'route') { const ancien = vue; changerVue('route', ancien); } };

/* ---------- Fiche d'un lieu ---------- */
let ficheId = null;
function barreMaitrise(comps) {
  const c = { auto: 0, maitrise: 0, cours: 0, revoir: 0, nouveau: 0 };
  for (const x of comps) c[niveauComp(x)]++;
  const n = comps.length || 1, libelles = { auto: 'automatisée', maitrise: 'maîtrisée', cours: 'en cours', revoir: 'à revoir', nouveau: 'jamais travaillée' };
  const desc = Object.keys(c).filter(k => c[k]).map(k => `${c[k]} ${libelles[k]}${c[k] > 1 && !/^(en|à) /.test(libelles[k]) ? 's' : ''}`).join(', ');
  return `<span class="barre-maitrise" role="img" aria-label="Compétences : ${desc}">${Object.keys(c).filter(k => c[k]).map(k => `<span class="bm-${k}" style="flex-grow:${c[k] / n}"></span>`).join('')}</span>`;
}
function ouvrirFiche(id, silence) {
  if (!silence) Son.clic();
  ficheId = id; const u = U(), f = $('#fiche');
  $$('#carte .lieu').forEach(g => g.classList.toggle('choisi', g.dataset.id === id));
  let h = `<button class="ico fiche-fermer" data-act="fermer" aria-label="Fermer">${ICONE.croix}</button>`;
  const tete = (gl, eu, titre, sous) => `<div class="fiche-tete"><span class="fiche-sceau${eu ? ' eu' : ''}">${svgGlyphe(gl)}</span><div><h2>${fmt(titre)}</h2><p class="fiche-chap">${fmt(sous)}</p></div></div>`;
  if (id === 'finale') {
    const ouverte = finaleOuverte(), duree = Math.round(DUREE_EPREUVE * (S.tiers ? 4 / 3 : 1));
    h += tete('finale', S.finale.faite, ouverte ? u.finale.nom : u.finale.inconnu, u.finale.titre)
      + `<p class="fiche-recit">${fmt(ouverte ? u.finale.recit : u.finale.verrou)}</p>
      <p class="fiche-info"><span class="etiq">Reliques réunies :</span> <strong>${nbReliques()} sur ${MONDES.length}</strong></p>
      ${ouverte ? `<p class="fiche-info"><span class="etiq">Format :</span> ${fmt(`9 questions, ${dureeTexte(duree)}, note sur 20`)}</p>` : ''}
      ${S.finale.essais ? `<p class="fiche-info"><span class="etiq">Meilleure note :</span> <strong>${virgule(S.finale.meilleure)} sur 20</strong> ${etoilesHTML(etoilesFinale())}</p>` : ''}
      ${ouverte ? `<div class="fiche-actions"><button class="btn primaire" data-act="finale">${fmt(u.entrer)}</button>${S.finale.faite ? '<button class="btn" data-act="tresor">Revoir mon diplôme</button>' : ''}</div>` : ''}`;
  } else if (id.startsWith('raison:')) {
    const s = situation(id.slice(7)), faite = raisonFaite(s.id);
    h += `<div class="fiche-tete"><span class="fiche-sceau">${LINA}</span><div><h2>${fmt(s.titre)}</h2><p class="fiche-chap">${fmt(`${u.message} : raisonnement`)}</p></div></div>
      <p class="fiche-recit">${fmt(u.messageRecit)}</p>
      <p class="fiche-info fil"><span class="etiq">Notions :</span> ${fmt(s.notions)}</p>
      <p class="fiche-info fil"><span class="etiq">Prépare :</span> ${fmt('la partie 2 du brevet, où la rédaction compte')}</p>
      <p class="fiche-info fil"><span class="etiq">Prévois :</span> ${fmt('une demi-heure et ta calculatrice')}${faite ? ' <span class="pastille">terminé</span>' : ''}</p>
      <div class="fiche-actions"><button class="btn primaire" data-act="raison">${fmt(brouillonsR()[s.id] ? 'Reprendre' : u.messageOuvrir)}</button></div>`;
  } else if (id.startsWith('defi:')) {
    const m = monde(id.slice(5)), pr = progM(m.id), ouvert = defiOuvert(m) || pr.relique, reste = etapesJouables(m).filter(e => !progE(e.id).faite);
    h += tete(m.glyphe, pr.relique, nomDefi(m), `Défi ${m.lieux[S.univers].de}`)
      + `<p class="fiche-recit">${fmt(m.defi[S.univers].recit)}</p>
      <p class="fiche-info"><span class="etiq">Relique :</span> ${fmt(cap(m.relique))}${pr.relique ? ' <span class="pastille">trouvée</span>' : ''}</p>
      ${ouvert ? `<p class="fiche-info"><span class="etiq">Épreuve :</span> ${fmt(`${NB_DEFI} questions mêlant les étapes, ${NB_VIES} ${u.vies}`)}</p>` : `<p class="fiche-info verrou-info">${ICONE.verrou}<span>${fmt(u.defiVerrou(etapesJouables(m).length))} ${fmt(`Il reste : ${reste.map(nomEtape).join(', ')}.`)}</span></p>`}
      ${pr.essais ? `<p class="fiche-info"><span class="etiq">Meilleur score :</span> ${pr.meilleur} sur ${NB_DEFI} ${etoilesHTML(pr.etoiles)}</p>` : ''}
      ${ouvert ? `<div class="fiche-actions"><button class="btn primaire" data-act="defi">${fmt(u.relever)}</button></div>` : ''}`;
  } else if (monde(id)) {
    const m = monde(id), pr = progM(m.id), es = etapesJouables(m), faits = es.filter(e => progE(e.id).faite).length;
    h += tete(m.glyphe, pr.relique, nomMonde(m), m.titre) + `<p class="fiche-recit">${fmt(m.lieux[S.univers].recit)}</p>`;
    if (!mondeOuvert(m)) h += `<p class="fiche-info verrou-info">${ICONE.verrou}<span>${fmt(`Ce ${u.monde} ouvrira le ${dateLongue(OUVERTURE[m.id] + 'T00:00:00')}.`)}</span></p>`;
    else h += `<p class="fiche-info"><span class="etiq">Étapes franchies :</span> <strong>${faits} sur ${es.length}</strong></p>
      <p class="fiche-info"><span class="etiq">Relique :</span> ${fmt(cap(m.relique))}${pr.relique ? ' <span class="pastille">trouvée</span>' : ''}</p>
      <p class="fiche-info fiche-maitrise"><span class="etiq">Compétences :</span> ${barreMaitrise(es.flatMap(compsEtape))}</p>
      <div class="fiche-actions"><button class="btn primaire" data-act="explorer">${fmt(u.explorer)}</button></div>`;
  } else {
    const e = etape(id), pr = progE(id), lieu = e.lieux[S.univers];
    h += tete(e.glyphe, pr.faite, lieu.nom, `${e.titre} (${e.niveau})`);
    if (!jouable(e)) h += `<p class="fiche-recit">${fmt(u.bientot)}</p>`;
    else h += `<p class="fiche-recit">${fmt(lieu.recit)}</p>
      <p class="fiche-info fiche-maitrise"><span class="etiq">Compétences :</span> ${barreMaitrise(compsEtape(e))}</p>
      ${pr.essais ? `<p class="fiche-info"><span class="etiq">Meilleur score :</span> ${pr.meilleur} sur ${NB_ETAPE} ${etoilesHTML(pr.etoiles)}</p>` : ''}
      ${itemsEtape(e).some(it => it.horsPlan) ? `<p class="fiche-info"><span class="q-plus">${PLUS}</span> ${fmt('une question plus exigeante, hors score')}</p>` : ''}
      <div class="fiche-actions"><button class="btn primaire" data-act="etape">${fmt(u.entrer)}</button></div>`;
  }
  f.innerHTML = h; f.classList.add('ouverte'); f.setAttribute('aria-label', 'Détails du lieu choisi'); f.scrollTop = 0;
  f.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
    if (a === 'fermer') fermerFiche();
    else if (a === 'explorer') { fermerFiche(true); Son.depart(); voyager(id, () => changerVue(id)); }
    else if (a === 'etape') partir(id, () => lancer('etape', id));
    else if (a === 'defi') partir(id, () => lancer('defi', id.slice(5)));
    else if (a === 'raison') { fermerFiche(true); Son.depart(); ouvrirRaison(id.slice(7)); }
    else if (a === 'finale') { fermerFiche(true); voyager('finale', () => introEpreuve('finale')); }
    else if (a === 'tresor') { fermerFiche(true); afficherTresor(false); }
  };
  if (!silence) setTimeout(() => ($('.btn.primaire', f) || $('[data-act="fermer"]', f))?.focus({ preventScroll: true }), 80);
}
function fermerFiche(sansFocus) {
  const f = $('#fiche'), prev = ficheId; f.classList.remove('ouverte'); ficheId = null;
  $$('#carte .lieu').forEach(g => g.classList.remove('choisi'));
  if (prev && !sansFocus) $(`#carte .lieu[data-id="${prev}"]`)?.focus({ preventScroll: true });
}
function partir(id, lancement) { fermerFiche(true); Son.depart(); voyager(id, lancement); }
