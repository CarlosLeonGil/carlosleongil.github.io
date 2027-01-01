# carlosleongil.github.io

Site personnel et académique de Carlos León, construit avec [Hugo](https://gohugo.io/) et publié sur GitHub Pages.

## Principes

- Site **statique** : aucun code serveur, aucune base de données, aucun formulaire.
- **Aucune ressource tierce** chargée par les pages (ni CDN, ni polices Google, ni mesure d'audience, ni cookies) : une Content Security Policy stricte est déclarée dans `<head>`.
- Contenu en **Markdown**, en trois langues : anglais à la racine (langue par défaut), espagnol sous `/es/`, français sous `/fr/`. Deux fichiers de même chemin dans `content/en/`, `content/es/` et `content/fr/` sont des traductions l'un de l'autre ; `slug` traduit l'adresse (`/es/docencia/`, `/fr/enseignement/`).
- Images optimisées **automatiquement** à la construction (WebP redimensionné, métadonnées retirées). Le dépôt étant public, les photos de `assets/images/` y sont **déjà les versions publiques** : réduites à 1600 px, sans métadonnées, avec filigrane, visages des jeunes floutés (`tools/photos/`). Les originaux restent hors du dépôt.
- **Robots d'IA** : `robots.txt` (`layouts/robots.txt`) exclut les robots qui collectent des pages pour entraîner des modèles d'IA (GPTBot, ClaudeBot, Google-Extended, CCBot…). Les moteurs de recherche, y compris ceux des assistants d'IA, restent admis. Liste et documentation de chaque éditeur dans le fichier. Ce n'est qu'une consigne : seuls les robots qui respectent `robots.txt` s'y plient.
- **Jamais publiés** : corrigés, versions enseignant et sources LaTeX (`.tex`). Le dépôt étant public, `.gitignore` refuse ces fichiers (`*.tex`, `*_prof.pdf`, `*corrig*`…) ; ne pas passer outre avec `git add -f`.

## Arborescence

| Dossier | Rôle |
|---|---|
| `content/en/`, `content/fr/`, `content/es/` | Pages en Markdown, une par fichier |
| `layouts/` | Gabarits HTML communs (`baseof.html`, `home.html`, `page.html`, `gallery.html`, `_partials/`) ; rubrique Ressources dans `layouts/ressources/`, espaces de classe dans `layouts/classes/` et `layouts/_partials/classes/` |
| `archetypes/ressource/`, `archetypes/classe/` | Modèles d'une fiche de ressource et d'une fiche de classe (`hugo new content --kind ressource …`, `--kind classe …`) |
| `tools/` | Outils hors site : formules (`formulas/`), image de partage (`og-card/`), aperçu, licence et métadonnées des PDF (`ressources/`), préparation des photos (`photos/`), vérifications du site (`ci/`) |
| `assets/css/main.css` | Feuille de style unique, réglée par variables CSS |
| `assets/js/main.js` | Script du site : filtres et visionneuse de la galerie, menu de langue ; il réunit `menu.js` (sous-menus), `effets.js` (animations) et `solitons.js` (courbe de l'accueil). Le site fonctionne sans |
| `assets/jeux/`, `layouts/jeux/`, `content/fr/jeux/` | Jeux en ligne (voir « Jeux ») |
| `assets/images/` | Images traitées par Hugo : photos en version publique (voir `tools/photos/`), images de partage |
| `static/` | Fichiers copiés tels quels : PDF (`assets/docs/`), KaTeX pour les jeux (`vendor/`), favicon, vérification Search Console |
| `data/` | Listes saisies une seule fois pour les trois langues : `teaching.yaml` (postes, concours, expérience, outils), `research.yaml` (publication, formation, exposés, profils), `photos.yaml` (photos, légendes, filtres), `notfound.yaml` (page 404) |
| `i18n/` | Libellés de l'interface traduits |
| `.github/workflows/deploy.yml` | Construction et publication automatiques ; le jeton n'a aucun droit par défaut, chaque tâche reçoit les siens |
| `.github/workflows/check.yml` | Vérification de chaque PR : construction, HTML, liens internes (voir « Vérifications ») |
| `.github/workflows/veille-hugo.yml` | Veille trimestrielle des versions de Hugo (voir « Maintenance ») |
| `SECURITY.md` | Comment signaler une faille ; repris par `/.well-known/security.txt` (`layouts/_partials/security-txt.html`) |

## Identité visuelle « Carnet de mathématicien »

- **Couleurs** : toutes définies en tête de `assets/css/main.css` (papier, encre noire, bleu encre, rouge de marge). Contrastes vérifiés (WCAG AA ; texte 14,9:1, liens 10,7:1).
- **Polices** (licence SIL OFL 1.1, fichiers et licences dans `static/fonts/`) :
  - *STIX Two Text* pour les titres, la typographie des publications scientifiques ;
  - *Atkinson Hyperlegible Next* pour le texte, conçue pour la lisibilité (zéro barré, lettres bien différenciées) ;
  - *Cinzel*, *Chakra Petch* et *Macondo* pour les titres des univers du jeu, chargées par la seule page du jeu ;
  - *EB Garamond*, *Libre Bodoni*, *Uncial Antiqua*, *Amarante* et *Josefin Sans* pour les titres de l'univers « France », une par époque, chargées seulement quand cet univers est affiché.
- **Bandeau d'accueil** : quadrillage de 5 mm et marge rouge, en CSS uniquement (aucune image).
- **Accueil bref** : nom, sous-titre, deux lignes de situation, liens CV, puis une « fiche bristol » par rubrique (toute la fiche est cliquable). Le détail des postes est sur la page Teaching.

## Accueil et postes actuels

- L'accueil se règle dans l'en-tête de `content/en/_index.md` (et `content/es/_index.md`, `content/fr/_index.md`) : `tagline` (sous-titre), `intro` (une ligne par élément), `cv` (un PDF par langue), `explore` (fiches : `page`, `title`, `text` ; pour une page d'une autre langue, `url` et `lang` à la place de `page`, et la fiche le signale).
- Menus : un par langue dans `hugo.toml` (`languages.<langue>.menus`).
- **Menu** : en-tête fixe, sauf sur un écran très bas. Les sous-menus se construisent seuls (`layouts/_partials/sous-menu.html`) : titres de niveau 2 de Recherche et d'Enseignement, espaces de classe et fiches de Ressources. Sous 48rem, le bouton « Menu » ouvre le même menu (attribut `popover`, sans JavaScript). Si la hauteur de l'en-tête change, adapter `--header-h` (`main.css`) : les ancres s'arrêtent sous l'en-tête.
- **Animations** (`assets/js/effets.js`, fin de `main.css`) : apparition des fiches et des photos au défilement (jamais les textes), fiches inclinées, boutons magnétiques (CV, « Jouer », « Rejouer », retour en haut), quadrillage éclairé sous la souris, retour en haut avec anneau de progression, fondu entre les pages. Tout s'efface si l'appareil demande moins de mouvement ; inclinaison, aimant et lampe ne servent qu'avec une souris. Rien d'utile ne doit dépendre d'une animation.
- **Solitons de l'accueil** : solution exacte à deux solitons de l'équation de KdV, écrite dans `assets/js/solitons.js`. Après un changement de paramètre, `node tools/formulas/solitons.mjs` vérifie l'équation et redessine l'image fixe. La rencontre se joue une fois, en moins de 5 s avec le tracé (WCAG 2.2.2), puis à la demande.
- **Menu de langue** (en-tête, English · Español · Français, dans l'ordre `weight` des langues) : un élément `<details>` qui fonctionne sans JavaScript ; `main.js` le referme au clic extérieur et avec Échap. Il mène à la traduction de la page si elle existe, sinon à l'accueil de l'autre langue. Chaque page déclare ses traductions (`hreflang`, avec `x-default` vers l'anglais), aussi dans les plans du site.
- **Aucune adresse électronique n'est affichée** depuis le 1er janvier 2027, en attendant une solution durable : le contact passe par LinkedIn (`params.contactURL` de `hugo.toml`, repris par `/.well-known/security.txt`). Pour en afficher une de nouveau : ajouter `params.email` dans `hugo.toml` (accueil et security.txt), puis le raccourci `{{< email >}}` dans les pages Contact et les mentions légales ; les CV et `SECURITY.md` se modifient à part.
- Les formules du bandeau se règlent dans `formulas` (même en-tête) : `file` (nom du SVG dans `assets/formulas/`), `name` (légende), `spoken` (lecture pour les lecteurs d'écran).
- **Page Teaching** (`/teaching/`, `/es/docencia/`, `/fr/enseignement/`) : postes actuels, concours, expérience et outils sont saisis une seule fois dans `data/teaching.yaml`, puis affichés par `{{< positions >}}`, `{{< exams >}}`, `{{< experience >}}` et `{{< tools >}}`. Un texte à traduire s'écrit `{en: …, es: …, fr: …}` ; un intitulé qu'on ne traduit pas (ATER, colleur…) s'écrit `{lang: fr, text: …}` et garde sa langue (attribut `lang`) sur les trois pages. Dates au format AAAA-MM-JJ ; le mois s'écrit dans la langue de la page. Quand seules les années sont connues, `years` remplace `from` et `to` dans l'expérience.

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
| Sommaire d'une page longue | `{{< sommaire >}}` après le chapeau | « Sur cette page » : liens vers les titres `##` |
| Lien vers un PDF de `static/` | `{{< doc "/assets/docs/nom.pdf" "Slides" >}}` (libellé facultatif) | « Slides (PDF, 2.4 MB) » : format et poids calculés, dans la langue de la page ; la construction échoue si le fichier manque |

## Formules, image de partage, citations

- **Formules** : rendues une fois pour toutes en SVG (MathJax 4, police STIX Two), sans JavaScript sur le site. Pour en ajouter ou en modifier une : éditer la liste dans `tools/formulas/render.mjs`, puis `cd tools/formulas && npm ci && npm run render`.
- **Image de partage** (LinkedIn, messageries) : `assets/images/site/og-card.png`, `og-card-es.png` et `og-card-fr.png` (une par langue), dessinées par `tools/og-card/card.html` (commandes de régénération en tête du fichier). Une fiche de ressource utilise le haut de sa première page.
- **Citer** : un fichier BibTeX par publication ou thèse dans `static/assets/cite/`, lié depuis la page Research.
- **Page 404** : `layouts/404.html`, en trois langues sur une même page (textes dans `data/notfound.yaml`).
- **Texte avec lexique en marge** (page Research) : paramètre `brief` de l'en-tête (`text` : paragraphes ; `glossary` : `term`, `text`), affiché par `{{< brief >}}`. Sur grand écran (75 rem et plus), le lexique occupe la marge de droite ; sinon il suit le texte, sur deux colonnes sur tablette.
- **Colonne de texte** : alignée à gauche sur le nom du site, pour libérer la marge de droite.

## Ressources (rubrique en français, `/fr/ressources/`)

Chaque ressource est un dossier `content/fr/ressources/<nom>/` qui contient `index.md` (la fiche), les PDF à télécharger et, de préférence, `apercu.jpg`.

1. Créer la fiche : `hugo new content --kind ressource content/fr/ressources/<nom>` (le nom du dossier devient l'adresse : choisir des minuscules sans accents, avec des tirets, par exemple `fonctions-affines-3e`).
2. Déposer les fichiers dans ce dossier, puis remplir l'en-tête de `index.md` :
   - `title`, `description` (une ou deux phrases) ;
   - `level` (6e, 5e, 4e, 3e, Cycle 4, 2de, 1re, Tle : l'ordre des groupes est la liste `levels` de `content/fr/ressources/_index.md`), `topic` (thème), `resourceType` (activité, cours, exercices…) ;
   - `files` : un élément par fichier (`file`, `label`), dans l'ordre d'affichage ; le format et le poids sont calculés à la construction.
3. Inscrire la licence dans chaque PDF : `python3 tools/ressources/licence.py content/fr/ressources/<nom>/<fichier>.pdf --titre "Titre du document"` (`pip install pypdf reportlab`). Le script ajoute « © année Carlos León · licence CC BY-NC-SA 4.0 » en bas à droite de chaque page, cliquable, sans recompiler et sans toucher au reste de la page (il s'arrête si la place est prise), et inscrit titre, auteur, langue et licence dans les métadonnées (XMP). `--licence` pour une autre licence. Pour un PDF entièrement balisé (structure lisible par les lecteurs d'écran, en plus du titre et de la langue), il faut le prévoir à la compilation : avec LuaLaTeX et une TeX Live récente, commencer le `.tex` par `\DocumentMetadata{lang=fr-FR, pdfstandard=ua-2, tagging=on}` (à vérifier avec les paquets utilisés).
4. Produire l'aperçu : `tools/ressources/apercu.sh content/fr/ressources/<nom>` (poppler requis). Le script affiche aussi les métadonnées du PDF : vérifier qu'aucune information personnelle n'y figure.
5. Passer `draft: false`, vérifier avec `hugo server`, puis publier.

**Licence.** Par défaut : CC BY-NC-SA 4.0 (`languages.fr.params.license` dans `hugo.toml`). Chaque fiche affiche la licence, avec `rel="license"`, et un texte d'attribution prêt à copier ; ses données structurées Schema.org (`LearningResource`) la reprennent. Une fiche qui reprend un contenu soumis à une autre licence la déclare dans son en-tête (`license` : `name`, `url`, `deed`) et cite ses sources (`credits`). Attention : un contenu adapté d'une source CC BY-SA (Wikipédia, par exemple) doit rester en CC BY-SA ; il ne peut pas passer en BY-NC-SA ([licences compatibles](https://creativecommons.org/share-your-work/licensing-considerations/compatible-licenses)).

**Dans les documents LaTeX** (solution durable, qui rend l'étape 3 inutile), le paquet [`doclicense`](https://ctan.org/pkg/doclicense) imprime la mention de licence (en français avec `babel`) et, si `hyperxmp` est installé, l'inscrit dans les métadonnées du PDF :

```latex
\usepackage[type={CC}, modifier={by-nc-sa}, version={4.0}]{doclicense}
% … puis, en pied de page ou en fin de document :
\doclicenseThis
```

## Jeux (`/fr/jeux/`)

**La Route du Brevet** : jeu de révision des automatismes du brevet, en plein écran, à l’adresse `/fr/jeux/route-du-brevet/` (adresse courte pour les élèves : `/fr/brevet/`). Sa fiche est dans Ressources (`content/fr/ressources/route-du-brevet/`) ; le paramètre `play` y affiche le bouton « Jouer ».

- **Sources** : `assets/jeux/route-du-brevet/`. `mondes.js` : mondes, étapes, questions fixes (format en tête du fichier), ouverture d’un monde à une date (`OUVERTURE`), plan des brevets blancs (`PLAN_BREVET`) ; `generateurs.js` : questions renouvelées à chaque tirage ; `noyau.js` : correcteur en fractions exactes, et explication des erreurs reconnues (`pieges`, `diagnostic`) et, pour une erreur non prévue, constat vérifiable (`constat`, `essai`) ; `situations.js` : problèmes du mode Raisonnement ; `etat.js` : forme et validation de la sauvegarde ; `m1-base.js` à `m4-interface.js`, `ateliers.js` et `raisonnement.js` : moteur ; `m5-essais.js` : accès des tests, jamais publié. Hugo assemble le tout avec le gabarit `layouts/jeux/route-du-brevet.html`.
- **Provenance des questions** : toutes sont écrites pour ce jeu, d'après la liste officielle des automatismes du DNB. Ne pas y copier de code ni d'énoncés de MathALÉA : son code est sous AGPL v3 et les textes de Coopmaths sous CC BY-SA 4.0, deux licences qui interdisent d'ajouter la clause « pas d'utilisation commerciale » du site. S'inspirer d'un type d'exercice reste possible.
- **« Pour aller plus loin »** : chaque étape a au moins deux questions `horsPlan`, un problème renouvelé à chaque tirage et une question de raisonnement, avec un « coup de pouce » (`aide`) que l'élève ouvre s'il le souhaite, sans effet sur le score. Une seule est posée, à la fin d'une étape, d'un défi ou des énigmes du jour ; elle ne compte pas dans le score, ne coûte rien, peut être passée et n'entre jamais dans un brevet blanc ni dans l'épreuve finale. L'exigence vient du raisonnement, pas de la taille des nombres.
- **Second essai** : hors brevet blanc et épreuve finale, une réponse écrite et fausse est rendue une fois à l'élève (`rendreLaMain`, `m3-jeu.js`), avec l'explication de l'erreur si elle est reconnue ; `revele` (`noyau.js`) retient une explication qui contiendrait la réponse. Réussie au second essai, la question sauve la torche, mais elle prive de la troisième étoile, compte pour moitié dans l'estimation et revient dès le lendemain. Une valeur juste mal écrite (fraction à simplifier, expression à réduire) est rendue sans pénalité, autant de fois qu'il le faut. Une factorisation incomplète est acceptée, avec une remarque. Pas de second essai pour les questions à choix.
- **Révision espacée** : chaque générateur et chaque question fixe est suivi séparément. Une question fixe porte un numéro (`id`), unique dans son étape, qui ne change jamais et ne se réutilise pas : la sauvegarde s'y rattache (`fixe:thales:3`). Dans les barres et l'estimation, les questions de cours d'une étape comptent ensemble pour une compétence (`suivi`, `m1-base.js`). Une des cinq énigmes du jour est toujours une question jamais vue, tant qu'il en reste.
- **Brevets blancs** (`PLAN_BREVET`) : neuf cases, dont trois de proportions, fonctions et données ; Thalès une fois sur deux (`ou`) ; jamais de vrai ou faux (`GENS_VF`).
- **Scripts Scratch** : écrits sous forme de données (`{ nom: 'script', s: […] }`, format dans `generateurs.js`) et affichés par `figScript` (`m1-base.js`) comme du texte en listes imbriquées, aux couleurs « contraste élevé » de Scratch : aucune image de Scratch n'est reprise. Une question de cours qui montre un script doit avoir son constat dans `scripts.mjs`.
- **Trigonométrie** : le jeu se joue sans calculatrice, donc l'énoncé donne les valeurs utiles (`valeurs`, `trigo` dans `generateurs.js`), arrondies au centième. `trigo.mjs` contrôle chaque arrondi, place le triangle dans un repère et y mesure la réponse. Seul le cosinus figure dans la liste des automatismes : c'est le seul à entrer dans les brevets blancs (`PLAN_BREVET`).
- **Mode Raisonnement** (partie 2 du brevet : problèmes rédigés, calculatrice permise) : une situation par monde, en cinq étapes (comprendre, représenter, choisir, rédiger, comparer), puis un « Défi Feynman » (expliquer à une élève de 6e, en trois phrases au plus, sans les mots savants). Règles à garder :
  - le jeu vérifie les résultats et les choix, jamais la rédaction : l'élève relit sa copie avec les questions de Lina et ne voit une correction qu'après l'avoir reprise, ou s'il la demande ;
  - ni étoiles, ni vies, ni chrono ; seule la mention « terminé » est enregistrée ;
  - quatre démarches, dont deux qui aboutissent ; trois copies, chacune avec la première ligne où elle se trompe ; une hypothèse qui n'est pas dans l'énoncé doit être écrite comme telle, et l'étape « Rédiger » la rappelle (`hypothese`) ;
  - avant de relire sa copie, l'élève voit au moins une erreur dans celle d'un autre : il la cherche dans trois copies, ou en lit une, déjà repérée et expliquée. Le jeu choisit alors celle qui se trompe comme lui (troisième élément de `verdict`) ou, à défaut, l'erreur la plus répandue (`classique`) ;
  - la copie imprimée est une feuille à petits carreaux, avec une marge pour les annotations du professeur. Tout s'y compte en carreaux de 19 px (`--c`, fin de `style.css`), pour que l'écriture tombe sur les lignes dans tous les navigateurs.

  Pour ajouter une situation : ses textes dans `situations.js` (format en tête du fichier), son illustration, son dessin à manipuler et sa variation dans `ateliers.js` sous le même `id`, ses contrôles dans `t_situations.mjs`, ses gestes dans `e2e/raisonnement.spec.mjs`. Toute anecdote historique cite sa source.
- **Éditions étrangères** (essai) : Ruta Saber 9, en espagnol de Colombie, à `/es/juegos/saber-9/`, hors des menus, du plan du site et des moteurs de recherche. Une édition par pays, avec ses propres questions : seul le moteur est commun, et le jeu français n'en dépend pas.
  - `editions/co/generateurs.js` (datos y azar), `generateurs-numeros.js`, `generateurs-ecuaciones.js` et `generateurs-funciones.js` (números y variación) : banque de questions du pays ; `editions/co/saber-9/` : ce qui tient à l'examen (`examen.js` : format, durée, clé de sauvegarde, plan du simulacro ; `mondes.js` : mondes et étapes ; `numerico.js` : les huit étapes des Andes). Autre examen du même pays (Saber 11) : un nouveau dossier avec ces fichiers et une page dont le paramètre `examen` porte son nom.
  - Textes du moteur : traduits à la construction par `editions/co/textes.json`, liste de paires [français, espagnol] par fichier du moteur. **Un texte modifié dans le moteur ou dans la page du jeu doit l'être aussi dans cette liste**, sinon Hugo s'arrête et nomme le texte introuvable. Ce qui change de règle est récrit dans `adaptations.js` et `ecrans.js`.
  - Simulacro : uniquement des questions à quatre choix ; `enChoix` les construit à partir des erreurs expliquées (`pieges`). Vingt questions des 24 de l'épreuve : onze de « numérico-variacional », neuf d'« aleatorio », d'après les parts du guide de l'Icfes (47 %, 39 %, 14 %) ; les quatre d'« espacial-métrico » viendront avec leur monde. **N'entre au simulacro que ce que le guide nomme** : la notation scientifique et les diagrammes de caja restent dans les étapes. `t_saber9.mjs` contrôle ces parts. La durée (45 min) est un choix du jeu.
  - Tests : `t_saber9.mjs` recalcule chaque réponse à partir de l'énoncé, sans lire celle du jeu ; `e2e/saber9.spec.mjs` joue le parcours complet et cherche tout reste de français à l'écran.
  - Énoncés originaux : ne reprendre aucune question de l'Icfes.
- **Univers « Colombia »** (`editions/co/colombia/`), propre à l'édition colombienne et proposé en premier, à côté d'Archipiélago et de Galaxia : le pays en papier découpé, sur son relief réel. Il s'ajoute au moteur sans le modifier (chaque fonction concernée est enveloppée ; les autres univers gardent la leur) et n'enregistre rien de plus : tout se déduit de la sauvegarde. Tous ses fichiers partagent une seule portée : vérifier qu'un nouveau nom est libre.
  - `relieve.js` : altitudes, côtes, frontières, fleuves, routes et lignes de crête. Fichier produit par `tools/jeux/route-du-brevet/relieve/relieve.py` (sources, usage et versions en tête du script ; `--verifie` compare sans écrire) : ne pas le modifier à la main. Les couleurs des terres sont les pisos térmicos de Caldas, avec les seuils de l'IDEAM.
  - `mapa.js` : cadrages (`CUADROS`), lieux à leurs vraies coordonnées (`SITIOS`), trajets (`TRAMOS` : la pirogue suit le cours de l'Atrato ; dans les Andes, la chiva suit la route calculée par `RUTAS` dans `relieve.py`). Le graphique « Altimetría de la ruta » montre l'altitude en fonction de la distance, et son point avance avec la chiva ; altitudes réelles, distances du tracé simplifié et non de la route.
  - `dioramas.js`, `dioramas-andes.js` : animaux, plantes et lieux. `huellas.js` : symboles de la culture et de l'histoire. Un motif tissé, cousu ou gravé y est inventé, jamais recopié d'une pièce ni d'un dessin sacré.
  - `paisajes.js`, `paisajes-andes.js` : un paysage par lieu, derrière les questions. Cinq questions vont de l'aube au couchant, la question facultative se joue de nuit ; un paysage peut avoir ses propres heures (`horas`), son ciel (`cielo`) et une chose qui avance à chaque question et qui montre la notion (`paso`, `data-p`) : le buchón de Fúquene double, les ombres de Cocora restent proportionnelles.
  - `cuaderno.js` : le cuaderno de campo, un livre ouvert. Chaque lieu y ouvre deux pages (`PAGINAS`) : une lámina (nature) et une huella (culture ou histoire). `musica.js` : sons synthétisés, marimba pour le Pacífico, tiple et corneta de chiva pour les Andes. `ambiente.js` : accueil, vies, papillons, fiches. `ambiente.css` : couleurs et mouvements ; police *Macondo*, à partir de 22 px.
  - Règles : un fait de nature, de géographie, de culture ou d'histoire montré à l'élève a sa source, en commentaire à côté du texte, et une page du cuaderno l'affiche ; la scène ne bouge qu'après une bonne réponse, et jamais en mouvement réduit ; les frontières maritimes ne sont pas dessinées ; un lieu sacré ou un peuple vivant se présente avec respect, au présent.
  - Ajouter un monde : une région dans `REGIONS` et, s'il se parcourt par la route, un tracé dans `RUTAS` (`relieve.py`) ; son cadrage et ses lieux dans `mapa.js` ; par étape, un diorama, un paysage, une huella et leurs deux pages dans `PAGINAS`. Au-delà de six étapes, la carte des deux autres univers s'agrandit seule (`mundoGrande`, `adaptations.js`).
- **Univers « France »** (`assets/jeux/route-du-brevet/univers/france/`), au choix à côté d'Archipel et de Galaxie : un voyage en ballon le long d'une frise à l'échelle, de 507 à nos jours. Il s'ajoute au moteur sans le modifier (chaque fonction concernée est enveloppée) ; questions, étoiles et sauvegarde sont celles des autres univers.
  - `textes.js` : pour chaque étape, une date, un lieu, un régime, un récit ; `dessins.js` : deux médaillons par lieu ; `carte.js` : la frise, la petite carte de France, le ballon ; `ambiance.js` : accueil, paysages, lanternes, airs, pendule du Panthéon ; `carnet.js` : une double page par étape, l'histoire à gauche, une figure de maths à droite, avec ses sources.
  - Règles : **les maths au centre**, aucune question d'histoire, jamais de point pour une date ; chaque fait a sa source affichée ; une légende est dite comme telle ; à côté des rois, les savants, les femmes, les travailleurs, les outre-mer. Les étapes marquées `sobre: true` (Verdun, 1914-1918 ; Clermont-Ferrand, 1943) n'ont ni lanternes, ni ballon, ni musique, ni fête : y garder des mots neutres. Dessins originaux, aucune œuvre reproduite.
  - Ajouter une étape au jeu : lui donner sa ligne dans `lieux` et son récit (`textes.js`), ses médaillons (`dessins.js`), sa page et sa figure (`carnet.js`). `t_france.mjs` nomme ce qui manque et vérifie dates, périodes et sources ; `e2e/france.spec.mjs` cherche les étiquettes qui débordent ou se recouvrent, aussi en lecture confortable.
- **Collections** (`collections/`) : chaque étape franchie donne un objet propre à l'univers, sans remplacer les étoiles. Archipel : dix-huit pierres (dans leur roche, polies, serties) sur une couronne à cinq fleurons ; Galaxie : dix-huit segments (bruts, polis, dorés) du miroir d'un télescope, et cinq reliques inchangées. L'aspect suit le meilleur nombre d'étoiles ; rien n'est ajouté à la sauvegarde. `dessin.js` : outils ; `archipel.js`, `galaxie.js` : textes, sources, dessins ; `collections.js` : affichage dans la fiche, le résultat et le journal.
- **Animations** (`animations/`) : le gain d'un objet (tous les états franchis se succèdent), la carte vivante (houle, mouettes et nuages ; étoiles filantes) et le décor des questions, qui avance avec les bonnes réponses (lampes à huile ; fusée et planète). `body.anime` commande les mouvements : la classe est absente si l'appareil demande moins de mouvement ou si l'élève coupe « Décor animé » dans les réglages (champ `anime` de la sauvegarde). Le décor réagit seulement quand la réponse est corrigée, jamais pendant une épreuve. Un univers absent de `DECORS` garde l'affichage du moteur. Ne rien porter par le mouvement seul, et n'animer en continu que `transform` et `opacity`, jamais un élément de la carte SVG elle-même : Safari la redessine alors en entier à chaque image.
  - Règles : l'objet montre l'idée mathématique de l'étape ; tout fait a sa source (`source`), affichée à l'élève ; tout nombre cité est recalculé dans `t_collections.mjs`.
  - Un univers sans entrée dans `COLLECTIONS` garde l'affichage habituel. Une nouvelle étape demande un objet dans chaque collection (le test le vérifie) et une place dans `couronne` et `miroir`.
- **Chaque année** : mettre à jour `DATE_BREVET` (`m1-base.js`) et les mentions « brevet 2027 » (`content/fr/`, `m4-interface.js`).
- **Liens directs** : `?etape=thales`, `?monde=geometrie`, `?raison=bougie` (ou `milliard`, `euler`, `leibniz`, `phare`), `?vue=journal`, `?univers=galaxie` (ou `france`), `?chrono=1`, à la suite de l’adresse complète (l’adresse courte ne les transmet pas).
- **Données** : progression, réglages et nom facultatif restent dans le navigateur (`localStorage`, clé `route-du-brevet:v1`). Changer cette clé efface la progression de tous les élèves. À la lecture, `validerEtat` (`etat.js`) ne garde que les champs connus et bien formés : un champ ajouté à la sauvegarde doit y être déclaré. Dans les réglages, « Recommencer à zéro » propose d’effacer la progression seule, ou tout, nom et réglages compris (appareil partagé). Ce que l’élève rédige dans le mode Raisonnement n’entre jamais dans la sauvegarde : le brouillon reste dans l’onglet (`sessionStorage`, clé `route-du-brevet:raisonnement`), disparaît à sa fermeture et s’efface aussi par « Recommencer à zéro ». Un navigateur qui rouvre un onglet fermé peut toutefois le retrouver. La copie d'un brevet blanc en cours a sa propre clé (`localStorage`, `route-du-brevet:epreuve`) : elle est gardée à chaque réponse, proposée au retour de l'élève et effacée quand il la rend ou l'abandonne ; le temps continue pendant son absence. Elle ne contient aucun énoncé, seulement la graine de chaque question (`avecGraine`) et une empreinte : si une mise à jour du site a changé une question, la copie est abandonnée. Le jeu peut être ouvert dans plusieurs onglets : chacun relit la sauvegarde quand on revient à lui (`rattraper`) et avant d’enregistrer un résultat (`relire`, à appeler dans toute nouvelle fonction qui en enregistre un), pour ne pas effacer ce qu’un autre a enregistré.
- **Premier affichage** : l'accroche et l'histoire de l'univers par défaut sont lues dans `mondes.js` à la construction et écrites dans la page, pour qu'elles s'affichent avant le script et que l'accueil ne bouge pas ; les polices du premier écran sont préchargées (`layouts/jeux/`). L'édition colombienne y écrit tout son panneau d'accueil, choix « Colombia » compris, depuis `univers.js`, `examen.js` et `ecrans.js` (`ruta-saber.html`).
- **Touche Retour** : dans le jeu, elle agit comme le bouton Retour affiché en haut (`toucheRetour`, `m4-interface.js`) ; sur la carte, elle quitte la page.
- **Série de jours** : un jour compte dès que les cinq questions du jour ont une réponse, juste ou non ; il change à minuit, à l’heure de l’appareil.
- **Sécurité** : la page a sa propre CSP. Tout vient du site et aucun script en ligne n’est permis ; seuls les attributs `style` sont admis en plus, parce que KaTeX en a besoin.
- **Limite** : tout s’exécute dans le navigateur. Un élève motivé peut toujours lire le code ou modifier sa sauvegarde : un score ou un diplôme du jeu ne vaut pas une évaluation.
- **KaTeX** : version figée dans `static/vendor/katex-<version>/` (paquet npm `katex` : `katex.min.js`, `katex.min.css`, polices `.woff2`, licence), que Dependabot ne suit pas. Pour en changer : nouveau dossier, puis adapter le gabarit et les tests.
- **Tests** : `t_noyau.mjs`, `t_gen.mjs`, `t_mondes.mjs`, `t_france.mjs`, `t_situations.mjs`, `t_collections.mjs`, `t_partie.mjs` et `t_etat.mjs` (dans `tools/jeux/route-du-brevet/`) tournent à chaque PR (`lecture.mjs` y relit chaque réponse de l'étape Lecture graphique sur la courbe ou le diagramme dessiné ; `erreurs.mjs` y refait chaque erreur expliquée à partir de l'énoncé et compare le résultat à la valeur prévue ; `plus.mjs` y résout chaque problème « Pour aller plus loin » par une seconde méthode ; `scripts.mjs` y exécute chaque script de l'étape Algorithmique et Scratch, y compris comme le lirait un élève qui se trompe, et contrôle les figures dessinées ; `trigo.mjs` y retrouve chaque réponse de l'étape Trigonométrie à partir des coordonnées du triangle ; `t_situations.mjs` recalcule chaque égalité écrite dans le mode Raisonnement, refait chaque problème par une autre voie et n'admet une égalité fausse que si elle est déclarée comme l'erreur d'une copie ; toute question à choix multiple doit expliquer ses trois mauvaises réponses), ainsi que la campagne Playwright (`e2e/`) : parcours complets, chaque type de réponse, chaque situation du mode Raisonnement, sauvegardes abîmées, effacement, sur Chromium, Firefox, WebKit et deux formats de téléphone. Elle échoue aussi sur la moindre erreur de console ou requête hors du site.
- **Garder sa partie** (`partie/`) : l'élève emporte sa progression dans un code qu'il note, ou dans un QR code (un lien dont la partie, après le `#`, n'est jamais envoyée au site). Aucun compte, aucun serveur. `ordre.js` : ordre des champs ; `codes.js` : écriture, lecture, réunion de deux parties ; `qr.js` : QR code ; `partie.js` : écrans.
  - Code court (20 caractères au plus) : série de jours, épreuve finale, étoiles, problèmes rédigés. Le QR code ajoute les brevets blancs et les révisions. Ni nom, ni réglages, ni tiers-temps.
  - **Des codes sont dans des cahiers : `ordre.js` ne fait que s'allonger.** Une étape, un monde, un problème ou une question en plus s'ajoute à la fin de sa liste ; rien n'y est déplacé, renommé ni retiré. `t_partie.mjs` échoue s'il manque un nom, et l'affiche.
  - Un champ nouveau dans la sauvegarde (`etat.js`) n'entre pas de lui-même dans le code.
  - Réunir deux parties garde le meilleur résultat de chaque étape. Ne pas relever les codes avec les noms des élèves : ce serait un fichier de données personnelles.
  - Seule l'édition française a ce code. Une autre édition demande sa lettre et son `ordre.js`.
- **Accès de test** : les tests choisissent leurs questions par `window.__route`, que seul l’environnement Hugo « essais » ajoute (`hugo server --environment essais`). Un test vérifie que la version publiée ne le contient pas.
- **Lancer la campagne en local** (Hugo et Node 20.11 ou plus), dans `tools/jeux/route-du-brevet/e2e/` : `npm ci --ignore-scripts && npx playwright install` une fois, puis `npm test` (`npm test -- --project=chromium` pour un seul navigateur, `--headed` pour regarder).

## Classes (espaces de classe, `/fr/classes/`)

Un espace par classe et par année scolaire, par exemple `content/fr/classes/2026-2027-maths-3e/`. Chaque chapitre s'y travaille en trois temps, trois sous-rubriques fixes : `activites/` (1. Découvrir), `cours/` (2. Comprendre), `exercices/` (3. S'entraîner). Leur `_index.md` règle le numéro (`step`), le verbe, le type de document, le résumé et les conseils « Comment s'y prendre » (`tips`).

- **Accès** : bloc « Espaces de classe » de la page Ressources (dont l'entrée de menu est marquée sur toutes les pages de classe) et adresse courte, donnée par `aliases: ["/3e/"]` dans le `_index.md` de l'espace (`/fr/3e/`, affichée sur l'accueil de la classe). À la rentrée suivante, déplacer cet alias vers le nouvel espace.
- **Chapitres** : liste `chapters` du `_index.md` de l'espace, dans l'ordre de la progression (`id`, `title`, `question`, `story`). Un temps sans fiche publiée s'affiche « à venir » ; la vignette du chapitre est l'aperçu de sa première fiche.
- **Ajouter une fiche** :
  1. `hugo new content --kind classe content/fr/classes/2026-2027-maths-3e/cours/<chapitre>` (dossier en minuscules sans accents, par exemple `thales`).
  2. Déposer les PDF des élèves (version de la classe, version aérée), puis remplir l'en-tête : `chapter` (l'`id` du chapitre), `description`, `objectives`, `prerequisites`, `files` ; `workMode` pour une activité en groupe.
  3. `python3 tools/ressources/licence.py <dossier>/<fichier>.pdf --titre "…"` pour chaque PDF (mention de licence et métadonnées, voir Ressources, étape 3), puis `tools/ressources/apercu.sh <dossier>`, puis passer `draft: false`.
- **Date** : `date` est la date de mise en ligne ; une date future cache la fiche jusqu'à la première publication qui suit cette date.
- Les chapitres rejoignent aussi la bibliothèque de Ressources (groupe de leur niveau), une fiche par chapitre avec ses trois temps, dans l'ordre de la progression, quelles que soient leurs dates. Une fiche dont le `chapter` ne figure pas dans la liste `chapters` y garde sa propre carte.
- **Registre, selon le type de document** (le pronom suit le passage du savoir de l'élève à la classe) :
  - activité d'introduction : « tu » ; une activité en groupe, ou qui peut se faire en groupe, le dit (`workMode`, affiché avec le niveau et la durée) et s'adresse à « vous », et le titre de l'encadré des objectifs passe à `objectivesTitleGroup` ;
  - cours et fiche outil : impersonnels (« on », définitions), avec le « je » des méthodes et de « Je fais le point » ;
  - exercices, dans leurs deux versions : consignes à l'infinitif (« Justifier », « Calculer »), comme les manuels et les sujets du brevet ;
  - pages du site : « tu » (ce sont des conseils) ; textes destinés à tout lecteur (licence) : impersonnels.
- Corrigés, versions enseignant et sources `.tex` ne sont jamais publiés (voir Principes).

## Travailler en local

1. Installer Hugo 0.174.0 ou plus récent (un seul exécutable : <https://gohugo.io/installation/>).
2. `hugo server` puis ouvrir <http://localhost:1313/>.

## Ajouter ou modifier un contenu

- Modifier un fichier `.md` dans `content/<langue>/`, ou en créer un avec un en-tête `title` et `description`.
- Ajouter un PDF dans `static/assets/docs/` et le lier avec `{{< doc "/assets/docs/nom.pdf" >}}` (poids calculé automatiquement). Nom de fichier sans espaces ni accents (par exemple `Talk_GDR2021_CarlosLeon.pdf`). Vérifier son titre et son auteur avec `pdfinfo` : c'est ce titre qui s'affiche dans l'onglet du navigateur. Au besoin, les corriger sans recompiler : `python3 tools/ressources/metadonnees.py static/assets/docs/nom.pdf --titre "…" --auteur "…" --langue fr-FR` (mise à jour incrémentale : les pages ne changent pas).
- Ajouter une photo : préparer sa version publique avec `python3 tools/photos/preparer.py ORIGINAL assets/images/gallery/Nom.jpg` (réduction à 1600 px, métadonnées retirées, filigrane ; `--flou x,y,l,h` pour flouter un visage, `--sceau x,y,d` pour le cacher sous un sceau « identité privée », en fractions de l'image ; dessin du sceau : `tools/photos/sceau/`), ajouter la commande à `tools/photos/galerie.sh`, vérifier le résultat à l'œil, puis ajouter la photo à la liste `photos` de `data/photos.yaml`, avec sa légende dans les trois langues. Ne jamais déposer un original dans le dépôt : il est public, historique compris.
- Ajouter un exposé, une publication ou un profil : une entrée dans `data/research.yaml` ; les trois pages Recherche se mettent à jour. Direction d'un diplôme : liste `advisors` (une personne : « Direction » ; plusieurs : « Codirection », avec leur établissement dans `affiliation`).
- **Page 404** : GitHub Pages ne sert que `/404.html` (version anglaise), pour toute adresse inconnue, même sous `/es/` ou `/fr/`. La page affiche donc le message dans les trois langues (textes dans `data/notfound.yaml`), avec un lien vers chaque accueil.
- Une page traduite porte le même nom de fichier dans `content/en/`, `content/es/` et `content/fr/` ; son menu se règle dans `hugo.toml`.
- **Dates de mise à jour** (plans du site, mention « Mis à jour » des fiches, données structurées) : elles viennent de Git, sans rien à saisir. Une page prend la date du dernier commit de son fichier Markdown ; une fiche ou une rubrique, celle du dernier commit de son dossier (un PDF remplacé suffit) ; une page qui affiche un contenu saisi ailleurs le déclare dans son en-tête, par exemple `lastmodFrom: ["data/research.yaml"]` (déjà fait pour l'accueil, Recherche, Enseignement et Photos). Les dates des dossiers et des fichiers de `lastmodFrom` sont calculées avant chaque construction par `tools/ci/dates-git.sh` (`data/genere/dates_git.json`, hors dépôt) ; il faut l'historique complet, d'où `fetch-depth: 0` dans les workflows. En local, `hugo server` fonctionne sans ce fichier : seules ces dates complémentaires manquent.

## Vérifications

Chaque PR vers `main` déclenche `.github/workflows/check.yml`, qui lance `tools/ci/verifier.sh` :

1. dates de mise à jour tirées de Git (`tools/ci/dates-git.sh`), puis construction Hugo stricte : tout avertissement, traduction manquante comprise, fait échouer ;
2. HTML valide selon le validateur du W3C (Nu Html Checker, paquet `vnu-jar` figé par `tools/ci/package-lock.json`) ;
3. liens internes et ancres (`tools/ci/liens.mjs`, sans dépendance) : liens, images, plans du site ;
4. questions de La Route du Brevet (`tools/jeux/route-du-brevet/`) : correcteur, générateurs, banque de questions, validation de la sauvegarde.

Quatre autres tâches, « jeu (Chrome et Android) », « jeu (Firefox) », « jeu (Safari) » et « jeu (iPhone) », jouent La Route du Brevet et ses éditions étrangères dans de vrais navigateurs, en parallèle (voir « Jeux », Tests). WebKit y est le plus lent : un test ne doit pas y répondre à plus d'une quinzaine de questions.

En local (Java 11 et Node 18 ou plus) : `(cd tools/ci && npm ci --ignore-scripts)` une fois, puis `tools/ci/verifier.sh`. Les liens externes ne sont pas vérifiés automatiquement (réseau, sites lents) : les contrôler de temps en temps, par exemple avec le W3C Link Checker. Une fois que le contrôle a tourné sur une PR, on peut l'exiger avant toute fusion (règle de `main`, *Require status checks to pass*, vérification « check »).

## Publication

Chaque `push` sur `main` déclenche le workflow : Hugo construit le site, puis GitHub Pages le publie.
Réglage requis une seule fois : *Settings → Pages → Source : GitHub Actions*.

## Sauvegarde et restauration

- Le dépôt Git est la sauvegarde : conserver aussi un clone local à jour.
- Le site d'origine (2021) est conservé sur la branche `archive-2021`.
- Revenir à une version antérieure : `git revert` du commit fautif, puis `push`.

## Maintenance

- Mettre à jour `HUGO_VERSION` et `HUGO_SHA256` dans les deux workflows, `deploy.yml` et `check.yml` (somme de contrôle dans le fichier `hugo_<version>_checksums.txt` de la release).
- Dependabot propose chaque mois la mise à jour des actions GitHub, du validateur HTML (`tools/ci`), de Playwright (`tools/jeux/route-du-brevet/e2e`) et des outils de rendu des formules (`tools/formulas`).
- Dependabot ne suit pas `HUGO_VERSION` : le workflow `veille-hugo.yml` compare chaque trimestre la version du site à la dernière version publiée de Hugo, et échoue (GitHub prévient alors par courriel) s'il faut mettre à jour. On peut aussi le lancer à la main (*Actions › Veille Hugo › Run workflow*). Attention : GitHub suspend les workflows planifiés d'un dépôt public resté 60 jours sans activité ; il suffit alors de le réactiver (*Actions › Veille Hugo › Enable workflow*).
- `/.well-known/security.txt` est produit à chaque construction, avec une date d'expiration à onze mois (la RFC 9116 recommande moins d'un an) : toute publication le renouvelle. Si rien n'est publié pendant onze mois, relancer la publication à la main (*Actions › Deploy to GitHub Pages › Run workflow*). Le workflow de publication inclut les fichiers cachés (`include-hidden-files`) pour publier ce dossier.
- `/.well-known/tdmrep.json` (`layouts/_partials/tdmrep.html`) réserve les droits sur la fouille de textes et de données, en complément de `robots.txt` et des mentions légales. Une police, une bibliothèque ou des données ajoutées au site se citent aussi dans « Crédits » (mentions légales, trois langues).
- Vérifier après chaque modification importante : validateur W3C, Lighthouse, Mozilla Observatory.

## Licences

| Quoi | Licence |
|---|---|
| Code : gabarits (`layouts/`, `archetypes/`), styles et script (`assets/css/`, `assets/js/`), libellés (`i18n/`), outils (`tools/`), configuration et workflows | MIT, voir [`LICENSE`](LICENSE) |
| Textes des pages (`content/`, `data/`), photos et images (`assets/images/`, icônes de `static/`), formules (`assets/formulas/`), PDF (`static/assets/docs/`, fiches de `content/fr/`) | Hors licence MIT : ce sont les contenus du site, régis par ses mentions légales (© Carlos León, tous droits réservés, sauf mention contraire) |
| Documents de la rubrique Ressources et des espaces de classe | CC BY-NC-SA 4.0, sauf mention contraire sur la fiche (voir « Ressources ») |
| Jeu La Route du Brevet (`assets/jeux/`, `layouts/jeux/`) | CC BY-NC-SA 4.0, comme les autres ressources (hors licence MIT) |
| KaTeX (`static/vendor/`) | MIT, texte joint |
| Polices (`static/fonts/`) | SIL Open Font License 1.1, texte joint à côté des fichiers |
