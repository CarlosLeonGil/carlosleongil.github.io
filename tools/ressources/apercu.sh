#!/bin/sh
# Aperçu d'une ressource : la première page du PDF en JPEG (apercu.jpg, 1240 px de large),
# utilisée sur la liste, sur la fiche et pour le partage sur les réseaux.
# Affiche ensuite les métadonnées du PDF, à vérifier avant publication :
# rien de personnel ne doit y figurer (chemin de fichier, nom d'utilisateur, etc.).
#
# Usage : tools/ressources/apercu.sh content/fr/ressources/<dossier> [fichier.pdf]
#         (sans fichier : le premier PDF de la liste « files » de index.md,
#          à défaut le premier PDF du dossier par ordre alphabétique)
# Prérequis : poppler (commandes pdftoppm et pdfinfo).
set -eu
dir=${1:?"Usage : $0 content/fr/ressources/<dossier> [fichier.pdf]"}
if [ $# -ge 2 ]; then
  pdf="$dir/$2"
else
  first=$(grep -o 'file: *"[^"]*\.pdf"' "$dir/index.md" 2>/dev/null | head -n 1 | sed 's/.*"\(.*\)"/\1/' || true)
  if [ -n "$first" ]; then
    pdf="$dir/$first"
  else
    set -- "$dir"/*.pdf
    pdf=$1
  fi
fi
[ -f "$pdf" ] || { echo "PDF introuvable : $pdf" >&2; exit 1; }
pdftoppm -f 1 -l 1 -singlefile -jpeg -jpegopt quality=88 -scale-to-x 1240 -scale-to-y -1 "$pdf" "$dir/apercu"
echo "Aperçu créé : $dir/apercu.jpg"
echo "Métadonnées de $pdf :"
pdfinfo "$pdf" | grep -E '^(Title|Subject|Keywords|Author|Creator|Producer):' || echo "(aucune)"
