"""Parcours complet de La Route du Brevet dans Chromium : captures et erreurs de console.
Le site doit tourner en local (hugo server, ou un dossier construit servi en HTTP).
Usage : python3 tools/jeux/route-du-brevet/jouer.py [bureau|mobile|galaxie|tout]
Prérequis : pip install playwright, puis playwright install chromium.
Variables facultatives : ROUTE_URL (adresse du jeu), ROUTE_SHOTS (dossier des captures), CHROME (navigateur)."""
import asyncio, json, os, sys, tempfile
from pathlib import Path
from playwright.async_api import async_playwright

URL = os.environ.get('ROUTE_URL', 'http://localhost:1313/fr/jeux/route-du-brevet/')
SHOTS = Path(os.environ.get('ROUTE_SHOTS') or tempfile.mkdtemp(prefix='route-du-brevet-')); SHOTS.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('CHROME') or None
CLE = 'route-du-brevet:v1'
erreurs = []

async def router(route):
    """Aucune requête ne doit sortir du site."""
    if route.request.url.startswith(URL.split('/fr/')[0]) or route.request.url.startswith('data:'): await route.continue_()
    else: erreurs.append('requête externe : ' + route.request.url); await route.abort()

async def nouvelle_page(browser, w, h, query='', mobile=False, etat=None):
    ctx = await browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
    page = await ctx.new_page()
    await page.route('**/*', router)
    page.on('console', lambda m: erreurs.append(f'console {m.type}: {m.text}') if m.type in ('error', 'warning') else None)
    page.on('pageerror', lambda e: erreurs.append(f'pageerror: {e}'))
    if etat is not None:
        await page.add_init_script(f'localStorage.setItem({json.dumps(CLE)}, {json.dumps(json.dumps(etat))});')
    await page.goto(URL + query)
    await page.wait_for_timeout(800)
    return ctx, page

async def shot(page, nom, plein=False):
    await page.screenshot(path=str(SHOTS / nom), full_page=plein)

CLES = {'-': '−', '*': '×', '.': ',', '−': '−', '×': '×'}
async def taper(page, texte):
    for c in texte:
        if c == ' ': continue
        k = CLES.get(c, c)
        await page.click(f'#q-zone .touche[data-cle="{k}"]')

async def repondre(page, juste=True, valider=True):
    """Répond à la question affichée avec l'interface (clavier mathématique compris)."""
    sol = await page.evaluate('() => window.__route.solution()')
    t = sol['type']
    if t == 'qcm':
        k = sol['k'] if juste else (sol['k'] + 1) % 4
        await page.click(f'#q-zone .opt[data-k="{k}"]'); return t
    if t == 'vf':
        v = sol['v'] if juste else (not sol['v'])
        await page.click(f'#q-zone .opt[data-v="{"true" if v else "false"}"]'); return t
    if t == 'ordre':
        ordre = sol['ordre'] if juste else list(reversed(sol['ordre']))
        for i in ordre: await page.click(f'#q-zone .o-reserve .o-puce[data-i="{i}"]')
    elif t == 'gabarit':
        for j, v in enumerate(sol['t']):
            await page.click(f'#q-zone .g-champ[data-i="{j}"]')
            await taper(page, v if juste else v + '1')
    else:
        await page.click('#s-champ')
        await taper(page, sol['t'] if juste else '7/3')
    if valider: await page.click('#b-valider')
    return t

async def jouer_partie(page, fautes=(), captures=None, max_q=10):
    """Joue une partie avec correction immédiate. captures : {(index, 'avant'|'apres'): nom}"""
    captures = captures or {}
    types = []
    for i in range(max_q):
        if not await page.evaluate('() => !!window.__route.partie'): break
        if (i, 'avant') in captures: await shot(page, captures[(i, 'avant')])
        types.append(await repondre(page, juste=i not in fautes))
        await page.wait_for_selector('#b-suivant', timeout=3000)
        await page.wait_for_timeout(350)
        if (i, 'apres') in captures: await shot(page, captures[(i, 'apres')])
        await page.click('#b-suivant'); await page.wait_for_timeout(300)
    return types

