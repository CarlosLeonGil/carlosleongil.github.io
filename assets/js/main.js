// Amélioration progressive : sans JavaScript, les liens ouvrent l'image et toutes les photos restent visibles.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Filtres de la galerie (boutons accessibles au clavier, état annoncé par aria-pressed)
const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
  const items = document.querySelectorAll('.gallery > li');
  filters.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-filter]');
    if (!btn) return;
    const f = btn.dataset.filter;
    filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    items.forEach((li) => { li.hidden = !(f === '*' || li.dataset.cat === f); });
  });
}

// Visionneuse en <dialog> natif (gestion du focus et de la touche Échap par le navigateur)
const viewer = document.querySelector('dialog.viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const img = document.createElement('img');
  viewer.querySelector('.viewer-caption').before(img);
  const caption = viewer.querySelector('.viewer-caption');
  document.querySelectorAll('a.lightbox').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      img.src = a.href;
      img.width = Number(a.dataset.width);
      img.height = Number(a.dataset.height);
      const fig = a.closest('figure').querySelector('figcaption');
      img.alt = fig ? fig.textContent : '';
      caption.textContent = img.alt;
      viewer.showModal();
    });
  });
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => { img.removeAttribute('src'); });
}

// Menu de langue (details/summary) : se ferme au clic à l'extérieur et avec la touche Échap
const langMenu = document.querySelector('details.lang-menu');
if (langMenu) {
  document.addEventListener('click', (e) => { if (langMenu.open && !langMenu.contains(e.target)) langMenu.open = false; });
  langMenu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && langMenu.open) { langMenu.open = false; langMenu.querySelector('summary').focus(); }
  });
}

if (reduceMotion) document.documentElement.classList.add('reduce-motion');
