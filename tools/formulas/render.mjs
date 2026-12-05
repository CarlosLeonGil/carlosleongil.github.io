// Rendu hors ligne des formules-signature en SVG autonomes (aucun JavaScript sur le site).
// MathJax 4 + police STIX Two (cohérente avec les titres en STIX Two Text).
// Usage : cd tools/formulas && npm ci && npm run render
// Sortie : assets/formulas/<nom>.svg (couleur = currentColor, sans attribut style pour la CSP).
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import MathJax from 'mathjax';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', '..', 'assets', 'formulas');

// Formules choisies par Carlos (5 décembre 2026).
const formulas = {
  euler: String.raw`e^{i\pi} + 1 = 0`,
  hamilton: String.raw`X_H = \{\,\cdot\,, H\}`,
  kdv: String.raw`\partial_t u + \partial_x^3 u + u\,\partial_x u = 0`,
};

await MathJax.init({
  loader: {
    load: ['input/tex', 'output/svg'],
    paths: {
      mathjax: dirname(require.resolve('mathjax/package.json')),
      'mathjax-stix2': dirname(require.resolve('@mathjax/mathjax-stix2-font/package.json')),
    },
  },
  output: { font: 'mathjax-stix2' },
  svg: { fontCache: 'none' },
});

const adaptor = MathJax.startup.adaptor;
mkdirSync(out, { recursive: true });
for (const [name, tex] of Object.entries(formulas)) {
  const node = await MathJax.tex2svgPromise(tex, { display: true });
  const svg = adaptor.outerHTML(adaptor.firstChild(node))
    .replace(/ style="[^"]*"/g, '')
    .replace(/ (role|focusable|data-[a-z-]+)="[^"]*"/g, '')
    .replace(/ stroke="currentColor"| stroke-width="0"/g, '');
  writeFileSync(join(out, `${name}.svg`), svg + '\n');
  console.log(`${name}.svg  ${svg.length} octets`);
}
