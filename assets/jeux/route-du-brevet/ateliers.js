/* ===================== La Route du Brevet · mode Raisonnement : dessins à manipuler =====================
   Un atelier par situation (même id que dans situations.js) :
     scene(r)                       illustration de l'énoncé ; elle suit ce que l'élève fait dans le dessin
     etat0(), html(a), fini(a)      le dessin de l'étape « Représenter » et son état a
     dessin(z, a)                   retrace le dessin dans la zone z, sans refaire les boutons (curseur en cours de glissement)
     faire(acte, d, a)              un bouton [data-at] a été touché
     si0(), siHtml(s), siDessin(z, s), siFaire(acte, d, s), siFini(s)   même chose pour la variation « Et si… ? »
   Rien n'est tiré au hasard ici, sauf les lancers de dés de la variation. */

/* ---------- Le décor commun : la fenêtre du phare et son rebord ---------- */
const CIEL_F = [[30, 40], [62, 22], [96, 58], [262, 30], [300, 62], [228, 18], [318, 24], [44, 84], [282, 96]];
const VOILIER = '<path d="M-17 4H17L11 13H-12Z" fill="#A8321D"/><path d="M0 4V-24" stroke="#2B1D12" stroke-width="2"/><path d="M2 -22C11 -14 12 -6 13 0H2ZM-2 -17C-9 -11 -10 -5 -11 0H-2Z" fill="#F3EAD0"/>';
/* Ciel, mer et côte s'arrêtent sous le cadre : au bord même du dessin, l'arrondi des pixels les ferait dépasser d'un filet clair. */
function fenetre(titre, corps, { jour = false, loin = '', mer = true } = {}) {
  const ciel = jour
    ? '<rect x="2" y="2" width="336" height="208" fill="#A9CBE0"/><circle cx="284" cy="46" r="17" fill="#FFE9A8"/><path d="M40 62q10 -12 22 -4q14 -10 24 4zM196 34q8 -9 17 -3q11 -8 19 3z" fill="#F4F8FA"/>'
    : `<rect x="2" y="2" width="336" height="208" fill="#1B2C55"/>${CIEL_F.map(e => `<circle cx="${e[0]}" cy="${e[1]}" r="1.4" fill="#F3EAD0"/>`).join('')}<path d="M286 44a17 17 0 1 0 14 25a14 14 0 0 1-14-25z" fill="#F3EAD0"/>`;
  return `<svg viewBox="0 0 340 236" role="img" aria-label="${echap(titre)}">${ciel}${loin}
    ${mer ? `<path d="M2 153Q170 145 338 153V210H2Z" fill="${jour ? '#2F6A92' : '#122042'}"/><path d="M20 172q8-5 16 0t16 0M250 186q8-5 16 0t16 0M66 192q8-5 16 0t16 0" fill="none" stroke="${jour ? '#8FC0DC' : '#5E79B0'}" stroke-width="1.5"/>` : ''}
    ${corps}<path d="M3 0V206M337 0V206M0 3H340" stroke="#6B4A2C" stroke-width="7"/></svg>`;
}
const REBORD = '<path d="M0 206h340v30H0z" fill="#6B4A2C"/><path d="M0 206h340" stroke="#2B1D12" stroke-width="3"/>';
const bateauLoin = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${VOILIER}</g>`;
/* Lina, en ciré jaune. */
const LINA = '<svg viewBox="0 0 48 48" class="lina" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#2E4F8F"/><path d="M7.5 40C8 22 11 7 24 7s16 15 16.5 33A23 23 0 0 1 7.5 40Z" fill="#E9B83A"/><path d="M13.5 25C13.5 15.5 17.5 12 24 12s10.5 3.5 10.5 13S30 37 24 37 13.5 33 13.5 25Z" fill="#F2CBA6"/><path d="M13.5 26C13 15.5 17.5 12 24 12s11 3.5 10.5 14C32.5 23 31 20.5 30.3 17.5 27 20.5 19.5 21.5 16 21 15 22.5 14.2 24 13.5 26Z" fill="#5A3418"/><circle cx="19.8" cy="27" r="1.5" fill="#2B1D12"/><circle cx="28.2" cy="27" r="1.5" fill="#2B1D12"/><path d="M20.5 31.5q3.5 3 7 0" fill="none" stroke="#A8321D" stroke-width="1.7" stroke-linecap="round"/></svg>';

/* ---------- Petites pièces communes ---------- */
const consigneAt = t => `<p class="ra-consigne" id="at-consigne">${ftx(t)}</p>`;
const retourAt = (t, ton = 0) => (t ? retourR(t, ton) : '');
/* Un réglage : « − valeur + ». i : rang dans la liste, liste de libellés ; k : nom du réglage. */
function reglageAt(k, titre, valeur, i, n) {
  return `<div class="ra-reglage"><span class="ra-reg-nom" id="rg-${k}">${ftx(titre)}</span><span class="ra-reg-bout"><button class="btn" id="rg-${k}-m" data-si="${k}" data-v="-1" aria-label="Moins : ${echap(brut(titre))}"${i <= 0 ? ' disabled' : ''}>−</button><output class="ra-reg-val" aria-labelledby="rg-${k}">${ftx(valeur)}</output><button class="btn" id="rg-${k}-p" data-si="${k}" data-v="1" aria-label="Plus : ${echap(brut(titre))}"${i >= n - 1 ? ' disabled' : ''}>+</button></span></div>`;
}
const pousser = (s, k, d, n) => { s[k] = Math.min(n - 1, Math.max(0, s[k] + d)); };
/* Un dessin est tracé à la largeur réelle de sa zone : les textes gardent la même taille partout. */
const largeurAt = (svg, max) => Math.min(max, Math.max(230, svg.parentElement.clientWidth || max));
const T_AT = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a || 'middle'}" class="${o.c || ''}">${t}</text>`;

