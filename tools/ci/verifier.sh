#!/usr/bin/env bash
# Vérifie le site comme le fait chaque PR (.github/workflows/check.yml) :
#   1. dates de mise à jour tirées de Git (dates-git.sh, historique complet requis), puis construction
#      Hugo stricte (tout avertissement, traduction manquante comprise, fait échouer) ;
#   2. HTML valide selon le validateur du W3C (Nu Html Checker, paquet vnu-jar figé par package-lock.json) ;
#   3. liens internes et ancres (liens.mjs, sans dépendance) ;
#   4. questions de La Route du Brevet : correcteur, générateurs, banque, situations, sauvegarde (tools/jeux/route-du-brevet/).
# Prérequis : Hugo (version indiquée dans les workflows), Java 11 ou plus, Node 18 ou plus.
# Usage, depuis la racine du dépôt :
#   (cd tools/ci && npm ci --ignore-scripts)   # une fois, puis après chaque mise à jour du validateur
#   tools/ci/verifier.sh
set -euo pipefail

racine=$(cd "$(dirname "$0")/../.." && pwd)
site=$(mktemp -d)
trap 'rm -rf "$site"' EXIT
cd "$racine"

echo "1/4 Dates Git, puis construction (HTML non minifié, pour des messages lisibles)"
sh tools/ci/dates-git.sh
HUGO_MINIFY_MINIFYOUTPUT=false hugo --gc --printI18nWarnings --printPathWarnings --panicOnWarning --destination "$site"

echo "2/4 Validation HTML (W3C Nu Html Checker)"
# Le fichier de validation Google (google*.html) n'est pas une page : il est exclu.
find "$site" -name '*.html' ! -name 'google*.html' -print0 \
  | xargs -0 -r java -jar tools/ci/node_modules/vnu-jar/build/dist/vnu.jar --errors-only
echo "HTML valide."

echo "3/4 Liens internes et ancres"
node tools/ci/liens.mjs "$site"

echo "4/4 Jeu La Route du Brevet"
node tools/jeux/route-du-brevet/t_noyau.mjs
node tools/jeux/route-du-brevet/t_gen.mjs 300
node tools/jeux/route-du-brevet/t_mondes.mjs
node tools/jeux/route-du-brevet/t_france.mjs
node tools/jeux/route-du-brevet/t_situations.mjs
node tools/jeux/route-du-brevet/t_collections.mjs
node tools/jeux/route-du-brevet/t_saber9.mjs 300
node tools/jeux/route-du-brevet/t_etat.mjs
node tools/jeux/route-du-brevet/t_partie.mjs
