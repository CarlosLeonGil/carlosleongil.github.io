/* =====================================================================
   AMBIANCE « FRANCE » · la carte est une frise à l'échelle
   ---------------------------------------------------------------------
   La vue « route » gradue les années 450 à 2030 : chaque chapitre est relié à sa durée réelle, comme sous une loupe. La vue d'un chapitre gradue
   son époque, et un fil mène chaque escale à sa date exacte. Le ballon voyage dans le temps : l'année défile avec lui.
   Une fonction du moteur est enveloppée : l'univers « france » ajoute son dessin, les autres gardent le leur.
   ===================================================================== */
const enFrance = () => S.univers === 'france';
/* Couleur d'une période selon son régime : rois, république, empire, Occupation, transition. */
const REGIMES = { roi: ['#2B4C9B', '#4A6CB8'], republique: ['#B8402F', '#C24D39'], empire: ['#3A7A54', '#3A7A54'], ombre: ['#4A525B', '#4A525B'], transition: ['#8A6B3A', '#8A6B3A'] };
const regime = nom => (/publique/.test(nom) ? 'republique' : /Empire/.test(nom) ? 'empire' : /Vichy/.test(nom) ? 'ombre' : /Gouvernement/.test(nom) ? 'transition' : 'roi');
const ENCRE_MONDE = { nombres: '#C0901F', litteral: '#7A6A4C', proportions: '#2F62B5', hasard: '#C2583D', geometrie: '#2E8574' };
const FRISE = {
  paysage: { axe: 320, a: 58, b: 942, x0: 130, x1: 868, haut: 190, bas: 462, r: 50, police: [20, 14], depart: [52, 262] },
  portrait: { axe: 300, a: 838, b: 62, y0: 770, y1: 116, xG: 124, xD: 476, r: 50, police: [22, 16.5], depart: [366, 812] }
};
const nomDispo = D => (D.w > D.h ? 'paysage' : 'portrait');
const axeVue = () => (vue === 'route' ? [450, 2030, 100] : FRANCE.mondes[vue].axe);
/* Place d'une année le long de l'axe : abscisse en paysage, ordonnée en portrait (le temps monte). */
const surAxe = (F, an) => { const [min, max] = axeVue(); return F.a + (F.b - F.a) * (an - min) / (max - min); };
const anLieu = id => (FRANCE.mondes[id] ? FRANCE.mondes[id].de : FRANCE.lieux[id] ? FRANCE.lieux[id].an : axeVue()[0]);
const lieuDate = id => FRANCE.lieux[FRANCE.mondes[id] ? FRANCE.mondes[id].embleme : id];
const texteDate = L => `${L.vers ? 'vers ' : ''}${L.an}`;
const styleVue = id => FRANCE.mondes[FRANCE.mondes[id] ? id : mondeLieu(id)].style;

const lieuxVueMoteur = lieuxVue;
lieuxVue = D => {
  const L = lieuxVueMoteur(D); if (!enFrance()) return L;
  const nom = nomDispo(D), F = FRISE[nom], n = L.length - 1;
  /* En paysage, les chapitres se rapprochent de leur durée : les traits de loupe ne se croisent pas. */
  const X = [250, 430, 560, 668, 840, 892];
  L.forEach((p, k) => {
    p.haut = k % 2 === 0;
    if (nom === 'paysage') { p.x = vue === 'route' ? X[k] : F.x0 + k * (F.x1 - F.x0) / n; p.y = p.haut ? F.haut : F.bas; }
    else { p.x = p.haut ? F.xG : F.xD; p.y = F.y0 - k * (F.y0 - F.y1) / n; }
    p.x = f1(p.x); p.y = f1(p.y);
  });
  return L;
};
/* Le phare de Lina est du côté laissé libre par le défi. */
const lieuMessageMoteur = lieuMessage;
lieuMessage = D => {
  const m = lieuMessageMoteur(D); if (!m || !enFrance()) return m;
  const defiHaut = monde(vue).etapes.length % 2 === 0;
  return Object.assign(m, D.w > D.h ? { x: 912, y: defiHaut ? 474 : 176 } : { x: 348, y: 896 });
};
const ariaLieuMoteur = ariaLieu;
ariaLieu = p => {
  const t = ariaLieuMoteur(p); if (!enFrance() || p.type === 'message') return t;
  const M = FRANCE.mondes[p.id], L = FRANCE.lieux[p.id];
  return M ? `${t} De ${M.de} à ${M.a}.` : L ? `${t} ${cap(texteDate(L))}, ${L.ville}.` : t;
};

