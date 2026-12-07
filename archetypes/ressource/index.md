---
# Fiche de ressource. Pour en créer une :
#   hugo new content --kind ressource content/fr/ressources/<nom-du-dossier>
# puis déposer les fichiers dans ce dossier, lancer tools/ressources/licence.py sur chaque PDF, puis tools/ressources/apercu.sh (voir README).
title: ""
date: {{ .Date }}
# Une ou deux phrases : sur la liste, en chapeau de la fiche, dans les moteurs de recherche.
description: ""
level: "3e"          # 6e, 5e, 4e, 3e, Cycle 4, 2de, 1re, Tle (voir « levels » dans ressources/_index.md)
topic: ""            # par exemple : Fonctions, Théorème de Thalès, Arithmétique
resourceType: ""     # par exemple : Activité, Cours, Exercices, Évaluation, Révisions du brevet
# Fichiers à télécharger, dans l’ordre d’affichage (fichiers de ce dossier).
# Jamais publiés : corrigés, versions enseignant, sources .tex.
files:
  - { file: "fiche.pdf", label: "Énoncé" }
  # - { file: "fiche_DYS.pdf", label: "Version aérée, pour les élèves dyslexiques" }
# Uniquement si la fiche reprend un contenu soumis à une autre licence.
# Exemple : un texte adapté de Wikipédia (CC BY-SA) doit rester en CC BY-SA.
# license:
#   name: "CC BY-SA 4.0"
#   url: "https://creativecommons.org/licenses/by-sa/4.0/"
#   deed: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr"
# credits:
#   - "Exercice 2 adapté de [titre de la source](https://…), licence …"
draft: true          # passer à false pour publier
---

Texte facultatif : objectifs, prérequis, déroulement en classe, conseils d’utilisation.
