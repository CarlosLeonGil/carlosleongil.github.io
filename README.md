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

## Identité visuelle « Carnet de mathématicien »

- **Couleurs** : toutes définies en tête de `assets/css/main.css` (papier, encre noire, bleu encre, rouge de marge). Contrastes vérifiés (WCAG AA ; texte 14,9:1, liens 10,7:1).
- **Polices** (licence SIL OFL 1.1, fichiers et licences dans `static/fonts/`) :
  - *STIX Two Text* pour les titres, la typographie des publications scientifiques ;
  - *Atkinson Hyperlegible Next* pour le texte, conçue pour la lisibilité (zéro barré, lettres bien différenciées).
- **Bandeau d'accueil** : quadrillage de 5 mm et marge rouge, en CSS uniquement (aucune image).
- **Accueil bref** : nom, sous-titre, deux lignes de situation, liens CV et courriel, puis une « fiche bristol » par rubrique (toute la fiche est cliquable). Le détail des postes est sur la page Teaching.

## Accueil et postes actuels

- L'accueil se règle dans l'en-tête de `content/en/_index.md` : `tagline` (sous-titre), `intro` (une ligne par élément), `cv` (un PDF par langue), `explore` (fiches : `page`, `title`, `text`).
- L'adresse de contact affichée sur l'accueil est `params.email` dans `hugo.toml`.
- Les formules du bandeau se règlent dans `formulas` (même en-tête) : `file` (nom du SVG dans `assets/formulas/`), `name` (légende), `spoken` (lecture pour les lecteurs d'écran).
- Les postes actuels sont décrits une seule fois, dans l'en-tête de `content/en/teaching.md` (`positions` : `role`, `term`, `detail`, `place`, `since` au format AAAA-MM-JJ), et affichés par `{{< positions >}}`. Le mois s'écrit dans la langue de la page.

## Mise en forme dans le Markdown

| Besoin | Écriture | Résultat |
|---|---|---|
| Encadré bleu encre | une ligne `{.box}` juste sous une liste ou un paragraphe | `<ul class="box">` |
| Étiquettes (centres d'intérêt, outils) | une ligne `{.chips}` juste sous une liste | liste en pastilles |
| Mot ou titre en français dans une page anglaise | `{{< fr "professeur certifié" >}}` | `<i lang="fr">…</i>` (lecteurs d'écran) |
| Idem en espagnol | `{{< es "Tesis Meritoria" >}}` | `<i lang="es">…</i>` |
| Liste ou titre entièrement dans une autre langue | `{lang="fr"}` sous la liste, ou à la fin du titre | `<ul lang="fr">`, `<h3 lang="fr">` |
| Titre contenant un raccourci `{{< fr … >}}` | ajouter un identifiant : `### Titre ({{< fr "…" >}}) {#mon-ancre}` | ancre propre |
| Texte d'ouverture d'une page (chapeau) | une ligne `{.lead}` juste sous le paragraphe | grand texte en STIX, filet rouge de marge |

## Formules, image de partage, citations

- **Formules** : rendues une fois pour toutes en SVG (MathJax 4, police STIX Two), sans JavaScript sur le site. Pour en ajouter ou en modifier une : éditer la liste dans `tools/formulas/render.mjs`, puis `cd tools/formulas && npm ci && npm run render`.
- **Image de partage** (LinkedIn, messageries) : `assets/images/site/og-card.png`, dessinée par `tools/og-card/card.html` (commande de régénération en tête du fichier).
- **Citer** : un fichier BibTeX par publication ou thèse dans `static/assets/cite/`, lié depuis la page Research.
- **Page 404** : `layouts/404.html` (textes dans `i18n/`).
- **Texte avec lexique en marge** (page Research) : paramètre `brief` de l'en-tête (`text` : paragraphes ; `glossary` : `term`, `text`), affiché par `{{< brief >}}`. Sur grand écran (75 rem et plus), le lexique occupe la marge de droite ; sinon il suit le texte, sur deux colonnes sur tablette.
- **Colonne de texte** : alignée à gauche sur le nom du site, pour libérer la marge de droite.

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
