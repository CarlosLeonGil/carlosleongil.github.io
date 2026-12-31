/* ===================== Animations : gain d'un objet, carte vivante, décor des questions =====================
   Trois règles.
   1. Rien n'est porté par le mouvement seul : sans animation, l'élève voit les mêmes objets, les mêmes lampes et le même texte.
   2. body.anime commande tout. La classe est absente si l'appareil demande moins de mouvement, ou si l'élève coupe « Décor animé » dans les réglages.
   3. Les mouvements continus passent derrière les textes ou restent très pâles, et ne changent que transform et opacity, sur des éléments HTML ou de petites images : jamais sur un élément de la grande carte SVG.
   Comme pour les collections, les fonctions du moteur sont enveloppées, jamais récrites. Un univers absent de DECORS garde l'affichage du moteur. */
const DECORS = {
  archipel: {
    carte: '<i class="nuage n1"></i><i class="nuage n2"></i>' + ['m1', 'm2'].map(k => `<i class="mouette ${k}"><svg viewBox="-20 -10 40 20"><path class="aile" d="M0 2Q-7 -9 -18 -4Q-9 -4 0 4Z"/><path class="aile" d="M0 2Q7 -9 18 -4Q9 -4 0 4Z"/></svg></i>`).join(''),
    // Une lampe par question qui compte ; elle s'allume avec une bonne réponse.
    question: n => `<div class="lampes">${Array.from({ length: n }, () => '<svg class="lampe" viewBox="-26 -44 52 64"><circle class="halo" cy="-12" r="24"/><g class="feu"><path d="M0 -36C9 -24 9 -14 0 -6C-9 -14 -9 -24 0 -36Z" fill="#F08A24"/><path d="M0 -26C5 -19 5 -12 0 -7C-5 -12 -5 -19 0 -26Z" fill="#FFD36B"/></g><path d="M-3 -8H3V0H-3Z" fill="#1A130D"/><path d="M-20 -2H20C18 9 9 13 0 13S-18 9 -20 -2Z" fill="#7A5230"/><path d="M-20 -2H20L19 2H-19Z" fill="#A9763F"/><path d="M-9 13H9L12 18H-12Z" fill="#5A3A20"/></svg>').join('')}</div>`
  },
  galaxie: {
    carte: '<i class="filante"></i>',
    question: () => '<div class="cap"><svg class="fusee" viewBox="-14 -20 28 44"><path class="flamme-moteur" d="M-4.5 8L0 21L4.5 8Z"/><path class="coque" d="M0 -17L11 11L0 5.5L-11 11Z"/><path class="cockpit" d="M0 -8L3.2 .5H-3.2Z"/></svg></div>'
  }
};
const anime = () => S.anime && !reduit();
function majAnime() { document.body.classList.toggle('anime', anime()); document.body.classList.toggle('fige', !S.anime); }

/* ---------- Carte ---------- */
const dessinerCarteFixe = dessinerCarte;
dessinerCarte = () => {
  dessinerCarteFixe();
  // Safari redessine toute la carte dès qu'un de ses éléments bouge. Les vagues animées vivent donc dans une image à part, derrière la carte, aux mêmes places.
  $$('.mer').forEach(m => m.remove()); if (!DECORS[S.univers]) return;
  const vagues = $$('#carte .vague'), cadre = $('#carte').getAttribute('viewBox');
  if (vagues.length) $('#carte').insertAdjacentHTML('beforebegin', `<svg class="mer" viewBox="${cadre}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${vagues.map(v => `<path class="vague" d="${v.getAttribute('d')}"/>`).join('')}</svg>`);
};
const appliquerUniversFixe = appliquerUnivers;
appliquerUnivers = () => {
  majAnime(); appliquerUniversFixe();
  $('#carte-vivante')?.remove(); const d = DECORS[S.univers];
  if (d) $('#carte').insertAdjacentHTML('afterend', `<div id="carte-vivante" aria-hidden="true">${d.carte}</div>`);
};
/* Une étoile filante toutes les neuf secondes ; entre deux passages, aucun calcul. */
setInterval(() => {
  const f = $('.filante'); if (!f || !anime() || document.hidden || ecranActif !== 'carte') return;
  f.style.left = `${8 + Math.random() * 55}%`; f.style.top = `${4 + Math.random() * 14}%`;
  f.animate([{ transform: 'rotate(24deg) translateX(-60px)', opacity: 0 }, { opacity: .9, offset: .25 }, { transform: 'rotate(24deg) translateX(420px)', opacity: 0 }], { duration: 950, easing: 'ease-in' });
}, 9000);
const cielDemarrer = Ciel.demarrer;
Ciel.demarrer = () => { if (S.anime) cielDemarrer(); else Ciel.arreter(); };

