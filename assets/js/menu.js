// Sous-menus de l'en-tête : un lien vers la page, puis un bouton qui montre ses rubriques
// (modèle « disclosure » du W3C). Souris : au survol. Clavier et tactile : avec le bouton. Échap ferme.
const entrees = [...document.querySelectorAll('.nav .has-sub')];
const petit = matchMedia('(max-width: 47.99rem)');
const regler = (li, ouvert) => li.querySelector('.sub-toggle').setAttribute('aria-expanded', String(ouvert));
const ouvert = (li) => li.querySelector('.sub-toggle').getAttribute('aria-expanded') === 'true';
const fermerTout = (sauf) => entrees.forEach((li) => { if (li !== sauf) regler(li, false); });

for (const li of entrees) {
  const bouton = li.querySelector('.sub-toggle');
  let depart = 0;
  let parSurvol = false;
  li.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || petit.matches) return;
    clearTimeout(depart);
    fermerTout(li);
    if (!ouvert(li)) { parSurvol = true; regler(li, true); }
  });
  li.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || petit.matches) return;
    depart = setTimeout(() => regler(li, false), 220);   // laisse le temps d'atteindre le sous-menu
  });
  bouton.addEventListener('click', () => {
    // Déjà ouvert par le survol : le premier clic ne doit pas refermer.
    const suite = parSurvol ? true : !ouvert(li);
    parSurvol = false;
    fermerTout(li);
    regler(li, suite);
  });
  li.addEventListener('focusout', (e) => {
    if (!petit.matches && e.relatedTarget && !li.contains(e.relatedTarget)) regler(li, false);
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const li = entrees.find(ouvert);
  if (!li || petit.matches) return;
  if (li.contains(document.activeElement)) li.querySelector('.sub-toggle').focus();
  regler(li, false);
});
document.addEventListener('click', (e) => { if (!petit.matches && !e.target.closest('.has-sub')) fermerTout(); });

// Petit écran : le menu (attribut popover) se ferme quand on suit un lien ou que l'écran s'élargit.
const nav = document.querySelector('#site-nav');
if (nav && typeof nav.hidePopover === 'function') {
  const fermer = () => { if (nav.matches(':popover-open')) nav.hidePopover(); };
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { fermer(); fermerTout(); } });
  petit.addEventListener('change', () => { fermer(); fermerTout(); });
}
