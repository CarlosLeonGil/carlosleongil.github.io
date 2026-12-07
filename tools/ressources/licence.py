#!/usr/bin/env python3
"""Inscrit la licence dans un PDF de ressource ou de classe, sans le recompiler.

  1. Mention visible en bas à droite de chaque page, sur la ligne du pied de page :
     « © 2026 Carlos León · licence CC BY-NC-SA 4.0 », cliquable vers le texte de la licence.
     Le script vérifie qu'elle ne chevauche aucun texte de la page ; sinon il s'arrête sans rien écrire.
  2. Métadonnées : titre, auteur, langue, droits, et licence au format XMP (dc:rights,
     xmpRights:Marked et WebStatement, cc:license), lisibles par les logiciels et les moteurs.

Le fichier est modifié sur place ; relancer le script sur un PDF déjà marqué ne change rien
(pour changer la mention, repartir du PDF recompilé).
À faire avant tools/ressources/apercu.sh, pour que l'aperçu montre la page telle qu'elle est publiée.

Usage (pip install pypdf reportlab ; pdftotext de poppler requis) :
  python3 tools/ressources/licence.py FICHIER.pdf --titre "Les puissances – Cours"
Options : --annee (par défaut : année de création du PDF), --taille (corps en points ; par défaut
7,2 pt, 8,5 pt pour une version aérée *_DYS.pdf), --licence NOM URL_DU_TEXTE_FRANÇAIS URL_CANONIQUE
pour une autre licence (CC BY-SA 4.0 pour un contenu adapté de Wikipédia, par exemple).

Pour la durée : dans la source LaTeX, le paquet doclicense produit la même mention (voir README).
"""
import argparse
import datetime
import html
import io
import re
import subprocess
import sys

from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link
from pypdf.generic import BooleanObject, DictionaryObject, NameObject, StreamObject, TextStringObject
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas

AUTEUR = "Carlos León"
LICENCE = ("CC BY-NC-SA 4.0",
           "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr",
           "https://creativecommons.org/licenses/by-nc-sa/4.0/")
BASE_PIED = 22.7      # ligne de base du pied de page des documents actuels (points, depuis le bas)
GRIS = "#4a5468"      # gris d'encre du site
POLICE = "Helvetica"
MARQUE = "/LicenceInscrite"


