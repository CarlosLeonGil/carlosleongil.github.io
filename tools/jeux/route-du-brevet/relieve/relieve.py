#!/usr/bin/env python3
"""Relief réel de la Colombie pour l'univers « Colombia » de Ruta Saber 9.

Écrit assets/jeux/route-du-brevet/editions/co/colombia/relieve.js à partir de deux sources ouvertes :
  - altitudes : Terrain Tiles, format terrarium, AWS Open Data (s3.amazonaws.com/elevation-tiles-prod ; en Colombie :
    SRTM, GMTED2010, ETOPO1 ; mentions : github.com/tilezen/joerd/blob/master/docs/attribution.md) ;
  - côtes, frontières, départements, fleuves, routes : Natural Earth 5.1.2, domaine public (github.com/nvkelso/natural-earth-vector).

Usage, depuis la racine du dépôt (environ une minute une fois les sources téléchargées, 140 Mo) :
  python3 -m venv /tmp/relieve && /tmp/relieve/bin/pip install numpy scipy shapely contourpy pillow
  /tmp/relieve/bin/python tools/jeux/route-du-brevet/relieve/relieve.py [--cache DOSSIER] [--verifie]
--verifie compare le résultat au fichier du dépôt sans l'écrire. Même sources, mêmes bibliothèques : même fichier, octet pour octet
(écrit avec numpy 2.6.0, scipy 1.18.1, shapely 2.2.0, contourpy 1.4.0, pillow 13.0.0).

Ajouter une région : une entrée dans REGIONS, puis son cadrage dans CUADROS et ses lieux dans SITIOS (mapa.js) ; un parcours par la route : RUTAS.
"""
import argparse, heapq, json, math, os, pathlib, sys, tempfile, urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from contourpy import FillType, contour_generator
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import unary_union

RACINE = pathlib.Path(__file__).resolve().parents[4]
SORTIE = RACINE / 'assets/jeux/route-du-brevet/editions/co/colombia/relieve.js'
TUILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png'
NATURAL_EARTH = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/{}.geojson'
CACHE = None
TERRE = 6371000                                   # rayon de la Terre, en mètres
PISOS = (800, 1800, 2800, 3500, 4500)             # pisos térmicos de Caldas, seuils de l'IDEAM (nota técnica IDEAM-2025-003)


# ---------- Sources ----------
def telecharge(url, chemin):
    if not chemin.exists():
        chemin.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(url, timeout=120) as r:
            donnees = r.read()
        chemin.write_bytes(donnees)
    return chemin


def natural_earth(nom):
    return json.loads(telecharge(NATURAL_EARTH.format(nom), CACHE / f'{nom}.geojson').read_text(encoding='utf-8'))['features']


