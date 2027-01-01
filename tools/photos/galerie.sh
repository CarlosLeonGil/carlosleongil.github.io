#!/bin/sh
# Régénère les photos publiées (galerie et portrait) à partir des originaux, gardés hors du dépôt.
# Les originaux actuels sont ceux du site de 2021 : dossier assets/img/portfolio/ de la copie WebPro
# (et assets/img/ pour le portrait). Chaque photo est réduite, débarrassée de ses métadonnées et
# signée d’un filigrane ; les visages des jeunes participants aux événements de vulgarisation sont
# floutés (coordonnées en fractions de l’image : voir tools/photos/preparer.py).
#
# Usage, depuis la racine du dépôt (Pillow requis : pip install pillow) :
#   tools/photos/galerie.sh CHEMIN/VERS/WebPro/assets/img
# Toujours vérifier le résultat à l’œil, visage par visage, avant de publier.
set -eu
src=${1:?"Usage : $0 DOSSIER_DES_ORIGINAUX (contenant portfolio/ et profile-img.jpg)"}
p="python3 tools/photos/preparer.py"
g=assets/images/gallery

# Dîner privé : tous les visages sont sous un sceau « identité privée » (décision de Carlos, 1er janvier 2027).
$p "$src/portfolio/BSc_Math.png" $g/BSc_Math.jpg \
  --sceau 0.0641,0.3688,0.0938 \
  --sceau 0.1969,0.3583,0.0906 \
  --sceau 0.2984,0.3563,0.0938 \
  --sceau 0.3828,0.4021,0.1000 \
  --sceau 0.4938,0.3333,0.1031 \
  --sceau 0.6125,0.4042,0.0969 \
  --sceau 0.7188,0.4250,0.1000 \
  --sceau 0.8938,0.3583,0.1281
$p "$src/portfolio/Cours_IUT.jpg" $g/Cours_IUT.jpg
$p "$src/portfolio/Exp_LaRochelle.png" $g/Exp_LaRochelle.jpg
$p "$src/portfolio/Exp_Maniz.png" $g/Exp_Maniz.jpg
# Au premier plan, en t-shirt blanc face à la religieuse : Carlos, visage laissé visible avec son accord (7 décembre 2026).
$p "$src/portfolio/Fest_Event.jpg" $g/Fest_Event.jpg \
  --flou 0.0879,0.0105,0.0449,0.0628 \
  --flou 0.1309,0,0.0371,0.0524 \
  --flou 0.4121,0,0.0469,0.0419 \
  --flou 0.498,0,0.0391,0.0419 \
  --flou 0.5352,0,0.0488,0.055 \
  --flou 0.5547,0.0916,0.0488,0.0851 \
  --flou 0.5957,0.0812,0.0508,0.0864 \
  --flou 0.6602,0,0.0469,0.0628 \
  --flou 0.8184,0.0393,0.0273,0.0419 \
  --flou 0.832,0.0681,0.0703,0.1126 \
  --sceau 0.3760,0.1767,0.1562
# Au centre, en t-shirt blanc : Carlos, visage laissé visible avec son accord (7 décembre 2026).
$p "$src/portfolio/Fest_Event2.jpg" $g/Fest_Event2.jpg \
  --flou 0.751,0,0.1172,0.1611 \
  --flou 0.4205,0.0448,0.0649,0.1064 \
  --flou 0.4791,0.0672,0.0669,0.1008 \
  --flou 0.6119,0,0.0335,0.0644 \
  --flou 0.1318,0,0.0418,0.0476 \
  --flou 0,0.12,0.1,0.17
$p "$src/portfolio/Fleurs.png" $g/Fleurs.jpg
$p "$src/portfolio/MSc_Sustent.png" $g/MSc_Sustent.jpg
# Au centre, en chemise noire : Carlos ; les quatre autres personnes sont sous un sceau (1er janvier 2027).
$p "$src/portfolio/MSc_Sustent2.png" $g/MSc_Sustent2.jpg \
  --sceau 0.1096,0.4897,0.1288 \
  --sceau 0.2750,0.3846,0.1327 \
  --sceau 0.5827,0.4436,0.1365 \
  --sceau 0.8433,0.3564,0.1538
$p "$src/portfolio/PhD_Sustent.jpg" $g/PhD_Sustent.jpg
$p "$src/portfolio/Sciences.jpg" $g/Sciences.jpg
$p "$src/portfolio/VI_Concurso.jpg" $g/VI_Concurso.jpg \
  --zone 0,0:0.6197,0:0.6197,0.0822:0.4648,0.0897:0.369,0.0897:0.3028,0.1047:0.2859,0.1196:0.2732,0.1776:0.2676,0.4897:0,0.4897 \
  --flou 0.5352,0.314,0.0592,0.0972 \
  --flou 0.5887,0.271,0.0789,0.1383 \
  --flou 0.6563,0.2804,0.062,0.0822 \
  --flou 0.6901,0.3178,0.0789,0.1234

# Portrait de l’accueil : affiché à 168 px dans un cercle, donc sans filigrane.
$p "$src/profile-img.jpg" assets/images/site/profile-img.jpg --sans-filigrane --cote-max 1200