def mots(pdf):
    """Boîtes des mots de chaque page (pdftotext -bbox), en coordonnées PDF (origine en bas à gauche)."""
    sortie = subprocess.run(["pdftotext", "-bbox", pdf, "-"], capture_output=True, text=True, check=True).stdout
    pages = []
    for bloc in sortie.split("<page ")[1:]:
        hauteur = float(re.search(r'height="([\d.]+)"', bloc).group(1))
        pages.append([(float(a), hauteur - float(d), float(c), hauteur - float(b))
                      for a, b, c, d in re.findall(
                          r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)"', bloc)])
    return pages


def xmp(titre, droits, licence, langue):
    e = html.escape
    return f"""<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
    xmlns:cc="http://creativecommons.org/ns#">
   <dc:title><rdf:Alt><rdf:li xml:lang="x-default">{e(titre)}</rdf:li></rdf:Alt></dc:title>
   <dc:creator><rdf:Seq><rdf:li>{e(AUTEUR)}</rdf:li></rdf:Seq></dc:creator>
   <dc:language><rdf:Bag><rdf:li>{e(langue)}</rdf:li></rdf:Bag></dc:language>
   <dc:rights><rdf:Alt><rdf:li xml:lang="x-default">{e(droits)}</rdf:li></rdf:Alt></dc:rights>
   <xmpRights:Marked>True</xmpRights:Marked>
   <xmpRights:WebStatement>{e(licence[1])}</xmpRights:WebStatement>
   <cc:license rdf:resource="{e(licence[2])}"/>
   <cc:attributionName>{e(AUTEUR)}</cc:attributionName>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>""".encode("utf-8")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("pdf")
    p.add_argument("--titre", required=True)
    p.add_argument("--annee", type=int)
    p.add_argument("--taille", type=float)
    p.add_argument("--langue", default="fr-FR")
    p.add_argument("--licence", nargs=3, metavar=("NOM", "URL_FR", "URL"), default=LICENCE)
    a = p.parse_args()

    lecteur = PdfReader(a.pdf)
    info = lecteur.metadata or {}
    if MARQUE in info:
        print(f"{a.pdf} : licence déjà inscrite, rien à faire (repartir du PDF recompilé pour la changer)")
        return

    annee = a.annee
    if not annee:
        m = re.match(r"D:(\d{4})", str(info.get("/CreationDate", "")))
        annee = int(m.group(1)) if m else datetime.date.today().year
    taille = a.taille or (8.5 if a.pdf.upper().endswith("_DYS.PDF") else 7.2)
    nom, url_fr, _ = a.licence
    textes = [f"© {annee} {AUTEUR} · licence {nom}", f"© {annee} {AUTEUR} · {nom}"]

    boites = mots(a.pdf)
    # Bord droit : celui de l'en-tête de la première page, sinon marge symétrique de la marge gauche.
    largeur = float(lecteur.pages[0].mediabox.width)
    hauteur = float(lecteur.pages[0].mediabox.height)
    entete = [b for b in boites[0] if b[3] > hauteur - 60]
    droite = max(b[2] for b in entete) if entete else largeur - 42.5

    def libre(texte):
        w = stringWidth(texte, POLICE, taille)
        r = (droite - w - 3, BASE_PIED - 0.25 * taille - 1, droite + 1, BASE_PIED + 0.75 * taille + 1)
        for page in boites:
            for (x0, y0, x1, y1) in page:
                if x0 < r[2] and x1 > r[0] and y0 < r[3] and y1 > r[1]:
                    return None
        return w

    for texte in textes:
        w = libre(texte)
        if w is not None:
            break
    else:
        sys.exit(f"{a.pdf} : pas de place libre en bas à droite ; ajouter la mention dans la source LaTeX.")

    tampon = io.BytesIO()
    c = canvas.Canvas(tampon, pagesize=(largeur, hauteur))
    c.setFillColor(HexColor(GRIS))
    c.setFont(POLICE, taille)
    c.drawRightString(droite, BASE_PIED, texte)
    c.save()
    calque = PdfReader(tampon).pages[0]

    ecrivain = PdfWriter(clone_from=lecteur)
    for i, page in enumerate(ecrivain.pages):
        page.merge_page(calque)
        page.compress_content_streams(level=9)  # la fusion décompresse le contenu de la page
        ecrivain.add_annotation(i, Link(rect=(droite - w, BASE_PIED - 0.25 * taille, droite, BASE_PIED + 0.75 * taille),
                                        url=url_fr))
    droits = f"© {annee} {AUTEUR}. Licence {nom} : {url_fr}"
    ecrivain.add_metadata({
        "/Title": a.titre,
        "/Author": AUTEUR,
        "/Subject": f"Document de mathématiques. {droits}",
        "/Keywords": f"mathématiques, licence {nom}",
        "/ModDate": datetime.datetime.now(datetime.timezone.utc).strftime("D:%Y%m%d%H%M%S+00'00'"),
        MARQUE: url_fr,
    })
    meta = StreamObject()
    meta.set_data(xmp(a.titre, droits, a.licence, a.langue))
    meta.update({NameObject("/Type"): NameObject("/Metadata"), NameObject("/Subtype"): NameObject("/XML")})
    racine = ecrivain._root_object
    racine[NameObject("/Metadata")] = ecrivain._add_object(meta)
    racine[NameObject("/Lang")] = TextStringObject(a.langue)
    # Les lecteurs PDF affichent le titre (et non le nom du fichier) dans la barre de titre.
    racine[NameObject("/ViewerPreferences")] = DictionaryObject({NameObject("/DisplayDocTitle"): BooleanObject(True)})
    ecrivain.compress_identical_objects()
    with open(a.pdf, "wb") as f:
        ecrivain.write(f)
    print(f"{a.pdf} : « {texte} » sur {len(ecrivain.pages)} page(s), métadonnées et XMP inscrits")


if __name__ == "__main__":
    main()
