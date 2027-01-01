#!/usr/bin/env python3
"""Dessine les deux sceaux « identité privée » qui cachent les visages : guilloches (comme sur un billet de banque),
cadenas et identité d'Euler. Écrit une page HTML ; en photographier les deux <svg> (800 px, fond transparent), réduits à
600 px, donne grand.png (pour un sceau de 130 px ou plus) et petit.png.

Usage : python3 tools/photos/sceau/dessiner.py SORTIE.html"""
import pathlib
import sys
import math

def rose(R,r,n,k,w,op):
    pts=[]
    for i in range(1441):
        t=2*math.pi*i/1440; q=R+r*math.sin(n*t+k); pts.append(f'{q*math.cos(t):.1f},{q*math.sin(t):.1f}')
    return f'<path d="M{" ".join(pts)}Z" fill="none" stroke="#f6f1e4" stroke-width="{w}" opacity="{op}"/>'
# Guilloches, comme sur un billet de banque ; cadenas ; identité d'Euler.
g=''.join(rose(118,26,12,2*math.pi*j/6,1.5,.55) for j in range(6))
def svg(grand):
    lock_s=1 if grand else 1.42
    txt='e<tspan dy="-13" font-size="29">iπ</tspan>' if grand else 'π'
    corps=f'''<g transform="translate(0 {10 if grand else 8}) scale({lock_s})"><path d="M-31 -14v-28a31 31 0 0 1 62 0v28" fill="none" stroke="#f6f1e4" stroke-width="13" stroke-linecap="round"/><rect x="-50" y="-18" width="100" height="78" rx="13" fill="#f6f1e4"/><text x="{0}" y="{38 if grand else 42}" text-anchor="middle" font-family="STIX" font-style="normal" font-weight="700" font-size="{50 if grand else 66}" fill="#1e3a6e">{txt}</text></g>'''
    bord='<circle r="196" fill="#1e3a6e"/><circle r="188" fill="none" stroke="#c9605a" stroke-width="5"/>'
    anneau='<defs><path id="a" d="M0 158a158 158 0 1 1 .1 0"/></defs><circle r="150" fill="none" stroke="#f6f1e4" stroke-width="1.5" opacity=".7"/><text font-family="Atk" font-weight="700" font-size="23.5" letter-spacing="2.4" fill="#f6f1e4"><textPath href="#a" textLength="975">IDENTITÉ PRIVÉE · IDENTIDAD PRIVADA · PRIVATE IDENTITY · </textPath></text>' if grand else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -200 400 400" width="800" height="800">{bord}{g if grand else g.replace("1.5","3").replace(".55",".4")}<circle r="{88 if grand else 104}" fill="#1e3a6e" opacity=".93"/>{anneau}{corps}</svg>'
F=f"{pathlib.Path(__file__).resolve().parents[3]}/static/fonts/"
open(sys.argv[1],'w',encoding='utf-8').write(f'''<style>@font-face{{font-family:STIX;src:url(file://{F}stix-two-text-latin-wght-normal.woff2);font-weight:400 700}}@font-face{{font-family:Atk;src:url(file://{F}atkinson-hyperlegible-next-latin-wght-normal.woff2);font-weight:200 800}}body{{margin:0;background:transparent}}svg{{display:block}}</style><div id="g">{svg(1)}</div><div id="p">{svg(0)}</div>''')
