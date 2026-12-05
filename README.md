# carlosleongil.github.io

Site personnel et académique de Carlos León, construit avec [Hugo](https://gohugo.io/) et publié sur GitHub Pages.

## Principes

- Site **statique** : aucun code serveur, aucune base de données, aucun formulaire.
- **Aucune ressource tierce** chargée par les pages (ni CDN, ni polices Google, ni mesure d'audience, ni cookies) : une Content Security Policy stricte est déclarée dans `<head>`.
- Contenu en **Markdown**, trois langues prévues (EN à la racine, `/fr/`, `/es/`).
- Images optimisées **automatiquement** à la construction (WebP redimensionné, métadonnées retirées). Les originaux restent dans `assets/images/` et ne sont jamais publiés.

## Arborescence

| Dossier | Rôle |
|---|---|
| `content/en/`, `content/fr/`, `content/es/` | Pages en Markdown, une par fichier |
| `layouts/` | Gabarits HTML communs (`baseof.html`, `home.html`, `page.html`, `gallery.html`, `_partials/`) |
| `assets/css/main.css` | Feuille de style unique, réglée par variables CSS |
| `assets/js/main.js` | Script minimal : filtres et visionneuse de la galerie (le site fonctionne sans) |
| `assets/images/` | Images originales (traitées par Hugo) |
| `static/` | Fichiers copiés tels quels : PDF (`assets/docs/`), favicon, vérification Search Console |
| `i18n/` | Libellés de l'interface traduits |
| `.github/workflows/deploy.yml` | Construction et publication automatiques |

## Travailler en local

1. Installer Hugo 0.171.0 ou plus récent (un seul exécutable : <https://gohugo.io/installation/>).
2. `hugo server` puis ouvrir <http://localhost:1313/>.

## Ajouter ou modifier un contenu

- Modifier un fichier `.md` dans `content/<langue>/`, ou en créer un avec un en-tête `title` et `description`.
- Ajouter un PDF dans `static/assets/docs/` et le lier par `/assets/docs/nom.pdf` en indiquant son poids.
- Ajouter une photo : déposer l'original dans `assets/images/gallery/` puis l'ajouter à la liste `photos` de `content/en/photos.md`.

## Publication

Chaque `push` sur `main` déclenche le workflow : Hugo construit le site, puis GitHub Pages le publie.
Réglage requis une seule fois : *Settings → Pages → Source : GitHub Actions*.

## Sauvegarde et restauration

- Le dépôt Git est la sauvegarde : conserver aussi un clone local à jour.
- Le site d'origine (2021) est conservé sur la branche `archive-2021`.
- Revenir à une version antérieure : `git revert` du commit fautif, puis `push`.

## Maintenance

- Mettre à jour `HUGO_VERSION` et `HUGO_SHA256` dans le workflow (somme de contrôle dans le fichier `hugo_<version>_checksums.txt` de la release).
- Dependabot propose chaque mois la mise à jour des actions GitHub.
- Vérifier après chaque modification importante : validateur W3C, Lighthouse, Mozilla Observatory.