/* ---------- Dessin ---------- */
const posMed = (id, r, cls = '') => `<g class="fr-pose ${cls}" transform="translate(0 ${f1(30 * r / 104)}) scale(${Math.round(r / 104 * 1000) / 1000})">${medaillon(id)}</g>`;
function etiqFrance(p, nom, sous, extra, F) {
  const [t1, t2] = F.police, r = F.r, etoiles = extra && extra.etoiles !== undefined, plus = etoiles || (extra && extra.points);
  /* En hauteur, un long titre passe sur deux lignes : il ne doit pas couvrir l'axe. */
  const couper = (t, max) => { const m = t.split(' '), i = Math.ceil(m.length / 2); return F !== FRISE.paysage && t.length > max ? [m.slice(0, i).join(' '), m.slice(i).join(' ')] : [t]; };
  const lignes = couper(sous, 30), noms = couper(nom, 20);
  let yn, ys, ye;
  if (p.haut && F === FRISE.paysage) { ye = -r - 12; ys = plus ? ye - t2 - 5 : -r - 13; yn = ys - t2 - 6; }
  else { const b = r + (F === FRISE.paysage ? 12 : 8); yn = b + t1 * .85; ys = yn + (t1 + 3) * (noms.length - 1) + t2 + 5; ye = ys + (t2 + 5) * lignes.length; }
  const x = etoiles ? etoilesSVG(extra.etoiles, ye - t2 * .3, t2) : plus ? pointsSVG(extra.points[0], extra.points[1], ye, t2) : '';
  return `<g class="etiquette">${noms.map((t, i) => `<text class="nom" y="${f1(yn + i * (t1 + 3))}" font-size="${t1}">${txtSVG(t)}</text>`).join('')}${lignes.map((t, i) => `<text class="sous" y="${f1(ys + i * (t2 + 4))}" font-size="${t2}">${txtSVG(t)}</text>`).join('')}${x}</g>`;
}
/* Plaque de la date, posée sur le médaillon, du côté de l'axe. */
function plaque(p, texte, F) {
  const pay = F === FRISE.paysage, l = texte.length * (pay ? 8.6 : 10) + 16, h = pay ? 22 : 26, x = pay ? 0 : (p.haut ? 1 : -1) * (F.r + l / 2 - 22), y = pay ? (p.haut ? 1 : -1) * (F.r + 5) : 0;
  return `<g class="plaque" transform="translate(${f1(x)} ${f1(y)})"><rect x="${f1(-l / 2)}" y="${-h / 2}" width="${f1(l)}" height="${h}" rx="3"/><text y="${pay ? 5.4 : 6.4}" font-size="${pay ? 15.5 : 18.5}">${txtSVG(texte)}</text></g>`;
}
function lieuFrance(p, F) {
  const M = FRANCE.mondes[p.id]; let nom, sous, extra = null, cls = '', verrou = false, fait = false, embleme = p.id, date;
  if (M) {
    const m = monde(p.id), es = etapesJouables(m); nom = nomMonde(m); sous = m.titre; embleme = M.embleme; date = `${M.de} – ${M.a}`;
    verrou = p.type === 'ferme'; fait = progM(m.id).relique; cls = 'monde'; if (!verrou) extra = { points: [es.filter(e => progE(e.id).faite).length, es.length] };
  } else if (p.type === 'finale') {
    const u = U(); verrou = !finaleOuverte(); fait = S.finale.faite; cls = `finale${!verrou && !S.finale.annoncee ? ' apparition' : ''}`; nom = u.finale.nom; sous = verrou ? cap(u.finale.requis(enLettres(MONDES.length))) : u.finale.titre;
    if (S.finale.essais) extra = { etoiles: etoilesFinale() };
  } else if (p.type === 'defi') {
    const m = monde(vue), pr = progM(m.id); verrou = !(defiOuvert(m) || pr.relique); fait = pr.relique; cls = 'defi'; nom = nomDefi(m); sous = `Défi : ${m.relique}`; if (pr.essais) extra = { etoiles: pr.etoiles };
  } else {
    const e = etape(p.id), pr = progE(e.id); nom = nomEtape(e); fait = pr.faite; verrou = p.type === 'bientot'; cls = verrou ? 'bientot' : ''; sous = verrou ? `${e.titre} : bientôt` : `${e.titre} (${e.niveau})`; if (pr.essais) extra = { etoiles: pr.etoiles };
  }
  const L = FRANCE.lieux[p.id]; if (!date) date = L ? texteDate(L) : '';
  const r = F.r;
  return `<g ${attrsLieu(p, `escale st-${M ? M.style : styleVue(p.id)} ${cls}${fait ? ' fait' : ''}${verrou && p.type !== 'bientot' ? ' verrou' : ''}`)}><circle class="zone" r="${r * 1.35}"/><circle class="anneau" r="${r + 7}"/>${posMed(embleme, r)}${verrou ? `<g class="fr-verrou"><circle r="17"/>${cadenas(17)}</g>` : ''}${plaque(p, date, F)}${fait ? `<g class="fr-tampon" transform="translate(${f1(r * .74)} ${f1(-r * .74)})"><circle r="12"/><path d="M-5.500 .5L-1.500 4.500L5.500 -4"/></g>` : ''}${etiqFrance(p, nom, sous, extra, F)}</g>`;
}
/* L'axe : une bande par période, graduée ; en portrait, il est vertical. */
function axeFrance(F) {
  const pay = F === FRISE.paysage, [min, max, pas] = axeVue(), e = 13, c = F.axe, P = an => f1(surAxe(F, an));
  const rect = (u, v, cls, plus = '') => (pay ? `<rect class="${cls}" x="${f1(Math.min(u, v))}" y="${c - e}" width="${f1(Math.abs(v - u))}" height="${2 * e}"${plus}/>` : `<rect class="${cls}" x="${c - e}" y="${f1(Math.min(u, v))}" width="${2 * e}" height="${f1(Math.abs(v - u))}"${plus}/>`);
  let s = '<g class="fr-axe" aria-hidden="true">', noms = '', grad = '';
  const compte = {};
  for (const [a, b, nom] of FRANCE.periodes) {
    const t = regime(nom); compte[t] = (compte[t] || 0) + 1; const u = Math.max(a, min), v = Math.min(b, max); if (v <= u) continue;
    const pu = P(u), pv = P(v), l = Math.abs(pv - pu), m = f1((pu + pv) / 2), tl = nom.length * 7.1 + 10;
    s += rect(pu, pv, 'periode', ` fill="${REGIMES[t][compte[t] % 2]}"`);
    if (l > tl) noms += pay ? `<text class="periode-nom" x="${m}" y="${c + 4.8}">${txtSVG(nom)}</text>` : `<text class="periode-nom" transform="translate(${c + 4.8} ${m}) rotate(-90)">${txtSVG(nom)}</text>`;
  }
  for (let an = Math.ceil(min / pas) * pas; an <= max; an += pas) {
    const gros = pas >= 100 ? an % 500 === 0 : an % (pas === 5 ? 10 : 50) === 0, q = P(an), t = gros ? 9 : 5;
    grad += pay ? `M${q} ${c - e}v${-t}M${q} ${c + e}v${t}` : `M${c - e} ${q}h${-t}M${c + e} ${q}h${t}`;
    if (gros) noms += pay ? `<text class="an" x="${q}" y="${c + e + 23}">${an}</text>` : `<text class="an" x="${c + e + 13}" y="${f1(q + 5)}" text-anchor="start">${an}</text>`;
  }
  return `${s}${rect(F.a, F.b, 'cadre')}<path class="graduation" d="${grad}"/>${noms}</g>`;
}
/* Loupes des chapitres et fils des escales. */
function liensFrance(L, F) {
  const pay = F === FRISE.paysage, e = 13;
  return `<g class="fr-liens" aria-hidden="true">${L.filter(p => p.type !== 'message').map(p => {
    const M = FRANCE.mondes[p.id], c = F.axe, s = pay ? (p.haut ? -1 : 1) : (p.haut ? -1 : 1), bord = c + s * e;
    if (M) {
      const a = f1(surAxe(F, M.de)), b = f1(surAxe(F, M.a)), q = 40;
      const d = pay ? `M${a} ${bord}H${b}L${p.x + q} ${p.y}H${p.x - q}Z` : `M${bord} ${a}V${b}L${p.x} ${p.y - q}V${p.y + q}Z`;
      return `<path class="loupe" d="${d}" fill="${ENCRE_MONDE[p.id]}" stroke="${ENCRE_MONDE[p.id]}"/>`;
    }
    const q = f1(surAxe(F, anLieu(p.id))), fait = p.type === 'defi' ? progM(vue).relique : p.type === 'finale' ? S.finale.faite : progE(p.id).faite;
    const [x, y] = pay ? [q, bord] : [bord, q], [x2, y2] = pay ? [p.x, p.y - s * F.r] : [p.x - s * F.r, p.y];
    return `<path class="fil${fait ? ' fait' : ''}" d="M${x} ${y}L${f1(x2)} ${f1(y2)}"/><circle class="noeud" cx="${pay ? q : bord}" cy="${pay ? bord : q}" r="4.5"/>`;
  }).join('')}</g>`;
}
/* Petite carte de France : les escales à leur vraie place ; une flèche pour celles qui sont hors du cadre. */
const CONTOUR = 'M531 11L536 24L535 35L547 47L556 50L572 42L580 53L582 67L605 72L611 90L615 85L632 86L645 93L641 107L647 114L641 122L664 126L677 121L679 112L688 104L692 106L686 124L691 129L690 140L719 151L732 170L752 165L767 176L783 170L797 173L809 184L818 204L826 205L827 199L832 199L839 202L841 209L844 206L857 210L866 203L882 216L902 216L921 224L913 239L894 259L890 286L878 309L881 323L873 349L879 362L865 377L855 378L851 371L837 371L829 385L839 383L841 387L815 418L800 426L799 444L778 462L773 478L779 483L776 495L767 500L767 507L779 505L789 496L784 489L788 482L803 475L824 479L821 485L826 493L823 507L829 509L828 515L840 528L825 537L824 548L836 556L837 569L849 579L842 599L811 610L819 619L821 629L839 638L842 651L836 652L827 667L833 676L829 683L837 696L861 708L883 702L886 713L872 731L871 743L849 754L848 765L836 766L831 777L820 779L810 793L817 793L816 800L797 805L795 811L785 808L782 816L776 817L777 812L766 807L761 808L766 812L760 816L747 802L726 799L721 785L703 786L703 779L716 772L703 764L704 777L692 778L691 786L680 762L686 786L673 784L667 774L645 774L639 765L629 766L599 792L585 794L571 809L566 826L566 857L576 877L559 873L542 879L540 886L531 887L514 877L494 885L490 876L475 871L479 864L476 859L462 855L456 861L449 849L436 849L432 843L407 836L402 838L401 852L382 848L376 853L369 847L355 852L346 840L335 836L318 843L305 825L278 819L267 813L269 809L259 816L255 812L261 796L244 793L237 791L234 781L243 780L256 762L271 664L276 653L285 653L277 642L271 657L282 565L305 587L320 630L316 618L323 620L312 610L303 572L272 549L277 539L289 548L278 533L284 528L281 518L285 516L274 503L281 490L276 487L272 492L234 467L234 471L226 451L212 438L211 431L221 416L218 411L203 406L209 403L209 393L219 390L239 399L219 388L201 395L183 390L190 389L182 382L193 378L186 371L195 369L177 369L180 365L163 370L157 364L169 365L171 356L171 360L166 356L157 361L153 354L156 364L143 360L145 372L142 372L137 356L143 347L138 345L136 354L127 350L132 351L127 349L132 341L120 350L115 342L93 340L85 330L80 335L73 328L70 339L57 339L53 322L32 316L63 309L56 297L49 296L44 302L44 294L39 293L44 286L47 290L69 289L60 288L64 284L51 286L63 277L30 285L30 268L35 262L43 263L44 257L59 252L69 255L84 247L86 254L90 252L93 257L95 247L111 252L116 236L124 239L135 233L136 241L145 233L142 244L151 238L148 241L156 243L173 269L198 250L197 257L203 255L205 262L216 255L221 269L223 262L218 256L224 250L231 249L230 256L234 258L264 256L251 245L247 235L254 217L248 217L247 198L251 197L246 198L241 184L232 182L228 167L231 158L224 148L247 155L260 149L271 150L273 158L268 164L280 185L284 180L293 181L342 192L386 175L391 171L381 174L363 169L370 150L398 134L441 122L462 98L472 101L463 92L468 83L464 80L468 65L466 33L489 20ZM946 899L945 896L954 893L945 882L952 877L956 862L961 864L984 847L996 853L1000 820L1007 821L1006 856L1012 864L1014 905L1003 925L1000 958L995 959L1000 962L994 967L990 983L982 980L981 972L962 964L962 956L970 951L952 945L961 938L962 929L949 930L947 923L958 914L945 905Z';
const projeter = ([lon, lat]) => [(lon + 5.2) * 68.709, (51.2 - lat) * 100];
function petiteCarte(x, y, k) {
  const ids = vue === 'route' ? Object.keys(FRANCE.lieux) : [...monde(vue).etapes.map(e => e.id), 'defi:' + vue];
  const pts = ids.filter(id => FRANCE.lieux[id]).map(id => {
    const L = FRANCE.lieux[id], [u, v] = projeter(L.en), M = 40, hors = u < -M || u > 1010 + M || v < -M || v > 1000 + M;
    if (!hors) return `<circle data-pt="${id}" cx="${f1(u)}" cy="${f1(v)}" r="26"/>`;
    const a = Math.atan2(v - 480, u - 500), t = Math.min(540 / Math.abs(Math.cos(a) || 1e-6), 540 / Math.abs(Math.sin(a) || 1e-6));
    return `<path data-pt="${id}" class="fleche" transform="translate(${f1(500 + Math.cos(a) * t)} ${f1(480 + Math.sin(a) * t)}) rotate(${f1(a * 180 / Math.PI)})" d="M44 0L-26 -34L-10 0L-26 34Z"/>`;
  }).join('');
  return `<g class="fr-pays" transform="translate(${x} ${y}) scale(${k})" aria-hidden="true"><path class="contour" d="${CONTOUR}"/>${pts}</g>`;
}
function legendeRegimes(x, y) {
  return `<g class="fr-legende" aria-hidden="true">${[['roi', 'Rois'], ['republique', 'Républiques'], ['empire', 'Empires']].map(([r, t], i) => `<rect x="${x}" y="${y + i * 21 - 11}" width="18" height="12" rx="2" fill="${REGIMES[r][0]}"/><text x="${x + 25}" y="${y + i * 21}">${t}</text>`).join('')}</g>`;
}
const BALLON = `<g class="ballon"><path d="M-7 14L-4.500 24M7 14L4.500 24" stroke="#1D2F6F" stroke-width="1.2" fill="none"/><path d="M0 -30C14 -30 21 -20 20 -9C19 2 10 8 7.500 15H-7.500C-10 8 -19 2 -20 -9C-21 -20 -14 -30 0 -30Z" fill="#23479A"/><path d="M0 -30C6 -30 8.500 -20 8 -9C7.500 2 4 8 3 15H-3C-4 8 -7.500 2 -8 -9C-8.500 -20 -6 -30 0 -30Z" fill="#FFFDF4"/><path d="M0 -30C14 -30 21 -20 20 -9C19 2 10 8 7.500 15H-7.500C-10 8 -19 2 -20 -9C-21 -20 -14 -30 0 -30Z" fill="none" stroke="#1D2F6F" stroke-width="1.6"/><path d="M-20 -8Q-15 -3 -10 -7T0 -7T10 -7T20 -8" fill="none" stroke="#E2B13C" stroke-width="2.6"/><path d="M-6 24H6L5 32H-5Z" fill="#D8413A" stroke="#1D2F6F" stroke-width="1.3" stroke-linejoin="round"/></g>`;
const posBallon = (id, F, L) => { const p = L.find(q => q.id === id); if (!p) return F.depart.slice(); return F === FRISE.paysage ? [p.x - F.r * 1.12, p.y + (p.haut ? 12 : -18)] : [p.x + (p.haut ? -.95 : .95) * F.r, p.y - F.r * .72]; };
const poserBallon = (g, F, x, y, an, voyage) => {
  g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`); g.classList.toggle('voyage', !!voyage); $('.compteur text', g).textContent = String(Math.round(an));
  const q = f1(surAxe(F, an)), c = $('#carte .curseur'); if (c) c.setAttribute('transform', F === FRISE.paysage ? `translate(${q} ${F.axe})` : `translate(${F.axe} ${q}) rotate(90)`);
};
const messageLinaMoteur = messageLina;
messageLina = (p, D) => {
  if (!enFrance()) return messageLinaMoteur(p, D);
  const u = U(), s = situation(p.id.slice(7)), F = FRISE[nomDispo(D)], [t1, t2] = F.police, cote = D.w < D.h;
  const nom = cote ? `<g class="etiquette cote"><text class="nom" x="46" y="-2" font-size="${t1}">${txtSVG(u.message)}</text><text class="sous" x="46" y="${t2 + 3}" font-size="${t2}">${txtSVG(s.titre)}</text></g>` : `<g class="etiquette"><text class="nom" y="60" font-size="${t1 - 2}">${txtSVG(u.message)}</text><text class="sous" y="79" font-size="${t2}">${txtSVG(s.titre)}</text></g>`;
  return `<g ${attrsLieu(p, 'message st-moderne' + (raisonFaite(s.id) ? ' fait' : ''))}><circle class="zone" r="46"/><circle class="anneau" r="42"/>${posMed('phare', 36)}${raisonFaite(s.id) ? '<g class="ra-coche" transform="translate(25 -25)"><circle r="11"/><path d="M-5 .5L-1.400 4.200L5.200 -4"/></g>' : ''}${nom}</g>`;
};
const dessinerCarteMoteur = dessinerCarte;
dessinerCarte = () => {
  if (!enFrance()) { delete $('#carte').dataset.frise; return dessinerCarteMoteur(); }
  if (vue !== 'route' && !monde(vue)) vue = 'route';
  const nomD = quelleDispo(), D = { ...DISPOS[nomD] }, F = FRISE[nomD], L = lieuxVue(D), message = lieuMessage(D), svg = $('#carte'), pay = nomD === 'paysage';
  if (message && !pay) D.h = 950;
  svg.setAttribute('viewBox', `0 0 ${D.w} ${D.h}`);
  svg.setAttribute('aria-label', vue === 'route' ? 'Frise de la route du brevet' : `Frise : ${nomMonde(monde(vue))}`);
  const titre = pay ? `<g class="st-${vue === 'route' ? 'general' : styleVue(vue)}" transform="translate(500 32)" aria-hidden="true"><text class="titre-carte" font-size="30">${txtSVG(vue === 'route' ? U().titreCarte : nomMonde(monde(vue)))}</text><text class="sous-titre-carte" y="20" font-size="14">${txtSVG(vue === 'route' ? U().indice : `${monde(vue).titre}. ${U().indiceMonde}`)}</text></g>` : '';
  const carte = pay ? (vue === 'route' ? petiteCarte(38, 420, .165) : petiteCarte(8, 470, .125)) : petiteCarte(L[L.length - 1].haut ? 424 : 40, 18, .13);
  svg.innerHTML = axeFrance(F) + liensFrance(L, F) + '<g class="curseur" aria-hidden="true"><path d="M0 -15L7 -28H-7Z"/><path d="M0 -15V13" class="aiguille"/></g>' + carte + (pay && vue === 'route' ? legendeRegimes(222, 548) : '') + titre + L.map(p => lieuFrance(p, F)).join('') + (message ? messageLina(message, D) : '')
    + `<g id="navire" aria-hidden="true">${BALLON}<g class="compteur"><rect x="-31" y="-62" width="62" height="25" rx="4"/><text y="-43" font-size="19"></text></g></g>`;
  svg.dataset.dispo = nomD; svg.dataset.vue = vue; svg.dataset.frise = '1';
  const pos = positionCourante(), [bx, by] = posBallon(pos, F, L); poserBallon($('#navire'), F, bx, by, anLieu(pos));
  $$('.lieu', svg).forEach(g => {
    const id = g.dataset.id, ids = FRANCE.mondes[id] ? [...monde(id).etapes.map(e => e.id), 'defi:' + id] : [id];
    const montrer = si => ids.forEach(i => $(`[data-pt="${i}"]`, svg)?.classList.toggle('ici', si));
    g.addEventListener('click', e => { e.stopPropagation(); ouvrirFiche(id); });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrirFiche(id); } });
    for (const [t, si] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) g.addEventListener(t, () => montrer(si));
  });
  if (ficheId) $(`.lieu[data-id="${ficheId}"]`, svg)?.classList.add('choisi');
  ajusterEtiquettes();
  if (vue === 'route' && finaleOuverte() && !S.finale.annoncee && accueilFerme()) { S.finale.annoncee = true; sauver(); setTimeout(() => { toast(U().deverrou, 5200); Son.deverrou(); }, 600); }
};
/* Le voyage : le ballon s'élève, l'année défile, l'aiguille court sur l'axe. */
const voyagerMoteur = voyager;
voyager = (id, fin) => {
  if (!enFrance()) return voyagerMoteur(id, fin);
  const g = $('#navire'), nomD = quelleDispo(), F = FRISE[nomD], L = lieuxVue(DISPOS[nomD]), depart = positionCourante();
  if (!g || reduit() || !S.anime || depart === id) { fixerPosition(id); sauver(); return fin(); }
  const a = posBallon(depart, F, L), b = posBallon(id, F, L), y0 = anLieu(depart), y1 = anLieu(id), t0 = performance.now(), duree = 1150, vol = Math.min(70, 24 + Math.hypot(b[0] - a[0], b[1] - a[1]) * .12);
  const pas = t => {
    const x = Math.max(0, Math.min(1, (t - t0) / duree)), e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    poserBallon(g, F, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - vol * Math.sin(Math.PI * e), y0 + (y1 - y0) * e, true);
    if (x < 1) requestAnimationFrame(pas); else { fixerPosition(id); sauver(); setTimeout(fin, 220); }
  };
  requestAnimationFrame(pas);
};
