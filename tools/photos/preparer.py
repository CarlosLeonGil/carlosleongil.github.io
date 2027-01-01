#!/usr/bin/env python3
"""Prépare une photo pour la galerie : version publique, la seule qui entre dans le dépôt.

Étapes, dans l'ordre :
  1. réduction à 1600 px de côté au plus (la plus grande taille affichée par le site) ;
  2. floutage des visages (--flou) et des zones (--zone) indiqués, puis sceaux « identité privée » (--sceau) ;
  3. filigrane « © Carlos León · carlosleongil.github.io » en bas à droite (sauf --sans-filigrane) ;
  4. enregistrement en JPEG sRGB **sans aucune métadonnée** (ni EXIF, ni GPS, ni XMP).

Les coordonnées sont des fractions de la largeur et de la hauteur de l'image (de 0 à 1),
pour rester valables quelle que soit la résolution de l'original :
  --flou x,y,l,h        rectangle (coin haut gauche, largeur, hauteur) : visage flouté dans une ellipse
  --zone x1,y1:x2,y2:…  polygone flouté en entier (foule d'arrière-plan, par exemple)
  --sceau x,y,d         sceau opaque : centre du visage, diamètre en fraction de la largeur (dessin : tools/photos/sceau/)

Usage (depuis la racine du dépôt, Pillow requis : pip install pillow) :
  python3 tools/photos/preparer.py ORIGINAL.jpg assets/images/gallery/Nom.jpg [--flou …] [--zone …]
Les commandes utilisées pour la galerie actuelle sont dans tools/photos/galerie.sh.
Les originaux restent chez Carlos, hors du dépôt (qui est public).
"""
import argparse
import io
import pathlib

from PIL import Image, ImageCms, ImageDraw, ImageFilter, ImageFont, ImageOps

RACINE = pathlib.Path(__file__).resolve().parents[2]
POLICE = RACINE / "static/fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2"
COTE_MAX = 1600
LIGNES = ("© Carlos León", "carlosleongil.github.io")


def fractions(texte, n):
    valeurs = [float(v) for v in texte.split(",")]
    if len(valeurs) != n or not all(0 <= v <= 1 for v in valeurs):
        raise argparse.ArgumentTypeError(f"{n} fractions entre 0 et 1 attendues : {texte}")
    return valeurs


def en_srgb(im):
    """Convertit en sRGB si l'image porte un profil ICC, puis retire ce profil."""
    icc = im.info.get("icc_profile")
    im = im.convert("RGB")
    if icc:
        try:
            src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
            im = ImageCms.profileToProfile(im, src, ImageCms.createProfile("sRGB"), outputMode="RGB")
        except (ImageCms.PyCMSError, OSError):
            pass
    return im


def flouter(im, masque, rayon):
    """Remplace par une version très floue les pixels couverts par le masque (bords adoucis)."""
    flou = im.filter(ImageFilter.GaussianBlur(rayon))
    masque = masque.filter(ImageFilter.GaussianBlur(max(1.0, rayon / 6)))
    return Image.composite(flou, im, masque)


def flouter_visage(im, x, y, l, h):
    W, H = im.size
    x, y, l, h = x * W, y * H, l * W, h * H
    marge = 0.12
    boite = [x - marge * l, y - marge * h, x + (1 + marge) * l, y + (1 + marge) * h]
    masque = Image.new("L", im.size, 0)
    ImageDraw.Draw(masque).ellipse(boite, fill=255)
    # Rayon proportionnel à la taille du visage : les traits deviennent illisibles.
    return flouter(im, masque, max(4.0, 0.22 * max(l, h)))


def flouter_zone(im, points):
    W, H = im.size
    masque = Image.new("L", im.size, 0)
    ImageDraw.Draw(masque).polygon([(px * W, py * H) for px, py in points], fill=255)
    return flouter(im, masque, max(5.0, 0.009 * max(W, H)))


def sceller(im, x, y, d):
    """Cache un visage sous un sceau opaque ; sous 130 px, la version sans texte, plus lisible."""
    W, H = im.size
    cote = round(d * W)
    fichier = "grand" if cote >= 130 else "petit"
    sceau = Image.open(RACINE / f"tools/photos/sceau/{fichier}.png").resize((cote, cote), Image.Resampling.LANCZOS)
    im = im.copy()
    im.paste(sceau, (round(x * W - cote / 2), round(y * H - cote / 2)), sceau)
    return im


def filigrane(im):
    """Deux lignes alignées à droite, blanches, avec une ombre douce pour rester lisibles sur fond clair."""
    W, H = im.size
    taille = max(13, min(34, round(0.021 * W)))
    polices = []
    for t in (taille, round(0.78 * taille)):
        f = ImageFont.truetype(str(POLICE), t)
        f.set_variation_by_axes([600])
        polices.append(f)
    marge = round(0.022 * W)
    interligne = round(0.25 * taille)
    hauteurs = [f.getbbox(txt)[3] for f, txt in zip(polices, LIGNES)]
    y = H - marge - sum(hauteurs) - interligne
    calque = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ombre = Image.new("RGBA", im.size, (0, 0, 0, 0))
    dc, do = ImageDraw.Draw(calque), ImageDraw.Draw(ombre)
    for f, txt, hl in zip(polices, LIGNES, hauteurs):
        x = W - marge - f.getlength(txt)
        do.text((x + 1, y + 1), txt, font=f, fill=(0, 0, 0, 200), stroke_width=1, stroke_fill=(0, 0, 0, 200))
        dc.text((x, y), txt, font=f, fill=(255, 255, 255, 220))
        y += hl + interligne
    ombre = ombre.filter(ImageFilter.GaussianBlur(max(1.0, taille / 14)))
    fond = im.convert("RGBA")
    return Image.alpha_composite(Image.alpha_composite(fond, ombre), calque).convert("RGB")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("original")
    p.add_argument("sortie")
    p.add_argument("--flou", action="append", default=[], type=lambda t: fractions(t, 4))
    p.add_argument("--zone", action="append", default=[],
                   type=lambda t: [fractions(pt, 2) for pt in t.split(":")])
    p.add_argument("--sceau", action="append", default=[], type=lambda t: fractions(t, 3))
    p.add_argument("--sans-filigrane", action="store_true", help="portrait, par exemple")
    p.add_argument("--cote-max", type=int, default=COTE_MAX)
    a = p.parse_args()

    im = ImageOps.exif_transpose(Image.open(a.original))  # applique l'orientation EXIF avant de la perdre
    im = en_srgb(im)
    if max(im.size) > a.cote_max:
        im.thumbnail((a.cote_max, a.cote_max), Image.Resampling.LANCZOS)
    for zone in a.zone:
        im = flouter_zone(im, zone)
    for visage in a.flou:
        im = flouter_visage(im, *visage)
    for sceau in a.sceau:
        im = sceller(im, *sceau)
    if not a.sans_filigrane:
        im = filigrane(im)
    # Image neuve : aucune métadonnée de l'original n'est recopiée.
    propre = Image.new("RGB", im.size)
    propre.paste(im)
    propre.save(a.sortie, "JPEG", quality=88, optimize=True, progressive=True, subsampling="4:2:0")
    print(f"{a.sortie} : {propre.width} × {propre.height}, {len(a.flou)} visage(s) et {len(a.zone)} zone(s) floutés, {len(a.sceau)} sceau(x)")


if __name__ == "__main__":
    main()