const ATELIERS = {
  /* ================================================================================== NOMBRES */
  milliard: (() => {
    const UNITES = ['secondes', 'minutes', 'heures', 'jours', 'années'], PAR = [60, 60, 24, 365], CHOIX = [12, 24, 30, 60, 100, 365];
    const AUTRE = [
      ['Combien de secondes y a-t-il dans une minute ?', { 100: "Une minute compte 60 secondes, et non 100 : les durées ne se comptent pas comme l'argent." }],
      ['Combien de minutes y a-t-il dans une heure ?', { 100: "Une heure compte 60 minutes, et non 100." }],
      ['Combien d’heures y a-t-il dans un jour entier, nuit comprise ?', { 12: 'Douze heures, c’est un tour de cadran : la moitié d’un jour.' }],
      ['Combien de jours y a-t-il dans une année ?', { 30: 'Trente jours, c’est un mois environ.', 12: 'Douze, c’est le nombre de mois. On passe ici des jours aux années.' }]
    ];
    const RYTHMES = [1, 2, 3, 4, 5, 6], VEILLES = [8, 12, 16, 24], VIE = 90;
    const annees = s => 1e9 / 31536000 * RYTHMES[s.r] * 24 / VEILLES[s.h];
    return {
      scene(r) {
        const v = !r || r.e === 0 ? 1 : !r.at.place ? 7 : r.at.k < 4 ? 1e6 : 1e9, c = String(v).padStart(10, '0');
        const roues = [...c].map((x, i) => `<rect x="${57 + i * 22 + Math.floor((i + 2) / 3) * 4}" y="136" width="20" height="34" rx="2" fill="${i < 10 - String(v).length ? '#D9C084' : '#F7EEDB'}" stroke="#2B1D12" stroke-width="1.5"/><text x="${67 + i * 22 + Math.floor((i + 2) / 3) * 4}" y="160" text-anchor="middle" font-size="21" font-weight="700" fill="#2B1D12" ${i < 10 - String(v).length ? 'opacity=".35"' : ''}>${x}</text>`).join('');
        return fenetre('Sur le rebord de la fenêtre du phare, la nuit, un compteur mécanique à dix chiffres.', `${REBORD}<path d="M42 206V128q0 -8 8 -8H302q8 0 8 8V206Z" fill="#8A5A30" stroke="#2B1D12" stroke-width="2"/><path d="M50 128H302V178H50Z" fill="#5A3A1E"/>${roues}<circle cx="176" cy="192" r="4" fill="#D9AE4E"/><path d="M310 150h12v-18" fill="none" stroke="#2B1D12" stroke-width="4" stroke-linecap="round"/><circle cx="322" cy="129" r="6" fill="#A8321D" stroke="#2B1D12" stroke-width="1.5"/>`, { loin: '' });
      },
      etat0: () => ({ v: 500, place: false, k: 0, msg: '' }),
      fini: a => a.place && a.k >= PAR.length,
      html(a) {
        const j = a.k;
        let h = `<div class="ra-bloc">${consigneAt(a.place ? 'Voici la vraie place d’un million.' : 'Cette droite va de 0 à un milliard. Place le repère là où se trouve un million.')}
          <svg id="at-dessin" class="ra-dessin ra-droite" role="img" aria-label="${a.place ? 'Droite de 0 à un milliard : un million est presque collé à zéro.' : 'Droite graduée de 0 à un milliard.'}"></svg>
          ${a.place ? '' : `<input type="range" class="ra-curseur" id="at-c" min="0" max="1000" step="1" value="${a.v}" aria-label="Place d’un million sur la droite" aria-valuetext="${Math.round(a.v / 10)} % de la droite">
          <div class="ra-rang"><button class="btn primaire" id="at-ok" data-at="placer">Un million est ici</button></div>`}
          ${a.place ? retourAt(`${a.v <= 20 ? 'Bien vu : tu l’avais placé presque au bon endroit.' : `Tu l'avais placé vers ${milliersTxt(a.v)} millions.`} Un million est presque collé à zéro : il faut mille fois cette distance pour atteindre un milliard. Dans une étude états-unienne de 2013, sur une droite semblable, presque un adulte sur deux plaçait un million vers le milieu.`, a.v <= 20 ? 1 : 2) : ''}</div>`;
        if (a.place) h += `<div class="ra-bloc">${consigneAt(j < 4 ? `Passe maintenant des secondes aux années. Par combien faut-il diviser pour passer des ${UNITES[j]} aux ${UNITES[j + 1]} ?` : 'La chaîne est complète.')}
          <ol class="ra-chaine">${UNITES.map((u, i) => `<li class="${i <= j ? 'su' : ''}">${i ? `<span class="ra-fleche${i - 1 === j ? ' ici' : ''}">÷ ${i - 1 < j ? PAR[i - 1] : '?'}</span>` : ''}<span class="ra-unite">${u}</span></li>`).join('')}</ol>
          ${j < 4 ? `<div class="ra-rang">${CHOIX.map(c => `<button class="btn" id="at-d-${c}" data-at="par" data-v="${c}">${c}</button>`).join('')}</div>` : ''}${retourAt(a.msg)}</div>`;
        return h;
      },
      dessin(z, a) {
        const s = $('#at-dessin', z), W = largeurAt(s, 720), g = 12, X = v => g + v / 1000 * (W - 2 * g), H = 92;
        let t = `<path class="ra-axe" d="M${g} 46H${W - g}"/>`;
        for (let i = 0; i <= 10; i++) t += `<path class="ra-axe" d="M${f1(X(i * 100))} ${i % 10 ? 40 : 34}V${i % 10 ? 52 : 58}"/>`;
        t += T_AT(g, 78, '0', { a: 'start' }) + T_AT(W - g, 78, '1 milliard', { a: 'end' });
        if (a.place) t += `${a.v > 20 ? `<circle class="ra-pt-vide" cx="${f1(X(a.v))}" cy="46" r="7"/>${T_AT(Math.min(W - 60, Math.max(120, X(a.v))), 24, 'ton repère')}` : ''}<path class="ra-mobile-t" d="M${f1(X(1))} 20V58"/>${T_AT(X(1) + 6, 20, '1 million', { a: 'start', c: 'fort' })}`;
        else t += `<path class="ra-mobile-t" d="M${f1(X(a.v))} 26V60"/><circle class="ra-mobile" cx="${f1(X(a.v))}" cy="24" r="7"/>`;
        poserDessin(s, W, H, t);
        const c = $('#at-c', z); if (c) { c.oninput = () => { a.v = +c.value; c.setAttribute('aria-valuetext', `${Math.round(a.v / 10)} % de la droite`); this.dessin(z, a); garderR(); }; }
      },
      faire(acte, d, a) {
        if (acte === 'placer') a.place = true;
        else if (acte === 'par') { const v = +d.v; if (v === PAR[a.k]) { a.k++; a.msg = ''; } else a.msg = AUTRE[a.k][1][v] || AUTRE[a.k][0]; }
      },
      si0: () => ({ r: 0, h: 3, vu: false }),
      siHtml(s) {
        const n = annees(s), vies = n / VIE;
        return `<div class="ra-reglages">${reglageAt('r', 'Secondes pour dire un nombre', `${RYTHMES[s.r]} s`, s.r, RYTHMES.length)}${reglageAt('h', 'Heures de comptage par jour', `${VEILLES[s.h]} h`, s.h, VEILLES.length)}</div>
          <p class="ra-gros" id="si-res" aria-live="polite">${ftx(`${Math.round(n)} ans`)}</p>
          <div class="ra-vies" role="img" aria-label="${virgule(vies)} vies de ${VIE} ans">${Array.from({ length: Math.max(1, Math.ceil(vies - .001)) }, (_, i) => `<span><i style="width:${Math.round(Math.min(1, vies - i) * 100)}%"></i></span>`).join('')}</div><p class="ra-note">${ftx(`Une barre pleine : une vie de ${VIE} ans.`)}</p>`;
      },
      siFaire(acte, d, s) { pousser(s, acte, +d.v, acte === 'r' ? RYTHMES.length : VEILLES.length); s.vu = s.vu || (s.r > 0 && s.h < 3); },
      siFini: s => s.vu, annees
    };
  })(),

  /* ========================================================================== CALCUL LITTÉRAL */
  euler: (() => {
    const N = 45, CIBLE = 40;
    return {
      scene(r) {
        const n = !r ? 4 : r.fait ? CIBLE : r.e !== 1 ? 4 : r.at.n, v = euler(n), d = petitDiviseur(v), prem = d === v;
        return fenetre('Sur le rebord de la fenêtre du phare, un vieux carnet ouvert sur la formule n² + n + 41.', `${REBORD}<path d="M58 108Q114 92 170 108Q226 92 282 108V212Q226 196 170 212Q114 196 58 212Z" fill="#8A5A30" stroke="#2B1D12" stroke-width="2"/><path d="M64 102Q117 88 170 104V206Q117 190 64 204Z" fill="#F3EAD0" stroke="#2B1D12" stroke-width="1.5"/><path d="M276 102Q223 88 170 104V206Q223 190 276 204Z" fill="#F7F0DC" stroke="#2B1D12" stroke-width="1.5"/>
          <g fill="#2B1D12" text-anchor="middle"><text x="117" y="132" font-size="19" font-weight="700">n² + n + 41</text><text x="117" y="168" font-size="20">n = ${n}</text><text x="222" y="142" font-size="${v > 999 ? 25 : 30}" font-weight="700">${milliersTxt(v)}</text></g>
          <text x="222" y="172" font-size="16" font-weight="700" text-anchor="middle" fill="${prem ? '#2F6F5E' : '#A8321D'}">${prem ? 'premier' : `${d} × ${v / d}`}</text>`, { loin: bateauLoin(300, 146, .55) });
      },
      etat0: () => ({ n: 4, ok: false, msg: '' }),
      fini: a => a.ok,
      html(a) {
        return `<div class="ra-bloc">${consigneAt(a.ok ? L`La bande de 41 carreaux forme une rangée de plus, exactement.` : L`Ce dessin compte $n^2 + n + 41$ carreaux. Change $n$ : pour quel nombre la bande de 41 carreaux forme-t-elle exactement une rangée de plus ?`)}
          ${a.ok ? '' : `<div class="ra-pas"><button class="btn" id="at-m" data-at="pas" data-v="-1" aria-label="Diminuer n">−</button><input type="range" class="ra-curseur" id="at-c" min="1" max="${N}" step="1" value="${a.n}" aria-label="Valeur de n"><button class="btn" id="at-p" data-at="pas" data-v="1" aria-label="Augmenter n">+</button></div>`}
          <p class="ra-lu" id="at-lu"></p>
          ${a.ok ? '' : `<div class="ra-rang"><button class="btn primaire" id="at-ok" data-at="valider">Elle complète le rectangle</button></div>`}${retourAt(a.msg)}
          <p class="ra-legende"><span><i class="c1"></i>${ftx(L`le carré : $n^2$`)}</span><span><i class="c2"></i>${ftx(L`la colonne : $n$`)}</span><span><i class="c3"></i>${ftx(L`la bande : $41$`)}</span></p>
          <svg id="at-dessin" class="ra-dessin" role="img"></svg></div>`;
      },
      dessin(z, a) {
        const s = $('#at-dessin', z), W = largeurAt(s, 470), c = Math.min(9, (W - 4) / (N + 1.5)), n = a.n, H = Math.round((n + 1) * c + 6), y0 = H - 3, x0 = 2;
        const R = (x, y, l, h, cl) => `<rect class="${cl}" x="${f1(x0 + x * c)}" y="${f1(y0 - (y + h) * c)}" width="${f1(l * c)}" height="${f1(h * c)}"/>`;
        let q = '';
        for (let i = 0; i <= n + 1; i++) q += `M${f1(x0 + i * c)} ${f1(y0)}V${f1(y0 - n * c)}`;
        for (let i = 0; i <= n; i++) q += `M${f1(x0)} ${f1(y0 - i * c)}H${f1(x0 + (n + 1) * c)}`;
        for (let i = 0; i <= 41; i++) q += `M${f1(x0 + i * c)} ${f1(y0 - n * c)}V${f1(y0 - (n + 1) * c)}`;
        q += `M${f1(x0)} ${f1(y0 - (n + 1) * c)}H${f1(x0 + 41 * c)}`;
        poserDessin(s, W, H, `${R(0, 0, n, n, 'ra-c1')}${R(n, 0, 1, n, 'ra-c2')}${R(0, n, 41, 1, 'ra-c3')}<path class="ra-quad" d="${q}"/>${a.ok ? `<rect class="ra-cadre" x="${x0}" y="${f1(y0 - 41 * c)}" width="${f1(41 * c)}" height="${f1(41 * c)}"/>` : ''}`);
        s.setAttribute('aria-label', `${n} rangées de ${n + 1} carreaux, et une bande de 41 carreaux posée au-dessus.`);
        $('#at-lu', z).innerHTML = ftx(L`$n = ${n}$ : ${n} rangée${pl(n)} de ${n + 1} carreaux, plus la bande de 41.`);
        const k = $('#at-c', z); if (k) { k.oninput = () => { a.n = +k.value; if (a.msg) { a.msg = ''; $('.ra-retour', z)?.remove(); } this.dessin(z, a); sceneR(); garderR(); }; }
      },
      faire(acte, d, a) {
        if (acte === 'pas') { a.n = Math.min(N, Math.max(1, a.n + +d.v)); a.msg = ''; return; }
        if (a.n === CIBLE) { a.ok = true; a.msg = ''; return; }
        a.msg = a.n < CIBLE ? `Pas encore : une rangée compte ${a.n + 1} carreaux, et la bande en a 41. Elle dépasse.` : `Trop loin : une rangée compte ${a.n + 1} carreaux, et la bande n'en a que 41. Elle est trop courte.`;
      },
      si0: () => ({ c: 10, vus: [] }),
      siHtml(s) {
        const c = s.c, l = Array.from({ length: c }, (_, n) => { const v = euler(n, c), d = petitDiviseur(v); return { n, v, d, ok: d === v }; }), rate = l.find(x => !x.ok), tient = rate.n === c - 1;
        return `<div class="ra-reglages">${reglageAt('c', L`La formule devient $n^2 + n + c$, avec $c =$`, String(c), c - 2, 59)}</div>
          <div class="ra-cases" role="img" aria-label="Résultats pour n de 0 à ${c - 1} : ${l.filter(x => x.ok).length} nombres premiers sur ${c}.">${l.map(x => `<span class="${x.ok ? 'oui' : 'non'}">${x.n}</span>`).join('')}</div>
          <p class="ra-legende"><span><i class="oui"></i>résultat premier</span><span><i class="non"></i>résultat non premier</span></p>
          <p class="ra-lu" id="si-res" aria-live="polite">${ftx(tient ? L`Avec $c = ${c}$, la formule tient jusqu'au bout : seule la dernière case échoue, $${rate.v} = ${rate.d} \times ${rate.v / rate.d}$.` : L`Premier échec pour $n = ${rate.n}$ : $${milliers(rate.v)} = ${rate.d} \times ${milliers(rate.v / rate.d)}$.`)}</p>
          <p class="ra-note">${ftx(s.vus.length ? `Trouvés : ${s.vus.join(', ')}.` : 'Trouvés : aucun pour l’instant.')}</p>`;
      },
      siFaire(acte, d, s) {
        s.c = Math.min(60, Math.max(2, s.c + +d.v));
        let k = 0; while (petitDiviseur(euler(k, s.c)) === euler(k, s.c)) k++;
        if (k === s.c - 1 && !s.vus.includes(s.c)) s.vus = [...s.vus, s.c].sort((a, b) => a - b);
      },
      siFini: s => s.vus.length >= 3
    };
  })(),

  /* =============================================================== PROPORTIONNALITÉ, FONCTIONS */
  bougie: (() => {
    const G = { xmax: 10, ymax: 27, pasx: 1, pasy: 3, x: 'Temps écoulé depuis 19 h (en h)', y: 'Hauteur (en cm)', fin: [8, 0] };
    const PTS = [
      { v: [0, 24], c: 'Place le point qui correspond à 19 h.',
        non: x => (x !== 0 ? "L'axe horizontal compte les heures écoulées depuis 19 h. À 19 h, combien d'heures se sont écoulées ?" : "La bougie est neuve à cet instant. Relis sa hauteur dans l'énoncé.") },
      { v: [2, 18], c: 'Place le point qui correspond à 21 h.',
        non: (x, y) => (x !== 2 ? "De 19 h à 21 h, combien d'heures se sont écoulées ?" : y === 6 ? "6 cm, c'est la longueur qui a brûlé. Le graphique montre la hauteur qui reste." : 'Relis la hauteur mesurée à 21 h.') },
      { v: [4, 12], c: "La gardienne n'a rien mesuré à 23 h. Place le point que tu prévois, si la vitesse ne change pas.",
        non: (x, y) => (x !== 4 ? "De 19 h à 23 h, combien d'heures se sont écoulées ?" : y === 9 ? 'Tu as pris la moitié de 18. Mais la bougie ne perd pas la moitié de sa hauteur : elle perd la même longueur toutes les deux heures.' : 'Quelle longueur a brûlé de 19 h à 21 h ? À vitesse constante, il en brûle autant de 21 h à 23 h.') }
    ];
    /* Variation : hauteur (cm), heure d'allumage, vitesse (cm par heure). */
    const HAUT = Array.from({ length: 19 }, (_, i) => 18 + i), DEBUT = [17, 18, 19, 20, 21, 22, 23], VIT = [4, 3.5, 3, 2.5, 2, 1.5], BASE = { h: 6, d: 2, v: 2 }, BATEAU = 28;
    const fin = s => DEBUT[s.d] + HAUT[s.h] / VIT[s.v];
    const heure = x => { const m = Math.round((x % 24) * 60), h = Math.floor(m / 60) % 24, r = m % 60; return h === 0 && !r ? 'minuit' : `${h} h${r ? ` ${String(r).padStart(2, '0')}` : ''}`; };
    const chandelle = cm => {
      const base = 206, u = 6, y = base - cm * u;
      return fenetre("Une bougie allumée derrière la fenêtre du phare, la nuit, à côté d'une règle graduée.", `<defs><radialGradient id="ra-lueur"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>
        ${cm > 0 ? `<circle cx="150" cy="${y - 14}" r="88" fill="url(#ra-lueur)"/>` : ''}${REBORD}
        <path d="M120 206h60l-8 11h-44z" fill="#B8892B" stroke="#2B1D12" stroke-width="2"/>
        ${cm > 0 ? `<rect x="136" y="${y}" width="28" height="${cm * u}" fill="#F7EEDB" stroke="#2B1D12" stroke-width="2"/><path d="M150 ${y}v-7" stroke="#2B1D12" stroke-width="2.5"/><path class="ra-flamme" d="M150 ${y - 32}q11 15 7 23q-7 7-14 0q-4-8 7-23z" fill="#FFC24B" stroke="#A8321D" stroke-width="1.5"/>` : ''}
        <rect x="196" y="${base - 27 * u}" width="24" height="${27 * u}" fill="#D9C084" stroke="#2B1D12" stroke-width="1.5"/>${Array.from({ length: 28 }, (_, i) => `<path d="M196 ${base - i * u}h${i % 6 ? 6 : 11}" stroke="#2B1D12"/>`).join('')}${[6, 12, 18, 24].map(i => `<text x="223" y="${base - i * u + 4}" font-size="13" fill="#F3EAD0">${i}</text>`).join('')}<text x="223" y="${base - 3}" font-size="13" fill="#F3EAD0">0 cm</text>`, { loin: '', mer: true }).replace('</svg>', `${bateauLoin(284, 146, .8)}</svg>`);
    };
    return {
      scene: r => chandelle(!r || r.e === 0 ? 24 : r.e === 1 && r.at.pts < 3 ? r.at.y : 18),
      etat0: () => ({ pts: 0, x: 5, y: 15, msg: '' }),
      fini: a => a.pts > 3,
      html(a) {
        const P = PTS[a.pts];
        return `<div class="ra-bloc">${consigneAt(P ? P.c : a.pts === 3 ? 'Tes trois points sont alignés. Prolonge la droite pour voir la suite.' : 'La droite est prolongée : elle montre la suite, si la vitesse ne change pas.')}${P ? `<p class="ra-note">${ftx('Touche le graphique pour déplacer le point, ou utilise les flèches du clavier.')}</p>` : ''}
          <svg id="at-dessin" class="ra-dessin ra-graphe${P ? '' : ' fige'}" ${P ? 'tabindex="0" role="application"' : 'role="img"'} aria-label="${P ? 'Graphique. Déplace le point avec les flèches du clavier, puis valide avec Entrée.' : `Droite passant par (0 ; 24), (2 ; 18) et (4 ; 12)${a.pts > 3 ? ', prolongée jusqu’à (8 ; 0).' : '.'}`}"></svg>
          <div class="ra-rang">${P ? '<button class="btn primaire" id="at-ok" data-at="point">Valider ce point</button><span class="ra-lu" id="at-lu"></span>' : a.pts === 3 ? '<button class="btn primaire" id="at-ok" data-at="regle">Prolonger à la règle</button>' : ''}</div>
          ${retourAt(a.msg)}</div>`;
      },
      dessin(z, a) {
        const s = $('#at-dessin', z), W = largeurAt(s, 720), H = Math.round(Math.min(430, Math.max(330, W * .66))), g = 44, d = 16, h = 34, b = 48;
        const X = x => g + x * (W - g - d) / G.xmax, Y = y => H - b - y * (H - h - b) / G.ymax;
        let t = '';
        for (let x = 0; x <= G.xmax; x += G.pasx) t += `<path class="ra-g" d="M${f1(X(x))} ${h}V${H - b}"/>${T_AT(X(x), H - b + 19, x)}`;
        for (let y = 0; y <= G.ymax; y += G.pasy) t += `<path class="ra-g" d="M${g} ${f1(Y(y))}H${W - d}"/>${T_AT(g - 9, Y(y) + 5, y, { a: 'end' })}`;
        t += `<path class="ra-axe" d="M${g} ${h - 8}V${H - b}H${W - d + 6}"/>${T_AT(10, 18, G.y, { a: 'start' })}${T_AT(W - d, H - 8, G.x, { a: 'end' })}`;
        const pts = PTS.slice(0, a.pts).map(p => p.v);
        if (a.pts > 2) {
          t += `<path class="ra-trace" d="M${f1(X(0))} ${f1(Y(24))}L${f1(X(4))} ${f1(Y(12))}"/>`;
          if (a.pts > 3) t += `<path class="ra-trace pointille" d="M${f1(X(4))} ${f1(Y(12))}L${f1(X(8))} ${f1(Y(0))}"/><circle class="ra-but" cx="${f1(X(8))}" cy="${f1(Y(0))}" r="7"/>`;
        }
        t += pts.map(p => `<circle class="ra-pt" cx="${f1(X(p[0]))}" cy="${f1(Y(p[1]))}" r="6"/>`).join('');
        if (a.pts < 3) t += `<path class="ra-rappel" d="M${f1(X(a.x))} ${H - b}V${f1(Y(a.y))}H${g}"/><circle class="ra-mobile" cx="${f1(X(a.x))}" cy="${f1(Y(a.y))}" r="9"/>`;
        poserDessin(s, W, H, t);
        const lu = $('#at-lu', z); if (lu) lu.innerHTML = ftx(`${a.x} h écoulée${pl(a.x)}, ${a.y} cm`);
        if (a.pts > 2) { s.onclick = s.onkeydown = null; return; }
        const borne = (v, m, p) => Math.min(m, Math.max(0, Math.round(v / p) * p));
        const bouger = (x, y, dit) => { a.x = borne(x, G.xmax, G.pasx); a.y = borne(y, G.ymax, G.pasy); this.dessin(z, a); sceneR(); garderR(); if (dit) annoncer($('#at-lu', z).textContent); };
        s.onclick = e => { const r = s.getBoundingClientRect(), k = W / r.width; bouger(((e.clientX - r.left) * k - g) / (W - g - d) * G.xmax, (H - b - (e.clientY - r.top) * k) / (H - h - b) * G.ymax); };
        s.onkeydown = e => {
          const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
          if (k) { e.preventDefault(); bouger(a.x + k[0] * G.pasx, a.y + k[1] * G.pasy, true); } else if (e.key === 'Enter') { e.preventDefault(); $('#at-ok', z).click(); }
        };
      },
      faire(acte, d, a) {
        if (acte === 'regle') { a.pts = 4; return; }
        const P = PTS[a.pts];
        if (a.x === P.v[0] && a.y === P.v[1]) { a.pts++; a.msg = ''; } else a.msg = P.non(a.x, a.y);
      },
      si0: () => ({ ...BASE, vus: [] }),
      siHtml(s) {
        const e = fin(s), t0 = 17, t1 = 33, pc = x => f1(Math.min(100, Math.max(0, (x - t0) / (t1 - t0) * 100))), change = ['h', 'd', 'v'].filter(k => s[k] !== BASE[k]), tient = e >= BATEAU - 1e-9;
        const DIT = { h: 'une bougie plus haute', d: "l'allumer plus tard", v: 'une bougie qui brûle moins vite' };
        return `<div class="ra-reglages">${reglageAt('h', 'Hauteur de la bougie', `${HAUT[s.h]} cm`, s.h, HAUT.length)}${reglageAt('d', "Heure d'allumage", `${DEBUT[s.d]} h`, s.d, DEBUT.length)}${reglageAt('v', 'Vitesse de combustion', `${virgule(VIT[s.v])} cm par heure`, s.v, VIT.length)}</div>
          <div class="ra-frise" role="img" aria-label="La bougie éclaire de ${DEBUT[s.d]} h à ${heure(e)}. Le bateau passe à 4 h."><span class="ra-feu${tient ? ' oui' : ''}" style="left:${pc(DEBUT[s.d])}%;right:${f1(100 - pc(e))}%"></span><span class="ra-bat" style="left:${pc(BATEAU)}%"></span></div>
          <div class="ra-heures" aria-hidden="true">${[18, 21, 24, 27, 30].map(h => `<span style="left:${pc(h)}%">${heure(h)}</span>`).join('')}</div>
          <p class="ra-legende"><span><i class="feu"></i>la bougie éclaire</span><span><i class="bat"></i>${ftx('le bateau passe, à 4 h')}</span></p>
          <p class="ra-lu" id="si-res" aria-live="polite">${ftx(`Elle s'éteint à ${heure(e)}${e >= t1 ? ', ou plus tard' : ''}. ${tient ? change.length > 1 ? 'Le bateau la verra, mais tu as changé plusieurs choses à la fois : laquelle a suffi ?' : 'Le bateau la verra.' : 'Le bateau ne la verra pas.'}`)}</p>
          <p class="ra-note">${ftx(s.vus.length ? `Façons trouvées : ${s.vus.map(k => DIT[k]).join(' ; ')}.` : 'Façons trouvées : aucune pour l’instant.')}</p>`;
      },
      siFaire(acte, d, s) {
        if (acte === 'v') pousser(s, 'v', -d.v, VIT.length); else pousser(s, acte, +d.v, acte === 'h' ? HAUT.length : DEBUT.length);
        const change = ['h', 'd', 'v'].filter(k => s[k] !== BASE[k]);
        if (fin(s) >= BATEAU - 1e-9 && change.length === 1 && !s.vus.includes(change[0])) s.vus.push(change[0]);
      },
      siFini: s => s.vus.length >= 2, fin, HAUT, DEBUT, VIT, BASE
    };
  })(),

  /* =================================================================================== HASARD */
  leibniz: (() => {
    const POINTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    const de = (x, y, c, v, cl, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect class="${cl}" x="${-c / 2}" y="${-c / 2}" width="${c}" height="${c}" rx="${f1(c * .18)}"/>${POINTS[v].map(p => `<circle cx="${f1(p[0] * c * .26)}" cy="${f1(p[1] * c * .26)}" r="${f1(c * .095)}" fill="#fff"/>`).join('')}</g>`;
    const mini = (v, cl) => `<svg viewBox="-13 -13 26 26" class="ra-de" aria-hidden="true">${de(0, 0, 24, v, cl)}</svg>`;
    const SOMMES = [11, 12], ISSUES = s => [1, 2, 3, 4, 5, 6].flatMap(r => [1, 2, 3, 4, 5, 6].map(b => [r, b])).filter(([r, b]) => r + b === s).map(x => x.join(''));
    return {
      scene(r) {
        const [a, b] = !r || !r.at.der ? [5, 6] : [...r.at.der].map(Number);
        return fenetre('Sur le rebord de la fenêtre du phare, une lettre ancienne, une plume, un dé rouge et un dé bleu.', `${REBORD}<path d="M38 210L70 118H196L176 210Z" fill="#F3EAD0" stroke="#2B1D12" stroke-width="1.5"/><g stroke="#5A4430" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M82 134q6 -5 12 0t12 0t12 0M78 147q6 -5 12 0t12 0t12 0t12 0t12 0M74 160q6 -5 12 0t12 0t12 0t12 0M70 173q6 -5 12 0t12 0t12 0t12 0t12 0"/></g><text x="112" y="197" font-size="14" font-style="italic" fill="#2B1D12" text-anchor="middle">Leibniz, 1714</text><path d="M176 196L214 92Q226 96 218 112L182 192Z" fill="#F7F0DC" stroke="#2B1D12" stroke-width="1.5"/><path d="M174 200L212 100" stroke="#2B1D12" stroke-width="1.5"/>${de(240, 183, 42, a, 'ra-d1', -8)}${de(294, 185, 42, b, 'ra-d2', 9)}`);
      },
      etat0: () => ({ k: 0, sel: [], su: [], der: '', msg: '' }),
      fini: a => a.k > 1,
      html(a) {
        const fini = a.k > 1, tete = (v, cl) => `<span class="ra-tete">${mini(v, cl)}<span class="sr">${cl === 'ra-d1' ? 'Rouge' : 'Bleu'} ${v}</span></span>`;
        const cases = [1, 2, 3, 4, 5, 6].map(r => `<div role="row">${`<span role="rowheader">${tete(r, 'ra-d1')}</span>`}${[1, 2, 3, 4, 5, 6].map(b => {
          const id = `${r}${b}`, choisi = a.sel.includes(id), vu = fini || a.su.includes(id), garde = a.su.includes(id);
          return `<span role="gridcell"><button class="ra-case${choisi ? ' choisie' : ''}${garde ? ' sue' : ''}" id="at-${id}" data-at="case" data-v="${id}" aria-pressed="${choisi || garde}" aria-label="Rouge ${r}, bleu ${b}${choisi || vu ? `, somme ${r + b}` : ''}"${fini || garde ? ' disabled' : ''}>${choisi || vu ? r + b : ''}</button></span>`;
        }).join('')}</div>`).join('');
        return `<div class="ra-bloc">${consigneAt(fini ? 'Le tableau est complet : chaque case est un lancer possible.' : `Chaque case est un lancer : le dé rouge donne la ligne, le dé bleu la colonne. Touche toutes les cases qui donnent ${SOMMES[a.k]}.`)}
          <div class="ra-table" role="grid" aria-label="Les lancers possibles de deux dés"><div role="row"><span role="columnheader"><span class="sr">Dé rouge en ligne, dé bleu en colonne</span></span>${[1, 2, 3, 4, 5, 6].map(b => `<span role="columnheader">${tete(b, 'ra-d2')}</span>`).join('')}</div>${cases}</div>
          ${fini ? '' : `<div class="ra-rang"><button class="btn primaire" id="at-ok" data-at="valider">${ftx(`Il n'y en a pas d'autre`)}</button></div>`}${retourAt(a.msg, a.k === 1 && !a.sel.length ? 1 : 0)}</div>`;
      },
      dessin() { /* le tableau est fait de boutons : rien à retracer */ },
      faire(acte, d, a) {
        if (acte === 'case') { a.der = d.v; a.sel = a.sel.includes(d.v) ? a.sel.filter(x => x !== d.v) : [...a.sel, d.v]; a.msg = ''; return; }
        const s = SOMMES[a.k], bonnes = ISSUES(s), faux = a.sel.find(x => !bonnes.includes(x));
        if (!a.sel.length) a.msg = 'Touche au moins une case.';
        else if (faux) a.msg = `Rouge ${faux[0]} et bleu ${faux[1]} donnent ${+faux[0] + +faux[1]}, et non ${s}.`;
        else if (a.sel.length < bonnes.length) a.msg = `Il en manque une. Tu as rouge ${a.sel[0][0]} et bleu ${a.sel[0][1]} : et si c'était le dé bleu qui donnait ${a.sel[0][0]} ?`;
        else { a.su = [...a.su, ...a.sel]; a.sel = []; a.k++; a.msg = a.k === 1 ? 'Deux cases pour 11. Passe à la somme 12.' : ''; }
      },
      si0: () => ({ n: 0, c: Array(11).fill(0), g: [0, 0, 0] }),
      siHtml(s) {
        const max = Math.max(6 / 36, ...s.c.map(x => (s.n ? x / s.n : 0))), pc = x => f1(x / max * 100), th = i => (6 - Math.abs(5 - i)) / 36;
        const [a, b] = [s.c[9], s.c[10]], part = x => virgule(100 * x / s.n);
        return `<div class="ra-rang">${[100, 1000, 10000].map(n => `<button class="btn" id="si-${n}" data-si="lancer" data-v="${n}">${ftx(`${milliersTxt(n)} lancers`)}</button>`).join('')}</div>
          <div class="ra-barres" role="img" aria-label="${s.n ? `Sur ${s.n} lancers, ${s.c.map((x, i) => `somme ${i + 2} : ${x}`).join(', ')}.` : 'Aucun lancer pour l’instant.'}">${s.c.map((x, i) => `<span class="${i > 8 ? 'vise' : ''}"><u><i style="height:${s.n ? pc(x / s.n) : 0}%"></i><b style="bottom:${pc(th(i))}%"></b></u><em>${i + 2}</em></span>`).join('')}</div>
          <p class="ra-legende"><span><i class="c1"></i>${ftx('ce qui est sorti')}</span><span><i class="rep"></i>${ftx('la probabilité calculée')}</span></p>
          <p class="ra-lu" id="si-res" aria-live="polite">${ftx(s.n ? `Sur ${milliersTxt(s.n)} lancers, 11 est sorti ${milliersTxt(a)} fois (${part(a)} %) et 12 est sorti ${milliersTxt(b)} fois (${part(b)} %). ${a > b ? '11 gagne.' : a < b ? 'Cette fois, 12 gagne !' : 'Égalité, cette fois.'}` : 'Combien de fois verras-tu 11 ? Et 12 ?')}</p>
          ${s.g[0] + s.g[1] + s.g[2] > 1 ? `<p class="ra-note">${ftx(`En ${s.g[0] + s.g[1] + s.g[2]} séries : 11 a gagné ${s.g[0]} fois, 12 a gagné ${s.g[1]} fois${s.g[2] ? `, et ${s.g[2]} fois à égalité` : ''}.`)}</p>` : ''}`;
      },
      siFaire(acte, d, s) {
        s.n = +d.v; s.c = Array(11).fill(0);
        for (let i = 0; i < s.n; i++) s.c[Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6)]++;
        s.g[s.c[9] > s.c[10] ? 0 : s.c[9] < s.c[10] ? 1 : 2]++; if (s.n === 10000) s.grand = true;
      },
      siFini: s => !!s.grand
    };
  })(),

  /* ================================================================================ GÉOMÉTRIE */
  phare: (() => {
    /* Figure : cercle de centre C et de rayon R, œil O à la hauteur F au-dessus du sommet (très exagérée). */
    const R = 210, F = 72, LIM = Math.acos(R / (R + F)), CIBLE = 12, MAX = 20, C = [214, 312], O = [214, 312 - R - F];
    const angle = i => LIM * i / CIBLE, P = (t, r = R) => [C[0] + r * Math.sin(t), C[1] - r * Math.cos(t)];
    const M = P(LIM), xy = p => `${f1(p[0])} ${f1(p[1])}`;
    /* Premier point où la ligne de visée entre dans la mer. */
    function entree(B) {
      const dx = B[0] - O[0], dy = B[1] - O[1], fx = O[0] - C[0], fy = O[1] - C[1], a = dx * dx + dy * dy, b = 2 * (fx * dx + fy * dy), c = fx * fx + fy * fy - R * R, t = (-b - Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
      return [O[0] + t * dx, O[1] + t * dy];
    }
    const RAYON = 6370, distance = h => Math.sqrt((RAYON + h / 1000) ** 2 - RAYON ** 2), PAS = 5, HMAX = 500;
    return {
      scene(r) {
        const i = !r || r.e !== 1 ? 6 : r.at.i, dedans = i <= CIBLE, k = f1((1.5 - .075 * Math.min(i, CIBLE)) * 100) / 100, x = 96 + i * 8;
        const y = dedans ? 200 - (200 - 141) * i / CIBLE : 141 + (i - CIBLE) * 5.2, b = `<g transform="translate(${x} ${f1(y)}) scale(${k})">${VOILIER}</g>`;
        const cote = '<path d="M296 206C292 176 300 160 318 152L338 148V206Z" fill="#6E8A5A"/><path d="M2 206V184Q20 180 34 206Z" fill="#6E8A5A"/>';
        return fenetre(dedans ? "Depuis la fenêtre du phare, en plein jour, un voilier s'éloigne sur la mer." : 'Depuis la fenêtre du phare, le bas du voilier a disparu derrière la mer.', `${dedans ? b : ''}${cote}${REBORD}<g transform="translate(60 196) rotate(-14)"><rect x="-26" y="-7" width="34" height="14" rx="2" fill="#B8892B" stroke="#2B1D12" stroke-width="1.5"/><rect x="6" y="-5" width="24" height="10" fill="#D9AE4E" stroke="#2B1D12" stroke-width="1.5"/><rect x="28" y="-3.5" width="14" height="7" fill="#B8892B" stroke="#2B1D12" stroke-width="1.5"/></g>`, { jour: true, loin: dedans ? '' : b });
      },
      etat0: () => ({ i: 4, ok: false, droit: '', msg: '' }),
      fini: a => a.ok && a.droit === 'M',
      html(a) {
        return `<div class="ra-bloc">${consigneAt(!a.ok ? "Éloigne le bateau jusqu'au dernier endroit où Lina peut le voir en entier." : a.droit !== 'M' ? L`Le bateau est au dernier point visible : c'est $M$. Dans le triangle $OMC$, où est l'angle droit ?` : L`Le triangle $OMC$ est rectangle en $M$.`)}
          <svg id="at-dessin" class="ra-dessin" role="img"></svg>
          <p class="ra-note">${ftx(`${a.ok ? L`$O$ est l'œil de Lina et $C$ le centre de la Terre.` : L`$O$ est l'œil de Lina.`} Le phare est dessiné beaucoup trop grand, pour que la figure soit lisible.`)}</p>
          ${!a.ok ? `<div class="ra-pas"><button class="btn" id="at-m" data-at="pas" data-v="-1" aria-label="Rapprocher le bateau">−</button><input type="range" class="ra-curseur" id="at-c" min="1" max="${MAX}" step="1" value="${a.i}" aria-label="Éloignement du bateau"><button class="btn" id="at-p" data-at="pas" data-v="1" aria-label="Éloigner le bateau">+</button></div>
          <p class="ra-lu" id="at-lu"></p><div class="ra-rang"><button class="btn primaire" id="at-ok" data-at="valider">C'est le dernier endroit</button></div>`
            : a.droit !== 'M' ? `<div class="ra-rang">${[['O', "En O, dans l'œil de Lina"], ['M', 'En M, au point de contact'], ['C', 'En C, au centre de la Terre']].map(([k, t]) => `<button class="btn" id="at-d-${k}" data-at="droit" data-v="${k}">${ftx(t)}</button>`).join('')}</div>` : ''}${retourAt(a.msg, a.droit === 'M' ? 1 : 0)}</div>`;
      },
      dessin(z, a) {
        const s = $('#at-dessin', z), B = P(angle(a.i)), vu = a.i <= CIBLE, E = vu ? B : entree(B), [ox, oy] = O;
        const bateau = `<g transform="translate(${xy(P(angle(a.i), R + 5))}) rotate(${f1(angle(a.i) * 180 / Math.PI)}) scale(.62)"><path class="ra-coque" d="M-17 4H17L11 13H-12Z" transform="translate(0 -6)"/><path class="ra-mat" d="M0 -2V-30"/><path class="ra-voile" d="M2 -28C11 -20 12 -12 13 -6H2ZM-2 -23C-9 -17 -10 -11 -11 -6H-2Z"/></g>`;
        const u = [Math.cos(LIM), Math.sin(LIM)], v = [Math.sin(LIM), -Math.cos(LIM)], q = 13, coin = [[M[0] - u[0] * q, M[1] - u[1] * q], [M[0] - u[0] * q - v[0] * q, M[1] - u[1] * q - v[1] * q], [M[0] - v[0] * q, M[1] - v[1] * q]];
        let t = `<circle class="ra-terre" cx="${C[0]}" cy="${C[1]}" r="${R}"/><path class="ra-phare" d="M${ox - 9} ${C[1] - R + 2}L${ox - 6} ${oy + 12}H${ox + 6}L${ox + 9} ${C[1] - R + 2}Z"/><path class="ra-phare-h" d="M${ox - 8} ${oy + 12}V${oy - 3}L${ox} ${oy - 11}L${ox + 8} ${oy - 3}V${oy + 12}Z"/>`;
        if (!a.ok) t += `<path class="${vu ? 'ra-visee' : 'ra-visee non'}" d="M${xy(O)}L${xy(E)}"/>${vu ? '' : `<path class="ra-visee non cache" d="M${xy(E)}L${xy(B)}"/>`}${bateau}<circle class="ra-pt" cx="${ox}" cy="${oy}" r="4.5"/>${T_AT(ox - 14, oy + 5, 'O', { a: 'end', c: 'fort' })}`;
        else t += `${a.droit === 'M' ? `<path class="ra-angle" d="M${coin.map(xy).join('L')}"/>` : ''}<path class="ra-tri" d="M${xy(O)}L${xy(M)}L${xy(C)}Z"/>${bateau}${[O, M, C].map(p => `<circle class="ra-pt" cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.5"/>`).join('')}${T_AT(ox - 14, oy + 5, 'O', { a: 'end', c: 'fort' })}${T_AT(M[0] - 4, M[1] + 30, 'M', { a: 'start', c: 'fort' })}${T_AT(C[0] - 12, C[1] + 6, 'C', { a: 'end', c: 'fort' })}`;
        poserDessin(s, 436, 336, t, 500);
        s.setAttribute('aria-label', a.ok ? 'Triangle OMC : O est l’œil de Lina, en haut du phare ; M, le dernier point visible de la mer ; C, le centre de la Terre.' : vu ? 'La ligne de visée part de l’œil de Lina et atteint le bateau sans toucher la mer avant lui.' : 'La ligne de visée entre dans la mer avant d’atteindre le bateau.');
        const lu = $('#at-lu', z); if (lu) lu.innerHTML = ftx(vu ? 'Lina voit ce bateau en entier.' : 'La mer cache le bas du bateau : la ligne de visée passe à travers.');
        const c = $('#at-c', z); if (c) { c.setAttribute('aria-valuetext', vu ? 'bateau visible en entier' : 'bas du bateau caché'); c.oninput = () => { a.i = +c.value; if (a.msg) { a.msg = ''; $('.ra-retour', z)?.remove(); } this.dessin(z, a); sceneR(); garderR(); }; }
      },
      faire(acte, d, a) {
        if (acte === 'pas') { a.i = Math.min(MAX, Math.max(1, a.i + +d.v)); a.msg = ''; }
        else if (acte === 'valider') { if (a.i === CIBLE) { a.ok = true; a.msg = ''; } else a.msg = a.i < CIBLE ? 'Lina voit ce bateau en entier, mais il peut aller encore plus loin.' : 'La ligne de visée entre dans la mer : le bas du bateau est déjà caché.'; }
        else if (acte === 'droit') {
          a.droit = d.v;
          a.msg = { M: L`Oui. La droite $(OM)$ touche la Terre en un seul point : elle est tangente en $M$. Or la tangente en un point est toujours perpendiculaire au rayon qui passe par ce point, ici $[MC]$.`,
            O: L`En $O$, le regard descend vers la mer : l'angle avec le phare est plus petit qu'un angle droit.`, C: L`En $C$, l'angle est même minuscule en réalité : le bateau n'est pas si loin du phare. Cherche plutôt à l'endroit où le regard touche la mer.` }[d.v];
        }
      },
      si0: () => ({ h: 50, rep: '', vu: false }),
      siHtml(s) {
        const REP = ['2 fois', '3 fois', '4 fois', '8 fois'];
        return `<div class="ra-pas"><button class="btn" id="si-m" data-si="pas" data-v="-1" aria-label="Descendre">−</button><input type="range" class="ra-curseur" id="si-c" min="${PAS}" max="${HMAX}" step="${PAS}" value="${s.h}" aria-label="Hauteur des yeux de Lina, en mètres"><button class="btn" id="si-p" data-si="pas" data-v="1" aria-label="Monter">+</button></div>
          <div id="si-dessin"></div>
          <p class="ra-consigne">${ftx('Pour voir deux fois plus loin, il faut monter…')}</p><div class="ra-rang">${REP.map((t, i) => `<button class="opt ra-court${s.rep === t ? (i === 2 ? ' bonne' : ' fausse') : ''}" id="si-r-${i}" data-si="rep" data-v="${t}">${t} plus haut</button>`).join('')}</div>
          ${s.rep && s.rep !== '4 fois' ? retourR(`Essaie : à ${{ '2 fois': 100, '3 fois': 150, '8 fois': 400 }[s.rep]} m, vois-tu à 50 km, deux fois plus loin qu'à 50 m ?`, 0) : ''}`;
      },
      siDessin(z, s) {
        const d = distance(s.h), b = (t, v, m, x) => `<div class="ra-mesure"><span>${ftx(t)}</span><span class="ra-jauge"><i style="width:${f1(v / m * 100)}%"></i></span><strong>${ftx(x)}</strong></div>`;
        $('#si-dessin', z).innerHTML = `${b('Hauteur', s.h, HMAX, `${s.h} m`)}${b('Distance vue', d, distance(HMAX), `${virgule(d)} km`)}<p class="ra-lu" id="si-res" aria-live="polite">${ftx(s.h === 50 ? 'Au départ : 50 m, et 25,2 km.' : `Par rapport au départ : hauteur multipliée par ${virgule(s.h / 50)}, distance multipliée par ${virgule(d / distance(50), 2)}.`)}</p>`;
        const c = $('#si-c', z); c.oninput = () => { s.h = +c.value; this.siDessin(z, s); garderR(); };
      },
      siFaire(acte, d, s) { if (acte === 'pas') s.h = Math.min(HMAX, Math.max(PAS, s.h + PAS * +d.v)); else { s.rep = d.v; if (d.v === '4 fois') s.vu = true; } },
      siFini: s => s.vu, distance, CIBLE
    };
  })()
};
function poserDessin(svg, W, H, corps, max = W) {
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.maxWidth = `${max}px`; svg.innerHTML = corps;
}

/* ---------- Sur la carte : une bouteille à la mer, ou un signal venu de la Terre ---------- */
const BOUTEILLE = '<g class="ra-bouteille"><path class="verre" d="M-26 9C-31 4 -31 -7 -25 -11H6C10 -11 13 -6 17 -5H27V3H17C13 4 10 9 6 9Z"/><path class="papier" d="M-21 -6H4C6 -4 6 2 4 5H-21C-23 2 -23 -4 -21 -6Z"/><path class="ecrit" d="M-17 -2.5H1M-17 1.5H-4"/><path class="bouchon" d="M27 -4.5H34V2.5H27Z"/></g>';
const EMETTEUR = '<g class="ra-signal"><path class="onde" d="M10 -15A14 14 0 0 1 10 5M17 -21A23 23 0 0 1 17 11M-10 -15A14 14 0 0 0 -10 5M-17 -21A23 23 0 0 0 -17 11"/><path class="mat" d="M0 -5L-9 19H9ZM-5.5 9H5.5"/><circle class="coeur" cy="-5" r="4.5"/></g>';