def etat_complet(reliques=True, finale=False):
    etapes = ['relatifs', 'fractions', 'puissances', 'arithmetique', 'expressions', 'programmes', 'pourcentages', 'fonctions', 'statistiques', 'probabilites', 'droites', 'pythagore', 'thales', 'agrandissements']
    mondes = ['nombres', 'litteral', 'proportions', 'hasard', 'geometrie']
    e = {'vu': True, 'etapes': {k: {'etoiles': 2 + (i % 2), 'meilleur': 4, 'essais': 2, 'faite': True} for i, k in enumerate(etapes)},
         'mondes': {k: {'etoiles': 2, 'meilleur': 5, 'essais': 1, 'relique': reliques} for k in mondes}}
    if finale: e['finale'] = {'essais': 1, 'meilleure': 17.8, 'faite': True, 'annoncee': True, 'date': 1766500000000}
    return e

async def epreuve(page, nb_justes=9, capture_q=None):
    """Joue une épreuve chronométrée en répondant juste aux nb_justes premières questions."""
    await page.wait_for_selector('#ecran-quiz.actif')
    n = await page.evaluate('() => window.__route.partie.qs.length')
    for i in range(n):
        await repondre(page, juste=i < nb_justes, valider=False)
        await page.wait_for_timeout(120)
        if capture_q is not None and i == capture_q[0]: await shot(page, capture_q[1])
        if i < n - 1: await page.click('#ep-suiv'); await page.wait_for_timeout(150)
    await page.click('#ep-rendre'); await page.wait_for_timeout(300)
    await page.click('#modale-boite [data-act="rendre"]')
    await page.wait_for_selector('#ecran-copie.actif'); await page.wait_for_timeout(600)

