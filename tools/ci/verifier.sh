#!/usr/bin/env bash
# Vérifie le site comme le fait chaque PR (.github/workflows/check.yml) :
#   1. dates de mise à jour tirées de Git (dates-git.sh, historique complet requis), puis construction
#      Hugo stricte (tout avertissement, traduction manquante comprise, fait échouer) ;
#   2. HTML valide selon le validateur du W3C (Nu Html Checker, paquet vnu-jar figé par package-lock.json) ;
#   3. liens internes et ancres (liens.mjs, sans dépendance).
# Prérequis : Hugo (version indiquée dans les workflows), Java 11 ou plus, Node 18 ou plus.
# Usage, depuis la racine du dépôt :
#   (cd tools/ci && npm ci --ignore-scripts)   # une fois, puis après chaque mise à jour du validateur
#   tools/ci/verifier.sh
set -euo pipefail

racine=$(cd "$(dirname "$0")/../.." && pwd)
site=$(mktemp -d)
trap 'rm -rf "$site"' EXIT
cd "$racine"

echo "1/3 Dates Git, puis construction (HTML non minifié, pour des messages lisibles)"
sh tools/ci/dates-git.sh
HUGO_MINIFY_MINIFYOUTPUT=false hugo --gc --printI18nWarnings --printPathWarnings --panicOnWarning --destination "$site"

echo "2/3 Validation HTML (W3C Nu Html Checker)"
# Le fichier de validation Google (google*.html) n'est pas une page : il est exclu.
find "$site" -name '*.html' ! -name 'google*.html' -print0 \
  | xargs -0 -r java -jar tools/ci/node_modules/vnu-jar/build/dist/vnu.jar --errors-only
echo "HTML valide."

echo "3/3 Liens internes et ancres"
node tools/ci/liens.mjs "$site"
