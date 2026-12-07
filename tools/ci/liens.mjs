// Vérifie les liens internes d'un site construit par Hugo : chaque lien (href, src, srcset), chaque
// adresse du site dans une balise meta (og:image, og:url) et chaque <loc> du plan du site doit mener
// à un fichier existant, et chaque ancre (#…) à un identifiant de la page visée.
// Les liens externes ne sont pas vérifiés ici (réseau, sites lents) : voir le README.
// Sans dépendance (Node 18 ou plus). Usage : node tools/ci/liens.mjs <dossier du site construit>
// L'adresse du site est lue dans l'adresse canonique de la page d'accueil (<link rel="canonical">).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const racine = process.argv[2];
if (!racine || !existsSync(join(racine, "index.html"))) {
  console.error("Usage : node tools/ci/liens.mjs <dossier du site construit (avec index.html)>");
  process.exit(2);
}

const accueil = readFileSync(join(racine, "index.html"), "utf8");
const canonique = /<link\s+rel="?canonical"?\s+href="?([^"\s>]+)"?/i.exec(accueil);
if (!canonique) {
  console.error("Adresse canonique introuvable dans index.html.");
  process.exit(2);
}
const base = new URL(canonique[1]);

function* fichiers(dossier) {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) yield* fichiers(chemin);
    else yield chemin;
  }
}

const entites = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };
const decoder = (v) => v.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, e) => entites[e]);

// Fichier du site visé par un chemin d'adresse (/fr/enseignement/ -> fr/enseignement/index.html).
function cible(chemin) {
  let p;
  try { p = decodeURIComponent(chemin); } catch { return null; }
  const f = join(racine, ...p.split("/"));
  if (p.endsWith("/")) return existsSync(join(f, "index.html")) ? join(f, "index.html") : null;
  if (existsSync(f) && statSync(f).isFile()) return f;
  if (existsSync(join(f, "index.html"))) return join(f, "index.html");
  return null;
}

const ids = new Map();
function identifiants(f) {
  if (!ids.has(f)) {
    const html = readFileSync(f, "utf8");
    const s = new Set();
    for (const m of html.matchAll(/\s(?:id|name)="([^"]+)"/g)) s.add(decoder(m[1]));
    ids.set(f, s);
  }
  return ids.get(f);
}

const erreurs = [];
let nbLiens = 0;

function verifier(valeur, page, fichierPage) {
  const v = decoder(valeur.trim());
  if (!v || /^(mailto|tel|data|javascript):/i.test(v)) return;
  let u;
  try { u = new URL(v, page); } catch { erreurs.push([fichierPage, v, "adresse illisible"]); return; }
  if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return; // lien externe
  nbLiens++;
  const f = cible(u.pathname);
  if (!f) { erreurs.push([fichierPage, v, "fichier introuvable"]); return; }
  if (u.hash && f.endsWith(".html")) {
    let ancre;
    try { ancre = decodeURIComponent(u.hash.slice(1)); } catch { ancre = u.hash.slice(1); }
    if (ancre && !identifiants(f).has(ancre)) erreurs.push([fichierPage, v, `ancre #${ancre} absente`]);
  }
}

for (const f of fichiers(racine)) {
  const rel = relative(racine, f).split(sep).join("/");
  if (f.endsWith(".html")) {
    const page = new URL(rel.replace(/(^|\/)index\.html$/, "$1"), base);
    const html = readFileSync(f, "utf8");
    for (const m of html.matchAll(/\s(href|src)="([^"]*)"/g)) verifier(m[2], page, rel);
    for (const m of html.matchAll(/\ssrcset="([^"]*)"/g))
      for (const morceau of m[1].split(",")) verifier(morceau.trim().split(/\s+/)[0], page, rel);
    for (const m of html.matchAll(/<meta\s[^>]*content="([^"]*)"[^>]*>/g))
      if (decoder(m[1]).startsWith(base.href)) verifier(m[1], page, rel);
  } else if (rel.endsWith("sitemap.xml")) {
    const xml = readFileSync(f, "utf8");
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) verifier(m[1], base, rel);
    for (const m of xml.matchAll(/<xhtml:link\b[^>]*href="([^"]+)"/g)) verifier(m[1], base, rel);
  }
}

if (erreurs.length) {
  console.error(`${erreurs.length} lien(s) interne(s) cassé(s) :`);
  for (const [page, lien, raison] of erreurs) console.error(`  ${page} -> ${lien} (${raison})`);
  process.exit(1);
}
console.log(`Liens internes : ${nbLiens} vérifiés, aucun cassé.`);