async def bureau(browser):
    ctx, page = await nouvelle_page(browser, 1280, 800)
    await shot(page, 'b01-accueil.png')
    await page.click('#b-demarrer'); await page.wait_for_timeout(700)
    await shot(page, 'b02-route.png')
    await page.click('#carte .lieu[data-id="nombres"]'); await page.wait_for_timeout(500)
    await shot(page, 'b03-fiche-monde.png')
    await page.click('#fiche [data-act="explorer"]'); await page.wait_for_timeout(1700)
    await shot(page, 'b04-monde-nombres.png')
    await page.click('#carte .lieu[data-id="fractions"]'); await page.wait_for_timeout(450)
    await page.click('#fiche [data-act="etape"]'); await page.wait_for_selector('#ecran-quiz.actif', timeout=5000); await page.wait_for_timeout(500)
    # capture d'une saisie en cours avec aperçu
    sol = await page.evaluate('() => window.__route.solution()')
    if sol['type'] in ('num', 'expr', 'decomp'):
        await page.click('#s-champ'); await taper(page, sol['t']); await page.wait_for_timeout(200)
        await shot(page, 'b05-saisie-apercu.png')
        await page.click('#q-zone .touche[data-geste="vider"]')
    types = await jouer_partie(page, fautes={1}, captures={(0, 'apres'): 'b06-retour-juste.png', (1, 'apres'): 'b07-retour-faux.png'})
    print('types joués (fractions) :', types)
    await page.wait_for_timeout(600); await shot(page, 'b08-resultat.png')
    await page.click('#modale-boite [data-act="carte"]'); await page.wait_for_timeout(600)
    # autres étapes du monde des nombres, pour ouvrir le défi
    for e in ['relatifs', 'puissances', 'arithmetique']:
        await page.click(f'#carte .lieu[data-id="{e}"]'); await page.wait_for_timeout(400)
        await page.click('#fiche [data-act="etape"]'); await page.wait_for_selector('#ecran-quiz.actif'); await page.wait_for_timeout(400)
        cap = {(0, 'avant'): f'b09-{e}.png'}
        print(f'types joués ({e}) :', await jouer_partie(page, captures=cap))
        await page.wait_for_timeout(500); await page.click('#modale-boite [data-act="carte"]'); await page.wait_for_timeout(500)
    await shot(page, 'b10-monde-defi-ouvert.png')
    await page.click('#carte .lieu[data-id="defi:nombres"]'); await page.wait_for_timeout(400)
    await shot(page, 'b11-fiche-defi.png')
    await page.click('#fiche [data-act="defi"]'); await page.wait_for_selector('#ecran-quiz.actif'); await page.wait_for_timeout(400)
    print('types joués (défi) :', await jouer_partie(page, captures={(0, 'avant'): 'b12-defi-question.png'}))
    await page.wait_for_timeout(700); await shot(page, 'b13-relique.png')
    await page.click('#modale-boite [data-act="carte"]'); await page.wait_for_timeout(1500)
    await shot(page, 'b14-route-apres-relique.png')
    await page.click('#b-journal'); await page.wait_for_timeout(600)
    await shot(page, 'b15-journal.png'); await shot(page, 'b15-journal-plein.png', plein=False)
    # brevet blanc depuis le journal
    await page.click('#journal [data-act="blanc"]'); await page.wait_for_timeout(300)
    await shot(page, 'b16-intro-blanc.png')
    await page.click('#modale-boite [data-act="go"]')
    await epreuve(page, nb_justes=6, capture_q=(0, 'b17-epreuve-question.png'))
    await shot(page, 'b18-copie-blanc.png')
    await page.click('#copie .c-tete [data-act="journal"]'); await page.wait_for_timeout(500)
    await shot(page, 'b19-journal-apres-blanc.png')
    await page.click('#journal [data-act="jour"]'); await page.wait_for_selector('#ecran-quiz.actif'); await page.wait_for_timeout(400)
    print('types joués (jour) :', await jouer_partie(page, fautes={0, 3}))
    await page.wait_for_timeout(500); await shot(page, 'b20-fin-jour.png')
    await ctx.close()
    # épreuve finale avec les cinq reliques
    ctx, page = await nouvelle_page(browser, 1280, 800, etat=etat_complet())
    await page.click('#b-demarrer'); await page.wait_for_timeout(2200)
    await shot(page, 'b21-route-finale.png')
    await page.click('#carte .lieu[data-id="finale"]'); await page.wait_for_timeout(400)
    await page.click('#fiche [data-act="finale"]'); await page.wait_for_timeout(1400)
    await page.click('#modale-boite [data-act="go"]')
    await epreuve(page, nb_justes=8)
    await shot(page, 'b22-copie-finale.png')
    await page.click('#copie .c-tete [data-act="tresor"]'); await page.wait_for_timeout(3200)
    await shot(page, 'b23-tresor.png')
    await page.evaluate('() => document.querySelector("#diplome").scrollIntoView({block: "center"})'); await page.wait_for_timeout(300)
    await shot(page, 'b24-diplome.png')
    await page.emulate_media(media='print'); await page.pdf(path=str(SHOTS / 'b25-diplome.pdf'), format='A4', print_background=True); await page.emulate_media(media='screen')
    await ctx.close()

async def galaxie(browser):
    ctx, page = await nouvelle_page(browser, 1280, 800, query='?univers=galaxie')
    await shot(page, 'g01-accueil.png')
    await page.click('#b-demarrer'); await page.wait_for_timeout(700)
    await shot(page, 'g02-route.png')
    await page.click('#carte .lieu[data-id="geometrie"]'); await page.wait_for_timeout(400)
    await page.click('#fiche [data-act="explorer"]'); await page.wait_for_timeout(1700)
    await shot(page, 'g03-monde-geometrie.png')
    await page.click('#carte .lieu[data-id="thales"]'); await page.wait_for_timeout(400)
    await page.click('#fiche [data-act="etape"]'); await page.wait_for_selector('#ecran-quiz.actif'); await page.wait_for_timeout(500)
    print('types joués (Thalès, galaxie) :', await jouer_partie(page, fautes={2}, captures={(0, 'avant'): 'g04-question.png', (2, 'apres'): 'g05-retour-faux.png'}))
    await page.wait_for_timeout(500); await page.click('#modale-boite [data-act="carte"]'); await page.wait_for_timeout(500)
    await page.click('#b-journal'); await page.wait_for_timeout(600); await shot(page, 'g06-journal.png')
    await ctx.close()
    ctx, page = await nouvelle_page(browser, 1280, 800, query='?univers=galaxie', etat=etat_complet(finale=True))
    await page.click('#b-demarrer'); await page.wait_for_timeout(800)
    await shot(page, 'g07-route-complete.png')
    await page.click('#carte .lieu[data-id="finale"]'); await page.wait_for_timeout(400)
    await page.click('#fiche [data-act="tresor"]'); await page.wait_for_timeout(3000)
    await page.evaluate('() => document.querySelector("#diplome").scrollIntoView({block: "center"})'); await page.wait_for_timeout(300)
    await shot(page, 'g08-diplome.png')
    await ctx.close()