/* ---------- Décor des questions : il avance avec les bonnes réponses, jamais pendant une épreuve ---------- */
function majDecor() {
  const p = partie, f = $('#quiz-fond'); if (!p || p.examen || !DECORS[S.univers]) return;
  const res = p.res.slice(0, p.base);
  f.style.setProperty('--avance', String(res.filter(Boolean).length / p.base));
  $$('.lampe', f).forEach((l, i) => l.classList.toggle('allumee', !!res[i]));
}
const preparerQuizFixe = preparerQuiz;
preparerQuiz = () => {
  preparerQuizFixe(); const d = DECORS[S.univers], f = $('#quiz-fond'); f.classList.toggle('avance', !!d && !partie.examen);
  if (d && !partie.examen) { f.insertAdjacentHTML('beforeend', d.question(partie.base)); f.setAttribute('aria-hidden', 'true'); majDecor(); }
};
const conclureFixe = conclure;
conclure = (q, r, rep, horsDelai) => { conclureFixe(q, r, rep, horsDelai); majDecor(); };

/* ---------- Gain d'un objet : tous les états franchis se succèdent, du précédent au nouveau ---------- */
const modaleResultatFixe = modaleResultat;
modaleResultat = r => {
  modaleResultatFixe(r); const c = collection(), m = $('#modale-boite .res-medaille.avec-objet'); if (!c || !m || !anime()) return;
  const n = etatObjet(r.id), avant = r.objetAvant; if (n <= avant) return;
  const debut = Math.max(1, avant), rang = e => e - debut + (avant ? 0 : 1), instant = e => (rang(e) ? 300 + (rang(e) - 1) * 1100 : -1); // -1 : état déjà acquis, présent dès l'ouverture
  m.classList.add('gain');
  m.innerHTML = Array.from({ length: n - debut + 1 }, (_, i) => debut + i).map(e => `<div class="gain-etat e${e}${e === avant ? ' acquis' : ''}${e < n ? ' passe' : ''}" style="--d:${Math.max(0, instant(e))}ms;--f:${e < n ? instant(e + 1) : 0}ms">${svgObjet(c, r.id, e)}</div>`).join('');
  setTimeout(() => { if (m.isConnected) gerbeSur(m, { n: n === 3 ? 44 : 22, vitesse: 4 }); }, instant(n) + 700);
};

/* ---------- Réglage ---------- */
const modaleReglagesFixe = modaleReglages;
modaleReglages = () => {
  modaleReglagesFixe(); const son = $('#modale-boite input[data-cle="son"]'); if (!son) return;
  son.closest('label').insertAdjacentHTML('beforebegin', `<label class="interrupteur"><span class="i-txt"><span class="i-titre">Décor animé</span><span class="i-desc">${fmt(reduit() ? 'Ton appareil demande de réduire les animations : le décor reste immobile' : 'La carte et le décor des questions bougent')}</span></span><input type="checkbox" role="switch" id="reg-anime"${S.anime ? ' checked' : ''}><span class="i-piste" aria-hidden="true"></span></label>`);
  $('#reg-anime').addEventListener('change', e => { S.anime = e.target.checked; sauver(); majAnime(); if (S.univers === 'galaxie') Ciel.demarrer(); });
};
