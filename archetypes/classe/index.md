---
# Fiche d’un espace de classe : l’activité, le cours ou les exercices d’un chapitre. Pour en créer une :
#   hugo new content --kind classe content/fr/classes/2026-2027-maths-3e/<activites|cours|exercices>/<chapitre>
# puis déposer les PDF des élèves dans ce dossier, lancer tools/ressources/licence.py sur chacun, puis tools/ressources/apercu.sh (voir README).
# Jamais publiés : corrigés, versions enseignant, sources .tex.
title: ""
date: {{ .Date }}    # date de mise en ligne : une date future cache la fiche jusqu’à la publication suivant cette date
chapter: ""          # identifiant du chapitre, déclaré dans la liste « chapters » de l’espace de classe (_index.md)
# Une ou deux phrases : en chapeau de la fiche, dans Ressources et dans les moteurs de recherche.
description: ""
level: "3e"
topic: ""            # par exemple : Puissances, Théorème de Thalès
resourceType: ""     # Activité d’introduction, Cours ou Exercices d’entraînement
# duration: "2 séances"   # activités : durée indicative
# workMode: "en groupe"   # activité en groupe (ou « seul ou en groupe ») : la fiche s’adresse alors à « vous »
objectives:          # complètent le titre de l’encadré de la rubrique (« Ce que tu vas découvrir »… ; « vous » si workMode)
  - ""
prerequisites: ""    # complète « Pour bien démarrer : »
# PDF de ce dossier, dans l’ordre d’affichage ; note facultative (nombre de pages…).
# Le format et le poids sont calculés ; la construction échoue si un fichier manque.
files:
  # - { file: "Thales_1_Activite.pdf", label: "Version de la classe", note: "4 pages" }
  # - { file: "Thales_1_Activite_DYS.pdf", label: "Version aérée, pour les élèves dyslexiques", note: "6 pages" }
# Sources d’inspiration, citées en bas de la fiche (Markdown accepté).
# credits:
#   - "Cours inspiré de celui de … ([site](https://…))."
draft: true          # passer à false pour publier
---

## Au sommaire

I. Première partie
: ce qu’on y apprend, en une ligne.
