// Animations du site. Règles (voir README, « Animations ») :
//   - tout s'efface si l'appareil demande moins de mouvement (calme.matches, relu à chaque usage) ;
//   - bouton magnétique, fiches inclinées et lampe : seulement avec une souris ;
//   - on n'anime que transform, translate et opacity (et le tracé des solitons) ;
//   - rien d'utile ne dépend d'une animation : sans ce script, tout le contenu reste visible.
import { trace, T } from './solitons.js';

const calme = matchMedia('(prefers-reduced-motion: reduce)');
const souris = matchMedia('(hover: hover) and (pointer: fine)');

// ---------- Apparition au défilement : fiches et photos, jamais les textes ----------
// Seules les fiches encore sous l'écran sont masquées : rien ne clignote au chargement.
if ('IntersectionObserver' in window && !calme.matches) {
  const vus = new IntersectionObserver((entrees) => {
    let rang = 0;
    for (const e of entrees) {
      if (!e.isIntersecting) continue;
      vus.unobserve(e.target);
      e.target.style.transitionDelay = `${Math.min(rang++, 4) * 70}ms`;
      e.target.classList.replace('a-venir', 'arrive');
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  const fiches = [...document.querySelectorAll('.card, .cls-chapter, .gallery > li')]
    .filter((el) => el.getBoundingClientRect().top > innerHeight);
  for (const el of fiches) {
    el.classList.add('a-venir');
    vus.observe(el);
    el.addEventListener('transitionend', (e) => {
      if (e.target !== el || e.propertyName !== 'translate') return;
      el.classList.remove('arrive');
      el.style.transitionDelay = '';
    });
  }
}

// ---------- Fiches inclinées : le bord visé se soulève ----------
// Il s'agrandit donc un peu, et la souris ne sort jamais de la fiche à cause du mouvement.
const ANGLE = 4;   // degrés
for (const el of document.querySelectorAll('.card')) {
  el.addEventListener('pointermove', (e) => {
    if (calme.matches || !souris.matches || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(2 * ANGLE * y).toFixed(2)}deg) rotateY(${(-2 * ANGLE * x).toFixed(2)}deg)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
}

// ---------- Boutons magnétiques : quelques pixels vers la souris ----------
const PORTEE = 28;   // distance d'attraction autour du bouton, en pixels
const aimants = [...document.querySelectorAll('.cv-link, .play-link, .solitons-replay, .to-top')];
if (aimants.length) {
  let prevu = false;
  let px = 0;
  let py = 0;
  const attirer = () => {
    prevu = false;
    for (const el of aimants) {
      const r = el.getBoundingClientRect();
      const [ox, oy] = el.attire || [0, 0];
      const dx = px - (r.left + r.width / 2 - ox);
      const dy = py - (r.top + r.height / 2 - oy);
      const pres = r.width > 0 && !calme.matches
        && Math.abs(dx) < r.width / 2 + PORTEE && Math.abs(dy) < r.height / 2 + PORTEE;
      if (!pres && !el.attire) continue;
      el.attire = pres ? [dx * 0.16, dy * 0.22] : null;
      el.style.translate = pres ? `${el.attire[0].toFixed(1)}px ${el.attire[1].toFixed(1)}px` : '';
    }
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !souris.matches) return;
    px = e.clientX;
    py = e.clientY;
    if (!prevu) { prevu = true; requestAnimationFrame(attirer); }
  }, { passive: true });
}

// ---------- Lampe du bandeau : le quadrillage s'éclaire sous la souris ----------
const bandeau = document.querySelector('.hero');
if (bandeau) {
  bandeau.addEventListener('pointermove', (e) => {
    if (calme.matches || e.pointerType !== 'mouse') return;
    const r = bandeau.getBoundingClientRect();
    bandeau.style.setProperty('--x', `${Math.round(e.clientX - r.left)}px`);
    bandeau.style.setProperty('--y', `${Math.round(e.clientY - r.top)}px`);
    bandeau.classList.add('eclaire');
  });
  bandeau.addEventListener('pointerleave', () => bandeau.classList.remove('eclaire'));
}

// ---------- Retour en haut ----------
const haut = document.querySelector('.to-top');
if (haut) {
  const anneau = haut.querySelector('.to-top-ring');
  let prevu = false;
  const suivre = () => {
    prevu = false;
    const reste = document.documentElement.scrollHeight - innerHeight;
    haut.hidden = scrollY < 1.5 * innerHeight;
    anneau.style.strokeDashoffset = String(125.7 * (1 - Math.min(1, scrollY / Math.max(1, reste))));
  };
  addEventListener('scroll', () => { if (!prevu) { prevu = true; requestAnimationFrame(suivre); } }, { passive: true });
  suivre();
}

// ---------- Solitons : le trait se dessine, puis la rencontre se joue une fois ----------
const figure = document.querySelector('.solitons');
if (figure) {
  const courbe = figure.querySelector('path');
  const rejouer = figure.querySelector('.solitons-replay');
  const DUREE = 3600;   // avec le trait (1 s), moins de 5 s : pas de bouton pause exigé (WCAG 2.2.2)
  let image = 0;
  const jouer = () => {
    cancelAnimationFrame(image);
    let debut = 0;
    const pas = (t) => {
      debut ||= t;
      const p = calme.matches ? 1 : Math.min(1, (t - debut) / DUREE);
      courbe.setAttribute('d', trace(-T + 2 * T * p));
      if (p < 1) image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
  };
  rejouer.addEventListener('click', jouer);
  if (!calme.matches && 'IntersectionObserver' in window) {
    const vue = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      vue.disconnect();
      figure.classList.add('trait');
      setTimeout(() => { rejouer.hidden = false; jouer(); }, 1000);
    }, { threshold: 0.6 });
    vue.observe(figure);
  }
}
