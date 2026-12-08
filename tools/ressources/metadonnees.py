#!/usr/bin/env python3
"""Corrige les métadonnées d'un PDF publié, sans toucher à son contenu ni le recompiler.

Écrit le titre, l'auteur et le sujet (dictionnaire Info), la langue du document (/Lang) et
demande aux lecteurs d'afficher le titre plutôt que le nom du fichier (DisplayDocTitle).
Les PDF compilés avec LaTeX gardent souvent des restes de mise en page dans ces champs
(« Carlos León 10pt », « [width=0.3]escudoUN.png… ») : c'est ce titre qui s'affiche dans
l'onglet du navigateur à l'ouverture.

La modification est une mise à jour incrémentale : les octets d'origine restent identiques et
les objets modifiés sont ajoutés à la fin du fichier ; les pages ne changent pas.
Pour les documents de classe et de Ressources, utiliser plutôt licence.py, qui inscrit aussi la licence.

Usage (pip install pypdf) :
  python3 tools/ressources/metadonnees.py FICHIER.pdf --titre "Titre" --langue fr-FR [--auteur "Nom"]
Options : --auteur "" retire l'auteur ; --sujet "…" (--sujet "" le retire) ; --sans-mots-cles retire
les mots-clés. Un champ non demandé reste tel quel.
"""
import argparse
import os
import tempfile

from pypdf import PdfReader, PdfWriter
from pypdf.generic import BooleanObject, DictionaryObject, NameObject, TextStringObject


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("pdf")
    p.add_argument("--titre", required=True)
    p.add_argument("--langue", required=True, help="code BCP 47 : fr-FR, es, en…")
    p.add_argument("--auteur")
    p.add_argument("--sujet")
    p.add_argument("--sans-mots-cles", action="store_true")
    a = p.parse_args()

    ecrivain = PdfWriter(a.pdf, incremental=True)
    info = ecrivain._info.get_object() if ecrivain._info is not None else None
    if info is None:
        ecrivain.add_metadata({"/Title": a.titre})
        info = ecrivain._info.get_object()

    def regler(cle, valeur):
        if valeur is None:
            return
        if valeur == "":
            info.pop(NameObject(cle), None)
        else:
            info[NameObject(cle)] = TextStringObject(valeur)

    regler("/Title", a.titre)
    regler("/Author", a.auteur)
    regler("/Subject", a.sujet)
    if a.sans_mots_cles:
        info.pop(NameObject("/Keywords"), None)

    racine = ecrivain._root_object
    racine[NameObject("/Lang")] = TextStringObject(a.langue)
    preferences = racine.get("/ViewerPreferences")
    preferences = preferences.get_object() if preferences is not None else DictionaryObject()
    preferences[NameObject("/DisplayDocTitle")] = BooleanObject(True)
    racine[NameObject("/ViewerPreferences")] = preferences

    dossier = os.path.dirname(os.path.abspath(a.pdf))
    with tempfile.NamedTemporaryFile(dir=dossier, suffix=".pdf", delete=False) as tmp:
        ecrivain.write(tmp)
    os.replace(tmp.name, a.pdf)

    lu = PdfReader(a.pdf).metadata
    print(f"{a.pdf} : titre « {lu.title} », auteur « {lu.author or ''} », langue {a.langue}")


if __name__ == "__main__":
    main()
