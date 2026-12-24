"""Copie corrigée : chaque type de réponse, juste ou faux, rendu dans la correction."""
import asyncio
from jouer import CHROME, SHOTS, nouvelle_page, shot, repondre, erreurs, async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        for univ in ['archipel', 'galaxie']:
            ctx, page = await nouvelle_page(b, 1280, 900, query=f'?univers={univ}')
            gens = ['pui.sci', 'pui.dix', 'frac.ordre', 'ari.decomp', 'lit.double', 'thales.longueur', 'pyth.reciproque', 'ari.premier', 'frac.somme']
            await page.evaluate(f'() => window.__route.essai({gens!r}, "blanc")'); await page.wait_for_timeout(400)
            for i in range(len(gens)):
                if i != 8: await repondre(page, juste=i % 2 == 0, valider=False)
                await page.wait_for_timeout(80)
                if i < len(gens) - 1: await page.click('#ep-suiv'); await page.wait_for_timeout(120)
            await shot(page, f'c-{univ[0]}0-derniere-question.png')
            await page.click('#ep-rendre'); await page.wait_for_timeout(200)
            await shot(page, f'c-{univ[0]}1-confirmer.png')
            await page.click('#modale-boite [data-act="rendre"]'); await page.wait_for_timeout(700)
            await page.evaluate('() => { const c = document.querySelector("#copie"); c.style.height = "auto"; c.style.overflow = "visible"; document.body.style.overflow = "visible"; document.querySelector(".app").style.position = "static"; document.querySelector("main").style.position = "static"; document.querySelector("#ecran-copie").style.position = "static"; }')
            await page.wait_for_timeout(200)
            await page.screenshot(path=str(SHOTS / f'c-{univ[0]}2-copie-complete.png'), full_page=True)
            print(univ, await page.evaluate('() => [...document.querySelectorAll("#copie .c-item")].map(li => li.className.includes("c-ok") ? "✓" : "✗").join(" ")'))
            await ctx.close()
        await b.close()
    print('Aucune erreur console' if not erreurs else '\n'.join(sorted(set(erreurs))))
asyncio.run(main())