def altitudes(z, lon0, lon1, lat0, lat1, pas):
    """Altitudes en mètres (négatives en mer) sur une grille régulière en longitude et latitude, le nord en haut."""
    n = 2 ** z
    X = lambda l: (l + 180) / 360 * n
    Y = lambda a: (1 - math.asinh(math.tan(math.radians(a))) / math.pi) / 2 * n
    x0, x1, y0, y1 = int(X(lon0)), int(X(lon1)), int(Y(lat1)), int(Y(lat0))
    cases = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(12) as e:
        list(e.map(lambda c: telecharge(TUILES.format(z, *c), CACHE / f'tiles/{z}_{c[0]}_{c[1]}.png'), cases))
    M = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for x, y in cases:
        a = np.asarray(Image.open(CACHE / f'tiles/{z}_{x}_{y}.png').convert('RGB')).astype(np.float32)
        M[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    lons, lats = np.arange(lon0, lon1 + 1e-9, pas), np.arange(lat1, lat0 - 1e-9, -pas)
    cx, cy = (X(lons) - x0) * 256 - .5, np.array([(Y(a) - y0) * 256 - .5 for a in lats])
    gy, gx = np.meshgrid(cy, cx, indexing='ij')
    return lons, lats, map_coordinates(M, [gy, gx], order=1, mode='nearest')


def niveau(lons, lats, Z, bas, haut=1e9):
    """Polygones de { bas <= Z < haut }."""
    pts, offs = contour_generator(lons, lats, Z, fill_type=FillType.OuterOffset).filled(bas, haut)
    P = []
    for p, o in zip(pts, offs):
        r = [p[o[i]:o[i + 1]] for i in range(len(o) - 1)]
        q = Polygon(r[0], [h for h in r[1:] if len(h) > 3])
        P.append(q if q.is_valid else q.buffer(0))
    return unary_union(P)


# ---------- Codage : un anneau est une suite de caractères, décodée par puntos (mapa.js) ----------
ALF = ''.join(chr(c) for c in range(35, 127) if c not in (39, 60, 92, 96))
B, D = len(ALF), len(ALF) // 2
assert B == 88


def code_anneau(pts):
    """Premier point absolu, deux caractères par coordonnée ; puis des écarts d'un caractère, de -44 à 43."""
    (x, y), out = pts[0], []
    for v in (x, y):
        assert 0 <= v < B * B, (x, y)
        out.append(ALF[v // B] + ALF[v % B])
    for X, Y in pts[1:]:
        dx, dy = X - x, Y - y
        n = max(1, math.ceil(max(abs(dx), abs(dy)) / 43))
        px, py = x, y
        for i in range(1, n + 1):
            nx, ny = round(x + (X - x) * i / n) if i < n else X, round(y + (Y - y) * i / n) if i < n else Y
            out.append(ALF[nx - px + D] + ALF[ny - py + D])
            px, py = nx, ny
        x, y = X, Y
    return ''.join(out)


def morceaux(g, genre):
    if g.is_empty:
        return []
    if isinstance(g, genre):
        return [g]
    return [p for h in getattr(g, 'geoms', []) for p in morceaux(h, genre)]


class Feuilles:
    """Couches d'une carte ; u : unités par degré ; (lon, lat) : coin nord-ouest."""

    def __init__(self, u, lon, lat):
        self.u, self.lon, self.lat, self.capas = u, lon, lat, {}

    def entiers(self, coords, ferme):
        r = []
        for c in coords:
            p = (round((c[0] - self.lon) * self.u), round((self.lat - c[1]) * self.u))
            if not r or p != r[-1]:
                r.append(p)
        if ferme and len(r) > 1 and r[0] == r[-1]:
            r.pop()
        return r

    def met(self, nom, g, tol=None, aire=0, ferme=True):
        """tol : simplification, en degrés ; aire : les anneaux plus petits, en unités carrées, sont oubliés."""
        if tol:
            g = g.simplify(tol, preserve_topology=True)
        if ferme:
            anneaux = [a for p in morceaux(g, Polygon) for a in [p.exterior, *p.interiors] if abs(Polygon(a).area) * self.u ** 2 >= aire]
        else:
            anneaux = morceaux(g, LineString)
        E = [self.entiers(a.coords, ferme) for a in anneaux]
        self.capas[nom] = ' '.join(code_anneau(e) for e in E if len(e) >= (3 if ferme else 2))


# ---------- Cartes ----------
def frontieres():
    pays = natural_earth('ne_10m_admin_0_countries')
    col = shape(next(f['geometry'] for f in pays if f['properties']['ADM0_A3'] == 'COL')).buffer(0)
    parties = morceaux(col, Polygon)
    continent = max(parties, key=lambda p: p.area)
    return pays, continent, [p for p in parties if p.area < continent.area / 2]


def terres(pays, cadre, bord, mini):
    """Terres émergées du cadre, sans les lacs ; bord comble les fentes entre deux pays, mini oublie les îlots."""
    G = [shape(f['geometry']).buffer(0).intersection(cadre) for f in pays if shape(f['geometry']).intersects(cadre)]
    g = unary_union([p for p in morceaux(unary_union([g.buffer(bord) for g in G]), Polygon) if p.area > mini])
    return unary_union([Polygon(p.exterior) for p in morceaux(g, Polygon)])


def carte_pais():
    F, cadre = Feuilles(80, -100., 24.), box(-97, -15, -51, 23)
    pays, col, islas = frontieres()
    terre = terres(pays, cadre, .004, .02)
    F.met('tierra', terre, .035, 60)
    F.met('colombia', col, .012)
    F.met('islas', unary_union([p.buffer(.03) for p in islas]))
    dep = {f['properties']['name']: shape(f['geometry']).buffer(0) for f in natural_earth('ne_10m_admin_1_states_provinces') if f['properties'].get('adm0_a3') == 'COL'}
    bord = col.buffer(.05)
    for nom, D_ in {'orinoquia': ['Arauca', 'Casanare', 'Meta', 'Vichada'], 'amazonia': ['Putumayo', 'Caquetá', 'Guaviare', 'Guainía', 'Vaupés', 'Amazonas'],
                    'caribe': ['La Guajira', 'Magdalena', 'Cesar', 'Atlántico', 'Bolívar', 'Sucre', 'Córdoba']}.items():
        F.met(nom, unary_union([dep[d] for d in D_]).buffer(.02).intersection(bord), .02)
    # Pacífico : les terres à l'ouest de la cordillera Occidental.
    ouest = Polygon([(-80, .6), (-77.9, .9), (-77.6, 1.6), (-77, 2.6), (-76.6, 3.6), (-76.2, 4.6), (-76, 5.6), (-76.3, 6.6), (-76.5, 7.3), (-76.55, 8.05), (-77, 8.9), (-80, 9)])
    F.met('pacifico', ouest.intersection(bord), .02)
    lons, lats, Z = altitudes(6, -83, -64, -6, 15, .02)
    for h, flou, tol, aire in ((300, 1.6, .02, 60), (800, 1.6, .012, 18), (1800, 1.6, .012, 14), (2800, 1.6, .012, 12), (3500, 1.1, .012, 8), (4500, .6, .012, 1)):
        g = niveau(lons, lats, gaussian_filter(Z, flou), h).intersection(col)
        F.met(f'h{h}', g.buffer(.05).buffer(-.05) if h == 300 else g, tol, aire)
    lons, lats, Z = altitudes(6, -97, -51, -15, 23, .05)
    fonds, mer = gaussian_filter(Z, 2.2), cadre.difference(terre.buffer(-.1))
    for h in (200, 1500, 3000):
        F.met(f'p{h}', niveau(lons, lats, -fonds, h).intersection(mer), .05, 500)
    rios = [shape(f['geometry']) for f in natural_earth('ne_10m_rivers_lake_centerlines') if f['geometry']]
    F.met('rios', unary_union([g for g in rios if g.intersects(col)]).intersection(col.buffer(.03)), .014, ferme=False)
    return F


# cadre : ouest, sud, est, nord ; rios : noms de Natural Earth, dans l'ordre des couches ; niveaux : (altitude, aire minimale d'un anneau) ; tol : simplification.
REGIONS = {
    'aleatorio': {'u': 360, 'lon': -82., 'lat': 10.6, 'cadre': (-81.9, 3.4, -71.9, 10.55), 'grille': (-81.95, -71.95, 3.35, 10.6), 'rios': ('Atrato', 'Cauca', 'Magdalena')},
    # Les Andes : seulement les altitudes (montes), dans un cadre plus petit que l'écran ; le relief du pays continue autour (mapa.js).
    'numerico': {'montes': True, 'u': 300, 'lon': -79.4, 'lat': 9., 'cadre': (-79.3, -.7, -68.6, 8.9), 'grille': (-79.35, -68.55, -.75, 8.95), 'rios': ('Cauca', 'Magdalena'), 'niveaux': ((300, 200), (800, 150), (1800, 100), (2800, 60), (3500, 30), (4500, 5)), 'tol': .0075},
}


def carte_region(r):
    F, cadre = Feuilles(r['u'], r['lon'], r['lat']), box(*r['cadre'])
    pays, col, _ = frontieres()
    terre, ici = terres(pays, cadre, .002, .0004), col.intersection(cadre)
    if not r.get('montes'):
        F.met('tierra', terre, .008, 30)
        F.met('colombia', ici, .004)
    lons, lats, Z = altitudes(8, *r['grille'], .008)
    doux = gaussian_filter(Z, 1.5)
    for h, aire in r.get('niveaux', ((100, 260), (300, 160), (800, 120), (1800, 90), (2800, 70), (3500, 40), (4500, 6))):
        g = niveau(lons, lats, doux if h < 4000 else gaussian_filter(Z, .8), h).intersection(ici)
        F.met(f'h{h}', g.buffer(.012).buffer(-.012) if h < 800 else g, r.get('tol', .0055), aire)
    fonds, mer = gaussian_filter(Z, 6), cadre.difference(terre.buffer(-.03))
    for h in () if r.get('montes') else (100, 1000, 2500):
        F.met(f'p{h}', niveau(lons, lats, -fonds, h).intersection(mer), .02, 900)
    rios = {}
    for f in natural_earth('ne_10m_rivers_lake_centerlines'):
        if f['geometry'] and f['properties'].get('name') in r['rios']:
            rios.setdefault(f['properties']['name'], []).append(shape(f['geometry']).intersection(cadre))
    for n in rios:
        F.met(n.lower(), unary_union(rios[n]), .004, ferme=False)
    return F


# ---------- Parcours par la route ----------
# Pour chaque étape, des points de passage (longitude, latitude), presque tous des villes. Entre deux points : le plus court chemin sur le réseau de
# Natural Earth ; après « - », une ligne droite, là où le réseau n'a pas la route. Le parcours des Andes part de Medellín.
RUTAS = {'numerico': {
    'reales': [(-75.5658, 6.2476), '-', (-75.4431, 6.2787), '-', (-75.336, 6.1735), '-', (-75.18, 6.22)],
    'proporcion': [(-75.18, 6.22), '-', (-75.336, 6.1735), '-', (-75.429, 6.0307), '-', (-75.566, 5.874), '-', (-75.606, 5.745), (-75.6036, 4.9825), (-75.6961, 4.8133), '-', (-75.5708, 4.6372), '-', (-75.49, 4.64)],
    'lineal': [(-75.49, 4.64), '-', (-75.5708, 4.6372), '-', (-75.6961, 4.8133), (-75.6036, 4.9825), (-75.5174, 5.0689), (-75.33, 5.05)],
    'cientifica': [(-75.33, 5.05), (-75.0361, 5.1528), (-74.8947, 5.1989), (-75.2322, 4.4389), (-74.8843, 4.1492), (-75.095, 3.6233), (-75.2, 3.3), '-', (-75.17, 3.23)],
    'ecuaciones': [(-75.17, 3.23), '-', (-75.2, 3.3), (-75.095, 3.6233), (-74.8061, 4.3009), (-74.3638, 4.3439), (-74.2168, 4.5794), '-', (-74.3, 4.575)],
    'sistemas': [(-74.3, 4.575), '-', (-74.2168, 4.5794), (-74.0817, 4.6097), (-73.7972, 5.0445), '-', (-73.78, 4.98)],
    'exponencial': [(-73.78, 4.98), '-', (-73.7972, 5.0445), '-', (-73.878, 5.067), '-', (-73.8145, 5.3073), (-73.75, 5.47)],
    'cuadratica': [(-73.75, 5.47), (-73.82, 5.6187), '-', (-73.763, 5.698), '-', (-73.678, 5.878), '-', (-73.6153, 5.9316), (-73.2603, 6.4686), (-73.1345, 6.5553), (-73.0178, 6.6944), (-73., 6.79)],
    'defi': [(-73., 6.79), '-', (-72.99, 6.823), '-', (-72.99, 6.885), '-', (-72.848, 6.811), '-', (-72.7325, 6.6988), (-72.6956, 6.5294), '-', (-72.46, 6.443), '-', (-72.4106, 6.4622), '-', (-72.33, 6.41)],
}}


def reseau(cadre, colle=.035):
    """Graphe des routes ; un bout de tronçon proche d'une autre route lui est relié (colle, en degrés)."""
    G, bouts = {}, []

    def lie(a, b):
        G.setdefault(a, {})[b] = G.setdefault(b, {})[a] = math.hypot(a[0] - b[0], a[1] - b[1])
    for f in natural_earth('ne_10m_roads'):
        for h in morceaux(shape(f['geometry']), LineString) if f['geometry'] else []:
            if h.intersects(cadre):
                P = [(round(x, 4), round(y, 4)) for x, y in h.segmentize(.02).coords]
                for a, b in zip(P, P[1:]):
                    if a != b:
                        lie(a, b)
                bouts += [P[0], P[-1]]
    T = np.array(sorted(G))
    for b in bouts:
        d = np.hypot(T[:, 0] - b[0], T[:, 1] - b[1])
        for i in np.argsort(d, kind='stable')[:12]:
            if 0 < d[i] < colle:
                lie(b, tuple(T[i]))
    return G, T


def chemin(G, T, a, b):
    s, t = (tuple(T[np.argmin(np.hypot(T[:, 0] - p[0], T[:, 1] - p[1]))]) for p in (a, b))
    D_, avant, tas = {s: 0}, {}, [(0, s)]
    while tas:
        d, n = heapq.heappop(tas)
        if n == t:
            break
        for m, w in G[n].items():
            if d + w < D_.get(m, 1e9):
                D_[m], avant[m] = d + w, n
                heapq.heappush(tas, (d + w, m))
    r = [t]
    while r[-1] != s:
        r.append(avant[r[-1]])
    return r[::-1]


def parcours(etapes, r):
    """Tracé de chaque étape, codé comme les reliefs de la région, et altitude des points de passage : [kilomètres depuis le départ, mètres]."""
    P = [p for L in etapes.values() for p in L if p != '-']
    O, S, E, N = min(p[0] for p in P) - .4, min(p[1] for p in P) - .4, max(p[0] for p in P) + .4, max(p[1] for p in P) + .4
    G, T = reseau(box(O, S, E, N))
    lons, lats, Z = altitudes(10, O, E, S, N, .002)
    alt = lambda p: float(map_coordinates(Z, [[(lats[0] - p[1]) / .002], [(p[0] - lons[0]) / .002]], order=1)[0])
    long = lambda L: sum(math.hypot((a[0] - b[0]) * math.cos(math.radians(a[1])), a[1] - b[1]) * 111.2 for a, b in zip(L, L[1:]))
    F, km, profil, rangs = Feuilles(r['u'], r['lon'], r['lat']), 0, [], []
    for nom, L in etapes.items():
        trace, direct = [L[0]], False
        if not profil:
            profil.append((0, round(alt(L[0]))))
        for p in L[1:]:
            if p == '-':
                direct = True
                continue
            morceau = [trace[-1], p] if direct else [trace[-1], *chemin(G, T, trace[-1], p), p]
            km, direct = km + long(morceau), False
            trace += morceau[1:]
            profil.append((round(km), round(alt(p))))
        F.met(nom, LineString(trace), .005, ferme=False)
        rangs.append(len(profil) - 1)
    return F.capas, profil, rangs


# ---------- Lignes de crête vues d'un point du pays ----------
# z : niveau des tuiles ; boite : ouest, est, sud, nord (à défaut, tout ce que l'œil peut voir) ; ojo : longitude et latitude de l'œil, alt : son altitude ; az : direction du regard, semi :
# demi-angle, en degrés ; bandas : distances en mètres, une ligne de crête par bande ; desde : première bande dessinée ; pas : en mètres.
PANORAMAS = {
    'pacifico': dict(z=9, boite=(-78.55, -75.25, 4.65, 9.15), ojo=(-77.75, 6.25), alt=15, az=90, semi=35, bandas=[(6e3, 25e3), (25e3, 60e3), (60e3, 150e3)], desde=1),
    'andes': dict(z=10, boite=(-76.08, -74.92, 4.05, 5.55), ojo=(-75.93, 4.80), alt=1300, az=90, semi=32, bandas=[(6e3, 18e3), (18e3, 38e3), (38e3, 60e3), (60e3, 85e3)]),
    'sierra': dict(z=9, boite=(-74.88, -72.62, 10.25, 11.58), ojo=(-73.72, 11.52), alt=10, az=180, semi=36, bandas=[(24e3, 45e3), (45e3, 64e3), (64e3, 85e3), (85e3, 110e3)]),
    'mavecure': dict(z=11, boite=(-68.28, -67.62, 3.22, 3.78), ojo=(-68.02, 3.52), alt=110, az=150, semi=30, bandas=[(500, 3e3), (3e3, 6e3), (6e3, 12e3), (12e3, 25e3)], pas=40),
    'darien': dict(z=9, boite=(-78.55, -75.25, 4.65, 9.15), ojo=(-77.2, 8.62), alt=15, az=215, semi=33, bandas=[(6e3, 25e3), (25e3, 60e3)]),
    'citara': dict(z=9, boite=(-76.7, -75.42, 4.72, 6.4), ojo=(-76.541, 5.498), alt=70, az=90, semi=38, bandas=[(6e3, 20e3), (20e3, 38e3), (38e3, 58e3), (58e3, 90e3)]),
    # Les neuf lieux des Andes. Letras : le Nevado del Ruiz ; Tequendama : les nevados del Tolima et del Ruiz, au-delà du Magdalena ; Cocuy : la ligne des neiges.
    'penol': dict(z=10, ojo=(-75.16, 6.23), alt=1950, az=285, semi=35, bandas=[(5e3, 14e3), (14e3, 30e3), (30e3, 60e3)]),
    'cocora': dict(z=10, ojo=(-75.53, 4.652), alt=2150, az=180, semi=36, bandas=[(2e3, 5e3), (5e3, 10e3), (10e3, 30e3)]),
    'letras': dict(z=10, ojo=(-75.33, 5.05), alt=3680, az=196, semi=30, bandas=[(1.5e3, 5e3), (5e3, 12e3), (12e3, 20e3)]),
    'tatacoa': dict(z=9, ojo=(-75.17, 3.23), alt=440, az=252, semi=34, bandas=[(14e3, 35e3), (35e3, 65e3), (65e3, 115e3)]),
    'tequendama': dict(z=10, ojo=(-74.295, 4.575), alt=2450, az=285, semi=34, bandas=[(4e3, 12e3), (12e3, 40e3), (40e3, 120e3)]),
    'guatavita': dict(z=10, ojo=(-73.775, 4.977), alt=3000, az=110, semi=34, bandas=[(1.2e3, 4e3), (4e3, 10e3), (10e3, 20e3)]),
    'fuquene': dict(z=10, ojo=(-73.78, 5.45), alt=2545, az=70, semi=34, bandas=[(7e3, 14e3), (14e3, 26e3), (26e3, 50e3)]),
    'chicamocha': dict(z=10, ojo=(-73., 6.79), alt=1500, az=100, semi=36, bandas=[(4e3, 9e3), (9e3, 20e3), (20e3, 45e3)]),
    'cocuy': dict(z=10, ojo=(-72.41, 6.46), alt=3600, az=80, semi=34, bandas=[(1.2e3, 4e3), (4e3, 8e3), (8e3, 25e3)]),
}


def alrededor(ojo, az, semi, d):
    """Boîte qui contient tout ce qu'on voit jusqu'à la distance d (en mètres)."""
    a, la = np.radians(np.linspace(az - semi, az + semi, 31)), math.degrees(d / TERRE)
    x = np.append(ojo[0] + la / math.cos(math.radians(ojo[1])) * np.sin(a), ojo[0])
    y = np.append(ojo[1] + la * np.cos(a), ojo[1])
    return tuple(round(float(v), 2) for v in (x.min() - .03, x.max() + .03, y.min() - .03, y.max() + .03))


def panorama(z, ojo, alt, az, semi, bandas, boite=None, desde=0, n=220, pas=150):
    """Pour chaque direction, la plus grande pente (h - courbure) / distance ; la réfraction ordinaire enlève 13 % de la courbure."""
    o, e, s, nord = boite or alrededor(ojo, az, semi, bandas[-1][1])
    maille = .0025
    _, _, Z = altitudes(z, o, e, s, nord, maille)
    A, crêtes = np.radians(np.linspace(az - semi, az + semi, n)), []
    for d0, d1 in bandas[desde:]:
        D_, AA = np.meshgrid(np.arange(d0, d1, pas), A)
        la = ojo[1] + np.degrees(D_ * np.cos(AA) / TERRE)
        lo = ojo[0] + np.degrees(D_ * np.sin(AA) / (TERRE * math.cos(math.radians(ojo[1]))))
        h = map_coordinates(Z, [(nord - la) / maille, (lo - o) / maille], order=1, mode='constant', cval=0) - alt - D_ ** 2 / (2 * TERRE) * .87
        crêtes.append((h / D_).max(axis=1))
    haut, out = max(a[:-3].max() for a in crêtes), []
    for a in crêtes:
        b = gaussian_filter1d(np.clip(a[:-3], 0, None), .6)
        x = np.interp(np.linspace(0, len(b) - 1, 121), np.arange(len(b)), b)
        out.append(''.join(ALF[min(87, int(round(v / haut * 87)))] for v in x))
    return out


def coupe():
    """Altitude maximale entre 4,80° et 4,92° N, de 79° à 69° O : la légende des pisos térmicos."""
    lons, lats, Z = altitudes(8, -79.4, -68.6, 4.55, 5.15, .01)
    b = Z[(lats > 4.80) & (lats < 4.92)].max(axis=0)
    v = np.interp(np.linspace(-79, -69, 241), lons, gaussian_filter1d(b, 1.2))
    return ''.join(ALF[int(round(max(0, z) / 5400 * 87))] for z in v)


TETE = '''/* =====================================================================
   AMBIANCE « COLOMBIA » · le relief réel, en feuilles de papier
   ---------------------------------------------------------------------
   Fichier produit par tools/jeux/route-du-brevet/relieve/ : ne pas le modifier à la main.
   Altitudes : Terrain Tiles (AWS Open Data ; SRTM de la NASA et de l'USGS, GMTED2010 de l'USGS, ETOPO1 de la NOAA).
   Côtes, frontières, fleuves et routes : Natural Earth (domaine public). Les seuils sont ceux des pisos térmicos de Caldas
   dans la mise à jour de l'IDEAM (nota técnica IDEAM-2025-003) : 800, 1800, 2800, 3500 et 4500 m.
   Chaque anneau est une suite de points : le premier sur 4 caractères, les suivants par écarts d'un caractère (voir trazo, mapa.js).
   ===================================================================== */
const RELIEVE = {
  /* u : unités par degré ; (lon, lat) : coin nord-ouest. h800 : terres à plus de 800 m ; p200 : mer à plus de 200 m de fond ;
     marco : cadre d'une région qui n'a que ses altitudes (ouest, sud, est, nord). */
'''


def fichier():
    entier = lambda v: int(v) if v == int(v) else v
    cartes = {'pais': carte_pais(), **{k: carte_region(r) for k, r in REGIONS.items()}}
    t = TETE
    for k, F in cartes.items():
        capas = ',\n'.join(f"      {c}: '{v}'" for c, v in F.capas.items())
        marco = f' marco: {json.dumps(REGIONS[k]["cadre"])},' if k in REGIONS and REGIONS[k].get('montes') else ''
        t += f'  {k}: {{\n    u: {F.u}, lon: {entier(F.lon)}, lat: {entier(F.lat)},{marco} capas: {{\n{capas}\n    }}\n  }},\n'
    t += f"  /* Coupe d'ouest en est vers 4,85° N, de 79° O à 69° O : 87 = 5 400 m. */\n  perfil: '{coupe()}',\n"
    t += '  /* Parcours par la route : tracé de chaque étape, dans le repère de sa région ; perfil : altitude des points de passage, [km, m] ; hitos : rang des lieux du parcours. */\n  rutas: {\n'
    for k, etapes in RUTAS.items():
        tramos, profil, rangs = parcours(etapes, REGIONS[k])
        t += f'    {k}: {{\n      tramos: {{ ' + ', '.join(f"{n}: '{v}'" for n, v in tramos.items()) + f' }},\n      perfil: {json.dumps(profil)}, hitos: {json.dumps(rangs)}\n    }}\n'
    t += '  },\n'
    t += "  /* Lignes de crête vues d'un point réel, de la plus proche à la plus lointaine : 87 = le point le plus haut de la vue. */\n  panoramas: {\n"
    t += ',\n'.join(f"    {k}: [{', '.join(repr(s) for s in panorama(**p))}]" for k, p in PANORAMAS.items()) + '\n  }\n};\n'
    assert '\\' not in t.split('*/')[1]
    return t


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    a.add_argument('--cache', default=os.path.join(tempfile.gettempdir(), 'relieve-sources'))
    a.add_argument('--verifie', action='store_true')
    o = a.parse_args()
    CACHE = pathlib.Path(o.cache)
    t = fichier()
    if o.verifie:
        pareil = SORTIE.read_text(encoding='utf-8') == t
        print('relieve.js : identique au fichier du dépôt.' if pareil else 'relieve.js : DIFFÉRENT du fichier du dépôt.')
        sys.exit(0 if pareil else 1)
    SORTIE.write_text(t, encoding='utf-8')
    print(f'{SORTIE.relative_to(RACINE)} : {len(t)} caractères')