async def mobile(browser):
    for univ in ['archipel', 'galaxie']:
        ctx, page = await nouvelle_page(browser, 390, 844, query=f'?univers={univ}', mobile=True)
        p = 'm' if univ == 'archipel' else 'mg'
        await shot(page, f'{p}01-accueil.png')
        await page.click('#b-demarrer'); await page.wait_for_timeout(700)
        await shot(page, f'{p}02-route.png')
        await page.click('#carte .lieu[data-id="litteral"]'); await page.wait_for_timeout(400)
        await shot(page, f'{p}03-fiche.png')
        await page.click('#fiche [data-act="explorer"]'); await page.wait_for_timeout(1700)
        await shot(page, f'{p}04-monde.png')
        await page.click('#carte .lieu[data-id="expressions"]'); await page.wait_for_timeout(400)
        await page.click('#fiche [data-act="etape"]'); await page.wait_for_selector('#ecran-quiz.actif'); await page.wait_for_timeout(500)
        mode = await page.evaluate('() => document.querySelector("#q-zone input") ? document.querySelector("#q-zone input").getAttribute("inputmode") : "-"')
        print(univ, 'inputmode sur mobile :', mode)
        print(f'types joués (expressions, {univ}) :', await jouer_partie(page, fautes={1}, captures={(0, 'avant'): f'{p}05-question.png', (1, 'apres'): f'{p}06-retour.png'}))
        await page.wait_for_timeout(500); await page.click('#modale-boite [data-act="carte"]'); await page.wait_for_timeout(500)
        await page.click('#b-journal'); await page.wait_for_timeout(600); await shot(page, f'{p}07-journal.png')
        await ctx.close()
    ctx, page = await nouvelle_page(browser, 390, 844, mobile=True, etat=etat_complet(finale=True))
    await page.click('#b-demarrer'); await page.wait_for_timeout(800); await shot(page, 'm08-route-complete.png')
    await page.click('#carte .lieu[data-id="finale"]'); await page.wait_for_timeout(400)
    await page.click('#fiche [data-act="finale"]'); await page.wait_for_timeout(1300)
    await page.click('#modale-boite [data-act="go"]'); await page.wait_for_timeout(400)
    await shot(page, 'm09-epreuve.png')
    await page.evaluate('() => window.__route.partie && (window.__route.partie.i = 0)')
    await epreuve(page, nb_justes=9)
    await shot(page, 'm10-copie.png')
    await page.click('#copie .c-tete [data-act="tresor"]'); await page.wait_for_timeout(3000)
    await page.evaluate('() => document.querySelector("#diplome").scrollIntoView({block: "start"})'); await page.wait_for_timeout(300)
    await shot(page, 'm11-diplome.png')
    await ctx.close()

async def main():
    quoi = sys.argv[1] if len(sys.argv) > 1 else 'tout'
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME)
        if quoi in ('bureau', 'tout'): await bureau(browser)
        if quoi in ('galaxie', 'tout'): await galaxie(browser)
        if quoi in ('mobile', 'tout'): await mobile(browser)
        await browser.close()
    vus = set()
    for e in erreurs:
        if e not in vus: vus.add(e); print('!!', e)
    print('Aucune erreur console' if not erreurs else f'{len(erreurs)} erreur(s)')

if __name__ == '__main__':
    asyncio.run(main())
