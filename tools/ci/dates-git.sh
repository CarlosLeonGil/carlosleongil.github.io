#!/bin/sh
# Dates Git des fichiers et des dossiers du site, pour dater les pages dont le contenu ne tient pas
# dans leur seul fichier Markdown : fiches (PDF, aperçu), rubriques (pages qu'elles listent), pages
# tirées de data/ (Recherche, Enseignement), galerie (photos). Hugo (enableGitInfo) ne date une page
# que par son propre fichier.
#
# Écrit data/genere/dates_git.json (ignoré par Git) : pour chaque fichier et chaque dossier de
# content/, data/, assets/ et static/, la date d'auteur (ISO 8601) du dernier commit qui l'a modifié,
# hors commits de fusion. Lu par layouts/_partials/lastmod.html ; sans ce fichier, chaque page garde
# la date Git de son propre fichier.
#
# Usage, depuis n'importe quel dossier du dépôt :  sh tools/ci/dates-git.sh
# Il faut l'historique complet : dans les workflows, actions/checkout avec fetch-depth: 0.
set -eu
cd "$(git rev-parse --show-toplevel)"
if [ "$(git rev-parse --is-shallow-repository)" = true ]; then
  echo "dates-git : clone superficiel, les dates seraient fausses ; il faut l'historique complet (fetch-depth: 0)." >&2
  exit 1
fi
mkdir -p data/genere
# Commits du plus récent au plus ancien : la première date vue pour un chemin est la plus récente.
# Chaque fichier date aussi ses dossiers parents, jusqu'au premier déjà daté (donc plus récent).
git -c core.quotepath=off log --no-merges --format='@%aI' --name-only -- content data assets static \
  | awk '
      /^@/ { d = substr($0, 2); next }
      NF == 0 { next }
      {
        p = $0
        while (!(p in date)) {
          date[p] = d
          if (index(p, "/") == 0) break
          sub(/\/[^\/]*$/, "", p)
        }
      }
      END {
        printf "{"
        n = 0
        for (p in date) {
          # Git met entre guillemets, avec des échappements, les chemins à caractères spéciaux : ignorés.
          if (p ~ /["\\]/) { print "dates-git : chemin ignoré : " p > "/dev/stderr"; continue }
          printf "%s\n  \"%s\": \"%s\"", (n++ ? "," : ""), p, date[p]
        }
        printf "\n}\n"
      }' > data/genere/dates_git.json
echo "dates-git : $(grep -c '": "' data/genere/dates_git.json) chemins datés (data/genere/dates_git.json)"
